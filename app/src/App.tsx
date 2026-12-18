import { useState } from 'react'
import Capture from './pages/Capture.tsx'
import Home from './pages/Home.tsx'

export type Mode = 'find' | 'recommend'

type Screen = { name: 'home' } | { name: 'capture'; mode: Mode }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

  if (screen.name === 'capture') {
    return (
      <Capture
        mode={screen.mode}
        onBack={() => setScreen({ name: 'home' })}
        onNext={(photo) => {
          // 작업 3~4(인식·테두리)에서 다음 화면을 붙인다.
          console.info('[비노레] 사진 확정:', screen.mode, photo.name)
        }}
      />
    )
  }

  return <Home onSelect={(mode) => setScreen({ name: 'capture', mode })} />
}

export default App
