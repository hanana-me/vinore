import { useState } from 'react'
import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import { EMPTY_ANSWERS, QUESTIONS, type Answers } from '../questions.ts'

type Props = {
  onBack: () => void
  onDone: (answers: Answers) => void
  /** 조건만 바꾸러 돌아올 때: 이전 답과 시작할 문항 */
  initialAnswers?: Answers
  startKey?: keyof Answers
}

/**
 * ③ 질문 8문항 (Q8 = 금액대) — 한 화면 1문항, 1탭 선택, 건너뛰기 가능.
 * 화면에는 질문 문구와 선택지만 보인다 (prd.md 5절 화면 노출 규칙).
 */
function Questions({ onBack, onDone, initialAnswers, startKey }: Props) {
  const firstIndex = startKey ? Math.max(0, QUESTIONS.findIndex((q) => q.key === startKey)) : 0
  const [index, setIndex] = useState(firstIndex)
  const [answers, setAnswers] = useState<Answers>(initialAnswers ?? EMPTY_ANSWERS)
  const [answered, setAnswered] = useState<Set<keyof Answers>>(
    () => new Set(initialAnswers ? QUESTIONS.slice(0, firstIndex).map((q) => q.key) : []),
  )
  const q = QUESTIONS[index]
  const total = QUESTIONS.length

  const answer = (value: Answers[keyof Answers], skipped = false) => {
    const next = { ...answers, [q.key]: value } as Answers
    setAnswers(next)
    setAnswered(new Set(answered).add(q.key))
    if (q.key === 'budget') track('budget_set', { budget: value, skipped })
    else track('mood_selected', { question: index + 1, key: q.key, value, skipped })
    if (index + 1 < total) setIndex(index + 1)
    else onDone(next)
  }

  const goBack = () => (index > firstIndex ? setIndex(index - 1) : onBack())

  return (
    <main className="question">
      <TopBar title="와인 추천" onBack={goBack} />

      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1}>
        <div className="progress__bar" style={{ width: `${((index + 1) / total) * 100}%` }} />
        <span className="progress__text">
          {index + 1}/{total}
        </span>
      </div>

      <section className="question__body" key={q.key}>
        <h1 className="question__title">{q.question}</h1>
        {/* 선택지가 모두 짧으면 2열, 하나라도 길면 1열 (디자인 가이드 F) */}
        <div className={q.options.every((o) => o.label.length <= 8) ? 'vn-chip-grid' : 'vn-chip-grid vn-chip-grid--single'}>
          {q.options.map((option) => {
            const selected = answered.has(q.key) && answers[q.key] === option.value
            return (
              <button
                key={option.label}
                type="button"
                className="vn-chip"
                aria-pressed={selected}
                onClick={() => answer(option.value)}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </section>

      <button type="button" className="textlink question__skip" onClick={() => answer(null, true)}>
        건너뛰기
      </button>
    </main>
  )
}

export default Questions
