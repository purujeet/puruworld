/**
 * Orbit Defender: Deluxe UX Edition (Mobile Orientation Hotfix)
 */
const GAME_CONFIG = {
    BULLET_SPEED: 11,            // Snappier, faster shooting response
    METEOR_BASE_SPEED: 0.9,       // Slower base speed for more reactive play
    ROTATION_SPEED: 0.16,         // Faster, more responsive steering
    BASE_FIRE_RATE: 280, 
    SPAWN_INTERVAL: 1400,         // Slightly more relaxed starting spawn interval
    POWERUP_DROP_CHANCE: 0.40
};

const POWERUP_TYPES = {
    DUAL_SHOT: 'DUAL_SHOT', SPREAD_SHOT: 'SPREAD_SHOT', PLASMA_BEAM: 'PLASMA_BEAM',
    SHIELD: 'SHIELD', SLOW_MO: 'SLOW_MO', SINGULARITY: 'SINGULARITY',
    EXPLOSIVE: 'EXPLOSIVE', OVERDRIVE: 'OVERDRIVE', EMP: 'EMP', REPULSOR: 'REPULSOR',
    DOUBLE_SHIP: 'DOUBLE_SHIP', TRIPLE_SHIP: 'TRIPLE_SHIP'
};

// --- NETWORK STATE ---
window.isMultiplayer = false;
window.myRole = 'single'; // 'defender' (host), 'attacker' (client), or 'single'
window.peer = null;
window.conn = null;

function generateRoomCode() {
    let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 4; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function getMeteorCost(type) {
    if (type === 'FAST') return 25;
    if (type === 'TANK') return 40;
    if (type === 'EXPLOSIVE') return 50;
    return 15; // STANDARD
}

// --- SCENE 1: MAIN MENU ---

// ---------- ART: everything drawn in code once, then used as textures ----------
const BEST_KEY = 'pw_orbit-drop_best';
function loadBest() { try { return Math.max(0, parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0); } catch (e) { return 0; } }
function saveBest(v) { if (document.body.classList.contains('demo')) return; try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {} }
function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ensureArt(scene) {
    const T = scene.textures;
    if (T.exists('earth')) return;
    // Earth: blue oceans, green and sandy land, white clouds and a soft blue rim of air
    { const S = 256, c = canvasOf(S, S), x = c.getContext('2d'), R = seeded(7), r = S / 2;
      x.save(); x.beginPath(); x.arc(r, r, r - 2, 0, Math.PI * 2); x.clip();
      let g = x.createRadialGradient(r * .7, r * .6, r * .1, r, r, r); g.addColorStop(0, '#3fa3ff'); g.addColorStop(.6, '#1b63c9'); g.addColorStop(1, '#0b2f73'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      const blob = (cx, cy, rad, col) => { x.fillStyle = col; x.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, rr = rad * (.65 + .5 * R()); const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * .85; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.fill(); };
      for (let i = 0; i < 7; i++) { const cx = R() * S, cy = 30 + R() * (S - 60), rad = 18 + R() * 34; blob(cx, cy, rad, '#3c9a4a'); blob(cx + 6, cy + 4, rad * .6, '#5cb85c'); if (R() < .5) blob(cx - 5, cy - 3, rad * .35, '#c9b27a'); }
      blob(r, 4, 46, 'rgba(235,245,255,.9)'); blob(r, S - 2, 40, 'rgba(235,245,255,.9)');
      x.globalAlpha = .35; for (let i = 0; i < 9; i++) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(R() * S, R() * S, 14 + R() * 30, 4 + R() * 6, R() * 3, 0, Math.PI * 2); x.fill(); } x.globalAlpha = 1;
      g = x.createRadialGradient(r * .65, r * .55, r * .2, r * 1.15, r * 1.2, r * 1.2); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,40,.75)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
      x.restore(); x.strokeStyle = 'rgba(140,210,255,.9)'; x.lineWidth = 4; x.beginPath(); x.arc(r, r, r - 3, 0, Math.PI * 2); x.stroke();
      T.addCanvas('earth', c); }
    // soft glows used for the air around Earth, engine flames, sparks and trails
    { const S = 128, c = canvasOf(S, S), x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S); T.addCanvas('glow', c); }
    // the spaceship: a little white rocket with an orange stripe and a round window
    { const W = 64, H = 96, c = canvasOf(W, H), x = c.getContext('2d');
      x.fillStyle = '#e0413f'; x.beginPath(); x.moveTo(14, 70); x.lineTo(4, 92); x.lineTo(22, 80); x.fill(); x.beginPath(); x.moveTo(50, 70); x.lineTo(60, 92); x.lineTo(42, 80); x.fill();
      let g = x.createLinearGradient(14, 0, 50, 0); g.addColorStop(0, '#b9c4d6'); g.addColorStop(.45, '#ffffff'); g.addColorStop(1, '#8e9ab0'); x.fillStyle = g;
      x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(52, 22, 50, 60, 44, 84); x.lineTo(20, 84); x.bezierCurveTo(14, 60, 12, 22, 32, 2); x.fill();
      x.fillStyle = '#ff9a2e'; x.fillRect(16, 56, 32, 7); x.fillStyle = '#e0413f'; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(40, 10, 43, 16, 45, 22); x.lineTo(19, 22); x.bezierCurveTo(21, 16, 24, 10, 32, 2); x.fill();
      x.fillStyle = '#263a5e'; x.beginPath(); x.arc(32, 38, 8, 0, Math.PI * 2); x.fill(); x.fillStyle = '#7fd3ff'; x.beginPath(); x.arc(32, 38, 5.5, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(30, 36, 1.8, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#56607a'; x.fillRect(24, 84, 16, 6); T.addCanvas('ship', c); }
    // laser bolt
    { const c = canvasOf(16, 48), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 16, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(8, 24, 7, 23, 0, 0, Math.PI * 2); x.fill(); T.addCanvas('bolt', c); }
    // meteorites: lumpy rock with craters; the icy fast one, the big dark one, the glowing one and the giant boss
    const rock = (key, S, base, dark, light, seed, glow) => { const c = canvasOf(S, S), x = c.getContext('2d'), R = seeded(seed), r = S / 2 - 3, pts = [];
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, rr = r * (.78 + .22 * R()); pts.push([S / 2 + Math.cos(a) * rr, S / 2 + Math.sin(a) * rr]); }
      x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
      const g = x.createRadialGradient(S * .35, S * .32, S * .05, S / 2, S / 2, r); g.addColorStop(0, light); g.addColorStop(.55, base); g.addColorStop(1, dark); x.fillStyle = g; x.fill();
      x.save(); x.clip(); for (let i = 0; i < 9; i++) { const cx = S * .2 + R() * S * .6, cy = S * .2 + R() * S * .6, cr = S * (.04 + R() * .09); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.arc(cx, cy, cr, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(cx - cr * .25, cy - cr * .25, cr * .7, 0, Math.PI * 2); x.fill(); }
      if (glow) { x.strokeStyle = glow; x.lineWidth = S * .035; x.shadowColor = glow; x.shadowBlur = S * .12; for (let i = 0; i < 5; i++) { x.beginPath(); let px = S / 2, py = S / 2; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (R() - .5) * S * .35; py += (R() - .5) * S * .35; x.lineTo(px, py); } x.stroke(); } }
      x.restore(); x.lineWidth = 2; x.strokeStyle = 'rgba(0,0,0,.35)'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.stroke(); T.addCanvas(key, c); };
    rock('m_std', 96, '#8a7766', '#3d312a', '#c9b6a0', 11);
    rock('m_fast', 96, '#7fb8d6', '#2d5670', '#e2f6ff', 23);
    rock('m_tank', 128, '#6e5138', '#2a1c12', '#a9825e', 37);
    rock('m_expl', 96, '#a33a20', '#3d1208', '#ff9a5c', 41, '#ffd23a');
    rock('m_boss', 192, '#6a5a78', '#221a2c', '#b8a6cc', 53, '#ff5ad1');
    // power-up capsules: a glowing ring with a simple symbol
    const sym = { DOUBLE_SHIP: '2', TRIPLE_SHIP: '3', DUAL_SHOT: 'II', SPREAD_SHOT: 'W', PLASMA_BEAM: '|', SHIELD: 'S', SLOW_MO: 'Z', SINGULARITY: '@', EXPLOSIVE: '*', OVERDRIVE: '>>', EMP: 'E', REPULSOR: '<>' };
    Object.keys(POWERUP_TYPES).forEach(k => { const c = canvasOf(64, 64), x = c.getContext('2d'); const col = PU_COLOR[k] || '#33ff88';
      const g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.arc(32, 32, 20, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#10142a'; x.font = 'bold 18px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sym[k] || '?', 32, 33); T.addCanvas('pu_' + k, c); });
}
const PU_COLOR = { DOUBLE_SHIP: '#7fffd4', TRIPLE_SHIP: '#ffe066', DUAL_SHOT: '#4ad8ff', SPREAD_SHOT: '#4affb0', PLASMA_BEAM: '#cc66ff', SHIELD: '#33ffcc', SLOW_MO: '#9aa8ff', SINGULARITY: '#ff66dd', EXPLOSIVE: '#ff8a3a', OVERDRIVE: '#ffd23a', EMP: '#66ffff', REPULSOR: '#ff5a7a' };
const PU_NAME = { DOUBLE_SHIP: 'Double spaceship', TRIPLE_SHIP: 'Triple spaceship', DUAL_SHOT: 'Double shot', SPREAD_SHOT: 'Spread shot', PLASMA_BEAM: 'Plasma beam', SHIELD: 'Shield', SLOW_MO: 'Slow motion', SINGULARITY: 'Black hole', EXPLOSIVE: 'Blast shots', OVERDRIVE: 'Overdrive', EMP: 'Shockwave', REPULSOR: 'Push back' };
const METEOR_KEY = { STANDARD: 'm_std', FAST: 'm_fast', TANK: 'm_tank', EXPLOSIVE: 'm_expl', BOSS: 'm_boss' };
// a deep-space backdrop: nebula clouds, a distant sun and lots of stars
function buildBackdrop(scene) {
    const w = scene.scale.width, h = scene.scale.height, key = 'bg_' + w + 'x' + h;
    if (!scene.textures.exists(key)) {
        const c = canvasOf(w, h), x = c.getContext('2d'), R = seeded(99);
        x.fillStyle = '#04040c'; x.fillRect(0, 0, w, h);
        const cloud = (cx, cy, rad, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); };
        cloud(w * .18, h * .2, Math.max(w, h) * .45, 'rgba(120,60,200,.22)'); cloud(w * .85, h * .82, Math.max(w, h) * .5, 'rgba(30,140,200,.18)'); cloud(w * .7, h * .15, Math.max(w, h) * .3, 'rgba(220,80,150,.12)');
        for (let i = 0; i < (w * h) / 1800; i++) { const s = R() < .92 ? R() * 1.2 + .3 : R() * 2 + 1.2; x.fillStyle = `rgba(${200 + R() * 55},${200 + R() * 55},255,${.35 + R() * .65})`; x.beginPath(); x.arc(R() * w, R() * h, s, 0, Math.PI * 2); x.fill(); }
        const sx = w * .88, sy = h * .12; cloud(sx, sy, Math.min(w, h) * .3, 'rgba(255,210,140,.35)'); cloud(sx, sy, Math.min(w, h) * .06, 'rgba(255,250,230,1)');
        scene.textures.addCanvas(key, c);
    }
    const img = scene.add.image(0, 0, key).setOrigin(0).setDepth(-10);
    return img;
}
// little sounds made in code; M turns them on and off
const SFX = { ctx: null, on: true, init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} },
    tone(f, d, type, v, slide) { if (!this.on || !this.ctx) return; const n = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0005, n + d); o.connect(g); g.connect(this.ctx.destination); o.start(n); o.stop(n + d + .02); },
    noise(d, v, f) { if (!this.on || !this.ctx) return; const n = this.ctx.currentTime, b = this.ctx.createBuffer(1, this.ctx.sampleRate * d, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = this.ctx.createBufferSource(); s.buffer = b; const fl = this.ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f || 900; const g = this.ctx.createGain(); g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(this.ctx.destination); s.start(n); },
    pew() { this.tone(880, .07, 'triangle', .025, .5); }, boom(big) { this.noise(big ? .6 : .3, big ? .35 : .18, big ? 500 : 900); this.tone(big ? 90 : 140, big ? .5 : .25, 'sine', big ? .25 : .12, .4); },
    power() { [0, 4, 7, 12].forEach((k, i) => setTimeout(() => this.tone(523 * Math.pow(2, k / 12), .18, 'triangle', .06), i * 60)); }, combo(n) { this.tone(660 * Math.pow(2, Math.min(n, 12) / 12), .12, 'square', .03); } };
try { SFX.on = localStorage.getItem('pw_orbit-drop_muted') !== '1'; } catch (e) {}
window.addEventListener('pointerdown', () => SFX.init(), { once: true });
window.addEventListener('keydown', e => { SFX.init(); if (e.code === 'KeyM') { SFX.on = !SFX.on; try { localStorage.setItem('pw_orbit-drop_muted', SFX.on ? '0' : '1'); } catch (x) {} } });

class MainMenuScene extends Phaser.Scene {
    constructor() { super({ key: 'MainMenuScene' }); }
    
    create() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        ensureArt(this); buildBackdrop(this);
        this.menuEarth = this.add.image(cx, cy - 230, 'earth').setDisplaySize(90, 90);
        if (cy - 230 < 50) this.menuEarth.setVisible(false);
        this.events.on('update', (t) => { this.menuEarth.rotation = t * 0.0002; });
        const best = loadBest();
        if (best > 0) this.add.text(cx, cy + 30, `BEST SCORE: ${best}`, { fontSize: '15px', fill: '#ffcc00', fontFamily: 'monospace' }).setOrigin(0.5);
        
        this.add.text(cx, cy - 140, 'ORBIT DEFENDER', { fontSize: 'clamp(28px, 7vw, 54px)', fontWeight: 'bold', fill: '#00ffcc', fontFamily: 'monospace' }).setOrigin(0.5);
        this.add.text(cx, cy - 80, 'DELUXE MULTIPLAYER', { fontSize: 'clamp(12px, 3.5vw, 18px)', fill: '#ffcc00', fontFamily: 'monospace' }).setOrigin(0.5);
        this.add.text(cx, cy - 10, 'Mac: Move mouse cursor to aim.\nMobile: Drag finger or tap to steer!', { fontSize: 'clamp(13px, 3.5vw, 15px)', fill: '#ffffff', align: 'center', lineHeight: 1.5 }).setOrigin(0.5);
        
        // Single Player Button
        const btnSingle = this.add.text(cx, cy + 70, 'SINGLE PLAYER', { fontSize: '18px', fill: '#ffffff', fontWeight: 'bold', backgroundColor: '#111125', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        btnSingle.on('pointerover', () => btnSingle.setFill('#00ffcc'));
        btnSingle.on('pointerout', () => btnSingle.setFill('#ffffff'));
        btnSingle.on('pointerdown', () => {
            window.isMultiplayer = false;
            window.myRole = 'single';
            this.scene.start('GameScene');
        });

        // Create Multiplayer Room Button
        const btnCreate = this.add.text(cx, cy + 130, 'CREATE GAME ROOM', { fontSize: '18px', fill: '#ff0055', fontWeight: 'bold', backgroundColor: '#111125', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        btnCreate.on('pointerover', () => btnCreate.setFill('#ff5588'));
        btnCreate.on('pointerout', () => btnCreate.setFill('#ff0055'));
        btnCreate.on('pointerdown', () => this.handleCreateRoom());

        // Join Multiplayer Room Button
        const btnJoin = this.add.text(cx, cy + 190, 'JOIN GAME ROOM', { fontSize: '18px', fill: '#ffcc00', fontWeight: 'bold', backgroundColor: '#111125', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        btnJoin.on('pointerover', () => btnJoin.setFill('#ffeb3b'));
        btnJoin.on('pointerout', () => btnJoin.setFill('#ffcc00'));
        btnJoin.on('pointerdown', () => this.handleJoinRoom());
    }

    handleCreateRoom() {
        const code = generateRoomCode();
        const overlay = document.getElementById('lobby-overlay');
        const createSec = document.getElementById('lobby-create-section');
        const joinSec = document.getElementById('lobby-join-section');
        const status = document.getElementById('lobby-status');
        const codeDisp = document.getElementById('room-code-display');

        overlay.style.display = 'flex';
        createSec.style.display = 'block';
        joinSec.style.display = 'none';
        codeDisp.innerText = code;
        status.innerText = 'Creating room in network...';

        window.peer = new Peer('orbit-drop-' + code);
        
        window.peer.on('open', () => {
            status.innerText = 'Room open. Share the code!';
        });

        window.peer.on('connection', (conn) => {
            window.conn = conn;
            window.isMultiplayer = true;
            window.myRole = 'defender'; // Host is defender
            status.innerText = 'Player 2 connected! Starting...';
            
            window.conn.on('open', () => {
                setTimeout(() => {
                    window.conn.send({ type: 'start' });
                    overlay.style.display = 'none';
                    this.scene.start('GameScene');
                }, 1000);
            });
        });

        window.peer.on('error', (err) => {
            console.error(err);
            status.innerText = 'Lobby Error: ' + err.type;
        });

        document.getElementById('lobby-back-btn').onclick = () => this.cleanupLobby();
    }

    handleJoinRoom() {
        const overlay = document.getElementById('lobby-overlay');
        const createSec = document.getElementById('lobby-create-section');
        const joinSec = document.getElementById('lobby-join-section');
        const status = document.getElementById('lobby-status');
        const input = document.getElementById('room-code-input');
        const connectBtn = document.getElementById('join-btn');

        overlay.style.display = 'flex';
        createSec.style.display = 'none';
        joinSec.style.display = 'flex';
        status.innerText = '';
        input.value = '';

        connectBtn.onclick = () => {
            const code = input.value.toUpperCase().trim();
            if (code.length !== 4) {
                status.innerText = 'Please enter a 4-letter code!';
                return;
            }
            status.innerText = 'Connecting to room...';

            window.peer = new Peer();
            window.peer.on('open', () => {
                window.conn = window.peer.connect('orbit-drop-' + code);
                window.isMultiplayer = true;
                window.myRole = 'attacker'; // Client is attacker

                window.conn.on('open', () => {
                    status.innerText = 'Connected! Waiting for host to start...';
                });

                window.conn.on('data', (data) => {
                    if (data.type === 'start') {
                        overlay.style.display = 'none';
                        this.scene.start('GameScene');
                    }
                });

                window.conn.on('close', () => {
                    status.innerText = 'Disconnected from host.';
                });

                window.conn.on('error', (err) => {
                    status.innerText = 'Connection error.';
                });
            });

            window.peer.on('error', (err) => {
                status.innerText = 'Connection initialization failed.';
            });
        };

        document.getElementById('lobby-back-btn').onclick = () => this.cleanupLobby();
    }

    cleanupLobby() {
        if (window.conn) window.conn.close();
        if (window.peer) window.peer.destroy();
        window.isMultiplayer = false;
        window.myRole = 'single';
        document.getElementById('lobby-overlay').style.display = 'none';
    }
}

// --- SCENE 2: CORE GAMEPLAY ---
class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    init() {
        this.score = 0; this.level = 1; this.nextSpawnTime = 0; this.lastFiredTime = 0;
        this.isGameOver = false; this.isPaused = false; this.speedMultiplier = 1.0; this.activePowerUp = null;
        this.powerUpTimer = 0; this.fireRateModifier = 1.0; this.hasOrbitalShield = false;
        this.shieldHitPoints = 0; this.isSlowMoActive = false; this.isExplosiveActive = false;
        
        this.waveIntermissionActive = false;
        this.meteorsDestroyedThisWave = 0;
        this.meteorsNeededForNextWave = 10;

        this.planetRadius = Math.min(this.scale.width, this.scale.height) * 0.08;
        this.atmosphereRadius = Math.min(this.scale.width, this.scale.height) * 0.45;
        this.targetAngle = 0;

        // Multiplayer initialization
        this.nextSyncTime = 0;
        this.attackerEnergy = 0;
        this.selectedMeteorType = 'STANDARD';
    }

    create() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;

        ensureArt(this); this.backdrop = buildBackdrop(this);
        this.best = loadBest();
        this.atmosphereShield = this.add.graphics().lineStyle(2, 0x00ffcc, 0.15).strokeCircle(cx, cy, this.atmosphereRadius);
        // soft blue air around Earth
        this.airGlow = this.add.image(cx, cy, 'glow').setTint(0x4aa8ff).setBlendMode(Phaser.BlendModes.ADD).setAlpha(.55).setDisplaySize(this.planetRadius * 4.2, this.planetRadius * 4.2);
        this.planet = this.add.container(cx, cy);
        this.earth = this.add.image(0, 0, 'earth').setDisplaySize(this.planetRadius * 2.2, this.planetRadius * 2.2);
        this.planet.add(this.earth);

        // the spaceship parked on Earth's edge; it turns with your aim and fires
        const shipH = Math.max(28, this.planetRadius * 0.9), shipW = shipH * 64 / 96;
        this.turretBaseY = -this.planetRadius - shipH * 0.32;
        const makeShip = (ang) => { const g = this.add.container(0, 0); g.rotation = ang;
            const flame = this.add.image(0, this.turretBaseY + shipH * .55, 'glow').setTint(0xff9a2e).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(shipW * .9, shipH * .7);
            flame.sx = flame.scaleX; flame.sy = flame.scaleY;
            const ship = this.add.image(0, this.turretBaseY, 'ship').setDisplaySize(shipW, shipH);
            g.add([flame, ship]); g.flame = flame; g.ship = ship; this.planet.add(g); return g; };
        this.mainShip = makeShip(0); this.turret = this.mainShip.ship;
        this.extraShips = [makeShip(Math.PI * 2 / 3), makeShip(-Math.PI * 2 / 3), makeShip(Math.PI)];
        this.extraShips.forEach(e => e.setVisible(false));

        // sparks, trails and explosions
        this.fxTrail = this.add.particles(0, 0, 'glow', { emitting: false, lifespan: 420, scale: { start: .28, end: 0 }, alpha: { start: .55, end: 0 }, blendMode: 'ADD', speed: 0 });
        this.fxBurst = this.add.particles(0, 0, 'glow', { emitting: false, lifespan: { min: 300, max: 650 }, speed: { min: 60, max: 260 }, scale: { start: .35, end: 0 }, alpha: { start: 1, end: 0 }, blendMode: 'ADD' });
        this.fxRock = this.add.particles(0, 0, 'glow', { emitting: false, lifespan: { min: 400, max: 800 }, speed: { min: 30, max: 140 }, scale: { start: .14, end: .02 }, tint: 0x9a8472, alpha: { start: .9, end: 0 } });

        this.shieldGraphics = this.add.graphics();
        this.uiGraphics = this.add.graphics(); // Initialize dynamic UI graphics
        this.bulletsGroup = this.add.group();
        this.meteorsGroup = this.add.group();
        this.powerUpsGroup = this.add.group();

        this.pauseButton = this.add.text(40, 35, '⏸', { fontSize: '24px', fill: '#00ffcc', fontFamily: 'monospace', backgroundColor: '#111125', padding: { x: 10, y: 5 } })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });
            
        this.pauseButton.on('pointerover', () => this.pauseButton.setFill('#ff0055'));
        this.pauseButton.on('pointerout', () => this.pauseButton.setFill('#00ffcc'));
        this.pauseButton.on('pointerdown', (pointer, localX, localY, event) => {
            event.stopPropagation();
            this.togglePause();
        });

        this.scoreText = this.add.text(80, 20, `SCORE: ${this.score}`, { fontSize: '20px', fill: '#ffffff', fontFamily: 'monospace', fontWeight: 'bold' });
        this.bestText = this.add.text(80, 86, `BEST: ${this.best}`, { fontSize: '13px', fill: '#ffcc00', fontFamily: 'monospace' });
        this.waveText = this.add.text(this.scale.width - 145, 20, `WAVE: ${this.level}`, { fontSize: '20px', fill: '#ffcc00', fontFamily: 'monospace', fontWeight: 'bold' });
        this.powerUpStatusText = this.add.text(80, 48, 'SYSTEM: NOMINAL', { fontSize: '13px', fill: '#00ffcc', fontFamily: 'monospace' });

        if (window.isMultiplayer && window.myRole === 'attacker') {
            // Draw control buttons for spawning meteors (Client Attacker only)
            let bx = this.scale.width / 2;
            let by = this.scale.height - 40;
            this.btnStd = this.add.text(bx - 180, by, 'STD [15]', { fontSize: '14px', fill: '#00ffcc', backgroundColor: '#111125', padding: { x: 8, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            this.btnFast = this.add.text(bx - 60, by, 'FAST [25]', { fontSize: '14px', fill: '#ffffff', backgroundColor: '#111125', padding: { x: 8, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            this.btnTank = this.add.text(bx + 60, by, 'TANK [40]', { fontSize: '14px', fill: '#ffffff', backgroundColor: '#111125', padding: { x: 8, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            this.btnExpl = this.add.text(bx + 180, by, 'EXPL [50]', { fontSize: '14px', fill: '#ffffff', backgroundColor: '#111125', padding: { x: 8, y: 5 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            this.energyText = this.add.text(25, this.scale.height - 40, 'ENERGY: 0', { fontSize: '16px', fill: '#ffcc00', fontFamily: 'monospace', fontWeight: 'bold' });

            this.btnStd.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); this.selectedMeteorType = 'STANDARD'; });
            this.btnFast.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); this.selectedMeteorType = 'FAST'; });
            this.btnTank.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); this.selectedMeteorType = 'TANK'; });
            this.btnExpl.on('pointerdown', (p, lx, ly, e) => { e.stopPropagation(); this.selectedMeteorType = 'EXPLOSIVE'; });

            // Pointer input to send spawn trigger
            this.input.on('pointerdown', (pointer) => {
                if (pointer.y > this.scale.height - 80 || this.isPaused) return;
                
                let cost = getMeteorCost(this.selectedMeteorType);
                if (this.attackerEnergy >= cost) {
                    this.attackerEnergy -= cost;
                    let angle = Phaser.Math.Angle.Between(this.scale.width / 2, this.scale.height / 2, pointer.x, pointer.y);
                    window.conn.send({ type: 'spawn', meteorType: this.selectedMeteorType, angle: angle });
                }
            });
        }

        // Host listener for inbound spawns
        if (window.isMultiplayer && window.myRole === 'defender') {
            window.conn.on('data', (data) => {
                if (data.type === 'spawn') {
                    this.spawnMultiplayerMeteor(data.meteorType, data.angle);
                }
            });
        }



        // Client listener for host sync states
        if (window.isMultiplayer && window.myRole === 'attacker') {
            window.conn.on('data', (data) => {
                if (data.type === 'sync') {
                    const cx = this.scale.width / 2;
                    const cy = this.scale.height / 2;
                    
                    this.score = data.score;
                    this.level = data.level;
                    this.planet.rotation = data.planetRotation;
                    this.hasOrbitalShield = data.hasShield;
                    this.shieldHitPoints = data.shieldHp;
                    this.activePowerUp = data.powerUp;
                    this.powerUpTimer = data.powerUpTimer;
                    this.meteorsDestroyedThisWave = data.meteorsDestroyed;
                    this.meteorsNeededForNextWave = data.meteorsNeeded;

                    // Sync graphics objects
                    this.bulletsGroup.clear(true, true);
                    this.meteorsGroup.clear(true, true);
                    this.powerUpsGroup.clear(true, true);

                    data.bullets.forEach(b => {
                        let laser = this.add.image(cx + b.x, cy + b.y, 'bolt').setTint(b.isPiercing ? 0xcc66ff : 0x66fff0).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(8, 24);
                        laser.rotation = b.rotation;
                        this.bulletsGroup.add(laser);
                    });

                    data.meteors.forEach(m => {
                        let meteor = this.add.image(cx + m.x, cy + m.y, METEOR_KEY[m.type] || 'm_std').setDisplaySize(m.radius * 2.5, m.radius * 2.5);
                        meteor.rotation = (this.time.now * .001 + m.x * .01) % 6.28;
                        this.meteorsGroup.add(meteor);
                    });

                    data.powerups.forEach(item => {
                        let p = this.add.image(cx + item.x, cy + item.y, 'pu_' + (item.type || 'SHIELD')).setDisplaySize(34, 34);
                        this.powerUpsGroup.add(p);
                    });
                    this.earth.rotation = this.time.now * 0.00012 - this.planet.rotation;
                    this.updateExtraShips();
                }
            });
        }
    }

    update(time, delta) {
        if (this.isGameOver || this.isPaused) return;

        if (window.isMultiplayer && window.myRole === 'attacker') {
            // Client side logic
            this.attackerEnergy = Math.min(100, this.attackerEnergy + delta * 0.01); // Regenerates 10 energy per second
            this.energyText.setText(`ENERGY: ${Math.floor(this.attackerEnergy)}`);

            // Highlight selected button
            this.btnStd.setFill(this.selectedMeteorType === 'STANDARD' ? '#00ffcc' : '#ffffff');
            this.btnFast.setFill(this.selectedMeteorType === 'FAST' ? '#00ffcc' : '#ffffff');
            this.btnTank.setFill(this.selectedMeteorType === 'TANK' ? '#00ffcc' : '#ffffff');
            this.btnExpl.setFill(this.selectedMeteorType === 'EXPLOSIVE' ? '#00ffcc' : '#ffffff');
            
            this.drawUI(time);
            return;
        }

        this.handleMotionTracking();
        this.earth.rotation = time * 0.00012 - this.planet.rotation;
        const fl = .85 + Math.sin(time * .04) * .15;
        [this.mainShip, ...this.extraShips].forEach(g => g.flame.setScale(g.flame.sx * (.9 + fl * .1), g.flame.sy * fl));
        this.updateExtraShips();
        this.handleAutomaticShooting(time);
        this.handleMeteorSpawning(time);
        this.physicsSystemUpdate(time);
        this.drawShieldLayer();
        this.drawUI(time);

        // Host state broadcast
        if (window.isMultiplayer && window.myRole === 'defender' && time > this.nextSyncTime) {
            this.nextSyncTime = time + 50;
            this.sendStateSync();
        }
    }

    sendStateSync() {
        if (!window.conn) return;
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        window.conn.send({
            type: 'sync',
            score: this.score,
            level: this.level,
            planetRotation: this.planet.rotation,
            hasShield: this.hasOrbitalShield,
            shieldHp: this.shieldHitPoints,
            powerUp: this.activePowerUp,
            powerUpTimer: this.powerUpTimer,
            meteorsDestroyed: this.meteorsDestroyedThisWave,
            meteorsNeeded: this.meteorsNeededForNextWave,
            bullets: this.bulletsGroup.getChildren().map(b => ({
                x: b.x - cx, y: b.y - cy, rotation: b.rotation, isPiercing: b.isPiercing
            })),
            meteors: this.meteorsGroup.getChildren().map(m => ({
                x: m.x - cx, y: m.y - cy, radius: m.hitRadius, type: m.meteorType
            })),
            powerups: this.powerUpsGroup.getChildren().map(p => ({
                x: p.x - cx, y: p.y - cy, type: p.powerUpType
            }))
        });
    }

    handleMotionTracking() {
        if (this.isPaused || (window.isMultiplayer && window.myRole === 'attacker')) return;
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        const pointer = this.input.activePointer;

        if (pointer.isDown || pointer.x !== 0 || pointer.y !== 0) {
            let radians = Phaser.Math.Angle.Between(cx, cy, pointer.x, pointer.y);
            this.targetAngle = radians + Math.PI / 2;
            this.planet.rotation = Phaser.Math.Angle.RotateTo(this.planet.rotation, this.targetAngle, GAME_CONFIG.ROTATION_SPEED);
        }
    }

    handleAutomaticShooting(time) {
        if (this.waveIntermissionActive) return;

        if (time > this.lastFiredTime) {
            this.fireActiveWeaponSystem();
            this.lastFiredTime = time + (GAME_CONFIG.BASE_FIRE_RATE * this.fireRateModifier);
        }
    }

    fireActiveWeaponSystem() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        const baseAngle = this.planet.rotation - Math.PI / 2;

        if (this.activePowerUp === POWERUP_TYPES.SPREAD_SHOT) {
            this.instantiateLaser(cx, cy, baseAngle - 0.2);
            this.instantiateLaser(cx, cy, baseAngle);
            this.instantiateLaser(cx, cy, baseAngle + 0.2);
        } else if (this.activePowerUp === POWERUP_TYPES.DUAL_SHOT) {
            this.instantiateLaser(cx, cy, baseAngle, -8);
            this.instantiateLaser(cx, cy, baseAngle, 8);
        } else if (this.activePowerUp === POWERUP_TYPES.PLASMA_BEAM) {
            this.instantiateLaser(cx, cy, baseAngle, 0, 2.5, true);
        } else {
            this.instantiateLaser(cx, cy, baseAngle);
        }

        // double and triple spaceship: the extra ships fire from their own side of Earth
        const extra = this.activePowerUp === POWERUP_TYPES.DOUBLE_SHIP ? [Math.PI] : this.activePowerUp === POWERUP_TYPES.TRIPLE_SHIP ? [Math.PI * 2 / 3, -Math.PI * 2 / 3] : [];
        extra.forEach(a => this.instantiateLaser(cx, cy, baseAngle + a));
        if (!this.isRecoiling) { this.isRecoiling = true; this.tweens.add({ targets: this.turret, y: this.turretBaseY + 3, duration: 40, yoyo: true, onComplete: () => { this.isRecoiling = false; this.turret.y = this.turretBaseY; } }); }
        if (this.time.now - (this.lastPew || 0) > 120) { this.lastPew = this.time.now; SFX.pew(); }
    }

    instantiateLaser(cx, cy, angle, parallelOffset = 0, scaleMultiplier = 1.0, isPiercing = false) {
        let laser = this.add.image(0, 0, 'bolt').setTint(isPiercing ? 0xcc66ff : 0x66fff0).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(8 * scaleMultiplier, 24);
        const radius = this.planetRadius + 14;

        laser.x = cx + Math.cos(angle) * radius + Math.cos(angle + Math.PI/2) * parallelOffset;
        laser.y = cy + Math.sin(angle) * radius + Math.sin(angle + Math.PI/2) * parallelOffset;
        laser.rotation = angle + Math.PI / 2;
        laser.velocityNSX = Math.cos(angle) * GAME_CONFIG.BULLET_SPEED;
        laser.velocityNSY = Math.sin(angle) * GAME_CONFIG.BULLET_SPEED;
        laser.isPiercing = isPiercing;

        this.bulletsGroup.add(laser);
    }

    updateExtraShips() {
        const a = this.activePowerUp;
        this.extraShips[0].setVisible(a === POWERUP_TYPES.TRIPLE_SHIP); this.extraShips[1].setVisible(a === POWERUP_TYPES.TRIPLE_SHIP);
        this.extraShips[2].setVisible(a === POWERUP_TYPES.DOUBLE_SHIP);
    }

    handleMeteorSpawning(time) {
        if (window.isMultiplayer || this.waveIntermissionActive || time < this.nextSpawnTime) return;

        this.spawnMeteoroid();
        // from wave 6 on, meteorites sometimes come in pairs, more often as the waves climb
        if (this.level >= 6 && Math.random() < Math.min(.45, (this.level - 5) * .05)) this.spawnMeteoroid();
        const interval = GAME_CONFIG.SPAWN_INTERVAL - (this.level * 40); // More gradual decrease in spawn interval
        this.nextSpawnTime = time + Math.max(500, interval);            // Hard minimum limit of 500ms between spawns
    }

    spawnMeteoroid() {
        // endless and ever harder: quick icy meteorites join from wave 3, big ones from wave 5, glowing ones from wave 7
        const L = this.level, r = Math.random();
        let type = 'STANDARD';
        if (L >= 7 && r < Math.min(.14, .04 + L * .008)) type = 'EXPLOSIVE';
        else if (L >= 5 && r < Math.min(.32, .16 + L * .012)) type = 'TANK';
        else if (L >= 3 && r < Math.min(.52, .3 + L * .015)) type = 'FAST';
        this.spawnMultiplayerMeteor(type, Phaser.Math.FloatBetween(0, Math.PI * 2));
    }

    spawnMultiplayerMeteor(type, angle) {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        
        let meteor = this.add.graphics();
        
        let size = 24; // Standard size
        let hitPoints = 1;
        let color = 0x594a4a;
        let strokeColor = 0xff5533;
        
        if (type === 'FAST') {
            size = 14;
            color = 0x00ffff; // Cyan
            strokeColor = 0xffffff;
        } else if (type === 'TANK') {
            size = 38;
            hitPoints = 3;
            color = 0x734a12; // Dark brown
            strokeColor = 0xff0000;
        } else if (type === 'EXPLOSIVE') {
            size = 26;
            color = 0xff3300; // Red-orange
            strokeColor = 0xffff00;
        }
        
        meteor.destroy(); meteor = this.add.image(0, 0, METEOR_KEY[type] || 'm_std');
        meteor.setDisplaySize(size * 1.3, size * 1.3); meteor.baseScale = meteor.scaleX; meteor.spin = Phaser.Math.FloatBetween(-.03, .03);
        meteor.rotation = Math.random() * 6.28; meteor.trailColor = type === 'FAST' ? 0x9fe6ff : type === 'EXPLOSIVE' ? 0xffb347 : 0xff8a3a;
        meteor.distanceFromCenter = this.atmosphereRadius;
        meteor.spawnAngle = angle;
        meteor.hitRadius = size / 2;
        meteor.hitPoints = hitPoints;
        meteor.meteorType = type;

        meteor.x = cx + Math.cos(angle) * meteor.distanceFromCenter;
        meteor.y = cy + Math.sin(angle) * meteor.distanceFromCenter;

        this.meteorsGroup.add(meteor);
    }

    physicsSystemUpdate(time) {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        let baseSpeed = GAME_CONFIG.METEOR_BASE_SPEED * this.speedMultiplier;
        if (this.isSlowMoActive) baseSpeed *= 0.5;

        if (this.activePowerUp && time > this.powerUpTimer) this.clearPowerUpState();

        this.bulletsGroup.getChildren().forEach(b => {
            b.x += b.velocityNSX; b.y += b.velocityNSY;
            if (b.x < 0 || b.x > this.scale.width || b.y < 0 || b.y > this.scale.height) {
                this.bulletsGroup.remove(b); b.destroy();
            }
        });

        this.powerUpsGroup.getChildren().forEach(item => {
            item.distanceFromCenter -= 1.5; // Power-ups fall much faster towards the planet (easier to grab)
            item.x = cx + Math.cos(item.angleTrack) * item.distanceFromCenter;
            item.y = cy + Math.sin(item.angleTrack) * item.distanceFromCenter;
            item.setScale((item.baseScale || 1) * (1 + Math.sin(time * 0.01) * 0.15));

            if (item.distanceFromCenter <= this.planetRadius + 12) {
                this.applyPowerUp(item.powerUpType, time);
                this.powerUpsGroup.remove(item); item.destroy();
            }
        });

        this.meteorsGroup.getChildren().forEach(m => {
            let speed = baseSpeed;
            if (m.meteorType === 'FAST') speed *= 1.8;
            else if (m.meteorType === 'TANK') speed *= 0.6;
            else if (m.meteorType === 'EXPLOSIVE') speed *= 0.9;

            m.distanceFromCenter -= speed;
            m.x = cx + Math.cos(m.spawnAngle) * m.distanceFromCenter;
            m.y = cy + Math.sin(m.spawnAngle) * m.distanceFromCenter;
            m.rotation += m.spin || 0;
            if ((m.trailT = (m.trailT || 0) + 1) % 2 === 0) { this.fxTrail.setParticleTint(m.trailColor || 0xff8a3a); this.fxTrail.emitParticleAt(m.x + Math.cos(m.spawnAngle) * m.hitRadius * .7, m.y + Math.sin(m.spawnAngle) * m.hitRadius * .7, 1); }

            if (m.distanceFromCenter <= this.planetRadius + m.hitRadius) {
                if (this.hasOrbitalShield) {
                    let damage = m.meteorType === 'EXPLOSIVE' ? 3 : 1;
                    this.shieldHitPoints -= damage;
                    this.triggerHapticFeedback(100);
                    this.createExplosionEffect(m.x, m.y, 0x00ffcc, 8);
                    this.meteorsGroup.remove(m); m.destroy();
                    if (this.shieldHitPoints <= 0) this.hasOrbitalShield = false;
                } else {
                    this.triggerGameOver();
                }
            }
        });

        this.bulletsGroup.getChildren().forEach(b => {
            this.meteorsGroup.getChildren().forEach(m => {
                if (Phaser.Math.Distance.Between(b.x, b.y, m.x, m.y) < m.hitRadius + 5) {
                    if (!b.isPiercing) { this.bulletsGroup.remove(b); b.destroy(); }
                    
                    if (m.hitPoints && m.hitPoints > 1) {
                        m.hitPoints--;
                        this.createExplosionEffect(b.x, b.y, 0xffaa00, 5);
                        this.triggerHapticFeedback(20);
                        m.setScale((m.baseScale || 1) * (0.8 + 0.2 * (m.hitPoints / 3))); m.setTintFill(0xffffff); this.time.delayedCall(60, () => m.active && m.clearTint());
                    } else {
                        this.processMeteorDestruction(m);
                    }
                }
            });
        });
    }

    processMeteorDestruction(meteor) {
        this.createExplosionEffect(meteor.x, meteor.y, 0xffaa00, meteor.hitRadius);
        this.triggerHapticFeedback(40);

        if (meteor.meteorType === 'EXPLOSIVE') {
            this.meteorsGroup.getChildren().forEach(target => {
                if (target !== meteor && Phaser.Math.Distance.Between(meteor.x, meteor.y, target.x, target.y) < 100) {
                    this.time.delayedCall(40, () => this.processMeteorDestruction(target));
                }
            });
            this.createExplosionEffect(meteor.x, meteor.y, 0xff3300, 20);
        }

        if (this.isExplosiveActive) {
            this.meteorsGroup.getChildren().forEach(target => {
                if (target !== meteor && Phaser.Math.Distance.Between(meteor.x, meteor.y, target.x, target.y) < 85) {
                    this.time.delayedCall(30, () => this.processMeteorDestruction(target));
                }
            });
        }

        if (Math.random() < GAME_CONFIG.POWERUP_DROP_CHANCE) {
            this.spawnPowerUpCollectible(meteor.x, meteor.y, meteor.spawnAngle, meteor.distanceFromCenter);
        }

        this.meteorsGroup.remove(meteor); meteor.destroy();
        this.score += 10; this.scoreText.setText(`SCORE: ${this.score}`);
        if (this.score > this.best && (!window.isMultiplayer || window.myRole === 'defender')) { if (!this.bestFlash && this.best > 0) { this.bestFlash = true; this.displayFloatingNotification('New best score!'); } this.best = this.score; saveBest(this.best); this.bestText.setText(`BEST: ${this.best}`); }
        
        this.meteorsDestroyedThisWave++;
        if (this.meteorsDestroyedThisWave >= this.meteorsNeededForNextWave) {
            this.triggerNextWaveIntermission();
        }
    }

    spawnPowerUpCollectible(x, y, angle, distance) {
        const type = Phaser.Math.RND.pick(Object.values(POWERUP_TYPES));
        let item = this.add.image(x, y, 'pu_' + type).setDisplaySize(34, 34);
        item.baseScale = item.scaleX;
        item.angleTrack = angle; item.distanceFromCenter = distance;
        item.powerUpType = type;
        this.powerUpsGroup.add(item);
    }

    applyPowerUp(type, currentTime) {
        this.clearPowerUpState();
        this.activePowerUp = type;
        this.powerUpTimer = currentTime + 7000;
        this.displayFloatingNotification(PU_NAME[type] || type); SFX.power();
        this.triggerHapticFeedback(150);

        this.powerUpStatusText.setText(`POWER: ${(PU_NAME[type] || type).toUpperCase()}`).setFill('#ffcc00');

        if (type === POWERUP_TYPES.OVERDRIVE) this.fireRateModifier = 0.40;
        if (type === POWERUP_TYPES.SHIELD) { this.hasOrbitalShield = true; this.shieldHitPoints = 3; }
        if (type === POWERUP_TYPES.SLOW_MO) this.isSlowMoActive = true;
        if (type === POWERUP_TYPES.EXPLOSIVE) this.isExplosiveActive = true;
        if (type === POWERUP_TYPES.EMP) this.executeEmpShockwave();
        if (type === POWERUP_TYPES.REPULSOR) this.executeRepulsorPush();
        if (type === POWERUP_TYPES.SINGULARITY) this.executeSingularityStrike();
    }

    clearPowerUpState() {
        this.activePowerUp = null; this.fireRateModifier = 1.0;
        this.isSlowMoActive = false; this.isExplosiveActive = false;
        this.powerUpStatusText.setText('SYSTEM: NOMINAL').setFill('#00ffcc');
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.pauseButton.setText('▶');
            this.pauseStartTime = this.time.now;
            
            this.pauseOverlay = this.add.graphics();
            this.pauseOverlay.fillStyle(0x030307, 0.7);
            this.pauseOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
            
            this.pauseText = this.add.text(this.scale.width / 2, this.scale.height / 2, 'GAME PAUSED', { 
                fontSize: '36px', 
                fill: '#00ffcc', 
                fontWeight: 'bold', 
                fontFamily: 'monospace' 
            }).setOrigin(0.5);
            
            this.tweens.pauseAll();
        } else {
            this.pauseButton.setText('⏸');
            
            let pauseDuration = this.time.now - this.pauseStartTime;
            this.nextSpawnTime += pauseDuration;
            this.lastFiredTime += pauseDuration;
            if (this.powerUpTimer > 0) {
                this.powerUpTimer += pauseDuration;
            }
            
            if (this.pauseOverlay) this.pauseOverlay.destroy();
            if (this.pauseText) this.pauseText.destroy();
            
            this.tweens.resumeAll();
        }
    }

    triggerNextWaveIntermission() {
        this.waveIntermissionActive = true;
        this.meteorsDestroyedThisWave = 0;
        this.level++;
        this.speedMultiplier += 0.08; // More gradual speed multiplier ramp-up per wave (was 0.15)
        this.meteorsNeededForNextWave = Math.floor(10 + (this.level * 2));

        this.bulletsGroup.clear(true, true);
        this.meteorsGroup.clear(true, true); // Clear active meteoroids on wave transition

        let banner = this.add.text(this.scale.width / 2, this.scale.height / 2 - 60, `WAVE ${this.level - 1} CLEARED`, { fontSize: '32px', fill: '#00ffcc', fontFamily: 'monospace', fontWeight: 'bold' }).setOrigin(0.5);
        let subBanner = this.add.text(this.scale.width / 2, this.scale.height / 2 - 10, 'PREPARE SYSTEMS', { fontSize: '16px', fill: '#ffffff', fontFamily: 'monospace' }).setOrigin(0.5);

        this.tweens.add({
            targets: [banner, subBanner], alpha: { start: 1, end: 0 }, duration: 600, delay: 2000,
            onComplete: () => {
                banner.destroy(); subBanner.destroy();
                this.waveText.setText(`WAVE: ${this.level}`);
                this.waveIntermissionActive = false;
            }
        });
    }

    executeEmpShockwave() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        
        // Create shockwave graphics object
        let shockwave = this.add.graphics();
        let waveState = { radius: this.planetRadius };
        
        this.tweens.add({
            targets: waveState,
            radius: this.planetRadius + 220, // Expands past the atmosphere
            duration: 900,                    // Expanding in a visual, slow-motion pace
            ease: 'Quad.easeOut',
            onUpdate: () => {
                shockwave.clear();
                // Fade line and fill opacity as it expands
                let progress = (waveState.radius - this.planetRadius) / 220;
                let alpha = 1 - progress;
                
                shockwave.lineStyle(5, 0x00ffff, alpha * 0.9);
                shockwave.fillStyle(0x00ffff, alpha * 0.15);
                shockwave.fillCircle(cx, cy, waveState.radius);
                shockwave.strokeCircle(cx, cy, waveState.radius);
                
                // Destroy meteors as the wave reaches them
                let activeMeteors = [...this.meteorsGroup.getChildren()];
                activeMeteors.forEach(m => {
                    if (m.active && m.distanceFromCenter <= waveState.radius) {
                        this.processMeteorDestruction(m);
                    }
                });
            },
            onComplete: () => {
                shockwave.destroy();
            }
        });
        
        // Subtle screen flash to accompany the explosion
        this.cameras.main.flash(150, 0, 255, 255, false);
    }

    executeRepulsorPush() {
        this.meteorsGroup.getChildren().forEach(m => {
            this.tweens.add({ targets: m, distanceFromCenter: Math.min(this.atmosphereRadius - 15, m.distanceFromCenter + 140), duration: 250 });
        });
    }

    executeSingularityStrike() {
        const cx = this.scale.width / 2; const cy = this.scale.height / 2;
        let h = this.add.graphics().fillStyle(0x000000, 1).lineStyle(3, 0xcc00ff, 1).fillCircle(cx, cy - 130, 35).strokeCircle(cx, cy - 130, 35);
        h.alpha = 0;
        this.tweens.add({
            targets: h, alpha: 0.9, duration: 200, yoyo: true, hold: 2200,
            onStart: () => {
                this.meteorsGroup.getChildren().forEach(m => {
                    if (Phaser.Math.Distance.Between(m.x, m.y, cx, cy - 130) < 220) {
                        this.tweens.add({ targets: m, x: cx, y: cy - 130, distanceFromCenter: 130, duration: 450, onComplete: () => this.processMeteorDestruction(m) });
                    }
                });
            },
            onComplete: () => h.destroy()
        });
    }

    drawShieldLayer() {
        this.shieldGraphics.clear();
        if (this.hasOrbitalShield) {
            const t = this.time.now * .004, r0 = this.planetRadius + 9;
            this.shieldGraphics.lineStyle(12, 0x00ffcc, 0.12).strokeCircle(this.scale.width / 2, this.scale.height / 2, r0);
            this.shieldGraphics.lineStyle(3, 0x7fffe0, 0.55 + 0.25 * Math.sin(t)).strokeCircle(this.scale.width / 2, this.scale.height / 2, r0);
        }
    }

    drawUI(time) {
        this.uiGraphics.clear();
        
        // 1. Draw Wave Progress Bar (Right Side)
        const rx = this.scale.width - 145;
        const ry = 48;
        const rWidth = 120;
        const rHeight = 6;
        
        let waveProgress = Phaser.Math.Clamp(this.meteorsDestroyedThisWave / this.meteorsNeededForNextWave, 0, 1);
        
        // Track background
        this.uiGraphics.fillStyle(0x111125, 1);
        this.uiGraphics.fillRect(rx, ry, rWidth, rHeight);
        this.uiGraphics.lineStyle(1, 0x555577, 0.5);
        this.uiGraphics.strokeRect(rx, ry, rWidth, rHeight);
        
        // Fill track (yellow/orange for wave progress)
        if (waveProgress > 0) {
            this.uiGraphics.fillStyle(0xffcc00, 0.8);
            this.uiGraphics.fillRect(rx + 1, ry + 1, (rWidth - 2) * waveProgress, rHeight - 2);
        }
        
        // 2. Draw Power-up Duration Progress Bar (Left Side)
        if (this.activePowerUp) {
            const lx = 80;
            const ly = 73;
            const lWidth = 150;
            const lHeight = 6;
            
            let remaining = this.powerUpTimer - time;
            let powerProgress = Phaser.Math.Clamp(remaining / 7000, 0, 1);
            
            // Track background
            this.uiGraphics.fillStyle(0x111125, 1);
            this.uiGraphics.fillRect(lx, ly, lWidth, lHeight);
            this.uiGraphics.lineStyle(1, 0x555577, 0.5);
            this.uiGraphics.strokeRect(lx, ly, lWidth, lHeight);
            
            // Fill track (cyan for active power)
            if (powerProgress > 0) {
                this.uiGraphics.fillStyle(0x00ffcc, 0.8);
                this.uiGraphics.fillRect(lx + 1, ly + 1, (lWidth - 2) * powerProgress, lHeight - 2);
            }
        }
    }

    displayFloatingNotification(text) {
        let txt = this.add.text(this.scale.width/2, this.scale.height/2 - 90, text.replace('_',' '), { fontSize: '18px', fill: '#ffcc00', fontWeight: 'bold', fontFamily: 'monospace' }).setOrigin(0.5);
        this.tweens.add({ targets: txt, y: txt.y - 35, alpha: 0, duration: 1100, onComplete: () => txt.destroy() });
    }

    createExplosionEffect(x, y, color, intensity) {
        // a flash, a ring, hot sparks and bits of rock
        const n = Math.min(26, Math.floor(intensity) + 8);
        this.fxBurst.setParticleTint(color); this.fxBurst.explode(n, x, y);
        if (intensity >= 8) this.fxRock.explode(Math.min(14, Math.floor(intensity / 2) + 4), x, y);
        const flash = this.add.image(x, y, 'glow').setTint(0xffffff).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(intensity * 4 + 20, intensity * 4 + 20);
        this.tweens.add({ targets: flash, alpha: 0, scale: flash.scale * 1.6, duration: 260, onComplete: () => flash.destroy() });
        const ring = this.add.graphics(); const st = { r: 4 };
        this.tweens.add({ targets: st, r: intensity * 2.4 + 18, duration: 380, ease: 'Quad.easeOut', onUpdate: (tw) => { ring.clear(); ring.lineStyle(3, color, 1 - tw.progress).strokeCircle(x, y, st.r); }, onComplete: () => ring.destroy() });
        if (intensity >= 8) SFX.boom(intensity > 18);
        if (intensity > 25) this.cameras.main.shake(120, 0.012);
    }

    triggerHapticFeedback(duration) {
        if (window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(duration);
        }
    }

    triggerGameOver() {
        this.isGameOver = true; 
        if (this.pauseButton) this.pauseButton.destroy();
        this.triggerHapticFeedback([300, 100, 300]); 
        this.cameras.main.shake(500, 0.04);

        if (window.isMultiplayer && window.conn) {
            window.conn.send({
                type: 'sync',
                score: this.score,
                level: this.level,
                planetRotation: this.planet.rotation,
                hasShield: false,
                shieldHp: 0,
                powerUp: null,
                powerUpTimer: 0,
                meteorsDestroyed: this.meteorsDestroyedThisWave,
                meteorsNeeded: this.meteorsNeededForNextWave,
                bullets: [],
                meteors: [],
                powerups: []
            });
        }

        this.time.delayedCall(600, () => this.scene.start('GameOverScene', { score: this.score }));
    }
}

// --- SCENE 3: GAME OVER ---
class GameOverScene extends Phaser.Scene {
    constructor() { super({ key: 'GameOverScene' }); }
    
    create(data) {
        const cx = this.scale.width / 2; const cy = this.scale.height / 2;
        ensureArt(this); buildBackdrop(this);
        this.add.text(cx, cy + 40, `BEST SCORE: ${loadBest()}`, { fontSize: '15px', fill: '#ffcc00', fontFamily: 'monospace' }).setOrigin(0.5);
        this.add.text(cx, cy - 60, 'EARTH WAS HIT', { fontSize: '36px', fill: '#ff0055', fontWeight: 'bold', fontFamily: 'monospace' }).setOrigin(0.5);
        this.add.text(cx, cy + 10, `FINAL SCORE: ${data.score || 0}`, { fontSize: '20px', fill: '#ffffff', fontFamily: 'monospace' }).setOrigin(0.5);
        
        if (!window.isMultiplayer || window.myRole === 'defender') {
            const btn = this.add.text(cx, cy + 90, 'REDEPLOY PLANET', { fontSize: '18px', fill: '#00ffcc', backgroundColor: '#111125', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive({ useHandCursor: true });
            btn.on('pointerdown', () => {
                if (window.isMultiplayer && window.conn) {
                    window.conn.send({ type: 'start' });
                }
                this.scene.start('GameScene');
            });
        } else {
            const status = this.add.text(cx, cy + 90, 'WAITING FOR HOST TO REDEPLOY', { fontSize: '16px', fill: '#8888aa', fontFamily: 'monospace' }).setOrigin(0.5);
            
            if (window.conn) {
                window.conn.on('data', (data) => {
                    if (data.type === 'start') {
                        this.scene.start('GameScene');
                    }
                });
            }
        }
    }
}

const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    backgroundColor: '#030307',
    parent: 'game-container',
    scene: [MainMenuScene, GameScene, GameOverScene],
    fps: { target: 60, forceSetTimeOut: true }
};
const game = new Phaser.Game(config);

