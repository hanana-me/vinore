import type { OcrWord } from './shelfGuess.ts'

/**
 * 폰 안 글자 인식 (docs/prd.md 8.1.2) — 사진은 폰 밖으로 보내지 않는다.
 * 인식기(Tesseract)는 처음 쓸 때만 불러오고, 언어 데이터(영어+한국어)는 처음 한 번 내려받는다.
 */

/** 인식에 쓰는 사진의 긴 변 (크면 느리고, 작으면 라벨 글자가 뭉개진다) */
const MAX_SIDE = 2000

export type OcrResult = {
  words: OcrWord[]
  image: { width: number; height: number }
  /** 인식에 쓴 사진 (인식 좌표와 같은 크기) — 결과 화면용 */
  canvas: HTMLCanvasElement
}

async function loadPhoto(photo: File) {
  const bitmap = await createImageBitmap(photo, { imageOrientation: 'from-image' })
  // 작은 사진은 키워서 읽는다 (글자가 작으면 인식기가 거의 못 읽는다) — 최대 2배
  const scale = Math.min(2, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  ctx.drawImage(bitmap, 0, 0, width, height)
  // 키운 사진이면 원래 크기 사본도 둔다 (키우면 오히려 놓치는 글자가 있다)
  let original: HTMLCanvasElement | null = null
  if (scale > 1.2) {
    original = document.createElement('canvas')
    original.width = bitmap.width
    original.height = bitmap.height
    original.getContext('2d')?.drawImage(bitmap, 0, 0)
  }
  bitmap.close()
  return { canvas, width, height, original, scale }
}

/** 흑백 + 대비를 높인 사본 (라벨 글자를 조금 더 잘 읽는다) */
function contrastCopy(src: HTMLCanvasElement) {
  const canvas = document.createElement('canvas')
  canvas.width = src.width
  canvas.height = src.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return src
  ctx.filter = 'grayscale(1) contrast(1.6)'
  ctx.drawImage(src, 0, 0)
  return canvas
}

/** 사진 여러 장을 차례로 읽는다 (인식기는 한 번만 띄운다) */
export async function readPhotosText(photos: File[]): Promise<OcrResult[]> {
  const { createWorker, PSM } = await import('tesseract.js')
  // 라벨용(영어+한국어)과 가격표용(영어만 — 한국어를 함께 쓰면 숫자를 자주 놓친다) 인식기
  const [worker, digits] = await Promise.all([createWorker(['eng', 'kor']), createWorker('eng')])
  try {
    await digits.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
    const results: OcrResult[] = []
    for (const photo of photos) {
      const { canvas, width, height, original, scale } = await loadPhoto(photo)
      const input = contrastCopy(canvas)
      // 여러 번 읽어 합친다: '흩어진 글자' 모드는 병 라벨을, '한 덩어리' 모드는 줄글과 가격표 숫자를 더 잘 읽는다
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT })
      let sparse = wordsOf((await worker.recognize(input, {}, { blocks: true })).data)
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK })
      const block = wordsOf((await worker.recognize(input, {}, { blocks: true })).data)
      const prices = wordsOf((await digits.recognize(canvas, {}, { blocks: true })).data).filter((w) =>
        /\d[\d,.]{3,}/.test(w.text),
      )
      if (original) {
        await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT })
        const small = wordsOf((await worker.recognize(contrastCopy(original), {}, { blocks: true })).data).map((w) => ({
          ...w,
          bbox: { x0: w.bbox.x0 * scale, y0: w.bbox.y0 * scale, x1: w.bbox.x1 * scale, y1: w.bbox.y1 * scale },
        }))
        sparse = mergeWords(sparse, small) // 같은 자리면 더 확실하게 읽은 쪽
      }
      // 가격표 숫자는 그 자리에 겹친 다른 글자(예: 따로 읽힌 '원')보다 앞선다
      const text = mergeWords(sparse, block).filter((w) => !prices.some((p) => overlap(p.bbox, w.bbox) > 0.5))
      results.push({ words: [...text, ...prices], image: { width, height }, canvas })
    }
    return results
  } finally {
    await Promise.all([worker.terminate(), digits.terminate()])
  }
}

/** 결과 화면용: 사진들을 같은 폭으로 맞춰 위아래로 이어 붙인다. 사진마다 (배율, 세로 위치)를 돌려준다 */
export function stackPhotos(results: OcrResult[], maxWidth = 1400) {
  const width = Math.min(maxWidth, Math.max(...results.map((r) => r.image.width)))
  const placements = results.reduce<{ scale: number; y: number }[]>((acc, r, i) => {
    const prev = acc[i - 1]
    const y = prev ? prev.y + Math.round(results[i - 1].image.height * prev.scale) : 0
    return [...acc, { scale: width / r.image.width, y }]
  }, [])
  const last = placements[placements.length - 1]
  const height = last.y + Math.round(results[results.length - 1].image.height * last.scale)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  results.forEach((r, i) => ctx.drawImage(r.canvas, 0, placements[i].y, width, r.image.height * placements[i].scale))
  return { imageUrl: canvas.toDataURL('image/jpeg', 0.85), image: { width, height }, placements }
}

type TessPage = { blocks: { paragraphs: { lines: { words: OcrWord[] }[] }[] }[] | null }

function wordsOf(page: TessPage): OcrWord[] {
  return (page.blocks ?? []).flatMap((b) =>
    b.paragraphs.flatMap((p) =>
      p.lines.flatMap((l) => l.words.map((w) => ({ text: w.text, confidence: w.confidence, bbox: w.bbox }))),
    ),
  )
}

/** 두 결과 합치기 — 같은 자리(많이 겹침)의 단어는 더 확실한 쪽만 남긴다 */
function mergeWords(a: OcrWord[], b: OcrWord[]) {
  const out = [...a]
  for (const w of b) {
    const i = out.findIndex((o) => overlap(o.bbox, w.bbox) > 0.5)
    if (i < 0) out.push(w)
    else if (w.confidence > out[i].confidence) out[i] = w
  }
  return out
}

function overlap(a: OcrWord['bbox'], b: OcrWord['bbox']) {
  const ix = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0))
  const iy = Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
  const area = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0))
  return area > 0 ? (ix * iy) / area : 0
}
