# Generates temporary brand-styled illustrations (replace later from the control panel)
import re, random, math, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = dict(re.findall(r"'(\w+)'=>'(<[^']*)'", open(ROOT + '/includes/ui.php').read()))
OUT = ROOT + '/assets/img/stock'
os.makedirs(OUT, exist_ok=True)

THEMES = [  # name, icon, bg1, bg2, seed
    ('hero-1', 'transform', '#0A2A66', '#1159B3', 1),
    ('hero-2', 'spark', '#071D4A', '#1F8FE8', 2),
    ('about', 'users', '#0A2A66', '#1F8FE8', 3),
    ('value', 'handshake', '#0B2F72', '#1159B3', 4),
    ('datacenter', 'server', '#06173D', '#1159B3', 5),
    ('cloud', 'cloud', '#0A2A66', '#1F8FE8', 6),
    ('security', 'shield', '#061638', '#0F4C9C', 7),
    ('ai', 'spark', '#0A2A66', '#2A7BD8', 8),
    ('city', 'city', '#081F52', '#1F8FE8', 9),
    ('training', 'graduation', '#0A2A66', '#1563C4', 10),
    ('facility', 'building', '#071B47', '#1159B3', 11),
    ('data', 'database', '#0A2A66', '#1A7FD6', 12),
    ('platform', 'grid', '#08214F', '#1F8FE8', 13),
    ('news-1', 'globe', '#0A2A66', '#1159B3', 14),
    ('news-2', 'award', '#071D4A', '#1F8FE8', 15),
    ('news-3', 'handshake', '#0A2A66', '#2A7BD8', 16),
    ('solar', 'sun', '#0A2A66', '#1F8FE8', 17),
    ('strategy', 'target', '#06173D', '#1563C4', 18),
]
W, H = 1200, 800


def svg(name, icon, c1, c2, seed):
    r = random.Random(seed)
    p = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
         f'<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>',
         '<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#4FB0FF" stop-opacity="0.55"/><stop offset="1" stop-color="#4FB0FF" stop-opacity="0"/></radialGradient>',
         '<linearGradient id="or" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA640"/><stop offset="0.5" stop-color="#F5761F"/><stop offset="1" stop-color="#DB560C"/></linearGradient></defs>',
         f'<rect width="{W}" height="{H}" fill="url(#bg)"/>']
    # perspective floor grid
    hz = 520
    for i in range(-14, 15):
        x2 = W / 2 + i * 140
        p.append(f'<line x1="{W/2 + i*14:.0f}" y1="{hz}" x2="{x2:.0f}" y2="{H}" stroke="#6FBBFF" stroke-opacity="0.16" stroke-width="1.2"/>')
    y, step = hz, 8
    while y < H:
        p.append(f'<line x1="0" y1="{y:.0f}" x2="{W}" y2="{y:.0f}" stroke="#6FBBFF" stroke-opacity="0.14" stroke-width="1"/>')
        step *= 1.35; y += step
    # network of nodes
    pts = [(r.uniform(40, W - 40), r.uniform(40, hz - 20)) for _ in range(26)]
    for i, a in enumerate(pts):
        for b in pts[i + 1:]:
            d = math.dist(a, b)
            if d < 210:
                p.append(f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}" stroke="#B5DAFF" stroke-opacity="{0.35 - d/900:.2f}" stroke-width="1.2"/>')
    for x, yy in pts:
        rr = r.choice([2.5, 3, 4, 5])
        p.append(f'<circle cx="{x:.0f}" cy="{yy:.0f}" r="{rr}" fill="#B5DAFF" fill-opacity="0.8"/>')
    # data bars on the floor
    for k in range(9):
        bx = 120 + k * 120 + r.uniform(-20, 20)
        bh = r.uniform(30, 150)
        p.append(f'<rect x="{bx:.0f}" y="{620 - bh:.0f}" width="18" height="{bh:.0f}" rx="3" fill="#4FB0FF" fill-opacity="0.22"/>')
    # glow + orbit + icon
    cx, cy = W / 2, 360
    p.append(f'<circle cx="{cx}" cy="{cy}" r="300" fill="url(#glow)"/>')
    p.append(f'<g transform="rotate(-18 {cx} {cy})"><ellipse cx="{cx}" cy="{cy}" rx="330" ry="120" fill="none" stroke="url(#or)" stroke-width="10" stroke-dasharray="1500 260" stroke-linecap="round"/></g>')
    ang = math.radians(-35)
    ox, oy = cx + 330 * math.cos(ang), cy + 120 * math.sin(ang)
    rx_, ry_ = ox - cx, oy - cy
    t = math.radians(-18)
    fx, fy = cx + rx_ * math.cos(t) - ry_ * math.sin(t), cy + rx_ * math.sin(t) + ry_ * math.cos(t)
    p.append(f'<circle cx="{fx:.0f}" cy="{fy:.0f}" r="18" fill="#FFA640"/>')
    p.append(f'<circle cx="{cx}" cy="{cy}" r="120" fill="#0A2A66" fill-opacity="0.55" stroke="#B5DAFF" stroke-opacity="0.5" stroke-width="2"/>')
    path = ICONS.get(icon, ICONS['check'])
    p.append(f'<g transform="translate({cx - 72} {cy - 72}) scale(6)" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">{path}</g>')
    p.append('</svg>')
    open(f'{OUT}/{name}.svg', 'w').write(''.join(p))


for t in THEMES:
    svg(*t)
print(len(THEMES), 'images')
