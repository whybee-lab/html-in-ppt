# html-in-ppt

HTML로 만든 슬라이드를 PowerPoint 슬라이드 쇼 안에서 그대로 움직이게 합니다.

[@autoxsea 님의 Threads 글](https://www.threads.com/@autoxsea/post/DgQ7gqqkUgG)에서 소개된 오픈소스 스킬
[Krocean/PPHTML-BD](https://github.com/Krocean/PPHTML-BD)(MIT, v3.7.0)를 [`ppt-html/`](ppt-html/) 폴더에 그대로 담았습니다.
가져온 원본 커밋: `5e5df40106f5035fff89fea16d64ec23ae02597c`. 저작권과 라이선스는 [`ppt-html/LICENSE`](ppt-html/LICENSE), [`ppt-html/THIRD-PARTY-NOTICES.md`](ppt-html/THIRD-PARTY-NOTICES.md)를 따릅니다.

## 어떻게 동작하나

- AI 에이전트(Claude Code 등)가 내용을 웹 페이지로 만들고, 스크립트가 `.pptm` 파일을 만듭니다.
- 슬라이드에는 HTML 자리에 정지 그림이 놓이고, 슬라이드 쇼(F5)가 시작되면 파일 안의 매크로가 **Edge WebView2** 를 그 자리 위에 띄워 페이지를 실제로 돌립니다.
- WebView2가 없으면 IE11 엔진으로, 그것도 안 되면 정지 그림으로 보입니다. 함께 만들어지는 웹 버전 `.html` 은 어디서나 열립니다.
- 자세한 원리: [`ppt-html/references/how-it-works.md`](ppt-html/references/how-it-works.md)

## 필요한 것

- **Windows 10/11 + PowerPoint 데스크톱 앱.** 원작 3.2부터는 Mac용 `발표_Mac.pptm` 이 함께 만들어져 PowerPoint for Mac(Microsoft 365 대화형 콘텐츠)에서도 움직입니다. Windows용 `발표.pptm` 은 Mac에서 정지 그림입니다. 자세한 내용: [`ppt-html/references/mac-powerpoint.md`](ppt-html/references/mac-powerpoint.md)
- Claude Code (또는 Codex, Gemini CLI). 웹 채팅창에서는 동작하지 않습니다.

## 설치 (Windows, Claude Code)

PowerShell에서:

```powershell
git clone https://github.com/whybee-lab/html-in-ppt.git "$env:TEMP\html-in-ppt"
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item -Recurse "$env:TEMP\html-in-ppt\ppt-html" "$env:USERPROFILE\.claude\skills\ppt-html"
```

Codex·Gemini CLI는 대상 폴더를 `$env:USERPROFILE\.agents\skills\ppt-html` 로 바꿉니다.
Claude Code를 다시 시작한 뒤 "ppt-html 스킬로 이 PC 에서 쓸 수 있는지 점검해 줘"라고 하면 OK / NOTE / PROBLEM 목록이 나옵니다.

## 써 보기

- "이 내용을 PPT 안에서 눌러 볼 수 있는 화면으로 만들어 줘" + 내용(글·숫자·표)
- "이 HTML 을 기존 PPT 3번 슬라이드에 넣어 줘"
- "이 PPT 를 어디서나 열리는 웹 페이지로 바꿔 줘"

만든 `.pptm` 을 열면 노란 줄의 **[콘텐츠 사용]** 을 누르고 슬라이드 쇼(F5)로 봅니다. 메일로 받은 파일은 파일 속성에서 **[차단 해제]** 를 먼저 합니다.

원작 스킬은 처음 쓸 때 원작 저장소에 Star를 눌러도 되는지 한 번 묻습니다(`ppt-html/scripts/star.ps1`). "아니요"라고 해도 기능은 같습니다.

전체 사용법은 [`ppt-html/README.md`](ppt-html/README.md)와 [`ppt-html/SKILL.md`](ppt-html/SKILL.md)에 있습니다.

## 원작 업데이트 반영

```bash
git clone https://github.com/Krocean/PPHTML-BD.git /tmp/pphtml
rm -rf ppt-html && mkdir ppt-html
git -C /tmp/pphtml archive HEAD | tar -x -C ppt-html && rm -rf ppt-html/.github
```

그 뒤 이 README의 원본 커밋 값을 바꿉니다.
