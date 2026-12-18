import { attachInfo, CATALOG } from './catalog.ts'
import shelf from './mock/shelf.json'
import { guessShelf, type GuessBottle } from './shelfGuess.ts'
import type { Bottle, Recognition, ShelfWine } from './types.ts'

export type Scan = {
  /** 화면에 보여 줄 사진 주소 (테두리 좌표의 기준 이미지) */
  imageUrl: string
  result: Recognition
  /** 인식한 병 + 와인 정보 */
  wines: ShelfWine[]
  /** 사용자가 찍은 사진 대신 예시 진열장을 보여 주는 중인지 */
  isSample: boolean
  /** 사진 글자 일부로 추정한 결과인지 (prd.md 8.1.2) */
  isGuess?: boolean
}

const SAMPLE_URL = `${import.meta.env.BASE_URL}mock/shelf.svg`
const REAL_WINES = CATALOG.filter((w) => !w.sample)
const nameOf = new Map(CATALOG.map((w) => [w.id, w.name]))

/** 예시 진열장 (목업) */
async function sampleShelf(): Promise<Scan> {
  await new Promise((resolve) => setTimeout(resolve, 700))
  const result = shelf as Recognition
  return { imageUrl: SAMPLE_URL, result, wines: result.bottles.map(attachInfo), isSample: false }
}

/** 앨범에서 한 번에 고를 수 있는 사진 수 (prd.md 8.1.2) */
export const MAX_PHOTOS = 5

/**
 * 사진이 있으면 폰 안에서 글자를 읽어 진열장 와인을 추정하고(prd.md 8.1.2),
 * 없으면(예시 진열장 보기) 목업 결과를 돌려준다.
 * 여러 장이면 사진마다 추정해 한 목록으로 합치고, 같은 와인은 한 병으로 센다.
 * 추정한 와인이 없으면 오류 → 인식 실패 화면.
 */
export async function recognize(photos: File[] | null): Promise<Scan> {
  // 개발 서버에서 주소 뒤에 ?mock-fail 을 붙이면 인식 실패 화면을 확인할 수 있다
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('mock-fail')) {
    throw new Error('mock recognition failure')
  }
  if (!photos?.length) return sampleShelf()

  const { readPhotosText, stackPhotos } = await import('./ocr.ts')
  const pages = await readPhotosText(photos.slice(0, MAX_PHOTOS))
  const stacked = stackPhotos(pages)

  const byWine = new Map<string, GuessBottle>()
  pages.forEach((page, i) => {
    const { scale, y } = stacked.placements[i]
    for (const g of guessShelf(page.words, page.image, REAL_WINES)) {
      const box = {
        x: Math.round(g.box.x * scale),
        y: Math.round(g.box.y * scale + y),
        w: Math.round(g.box.w * scale),
        h: Math.round(g.box.h * scale),
      }
      const prev = byWine.get(g.wineId)
      // 같은 와인은 한 병으로: 가격표를 읽은 쪽, 그다음 근거가 더 확실한 쪽
      const better = !prev || (g.price != null && prev.price == null) || ((g.price != null) === (prev.price != null) && g.score > prev.score)
      if (better) byWine.set(g.wineId, { ...g, box })
    }
  })

  const bottles: Bottle[] = [...byWine.values()].map((g, i) => {
    const ref = REAL_WINES.find((w) => w.id === g.wineId)?.price_krw ?? null
    const price = g.price ?? ref
    return {
      id: `p${i + 1}`,
      wineId: g.wineId,
      name: nameOf.get(g.wineId) ?? g.evidence.join(' '),
      price,
      priceVisible: price != null,
      priceRef: g.price == null && ref != null,
      box: g.box,
      guess: { evidence: g.evidence, others: g.others.map((id) => nameOf.get(id) ?? id) },
    }
  })
  const result: Recognition = { image: stacked.image, bottles }
  return { imageUrl: stacked.imageUrl, result, wines: bottles.map(attachInfo), isSample: false, isGuess: true }
}
