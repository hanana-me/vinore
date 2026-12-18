/**
 * 후보 부족 안내 (prd.md 7.8) — 디자인 키트의 VinoreBudgetNotice 모양을 따르되,
 * 금액대뿐 아니라 도수 때문에 부족한 경우도 함께 다룬다.
 * 조건은 바꾸지 않고, 사용자가 해당 질문을 다시 고를 수 있게만 한다.
 */
type Props = {
  count: number
  limitedBy: ('budget' | 'abv')[]
  /** 선택한 금액대 문구 (예: 3~5만 원) */
  budgetLabel?: string
  onChange: (key: 'budget' | 'abv') => void
}

const HEADING = {
  budget: '금액대를 넓혀 보세요',
  abv: '도수 조건을 바꿔 보세요',
  both: '금액대나 도수를 바꿔 보세요',
}

function ConditionNotice({ count, limitedBy, budgetLabel, onChange }: Props) {
  if (limitedBy.length === 0) return null
  const heading = limitedBy.length === 2 ? HEADING.both : HEADING[limitedBy[0]]
  const countText = count === 0 ? '선택한 조건에 맞는 와인이 없어요.' : `선택한 조건에 맞는 와인이 ${count}병 있어요.`

  return (
    <section className="vn-glass vn-budget-notice" aria-label={heading}>
      <div role="status" className="vn-budget-notice__copy">
        {budgetLabel && limitedBy.includes('budget') && <span className="vn-pill">선택한 금액대 · {budgetLabel}</span>}
        <h2 className="vn-heading">{heading}</h2>
        <p className="vn-copy">{countText} 다른 조건을 선택하면 더 많은 후보를 확인할 수 있어요.</p>
      </div>
      <div className="vn-stack">
        {limitedBy.includes('budget') && (
          <button type="button" className="vn-button vn-button--primary" onClick={() => onChange('budget')}>
            <span className="vn-button__title">금액대 다시 선택하기</span>
          </button>
        )}
        {limitedBy.includes('abv') && (
          <button
            type="button"
            className={limitedBy.length === 2 ? 'vn-button' : 'vn-button vn-button--primary'}
            onClick={() => onChange('abv')}
          >
            <span className="vn-button__title">도수 다시 선택하기</span>
          </button>
        )}
      </div>
    </section>
  )
}

export default ConditionNotice
