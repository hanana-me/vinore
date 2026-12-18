import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import { BUDGETS, type Budget as BudgetValue } from '../questions.ts'

type Props = {
  onBack: () => void
  onDone: (budget: BudgetValue) => void
}

/** ④ 금액대 — 구간 칩 1탭 */
function Budget({ onBack, onDone }: Props) {
  const pick = (value: BudgetValue) => {
    track('budget_set', { budget: value })
    onDone(value)
  }

  return (
    <main className="question">
      <TopBar title="와인 추천" onBack={onBack} />
      <section className="question__body">
        <h1 className="question__title">얼마 정도로 생각하세요?</h1>
        <div className="chips">
          {BUDGETS.map((b) => (
            <button key={b.value} type="button" className="chip" onClick={() => pick(b.value)}>
              {b.label}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Budget
