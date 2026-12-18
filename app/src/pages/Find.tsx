import { useState } from 'react'
import PhotoBoxes from '../components/PhotoBoxes.tsx'
import TopBar from '../components/TopBar.tsx'
import SampleNotice from '../components/SampleNotice.tsx'
import { GuessLine, GuessNotice } from '../components/GuessNote.tsx'
import { track } from '../events.ts'
import type { Scan } from '../recognize.ts'
import { priceText, typeClass, typeLabel } from '../types.ts'

type Props = {
  scan: Scan
  onBack: () => void
  onRecommend: () => void
}

/** ⑥ 찾기 결과 — 인식된 와인 목록 + 사진 위 테두리 */
function Find({ scan, onBack, onRecommend }: Props) {
  const { result, wines, imageUrl, isSample } = scan
  const [activeId, setActiveId] = useState<string | null>(null)

  const locate = (id: string) => {
    setActiveId(id)
    track('wine_located', { from: 'find', bottleId: id })
  }

  return (
    <main className="result">
      <TopBar title="와인 찾기" onBack={onBack} />

      <div className="result__photo">
        <PhotoBoxes
          imageUrl={imageUrl}
          width={result.image.width}
          height={result.image.height}
          boxes={wines.map((w) => ({ id: w.id, box: w.box }))}
          activeId={activeId}
          onBoxTap={locate}
        />
      </div>

      <section className="result__body">
        {isSample && <SampleNotice />}
        {scan.isGuess && <GuessNotice />}
        <h1 className="result__heading">이 진열장에서 와인 {wines.length}병을 찾았어요</h1>

        <ul className="winelist">
          {wines.map((wine) => (
            <li key={wine.id}>
              <button
                type="button"
                className={wine.id === activeId ? 'winerow winerow--active' : 'winerow'}
                onClick={() => locate(wine.id)}
              >
                <span className={`badge ${typeClass(wine)}`}>{typeLabel(wine)}</span>
                <span className="winerow__name">
                  {wine.info?.name ?? wine.name}
                  <GuessLine wine={wine} />
                </span>
                <span className={wine.priceVisible ? 'winerow__price' : 'winerow__price winerow__price--unknown'}>
                  {priceText(wine)}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <button type="button" className="action action--primary action--center" onClick={onRecommend}>
          <span className="action__title">이 진열장에서 추천받기</span>
        </button>
      </section>
    </main>
  )
}

export default Find
