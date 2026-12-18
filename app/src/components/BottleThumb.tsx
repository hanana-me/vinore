import type { Box } from '../types.ts'

type Props = {
  imageUrl: string
  image: { width: number; height: number }
  box: Box
}

/** 진열장 사진에서 해당 병 부분만 잘라 보여 주는 작은 이미지 (prd 7.9 와인 이미지) */
function BottleThumb({ imageUrl, image, box }: Props) {
  const pad = Math.round(box.w * 0.15)
  return (
    <svg
      className="thumb"
      viewBox={`${box.x - pad} ${box.y - pad} ${box.w + pad * 2} ${box.h + pad * 2}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <image href={imageUrl} x="0" y="0" width={image.width} height={image.height} />
    </svg>
  )
}

export default BottleThumb
