// puruworld games: renders the games list and the play page from games.json.
// To add a game: put it in its own folder under /games/ and add one entry to games.json.
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function loadGames() {
    return fetch('games.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('games.json ' + r.status);
      return r.json();
    });
  }

  // Which device a game plays best on, from "bestOn" in games.json: "mobile", "computer" or "both".
  var DEVICES = {
    mobile: { icon: 'smartphone', tip: 'This will be good on mobile' },
    computer: { icon: 'computer', tip: 'This will be good on computers' },
    both: { icon: 'devices', tip: 'This will be good on mobile and computers' }
  };
  // Games from pull requests opened before this field existed; their own entry wins once it has "bestOn".
  var BEST_ON_DEFAULTS = { 'chamki-gola': 'mobile', 'tic-tac-toe': 'both', 'spin-the-bottle': 'mobile', 'orbit-drop': 'both' };
  function deviceHtml(g) {
    var d = DEVICES[g.bestOn || BEST_ON_DEFAULTS[g.id]];
    if (!d) return '';
    return '<span class="games-device" tabindex="0" role="img" aria-label="' + esc(d.tip) + '" data-tip="' + esc(d.tip) + '">' +
      '<span class="material-icons" aria-hidden="true">' + d.icon + '</span></span>';
  }

  // "New" badge: live games added in the last NEW_DAYS days (from "added" in games.json), at most NEW_MAX of them.
  // It goes away by itself once a game is older, so nothing needs removing by hand.
  var NEW_DAYS = 3, NEW_MAX = 3;
  function markNew(games) {
    var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var picks = games.filter(function (g) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(g.added || '');
      if (g.status !== 'live' || !m) return false;
      var age = (today - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 864e5;
      return age >= 0 && age < NEW_DAYS;
    }).sort(function (a, b) { return String(b.added).localeCompare(String(a.added)); }).slice(0, NEW_MAX);
    picks.forEach(function (g) { g.isNew = true; });
  }
  function newBadge(g) {
    return g.isNew ? '<span class="games-new-badge">New</span>' : '';
  }

  function cardHtml(g) {
    var live = g.status === 'live';
    var playUrl = 'play.html?id=' + encodeURIComponent(g.id);
    var trailerUrl = playUrl + '&view=trailer';
    var aboutUrl = encodeURIComponent(g.id) + '/';
    var title = live
      ? '<a href="' + aboutUrl + '" style="color: var(--text-primary); text-decoration: none; font-family: \'Outfit\', sans-serif;">' + esc(g.title) + '</a>'
      : '<span style="color: var(--text-primary); font-family: \'Outfit\', sans-serif;">' + esc(g.title) + '</span>';
    var actions = live
      ? '<span class="games-play-wrap"><a href="' + playUrl + '" class="back-btn games-card-btn">Play now <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: currentColor;"><path d="M5 13h11.86l-5.43 5.43 1.42 1.42L21.14 12l-8.29-8.29-1.42 1.42 5.43 5.43H5v2z"/></svg></a>' + deviceHtml(g) + '</span>' +
        '<span class="games-card-links">' +
          '<a href="' + aboutUrl + '" class="games-card-link"><span class="material-icons" aria-hidden="true">menu_book</span>How to play</a>' +
          (g.trailer ? '<a href="' + trailerUrl + '" class="games-card-link"><span class="material-icons" aria-hidden="true">play_circle</span>Trailer</a>' : '') +
        '</span>'
      : '<span class="games-soon-pill">Coming soon</span>';
    return '' +
      '<article class="post-card' + (live ? '' : ' games-card-soon') + '" style="display: flex; flex-direction: column;">' +
        '<div class="card-image-wrapper">' +
          (g.image
            // A picture of the game, with its tag on top. If the picture can't load, the icon tile shows instead.
            ? '<a href="' + (live ? 'play.html?id=' + encodeURIComponent(g.id) : '#') + '" class="games-cover"' + (live ? '' : ' tabindex="-1" aria-hidden="true" onclick="return false"') + '>' +
                '<img src="' + esc(g.image) + '" alt="' + esc(g.title) + ' game picture" loading="lazy" width="800" height="450" onerror="this.parentNode.classList.add(\'games-cover-failed\')">' +
                '<span class="material-icons games-cover-icon" aria-hidden="true">' + esc(g.icon || 'sports_esports') + '</span>' +
                '<span class="card-tag games-cover-tag">' + esc(g.tag || 'Game') + '</span>' + newBadge(g) +
              '</a>'
            : '<div class="card-image-fallback" style="background: var(--accent-gradient); min-height: 160px; display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; border-radius: 12px 12px 0 0; position: relative;">' +
                '<span class="material-icons" style="font-size: 3rem; margin-bottom: 8px;">' + esc(g.icon || 'sports_esports') + '</span>' + newBadge(g) +
                '<span class="card-tag" style="background: rgba(255,255,255,0.25); color: white; border-color: transparent; font-family: \'Outfit\', sans-serif;">' + esc(g.tag || 'Game') + '</span>' +
              '</div>') +
        '</div>' +
        '<div class="card-content" style="display: flex; flex-direction: column; flex-grow: 1; padding: 20px;">' +
          '<h2 class="card-title" style="margin: 0 0 10px 0;">' + title + '</h2>' +
          '<p class="card-excerpt" style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 20px; flex-grow: 1;">' + esc(g.description) + '</p>' +
          '<div class="games-card-actions' + (live ? '' : ' is-soon') + '">' + actions + '</div>' +
        '</div>' +
      '</article>';
  }

  function renderList(grid) {
    loadGames().then(function (games) {
      // Live games first, newest first; coming-soon cards last.
      games.sort(function (a, b) {
        var al = a.status === 'live' ? 0 : 1, bl = b.status === 'live' ? 0 : 1;
        if (al !== bl) return al - bl;
        return String(b.added || '').localeCompare(String(a.added || ''));
      });
      markNew(games);
      grid.innerHTML = games.map(cardHtml).join('');
    }).catch(function () {
      grid.innerHTML = '<p style="text-align:center; color: var(--text-secondary);">The games list could not load. Please refresh the page.</p>';
    });
  }

  function renderPlay() {
    var params = new URLSearchParams(location.search);
    var id = params.get('id');
    var view = params.get('view') === 'trailer' ? 'trailer' : 'game';
    var titleEl = document.getElementById('games-play-title');
    var descEl = document.getElementById('games-play-desc');
    var ctrlEl = document.getElementById('games-controls');
    var frame = document.getElementById('games-frame');
    var wrap = document.getElementById('games-frame-wrap');
    var toggle = document.getElementById('games-view-toggle');
    var fsBtn = document.getElementById('games-fullscreen');

    function notFound() {
      titleEl.textContent = 'Game not found';
      descEl.innerHTML = 'This game isn\'t available. <a href="./" style="color: var(--accent-color);">See all games</a>.';
      wrap.hidden = true; fsBtn.hidden = true;
    }

    loadGames().then(function (games) {
      var g = games.filter(function (x) { return x.id === id; })[0];
      if (!g || g.status !== 'live' || !g.game) return notFound();
      if (view === 'trailer' && !g.trailer) view = 'game';
      document.title = g.title + (view === 'trailer' ? ' trailer' : '') + ' - puru world games';
      titleEl.textContent = g.title + (view === 'trailer' ? ' trailer' : '');
      descEl.textContent = g.description || '';
      ctrlEl.textContent = view === 'game' && g.controls ? 'Controls: ' + g.controls : '';
      frame.title = g.title;
      ownFs = !!g.ownFullscreen && view === 'game';
      if (ownFs) corner.hidden = true;
      frame.src = view === 'trailer' ? g.trailer : g.game;
      if (g.trailer) {
        toggle.hidden = false;
        toggle.innerHTML = view === 'trailer'
          ? '<span class="material-icons" style="font-size: 1rem; margin: 0;">sports_esports</span> Play the game'
          : '<span class="material-icons" style="font-size: 1rem; margin: 0;">movie</span> Watch trailer';
        toggle.onclick = function () {
          location.href = 'play.html?id=' + encodeURIComponent(g.id) + (view === 'trailer' ? '' : '&view=trailer');
        };
      }
      document.body.classList.add('games-playing');
      frame.addEventListener('load', function () {
        // On a phone the game sits below the page title, so bring it into view.
        if (window.innerWidth < 760) { try { wrap.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
        try { frame.focus(); } catch (e) {}
        // Every game shows "Built by puruworld.com". If a game file forgot the badge script, add it here.
        try {
          var d = frame.contentDocument;
          if (d && d.body && !d.querySelector('.pw-badge, a[href^="https://puruworld.com"]') && !d.querySelector('script[src*="puruworld-badge.js"]')) {
            var sc = d.createElement('script');
            sc.src = new URL('puruworld-badge.js', location.href).href;
            d.body.appendChild(sc);
          }
        } catch (e) {}
      });
    }).catch(notFound);

    // Full screen: the real Fullscreen API where the browser has it, otherwise
    // (for example on iPhone) the game fills the whole window until you exit.
    var corner = document.getElementById('games-fs-corner');
    // Games with their own full screen button and F key handle it themselves inside the frame.
    var ownFs = false;
    function nativeEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    // The game itself can also put its own frame in full screen (Siren Saathi's own button does).
    function isFull() { var n = nativeEl(); return n === wrap || n === frame || wrap.classList.contains('is-max'); }
    function paint() {
      var on = isFull();
      fsBtn.innerHTML = '<span class="material-icons" style="font-size: 1rem; margin: 0;">' + (on ? 'fullscreen_exit' : 'fullscreen') + '</span> ' + (on ? 'Exit full screen' : 'Full screen');
      corner.innerHTML = '<span class="material-icons" aria-hidden="true">' + (on ? 'fullscreen_exit' : 'fullscreen') + '</span>';
      corner.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
      corner.title = on ? 'Exit full screen (Esc)' : 'Full screen (F)';
      document.documentElement.classList.toggle('games-no-scroll', wrap.classList.contains('is-max'));
    }
    function enter() {
      var req = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
      if (req) {
        try {
          var r = req.call(wrap);
          if (r && r.catch) r.catch(function () { wrap.classList.add('is-max'); paint(); });
        } catch (e) { wrap.classList.add('is-max'); }
      } else {
        wrap.classList.add('is-max');
      }
      paint();
      setTimeout(function () { try { frame.focus(); } catch (e) {} }, 50);
    }
    function exit() {
      if (nativeEl()) {
        var ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) ex.call(document);
      }
      wrap.classList.remove('is-max');
      paint();
    }
    function toggleFs() { if (isFull()) exit(); else enter(); }
    fsBtn.addEventListener('click', toggleFs);
    corner.addEventListener('click', function (e) { e.stopPropagation(); toggleFs(); });
    document.addEventListener('fullscreenchange', paint);
    document.addEventListener('webkitfullscreenchange', paint);
    function onKey(e) {
      if (e.key === 'Escape' && wrap.classList.contains('is-max')) { exit(); }
      else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var t = e.target && e.target.tagName;
        if (t === 'INPUT' || t === 'TEXTAREA') return;
        toggleFs();
      }
    }
    document.addEventListener('keydown', onKey);
    // If the page has focus instead of the game, arrow keys would scroll the page.
    // Send game keys on to the game and give it focus, so arrows and WASD always drive.
    var GAME_CODES = /^(Arrow(Up|Down|Left|Right)|Key[WASDHCPM]|Space|Shift(Left|Right)|Enter)$/;
    function forward(e) {
      if (!GAME_CODES.test(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || t === 'BUTTON' || t === 'A') {
        if (e.code === 'Space' || e.code === 'Enter') return;
      }
      var w; try { w = frame.contentWindow; if (!w || !w.document) return; } catch (err) { return; }
      e.preventDefault();
      try {
        var ev = new w.KeyboardEvent(e.type, { key: e.key, code: e.code, repeat: e.repeat, shiftKey: e.shiftKey, bubbles: true, cancelable: true });
        (w.document.activeElement || w.document.body || w.document).dispatchEvent(ev);
      } catch (err) {}
      if (e.type === 'keydown') { try { frame.focus(); } catch (err) {} }
    }
    document.addEventListener('keydown', forward);
    document.addEventListener('keyup', forward);
    // Keys pressed while the game has focus happen inside its frame, so listen there too.
    frame.addEventListener('load', function () {
      if (ownFs) return;
      try { frame.contentWindow.addEventListener('keydown', onKey); } catch (e) {}
    });
    paint();
    wrap.addEventListener('click', function () { try { frame.focus(); } catch (e) {} });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('games-grid');
    if (grid) renderList(grid);
    if (document.getElementById('games-frame')) renderPlay();
  });
})();
