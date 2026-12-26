# puruworld games

The page at https://puruworld.com/games/ lists every game in `games.json` and plays each one inside the site at `play.html?id=<game id>`.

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
  "trailer": "",
  "controls": "Arrow keys to move."
}
```

`icon` is any [Material Icons](https://fonts.google.com/icons) name. Use `"status": "coming-soon"` to show a card without a Play button. If the game has its own full screen button and F key, set `"ownFullscreen": true` so the play page leaves those to the game. Newest live games show first.

Nothing outside the `games/` folder needs to change, and `generator.py` doesn't touch this folder.
