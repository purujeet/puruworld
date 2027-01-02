# puruworld site guide

Plain steps for looking after puruworld.com from a Mac. Before changing anything on the site, check it against
[the AdSense checklist](ADSENSE-CHECKLIST.md): everything on puruworld.com should always be AdSense friendly. This file lives in `_docs/`, which
GitHub Pages doesn't publish (folders starting with `_` stay off the live site), so only you
see it, here on GitHub.
For the name, logo, colors, fonts and page titles, follow [the brand guide](BRAND.md).

## 1. Get a copy of the site on your Mac

You only need to do this once. Pick one way.

**With Terminal (git):**

1. Open Terminal.
2. Run these two lines. The first goes to your Desktop, the second makes a `puruworld` folder there with the whole site:

```
cd ~/Desktop
git clone https://github.com/purujeet/puruworld.git
```

**With GitHub Desktop:** install GitHub Desktop, sign in, choose **File > Clone Repository**,
pick `purujeet/puruworld` and save it to your Desktop.

**Just to look at the files:** on the repo page, choose **Code > Download ZIP**. A ZIP can't be
used to publish changes, so use one of the two ways above if you plan to run `deploy.py`.

## 2. Always get the latest version first

Other changes (new games, fixes) land on GitHub all the time. Before you run anything, update
your copy:

```
cd ~/Desktop/puruworld
git pull
```

In GitHub Desktop, press **Fetch origin**, then **Pull origin**.

This matters most before `deploy.py`: an old copy of `generator.py` would put the 1,570
removed posts back on the live site.

## 3. Rebuild the site with deploy.py

`deploy.py` rebuilds every page from your Blogger export, then commits and pushes the result
straight to the live site.

1. Put your Blogger export in the site folder. From the Google Takeout download, copy the
   `Blogs` folder (the one that holds `feed.atom`) into `~/Desktop/puruworld/`, so you have
   `~/Desktop/puruworld/Blogs/<your blog>/feed.atom`. Git ignores this folder, so it never goes
   to GitHub.
2. Pull the latest version (step 2).
3. Run:

```
cd ~/Desktop/puruworld
python3 deploy.py
```

What it does now:

- It publishes only the posts listed in `indexed-posts.txt`. Every other post stays off the site.
- It builds the homepage, the Tools page, the legal pages, the sitemap and the 404 page.
- It doesn't touch the `games/` folder.

## 4. Bring back a removed post

All 1,570 removed posts are saved in `_posts-backup/`. The full steps are in
[`_posts-backup/RESTORE.md`](../_posts-backup/RESTORE.md). In short:

1. Find the post's address in `_posts-backup/removed-posts.txt`.
2. Ideally, rewrite the post in your own words in Blogger first.
3. Add the address to `indexed-posts.txt` on a new line, for example `/2024/05/5g-impact.html`.
4. Run `deploy.py` (step 3).

## 5. Add a new game

See [`games/README.md`](../games/README.md). After adding a game to `games/games.json`, run
`python3 games/build_pages.py` so it gets its own page and shows in the games list.

## 6. Site stats (Google Analytics)

Real visitor numbers are in Google Analytics at analytics.google.com, under the puruworld.com
property (measurement ID `G-1XCVYK5GQF`). The tag is in `templates/head.html`, so every page
that `deploy.py` builds has it, and `games/build_pages.py` copies it from `games/index.html` to
every game page. The tool pages (Image to PDF, Text Converter, Python Visualizer, SFDX Data
Dictionary, Barter) have their own copy in their `index.html`. If a new page doesn't use the
site's head, paste the same tag into its `<head>`.

## 7. Ask Google AdSense for a new review

The AdSense fixes went live on 2 January 2027.

1. Wait about two to three weeks, so Google has time to crawl the site again and see that the
   old posts are gone.
2. Sharing the games and tools in the meantime helps, because AdSense also looks at whether
   people visit.
3. In AdSense, open the site, tick **I confirm I have fixed the issues**, and press
   **Request review**.

If AdSense says no again, the message usually names the problem. Keep the site as it is and
check this guide and the message before changing anything.
