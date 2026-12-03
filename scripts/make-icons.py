"""Generates the SmartCalc Pro launcher icons (needs: pip install pillow playwright). Output goes to resources/ and www/."""
import asyncio, os, io
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFS = """
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46431a"/><stop offset=".55" stop-color="#1c1b0c"/><stop offset="1" stop-color="#0c0b05"/></linearGradient>
  <radialGradient id="glow" cx="30%" cy="18%" r="75%"><stop offset="0" stop-color="#eadc6e" stop-opacity=".42"/><stop offset=".5" stop-color="#b9ab33" stop-opacity=".12"/><stop offset="1" stop-color="#b9ab33" stop-opacity="0"/></radialGradient>
  <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffef6"/><stop offset="1" stop-color="#e3dcb8"/></linearGradient>
  <linearGradient id="disp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a280f"/><stop offset="1" stop-color="#0d0c05"/></linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8ea8c"/><stop offset="1" stop-color="#c2aa1c"/></linearGradient>
  <linearGradient id="key" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4efd8"/><stop offset="1" stop-color="#d2caa0"/></linearGradient>
  <linearGradient id="op" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a841c"/><stop offset="1" stop-color="#524d0b"/></linearGradient>
  <filter id="sh" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="26" stdDeviation="30" flood-color="#000" flood-opacity=".5"/></filter>
</defs>"""

def calc():
    keys = ""
    xs, ys = [292, 407, 522], [424, 526, 628, 730]
    for r, y in enumerate(ys):
        for c, x in enumerate(xs):
            if r == 3 and c == 1: continue
            w = 210 if (r == 3 and c == 0) else 95
            keys += f'<rect x="{x}" y="{y}" width="{w}" height="82" rx="26" fill="url(#key)"/><rect x="{x+3}" y="{y+3}" width="{w-6}" height="30" rx="14" fill="#fff" opacity=".35"/>'
            keys += f'<circle cx="{x+w/2}" cy="{y+41}" r="7" fill="#8b8448" opacity=".55"/>'
    ops = ('<rect x="637" y="424" width="95" height="82" rx="26" fill="url(#op)"/><rect x="662" y="462" width="45" height="9" rx="4.500" fill="#fff"/><rect x="680.500" y="444" width="9" height="45" rx="4.500" fill="#fff"/>'
           '<rect x="637" y="526" width="95" height="82" rx="26" fill="url(#op)"/><rect x="662" y="562" width="45" height="9" rx="4.500" fill="#fff"/>'
           '<rect x="637" y="628" width="95" height="184" rx="30" fill="url(#gold)"/><rect x="640" y="632" width="89" height="50" rx="24" fill="#fff" opacity=".28"/>'
           '<rect x="660" y="698" width="49" height="11" rx="5.500" fill="#3a3708"/><rect x="660" y="728" width="49" height="11" rx="5.500" fill="#3a3708"/>')
    return f'''<g filter="url(#sh)"><rect x="252" y="172" width="520" height="680" rx="104" fill="url(#body)"/></g>
<rect x="253.500" y="173.500" width="517" height="677" rx="102.500" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>
<rect x="292" y="214" width="440" height="176" rx="52" fill="url(#disp)"/>
<rect x="296" y="218" width="432" height="60" rx="48" fill="#fff" opacity=".05"/>
<rect x="470" y="248" width="220" height="14" rx="7" fill="#d6cc5c" opacity=".35"/>
<rect x="448" y="296" width="226" height="56" rx="28" fill="url(#gold)"/>
<rect x="690" y="294" width="9" height="60" rx="4.500" fill="#fff" opacity=".92"/>
{keys}{ops}'''

def svg(kind):
    if kind == 'full':      # rounded-square legacy icon / store icon
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DEFS}<rect width="1024" height="1024" rx="230" fill="url(#bg)"/><rect width="1024" height="1024" rx="230" fill="url(#glow)"/><g transform="translate(512 512) scale(.88) translate(-512 -512)">{calc()}</g></svg>'
    if kind == 'round':
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DEFS}<circle cx="512" cy="512" r="512" fill="url(#bg)"/><circle cx="512" cy="512" r="512" fill="url(#glow)"/><g transform="translate(512 512) scale(.78) translate(-512 -512)">{calc()}</g></svg>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DEFS}<circle cx="330" cy="260" r="520" fill="url(#glow)"/><g transform="translate(512 512) scale(.74) translate(-512 -512)">{calc()}</g></svg>'

async def render(pw_page, s):
    await pw_page.set_content(f'<html><body style="margin:0;background:transparent">{s.replace("<svg ", "<svg width=1024 height=1024 ", 1)}</body></html>')
    png = await pw_page.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': 1024, 'height': 1024})
    return Image.open(io.BytesIO(png)).convert('RGBA')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1024, 'height': 1024})
        imgs = {k: await render(pg, svg(k)) for k in ('full', 'round', 'fg')}
        await b.close()
    res = os.path.join(ROOT, 'resources', 'android', 'res')
    dens = {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216), 'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}
    for d, (lg, fg) in dens.items():
        out = os.path.join(res, f'mipmap-{d}'); os.makedirs(out, exist_ok=True)
        imgs['full'].resize((lg, lg), Image.LANCZOS).save(os.path.join(out, 'ic_launcher.png'))
        imgs['round'].resize((lg, lg), Image.LANCZOS).save(os.path.join(out, 'ic_launcher_round.png'))
        imgs['fg'].resize((fg, fg), Image.LANCZOS).save(os.path.join(out, 'ic_launcher_foreground.png'))
    v26 = os.path.join(res, 'mipmap-anydpi-v26'); os.makedirs(v26, exist_ok=True)
    xml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n'
    for n in ('ic_launcher.xml', 'ic_launcher_round.xml'): open(os.path.join(v26, n), 'w').write(xml)
    vals = os.path.join(res, 'values'); os.makedirs(vals, exist_ok=True)
    open(os.path.join(vals, 'ic_launcher_background.xml'), 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1A190B</color>\n</resources>\n')
    imgs['full'].resize((512, 512), Image.LANCZOS).save(os.path.join(ROOT, 'resources', 'icon-512.png'))
    imgs['full'].resize((192, 192), Image.LANCZOS).save(os.path.join(ROOT, 'www', 'icon-192.png'))
    open(os.path.join(ROOT, 'resources', 'icon.svg'), 'w').write(svg('full'))
    print('icons written')
asyncio.run(main())
