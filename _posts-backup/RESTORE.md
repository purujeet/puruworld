# Backup of the posts taken off puruworld.com

On 2 January 2027, 1,570 posts were taken off the live site to help with Google AdSense approval
("low value content"). Later that day the last 8 posts (your own 2018 and 2020 tutorials) came off
too, so the site focuses on games and tools. Nothing was thrown away. This folder keeps every one of them, exactly as
it was published before any AdSense changes.

GitHub Pages doesn't publish folders whose names start with `_`, so nothing in here is on the live site.

## What's in this folder

- `2018/` to `2026/`: all 1,578 removed post pages, in the same folders and with the same file
  names they had on the site.
- `removed-posts.txt`: one line per removed post, with its date, address and title. Posts that
  had the same title as another post are marked, and so are the 8 tutorials.
- `posts-metadata-full.js`: the full post list from before the change (1,578 posts), which the
  homepage, search and assistant used.

## Bring a post back (recommended way)

This way the post is rebuilt with the site's current look, header and footer.

1. Open `indexed-posts.txt` in the repository root. The 8 tutorials are already there with a
   `#` in front: remove the `#` to bring one back.
2. For any other post, add its address on a new line, for example `/2024/05/5g-impact.html`. A line ending in
   `/` brings back a whole folder, for example `/2025/03/`.
3. Run `python3 deploy.py` on your computer as usual. The post is rebuilt from your Blogger export
   (the `Blogs/` folder), listed on the homepage and in search, and added to the sitemap.

It's best to rewrite a post in your own words before bringing it back, because AdSense judges
the whole site.

## Bring a post back without a rebuild

Copy its file from this folder back to the same place in the repository root, for example:

```
cp _posts-backup/2024/05/5g-impact.html 2024/05/5g-impact.html
```

That puts the old page back at its old address, as it looked before January 2027. It won't show
up in the post lists or the sitemap until its address is also added to `indexed-posts.txt`.

## Bring everything back

Set `HIDE_BULK_POSTS = False` in `generator.py` and run `python3 deploy.py`. Every post in the
Blogger export is published and listed again.

The git history also has every file: the commit before this change is a full copy of the site.

## The Videos page

The Videos page (`p/videos.html`) was taken off the site in January 2027, so the site focuses
on games and tools. Your videos are still on the Puru World YouTube channel, which the About
and Contact pages link to. The last version of the page is in `videos-page/videos.html`.

To bring the page back:

1. In `generator.py`, set `PUBLISH_VIDEOS_PAGE = True`.
2. In `templates/header.html`, add this line back after the Home link:
   `<a href="{{REL_PATH}}p/videos.html" class="nav-link">Videos</a>`
3. Run `python3 deploy.py`.

Twelve videos were also marked to stay off the page if it comes back (piracy downloads, fake
likes and similar). They're listed in `hidden-videos.txt`, with full details in
`hidden-videos.json`. To show one again, remove the matching word from `HIDDEN_VIDEO_KEYWORDS`
in `generator.py`.

## The Spin the Bottle game

Spin the Bottle was taken off the Games page in January 2027 (a party game with a Champagne
bottle didn't fit a kid-friendly site). The whole game folder is in `games/spin-the-bottle/`
here, and its old Games page entry is in `games/spin-the-bottle/games-entry.json`. The old
Tools page version is `p/spin-bottle.html`.

To bring it back: move the folder back to `games/spin-the-bottle/`, add the entry from
`games-entry.json` back into `games/games.json`, remove `p/spin-bottle.html` from
`REMOVED_PAGES` in `generator.py`, and run `python3 games/build_pages.py`.

## The admin dashboard

The admin dashboard page (`dashboard/index.html`) was taken off in January 2027: its login was
checked in the page's own code, where anyone could read it, and its numbers were made up. The
last version is in `dashboard/index.html` here. To build it again, set
`PUBLISH_DASHBOARD = True` in `generator.py` and run `python3 deploy.py`. Pick a new password
first, because the old one is public in this repository's history.
