# Vinore 디자인 적용 가이드 v1.1

기능 개발 완료 후 덮어씌울 수 있도록 만든 **독립적인 시각 디자인 레이어**입니다. 기준은 사용자가 확정한 10화면 와인색 글래스모피즘 시안과 프로젝트 ZIP의 PRD입니다. 인식 실패(Should) 및 예산 내 후보 부족 상태까지 추가한 총 12화면의 디자인을 포함합니다. 원본 저장소를 수정하지 않습니다. 사진 인식, 추천 점수, 데이터, 질문 수, 문구 및 라우팅은 최종 앱을 기준으로 유지합니다.

## 1. 디자인 정보

| 역할 | 색상 | 용도 |
|---|---|---|
| 배경 | `#19090F` | 거의 검은 와인색 |
| 배경 중간 | `#2E0D1A` | 부드러운 버건디 |
| 조명 | `#5B1B30` | 와인색 스포트라이트 |
| 기본 글자 | `#FFF2E7` | 따뜻한 아이보리 |
| 보조 글자 | `#E0C1C6` | 연한 로즈 아이보리 |
| 글래스 테두리 | `#80505E` | 얇은 와인빛 테두리 |
| 주 버튼 | `#A34A5B → #96354C → #702036` | 세로 방향 와인 그라데이션 |
| 선택 칩 | `#E39AAA → #CE7C90` | 밝은 로즈, 어두운 글자 |
| 선택 글자 | `#260C17` | 장미색 칩 위 글자 |
| 위치/포커스 | `#FFC4D1` | 진열장 위치 강조, 키보드 포커스 |
| 일러스트 선 | `#F9E7D2` | 동일한 아이보리 선 |
| 와인 액체 | `#9B304D` | 버건디 액체 |

시안 이미지의 실제 원본 디자인 토큰이 제공되지 않아 눈으로 맞춘 근사값입니다. 색상·폰트·간격은 `src/design/vinore-theme.css` 상단의 `--vn-*` 변수로 일괄 관리합니다.

- 배경: 상단 좌측과 하단 우측의 은은한 radial 조명, 딥 와인 그라데이션
- 영문 로고: Cormorant Garamond italic (기본 대체 Georgia italic), 소개 68~90px, 일반 36~52px
- 한글 제목: Noto Serif KR 500/700, 주요 제목 22~25px, 상단바 19px, 버튼 18px
- 일반 글자: Pretendard 또는 Noto Sans KR, 15px, 보조 13~14px. 짧은 타이틀과 질문은 명조/본문 정보는 고딕으로 가독성 확보
- 카드: 14px 라운드, 얇은 테두리, 투명한 버건디 glass surface, blur 10px 지원 시 사용
- 버튼: pill radius 999px, 기본 터치 영역 최소 48px, 위아래 간격 12px
- 기준 모바일: 가로 390px, 실제 앱 콘텐츠 최대 430px, 좌우 24px 여백, safe area 및 작은 화면 지원
- 와인잔: 길고 가는 다리, 얇은 타원형 받침, 볼은 상대적으로 짧은 둥근 형태. 와인병, 로딩, 예시 진열장은 같은 선/채색 방식. SVG로 확대해도 깨지지 않음.
- 로딩: 2.4초 주기 와인 흐름과 채워지는 액체, 점 3개; 실제 진행률 아님. 인식 종료 즉시 화면 전환, OS 모션 감소 설정에서는 정적 그래픽.
- 상태는 색상만으로 구분하지 않고 명칭/텍스트를 함께 표시합니다.

## 2. 화면별 방향 (12개)

| 화면 | 디자인 적용 |
|---|---|
| 01 브랜드 소개 | 큰 Vinore, Vino + Umore (와인 + 기분), 슬로건, 와인잔. 진입 방식은 최종 앱에서 결정. |
| 02 홈 | 영문 로고와 와인잔, 부제, 주 버튼/보조 버튼. |
| 03 촬영 | 아이보리 촬영 모서리, 카메라/앨범 CTA, 기존 예시진열장 진입. |
| 04 사진 확인 | 사진/예시 그림을 동일한 둥근 프레임에 표시, 확인/다시 찍기 버튼. |
| 05 인식 중 | 병에서 같은 와인잔으로 와인을 따르는 CSS+SVG 그래픽. |
| 06 와인 찾기 | 실제 사진의 정확한 와인 위치, 밝은 로즈 테두리, 종류/이름/가격 카드. |
| 07 기분 질문 | 진행률, 한 화면 한 질문, 짧은 칩 2열. |
| 08 취향 질문 | 긴 선택지를 1열, 문구/순서는 실제 데이터 기준. |
| 09 금액대 | 기존 금액대 선택지에 동일한 칩 스타일. |
| 10 추천 결과 | 사진과 추천 순위, 카드, 이유와 가격, 위치 확인, 가격 미확인 별도. |
| 11 인식 실패 · 재촬영 | 동일 와인병+촬영 모서리, 실패 안내, 유용한 촬영 팁, 재촬영/앨범 버튼. |
| 12 후보 부족 | 기존 결과 사진과 실제 추천 카드는 유지. 부족 안내 글래스 카드, '금액대를 넓혀 보세요', 금액대 다시 선택 버튼. |

### 예외 상태 상세

**11 인식 실패 · 재촬영**
- 사진 인식 자체가 실패했거나 최종 앱이 재촬영 필요라고 판단한 상태에 연결합니다.
- 제목 예시: '와인을 찾지 못했어요'. 구체적인 실패 원인을 파악한 경우 그에 맞는 문구를 props로 전달합니다. 서버 오류와 사진 문제를 동일하게 단정하지 않습니다.
- 안내: 정면 촬영, 라벨/가격표 선명하게, 빛 반사/흔들림 피하기.
- CTA: 기존 촬영 화면(또는 카메라 선택 핸들러)로 돌아가게 함. 앨범 버튼은 실제 앨범 선택 핸들러가 있을 때만 표시.
- 사용자가 선택한 추천/찾기 모드를 그대로 유지. 인식 중 화면으로 뒤로 돌아가거나 중복 API 호출하지 않도록 최종 내비게이션에 연결.

**12 금액대 후보 부족**
- PRD 7절에 맞춰 가격이 확인되고 실제 선택 범위에 해당하는 후보가 0~2병일 때 안내합니다.
- 1~2병이면 기존 추천 카드를 그대로 보여 줍니다. 0병이면 빈 결과 제목과 예산 재선택 CTA, 가격 미확인 목록만 보여 줍니다. 미확인 와인은 추천 후보 수에 포함하지 않습니다.
- 사용자 동의 없이 범위를 변경하거나 금액을 늘리지 않습니다. 기존 스캔/질문 답변을 유지하고 금액대 선택 화면으로 돌아갑니다.
- '금액대를 넓혀 보세요'는 안내이며, 변경 버튼은 기존 Budget으로 가는 역할입니다. 선택을 다시 해야 추천을 계산합니다.
- 시안의 2병 예시는 공급된 mock JSON의 1만원 미만(카사 리슬링 9,900원, 로소 메를로 8,900원) 데이터에 대응합니다. 실제 앱에서는 데이터가 결정합니다.
- 별도 차단 화면 대신 **결과 화면의 예외 상태**로 구현하는 것을 권장합니다. PRD가 "있는 만큼 보여 주기"를 요구하기 때문입니다.

## 3. 패키지 구성

```
src/design/
  vinore-theme.css       # 공통 토큰 + 신규 컴포넌트 CSS
  vinore-legacy.css      # 기존 소스의 클래스명 대응 어댑터
  VinoreVisuals.tsx      # 공통 와인잔·와인병·따르기 모션
  VinoreSplash.tsx       # 소개 화면 및 선택적 SplashGate
  VinoreStates.tsx       # 인식 실패 및 후보 부족 UI
  index.ts             # React 컴포넌트 내보내기
  assets/              # 동일 스타일 SVG 3개
tools/
  example-shelf-data.json
  make-shelf.mjs        # 실제 예시 좌표를 유지하는 그림 생성
preview.html          # 12 화면 디자인 정적 미리보기
preview.css
APPLY_WITH_AI.md       # 기능 완료 후 디자인 적용 요청 프롬프트
```

ZIP을 풀고 `preview.html`을 브라우저에서 열면 됩니다. 네트워크 연결 없이 CSS 및 SVG를 표시하며, 버튼은 디자인 예시라 동작하지 않습니다. 환경에 설치된 대체 폰트를 사용할 수 있습니다. 실제 앱에 Cormorant Garamond와 Noto Serif KR, Pretendard를 적용하면 시안과 더 가까워집니다. 화면 내 문구는 시안의 예시입니다.

## 4. 현 프로젝트(React · TypeScript · Vite) 적용

현재 소스의 구성은 `app/src/pages/`와 `app/src/index.css`, `app/src/theme.ts` 입니다.
최종 완성 코드가 바뀌었다면 아래 예시를 참고해 새 컴포넌트에 동일 의미의 스타일을 연결합니다.

### A. CSS만 먼저 적용

디자인 키트의 `src/design/` 폴더를 앱의 `app/src/design/`에 복사합니다. 원본 CSS를 삭제하지 말고, 어댑터를 반드시 마지막에 불러옵니다.

```tsx
// app/src/main.tsx — 기존 import 및 createRoot 유지
import './index.css'
import './design/vinore-theme.css'
import './design/vinore-legacy.css'
import { applyTokens } from './theme.ts'

applyTokens()
document.documentElement.classList.add('vinore-theme')
```

기존 `theme.ts`의 `--color-*` 값은 유지됩니다. 디자인은 충돌을 피하려고 새로운 `--vn-*` 이름을 씁니다. CSS import 및 클래스 추가는 기능/이벤트를 건드리지 않습니다. `vinore-legacy.css`는 제공된 ZIP의 클래스명 기준이므로 최종 앱에서 이름이 변경되었으면 필요한 선택자를 다시 대응시키세요.

현재 `index.html`은 Noto Serif KR/Pretendard를 불러옵니다. 영문 전용 로고용 글꼴을 쓰려면 선택적으로 아래 링크를 추가합니다.

```html
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&display=swap" rel="stylesheet">
```

외부 연결 없이 배포해야 한다면 폰트 라이선스에 맞춰 자체 호스팅하거나 제공된 fallback을 사용하세요. 폰트 파일 자체는 키트에 포함하지 않았습니다.

### B. 브랜드 소개 및 와인잔

```tsx
import { VinoreSplashGate } from './design'

// 기존 StrictMode 안에서 App만 감싸기 (별도 스플래시가 없는 경우)
<VinoreSplashGate durationMs={1400}>
  <App />
</VinoreSplashGate>
```

스플래시가 이미 있거나 자동 전환을 사용하지 않을 경우, 최종 앱의 기존 단계에 `<VinoreSplash />`만 렌더링하고 기존 전환 이벤트를 유지합니다. 1.4초 진입 애니메이션은 디자인 편의상 선택한 기본값으로 변경 가능합니다.

`Home.tsx`에서 기존 와인잔 그림만 아래와 같이 교체합니다. 기존 `onSelect`, 버튼 문구, 기능은 그대로 둡니다.

```tsx
import { WineGlass as VinoreWineGlass, VinoreBrand } from '../design'

// 기존 home__hero 안의 로컬 WineGlass 대신
<VinoreWineGlass className="home__glass" />
// 기존 로고 위치에서 선택적으로
<VinoreBrand>Vinore</VinoreBrand>
```

이전 파일 내부의 WineGlass 선언이 더 이상 쓰이지 않으면 제거하세요. 부제 및 태그라인 위치는 최종 화면 구조대로 유지/배치합니다.

### C. 인식 중 그래픽

```tsx
import { VinoreLoadingVisual } from '../design'

// 기존 Scanning.tsx의 spinner만 교체
<main className="scanning" aria-live="polite">
  <VinoreLoadingVisual />
  <p className="scanning__text">{statusCopy}</p>
</main>
```

`statusCopy`는 예시 변수입니다. 기존 프로젝트의 실제 로딩 메시지 또는 기존 고정 문구를 사용하세요. 애니메이션이 서버 처리 속도를 추정하지 않습니다.

### D. 추가 상태 11. 인식 실패

```tsx
import { VinoreRecognitionFailure } from '../design'

<VinoreRecognitionFailure
  title={mode === 'find' ? '와인 찾기' : '와인 추천'}
  onRetry={returnToCapture}
  onBack={returnToCapture}
/>
```

`mode`, `returnToCapture`는 설명용 변수/콜백이며 최종 앱의 실제 핸들러를 연결해야 합니다. 예를 들어 최종 앱에서 인식 함수가 실패 result를 반환하거나 reject할 때 기존 상태 머신 또는 내비게이션으로 failure UI를 표시해야 합니다. 현재 ZIP의 recognize.ts는 mock이고 모든 호출에 예시 결과를 반환하므로 이 화면은 CSS import만으로 생기지 않습니다. 최종 앱에서 실패 조건 및 재촬영 이벤트를 구현하세요. 실제 앨범 진입 로직이 있으면 `onAlbum={openAlbum}` 추가. 없는 경우 버튼 자체가 렌더링되지 않습니다.

### E. 추가 상태 12. 금액대 후보 부족

`Result.tsx`의 기존 `rec.tooFew` 안내 문구 위치에 다음 컨트롤을 도입하세요.

```tsx
import { VinoreBudgetNotice } from '../design'

// 기존 결과 제목 아래, 기존 카드 리스트 앞
{rec.tooFew && (
  <VinoreBudgetNotice
    count={rec.picks.length}
    onChangeBudget={onBack}
  />
)}
```

공급된 ZIP의 `onBack`은 바로 이전 Budget 화면으로 돌아가고 스캔 및 답변을 유지합니다. `onRetry`는 두 단계 이전으로 이동하므로 예산 전용 버튼에 사용하지 않습니다. 최종 라우팅이 다르면 실제 Budget 복귀 핸들러를 쓰세요. `budgetLabel` prop은 실제 선택한 금액대가 Result에 전달될 때만 추가하세요. 기존 추천 카드, 가격 미확인 목록, 위치 표시와 이벤트 로직은 그대로 유지합니다. 후보 수가 3 이상이면 컴포넌트는 렌더링하지 않습니다.

### F. 질문 화면 및 새 기능에 스타일 재사용

```tsx
<div className="vn-chip-grid">
  {options.map(option => (
    <button
      key={option.id}
      type="button"
      className="vn-chip"
      aria-pressed={selected === option.id}
      onClick={() => onSelect(option.id)}
    >
      {option.label}
    </button>
  ))}
</div>
```

데이터/콜백은 예시이며 실제 타입과 키를 사용합니다. 짧은 선택지는 2열 `vn-chip-grid`, 긴 선택지는 `vn-chip-grid vn-chip-grid--single`. 기존 클래스의 경우 `chips vn-chip-grid--two`를 짧은 선택지에 추가. 기본은 1열. 6문항 등의 고정 조건은 CSS에 넣지 않습니다. 진행률은 현재 단계/전체 질문 개수로 계산하며, 수가 달라지면 UI도 그대로 갱신되어야 합니다.

신규 페이지 클래스: `vn-screen`, `vn-heading`, `vn-copy`, `vn-topbar`, `vn-stack`, `vn-glass`, `vn-button`, `vn-button--primary`, `vn-link`, `vn-progress`, `vn-chip`. 사용자가 선택한 상태는 `aria-pressed` 또는 `aria-checked`와 연계합니다. 디자인은 아이콘보다 필요한 정보와 CTA를 우선합니다.

### G. 예시 진열장만 교체 (선택)

기존 mock JSON 좌표가 첨부 소스와 동일함을 확인한 후 `src/design/assets/sample-shelf.svg`를 `app/public/mock/shelf.svg`에 복사할 수 있습니다.

데이터가 바뀌었을 때는 새 JSON으로 이미지 재생성:

```bash
node tools/make-shelf.mjs /path/to/new/shelf.json /path/to/sample-shelf.svg
```

실제 사용자 촬영 사진은 그림으로 덮지 않습니다. 실제 이미지의 원본 크기와 bbox 위치는 그대로 유지하세요. 예시 그림과 인식 좌표가 어긋나지 않는지 반드시 확인합니다.

## 5. 적용 후 체크리스트

- [ ] 기존 기능 완료 상태를 먼저 커밋/백업한다.
- [ ] 사진 촬영/앨범/예시, 실제 인식, 인식 실패와 재촬영, 와인 찾기, 질문, 금액대, 결과, 카드 위치 강조가 이전과 동일하게 동작한다.
- [ ] 후보 0병, 1병, 2병, 3병 이상에서 안내 및 목록이 PRD 규칙대로 표시된다.
- [ ] 금액대 변경 시 기존 질문 답변·사진이 유지되며, 자동으로 예산을 확대하지 않는다.
- [ ] 가격 미확인 와인은 추천 후보에서 제외되고 아래에 따로 표시된다.
- [ ] 뒤로가기와 재촬영 시 로딩 화면에 갇히지 않는다. 요청 취소/오류 처리와 UI를 실제 상태에 연결한다.
- [ ] 320, 390, 430px 너비에서 버튼/문구가 잘리지 않고 긴 문구에서도 자연스럽게 줄바꿈된다.
- [ ] 키보드 포커스, 터치 대상, 모션 감소, 화면 읽기, 글자 대비 점검.
- [ ] 프로젝트의 실제 npm run build, lint, 테스트를 실행하고 모바일에서 확인한다.

제공 범위: 디자인 소스와 정적 HTML 시안, 현재 ZIP 클래스 어댑터, 예외 상태 컴포넌트입니다. 원본 프로젝트나 PRD의 기능을 대신 구현한 것이 아니며 실제 React 실행 및 브라우저 렌더링 확인은 최종 프로젝트 환경에서 해야 합니다.
