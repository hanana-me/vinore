// 1차 목업용 가상 진열장 그림(SVG)과 인식 결과(JSON)를 한 정의에서 함께 만든다.
// 좌표가 어긋나지 않도록 둘 다 이 스크립트로만 생성한다.
// 실행: node scripts/make-mock.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const W = 1200
const H = 900

// 와인 정보는 data/wines.csv → src/data/wines.json 에서 가져온다 (build-wines.mjs 먼저 실행)
const catalog = JSON.parse(readFileSync(resolve(root, 'src/data/wines.json'), 'utf8'))
const byId = Object.fromEntries(catalog.map((w) => [w.id, w]))

// 진열장 배치: 칸 순서대로 [와인 id, 가격표 가격 (null = 가격표 안 보임)]
// 가격표 가격은 data/wines.csv 의 price_krw (사진 속 가격표를 흉내 냄)
const layout = [
  // 윗칸
  ['W001', 'tag'], // 스파클링
  ['W005', 'tag'], // 리슬링 (오프드라이)
  ['W060', 'tag'], // 모스카토 다스티 (저도수·스위트)
  ['W050', 'tag'], // 키안티
  ['W034', 'tag'], // 1만 원 미만 레드
  ['W059', 'tag'], // 1만 원 미만 화이트
  // 아랫칸
  ['W021', 'tag'], // 데일리 레드
  ['W041', 'tag'], // 피노 누아
  ['W037', 'tag'], // 오크 샤르도네
  ['W009', 'tag'], // 5~10만 원 화이트
  ['W011', 'tag'], // 10만 원 이상 레드
  ['W062', null], // 가격표가 안 보이는 병
].map(([id, tag]) => [id, tag && byId[id] ? byId[id].price_krw : null])

const wines = layout.map(([id, price]) => {
  const info = byId[id]
  if (!info) throw new Error(`wines.csv에 ${id}가 없어요`)
  // 달콤한 레드(디저트 와인)는 병 색을 따로
  const look = info.type === 'red' && info.sweetness === 'sweet' ? 'dessert' : info.type
  return { id, name: info.name, look, price }
})

// 디자인 키트 v1.1의 예시 진열장 스타일 (tools/make-shelf.mjs 와 같은 그림 방식)
const glass = {
  red: '#522039',
  white: '#5C502D',
  rose: '#824355',
  sparkling: '#42533E',
  orange: '#7A4A26',
  dessert: '#66452D',
}

const SLOT = 190
const BOTTLE_W = 96
const BOTTLE_H = 320
const shelves = [{ baseY: 400 }, { baseY: 840 }]

const items = wines.map((wine, i) => {
  const shelf = shelves[Math.floor(i / 6)]
  const col = i % 6
  const x = 30 + col * SLOT + (SLOT - BOTTLE_W) / 2
  const y = shelf.baseY - BOTTLE_H
  return { wine, x, y, shelf }
})

const xml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c])

function bottleSvg({ wine, x, y }) {
  return `
  <g><title>${xml(wine.name)}</title><svg x="${x}" y="${y}" width="${BOTTLE_W}" height="${BOTTLE_H}" viewBox="0 0 52 126" preserveAspectRatio="none">
    <path d="M21 6H31V26C31 32 33 36 38 42C42 47 44 52 44 60V115Q44 121 38 121H14Q8 121 8 115V60Q8 51 14 42C19 36 21 32 21 26Z" fill="${glass[wine.look] ?? '#43303A'}" stroke="#F9E7D2" stroke-width="1.65"/>
    <rect x="20" y="4" width="12" height="10" rx="1.6" fill="#E7D6C5" stroke="#F9E7D2" stroke-width="1.2"/>
    <rect x="12.5" y="66" width="27" height="33" rx="1.4" fill="#EAD8C4"/>
    <path d="M17 72 H35 M17 89 H30" stroke="#9A6870" stroke-width="1.2" opacity=".8"/>
  </svg></g>`
}

// 가격표가 없는 병은 아무것도 그리지 않는다 (사진에 가격표가 안 보이는 상황)
function tagSvg({ wine, x, y }) {
  if (wine.price == null) return ''
  const fontSize = Math.min(BOTTLE_W * 0.31, H * 0.037)
  const tagY = Math.min(y + BOTTLE_H + fontSize + 4, H - 10)
  return `
  <text x="${x + BOTTLE_W / 2}" y="${tagY}" text-anchor="middle" font-size="${fontSize}" fill="#FFF2E7">${wine.price.toLocaleString('ko-KR')}원</text>`
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="예시 와인 진열장">
  <rect width="${W}" height="${H}" rx="18" fill="#21131A"/>
  <rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="15" fill="none" stroke="#80505E" stroke-width="2"/>
  <g font-family="Pretendard, Noto Sans KR, sans-serif" stroke-linejoin="round" stroke-linecap="round">
  ${shelves.map((s) => `<path d="M20 ${s.baseY + 3}H${W - 20}" stroke="#AC7D84" stroke-width="3" opacity=".8"/>`).join('\n  ')}
  ${items.map(bottleSvg).join('')}
  ${items.map(tagSvg).join('')}
  </g>
</svg>
`

// 인식 결과 형식: docs/prd.md 8절
const json = {
  image: { width: W, height: H },
  bottles: items.map(({ wine, x, y }, i) => ({
    id: `b${i + 1}`,
    wineId: wine.id,
    name: wine.name,
    price: wine.price,
    priceVisible: wine.price != null,
    box: { x, y, w: BOTTLE_W, h: BOTTLE_H },
  })),
}

mkdirSync(resolve(root, 'public/mock'), { recursive: true })
mkdirSync(resolve(root, 'src/mock'), { recursive: true })
writeFileSync(resolve(root, 'public/mock/shelf.svg'), svg)
writeFileSync(resolve(root, 'src/mock/shelf.json'), JSON.stringify(json, null, 2) + '\n')
console.log(`mock: ${json.bottles.length} bottles written`)
