# HTML Slide 애드인 (Mac · Windows · 웹 PowerPoint)

슬라이드 위에 HTML 페이지를 띄워 슬라이드 쇼에서 그대로 실행하는 PowerPoint **콘텐츠 애드인**입니다.
매크로를 쓰지 않으므로 Mac PowerPoint, Windows PowerPoint, 웹 PowerPoint에서 모두 동작합니다.

- 고른 HTML은 **PPT 파일 안**(애드인의 문서 설정)에 저장됩니다. 파일을 다시 열면 그대로 나옵니다.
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
2. **HTML 파일 열기**를 누르거나 파일을 끌어다 놓습니다. 예시: [`sample/demo.html`](sample/demo.html)
3. 슬라이드 쇼에서 애니메이션·클릭·입력이 그대로 동작합니다.

페이지 크기는 도구 막대에서 고릅니다. 1920×1080(기본)·1280×720 은 그 크기로 그린 뒤 틀에 맞게 줄이고, "창 크기에 맞춤"은 틀 크기 그대로 그립니다.

## 제한

- **HTML 파일 하나**여야 합니다. 같은 폴더의 그림·CSS·JS 파일은 불러오지 못하므로 안에 넣거나(data URI, `<style>`, `<script>`) 인터넷 주소(CDN)를 씁니다.
- 저장 한도는 약 2MB입니다.
- 페이지는 보안 샌드박스 안에서 돌아서 `localStorage`·쿠키는 쓸 수 없습니다.
- 이 PPT를 다른 PC에서 열 때도 그 PC에 애드인이 설치돼 있어야 움직입니다. 설치돼 있지 않으면 마지막 화면의 정지 그림이 보입니다.
- 회사에서 관리하는 PC는 애드인 설치가 막혀 있을 수 있습니다.

## Windows 전용 스킬과의 차이

[`ppt-html`](../ppt-html) 스킬(Windows)은 매크로로 Edge 엔진을 슬라이드 쇼 창에 직접 띄워, 인터넷 없이 파일 하나로 동작합니다.
이 애드인은 Mac에서도 되는 대신 애드인 설치와 인터넷 연결이 필요합니다.
