// 와인 정보 표(data/wines.csv)를 검사해서 앱이 읽는 JSON(src/data/wines.json)으로 바꾼다.
// 형식은 docs/prd.md 7.7절, 작성법은 data/README.md.
// 실행: node scripts/build-wines.mjs   (npm run dev · build 때 자동 실행)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = resolve(app, '../data/wines.csv')
const OUT = resolve(app, 'src/data/wines.json')

const ENUMS = {
  type: ['red', 'white', 'rose', 'sparkling', 'orange'],
  sweetness: ['dry', 'off_dry', 'medium_sweet', 'sweet'],
  tannin: ['low', 'medium', 'high'],
  body: ['light', 'medium', 'full'],
  acidity: ['low', 'medium', 'high'],
}
const FOODS = [
  'beef', 'pork', 'chicken', 'raw_seafood', 'cooked_seafood', 'tomato_based', 'cream_based',
  'spicy', 'fried', 'vegetable', 'cheese_charcuterie', 'light_snack', 'dessert', 'chocolate', 'none',
]
const OCCASIONS = [
  'quiet', 'refresh', 'celebrate', 'comfort', 'romantic', 'social', 'sensory', 'indulge', 'explore', 'casual',
]
const STYLES = [
  'fresh', 'smooth', 'fruity', 'complex', 'aromatic', 'oaky', 'aged', 'natural', 'unique', 'premium', 'daily', 'balanced',
]
const REQUIRED = ['id', 'name', 'type']

/** 따옴표("...")와 칸 안의 쉼표·줄바꿈을 처리하는 CSV 읽기 */
function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(cell)
      cell = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += c
  }
  if (cell !== '' || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((r) => r.some((v) => v.trim() !== ''))
}

const errors = []
const text = readFileSync(SRC, 'utf8').replace(/^\uFEFF/, '')
const [header, ...lines] = parseCsv(text)
const cols = header.map((h) => h.trim())

const str = (v) => (v.trim() === '' ? null : v.trim())
const list = (v) =>
  v
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
const num = (v, line, key) => {
  if (v.trim() === '') return null
  const n = Number(v.replace(/[,%원\s]/g, ''))
  if (Number.isNaN(n)) errors.push(`${line}행 ${key}: 숫자가 아니에요 ("${v}")`)
  return Number.isNaN(n) ? null : n
}

const seen = new Set()
const wines = lines.map((cells, i) => {
  const line = i + 2 // 엑셀 행 번호 (1행은 제목)
  const r = Object.fromEntries(cols.map((c, j) => [c, cells[j] ?? '']))

  for (const key of REQUIRED) if (!str(r[key] ?? '')) errors.push(`${line}행: ${key} 칸이 비어 있어요`)
  if (seen.has(r.id)) errors.push(`${line}행: id "${r.id}"가 중복이에요`)
  seen.add(r.id)

  for (const [key, allowed] of Object.entries(ENUMS)) {
    const v = str(r[key] ?? '')
    if (v && !allowed.includes(v)) errors.push(`${line}행 ${key}: "${v}"는 쓸 수 없어요 (${allowed.join(', ')})`)
  }
  const checkList = (key, allowed) => {
    for (const v of list(r[key] ?? '')) {
      if (!allowed.includes(v)) errors.push(`${line}행 ${key}: "${v}"는 쓸 수 없어요 (${allowed.join(', ')})`)
    }
  }
  checkList('food_pairing', FOODS)
  checkList('occasion_tags', OCCASIONS)
  checkList('style_tags', STYLES)

  const abv = num(r.abv ?? '', line, 'abv')
  if (abv != null && (abv < 0 || abv > 25)) errors.push(`${line}행 abv: ${abv}%는 범위를 벗어나요`)

  return {
    id: r.id.trim(),
    name: r.name.trim(),
    name_en: str(r.name_en ?? ''),
    type: str(r.type),
    grape: list(r.grape ?? ''),
    country: str(r.country ?? ''),
    region: str(r.region ?? ''),
    vintage: num(r.vintage ?? '', line, 'vintage'),
    price_krw: num(r.price_krw ?? '', line, 'price_krw'),
    volume_ml: num(r.volume_ml ?? '', line, 'volume_ml'),
    sweetness: str(r.sweetness ?? ''),
    tannin: str(r.tannin ?? ''),
    body: str(r.body ?? ''),
    acidity: str(r.acidity ?? ''),
    abv,
    aroma: list(r.aroma ?? ''),
    style_tags: list(r.style_tags ?? ''),
    food_pairing: list(r.food_pairing ?? ''),
    occasion_tags: list(r.occasion_tags ?? ''),
    summary: str(r.summary ?? ''),
    price_source: str(r.price_source ?? ''),
    price_checked_at: str(r.price_checked_at ?? ''),
    sample: /^(y|yes|true|1|예)$/i.test((r.sample ?? '').trim()),
  }
})

if (errors.length) {
  console.error(`wines.csv 확인이 필요해요 (${errors.length}건)\n- ` + errors.join('\n- '))
  process.exit(1)
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify(wines, null, 2) + '\n')
console.log(`wines: ${wines.length}병 → src/data/wines.json`)
