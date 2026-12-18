import { useCallback, useEffect, useRef, useState } from 'react'
import { track } from './events.ts'
import Capture from './pages/Capture.tsx'
import Find from './pages/Find.tsx'
import Home from './pages/Home.tsx'
import Scanning from './pages/Scanning.tsx'
import { recognize, type Scan } from './recognize.ts'

export type Mode = 'find' | 'recommend'

type Screen =
  | { name: 'home' }
  | { name: 'capture'; mode: Mode }
  | { name: 'scanning' }
  | { name: 'find'; scan: Scan }

/**
 * 화면 전환. 화면마다 브라우저 기록을 하나씩 쌓아
 * 폰의 뒤로가기도 앱 안의 이전 화면으로 가게 한다.
 */
function useNavigator() {
  const [stack, setStack] = useState<Screen[]>([{ name: 'home' }])
  const depth = useRef(0)

  useEffect(() => {
    const onPop = () => {
      setStack((s) => (s.length > 1 ? s.slice(0, -1) : s))
      depth.current = Math.max(0, depth.current - 1)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const push = useCallback((screen: Screen) => {
    history.pushState({ vinore: true }, '')
    depth.current += 1
    setStack((s) => [...s, screen])
  }, [])

  /** 현재 화면을 바꾼다 (뒤로가기 기록에 남기지 않음 — 예: 인식 중 → 결과) */
  const replace = useCallback((screen: Screen) => {
    setStack((s) => [...s.slice(0, -1), screen])
  }, [])

  const back = useCallback(() => {
    if (depth.current > 0) history.back()
  }, [])

  const home = useCallback(() => {
    if (depth.current > 0) history.go(-depth.current)
  }, [])

  return { screen: stack[stack.length - 1], push, replace, back, home }
}

function App() {
  const nav = useNavigator()
  const { screen } = nav

  const startScan = async (mode: Mode, photo: File | null) => {
    nav.push({ name: 'scanning' }) // 결과에서 뒤로 가면 촬영 화면으로
    const scan = await recognize(photo)
    track('wines_detected', { mode, count: scan.result.wines.length, sample: scan.isSample })
    if (mode === 'find') nav.replace({ name: 'find', scan })
    else nav.replace({ name: 'find', scan }) // 작업 5에서 추천 흐름으로 바꾼다
  }

  switch (screen.name) {
    case 'capture':
      return (
        <Capture
          mode={screen.mode}
          onBack={nav.back}
          onNext={(photo) => startScan(screen.mode, photo)}
        />
      )
    case 'scanning':
      return <Scanning />
    case 'find':
      return <Find scan={screen.scan} onBack={nav.back} onRecommend={() => {}} />
    default:
      return <Home onSelect={(mode) => nav.push({ name: 'capture', mode })} />
  }
}

export default App
