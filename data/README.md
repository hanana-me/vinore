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
| `name_en` | 영문 제품명 | 라벨의 영문 이름. 예: `Montes Alpha Cabernet Sauvignon` |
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

## 지금 들어 있는 와인

| id | 내용 | 진열장 그림 |
|---|---|---|
| `sample-01`~`sample-12` | 처음 만든 예시(가상) 와인 (`sample` = `Y`) | 쓰지 않음 |
| `W001`~`W066` | 앱용 데이터(`wine_app_data.json`) 1차 수집 와인 | 12병을 올림 |
| `W067`~`W113` | 앱용 데이터 2차 수집 와인 47병 (해외 평점 사이트 + 국내 판매처) | 쓰지 않음 |
| `W114`~`W236` | '통합 와인' 자료에서 더한 승표 와인 122병 (Marc d'Alsace 1병 제외) | 쓰지 않음 |
| `W237`~`W336` | 데일리샷(국내 판매처)에서 찾은 국내 판매 데일리 와인 100병 | 쓰지 않음 |

- 예시 진열장 그림(1차)에 올리는 와인과 가격표 가격은 `app/scripts/make-mock.mjs`의 `layout`에서 정한다. 가격표 가격은 앱용 데이터의 참고가를 쓴다.
- 실제 진열장 사진 인식(2차)을 붙이면 사진에서 읽은 와인을 이 표와 연결한다.

### 앱용 데이터에서 옮긴 규칙 (`W001`~`W113`)

- 맛(원본 1~5단계): 당도 1 `dry` · 2 `off_dry` · 3 `medium_sweet` · 4~5 `sweet` / 산미·탄닌 1~2 `low` · 3 `medium` · 4~5 `high` / 바디 1~2 `light` · 3 `medium` · 4~5 `full`
- `food_pairing`: 원본 '추천 페어링' 낱말을 음식 값으로 바꿨다 (예: 갈비·한우 → `beef`, 굴·회·초밥 → `raw_seafood`, 족발·보쌈 → `pork`, 떡볶이 → `spicy`). 한 값으로 정할 수 없는 낱말(파스타, 그릴 요리, 아시아 음식 등)은 넣지 않았다.
- `occasion_tags`: 원본 '잘 맞는 기분'을 분위기 값으로 바꿨다 — 기분 최고·특별한 날 `celebrate` · 지쳤어요 `comfort` · 스트레스 폭발 `indulge` · 꿀꿀해요 `refresh` · 설레요 `romantic` · 차분해요 `quiet` · 가볍게 한잔 `casual`
- `style_tags`: 원본의 맛 점수·향 카테고리·참고가에서만 정했다 — 산미 4 이상 `fresh` · 탄닌 2 이하이고 산미 3 이하 `smooth` · 첫 향이 과일 `fruity` · 꽃 향 `aromatic` · 오크 향 `oaky` · 흙/향신료/말린과일/오크/견과 중 2가지 이상 `complex` · 산미·바디 3이고 탄닌 3 이하 `balanced` · 2만 원 이하 `daily` · 5만 원 이상 `premium`
- `summary`: 원본의 첫 두 향과 종류로 만들었다 (예: `레몬·청사과 향의 화이트 와인`).
- `price_source`: 판매처 · 가격 메모 · 출처 주소. 원본에 없는 빈티지·용량·가격 확인일은 빈칸.

### 통합 와인에서 더한 규칙 (`W114`~`W236`)

- '통합 와인' 자료는 영우 와인(113)과 승표 와인(134)을 같은 제품 11병을 합쳐 236병으로 만든 것이다. 영우 와인은 원래 ID(`W001`~`W113`), 승표 와인은 `W114`부터 새 ID를 쓴다 (원래 승표 ID는 통합 와인 자료의 `승표 ID` 열).
- 같은 제품 11병(샤토 마고, 몬테스 알파 까베르네 소비뇽, 까시예로 델 디아블로 까베르네 소비뇽, 1865 셀렉티드 빈야드 까베르네 소비뇽, 옐로우 테일 쉬라즈, 켄달 잭슨 빈트너스 리저브 샤르도네, 클라우디 베이 소비뇽 블랑, 모엣 샹동 임페리얼, 빌라 마리아 프라이빗 빈 소비뇽 블랑, 닥터 루젠 리슬링, 위스퍼링 엔젤)은 영우 줄 하나만 두었다. 이 중 `W024`만 승표의 웹 확인 도수(14% → 14.5%)로 고쳤다.
- Marc d'Alsace Riesling(승표 W0040)은 도수 48%의 브랜디라 넣지 않았다.
- 이름: 한글 이름이 없으면 영문 이름을 쓴다 (100병). 같은 이름은 없다 (앱이 이름으로 와인을 찾을 때와 같은 방식으로 검사).
- 종류: 원본이 '디저트'·'디저트(포트)'인 13병은 포도 색으로 `red`·`white`·`sparkling` 중 하나로 정했다 (포트·브라케토·진판델 `red`, 소테른·화이트 포트·빈산토·셰리 등 `white`, 모스카토 다스티 `sparkling`).
- 맛·음식·스타일·한 줄 설명은 위 앱용 데이터와 같은 규칙. 음식 낱말은 승표 자료의 낱말(사냥육·가금류·애피타이저 등)을 더했다.
- `occasion_tags`: 영우 데이터와 같은 공식(`recommend.py`의 기분 점수 상위 2개)으로 계산했다. 맛 점수가 빈 와인(15병)은 계산하지 않았다.
- `price_krw`: 원화 가격이 있는 와인만 넣었다. 승표 와인 가격은 외화라 넣지 않았다. `daily`·`premium`은 원화가 없으면 승표 자료의 시장 포지셔닝(데일리 / 아이콘·프리미엄)으로 정했다.
- `vintage`: 연도 하나로 확인된 와인만 넣었다.

### 데일리샷에서 더한 규칙 (`W237`~`W336`)

- 고른 방법: 데일리샷 와인(레드·화이트·스파클링·로제) 누적 판매순 상위에서 5만 원 이하, 750ml급 단품만 골랐다. 세트·매그넘·소용량·무알코올·크리스마스 한정 병, 과실주·스프리츠·포트, 기존 표와 같은 제품(19병)은 뺐다. 상품 정보가 비어 있던 4병은 다음 순위로 바꿨다.
- 이름·종류·용량·도수·국가·지역·품종·향·페어링·가격: 데일리샷 상품 페이지 값 (2026-12-18 확인, `price_source`에 상품 주소).
- `price_krw`: 확인일의 데일리샷 최저가. 매장·행사에 따라 다르다.
- `abv`: '13~14%'처럼 범위로 적힌 와인은 가운데 값.
- 맛(`sweetness`·`acidity`·`tannin`·`body`): 데일리샷 판매처 맛 차트(1~5)를 위 규칙대로 바꿨다. 차트가 없는 9병은 품종표·스타일표(까바) 기준 추정이고 `price_source`에 그렇게 적었다. 오타루 나이아가라·라 피우 벨 로제는 맛 정보가 없어 비워 두었다. 화이트·스파클링·로제의 `tannin`은 차트에 없으면 `low`.
- `type`: 데일리샷 종류 기준. 모스카토 다스티처럼 '스파클링 와인'으로 적힌 와인은 `sparkling`, '로제 스파클링 와인'은 `rose`.
- `food_pairing`·`style_tags`·`occasion_tags`·`summary`: 위와 같은 규칙. 음식은 페어링 낱말에 든 재료·요리로 정했다(예: 감바스 → `cooked_seafood`, 돈마호크 → `pork`).

### 영문 이름 (`name_en`)

- `W001`~`W113`: 앱용 데이터의 라벨 영문명. 한글 이름과 맞지 않던 6병은 판매처·생산자 자료로 확인해 고쳤다 — `W004` San Marzano Collezione Cinquanta, `W008` Suscol(원본 Soscol), `W017` Les Saugettes(원본 Bourgogne Chardonnay), `W058` Icauna Chablis(원본 Equana), `W073` Dr. L Riesling, `W082` Château d'Anglès.
- `W114`~`W236`: 통합 와인 자료의 영문명 (같은 이름은 생산자명을 붙인 이름).
- `sample-01`~`sample-12`: 예시(가상) 와인이라 한글 이름을 옮긴 가상 영문명.
- 확인 필요: `W007`의 한글 이름 앞부분 '트레져'에 해당하는 영문을 찾지 못해 원본 영문명(Vincenzo Amarone della Valpolicella)을 그대로 두었다.

> 확인 필요: 66병 중 59병의 맛 점수는 원본에서 '품종·스타일 기준 추정'(나머지 7병은 판매처 맛 차트)이다. 이 표에는 아직 추정값과 확인값을 나누는 열이 없다 (`prd.md` 7.7절 — 일반적 특성과 개별 제품 특성을 구분해 관리).
