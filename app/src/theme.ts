import tokens from '@docs/tokens.json'

/**
 * docs/tokens.json(원본)을 CSS 변수로 옮긴다.
 * 색·글꼴·간격은 코드에 직접 쓰지 않고 이 변수만 쓴다.
 * - --vn-* : 디자인 키트(src/design/vinore-theme.css)가 쓰는 이름
 * - --color-* 등 : 기존 index.css가 쓰는 이름 (같은 값으로 맞춘다)
 */
export function applyTokens(root: HTMLElement = document.documentElement) {
  const { color, font, radius, space, layout } = tokens
  const fontBrand = `"${font.brand}", "Bodoni Moda", Georgia, "Times New Roman", serif`
  const fontHead = `"${font.head}", "Noto Serif CJK KR", "Batang", Georgia, serif`
  const fontBody = `"${font.body}", "Noto Sans KR", "Noto Sans CJK KR", system-ui, sans-serif`

  const vars: Record<string, string> = {
    // 디자인 키트
    '--vn-bg': color.bg,
    '--vn-bg-mid': color.bgMid,
    '--vn-bg-spot': color.spot,
    '--vn-ink': color.ink,
    '--vn-muted': color.muted,
    '--vn-line': color.line,
    '--vn-accent': color.accent,
    '--vn-accent-top': color.accentTop,
    '--vn-accent-bottom': color.accentBottom,
    '--vn-selected-top': color.selectedTop,
    '--vn-selected-bottom': color.selectedBottom,
    '--vn-selected-ink': color.selectedInk,
    '--vn-highlight': color.highlight,
    '--vn-art-ink': color.art,
    '--vn-wine-fill': color.wine,
    '--vn-red': color.type.red,
    '--vn-white': color.type.white,
    '--vn-rose': color.type.rose,
    '--vn-sparkling': color.type.sparkling,
    '--vn-orange': color.type.orange,
    '--vn-sweet': color.type.dessert,
    '--vn-font-brand': fontBrand,
    '--vn-font-head': fontHead,
    '--vn-font-body': fontBody,
    '--vn-radius-card': `${radius.card}px`,
    '--vn-radius-pill': `${radius.pill}px`,
    '--vn-space-xs': `${space.xs}px`,
    '--vn-space-s': `${space.s}px`,
    '--vn-space-m': `${space.m}px`,
    '--vn-space-l': `${space.l}px`,
    '--vn-space-xl': `${space.xl}px`,
    '--vn-content-max': `${layout.maxWidth}px`,
    '--vn-touch': `${layout.touch}px`,
    // 기존 index.css
    '--color-bg': color.bg,
    '--color-ink': color.ink,
    '--color-accent': color.accent,
    '--color-highlight': color.highlight,
    '--color-muted': color.muted,
    '--font-head': fontHead,
    '--font-body': fontBody,
    '--radius-card': `${radius.card}px`,
    '--layout-max-width': `${layout.maxWidth}px`,
  }
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value)
  }
}

export { tokens }
