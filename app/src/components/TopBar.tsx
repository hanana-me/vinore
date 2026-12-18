type Props = {
  title: string
  onBack: () => void
  backLabel?: string
}

function TopBar({ title, onBack, backLabel = '뒤로' }: Props) {
  return (
    <header className="topbar">
      <button type="button" className="topbar__back" onClick={onBack} aria-label={backLabel}>
        ←
      </button>
      <p className="topbar__title">{title}</p>
    </header>
  )
}

export default TopBar
