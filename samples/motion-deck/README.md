# 모션 슬라이드 (영업전략 샘플 4장 × 테마 4종)

클릭할 때마다 내용이 흐릿한 상태에서 선명하게 떠오르고, 뒤에서는 움직이는 배경이 카메라를 따라 천천히 바뀌는 발표용 HTML 슬라이드입니다.
같은 영업전략 내용 4장을 성격이 다른 테마 4종으로 만들어 두었습니다.
Threads에서 본 "모션그래픽 PPT" 스타일을 직접 다시 만든 것입니다. 원본 소스와 이미지는 쓰지 않았고, 문구도 예시로 바꿨습니다.

| 테마 | 분위기 | 배경 장면 | 미리보기 |
|---|---|---|---|
| `aurora` 오로라 나무 | 어두운 밤 | 빛 점 수만 개로 된 3D 나무(WebGL), 피사계 심도, 빛 먼지 | ![](preview/aurora/04-together-tree.jpg) |
| `constellation` 별자리 네트워크 | 어두운 우주 | 천천히 도는 3D 점·선 네트워크, 성운, 선을 따라 흐르는 빛 신호 | ![](preview/constellation/cover.jpg) |
| `flow` 흐르는 물결 | 중간 톤 | WebGL로 번지는 그라데이션 위에 물결치는 선 다발 | ![](preview/flow/cover.jpg) |
| `paper` 밝은 종이 | 밝은 미니멀 | 점 격자 위로 천천히 흐르는 등고선 | ![](preview/paper/cover.jpg) |

| 슬라이드 | 장면 | 클릭 |
|---|---|---|
| `01-timeline` | 영업 1년 타임라인. 지금 분기만 또렷하고 나머지는 흐림 | 3번 |
| `02-scattered` | 흩어진 고객 신호가 날아와 떠다님 → 질문 말풍선 → 놓친 기회 강조(숫자 카운트업) | 3번 |
| `03-process` | 1~4단계 탭: 고객 신호 → 통합·점수화 → 공략 플레이북 → 수주율 결과 | 3번 |
| `04-together` | 배경 장면이 자라남 → 카메라가 물러나며 세 조직 카드(예시 앱 화면) | 2번 |

| | | |
|---|---|---|
| ![](preview/constellation/detail.jpg) | ![](preview/flow/detail.jpg) | ![](preview/paper/detail.jpg) |

## 템플릿 25종 (`dist/templates/`)

1~13번은 발표 스튜디오의 장면 유형과 2026 웹 디자인 스타일 13종을 하나씩 짝지었고, 14~25번은 같은 레퍼런스의 "모션 키트 5"와 레퍼런스 갤러리 분류에서 골랐습니다. 사진 없이 도형과 코드로만 그렸고, 내용은 영업전략 예시입니다.

| 파일 | 웹 스타일 | 장면 유형 | 클릭 |
|---|---|---|---|
| `01-swiss-cover` | 스위스 스타일 | 표지 | 1 |
| `02-bento-kpi` | 벤토 그리드 | KPI 요약 | 2 |
| `03-darktech-rank` | 다크 테크 | 순위 변동 | 2 |
| `04-editorial-quote` | 에디토리얼 | 한 문장 | 2 |
| `05-kinetic-type` | 키네틱 타이포 | 화면을 넘는 글자 | 1 |
| `06-orbit-3d-region` | 스크롤 3D | 권역 현황 | 1 |
| `07-grainy-chapter` | 그레이니 그라데이션 | 장 표지 | 1 |
| `08-brutal-before-after` | 네오 브루탈리즘 | 전·후 비교 | 2 |
| `09-maximal-award` | 맥시멀리즘 | 시상 | 2 |
| `10-pixel-quiz` | 레트로 픽셀 | 퀴즈 | 2 |
| `11-glass-agenda` | 리퀴드 글래스 | 목차 | 2 |
| `12-clay-goal` | 클레이모피즘 | 목표 진행 | 2 |
| `13-y2k-kickoff` | Y2K 크롬 | 행사 공지 | 1 |
| `14-glass-ripple-decision` | 유리 굴절·파동 (모션 키트) | 결정 요청 | 1 |
| `15-dock-tools` | 도크 확대 (모션 키트) | 도구 소개 | 5 |
| `16-dashboard-pipeline` | 대시보드 블록 (모션 키트) | 주간 파이프라인 | 2 |
| `17-pill-scenarios` | 알약 내비게이션 (모션 키트) | 시나리오 비교 | 3 |
| `18-threads-number` | 실 배경·굵기가 변하는 숫자 (모션 키트) | 큰 숫자 하나 | 1 |
| `19-minimal-question` | 미니멀 | 질문 한 줄 | 1 |
| `20-raw-decisions` | 브루탈리스트 웹 | 결정 기록 표 | 1 |
| `21-landing-launch` | 랜딩 페이지 · SaaS | 사내 도구 출시 | 1 |
| `22-app-flow` | 앱 화면 흐름 | 3단계 사용 흐름 | 3 |
| `23-title-sequence` | 타이틀 시퀀스 (모션그래픽) | 오프닝 | 1 |
| `24-dot-story` | 데이터 스토리 (점 그래픽) | 고객 분포 | 2 |
| `25-palette-principles` | 글꼴·색 팔레트 | 원칙 다섯 | 5 |

| | | |
|---|---|---|
| ![](preview/templates/01-swiss-cover.jpg) | ![](preview/templates/03-darktech-rank.jpg) | ![](preview/templates/08-brutal-before-after.jpg) |
| ![](preview/templates/02-bento-kpi.jpg) | ![](preview/templates/09-maximal-award.jpg) | ![](preview/templates/12-clay-goal.jpg) |
| ![](preview/templates/16-dashboard-pipeline.jpg) | ![](preview/templates/22-app-flow.jpg) | ![](preview/templates/24-dot-story.jpg) |

템플릿 원본은 `src/templates/NN-*.html` 이고, 공용 바탕은 `src/templates/base.css` 입니다. 글꼴·자간·행간 규칙은 테마 슬라이드와 같습니다.

## PPT에 넣기

`dist/<테마>/` 의 파일은 각각 **HTML 한 파일**(글꼴까지 안에 들어 있음, 400KB 안팎)이라 [HTML Slide 애드인](../../addin)에 그대로 넣을 수 있습니다.
PPT 슬라이드 하나에 HTML 한 장씩 넣고, 틀은 슬라이드 전체 크기로 늘리고, 페이지 크기는 1920×1080(기본)으로 둡니다.
인터넷 없이도 동작합니다(외부 글꼴·라이브러리를 불러오지 않음).

## 조작

- 클릭·→·스페이스: 다음 연출 / 우클릭·←: 이전 연출
- 브라우저에서 `?step=2` 처럼 붙이면 그 단계부터 보입니다.

## 내 내용으로 만들기 (Claude에게 줄 텍스트)

텍스트만 주면 레이아웃과 연출은 알아서 짭니다. 슬라이드마다 아래처럼 주면 결과가 가장 안정적입니다.

```
[슬라이드 1]
핵심 한 줄: 고객 신호는 넘치는데 기회는 흩어져 있습니다   ← 필수
내용: 견적 후 미응답 48건, 계약 갱신 D-30 12곳 ...        ← 필수 (숫자는 단위까지)
강조할 말: 고객 신호, 48건                                 ← 선택
보여주는 방식: 흩어진 카드가 모여드는 느낌 / 타임라인 / 4단계 탭  ← 선택
클릭 순서: ① 제목 ② 질문 말풍선 ③ 숫자 강조                ← 선택
테마: paper                                                ← 선택
```

## 고치기

`src/` 를 고친 뒤 다시 묶습니다.

```bash
pip install fonttools brotli
python3 build.py      # src/*.html × 테마 → dist/<테마>/*.html
```

```
src/
  core.js            공용 엔진: 화면 맞춤, 클릭 단계, 글자·숫자 등장, 카메라, 배경 캔버스
  common.css         공용 모양(머리말, 칩, 말풍선, 쪽번호 ...). 색은 모두 CSS 변수
  themes/<테마>.css  색 토큰(--bg, --text, --pink, --panel ...)
  scenes/<장면>.js   배경 그림: Deck.scene = { frame(t, cam, pulse) }
  01~04-*.html       슬라이드 내용 (테마와 무관)
```

- **테마 추가:** `themes/새테마.css` 에 색 토큰을 정하고, `scenes/새장면.js` 에 `Deck.scene` 을 만든 뒤, `build.py` 의 `THEMES` 에 `'새테마': '새장면.js'` 를 넣습니다.
- 각 슬라이드의 `window.FX.hero` 로 배경 주인공의 위치·크기·색(`colors`)·밀도(`leaves`)·자라는 연출(`grow: false` 면 처음부터 다 자람)을 바꿉니다.
- `camera: [{x, y, scale, focus}, ...]` 는 단계별 카메라 위치입니다. `focus` 는 초점 깊이(나무·별자리에서 앞뒤 점이 빛망울로 흐려짐).
- 제목에 `class="split"` 을 붙이면 한 글자씩 떠오르고, `<span data-count="38">0</span>` 은 나타날 때 0부터 숫자가 올라갑니다.
- 클릭으로 나타낼 요소에는 `data-step="n"` 을 붙이면 n번째 클릭에 떠오릅니다. `style="--d:.2s"` 로 지연을 줍니다.

## 알아둘 점

- 슬라이드 쇼에서 HTML을 한 번 클릭하면 키보드 입력이 HTML 쪽으로 갈 수 있습니다. 다음 PPT 슬라이드로 넘어갈 때는 HTML 바깥을 클릭하거나 프레젠터 리모컨을 쓰는 편이 안전합니다(실기기 확인 필요).
- 오로라·물결 테마는 WebGL을 씁니다(Mac·Windows PowerPoint의 웹뷰 모두 지원). 오래된 PC에서 버벅이면 `leaves` 를 줄이세요.
- 회사·제품 이름과 숫자는 모두 예시입니다.
- 글꼴: 제목 에이투지체, 본문 프리젠테이션체 (둘 다 SIL OFL 1.1, `fonts/LICENSE.txt`)
