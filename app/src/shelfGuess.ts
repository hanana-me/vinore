/**
 * 사진 글자 조각 → 진열장 와인 추정 (docs/prd.md 8.1.2)
 * 글자 인식기가 읽은 단어(위치 포함)를 병 라벨 단위로 묶고,
 * 읽힌 조각만으로 와인 정보 표에서 어떤 와인인지 추정한다.
 * (scripts 에서도 시험할 수 있도록 다른 앱 파일을 import 하지 않는다)
 */

export type OcrWord = {
  text: string
  /** 0~100 */
  confidence: number
  bbox: { x0: number; y0: number; x1: number; y1: number }
}

type GuessWine = {
  id: string
  name: string
  name_en?: string | null
  grape: string[]
  region: string | null
}

export type GuessBottle = {
  wineId: string
  /** 근거가 된 사진 속 글자 */
  evidence: string[]
  /** 구분이 안 되는 다른 후보 와인 id (확실하면 빈 배열) */
  others: string[]
  score: number
  price: number | null
  box: { x: number; y: number; w: number; h: number }
}

/* ---------- 단어 다듬기 ---------- */

/** 너무 흔해서 와인을 구분하지 못하는 단어 */
const STOP = new Set([
  'wine', 'wines', 'vin', 'vino', 'vins', 'the', 'and', 'of', 'de', 'di', 'del', 'della', 'des', 'du', 'la', 'le',
  'les', 'el', 'los', 'red', 'white', 'rose', 'rosé', 'blanc', 'rouge', 'tinto', 'rosso', 'bianco', 'brut',
  'dry', 'sweet', 'product', 'produce', 'estate', 'bottled', 'contains', 'sulfites', 'alc', 'vol', 'ml',
  '와인', '레드', '화이트', '로제',
])

/** 종류를 나타내는 낱말 — 점수에는 안 쓰지만, 이름에 있는데 안 읽혔으면 감점 (예: Moscato vs Moscato Rosé) */
const TYPE_WORDS = new Set(['rose', 'blanc', 'rouge', 'brut', 'rosso', 'bianco', 'tinto', 'sweet', 'dry', '로제', '브뤼'])
/** 종류 낱말이 안 읽혔을 때 감점 (드문 이름 단어 하나쯤) */
const TYPE_MISSING = 3

/** 근거 글자 길이가 이보다 짧으면 추정하지 않는다 (RIO·PET 같은 세 글자 잡음 방지). 한글은 한 글자를 2.5로 센다 */
export const MIN_EVIDENCE = 5

const LATIN_ACCENT = /[\u00c0-\u024f]/g

export function cleanToken(raw: string) {
  let t = raw.toLowerCase().normalize('NFC')
  t = t.replace(LATIN_ACCENT, (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
  // 글자 사이에 낀 숫자는 흔한 오인식으로 본다 (M0NTES → montes, CHATEAU → chateau)
  if (/[a-z]/.test(t)) t = t.replace(/0/g, 'o').replace(/1/g, 'l').replace(/5/g, 's')
  return t.replace(/[^a-z\uac00-\ud7a3]/g, '')
}

function rawTokens(text: string) {
  return text.split(/[\s·,./()'’&\-_|]+/).map(cleanToken)
}

function tokensOf(text: string) {
  return rawTokens(text)
    .filter((t) => (/[\uac00-\ud7a3]/.test(t) ? t.length >= 2 : t.length >= 3) && !STOP.has(t))
}

/* ---------- 와인 정보 표 → 단어 사전 ---------- */

type Index = {
  /** tokens: 이름·품종·지역 단어 / nameTokens: 이름 단어 (안 보인 이름 단어만 감점) */
  wines: { id: string; tokens: string[]; nameTokens: Set<string>; typeWords: string[] }[]
  idf: Map<string, number>
  vocab: string[]
}

const indexCache = new WeakMap<readonly GuessWine[], Index>()

function buildIndex(catalog: readonly GuessWine[]): Index {
  const cached = indexCache.get(catalog)
  if (cached) return cached
  const wines = catalog.map((w) => ({
    id: w.id,
    nameTokens: new Set([...tokensOf(w.name_en ?? ''), ...tokensOf(w.name)]),
    typeWords: [...new Set([...rawTokens(w.name_en ?? ''), ...rawTokens(w.name)].filter((t) => TYPE_WORDS.has(t)))],
    tokens: [
      ...new Set([
        ...tokensOf(w.name_en ?? ''),
        ...tokensOf(w.name),
        ...w.grape.flatMap(tokensOf),
        ...tokensOf(w.region ?? ''),
      ]),
    ],
  }))
  const df = new Map<string, number>()
  for (const w of wines) for (const t of w.tokens) df.set(t, (df.get(t) ?? 0) + 1)
  const n = wines.length
  const idf = new Map([...df].map(([t, d]) => [t, Math.log((n + 1) / d)]))
  const index = { wines, idf, vocab: [...df.keys()] }
  indexCache.set(catalog, index)
  return index
}

/* ---------- 조각 ↔ 단어 비교 ---------- */

function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      rowMin = Math.min(rowMin, cur[j])
    }
    if (rowMin > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

/** 읽힌 조각 t가 사전 단어 v와 얼마나 같은지 (0~1) */
export function tokenFit(t: string, v: string) {
  if (t === v) return 1
  const hangul = /[\uac00-\ud7a3]/.test(v)
  const minPrefix = hangul ? 2 : 4
  // 앞부분만 읽힘 (TALB → talbot) / 붙은 글자 (montesalpha 처럼 길게 읽힘)
  if (t.length >= minPrefix && v.startsWith(t)) return 0.6 + 0.35 * (t.length / v.length)
  if (v.length >= 5 && t.startsWith(v)) return 0.85
  // 한글은 띄어쓰기 없이 이어 읽히기도 한다 (타카소비뇽블랑 ⊃ 타카)
  if (hangul && v.length >= 2 && t.length > v.length && t.includes(v)) return 0.85
  if (hangul) {
    // 한글은 세 글자 이상에서 한 글자 틀림까지 (소비능 → 소비뇽)
    return t.length >= 3 && v.length >= 3 && editDistance(t, v, 1) <= 1 ? 0.75 : 0
  }
  // 한두 글자 틀림
  const max = v.length >= 8 ? 2 : v.length >= 4 ? 1 : 0
  if (max === 0) return 0
  const d = editDistance(t, v, max)
  return d <= max ? 0.85 - 0.1 * d : 0
}

/** 조각 묶음과 가장 잘 맞는 와인 (애매하면 null) */
export const GUESS_MIN = 4.2
export const GUESS_MARGIN = 1.2
/** 후보가 이보다 많으면 추정하지 않는다 */
export const GUESS_MAX_CANDIDATES = 4

export function guessWine(fragments: string[], catalog: readonly GuessWine[]) {
  const { wines, idf, vocab } = buildIndex(catalog)
  const toks = [...new Set(fragments.flatMap(tokensOf))]
  // 조각마다 사전 단어별 최고 적합도
  const fitByWord = new Map<string, { fit: number; from: string }>()
  const known = new Set(vocab)
  for (const t of toks) {
    for (const v of vocab) {
      // 조각이 사전에 그대로 있는 단어면(예: cabernet) 다른 단어(cabernets)와 비슷하다고 보지 않는다
      if (known.has(t) && t !== v) continue
      const f = tokenFit(t, v)
      if (f > 0 && f > (fitByWord.get(v)?.fit ?? 0)) fitByWord.set(v, { fit: f, from: t })
    }
  }
  const latin = toks.some((t) => /[a-z]/.test(t))
  const hangul = toks.some((t) => /[\uac00-\ud7a3]/.test(t))
  const sameScript = (v: string) => (/[a-z]/.test(v) ? latin : hangul)
  const seenRaw = new Set(fragments.flatMap(rawTokens))
  const evidenceLength = (ev: string[]) =>
    ev.reduce((n, t) => n + (/[\uac00-\ud7a3]/.test(t) ? t.length * 2.5 : t.length), 0)

  // 와인 정보 표의 어떤 단어와도 닮지 않은 '진짜 낱말' (표에 없는 와인의 이름일 가능성)
  const matchedFrags = new Set([...fitByWord.values()].map((h) => h.from))
  const unexplained = toks.filter((t) => /^[a-z]{5,}$/.test(t) && /[aeiou]/.test(t) && !matchedFrags.has(t))

  const scored: { id: string; score: number; rank: number; evidence: string[]; strong: boolean }[] = []
  for (const w of wines) {
    let score = 0
    let missing = 0
    const evidence: string[] = []
    let strong = false
    const used = new Set<string>()
    for (const v of w.tokens) {
      const hit = fitByWord.get(v)
      // 이어 읽힌 긴 한글 조각은 여러 단어의 근거가 될 수 있다
      const shareable = hit != null && /^[\uac00-\ud7a3]{4,}$/.test(hit.from)
      if (!hit || (used.has(hit.from) && !shareable)) {
        // 읽힌 글자와 같은 문자(영문/한글)인데 안 보인 단어 → 조금 감점 (예: Shiraz vs Shiraz Reserve)
        if (w.nameTokens.has(v) && sameScript(v)) missing += idf.get(v) ?? 0
        continue
      }
      used.add(hit.from) // 한 조각은 한 단어의 근거로만
      if (hit.fit >= 0.85) strong = true
      score += hit.fit * (idf.get(v) ?? 0)
      if (!evidence.includes(hit.from)) evidence.push(hit.from)
    }
    for (const t of w.typeWords) if (!seenRaw.has(t) && sameScript(t)) missing += TYPE_MISSING
    if (score > 0 && evidenceLength(evidence) >= MIN_EVIDENCE) {
      scored.push({ id: w.id, score, rank: score - 0.3 * missing, evidence, strong })
    }
  }
  scored.sort((a, b) => b.rank - a.rank)
  const best = scored[0]
  if (!best || best.score < GUESS_MIN) return null
  // 근거에 확실한 일치(같은 단어·긴 앞부분)가 하나는 있어야 한다 (PASEO → Passo, TORRE·토레 → Torresella 방지)
  if (!best.strong) return null
  // 같은 라벨에 표와 무관한 낱말이 근거만큼 많으면, 표에 없는 와인일 가능성이 크다 (LA TORRE DE ARINZANO → Torresella)
  if (unexplained.length >= best.evidence.length) return null
  const second = scored[1]?.rank ?? 0
  // 1위가 확실하면 그 와인, 아니면 비슷한 후보(같은 생산자 등)가 몇 병 안 될 때만 1위를 대표로 쓴다
  const close = scored.filter((c) => c.score >= GUESS_MIN && best.rank - c.rank < GUESS_MARGIN)
  if (close.length > GUESS_MAX_CANDIDATES) return null
  return {
    id: best.id,
    score: best.score,
    evidence: best.evidence,
    second: Math.max(0, second),
    /** 1위와 구분이 안 되는 다른 후보 와인 id */
    others: close.slice(1).map((c) => c.id),
  }
}

/* ---------- 단어 위치 → 라벨 묶음 ---------- */

type Group = { words: OcrWord[]; x0: number; y0: number; x1: number; y1: number }

export function groupWords(words: OcrWord[]): Group[] {
  const n = words.length
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  const h = (w: OcrWord) => Math.max(4, w.bbox.y1 - w.bbox.y0)
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = words[i].bbox
      const b = words[j].bbox
      const lh = Math.max(h(words[i]), h(words[j]))
      const xGap = Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1) // 음수면 가로로 겹침
      const yGap = Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1)
      const sameLine = yGap < 0 && xGap < lh * 1.2
      const stacked = xGap < lh * 0.5 && yGap < lh * 1.8
      if (sameLine || stacked) parent[find(i)] = find(j)
    }
  }
  const map = new Map<number, OcrWord[]>()
  words.forEach((w, i) => map.set(find(i), [...(map.get(find(i)) ?? []), w]))
  return [...map.values()].map((ws) => ({
    words: ws,
    x0: Math.min(...ws.map((w) => w.bbox.x0)),
    y0: Math.min(...ws.map((w) => w.bbox.y0)),
    x1: Math.max(...ws.map((w) => w.bbox.x1)),
    y1: Math.max(...ws.map((w) => w.bbox.y1)),
  }))
}

/* ---------- 가격표 ---------- */

// 39,800원 → 영어 인식기가 '원'을 숫자로 읽어 39,8008 처럼 끝에 한 글자가 붙기도 한다
const PRICE = /^₩?(\d{1,3}(?:[,.]\d{3})+|\d{4,6})(?:원|\d|[a-z])?$/i

function parsePrice(text: string) {
  const m = text.replace(/\s/g, '').match(PRICE)
  if (!m) return null
  const v = Number(m[1].replace(/[,.]/g, ''))
  return v >= 3000 && v <= 3000000 ? v : null
}

/* ---------- 전체 ---------- */

/**
 * 사진 한 장의 단어들 → 추정한 와인 목록.
 * 라벨 글자가 주된 근거이고, 가격표는 읽히면 가격으로만 붙인다.
 */
export function guessShelf(
  words: OcrWord[],
  image: { width: number; height: number },
  catalog: readonly GuessWine[],
): GuessBottle[] {
  const usable = joinHangul(words.filter((w) => w.confidence >= 30 && w.text.trim()))
  const prices = usable
    .map((w) => ({ w, value: parsePrice(w.text) }))
    .filter((p): p is { w: OcrWord; value: number } => p.value != null)
  // 글자 잡음(|, /, 한 글자 기호)은 묶음을 사슬처럼 이어 붙이므로 뺀다: 글자 2개 이상, 대부분이 글자인 단어만
  const textWords = usable.filter((w) => parsePrice(w.text) == null && isWordLike(w.text))

  const groups = groupWords(textWords)
  const found = new Map<string, GuessBottle & { group: Group }>()

  const guessOf = (g: Group) =>
    guessWine(
      g.words.map((w) => w.text),
      catalog,
    )
  const keep = (g: Group, guess: NonNullable<ReturnType<typeof guessWine>>) => {
    const prev = found.get(guess.id)
    if (!prev || guess.score > prev.score) {
      found.set(guess.id, { wineId: guess.id, evidence: guess.evidence, others: guess.others, score: guess.score, price: null, box: toBox(g, image), group: g })
    }
  }
  const mergeGroups = (a: Group, b: Group): Group => ({
    words: [...a.words, ...b.words],
    x0: Math.min(a.x0, b.x0),
    y0: Math.min(a.y0, b.y0),
    x1: Math.max(a.x1, b.x1),
    y1: Math.max(a.y1, b.y1),
  })

  // 1) 라벨 묶음마다 추정
  const results = new Map(groups.map((g) => [g, guessOf(g)]))
  for (const [g, guess] of results) if (guess) keep(g, guess)

  // 2) 못 찾았거나 후보가 여럿인 묶음은 바로 위·아래 묶음과 합쳐 다시 본다
  //    (라벨의 품종 글자가 이름과 떨어져 있는 경우: SHIRAZ … [yellow tail])
  for (const g of groups) {
    const own = results.get(g)
    if (own && own.others.length === 0) continue
    const lineH = Math.max(...g.words.map((w) => w.bbox.y1 - w.bbox.y0))
    const near = groups
      .filter((o) => o !== g && Math.min(g.x1, o.x1) - Math.max(g.x0, o.x0) > 0)
      .filter((o) => Math.max(o.y0 - g.y1, g.y0 - o.y1) < lineH * 6)
      .sort((a, b) => Math.abs(a.y0 - g.y0) - Math.abs(b.y0 - g.y0))[0]
    if (!near) continue
    const merged = mergeGroups(g, near)
    const guess = guessOf(merged)
    if (!guess) continue
    const nearOwn = results.get(near)
    // 합친 결과가 원래 추정보다 낫거나(후보가 줄어듦) 새로 찾았을 때만 바꾼다
    const better = (r: ReturnType<typeof guessWine> | undefined) => !r || guess.others.length < r.others.length
    if (!better(own) || (nearOwn && !better(nearOwn))) continue
    for (const r of [own, nearOwn]) {
      if (r && r.id !== guess.id && found.get(r.id)?.group && [g, near].includes(found.get(r.id)!.group)) found.delete(r.id)
    }
    keep(merged, guess)
  }

  // 가격표: 가장 가까운 라벨(같은 칸, 아래쪽 우선)에 붙인다
  const bottles = [...found.values()]
  for (const p of prices) {
    const cx = (p.w.bbox.x0 + p.w.bbox.x1) / 2
    const cy = (p.w.bbox.y0 + p.w.bbox.y1) / 2
    let best: (typeof bottles)[number] | null = null
    let bestD = Infinity
    for (const b of bottles) {
      const bx = (b.group.x0 + b.group.x1) / 2
      const dy = cy - b.group.y1
      const d = Math.abs(cx - bx) * 1.5 + (dy >= 0 ? dy : -dy * 3)
      if (d < bestD) {
        bestD = d
        best = b
      }
    }
    if (best && bestD < image.width * 0.35 && best.price == null) best.price = p.value
  }

  return bottles
    .sort((a, b) => a.group.y0 - b.group.y0 || a.group.x0 - b.group.x0)
    .map((b) => ({ wineId: b.wineId, evidence: b.evidence, others: b.others, score: b.score, price: b.price, box: b.box }))
}

/** 라벨 묶음 → 병 전체를 대략 감싸는 테두리 */
function toBox(g: Group, image: { width: number; height: number }) {
  const gw = g.x1 - g.x0
  const gh = g.y1 - g.y0
  const w = Math.max(gw * 1.4, image.width * 0.06)
  const cx = (g.x0 + g.x1) / 2
  const x = Math.max(0, cx - w / 2)
  const y = Math.max(0, g.y0 - gh * 1.2 - image.height * 0.04)
  const y1 = Math.min(image.height, g.y1 + gh * 0.8 + image.height * 0.02)
  return { x: Math.round(x), y: Math.round(y), w: Math.round(Math.min(w, image.width - x)), h: Math.round(y1 - y) }
}

/** 한글이 한 글자씩 끊겨 읽힌 경우(몬|테|스) 같은 줄의 붙은 글자를 한 단어로 잇는다 */
export function joinHangul(words: OcrWord[]) {
  const isHangul = (t: string) => /^[\uac00-\ud7a3]+$/.test(t)
  const sorted = [...words].sort((a, b) => a.bbox.x0 - b.bbox.x0) // 왼쪽부터 (같은 줄도 글자마다 높이가 조금씩 다르다)
  const out: OcrWord[] = []
  for (const w of sorted) {
    const prev = out.find(
      (p) =>
        isHangul(p.text) &&
        isHangul(w.text) &&
        Math.abs(p.bbox.y0 - w.bbox.y0) < (p.bbox.y1 - p.bbox.y0) * 0.5 &&
        w.bbox.x0 - p.bbox.x1 >= -(p.bbox.y1 - p.bbox.y0) && // 글자 상자가 조금 겹치기도 한다
        w.bbox.x1 > p.bbox.x1 &&
        w.bbox.x0 - p.bbox.x1 < (p.bbox.y1 - p.bbox.y0) * 0.6,
    )
    if (prev) {
      prev.text += w.text
      prev.confidence = Math.min(prev.confidence, w.confidence)
      prev.bbox = { ...prev.bbox, x1: w.bbox.x1, y1: Math.max(prev.bbox.y1, w.bbox.y1) }
    } else {
      out.push({ ...w, bbox: { ...w.bbox } })
    }
  }
  return out
}

function isWordLike(text: string) {
  const letters = (text.match(/[A-Za-z\u00c0-\u024f\uac00-\ud7a3]/g) ?? []).length
  return letters >= 2 && letters / text.replace(/\s/g, '').length >= 0.6
}
