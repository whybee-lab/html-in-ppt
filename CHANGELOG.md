# HTML Slide 버전기록

## v1.02 (2026-11-28)
- 슬라이드 쇼: HTML 슬라이드에서 키로 넘어간 뒤 다음 슬라이드에서 키가 먹지 않던 문제. 지금 보이는 슬라이드 번호 기준으로 앞뒤로 간다.

## v1.01 (2026-11-28)
- 슬라이드 쇼에서 HTML 안을 클릭한 뒤에도 → · ← · PageDown · PageUp(스크롤 없는 페이지는 Space · ↑ · ↓)으로 슬라이드를 넘긴다.
- 도구 막대: 판 번호 · 저장 크기 · 페이지 수 표시, 내보내기(지금 페이지를 한 파일 HTML로 내려받기).
- Windows 간편 설치 `addin/windows/install.cmd`(현재 사용자 레지스트리 등록, 관리자 권한 불필요) · `uninstall.cmd`.
- `publish.sh`: GitHub Pages · Cloudflare Worker `html-slide` · OneDrive 회사용 설치 파일을 한 번에 갱신.

## v1.00 (2026-11-28, cee79ca)
- 압축 · 분할 저장(2MB 사전 차단 제거), 저장 거부 시 큰 그림 자동 축소, 주소로 열기.
- 여러 파일 · 폴더 묶기(그림 · CSS · JS를 페이지 안에 넣음), 페이지 간 링크 · #앵커 · 스크립트 이동을 슬라이드 안에서 처리(404.html), 바깥 링크는 기본 브라우저.
- Cloudflare Worker `html-slide` 게시(회사 PC용), 버전 8ea9c639.
