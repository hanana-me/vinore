import type { ReactNode } from 'react'
import { WineBottle } from './VinoreVisuals'

type RecognitionFailureProps = {
  heading?: string
  description?: string
  title?: string
  tips?: readonly string[]
  retryLabel?: string
  albumLabel?: string
  onRetry: () => void
  onAlbum?: () => void
  onBack?: () => void
}

/** Presentation only. Render only after the application's real recognition failure. */
export function VinoreRecognitionFailure({
  title = '와인 추천',
  heading = '와인을 찾지 못했어요',
  description = '조금만 더 선명하게 찍어 주세요. 다시 찾아볼게요.',
  tips = ['진열장을 정면에서 한 칸씩 찍어 주세요.', '와인 라벨과 가격표가 선명하게 보이도록 해 주세요.', '빛 반사와 흔들림을 피해 주세요.'],
  retryLabel = '다시 촬영하기',
  albumLabel = '앨범에서 고르기',
  onRetry, onAlbum, onBack,
}: RecognitionFailureProps) {
  return (
    <main className="vn-state vn-screen">
      <header className="vn-topbar">
        {onBack ? <button className="vn-topbar__back" type="button" aria-label="뒤로" onClick={onBack}>←</button> : <span />}
        <p className="vn-topbar__title">{title}</p>
      </header>
      <section className="vn-state__body" aria-label={heading}>
        <div className="vn-state__illustration" aria-hidden="true">
          <WineBottle />
          <span className="vn-state__corner vn-state__corner--tl" />
          <span className="vn-state__corner vn-state__corner--tr" />
          <span className="vn-state__corner vn-state__corner--bl" />
          <span className="vn-state__corner vn-state__corner--br" />
        </div>
        <div className="vn-state__message" role="status">
          <h1 className="vn-heading">{heading}</h1>
          <p className="vn-copy">{description}</p>
        </div>
        {tips.length > 0 && (
          <section className="vn-glass vn-state__guide" aria-label="촬영 가이드">
            <h2>이렇게 찍어 보세요</h2>
            <ul>{tips.map((tip, index) => <li key={index}>{tip}</li>)}</ul>
          </section>
        )}
      </section>
      <div className="vn-stack vn-state__actions">
        <button type="button" className="vn-button vn-button--primary" onClick={onRetry}><span className="vn-button__title">{retryLabel}</span></button>
        {onAlbum && <button type="button" className="vn-button" onClick={onAlbum}><span className="vn-button__title">{albumLabel}</span></button>}
      </div>
    </main>
  )
}

type BudgetNoticeProps = {
  count: number
  minimum?: number
  budgetLabel?: string
  heading?: string
  description?: ReactNode
  actionLabel?: string
  onChangeBudget: () => void
}

/** Place above the existing result cards; never remove the eligible wines.
 * Count comes from the app, not from the theme. Nothing changes the budget until the
 * user selects a new range in the existing budget selection flow.
 */
export function VinoreBudgetNotice({
  count, minimum = 3, budgetLabel,
  heading = '금액대를 넓혀 보세요',
  description,
  actionLabel = '금액대 다시 선택하기',
  onChangeBudget,
}: BudgetNoticeProps) {
  if (count >= minimum) return null
  const countText = count === 0 ? '선택한 금액대에 맞는 와인이 없어요.' : `선택한 금액대에는 와인이 ${count}병 있어요.`
  return (
    <section className="vn-glass vn-budget-notice" aria-label={heading}>
      <div role="status" className="vn-budget-notice__copy">
        {budgetLabel && <span className="vn-pill">{budgetLabel}</span>}
        <h2 className="vn-heading">{heading}</h2>
        <p className="vn-copy">{description ?? countText + ' 다른 금액대를 선택하면 더 많은 후보를 확인할 수 있어요.'}</p>
      </div>
      <button type="button" className="vn-button vn-button--primary" onClick={onChangeBudget}>
        <span className="vn-button__title">{actionLabel}</span>
      </button>
    </section>
  )
}
