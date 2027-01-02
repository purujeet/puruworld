# AdSense checklist for puruworld.com

Everything on puruworld.com should always be AdSense friendly. Check every change against
this list before it goes live, whether it's a new game, a new page, a tool, a post or a fix.
Every pull request should say in its description that it was checked against this list.

This file lives in `_docs/`, which GitHub Pages doesn't publish.

## Content

- [ ] **Original text on every page.** Every page people can reach has text written for
      puruworld that says what the page is and why it's useful. No page is only a video,
      a game frame, an image or a list of links.
- [ ] **No bulk or auto-generated posts.** Don't publish posts made in bulk, near copies of
      another post, or several posts with the same title. A post goes live only after it's
      reviewed and listed in `indexed-posts.txt`.
- [ ] **No thin pages in search.** A page that can't have real text of its own gets
      `<meta name="robots" content="noindex, follow">` and stays out of `sitemap.xml`, or
      it's left off the site.
- [ ] **Videos come with text.** The site has no Videos page now. Any video shown on the site
      sits on a page with text of its own around it. Don't make up details about a video.
- [ ] **Nothing misleading.** No claims the site can't back up (for example years of
      experience, awards or "expert reviewed"), no made-up view counts, ratings or visitor
      numbers, and no changing dates to make old posts look new.
- [ ] **Nothing AdSense doesn't allow.** No piracy or cracked-software downloads, no fake
      likes or followers, no adult, violent, hateful or dangerous content, and nothing that
      copies someone else's work. `HIDDEN_VIDEO_KEYWORDS` in `generator.py` keeps such
      videos off the site.

## Games

- [ ] **Each game has its own page** with what the game is, how to play, the controls and
      where it plays best. Run `python3 games/build_pages.py` after adding or changing a game.
- [ ] **Kid friendly and original.** Every game suits children and isn't a copy of another
      game. Names of people, places and businesses are invented.
- [ ] **Only assets cleared for commercial use.** Pictures, sounds, music and fonts are our
      own or clearly licensed for commercial use. Credits go in `games/THIRD-PARTY.md`.
- [ ] **Shows it's built by puruworld.com** (the badge and the title-screen line).

## Site basics

- [ ] **About, Contact, Privacy Policy, Terms and Disclaimer** pages stay linked from every
      page's footer. The Privacy Policy keeps its part about Google ads and cookies.
- [ ] **ads.txt** stays at the site root with the right publisher ID.
- [ ] **Google Analytics** (`G-1XCVYK5GQF`) is on every page: it comes from `templates/head.html`, and
      game pages copy it from `games/index.html`. The Privacy Policy keeps its Google Analytics part.
- [ ] **robots.txt and sitemap.xml** are up to date. The sitemap lists only pages that have
      real content, and never the admin dashboard.
- [ ] **Working links.** No link on a live page points to a page that's gone. Old addresses
      show the friendly 404 page.
- [ ] **Clean navigation.** Home, Tools and Games are in the header on every page. The site
      focuses on games and tools; videos belong on the Puru World YouTube channel.

## Ads

- [ ] **No empty or fake ad boxes.** Don't add ad units with made-up slot IDs or
      "Advertisement" boxes before AdSense approves the site. The AdSense script in the
      page head is enough for Auto ads.
- [ ] **Ads never look like content or buttons,** and there are never more ads than content
      on a page.
- [ ] **Never ask anyone to click ads** or reload pages for ads.

## Before asking AdSense for a review

- [ ] Everything above is true for the live site.
- [ ] Google has had two to three weeks to crawl the site since the last big change.
- [ ] Then tick "I confirm I have fixed the issues" and press Request review in AdSense.
