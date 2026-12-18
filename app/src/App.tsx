import { useCallback, useEffect, useRef, useState } from 'react'
import { VinoreRecognitionFailure } from './design'
import { track } from './events.ts'
import Capture from './pages/Capture.tsx'
import Dogam from './pages/Dogam.tsx'
import Find from './pages/Find.tsx'
import Home from './pages/Home.tsx'
import Questions from './pages/Questions.tsx'
import Result from './pages/Result.tsx'
import Scanning from './pages/Scanning.tsx'
import type { Answers } from './questions.ts'
import { recognize, type Scan } from './recognize.ts'
import { recommend, type RecommendResult } from './recommend.ts'

export type Mode = 'find' | 'recommend'

type Screen =
  | { name: 'home' }
  | { name: 'dogam' }
  | { name: 'capture'; mode: Mode }
  | { name: 'scanning'; token: number }
  | { name: 'failed'; mode: Mode }
  | { name: 'find'; scan: Scan }
  | { name: 'questions'; scan: Scan; answers?: Answers; startKey?: 'budget' | 'abv' }
  | { name: 'result'; scan: Scan; answers: Answers; rec: RecommendResult }

/**
 * 화면 전환. 화면마다 브라우저 기록을 하나씩 쌓아
 * 폰의 뒤로가기도 앱 안의 이전 화면으로 가게 한다.
 */
function useNavigator() {
  const [stack, setStack] = useState<Screen[]>([{ name: 'home' }])
  const depth = useRef(0)

  useEffect(() => {
    // 새로고침하면 앱은 홈에서 다시 시작하므로, 지금 기록의 깊이도 0으로 맞춘다
    try {
      history.replaceState({ idx: 0 }, '')
    } catch {
      // 기록을 못 쓰는 환경 — push에서 처리
    }
    // 기록마다 깊이(idx)를 넣어 두고, 여러 칸을 한 번에 뒤로 가도 그 깊이로 맞춘다
    const onPop = (event: PopStateEvent) => {
      const idx = typeof event.state?.idx === 'number' ? event.state.idx : 0
      depth.current = Math.min(idx, depth.current)
      setStack((s) => s.slice(0, depth.current + 1))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // 브라우저 기록을 쓸 수 없는 환경(일부 미리보기 창 등)에서는 화면 목록만 직접 줄인다
  const noHistory = useRef(false)

  const goTo = useCallback((idx: number) => {
    const target = Math.max(0, idx)
    if (target >= depth.current) return
    if (noHistory.current) {
      depth.current = target
      setStack((s) => s.slice(0, target + 1))
    } else {
      history.go(target - depth.current)
    }
  }, [])

  const push = useCallback((screen: Screen) => {
    depth.current += 1
    if (!noHistory.current) {
      try {
        history.pushState({ idx: depth.current }, '')
      } catch {
        noHistory.current = true
      }
    }
    setStack((s) => [...s, screen])
  }, [])

  /** 현재 화면을 바꾼다 (뒤로가기 기록에 남기지 않음 — 예: 인식 중 → 결과) */
  const replace = useCallback((screen: Screen) => {
    setStack((s) => [...s.slice(0, -1), screen])
  }, [])

  /** 인식이 끝났을 때, 사용자가 아직 그 인식 중 화면에 있을 때만 바꾼다 (뒤로 나갔으면 무시) */
  const replaceScan = useCallback((token: number, screen: Screen) => {
    setStack((s) => {
      const top = s[s.length - 1]
      return top.name === 'scanning' && top.token === token ? [...s.slice(0, -1), screen] : s
    })
  }, [])

  const back = useCallback((steps = 1) => goTo(depth.current - steps), [goTo])

  const home = useCallback(() => goTo(0), [goTo])

  return { screen: stack[stack.length - 1], depth: stack.length, push, replace, replaceScan, back, home }
}

function App() {
  const nav = useNavigator()
  const { screen } = nav

  const startScan = async (mode: Mode, photos: File[] | null) => {
    const token = Date.now()
    nav.push({ name: 'scanning', token }) // 결과에서 뒤로 가면 촬영 화면으로
    try {
      const scan = await recognize(photos)
      track('wines_detected', { mode, count: scan.wines.length, sample: scan.isSample })
      if (scan.wines.length === 0) throw new Error('no wines')
      nav.replaceScan(token, mode === 'find' ? { name: 'find', scan } : { name: 'questions', scan })
    } catch (error) {
      console.warn('[비노레] 인식 실패', error)
      // 인식 실패 화면 (prd.md 3.1) — 뒤로 가면 촬영 화면, 인식 중 화면으로는 돌아가지 않는다
      nav.replaceScan(token, { name: 'failed', mode })
    }
  }

  switch (screen.name) {
    case 'capture':
      return (
        <Capture
          mode={screen.mode}
          onBack={() => nav.back()}
          onNext={(photos) => startScan(screen.mode, photos)}
        />
      )
    case 'scanning':
      return <Scanning />
    case 'failed':
      return (
        <VinoreRecognitionFailure
          title={screen.mode === 'find' ? '와인 찾기' : '와인 추천'}
          onRetry={() => nav.back()}
          onBack={() => nav.back()}
        />
      )
    case 'find':
      return (
        <Find
          scan={screen.scan}
          onBack={() => nav.back()}
          onRecommend={() => nav.push({ name: 'questions', scan: screen.scan })}
        />
      )
    case 'questions':
      return (
        <Questions
          key={nav.depth}
          initialAnswers={screen.answers}
          startKey={screen.startKey}
          onBack={() => nav.back()}
          onDone={(answers) =>
            nav.push({
              name: 'result',
              scan: screen.scan,
              answers,
              rec: recommend(screen.scan.wines, answers),
            })
          }
        />
      )
    case 'result':
      return (
        <Result
          key={nav.depth}
          scan={screen.scan}
          rec={screen.rec}
          answers={screen.answers}
          onBack={() => nav.back()}
          onRetry={() => nav.push({ name: 'questions', scan: screen.scan })}
          onHome={nav.home}
          onAdjust={(key) => nav.push({ name: 'questions', scan: screen.scan, answers: screen.answers, startKey: key })}
        />
      )
    case 'dogam':
      return <Dogam onBack={() => nav.back()} />
    default:
      return (
        <Home
          onSelect={(mode) => nav.push({ name: 'capture', mode })}
          onBrowse={() => nav.push({ name: 'dogam' })}
        />
      )
  }
}

export default App
