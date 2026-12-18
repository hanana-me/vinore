import { useState } from 'react'
import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import { EMPTY_ANSWERS, QUESTIONS, type Answers } from '../questions.ts'

type Props = {
  onBack: () => void
  onDone: (answers: Answers) => void
}

/**
 * ③ 기분 질문 — 한 화면 1문항, 칩 1탭 선택, 건너뛰기 가능.
 * 화면에는 질문 문구와 선택지만 보인다 (prd.md 5절 화면 노출 규칙).
 */
function Questions({ onBack, onDone }: Props) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS)
  const q = QUESTIONS[index]
  const total = QUESTIONS.length

  const answer = (value: Answers[keyof Answers], skipped = false) => {
    const next = { ...answers, [q.key]: value } as Answers
    setAnswers(next)
    track('mood_selected', { question: index + 1, key: q.key, value, skipped })
    if (index + 1 < total) setIndex(index + 1)
    else onDone(next)
  }

  const goBack = () => (index > 0 ? setIndex(index - 1) : onBack())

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
        <div className="chips">
          {q.options.map((option) => (
            <button
              key={option.label}
              type="button"
              className={answers[q.key] === option.value && option.value !== null ? 'chip chip--selected' : 'chip'}
              onClick={() => answer(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <button type="button" className="textlink question__skip" onClick={() => answer(null, true)}>
        건너뛰기
      </button>
    </main>
  )
}

export default Questions
