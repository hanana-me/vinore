import Home from './pages/Home.tsx'

export type Mode = 'find' | 'recommend'

function App() {
  // 작업 2(사진 촬영)에서 화면 전환을 붙인다.
  const handleSelect = (mode: Mode) => {
    console.info('[비노레] 선택한 모드:', mode)
  }

  return <Home onSelect={handleSelect} />
}

export default App
