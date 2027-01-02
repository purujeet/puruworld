# puruworld games

The page at https://puruworld.com/games/ lists every game in `games.json` and plays each one inside the site at `play.html?id=<game id>`.

Every game follows [the brand guide](../_docs/BRAND.md): the name puruworld in lowercase, the title `<Game> | puruworld` in `game.html` (`<Game> trailer | puruworld` in `trailer.html`), and the three brand icon lines in the head.

## Add a new game

1. Make a folder for it here, for example `games/my-game/`, with the game as `game.html` (one self-contained HTML file works best). A trailer is optional, as `trailer.html`.
   Every game must show that it was built by puruworld.com. Add this line just before `</body>` in `game.html` (and `trailer.html` if there is one):

   ```html
   <script src="../puruworld-badge.js" defer></script>
   ```

   It adds a small "Built by puruworld.com" badge in the bottom-left corner that links to https://puruworld.com/. Also put a "Built by puruworld.com" line on the game's title screen and end screens, like Last Parcel does.
2. Add an entry to `games.json`:

```json
{
  "id": "my-game",
  "title": "My Game",
  "description": "One or two sentences about the game.",
  "tag": "Arcade Game",
  "icon": "sports_esports",
  "status": "live",
  "added": "2026-12-27",
  "game": "my-game/game.html",
  "trailer": "my-game/trailer.html",
  "image": "my-game/cover.jpg",
  "controls": "Arrow keys to move.",
  "bestOn": "both"
}
```

`image` is the picture on the game's tile: a 16:9 screenshot of the game, about 800×450, saved as `cover.jpg` in the game's folder. If it's missing, the tile shows the `icon` instead. `icon` is any [Material Icons](https://fonts.google.com/icons) name. `bestOn` says where the game plays best and shows a small icon beside its Play now button, with hover text: `"mobile"` (for example tilt controls), `"computer"` (mouse and keyboard heavy) or `"both"`. Every game should have one. Use `"status": "coming-soon"` to show a card without a Play button. If the game has its own full screen button and F key, set `"ownFullscreen": true` so the play page leaves those to the game. Newest live games show first.

3. Run `python3 games/build_pages.py` from the repository root. It gives every live game its own page at `games/<id>/` (what the game is about, how to play, where it plays best, and Play and Trailer buttons), and writes a plain list of the games into `games/index.html` so search engines and visitors without JavaScript can read it. Commit those files with the game.

Nothing outside the `games/` folder needs to change, and `generator.py` doesn't touch this folder. It only reads `games.json` to show the newest games on the homepage and to list each game's page in `sitemap.xml`.
