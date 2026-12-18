import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // 어떤 주소 아래에 올려도 파일을 상대 경로로 찾는다 (임시 미리보기 페이지용)
  resolve: {
    alias: {
      // 기획 문서 폴더 (tokens.json 원본을 직접 읽는다)
      '@docs': fileURLToPath(new URL('../docs', import.meta.url)),
    },
  },
  server: {
    host: true, // 같은 와이파이의 폰에서 접속 가능
    fs: { allow: ['..'] },
  },
})
