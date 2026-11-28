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

**Windows**

1. `manifest.xml` 을 넣은 폴더를 공유합니다(폴더 속성 → 공유). 공유 경로 예: `\\내PC\addins`
2. PowerPoint **파일 → 옵션 → 보안 센터 → 보안 센터 설정 → 신뢰할 수 있는 추가 기능 카탈로그**에 그 경로를 넣고 **메뉴에 표시**를 체크합니다.
3. PowerPoint를 다시 시작하고 **삽입 → 내 추가 기능 → 공유 폴더**에서 *HTML Slide* 를 고릅니다.

**웹 PowerPoint**: **삽입 → 추가 기능 → 내 추가 기능 업로드**에서 `manifest.xml` 을 올립니다.

## 쓰기

1. 슬라이드에 *HTML Slide* 를 넣고 원하는 크기로 늘립니다(슬라이드 전체 크기 권장).
2. 둘 중 하나로 내용을 넣습니다.
   - **HTML 파일 열기**(또는 끌어다 놓기): 서로 링크된 HTML 파일 여러 개를 한꺼번에 고를 수 있습니다. `index.html` 이 있으면 그 파일부터, 없으면 첫 파일부터 보여 줍니다. 압축해서 PPT 파일 안에 저장합니다. 예시: [`sample/demo.html`](sample/demo.html)
   - **주소로 열기**: `https://` 웹 주소를 넣으면 그 페이지를 그대로 띄웁니다. PPT에는 주소만 저장되므로 크기 제한이 없습니다.
3. 슬라이드 쇼에서 애니메이션·클릭·입력이 그대로 동작합니다.

페이지 크기는 도구 막대에서 고릅니다. 1920×1080(기본)·1280×720 은 그 크기로 그린 뒤 틀에 맞게 줄이고, "창 크기에 맞춤"은 틀 크기 그대로 그립니다.

### 페이지 안의 링크

- `#제목` 같은 같은 페이지 안 링크: 그 위치로 스크롤합니다.
- `b.html` 같은 다른 파일 링크: 함께 올린 파일이면 그 페이지로 넘어갑니다. 없으면 아래에 알림이 뜹니다.
- `https://…` 바깥 링크: 브라우저 새 창으로 엽니다.
- "주소로 열기"로 띄운 페이지는 원래 사이트처럼 링크가 동작합니다.

## 제한

- 파일로 넣을 때 저장 한도는 **압축 후 약 2MB**입니다(Office 애드인 설정 한도). 글자 위주 HTML은 보통 10배 넘게 줄어들어 수십 MB도 들어가지만, 이미 압축된 그림·글꼴(data URI)은 거의 줄지 않습니다. 넘으면 "주소로 열기"를 씁니다. 예: 이 저장소의 GitHub Pages에 HTML을 올리고 그 주소를 넣기.
- 파일로 넣을 때 HTML이 아닌 파일(그림·CSS·JS)을 상대 경로로 부르면 불러오지 못합니다. 안에 넣거나(data URI, `<style>`, `<script>`) 인터넷 주소(CDN)를 씁니다.
- 파일로 넣은 페이지는 보안 샌드박스 안에서 돌아서 `localStorage`·쿠키는 쓸 수 없습니다.
- 주소로 열 때 그 사이트가 다른 페이지 안에 표시되는 것을 막아 두었으면(X-Frame-Options) 열리지 않습니다. GitHub Pages는 됩니다.
- 이 PPT를 다른 PC에서 열 때도 그 PC에 애드인이 설치돼 있어야 움직입니다. 설치돼 있지 않으면 마지막 화면의 정지 그림이 보입니다.
- 회사에서 관리하는 PC는 애드인 설치가 막혀 있을 수 있습니다.

## Windows 전용 스킬과의 차이

[`ppt-html`](../ppt-html) 스킬(Windows)은 매크로로 Edge 엔진을 슬라이드 쇼 창에 직접 띄워, 인터넷 없이 파일 하나로 동작합니다.
이 애드인은 Mac에서도 되는 대신 애드인 설치와 인터넷 연결이 필요합니다.
