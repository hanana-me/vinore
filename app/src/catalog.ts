import wines from './data/wines.json'
import { matchLabel } from './labelMatch.ts'
import type { Bottle, ShelfWine, Wine } from './types.ts'

/** 와인 정보 표 (data/wines.csv → src/data/wines.json) */
export const CATALOG = wines as Wine[]

const byId = new Map(CATALOG.map((w) => [w.id, w]))

/**
 * 인식한 병을 와인 정보와 연결한다 (prd.md 8.1.1).
 * id가 있으면 id로, 없으면 라벨 글자를 와인 이름과 대조해 찾는다. 애매하면 연결하지 않는다.
 */
export function attachInfo(bottle: Bottle): ShelfWine {
  const byWineId = bottle.wineId ? byId.get(bottle.wineId) : undefined
  if (byWineId) return { ...bottle, info: byWineId }
  return { ...bottle, info: matchLabel(bottle.name, CATALOG).item }
}
