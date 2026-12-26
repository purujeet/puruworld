// "Built by puruworld.com" credit for every puruworld game.
// Add this one line to a game's HTML, just before </body>:
//   <script src="../puruworld-badge.js" defer></script>
// It puts a small badge in the bottom-left corner that links to https://puruworld.com/.
(function () {
  function add() {
    if (document.querySelector('.pw-badge')) return;
    var style = document.createElement('style');
    style.textContent =
      '.pw-badge{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;' +
      'padding:6px 12px;border-radius:999px;background:rgba(11,15,25,.72);border:1px solid rgba(139,92,246,.55);' +
      'color:#f1f5f9;font:600 12px/1.2 "Outfit","Inter",system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.2px;' +
      'text-decoration:none;opacity:.78;transition:opacity .2s,box-shadow .2s;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);' +
      'pointer-events:auto;user-select:none;-webkit-user-select:none}' +
      '.pw-badge:hover,.pw-badge:focus-visible{opacity:1;box-shadow:0 4px 18px rgba(139,92,246,.45)}' +
      '.pw-badge b{font-weight:800;background:linear-gradient(135deg,#a78bfa 0%,#8b5cf6 50%,#6366f1 100%);' +
      '-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:#a78bfa}' +
      '.pw-badge .pw-p{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;' +
      'background:linear-gradient(135deg,#8b5cf6 0%,#6366f1 100%);color:#fff;font-size:10px;font-weight:800}' +
      '@media (max-width:520px){.pw-badge{padding:5px 10px;font-size:11px}}';
    document.head.appendChild(style);
    var a = document.createElement('a');
    a.className = 'pw-badge';
    a.href = 'https://puruworld.com/';
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'Built by puruworld.com');
    a.innerHTML = '<span class="pw-p" aria-hidden="true">P</span><span>Built by <b>puruworld.com</b></span>';
    // Keep clicks on the badge from reaching the game's own controls.
    ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach(function (ev) {
      a.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    document.body.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
