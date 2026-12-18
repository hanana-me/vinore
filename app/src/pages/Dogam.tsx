import { useMemo, useState } from 'react'
import TopBar from '../components/TopBar.tsx'
import { CATALOG } from '../catalog.ts'
import { FOOD_LABEL, tasteLines } from '../recommend.ts'
import { TYPE_LABEL, typeClass, typeLabel, type Wine, type WineType } from '../types.ts'

type Props = { onBack: () => void }

/** 도감에 보이는 와인: 예시(가상) 와인은 빼고, 종류 → 이름 가나다순 (prd.md 3.2) */
const TYPE_ORDER: WineType[] = ['red', 'white', 'rose', 'sparkling', 'orange']
const WINES = CATALOG.filter((w) => !w.sample).sort(
  (a, b) =>
    TYPE_ORDER.indexOf(a.type ?? 'orange') - TYPE_ORDER.indexOf(b.type ?? 'orange') || a.name.localeCompare(b.name, 'ko'),
)
const TYPES = TYPE_ORDER.filter((t) => WINES.some((w) => w.type === t))
const SHORT: Record<WineType, string> = { red: '레드', white: '화이트', rose: '로제', sparkling: '스파클링', orange: '오렌지' }

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u00c0-\u024f]/g, (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
    .replace(/\s+/g, '')

function refPrice(w: Wine) {
  return w.price_krw != null ? `참고가 약 ${w.price_krw.toLocaleString('ko-KR')}원` : '참고가 없음'
}

/** ⑦ 와인 도감 — 사진 없이 와인 정보 표를 둘러본다 */
function Dogam({ onBack }: Props) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<WineType | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  const list = useMemo(() => {
    const q = norm(query)
    return WINES.filter(
      (w) =>
        (!type || w.type === type) &&
        (!q || norm([w.name, w.name_en ?? '', w.grape.join(' '), w.country ?? '', w.region ?? ''].join(' ')).includes(q)),
    )
  }, [query, type])

  return (
    <main className="result dogam">
      <TopBar title="와인 도감" onBack={onBack} />

      <div className="result__body">
        <input
          className="dogam__search"
          type="search"
          placeholder="이름 · 품종 · 나라로 찾기"
          aria-label="이름 · 품종 · 나라로 찾기"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="dogam__types" role="group" aria-label="종류">
          <button type="button" className="vn-chip" aria-pressed={type === null} onClick={() => setType(null)}>
            전체
          </button>
          {TYPES.map((t) => (
            <button key={t} type="button" className="vn-chip" aria-pressed={type === t} onClick={() => setType(t)}>
              {SHORT[t]}
            </button>
          ))}
        </div>
        <p className="dogam__count" aria-live="polite">
          와인 {list.length}병
        </p>

        {list.length === 0 ? (
          <p className="dogam__empty">찾는 와인이 없어요. 다른 이름으로 검색해 보세요.</p>
        ) : (
          <ul className="dogam__list">
            {list.map((w) => {
              const open = openId === w.id
              const origin = [w.country, w.grape.slice(0, 2).join(', ')].filter(Boolean).join(' · ')
              const foods = w.food_pairing.filter((f) => f in FOOD_LABEL && f !== 'none').map((f) => FOOD_LABEL[f])
              return (
                <li key={w.id} className={open ? 'dogam__item is-open' : 'dogam__item'}>
                  <button
                    type="button"
                    className="dogam__row"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : w.id)}
                  >
                    <span className={`badge ${typeClass({ info: w })}`}>{typeLabel({ info: w })}</span>
                    <span className="dogam__name">{w.name}</span>
                    {w.name_en && w.name_en !== w.name && (
                      <span className="dogam__en" lang="en">
                        {w.name_en}
                      </span>
                    )}
                    {origin && <span className="dogam__meta">{origin}</span>}
                    <span className="dogam__price">{refPrice(w)}</span>
                  </button>
                  {open && (
                    <div className="dogam__detail">
                      {w.summary && <p className="dogam__summary">{w.summary}</p>}
                      {tasteLines(w).length > 0 && (
                        <p className="card__taste">
                          {tasteLines(w).map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </p>
                      )}
                      <dl className="dogam__facts">
                        {w.type && (
                          <>
                            <dt>종류</dt>
                            <dd>{TYPE_LABEL[w.type]}</dd>
                          </>
                        )}
                        {w.region && (
                          <>
                            <dt>지역</dt>
                            <dd>{w.region}</dd>
                          </>
                        )}
                        {w.abv != null && (
                          <>
                            <dt>도수</dt>
                            <dd>{w.abv === 0 ? '무알코올 (0.0%)' : `${w.abv}%`}</dd>
                          </>
                        )}
                        {w.aroma.length > 0 && (
                          <>
                            <dt>주요 향</dt>
                            <dd>{w.aroma.slice(0, 5).join(' · ')}</dd>
                          </>
                        )}
                        {foods.length > 0 && (
                          <>
                            <dt>어울리는 음식</dt>
                            <dd>{foods.slice(0, 4).join(' · ')}</dd>
                          </>
                        )}
                      </dl>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </main>
  )
}

export default Dogam
