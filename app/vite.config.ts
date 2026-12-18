import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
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
