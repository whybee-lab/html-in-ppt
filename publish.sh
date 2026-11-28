#!/bin/bash
# HTML Slide 애드인 게시: GitHub Pages(whybee-lab.github.io) + Cloudflare Worker(html-slide.scarrra.workers.dev) + OneDrive 회사용 설치 파일
# 쓰는 법: 커밋한 뒤 ./publish.sh   (작업 트리가 깨끗해야 한다)
set -euo pipefail
cd "$(dirname "$0")"
BRANCH=mac-windows-addin
CF_HOST=https://html-slide.scarrra.workers.dev
GH_HOST=https://whybee-lab.github.io/html-in-ppt
ONEDRIVE="$HOME/Library/CloudStorage/OneDrive-hanmi.co.kr/4. 영업전략그룹/생산성/HTML Slide"
WRANGLER="${WRANGLER:-$HOME/Documents/Obsidian Vault/YB/outputs/cloudflare-work-log/node_modules/.bin/wrangler}"

VER=$(grep -o "var VERSION = '[^']*'" addin/index.html | cut -d"'" -f2)
[ -n "$VER" ] || { echo "VERSION 을 찾지 못했습니다"; exit 1; }
[ "$(git rev-parse --abbrev-ref HEAD)" = "$BRANCH" ] || { echo "$BRANCH 브랜치에서 실행하세요"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "커밋하지 않은 변경이 있습니다"; git status --short; exit 1; }
echo "== $VER ($(git rev-parse --short HEAD))"

echo "== 1/3 GitHub Pages"
git push origin "$BRANCH"

echo "== 2/3 Cloudflare Worker"
rm -rf cloudflare/public && mkdir -p cloudflare/public
cp -R addin cloudflare/public/addin && rm -rf cloudflare/public/addin/README.md cloudflare/public/addin/windows
cp 404.html cloudflare/public/404.html
sed -e "s#$GH_HOST/addin/#$CF_HOST/addin/#g" -e "s#<AppDomain>https://whybee-lab.github.io</AppDomain>#<AppDomain>$CF_HOST</AppDomain>#" \
  addin/manifest.xml > cloudflare/public/addin/manifest-company.xml
grep -q whybee-lab.github.io cloudflare/public/addin/manifest-company.xml && { echo "회사용 manifest에 github 주소가 남았습니다"; exit 1; }
(cd cloudflare && "$WRANGLER" deploy)

echo "== 3/3 OneDrive 회사용 설치 파일"
mkdir -p "$ONEDRIVE"
for f in manifest.xml install.cmd uninstall.cmd; do
  case $f in manifest.xml) src=cloudflare/public/addin/manifest-company.xml;; *) src=addin/windows/$f;; esac
  cp "$src" "$ONEDRIVE/.$f.tmp" && mv -f "$ONEDRIVE/.$f.tmp" "$ONEDRIVE/$f"
done

echo "== 확인 (반영까지 1~2분 걸릴 수 있음)"
for host in "$CF_HOST" "$GH_HOST"; do
  for i in $(seq 1 20); do
    body=$(curl -fsS "$host/addin/index.html?t=$(date +%s)" || true)
    if [[ "$body" == *"var VERSION = '$VER'"* ]]; then echo "OK $host $VER"; break; fi
    [ "$i" = 20 ] && echo "아직 예전 판: $host" || sleep 6
  done
done
