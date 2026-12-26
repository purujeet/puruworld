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

  function cardHtml(g) {
    var live = g.status === 'live';
    var playUrl = 'play.html?id=' + encodeURIComponent(g.id);
    var trailerUrl = playUrl + '&view=trailer';
    var title = live
      ? '<a href="' + playUrl + '" style="color: var(--text-primary); text-decoration: none; font-family: \'Outfit\', sans-serif;">' + esc(g.title) + '</a>'
      : '<span style="color: var(--text-primary); font-family: \'Outfit\', sans-serif;">' + esc(g.title) + '</span>';
    var actions = live
      ? '<a href="' + playUrl + '" class="back-btn games-card-btn">Play now <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: currentColor;"><path d="M5 13h11.86l-5.43 5.43 1.42 1.42L21.14 12l-8.29-8.29-1.42 1.42 5.43 5.43H5v2z"/></svg></a>' +
        (g.trailer ? '<a href="' + trailerUrl + '" class="games-card-link"><span class="material-icons" style="font-size: 1rem; margin: 0;">movie</span> Trailer</a>' : '')
      : '<span class="games-soon-pill">Coming soon</span>';
    return '' +
      '<article class="post-card' + (live ? '' : ' games-card-soon') + '" style="display: flex; flex-direction: column;">' +
        '<div class="card-image-wrapper">' +
          '<div class="card-image-fallback" style="background: var(--accent-gradient); min-height: 160px; display: flex; flex-direction: column; justify-content: center; align-items: center; color: white; border-radius: 12px 12px 0 0; position: relative;">' +
            '<span class="material-icons" style="font-size: 3rem; margin-bottom: 8px;">' + esc(g.icon || 'sports_esports') + '</span>' +
            '<span class="card-tag" style="background: rgba(255,255,255,0.25); color: white; border-color: transparent; font-family: \'Outfit\', sans-serif;">' + esc(g.tag || 'Game') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="card-content" style="display: flex; flex-direction: column; flex-grow: 1; padding: 20px;">' +
          '<h2 class="card-title" style="margin: 0 0 10px 0;">' + title + '</h2>' +
          '<p class="card-excerpt" style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 20px; flex-grow: 1;">' + esc(g.description) + '</p>' +
          '<div style="margin-top: auto; display: flex; justify-content: space-between; align-items: center; gap: 10px;">' + actions + '</div>' +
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
      frame.addEventListener('load', function () { try { frame.focus(); } catch (e) {} });
    }).catch(notFound);

    fsBtn.addEventListener('click', function () {
      var el = wrap;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) req.call(el); else frame.focus();
    });
    wrap.addEventListener('click', function () { try { frame.focus(); } catch (e) {} });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('games-grid');
    if (grid) renderList(grid);
    if (document.getElementById('games-frame')) renderPlay();
  });
})();
