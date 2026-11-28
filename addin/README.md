# HTML Slide 애드인 (Mac · Windows · 웹 PowerPoint)

슬라이드 위에 HTML 페이지를 띄워 슬라이드 쇼에서 그대로 실행하는 PowerPoint **콘텐츠 애드인**입니다.
매크로를 쓰지 않으므로 Mac PowerPoint, Windows PowerPoint, 웹 PowerPoint에서 모두 동작합니다.

- 고른 HTML은 압축해서 **PPT 파일 안**(애드인의 문서 설정)에 저장됩니다. 파일을 다시 열면 그대로 나옵니다. 웹 주소를 넣어 띄울 수도 있습니다.
- 애드인 화면(`index.html`)만 HTTPS 주소(GitHub Pages)에서 불러옵니다. 발표할 때 인터넷 연결이 필요합니다.
- 편집 화면에서는 오른쪽 위에 도구 막대가 나오고, 슬라이드 쇼에서는 숨겨집니다.

## 설치

`manifest.xml` 을 내려받은 뒤:

**Mac**

```bash
mkdir -p ~/Library/Containers/com.microsoft.Powerpoint/Data/Documents/wef
cp manifest.xml ~/Library/Containers/com.microsoft.Powerpoint/Data/Documents/wef/html-slide.xml
```

PowerPoint를 다시 시작하고 **삽입 → 추가 기능 → 내 추가 기능**에서 *HTML Slide* 를 고릅니다.

`Operation not permitted` 가 나오면 macOS가 다른 앱(PowerPoint)의 폴더 쓰기를 막은 것입니다.
**시스템 설정 → 개인정보 보호 및 보안 → 앱 관리**(또는 전체 디스크 접근 권한)에서 터미널을 켜고, 터미널을 다시 시작한 뒤 다시 실행합니다.
설치 후에는 그 권한을 다시 꺼도 됩니다.

**Windows (간단)**: `manifest.xml` 과 [`windows/install.cmd`](windows/install.cmd) 를 같은 폴더에 두고 `install.cmd` 를 더블클릭합니다.
관리자 권한 없이 현재 사용자 레지스트리(`HKCU\Software\Microsoft\Office\16.0\WEF\Developer`)에 등록합니다.
PowerPoint를 다시 열고 **삽입 → 추가 기능(내 추가 기능) → 개발자 추가 기능**에서 *HTML Slide* 를 고릅니다. 지우기는 `uninstall.cmd`.
회사 정책으로 막히면 아래 공유 폴더 방식을 씁니다.

**Windows (공유 폴더)**

1. `manifest.xml` 을 넣은 폴더를 공유합니다(폴더 속성 → 공유). 공유 경로 예: `\\내PC\addins`
2. PowerPoint **파일 → 옵션 → 보안 센터 → 보안 센터 설정 → 신뢰할 수 있는 추가 기능 카탈로그**에 그 경로를 넣고 **메뉴에 표시**를 체크합니다.
3. PowerPoint를 다시 시작하고 **삽입 → 내 추가 기능 → 공유 폴더**에서 *HTML Slide* 를 고릅니다.

**웹 PowerPoint**: **삽입 → 추가 기능 → 내 추가 기능 업로드**에서 `manifest.xml` 을 올립니다.

## 쓰기

1. 슬라이드에 *HTML Slide* 를 넣고 원하는 크기로 늘립니다(슬라이드 전체 크기 권장).
2. **HTML 파일 열기**를 누르거나 파일을 끌어다 놓습니다. 예시: [`sample/demo.html`](sample/demo.html)
3. 슬라이드 쇼에서 애니메이션·클릭·입력이 그대로 동작합니다.
4. 슬라이드 쇼에서 HTML 안을 클릭한 뒤에도 → · ← · PageDown · PageUp 으로 슬라이드가 넘어갑니다. 스크롤이 없는 페이지에서는 Space · ↑ · ↓ 도 넘깁니다. 입력칸에 있을 때와 페이지가 그 키를 직접 쓰는 경우(preventDefault)는 넘기지 않습니다.
5. 도구 막대의 **내보내기**는 지금 보이는 페이지를 그림·CSS가 안에 들어간 HTML 한 파일로 내려받습니다. 오른쪽 끝에 판 번호와 저장 크기·페이지 수가 보입니다.

페이지 크기는 도구 막대에서 고릅니다. 1920×1080(기본)·1280×720 은 그 크기로 그린 뒤 틀에 맞게 줄이고, "창 크기에 맞춤"은 틀 크기 그대로 그립니다.

## 여러 페이지 · 그림 · 용량

- **여러 파일·폴더**: **HTML 파일 열기**에서 HTML·그림·CSS·JS를 함께 고르거나 **폴더 열기**로 폴더째 엽니다(끌어다 놓기도 됩니다).
  그림·CSS·JS는 페이지 안에 넣어 저장하고, 페이지끼리 걸린 링크(`b.html`, `sub/c.html#id`, `../index.html`)와 `#앵커`는 슬라이드 안에서 그대로 움직입니다.
  스크립트로 이동하는 경우(`location.href = 'b.html'`)도 저장소 루트의 `404.html`이 받아 애드인에 돌려줍니다.
- 묶음에 없는 파일로 가는 링크는 깃헙 오류 화면 대신 "파일이 없습니다" 안내가 나옵니다. 바깥 주소(`https://…`)는 기본 브라우저로 엽니다.
- 페이지가 여러 개면 도구 막대의 페이지 목록에서 이 슬라이드에 보일 시작 페이지를 고르고, ◀ 로 이전 페이지로 돌아갑니다.
- **용량**: 내용을 gzip으로 압축해 여러 설정 칸에 나눠 저장합니다. 글 위주 HTML은 보통 수십 분의 1로 줄어듭니다.
  PowerPoint가 저장을 거부하면 큰 그림을 2560px 이내 WebP/JPEG로 줄여 한 번 더 저장합니다.
  그래도 크면 HTML을 웹(예: GitHub Pages)에 올리고 **주소로 열기**를 씁니다. 이 경우 PPT에는 주소만 저장됩니다.

## 제한

- ES 모듈(`<script type="module">` 안의 `import './x.js'`)과 `fetch('data.json')`처럼 스크립트가 직접 읽는 파일은 묶이지 않습니다. 안에 넣거나 인터넷 주소를 씁니다.
- 페이지는 보안 샌드박스 안에서 돌아서 `localStorage`·쿠키는 쓸 수 없습니다.
- **Mac 슬라이드 쇼**: HTML 안을 클릭한 뒤 키로 다음 슬라이드로 넘어가면, PowerPoint가 숨긴 애드인 쪽에 키보드가 남아 그다음부터 키가 먹지 않습니다. 화면 위아래 검은 여백(또는 왼쪽 아래 쇼 도구 막대)을 한 번 누르면 키가 다시 됩니다. 일반 슬라이드를 누르면 키는 돌아오지만 한 장 넘어갑니다. HTML을 누르지 않고 키로만 넘기면 이 문제가 없습니다. PowerPoint 쪽 동작이라 애드인에서 막을 수 없습니다(2026-11-28 Mac PowerPoint에서 확인).
- 주소로 연 웹 페이지는 그 사이트가 다른 페이지 안에 띄우는 것을 막으면(X-Frame-Options) 보이지 않습니다.
- 이 PPT를 다른 PC에서 열 때도 그 PC에 애드인이 설치돼 있어야 움직입니다. 설치돼 있지 않으면 마지막 화면의 정지 그림이 보입니다.
- 회사에서 관리하는 PC는 애드인 설치가 막혀 있을 수 있습니다.

## Windows 전용 스킬과의 차이

[`ppt-html`](../ppt-html) 스킬(Windows)은 매크로로 Edge 엔진을 슬라이드 쇼 창에 직접 띄워, 인터넷 없이 파일 하나로 동작합니다.
이 애드인은 Mac에서도 되는 대신 애드인 설치와 인터넷 연결이 필요합니다.

## 게시 (관리자)

`./publish.sh` 하나로 GitHub Pages, Cloudflare Worker `html-slide`(회사 PC용, github.io 차단 대응), OneDrive 회사용 설치 파일(`4. 영업전략그룹/생산성/HTML Slide/`)을 함께 갱신합니다.
판 번호는 `addin/index.html` 의 `VERSION` 이고, 바뀐 내용은 [`CHANGELOG.md`](../CHANGELOG.md) 에 적습니다.
