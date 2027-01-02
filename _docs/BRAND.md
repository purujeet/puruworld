# puruworld brand guide

Use this for every page, game and tool on puruworld.com, and for anything shared outside
the site (YouTube, social posts). Everything must also stay AdSense friendly: see
[the AdSense checklist](ADSENSE-CHECKLIST.md).

## The name

- Always write **puruworld**: one word, all lowercase, even at the start of a sentence.
  For the web address, write **puruworld.com**.
- Never write "Puru World", "PuruWorld", "puru world official" or "puru world games".
- The YouTube channel lives at https://www.youtube.com/@PuruWorld. Call it "the puruworld
  YouTube channel". Only the address keeps its capital letters.
- The person behind the site is **Puru**.
- Short line about the site: **Free browser games and handy web tools**.

## The logo

The logo is the word **puruworld** in the header, in Outfit 800 with the purple gradient.
It is text, not a picture, so it stays sharp everywhere. Don't redraw it, stretch it, add
shadows or change its colors.

The small logo is a purple rounded square with a white **P**. It is the favicon, the app
icon and the game badge.

| File | Use |
| --- | --- |
| `assets/brand/favicon.ico`, `icon-32.png`, `icon-16.png` | Browser tab icon |
| `assets/brand/apple-touch-icon.png` | iPhone and iPad home screen |
| `assets/brand/icon-192.png`, `icon-512.png` | Android home screen (`site.webmanifest`) |
| `assets/brand/wordmark.png` | The word logo as a picture, for places where text can't be used (a video, a slide) |
| `assets/brand/share.png` | The 1200 x 630 picture shown when a page is shared on WhatsApp, X, LinkedIn and so on |

To redraw these files, run `python3 _docs/brand-tools/make_brand.py assets/brand`
(instructions at the top of that file).

## Tool icons

Every tool has its own icon in `assets/tools/` (for example `json-formatter.svg`): a rounded
square like the P icon, with its own color pair and a simple white picture of what the tool
does. They show on the Tools page and the home page. A new tool gets a new icon in the same
style: add it to `_docs/brand-tools/make_tool_icons.py`, run it, and add `image:` to the
tool's entry in `allApps` (in both `generator.py` and `main.js`). Never use another
company's logo, such as Salesforce's cloud or Python's snakes.

## Colors

| Name | Hex | Use |
| --- | --- | --- |
| Violet | `#8b5cf6` | Start of the gradient, accent in dark mode |
| Indigo | `#6366f1` | End of the gradient, accent in light mode, browser theme color |
| Light violet | `#a78bfa` | Gradient start in dark mode, small text on dark backgrounds |
| Night | `#0b0f19` | Dark backgrounds (share picture, app splash screen) |

The gradient is `linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)`. In the site's CSS it
is `var(--accent-gradient)`, and the accent is `var(--accent-color)`. Use the variables, not
the hex codes, inside site pages so light and dark mode both work.

## Fonts

- **Outfit** for the logo and headings.
- **Inter** for body text.

Both are free for commercial use (SIL Open Font License) and load from Google Fonts in
`templates/head.html`.

## Page titles

- Every page title ends with ` | puruworld`, for example `Tools | puruworld`.
- The home page is `puruworld | Free browser games and web tools by Puru`.
- Game pages are `<Game> - free <kind of game> to play online | puruworld`
  (`games/build_pages.py` writes these). A game's own `game.html` is `<Game> | puruworld`,
  and its trailer is `<Game> trailer | puruworld`.

## Every page's head

Pages made by `generator.py` get this from `templates/head.html`, and game pages get it
from `games/index.html` through `games/build_pages.py`. A page written by hand (a new tool,
a new game's `game.html`) must copy it too:

```html
<link rel="icon" href="/assets/brand/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/icon-32.png">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
```

A page that people can land on (not `game.html`, `trailer.html` or `play.html`) also gets
the share card: `site.webmanifest`, `theme-color`, and the `og:` and `twitter:card` tags
with its own title and description. Copy them from `templates/head.html`. A game page uses
its cover picture as `og:image`; every other page uses `assets/brand/share.png`.

## Games

- Every game shows that it was built by puruworld.com: add `games/puruworld-badge.js`
  (see `games/README.md`) and put "Built by puruworld.com" on the title and end screens.
- Games are kid friendly and original, and use only pictures, sounds and fonts that are
  cleared for commercial use.
- Game names can be Hindi words in normal title case (Chamki Gola, Qila Kavach). The site
  name inside a game is still lowercase puruworld.

## Voice

Plain, friendly and honest. Say what a game or tool does and who it's for. No made-up
numbers (views, players, ratings), no claims we can't back up, nothing that breaks the
AdSense checklist.
