# puruworld.com

- Everything on puruworld.com must always be AdSense friendly. Check every change against
  `_docs/ADSENSE-CHECKLIST.md` before opening a pull request, and say in the pull request
  description that it was checked.
- How the site is built, rebuilt and restored: `_docs/SITE-GUIDE.md`.
- Games: follow `games/README.md`, and run `python3 games/build_pages.py` after adding or
  changing a game.
- Only posts listed in `indexed-posts.txt` are published. Removed posts are kept in
  `_posts-backup/` (see `_posts-backup/RESTORE.md`).
- `generator.py` writes `main.js` and `style.css` from its own copies (`SHARED_JS`,
  `SHARED_CSS`). Change both the generator and the built file together.
