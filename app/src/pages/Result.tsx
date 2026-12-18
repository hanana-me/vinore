import { useEffect, useRef, useState } from 'react'
import PhotoBoxes from '../components/PhotoBoxes.tsx'
import SampleNotice from '../components/SampleNotice.tsx'
import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import type { Scan } from '../recognize.ts'
import { tasteSummary, type RecommendResult } from '../recommend.ts'
import { TYPE_LABEL, formatPrice } from '../types.ts'

type Props = {
  scan: Scan
  rec: RecommendResult
  onBack: () => void
  onRetry: () => void
  onHome: () => void
}

/** ⑤ 추천 결과 — 사진(상단 고정) + 추천 카드, 카드 탭 시 사진 위 위치 강조 */
function Result({ scan, rec, onBack, onRetry, onHome }: Props) {
  const { result, imageUrl, isSample } = scan
  const [activeId, setActiveId] = useState<string | null>(null)
  const photoRef = useRef<HTMLDivElement>(null)
  const shown = useRef(false)

  useEffect(() => {
    if (shown.current) return
    shown.current = true
    track('recommendation_shown', {
      count: rec.picks.length,
      wineIds: rec.picks.map((p) => p.wine.id),
      tooFew: rec.tooFew,
    })
  }, [rec])

  const locate = (id: string, from: 'card' | 'photo' | 'unknown') => {
    setActiveId(id)
    if (from !== 'photo') track('wine_card_tapped', { wineId: id, from })
    track('wine_located', { from: 'recommend', wineId: id })
    photoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const boxes = rec.picks.map((p, i) => ({ id: p.wine.id, box: p.wine.box, label: String(i + 1) }))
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
          onBoxTap={(id) => locate(id, 'photo')}
        />
      </div>

      <section className="result__body">
        {isSample && <SampleNotice />}

        {rec.picks.length === 0 ? (
          <h1 className="result__heading">이 금액대에는 고를 와인이 없어요</h1>
        ) : (
          <h1 className="result__heading">이 진열장에서 {rec.picks.length}병을 골랐어요</h1>
        )}
        {rec.tooFew && <p className="notice">금액대를 넓혀 보면 더 많이 추천해 드릴 수 있어요</p>}

        <ol className="cards">
          {rec.picks.map(({ wine, reason }, i) => (
            <li key={wine.id}>
              <button
                type="button"
                className={wine.id === activeId ? 'card card--active' : 'card'}
                onClick={() => locate(wine.id, 'card')}
              >
                <span className="card__rank">{i + 1}</span>
                <span className="card__main">
                  <span className="card__head">
                    <span className={`badge badge--${wine.type}`}>{TYPE_LABEL[wine.type]}</span>
                    <span className="card__price">{formatPrice(wine.price)}</span>
                  </span>
                  <span className="card__name">{wine.name}</span>
                  <span className="card__summary">{wine.summary}</span>
                  <span className="card__reason">{reason}</span>
                  <span className="card__taste">{tasteSummary(wine)}</span>
                  <span className="card__locate">{wine.id === activeId ? '사진에서 표시 중' : '진열장 위치 보기'}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        {rec.priceUnknown.length > 0 && (
          <section className="unknown">
            <h2 className="unknown__title">가격표가 안 보이는 와인</h2>
            <ul className="winelist">
              {rec.priceUnknown.map((wine) => (
                <li key={wine.id}>
                  <button
                    type="button"
                    className={wine.id === activeId ? 'winerow winerow--active' : 'winerow'}
                    onClick={() => locate(wine.id, 'unknown')}
                  >
                    <span className={`badge badge--${wine.type}`}>{TYPE_LABEL[wine.type]}</span>
                    <span className="winerow__name">{wine.name}</span>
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
