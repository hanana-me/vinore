import type { Mode } from '../App.tsx'

type Props = {
  onSelect: (mode: Mode) => void
}

/** ① 홈 — 스플래시 카피 + [와인 추천] · [와인 찾기] 버튼 */
function Home({ onSelect }: Props) {
  return (
    <main className="home">
      <header className="home__brand">
        <p className="home__logo">비노레</p>
        <p className="home__tagline">오늘 기분에 고르는 와인</p>
      </header>

      <section className="home__hero">
        <WineGlass />
        <h1 className="home__copy">
          지금 내 기분,
          <br />
          어떤 잔으로 마실까?
        </h1>
      </section>

      <nav className="home__actions" aria-label="시작하기">
        <button
          type="button"
          className="action action--primary"
          onClick={() => onSelect('recommend')}
        >
          <span className="action__title">와인 추천</span>
          <span className="action__desc">진열장을 찍고 기분에 맞는 와인 고르기</span>
        </button>
        <button
          type="button"
          className="action action--secondary"
          onClick={() => onSelect('find')}
        >
          <span className="action__title">와인 찾기</span>
          <span className="action__desc">진열장을 찍고 어떤 와인이 있는지 보기</span>
        </button>
      </nav>
    </main>
  )
}

/** 키비주얼 — 와인잔 실루엣 (색은 CSS currentColor = accent) */
function WineGlass() {
  return (
    <svg className="home__glass" viewBox="0 0 120 160" aria-hidden="true">
      <path
        d="M28 8h64c0 34-10 58-32 58S28 42 28 8z"
        fill="currentColor"
      />
      <path
        d="M30 8h60"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M60 66v62M38 150h44"
        stroke="var(--color-ink)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default Home
