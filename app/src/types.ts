/** 와인 정보 (docs/prd.md 7.7절) — data/wines.csv 에서 만들어진다 */

export type WineType = 'red' | 'white' | 'rose' | 'sparkling' | 'orange'
export type Sweetness = 'dry' | 'off_dry' | 'medium_sweet' | 'sweet'
export type Level = 'low' | 'medium' | 'high'
export type BodyLevel = 'light' | 'medium' | 'full'

export type Wine = {
  id: string
  name: string
  /** 영문 이름 (라벨 대조용) */
  name_en: string | null
  type: WineType | null
  grape: string[]
  country: string | null
  region: string | null
  vintage: number | null
  price_krw: number | null
  volume_ml: number | null
  sweetness: Sweetness | null
  tannin: Level | null
  body: BodyLevel | null
  acidity: Level | null
  abv: number | null
  aroma: string[]
  style_tags: string[]
  food_pairing: string[]
  occasion_tags: string[]
  summary: string | null
  price_source: string | null
  price_checked_at: string | null
  /** 예시(가상) 데이터 여부 */
  sample: boolean
}

/** 인식 결과 (docs/prd.md 8절) — 1차 목업 · 2차 API 공통 */
export type Box = { x: number; y: number; w: number; h: number }

export type Bottle = {
  id: string
  /** 와인 정보 표의 id (못 찾으면 null) */
  wineId: string | null
  /** 라벨에서 읽은 이름 */
  name: string
  /** 사진 속 가격표 가격 */
  price: number | null
  priceVisible: boolean
  /** 가격표를 못 읽어 와인 정보 표의 참고가를 쓴 경우 (prd.md 4절) */
  priceRef?: boolean
  box: Box
  /** 사진 글자 일부로 추정한 병 (prd.md 8.1.2) */
  guess?: {
    /** 근거가 된 사진 속 글자 */
    evidence: string[]
    /** 구분이 안 되는 다른 후보 와인 이름 */
    others: string[]
  }
}

export type Recognition = {
  image: { width: number; height: number }
  bottles: Bottle[]
}

/** 진열장의 한 병 = 인식 결과 + 와인 정보 */
export type ShelfWine = Bottle & { info: Wine | null }

export const TYPE_LABEL: Record<WineType, string> = {
  red: '레드 와인',
  white: '화이트 와인',
  rose: '로제 와인',
  sparkling: '스파클링 와인',
  orange: '오렌지 와인',
}

export function typeLabel(w: { info: Wine | null }) {
  return w.info?.type ? TYPE_LABEL[w.info.type] : '정보 준비 중'
}

/** 배지 색 구분용 (달콤한 레드는 디저트 와인으로) */
export function typeClass(w: { info: Wine | null }) {
  const t = w.info?.type
  if (!t) return 'badge--unknown'
  if (t === 'red' && w.info?.sweetness === 'sweet') return 'badge--dessert'
  return `badge--${t}`
}

export function formatPrice(price: number | null, approx = false) {
  if (price == null) return '가격 미확인'
  return `${approx ? '약 ' : ''}${price.toLocaleString('ko-KR')}원`
}

/** 가격 표시 — 가격표를 못 읽어 참고가를 쓴 경우 구분 (prd.md 4절) */
export function priceText(wine: Pick<ShelfWine, 'price' | 'priceRef'>, approx = false) {
  if (wine.price == null) return '가격 미확인'
  const won = wine.price.toLocaleString('ko-KR')
  return wine.priceRef ? `참고가 약 ${won}원` : `${approx ? '약 ' : ''}${won}원`
}
