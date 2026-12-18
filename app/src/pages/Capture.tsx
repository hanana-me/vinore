import { useEffect, useRef, useState } from 'react'
import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import type { Mode } from '../App.tsx'

type Props = {
  mode: Mode
  onBack: () => void
  /** photo가 null이면 예시 진열장으로 체험 */
  onNext: (photo: File | null) => void
}

const TITLE: Record<Mode, string> = {
  recommend: '와인 추천',
  find: '와인 찾기',
}

/** ② 촬영 — 카메라로 찍거나 앨범에서 골라 사진 1장을 미리 본다 */
function Capture({ mode, onBack, onNext }: Props) {
  const cameraInput = useRef<HTMLInputElement>(null)
  const albumInput = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState<{ file: File; url: string } | null>(null)
  const photo = selected?.file ?? null
  const previewUrl = selected?.url ?? null

  // 미리보기 주소는 사진이 바뀌거나 화면을 떠날 때 정리한다
  useEffect(() => {
    if (!previewUrl) return
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const setPhoto = (file: File | null) =>
    setSelected(file ? { file, url: URL.createObjectURL(file) } : null)

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // 같은 사진을 다시 골라도 반응하도록
    if (!file || !file.type.startsWith('image/')) return
    setPhoto(file)
    track('photo_captured', { mode, size: file.size, type: file.type })
  }

  return (
    <main className="capture">
      <TopBar title={TITLE[mode]} onBack={onBack} backLabel="홈으로" />

      <section className="capture__body">
        {previewUrl ? (
          <img className="capture__preview" src={previewUrl} alt="찍은 진열장 사진" />
        ) : (
          <div className="capture__empty">
            <p className="capture__guide">
              진열장을 정면에서
              <br />한 칸씩 찍어 주세요
            </p>
          </div>
        )}
      </section>

      <div className="capture__actions">
        {photo ? (
          <>
            <button
              type="button"
              className="action action--primary action--center"
              onClick={() => onNext(photo)}
            >
              <span className="action__title">이 사진으로 할게요</span>
            </button>
            <button
              type="button"
              className="action action--secondary action--center"
              onClick={() => setPhoto(null)}
            >
              <span className="action__title">다시 찍기</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="action action--primary action--center"
              onClick={() => cameraInput.current?.click()}
            >
              <span className="action__title">카메라로 찍기</span>
            </button>
            <button
              type="button"
              className="action action--secondary action--center"
              onClick={() => albumInput.current?.click()}
            >
              <span className="action__title">앨범에서 고르기</span>
            </button>
            <button type="button" className="textlink" onClick={() => onNext(null)}>
              예시 진열장으로 체험하기
            </button>
          </>
        )}
      </div>

      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handleFile}
      />
      <input ref={albumInput} type="file" accept="image/*" hidden onChange={handleFile} />
    </main>
  )
}

export default Capture
