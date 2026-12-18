/** 인식 중 화면 */
function Scanning() {
  return (
    <main className="scanning" aria-live="polite">
      <div className="scanning__spinner" aria-hidden="true" />
      <p className="scanning__text">진열장에서 와인을 찾고 있어요</p>
    </main>
  )
}

export default Scanning
