/**
 * 측정 이벤트 기록 (docs/hypothesis.md · prd.md 9절)
 * 1차: 브라우저 콘솔 + localStorage('vinore.events', 최근 500개)
 */
export type EventName =
  | 'photo_captured'
  | 'wines_detected'
  | 'mood_selected'
  | 'budget_set'
  | 'recommendation_shown'
  | 'wine_card_tapped'
  | 'wine_located'

const KEY = 'vinore.events'
const LIMIT = 500

const sessionId =
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : String(Date.now())

export function track(name: EventName, data: Record<string, unknown> = {}) {
  const event = { name, at: new Date().toISOString(), session: sessionId, ...data }
  console.info('[비노레 이벤트]', name, data)
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown[]
    saved.push(event)
    localStorage.setItem(KEY, JSON.stringify(saved.slice(-LIMIT)))
  } catch {
    // 저장 공간이 없거나 막혀 있어도 앱 동작은 계속한다
  }
}

export function readEvents(): unknown[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown[]
  } catch {
    return []
  }
}
