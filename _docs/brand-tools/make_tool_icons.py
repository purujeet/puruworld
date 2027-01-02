"""Draws the tool icons in assets/tools/. Run from the repository root:
    python3 _docs/brand-tools/make_tool_icons.py assets/tools
"""
import os, sys
OUT = sys.argv[1]
def tile(gid, c1, c2, body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" role="img">
<defs><linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>
<rect width="96" height="96" rx="22" fill="url(#{gid})"/>
{body}
</svg>
'''
W = 'fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'
icons = {
 'json-formatter': ('#fbbf24', '#ea580c', f'''<g {W}>
<path d="M34 22C26 22 26 28 26 34V41C26 45 23 48 19 48C23 48 26 51 26 55V62C26 68 26 74 34 74"/>
<path d="M62 22C70 22 70 28 70 34V41C70 45 73 48 77 48C73 48 70 51 70 55V62C70 68 70 74 62 74"/>
<path d="M39 38H56M43 48H58M39 58H52"/></g>'''),
 'json-to-apex': ('#38bdf8', '#2563eb', f'''<g {W.replace('stroke-width="5"', 'stroke-width="4"')}>
<path d="M22 30C17 30 17 34 17 38V43C17 46 15 48 12 48C15 48 17 50 17 53V58C17 62 17 66 22 66"/>
<path d="M30 30C35 30 35 34 35 38V43C35 46 37 48 40 48C37 48 35 50 35 53V58C35 62 35 66 30 66"/>
<path d="M45 48H58M53 42L59 48L53 54"/>
<rect x="63" y="28" width="22" height="40" rx="4"/><path d="M63 39H85M68 48H80M68 57H76"/></g>'''),
 'python-visualizer': ('#a78bfa', '#6366f1', '''<g stroke="#fff" stroke-width="4" stroke-linecap="round">
<path d="M48 26L30 48M48 26L66 48M30 48L20 70M30 48L40 70M66 48L58 70M66 48L76 70"/></g>
<g fill="#fff"><circle cx="48" cy="26" r="7"/><circle cx="30" cy="48" r="6"/><circle cx="66" cy="48" r="6"/>
<circle cx="20" cy="70" r="5.5"/><circle cx="58" cy="70" r="5.5"/><circle cx="76" cy="70" r="5.5"/></g>
<circle cx="40" cy="70" r="6.5" fill="#fde047" stroke="#fff" stroke-width="2.5"/>'''),
 'sfdx-dictionary': ('#4ade80', '#15803d', '''<rect x="20" y="20" width="56" height="56" rx="7" fill="#fff"/>
<path d="M20 27a7 7 0 0 1 7-7h42a7 7 0 0 1 7 7v7H20z" fill="#166534"/>
<g stroke="#16a34a" stroke-width="2.5"><path d="M39 34V76M57 34V76M20 48H76M20 62H76"/></g>
<g fill="#bbf7d0"><rect x="24" y="38" width="11" height="6" rx="2"/><rect x="24" y="52" width="11" height="6" rx="2"/><rect x="24" y="66" width="11" height="6" rx="2"/></g>'''),
 'barter': ('#f472b6', '#be185d', f'''<g {W}>
<path d="M28 38H70M61 29L70 38L61 47"/><path d="M70 60H28M37 51L28 60L37 69"/></g>
<rect x="13" y="33" width="9" height="9" rx="2" fill="#fff"/><circle cx="81" cy="60" r="5" fill="#fff"/>'''),
 'image-to-pdf': ('#f87171', '#b91c1c', '''<path d="M42 16H65L80 31V80H42Z" fill="#fff"/><path d="M65 16V31H80" fill="#fecaca"/>
<text x="63" y="70" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="13" fill="#b91c1c">PDF</text>
<rect x="12" y="30" width="33" height="27" rx="5" fill="#fff" stroke="#b91c1c" stroke-width="3"/>
<path d="M16 53L25 42L31 48L36 44L42 53Z" fill="#ef4444"/><circle cx="36" cy="37" r="3.2" fill="#f59e0b"/>'''),
 'text-converter': ('#2dd4bf', '#0f766e', '''<g fill="#fff"><rect x="12" y="24" width="28" height="48" rx="5"/><rect x="56" y="24" width="28" height="48" rx="5"/></g>
<g stroke="#0f766e" stroke-width="3" stroke-linecap="round" fill="none"><path d="M21 38L17 43L21 48M31 38L35 43L31 48M18 58H34M18 64H29"/>
<path d="M65 38C62 38 62 40 62 42V44C62 45 61 46 60 46C61 46 62 47 62 48V50C62 52 62 54 65 54M75 38C78 38 78 40 78 42V44C78 45 79 46 80 46C79 46 78 47 78 48V50C78 52 78 54 75 54M62 62H78"/></g>
<g stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M43 42H53M49 38L53 42L49 46M53 54H43M47 50L43 54L47 58"/></g>'''),
}
for name, (c1, c2, body) in icons.items():
    open(os.path.join(OUT, name + '.svg'), 'w').write(tile('g-' + name, c1, c2, body))
print(len(icons), 'icons')
