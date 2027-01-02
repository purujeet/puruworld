#!/usr/bin/env python3
"""Builds a page for every live game in games.json, at games/<id>/index.html,
and puts a plain list of the games into games/index.html so search engines and
visitors without JavaScript can read it.

Run it from the repository root after adding or changing a game:

    python3 games/build_pages.py

Each game page reuses the header, footer and styles of games/index.html, so it
keeps the site's look. It shows the game's picture, what the game is about, how
to play, where it plays best, and buttons to play it or watch its trailer.

The longer written guide on each page (story, controls, how to play, power-ups,
tips and questions) comes from games/guides.json. Every new game needs an entry
there, written for puruworld and checked against the game's code; the builder
warns when a live game has none.
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(HERE, 'index.html')
GAMES_JSON = os.path.join(HERE, 'games.json')
GUIDES_JSON = os.path.join(HERE, 'guides.json')
LIST_START = '<!-- static-games:start -->'
LIST_END = '<!-- static-games:end -->'

BEST_ON = {
    'mobile': ('smartphone', 'Plays best on a phone or tablet, with touch or tilt controls.'),
    'computer': ('computer', 'Plays best on a computer, with a keyboard or mouse.'),
    'both': ('devices', 'Plays well on a phone, a tablet or a computer.'),
}


def esc(text):
    return html.escape(str(text or ''), quote=True)


def first_sentences(text, limit=155):
    text = ' '.join(str(text or '').split())
    if len(text) <= limit:
        return text
    cut = text[:limit]
    dot = cut.rfind('. ')
    if dot > 60:
        return cut[:dot + 1]
    return cut.rsplit(' ', 1)[0] + '...'


def split_shell(index_html):
    """Returns the part of games/index.html before <main> and after </main>,
    without the old static list."""
    start = index_html.index('<main')
    end = index_html.index('</main>') + len('</main>')
    return index_html[:start], index_html[end:]


def game_page(g, prefix, suffix, others, guide=None):
    gid = g['id']
    title = g.get('title') or gid
    desc = g.get('description') or ''
    meta_desc = first_sentences(desc)
    tag = g.get('tag') or 'Game'
    best = BEST_ON.get(g.get('bestOn') or '')

    head = prefix
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(title)} - free {esc(tag.lower())} to play online | puruworld</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(meta_desc)}">', head, count=1)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="https://puruworld.com/games/{esc(gid)}/">', head, count=1)
    # Share card: the game's own title, summary, address and picture (see _docs/BRAND.md).
    page_title = f'{esc(title)} - free {esc(tag.lower())} to play online | puruworld'
    head = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{page_title}">', head, count=1)
    head = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{esc(meta_desc)}">', head, count=1)
    head = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="https://puruworld.com/games/{esc(gid)}/">', head, count=1)
    if g.get('image'):
        head = re.sub(r'<meta property="og:image" content="[^"]*">\n\s*<meta property="og:image:width" content="1200">\n\s*<meta property="og:image:height" content="630">',
                      f'<meta property="og:image" content="https://puruworld.com/games/{esc(g["image"])}">', head, count=1)
    head = re.sub(r'<script src="games\.js\?v=[^"]*" defer></script>', '', head)
    head = head.replace('"../', '"../../')
    head = head.replace('href="games.css', 'href="../games.css')
    schema = {
        '@context': 'https://schema.org',
        '@type': 'VideoGame',
        'name': title,
        'description': desc,
        'genre': tag,
        'url': f'https://puruworld.com/games/{gid}/',
        'playMode': 'SinglePlayer',
        'applicationCategory': 'Game',
        'operatingSystem': 'Any (web browser)',
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'INR'},
        'publisher': {'@type': 'Organization', 'name': 'puruworld.com', 'url': 'https://puruworld.com/'},
    }
    if g.get('image'):
        schema['image'] = f"https://puruworld.com/games/{g['image']}"
    schema_tag = '<script type="application/ld+json">' + json.dumps(schema, ensure_ascii=False).replace('</', '<\\/') + '</script>\n'
    head = head.replace('</head>', schema_tag + '</head>', 1)
    foot = suffix.replace('"../', '"../../')

    play = f'../play.html?id={esc(gid)}'
    cover = ''
    if g.get('image'):
        cover = (f'<a href="{play}" class="games-cover" style="display:block;border-radius:14px;overflow:hidden;margin:0 0 24px;">'
                 f'<img src="../{esc(g["image"])}" alt="{esc(title)} game picture" width="800" height="450" style="width:100%;height:auto;display:block;aspect-ratio:16/9;object-fit:cover;"></a>')
    trailer_btn = ''
    if g.get('trailer'):
        trailer_btn = (f'<a href="{play}&amp;view=trailer" class="games-btn"><span class="material-icons" style="font-size: 1rem; margin: 0;">movie</span> Watch the trailer</a>')
    best_html = ''
    if best:
        best_html = (f'<h2>Where it plays best</h2>\n      <p><span class="material-icons" aria-hidden="true" style="vertical-align:middle;font-size:1.2rem;margin:0 6px 0 0;">{best[0]}</span>{esc(best[1])}</p>')
    controls_html = ''
    if g.get('controls') and not guide:
        controls_html = f'<h2>How to play</h2>\n      <p>{esc(g["controls"])}</p>'
    added = ''
    if g.get('added'):
        added = f'<p style="color: var(--text-muted); font-size: 0.85rem;">Added to puruworld on {esc(g["added"])}. Built by puruworld.com.</p>'
    more = ''.join(
        f'<li><a href="../{esc(o["id"])}/" style="color: var(--accent-color); text-decoration: none; font-weight: 600;">{esc(o.get("title"))}</a>: {esc(first_sentences(o.get("description"), 110))}</li>'
        for o in others)

    main = f'''<main class="container page-layout" style="padding-top: 30px; padding-bottom: 60px; max-width: 900px;">
    <div class="back-btn-wrapper"><a href="../" class="back-btn"><span class="material-icons" style="font-size: 1rem; margin: 0;">arrow_back</span> All games</a></div>
    <article class="page-content">
      <p style="margin: 0 0 6px; color: var(--accent-color); font-weight: 600;">{esc(tag)}</p>
      <h1 class="page-title" style="margin-top: 0;">{esc(title)}</h1>
      {cover}
      <div style="display: flex; gap: 12px; flex-wrap: wrap; margin: 0 0 28px;">
        <a href="{play}" class="games-btn games-btn-primary"><span class="material-icons" style="font-size: 1rem; margin: 0;">play_arrow</span> Play {esc(title)} now</a>
        {trailer_btn}
      </div>
      <h2>About the game</h2>
      <p>{esc(desc)}</p>
      {guide_html(g, guide)}
      {controls_html}
      {best_html}
      <h2>Free, with no download</h2>
      <p>{esc(title)} runs right in your web browser, so there is nothing to install. It is made for puruworld and is free to play.</p>
      {added}
      <h2>More games to try</h2>
      <ul>{more}</ul>
    </article>
  </main>'''
    return head + main + foot


def guide_html(g, guide):
    """The written guide from guides.json: the story, controls for phone and computer,
    how to play step by step, power-ups or items, tips and a short FAQ."""
    if not guide:
        return ''
    title = esc(g.get('title') or g['id'])
    ul = lambda items: '<ul>' + ''.join(f'<li>{esc(i)}</li>' for i in items) + '</ul>'
    out = []
    if guide.get('story'):
        out.append(f'<h2>The story</h2>\n      <p>{esc(guide["story"])}</p>')
    if guide.get('phone') or guide.get('computer'):
        out.append('<h2>Controls</h2>')
        if guide.get('phone'):
            out.append(f'<h3>On a phone or tablet</h3>\n      {ul(guide["phone"])}')
        if guide.get('computer'):
            out.append(f'<h3>On a computer</h3>\n      {ul(guide["computer"])}')
    if guide.get('steps'):
        out.append(f'<h2>How to play {title}</h2>\n      <ol>' + ''.join(f'<li>{esc(i)}</li>' for i in guide['steps']) + '</ol>')
    if guide.get('items'):
        out.append(f'<h2>{esc(guide.get("itemsTitle") or "Power-ups")}</h2>\n      <ul>'
                   + ''.join(f'<li><strong>{esc(i["name"])}:</strong> {esc(i["text"])}</li>' for i in guide['items']) + '</ul>')
    if guide.get('tips'):
        out.append(f'<h2>Tips to score higher</h2>\n      {ul(guide["tips"])}')
    if guide.get('faq'):
        out.append('<h2>Questions and answers</h2>\n      ' + ''.join(f'<h3>{esc(f["q"])}</h3>\n      <p>{esc(f["a"])}</p>' for f in guide['faq']))
    return '\n      '.join(out)


def static_list(games):
    items = []
    for g in games:
        items.append(
            f'<li style="margin: 0 0 10px;"><a href="{esc(g["id"])}/" style="color: var(--accent-color); font-weight: 600; text-decoration: none;">{esc(g.get("title"))}</a>'
            f' ({esc(g.get("tag") or "Game")}): {esc(first_sentences(g.get("description"), 160))}</li>')
    return (LIST_START + '\n      <ul class="games-static-list" style="max-width: 820px; margin: 0 auto; line-height: 1.5;">\n        '
            + '\n        '.join(items) + '\n      </ul>\n      ' + LIST_END)


def main():
    games = json.load(open(GAMES_JSON, encoding='utf-8'))
    guides = json.load(open(GUIDES_JSON, encoding='utf-8')) if os.path.exists(GUIDES_JSON) else {}
    live = [g for g in games if g.get('status') == 'live' and g.get('id')]
    live.sort(key=lambda g: str(g.get('added') or ''), reverse=True)
    index_html = open(INDEX, encoding='utf-8').read()
    prefix, suffix = split_shell(index_html)

    for i, g in enumerate(live):
        others = [o for o in live if o['id'] != g['id']]
        # Three other games, picked by position so every game gets linked from somewhere.
        others = [others[(i + k) % len(others)] for k in range(min(3, len(others)))] if others else []
        folder = os.path.join(HERE, g['id'])
        if not os.path.isdir(folder):
            print(f'skipped {g["id"]}: no folder games/{g["id"]}/', file=sys.stderr)
            continue
        with open(os.path.join(folder, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(game_page(g, prefix, suffix, others, guides.get(g['id'])))
        if g['id'] not in guides:
            print(f'warning: {g["id"]} has no written guide in games/guides.json. Add one so its page has real text (see _docs/ADSENSE-CHECKLIST.md).', file=sys.stderr)

    # Plain list inside the grid. games.js replaces it with the full cards when it runs.
    block = static_list(live)
    if LIST_START in index_html:
        index_html = re.sub(re.escape(LIST_START) + r'.*?' + re.escape(LIST_END), lambda m: block, index_html, count=1, flags=re.S)
    else:
        index_html = re.sub(r'<noscript>.*?</noscript>', lambda m: block, index_html, count=1, flags=re.S)
    open(INDEX, 'w', encoding='utf-8').write(index_html)
    print(f'built {len(live)} game pages and the games list')


if __name__ == '__main__':
    main()
