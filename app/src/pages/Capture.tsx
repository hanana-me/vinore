import { useEffect, useRef, useState } from 'react'
import TopBar from '../components/TopBar.tsx'
import { track } from '../events.ts'
import type { Mode } from '../App.tsx'
import { MAX_PHOTOS } from '../recognize.ts'

type Props = {
  mode: Mode
  onBack: () => void
  /** photos가 null이면 예시 진열장으로 체험 */
  onNext: (photos: File[] | null) => void
}

const TITLE: Record<Mode, string> = {
  recommend: '와인 추천',
  find: '와인 찾기',
}

/** ② 촬영 — 카메라로 1장 찍거나 앨범에서 최대 5장 골라 미리 본다 (prd.md 8.1.2) */
function Capture({ mode, onBack, onNext }: Props) {
  const cameraInput = useRef<HTMLInputElement>(null)
  const albumInput = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState<{ files: File[]; urls: string[]; dropped: number } | null>(null)
  const photos = selected?.files ?? null

  // 미리보기 주소는 사진이 바뀌거나 화면을 떠날 때 정리한다
  useEffect(() => {
    if (!selected) return
    return () => selected.urls.forEach((u) => URL.revokeObjectURL(u))
  }, [selected])

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const images = [...(event.target.files ?? [])].filter((f) => f.type.startsWith('image/'))
    event.target.value = '' // 같은 사진을 다시 골라도 반응하도록
    if (images.length === 0) return
    const files = images.slice(0, MAX_PHOTOS)
    setSelected({ files, urls: files.map((f) => URL.createObjectURL(f)), dropped: images.length - files.length })
    track('photo_captured', { mode, count: files.length, size: files.reduce((n, f) => n + f.size, 0) })
  }

  return (
    <main className="capture">
      <TopBar title={TITLE[mode]} onBack={onBack} backLabel="홈으로" />

      <section className="capture__body">
        {selected && selected.urls.length === 1 ? (
          <img className="capture__preview" src={selected.urls[0]} alt="찍은 진열장 사진" />
        ) : selected ? (
          <div className="capture__multi">
            <ul className="capture__grid">
              {selected.urls.map((url, i) => (
                <li key={url}>
                  <img src={url} alt={`고른 진열장 사진 ${i + 1}`} />
                </li>
              ))}
            </ul>
            <p className="capture__count">
              사진 {selected.files.length}장
              {selected.dropped > 0 && ` · 한 번에 ${MAX_PHOTOS}장까지라 앞의 ${MAX_PHOTOS}장만 써요`}
            </p>
          </div>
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
        {photos ? (
          <>
            <button
              type="button"
              className="action action--primary action--center"
              onClick={() => onNext(photos)}
            >
              <span className="action__title">
                {photos.length > 1 ? `이 사진 ${photos.length}장으로 할게요` : '이 사진으로 할게요'}
              </span>
            </button>
            <button
              type="button"
              className="action action--secondary action--center"
              onClick={() => setSelected(null)}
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
        onChange={handleFiles}
      />
      <input ref={albumInput} type="file" accept="image/*" multiple hidden onChange={handleFiles} />
    </main>
  )
}

export default Capture
