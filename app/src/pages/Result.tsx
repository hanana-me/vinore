import { useEffect, useRef, useState } from 'react'
import BottleThumb from '../components/BottleThumb.tsx'
import PhotoBoxes from '../components/PhotoBoxes.tsx'
import SampleNotice from '../components/SampleNotice.tsx'
import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import type { Scan } from '../recognize.ts'
import { FOOD_LABEL, tasteLines, type RecommendResult } from '../recommend.ts'
import { formatPrice, typeClass, typeLabel, type ShelfWine } from '../types.ts'

type Props = {
  scan: Scan
  rec: RecommendResult
  onBack: () => void
  onRetry: () => void
  onHome: () => void
  /** 후보가 부족할 때 금액대·도수 조건만 다시 고르기 */
  onAdjust: (key: 'budget' | 'abv') => void
}

const FIRST = 3

/** ⑤ 추천 결과 — 사진(상단 고정) + 추천 카드, 카드 탭 시 사진 위 위치 강조 (prd 7.8~7.9) */
function Result({ scan, rec, onBack, onRetry, onHome, onAdjust }: Props) {
  const { result, imageUrl, isSample } = scan
  const [activeId, setActiveId] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)
  const photoRef = useRef<HTMLDivElement>(null)
  const shown = useRef(false)

  const visible = showAll ? rec.picks : rec.picks.slice(0, FIRST)

  useEffect(() => {
    if (shown.current) return
    shown.current = true
    track('recommendation_shown', {
      count: Math.min(rec.picks.length, FIRST),
      wineIds: rec.picks.slice(0, FIRST).map((p) => p.wine.info?.id ?? p.wine.name),
      scores: rec.picks.slice(0, FIRST).map((p) => p.score),
      candidates: rec.candidateCount,
      generic: rec.generic,
    })
  }, [rec])

  const locate = (w: ShelfWine, from: 'card' | 'photo' | 'unknown') => {
    setActiveId(w.id)
    if (from !== 'photo') track('wine_card_tapped', { bottleId: w.id, wineId: w.info?.id ?? null, from })
    track('wine_located', { from: 'recommend', bottleId: w.id })
    photoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const byId = new Map(scan.wines.map((w) => [w.id, w]))
  const boxes = visible.map((p, i) => ({ id: p.wine.id, box: p.wine.box, label: String(i + 1) }))
  // 가격 미확인 와인을 탭했을 때만 그 테두리를 추가로 보여 준다
  const unknownActive = rec.priceUnknown.find((w) => w.id === activeId)
  if (unknownActive) boxes.push({ id: unknownActive.id, box: unknownActive.box, label: '?' })

  return (
    <main className="result">
      <TopBar title="오늘의 추천" onBack={onBack} />

      <div className="result__photo" ref={photoRef}>
        <PhotoBoxes
          imageUrl={imageUrl}
          width={result.image.width}
          height={result.image.height}
          boxes={boxes}
          activeId={activeId}
          onBoxTap={(id) => {
            const w = byId.get(id)
            if (w) locate(w, 'photo')
          }}
        />
      </div>

      <section className="result__body">
        {isSample && <SampleNotice />}

        <h1 className="result__heading">
          {rec.picks.length === 0
            ? '고른 조건에 맞는 와인이 이 진열장에 없어요'
            : `이 진열장에서 ${rec.picks.length}병을 골랐어요`}
        </h1>

        {rec.limitedBy.length > 0 && (
          <div className="notice notice--action">
            <p>
              {rec.limitedBy.length === 2 ? '금액대나 도수' : rec.limitedBy[0] === 'budget' ? '금액대' : '도수'} 조건을
              바꾸면 더 많은 와인을 볼 수 있어요.
            </p>
            <div className="notice__buttons">
              {rec.limitedBy.includes('budget') && (
                <button type="button" className="pill" onClick={() => onAdjust('budget')}>
                  금액대 바꾸기
                </button>
              )}
              {rec.limitedBy.includes('abv') && (
                <button type="button" className="pill" onClick={() => onAdjust('abv')}>
                  도수 바꾸기
                </button>
              )}
            </div>
          </div>
        )}

        <ol className="cards">
          {visible.map(({ wine, reason }, i) => {
            const info = wine.info
            const origin = [info?.country, info?.region].filter(Boolean).join(' · ')
            const foods = (info?.food_pairing ?? [])
              .filter((f): f is keyof typeof FOOD_LABEL => f in FOOD_LABEL && f !== 'none')
              .slice(0, 2)
              .map((f) => FOOD_LABEL[f])
            const active = wine.id === activeId
            return (
              <li key={wine.id}>
                <button
                  type="button"
                  className={active ? 'card card--active' : 'card'}
                  onClick={() => locate(wine, 'card')}
                >
                  <span className="card__side">
                    <span className="card__rank">{i + 1}</span>
                    <BottleThumb imageUrl={imageUrl} image={result.image} box={wine.box} />
                  </span>
                  <span className="card__main">
                    <span className="card__head">
                      <span className={`badge ${typeClass(wine)}`}>{typeLabel(wine)}</span>
                      <span className="card__price">{formatPrice(wine.price, true)}</span>
                    </span>
                    <span className="card__name">{info?.name ?? wine.name}</span>
                    {(origin || info?.grape.length) && (
                      <span className="card__meta">
                        {[origin, info?.grape.join(', '), info?.abv != null ? `${info.abv}%` : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                    {info?.summary && <span className="card__summary">{info.summary}</span>}
                    {tasteLines(info).length > 0 && (
                      <span className="card__taste">
                        {tasteLines(info).map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </span>
                    )}
                    <span className="card__reason">{reason}</span>
                    {foods.length > 0 && <span className="card__food">어울리는 음식 · {foods.join(', ')}</span>}
                    <span className="card__locate">{active ? '사진에서 표시 중' : '진열장 위치 보기'}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {!showAll && rec.picks.length > FIRST && (
          <button type="button" className="action action--secondary action--center" onClick={() => setShowAll(true)}>
            <span className="action__title">추천 {rec.picks.length - FIRST}병 더 보기</span>
          </button>
        )}

        {rec.priceUnknown.length > 0 && (
          <section className="unknown">
            <h2 className="unknown__title">가격표가 안 보이는 와인</h2>
            <ul className="winelist">
              {rec.priceUnknown.map((wine) => (
                <li key={wine.id}>
                  <button
                    type="button"
                    className={wine.id === activeId ? 'winerow winerow--active' : 'winerow'}
                    onClick={() => locate(wine, 'unknown')}
                  >
                    <span className={`badge ${typeClass(wine)}`}>{typeLabel(wine)}</span>
                    <span className="winerow__name">{wine.info?.name ?? wine.name}</span>
                    <span className="badge badge--unknown">가격 미확인</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="result__actions">
          <button type="button" className="action action--secondary action--center" onClick={onRetry}>
            <span className="action__title">다시 고르기</span>
          </button>
          <button type="button" className="textlink" onClick={onHome}>
            처음으로
          </button>
        </div>
      </section>
    </main>
  )
}

export default Result
