"""src/ 의 슬라이드를 테마마다 애드인에 넣을 수 있는 HTML 한 파일씩으로 묶는다.

- <!-- include:파일 --> 자리에 src/ 의 CSS·JS 를 그대로 넣는다.
- <!-- include:@theme --> 은 themes/<테마>.css, <!-- include:@scene --> 은 그 테마의 배경 장면 scenes/*.js 로 바뀐다.
- 결과: dist/<테마>/<슬라이드>.html
- Pretendard 글꼴을 그 슬라이드에 쓰인 글자만 남겨 woff2(data URI)로 넣는다.

사용: pip install fonttools brotli && python3 build.py
"""
import base64, io, re
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).parent
SRC, DIST = ROOT / 'src', ROOT / 'dist'
FONT = ROOT / 'fonts' / 'Pretendard-VF.subset.ttf'


def font_face(text):
    font = TTFont(FONT)
    opts = subset.Options()
    opts.flavor = 'woff2'
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    buf = io.BytesIO()
    font.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode()
    return ("@font-face{font-family:'Pretendard';font-weight:100 900;"
            f"src:url(data:font/woff2;base64,{b64}) format('woff2')}}")


# 테마 이름: 배경 장면 파일
THEMES = {
    'aurora': 'tree.js',
    'constellation': 'constellation.js',
    'flow': 'flow.js',
    'paper': 'contour.js',
}


def include(m, theme):
    name = m.group(1)
    if name == '@theme':
        name = f'themes/{theme}.css'
    elif name == '@scene':
        name = f'scenes/{THEMES[theme]}'
    return (SRC / name).read_text(encoding='utf-8')


for theme in THEMES:
    out_dir = DIST / theme
    out_dir.mkdir(parents=True, exist_ok=True)
    for page in sorted(SRC.glob('[0-9]*.html')):
        html = re.sub(r'<!-- include:(\S+) -->', lambda m: include(m, theme), page.read_text(encoding='utf-8'))
        html = html.replace('/* @font */', font_face(html))
        out = out_dir / page.name
        out.write_text(html, encoding='utf-8')
        print(f'{out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB')
