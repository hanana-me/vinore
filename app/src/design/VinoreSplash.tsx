import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { VinoreBrand, WineGlass } from './VinoreVisuals'

export type SplashProps = {
  brand?: string
  wordOrigin?: string
  meaning?: string
  phrase?: string
}

/** Visual-only brand screen; all copy is customizable. */
export function VinoreSplash({
  brand = 'Vinore',
  wordOrigin = 'Vino + Umore',
  meaning = '(와인 + 기분)',
  phrase = '눈앞의 진열장에서,\n나에게 어울리는 한 병',
}: SplashProps) {
  return (
    <main className="vn-screen vn-splash" aria-label={brand}>
      <VinoreBrand large>{brand}</VinoreBrand>
      <p className="vn-splash__meaning">{wordOrigin} <span>{meaning}</span></p>
      <div className="vn-splash__rule" aria-hidden="true" />
      <p className="vn-splash__phrase">{phrase}</p>
      <WineGlass />
    </main>
  )
}

/**
 * Optional 1.4-second intro wrapper. Mount once at app entry ONLY if not already using
 * a native or in-app splash. It adds no routes, writes no data, and changes no app handlers.
 * In reduced-motion settings, the intro is shorter and has no animation.
 */
export function VinoreSplashGate({
  children,
  durationMs = 1400,
  ...copy
}: SplashProps & { children: ReactNode; durationMs?: number }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setVisible(false), reduced ? Math.min(durationMs, 400) : durationMs)
    return () => window.clearTimeout(timer)
  }, [durationMs])
  return visible ? <VinoreSplash {...copy} /> : <>{children}</>
}
