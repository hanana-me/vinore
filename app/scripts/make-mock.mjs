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
const layout = [
  // 윗칸
  ['sample-01', 14900],
  ['sample-02', 12900],
  ['sample-03', 16900],
  ['sample-04', 28000],
  ['sample-05', 35000],
  ['sample-06', 9900],
  // 아랫칸
  ['sample-07', 24000],
  ['sample-08', 8900],
  ['sample-09', 39000],
  ['sample-10', 21000],
  ['sample-11', 55000],
  ['sample-12', null],
]

const wines = layout.map(([id, price]) => {
  const info = byId[id]
  if (!info) throw new Error(`wines.csv에 ${id}가 없어요`)
  // 달콤한 레드(디저트 와인)는 병 색을 따로
  const look = info.type === 'red' && info.sweetness === 'sweet' ? 'dessert' : info.type
  return { id, name: info.name, look, price }
})

const glass = {
  red: '#2F3B2A',
  white: '#B9C79A',
  rose: '#E7A3A8',
  sparkling: '#3C4A35',
  orange: '#C9803E',
  dessert: '#5A2E1E',
}
const foil = {
  red: '#6E1E33',
  white: '#C9B27A',
  rose: '#D98C95',
  sparkling: '#D4B24C',
  orange: '#A0612B',
  dessert: '#8A5A2B',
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

function bottleSvg({ wine, x, y }) {
  const cx = x + BOTTLE_W / 2
  const neckW = 26
  const bodyTop = y + 120
  const g = glass[wine.look]
  const f = foil[wine.look]
  return `
  <g>
    <rect x="${cx - neckW / 2}" y="${y}" width="${neckW}" height="70" rx="6" fill="${f}"/>
    <path d="M${cx - neckW / 2} ${y + 60} L${cx - neckW / 2} ${y + 80} Q${x} ${bodyTop - 20} ${x} ${bodyTop + 10} L${x} ${y + BOTTLE_H - 10} Q${x} ${y + BOTTLE_H} ${x + 10} ${y + BOTTLE_H} L${x + BOTTLE_W - 10} ${y + BOTTLE_H} Q${x + BOTTLE_W} ${y + BOTTLE_H} ${x + BOTTLE_W} ${y + BOTTLE_H - 10} L${x + BOTTLE_W} ${bodyTop + 10} Q${x + BOTTLE_W} ${bodyTop - 20} ${cx + neckW / 2} ${y + 80} L${cx + neckW / 2} ${y + 60} Z" fill="${g}"/>
    <rect x="${x + 10}" y="${bodyTop + 50}" width="${BOTTLE_W - 20}" height="110" rx="4" fill="#F4EEE2"/>
    <rect x="${x + 18}" y="${bodyTop + 66}" width="${BOTTLE_W - 36}" height="8" fill="${f}"/>
    <rect x="${x + 22}" y="${bodyTop + 86}" width="${BOTTLE_W - 44}" height="5" fill="#9C948A"/>
    <rect x="${x + 22}" y="${bodyTop + 98}" width="${BOTTLE_W - 44}" height="5" fill="#9C948A"/>
    <rect x="${x + 6}" y="${bodyTop}" width="8" height="${BOTTLE_H - 140}" rx="4" fill="#FFFFFF" opacity="0.18"/>
  </g>`
}

function tagSvg({ wine, x, shelf }) {
  if (wine.price == null) return '' // 가격표 없음 → "가격 미확인"
  const tx = x - 10
  const ty = shelf.baseY + 12
  const label = wine.price.toLocaleString('ko-KR')
  return `
  <g>
    <rect x="${tx}" y="${ty}" width="${BOTTLE_W + 20}" height="34" rx="3" fill="#FFFDF5" stroke="#D9D2C3"/>
    <text x="${tx + (BOTTLE_W + 20) / 2}" y="${ty + 24}" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#C0392B">${label}</text>
  </g>`
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#E9E2D6"/>
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#shade)"/>
  <defs>
    <linearGradient id="shade" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.12"/>
    </linearGradient>
  </defs>
  ${shelves
    .map(
      (s) => `<rect x="0" y="${s.baseY}" width="${W}" height="56" fill="#8B6A4E"/>
  <rect x="0" y="${s.baseY}" width="${W}" height="8" fill="#A9876A"/>`,
    )
    .join('\n  ')}
  ${items.map(bottleSvg).join('')}
  ${items.map(tagSvg).join('')}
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
