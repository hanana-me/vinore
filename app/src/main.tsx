import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './design/vinore-theme.css'
import './design/vinore-legacy.css'
import './design/vinore-app.css'
import App from './App.tsx'
import { VinoreSplashGate } from './design'
import { applyTokens } from './theme.ts'

applyTokens()
document.documentElement.classList.add('vinore-theme')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 소개 화면 문구: docs/brand.md */}
    <VinoreSplashGate
      durationMs={1400}
      wordOrigin="Vino & Umore"
      meaning="(와인과 나의 기분)"
      phrase={'눈앞의 진열장에서,\n나에게 어울리는 한 병'}
    >
      <App />
    </VinoreSplashGate>
  </StrictMode>,
)
