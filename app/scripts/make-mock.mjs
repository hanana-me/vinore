// 1차 목업용 가상 진열장 그림(SVG)과 인식 결과(JSON)를 한 정의에서 함께 만든다.
// 좌표가 어긋나지 않도록 둘 다 이 스크립트로만 생성한다.
// 실행: node scripts/make-mock.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const W = 1200
const H = 900

// 가상의 와인 (실제 상품명 아님)
const wines = [
  // 윗칸
  { id: 'w1', name: '루나 모스카토', type: 'sparkling', price: 14900, abv: 5.5, sweetness: 3, tannin: 1, body: 1, summary: '달콤하고 톡 쏘는 가벼운 스파클링' },
  { id: 'w2', name: '벨라 로제', type: 'rose', price: 12900, abv: 11.5, sweetness: 2, tannin: 1, body: 1, summary: '딸기향이 나는 산뜻한 로제' },
  { id: 'w3', name: '코스타 소비뇽 블랑', type: 'white', price: 16900, abv: 12.5, sweetness: 1, tannin: 1, body: 1, summary: '상큼하고 깔끔한 화이트, 해산물과 잘 맞아요' },
  { id: 'w4', name: '메리디안 샤르도네', type: 'white', price: 28000, abv: 13.5, sweetness: 1, tannin: 1, body: 2, summary: '부드럽고 고소한 화이트' },
  { id: 'w5', name: '스텔라 브뤼', type: 'sparkling', price: 35000, abv: 12, sweetness: 1, tannin: 1, body: 1, summary: '축하 자리에 어울리는 깔끔한 스파클링' },
  { id: 'w6', name: '카사 리슬링', type: 'white', price: 9900, abv: 9.5, sweetness: 2, tannin: 1, body: 1, summary: '살짝 달콤한 가벼운 화이트' },
  // 아랫칸
  { id: 'w7', name: '몬테 피노 누아', type: 'red', price: 24000, abv: 13, sweetness: 1, tannin: 1, body: 1, summary: '가볍고 부드러운 레드' },
  { id: 'w8', name: '로소 메를로', type: 'red', price: 8900, abv: 13, sweetness: 2, tannin: 2, body: 2, summary: '과일향 가득한 부드러운 레드' },
  { id: 'w9', name: '그란 카베르네', type: 'red', price: 39000, abv: 14.5, sweetness: 1, tannin: 3, body: 3, summary: '진하고 묵직한 레드, 고기와 잘 맞아요' },
  { id: 'w10', name: '시에라 시라', type: 'red', price: 21000, abv: 14, sweetness: 1, tannin: 3, body: 3, summary: '후추향이 살짝 나는 진한 레드' },
  { id: 'w11', name: '돌체 토니', type: 'sweet', price: 55000, abv: 19, sweetness: 3, tannin: 2, body: 3, summary: '달콤하고 진한 디저트 와인' },
  { id: 'w12', name: '노블 말벡', type: 'red', price: null, abv: 14, sweetness: 1, tannin: 3, body: 3, summary: '진하지만 부드럽게 넘어가는 레드' },
]

const glass = {
  red: '#2F3B2A',
  white: '#B9C79A',
  rose: '#E7A3A8',
  sparkling: '#3C4A35',
  sweet: '#5A2E1E',
}
const foil = {
  red: '#6E1E33',
  white: '#C9B27A',
  rose: '#D98C95',
  sparkling: '#D4B24C',
  sweet: '#8A5A2B',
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
  const g = glass[wine.type]
  const f = foil[wine.type]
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

const json = {
  image: { width: W, height: H },
  wines: items.map(({ wine, x, y }) => ({
    ...wine,
    priceVisible: wine.price != null,
    box: { x, y, w: BOTTLE_W, h: BOTTLE_H },
  })),
}

mkdirSync(resolve(root, 'public/mock'), { recursive: true })
mkdirSync(resolve(root, 'src/mock'), { recursive: true })
writeFileSync(resolve(root, 'public/mock/shelf.svg'), svg)
writeFileSync(resolve(root, 'src/mock/shelf.json'), JSON.stringify(json, null, 2) + '\n')
console.log(`mock: ${json.wines.length} wines written`)
