# 와인 정보 표 작성법 — `wines.csv`

와인 정보를 모으면 이 폴더의 `wines.csv`에 한 줄씩 추가합니다. 앱을 실행하거나 빌드할 때 자동으로 검사한 뒤 앱 데이터(`app/src/data/wines.json`)로 바뀌므로, **코드는 건드리지 않아도 됩니다.**

- 열 의미와 값 규칙의 원본: `docs/prd.md` 7.7절
- 확인되지 않은 정보는 **빈칸**으로 둡니다. 추측한 숫자를 넣지 않습니다.
- 한 칸에 여러 값을 넣을 때는 `|`로 구분합니다. (예: `beef|pork`)

## 여는 법

- **구글 스프레드시트(권장):** 파일 → 가져오기 → `wines.csv` 업로드. 작업 후 파일 → 다운로드 → CSV로 받아 이 파일을 덮어씁니다.
- **엑셀:** 그대로 열면 됩니다(UTF-8). 저장할 때 형식은 **CSV UTF-8(쉼표로 분리)**를 고릅니다.

## 열 설명

| 열 | 뜻 | 넣는 값 |
|---|---|---|
| `id` | 와인 고유 번호 (겹치면 안 됨) | 예: `w-0001` |
| `name` | 제품명 (라벨에 적힌 이름) | 자유 |
| `type` | 종류 | `red` `white` `rose` `sparkling` `orange` |
| `grape` | 품종 | 예: `Pinot Noir` · 여러 개면 `Chardonnay\|Pinot Noir` |
| `country` · `region` | 생산 국가 · 지역 | 예: `프랑스` · `부르고뉴` |
| `vintage` | 빈티지(연도) | 예: `2022` · 없으면 빈칸 |
| `price_krw` | 참고 소매가 (원) | 숫자. 추천의 금액대 필터는 **사진 속 가격표**를 쓰고, 이 값은 참고용 |
| `volume_ml` | 용량 | 보통 `750` |
| `sweetness` | 당도 | `dry` `off_dry` `medium_sweet` `sweet` |
| `tannin` | 탄닌(떫은 정도) | `low` `medium` `high` (화이트·스파클링은 보통 `low`) |
| `body` | 바디감 | `light` `medium` `full` |
| `acidity` | 산미 | `low` `medium` `high` |
| `abv` | 알코올 도수 (%) | 예: `13.5` · 무알코올은 `0` |
| `aroma` | 주요 향 | 예: `cherry\|vanilla` (자유롭게) |
| `style_tags` | 스타일 | `fresh` `smooth` `fruity` `complex` `aromatic` `oaky` `aged` `natural` `unique` `premium` `daily` `balanced` |
| `food_pairing` | 어울리는 음식 | `beef` `pork` `chicken` `raw_seafood` `cooked_seafood` `tomato_based` `cream_based` `spicy` `fried` `vegetable` `cheese_charcuterie` `light_snack` `dessert` `chocolate` `none`(음식 없이) |
| `occasion_tags` | 어울리는 분위기 | `quiet` `refresh` `celebrate` `comfort` `romantic` `social` `sensory` `indulge` `explore` `casual` |
| `summary` | 카드에 보일 한 줄 맛 설명 | 예: `붉은 과실향과 부드러운 질감이 어우러진 레드` |
| `price_source` | 가격·정보 출처 | 판매처, 사이트 등 |
| `price_checked_at` | 가격 확인일 | `2026-12-18` |
| `sample` | 예시(가상) 데이터 여부 | 예시면 `Y`, 실제 와인이면 빈칸 |

`food_pairing` · `occasion_tags` · `style_tags`가 추천 점수에 직접 쓰이므로, 근거가 있는 만큼 채울수록 추천이 정확해집니다.

## 반영 확인

```powershell
npm run wines --prefix app
```

- 성공: `wines: N병 → src/data/wines.json`
- 실패: `5행 sweetness: "달콤"는 쓸 수 없어요 (dry, off_dry, medium_sweet, sweet)`처럼 고칠 곳을 알려 줍니다.

> 지금 들어 있는 `sample-01`~`sample-12`는 예시 진열장 그림에 쓰는 가상 와인입니다. 실제 진열장 사진 인식(2차)을 붙이면 실제 와인으로 바꿉니다.
