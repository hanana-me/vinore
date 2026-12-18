import wines from './data/wines.json'
import type { Bottle, ShelfWine, Wine } from './types.ts'

/** 와인 정보 표 (data/wines.csv → src/data/wines.json) */
export const CATALOG = wines as Wine[]

const byId = new Map(CATALOG.map((w) => [w.id, w]))

const normalize = (s: string) => s.toLowerCase().replace(/[\s·\-_'".,()]/g, '')
const byName = new Map(CATALOG.map((w) => [normalize(w.name), w]))

/** 인식한 병을 와인 정보와 연결한다. id가 있으면 id로, 없으면 이름으로 찾는다. */
export function attachInfo(bottle: Bottle): ShelfWine {
  const info = (bottle.wineId && byId.get(bottle.wineId)) || byName.get(normalize(bottle.name)) || null
  return { ...bottle, info }
}
