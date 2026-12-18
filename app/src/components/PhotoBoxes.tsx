import type { Box } from '../types.ts'

export type PhotoBox = {
  id: string
  box: Box
  /** 테두리 위에 붙일 번호 (추천 순위 등) */
  label?: string
}

type Props = {
  imageUrl: string
  width: number
  height: number
  boxes: PhotoBox[]
  activeId?: string | null
  onBoxTap?: (id: string) => void
}

/**
 * 사진 + 테두리 오버레이.
 * 컨테이너 비율을 원본 이미지와 같게 두고 SVG viewBox를 원본 픽셀 크기로 맞춰,
 * 화면 크기가 바뀌어도 좌표가 그대로 맞는다.
 */
function PhotoBoxes({ imageUrl, width, height, boxes, activeId, onBoxTap }: Props) {
  const active = boxes.find((b) => b.id === activeId)?.box
  const pad = Math.round(width * 0.006)
  const badgeR = Math.round(width * 0.024)

  return (
    <div className="photo" style={{ aspectRatio: `${width} / ${height}` }}>
      <img className="photo__img" src={imageUrl} alt="진열장 사진" />
      <svg
        className="photo__overlay"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {active && (
          <path
            className="photo__dim"
            fillRule="evenodd"
            d={`M0 0H${width}V${height}H0Z M${active.x - pad} ${active.y - pad}h${active.w + pad * 2}v${active.h + pad * 2}h${-(active.w + pad * 2)}Z`}
          />
        )}
        {boxes.map(({ id, box, label }) => {
          const isActive = id === activeId
          return (
            <g
              key={id}
              className={isActive ? 'photo__box photo__box--active' : 'photo__box'}
              onClick={onBoxTap ? () => onBoxTap(id) : undefined}
            >
              <rect
                x={box.x - pad}
                y={box.y - pad}
                width={box.w + pad * 2}
                height={box.h + pad * 2}
                rx={pad * 2}
                vectorEffect="non-scaling-stroke"
              />
              {label && (
                <>
                  <circle cx={box.x + box.w / 2} cy={box.y - pad} r={badgeR} />
                  <text
                    x={box.x + box.w / 2}
                    y={box.y - pad}
                    dy="0.35em"
                    textAnchor="middle"
                    fontSize={badgeR * 1.2}
                  >
                    {label}
                  </text>
                </>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default PhotoBoxes
