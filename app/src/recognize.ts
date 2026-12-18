import { attachInfo } from './catalog.ts'
import shelf from './mock/shelf.json'
import type { Recognition, ShelfWine } from './types.ts'

export type Scan = {
  /** 화면에 보여 줄 사진 주소 (테두리 좌표의 기준 이미지) */
  imageUrl: string
  result: Recognition
  /** 인식한 병 + 와인 정보 */
  wines: ShelfWine[]
  /** 사용자가 찍은 사진 대신 예시 진열장을 보여 주는 중인지 */
  isSample: boolean
}

const SAMPLE_URL = `${import.meta.env.BASE_URL}mock/shelf.svg`

/**
 * 1차(목업): 서버·외부 API 없이 예시 진열장 인식 결과를 돌려준다.
 * 사용자가 사진을 찍어도 실제 인식은 하지 않으므로 예시 진열장으로 대신 보여 준다.
 * 2차(작업 9~10)에서 인식 결과를 받아 오는 부분만 실제 호출로 바꾼다.
 */
export async function recognize(photo: File | null): Promise<Scan> {
  await new Promise((resolve) => setTimeout(resolve, 700))
  // 개발 서버에서 주소 뒤에 ?mock-fail 을 붙이면 인식 실패 화면을 확인할 수 있다
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('mock-fail')) {
    throw new Error('mock recognition failure')
  }
  const result = shelf as Recognition
  return {
    imageUrl: SAMPLE_URL,
    result,
    wines: result.bottles.map(attachInfo),
    isSample: photo != null,
  }
}
