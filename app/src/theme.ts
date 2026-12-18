import tokens from '@docs/tokens.json'

/**
 * docs/tokens.json(원본)을 CSS 변수로 옮긴다.
 * 색·글꼴·간격은 코드에 직접 쓰지 않고 이 변수만 쓴다.
 */
export function applyTokens(root: HTMLElement = document.documentElement) {
  const vars: Record<string, string> = {
    '--color-bg': tokens.color.bg,
    '--color-ink': tokens.color.ink,
    '--color-accent': tokens.color.accent,
    '--color-highlight': tokens.color.highlight,
    '--color-muted': tokens.color.muted,
    '--font-head': `'${tokens.font.head}', serif`,
    '--font-body': `'${tokens.font.body}', system-ui, sans-serif`,
    '--radius-card': `${tokens.radius.card}px`,
    '--layout-max-width': `${tokens.layout.maxWidth}px`,
  }
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value)
  }
}

export { tokens }
