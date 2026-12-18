import { VinoreLoadingVisual } from '../design'

/** 인식 중 화면 — 와인 따르기 그래픽 (진행률이 아니라 대기 표시) */
function Scanning() {
  return (
    <main className="scanning vn-loading" aria-live="polite">
      <VinoreLoadingVisual />
      <p className="scanning__text">
        진열장에서 와인을
        <br />
        찾고 있어요
      </p>
    </main>
  )
}

export default Scanning
