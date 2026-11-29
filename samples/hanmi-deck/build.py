"""src/ 의 한미약품 슬라이드를 애드인에 넣을 수 있는 HTML 한 파일씩으로 묶는다.

- <!-- include:파일 -->  src/ 의 CSS·JS 를 그대로 넣는다
- <!-- engine -->        기본 설정 + core.js + scene.js  (<!-- core --> 는 core.js 만)
- <!-- foot:NN -->       꼬리말(로고·문구), 쪽번호, 진행선
- img:이름              img/이름.webp 를 data URI 로 바꾼다 (src="img:hq-street"). img/ 는 회사 사진이라 저장소에 없다
- 글꼴은 그 슬라이드에 쓰인 글자만 남겨 woff2 로 넣는다 (제목 에이투지체, 본문 프리젠테이션체)

사용: pip install fonttools brotli && python3 build.py
"""
import base64, io, re
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).parent
SRC, DIST, IMG = ROOT / 'src', ROOT / 'dist', ROOT / 'img'
MOTION = ROOT.parent / 'motion-deck'  # 엔진(core.js)과 글꼴은 motion-deck 것을 쓴다
FONTS = MOTION / 'fonts'
FACES = [('Freesentation', '100 900', 'Freesentation-VF.sub.ttf')] + [
    ('A2Z', w, f'A2Z-{f}.sub.ttf') for w, f in [('400', '4Regular'), ('700', '7Bold'), ('800', '8ExtraBold')]]
FOOT_TEXT = '한미약품 2026 · 4분기 영업전략 브리핑'


def font_face(text):
    css = []
    for family, weight, file in FACES:
        font = TTFont(FONTS / file)
        opts = subset.Options(); opts.flavor = 'woff2'
        sub = subset.Subsetter(opts); sub.populate(text=text); sub.subset(font)
        buf = io.BytesIO(); font.save(buf)
        css.append(f"@font-face{{font-family:'{family}';font-weight:{weight};"
                   f"src:url(data:font/woff2;base64,{base64.b64encode(buf.getvalue()).decode()}) format('woff2')}}")
    return '\n'.join(css)


pages = sorted(SRC.glob('[0-9]*.html'))
TOTAL = len(pages)


def foot(m):
    n = int(m.group(1))
    return (f'<div class="foot"><span class="logo sm">Hanmi</span>{FOOT_TEXT}</div>'
            f'<div class="pager">{n:02d} <span>/ {TOTAL:02d}</span></div>'
            f'<div class="progress" style="--p:{n / TOTAL:.3f}"></div>')


ENGINE = ('<script>window.FX=window.FX||{};FX.hero=FX.hero||{x:960,y:540};</script>\n'
          '<script><!-- include:../../motion-deck/src/core.js --></script>\n<script><!-- include:scene.js --></script>')


def img(m):
    data = (IMG / f'{m.group(1)}.webp').read_bytes()
    return 'data:image/webp;base64,' + base64.b64encode(data).decode()


CORE = '<script><!-- include:../../motion-deck/src/core.js --></script>'

DIST.mkdir(exist_ok=True)
for page in pages + sorted(SRC.glob('tower-*.html')):  # tower-*: 쪽번호 없는 단독 장면
    html = page.read_text(encoding='utf-8').replace('<!-- engine -->', ENGINE).replace('<!-- core -->', CORE)
    html = re.sub(r'<!-- include:(\S+) -->', lambda m: (SRC / m.group(1)).read_text(encoding='utf-8'), html)
    html = re.sub(r'<!-- foot:(\d+) -->', foot, html)
    text = re.sub(r'data:[^"\')]+', '', html)
    html = re.sub(r'img:([\w-]+)', img, html)
    html = html.replace('/* @font */', font_face(text))
    out = DIST / page.name
    out.write_text(html, encoding='utf-8')
    print(f'{out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB')
