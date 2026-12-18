import { useState } from 'react'
import type { Mode } from '../App.tsx'
import { WineGlass } from '../design'

type Props = {
  onSelect: (mode: Mode) => void
  /** 와인 도감 (prd.md 3.2) */
  onBrowse: () => void
}

/** ① 홈 — 스플래시 카피 + [와인 추천] · [와인 찾기] 버튼 */
const PRESS_MS = 160 // 버튼이 눌린 모습이 보이도록 잠깐 기다렸다가 넘어간다

function Home({ onSelect, onBrowse }: Props) {
  const [pressed, setPressed] = useState<Mode | 'dogam' | null>(null)
  const press = (mode: Mode | 'dogam') => {
    if (pressed) return
    setPressed(mode)
    window.setTimeout(() => (mode === 'dogam' ? onBrowse() : onSelect(mode)), PRESS_MS)
  }
  return (
    <main className="home">
      <header className="home__brand">
        <p className="home__logo">Vinore</p>
        <p className="home__tagline">비노레 — 오늘 기분에 고르는 와인</p>
      </header>

      <section className="home__hero">
        <WineGlass className="home__glass" glow />
        <h1 className="home__copy">
          지금 내 기분,
          <br />
          어떤 잔으로 마실까?
        </h1>
      </section>

      <nav className="home__actions" aria-label="시작하기">
        <button
          type="button"
          className={pressed === 'recommend' ? 'action action--primary is-pressed' : 'action action--primary'}
          onClick={() => press('recommend')}
        >
          <span className="action__title">와인 추천</span>
          <span className="action__desc">진열장을 찍고 기분에 맞는 와인 고르기</span>
        </button>
        <button
          type="button"
          className={pressed === 'find' ? 'action action--secondary is-pressed' : 'action action--secondary'}
          onClick={() => press('find')}
        >
          <span className="action__title">와인 찾기</span>
          <span className="action__desc">진열장을 찍고 어떤 와인이 있는지 보기</span>
        </button>
        <button
          type="button"
          className={pressed === 'dogam' ? 'action action--tertiary is-pressed' : 'action action--tertiary'}
          onClick={() => press('dogam')}
        >
          <span className="action__title">와인 도감 둘러보기</span>
        </button>
      </nav>
    </main>
  )
}

export default Home
