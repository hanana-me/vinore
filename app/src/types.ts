/** docs/prd.md 8절 — 인식 결과 JSON 형식 (1차 목업 · 2차 API 공통) */

export type WineType = 'red' | 'white' | 'rose' | 'sparkling' | 'sweet'

export type Box = { x: number; y: number; w: number; h: number }

export type Wine = {
  id: string
  name: string
  type: WineType
  price: number | null
  priceVisible: boolean
  abv: number
  sweetness: 1 | 2 | 3
  tannin: 1 | 2 | 3
  body: 1 | 2 | 3
  summary: string
  box: Box
}

export type Recognition = {
  image: { width: number; height: number }
  wines: Wine[]
}

export const TYPE_LABEL: Record<WineType, string> = {
  red: '레드',
  white: '화이트',
  rose: '로제',
  sparkling: '스파클링',
  sweet: '스위트',
}

export function formatPrice(price: number | null) {
  return price == null ? '가격 미확인' : `${price.toLocaleString('ko-KR')}원`
}
