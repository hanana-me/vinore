import { useId } from 'react'
import type { ReactNode, SVGProps } from 'react'

/**
 * Vinore's visual-only primitives. No data fetching, photo recognition, scoring or navigation.
 * GlassGlyph is shared by the regular icon and pouring animation so the geometry never diverges.
 */
type GlassProps = { animated?: boolean; glow?: boolean }
/** 출렁이는 액체 표면: 파장 24, 옆으로 한 파장씩 흘러 이어진다 */
const WAVE_TOP = 'M-48 42 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0'
const WAVE = `${WAVE_TOP} V78 H-48 Z`
const BOWL = 'M26 13 C23 21 20 35 20 46 C20 59 30 68 48 70 C66 68 76 59 76 46 C76 35 73 21 70 13 Z'

function GlassGlyph({ animated = false, glow = false }: GlassProps) {
  const clip = useId()
  const ids = useId()
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs><clipPath id={clip}><path d={BOWL} /></clipPath></defs>
      {glow && <GlowDefs id={ids} />}
      <g clipPath={`url(#${clip})`}>
        {/* 빛나는 액체: 빛은 잔 안에서만 번진다 */}
        {glow && <ellipse className="vn-glow__aura" cx="48" cy="56" rx="26" ry="16" filter={`url(#${ids}-blur)`} />}
        {glow ? (
          <g className="vn-glow__liquid">
            {/* 뒤쪽 물결 (반대 방향으로 천천히) */}
            <path className="vn-glow__wave vn-glow__wave--back" d={WAVE} fill={`url(#${ids}-fill)`} />
            {/* 앞쪽 물결 + 표면 반짝임 */}
            <g className="vn-glow__wave vn-glow__wave--front">
              <path d={WAVE} fill={`url(#${ids}-fill)`} />
              <path className="vn-glow__surface" d={WAVE_TOP} strokeWidth="1.4" fill="none" />
            </g>
            <path d="M10 40 H86 V76 H10Z" fill={`url(#${ids}-core)`} />
            {/* 무지개빛 물결: 파도처럼 옆으로 지나가며 빛깔이 바뀐다 */}
            <path className="vn-glow__iri" d={WAVE_TOP} stroke={`url(#${ids}-iri)`} strokeWidth="3.2" fill="none" />
            <path className="vn-glow__iri vn-glow__iri--low" d={WAVE_TOP} stroke={`url(#${ids}-iri)`} strokeWidth="2" fill="none" />
            <rect className="vn-glow__sheen" x="-30" y="30" width="18" height="50" fill={`url(#${ids}-sheen)`} />
          </g>
        ) : (
        <g className={animated ? 'vn-liquid--animated' : undefined}>
          <path d="M15 42 Q48 36 81 42 V74 H15Z" fill="var(--vn-wine-fill, #9b304d)" />
          <path d="M15 42 Q48 36 81 42" stroke="var(--vn-highlight, #ffc4d1)" strokeWidth="1.3" fill="none" />
        </g>
        )}
      </g>
      <path d={BOWL} fill="none" stroke="currentColor" strokeWidth="1.9" />
      <ellipse cx="48" cy="13" rx="22" ry="3.8" fill="none" stroke="currentColor" strokeWidth="1.65" />
      <path d="M27 26 Q23 36 24 42" stroke="currentColor" strokeWidth="1.3" fill="none" opacity=".75" />
      <path d="M48 70 V123" stroke="currentColor" strokeWidth="1.9" fill="none" />
      <ellipse cx="48" cy="125" rx="18" ry="3.7" stroke="currentColor" strokeWidth="1.75" fill="none" />
    </g>
  )
}

/** 빛나는 액체용 그라데이션·번짐 (색은 CSS에서 tokens 색으로 바뀐다) */
function GlowDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className="vn-glow__stop-top" />
        <stop offset="1" className="vn-glow__stop-bottom" />
      </linearGradient>
      <radialGradient id={`${id}-core`} cx="0.45" cy="0.35" r="0.6">
        <stop offset="0" className="vn-glow__stop-core" stopOpacity=".75" />
        <stop offset="1" className="vn-glow__stop-core" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="var(--vn-art-ink)" stopOpacity="0" />
        <stop offset=".5" stopColor="var(--vn-art-ink)" stopOpacity=".55" />
        <stop offset="1" stopColor="var(--vn-art-ink)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-iri`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="var(--vn-highlight)" stopOpacity="0" />
        <stop offset=".25" stopColor="var(--vn-highlight)" />
        <stop offset=".45" stopColor="var(--vn-white)" />
        <stop offset=".65" stopColor="var(--vn-sparkling)" />
        <stop offset=".8" stopColor="var(--vn-sweet)" />
        <stop offset="1" stopColor="var(--vn-sweet)" stopOpacity="0" />
      </linearGradient>
      <filter id={`${id}-blur`} x="-60%" y="-80%" width="220%" height="260%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
  )
}

function BottleGlyph({ color = '#522039' }: { color?: string }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 6 H31 V26 C31 32 33 36 38 42 C42 47 44 52 44 60 V115 Q44 121 38 121 H14 Q8 121 8 115 V60 Q8 51 14 42 C19 36 21 32 21 26Z" fill={color} stroke="currentColor" strokeWidth="1.65" />
      <rect x="20" y="4" width="12" height="10" rx="1.6" fill="#e7d6c5" stroke="currentColor" strokeWidth="1.2" />
      <rect x="12.5" y="66" width="27" height="33" rx="1.4" fill="#ead8c4" />
      <path d="M17 72 H35 M17 89 H30" stroke="#9a6870" strokeWidth="1.2" opacity=".8" />
      <path d="M13 58 V64" stroke="currentColor" strokeWidth="1.1" opacity=".55" />
    </g>
  )
}

type ArtProps = Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children'>

export function WineGlass({ className = '', glow = false, ...props }: ArtProps & { glow?: boolean }) {
  return (
    <svg {...props} className={`vn-art vn-wine-glass ${className}`} viewBox="0 0 96 136" fill="none" aria-hidden="true">
      <GlassGlyph glow={glow} />
    </svg>
  )
}

export function WineBottle({ className = '', ...props }: ArtProps) {
  return (
    <svg {...props} className={`vn-art vn-wine-bottle ${className}`} viewBox="0 0 52 126" fill="none" aria-hidden="true">
      <BottleGlyph />
    </svg>
  )
}

export function WinePour({ className = '', ...props }: ArtProps) {
  return (
    <svg {...props} className={`vn-art vn-pour ${className}`} viewBox="0 0 240 232" fill="none" aria-hidden="true">
      <g transform="translate(44 86)"><GlassGlyph animated /></g>
      <path className="vn-stream" pathLength="100" d="M130 74 C109 76 113 91 96 101 V128" stroke="var(--vn-wine-fill, #9b304d)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g transform="translate(130 72) rotate(-120) scale(.78) translate(-26 -5)"><BottleGlyph /></g>
    </svg>
  )
}

export function VinoreBrand({ large = false, children = 'Vinore' }: { large?: boolean; children?: ReactNode }) {
  return <p className={`vn-brand${large ? ' vn-brand--large' : ''}`}>{children}</p>
}

/** Render within the existing scanning page. Pass the current status copy as a prop. */
export function VinoreLoadingVisual() {
  return (
    <>
      <WinePour />
      <div className="vn-loading-dots" aria-hidden="true"><span /><span /><span /></div>
    </>
  )
}
