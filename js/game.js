{
const $ = s => document.querySelector(s), S = store.S;
const D = {}; // 問題データ {n:[{name,lv,sol,pal,art}]}
let T = themeById(S.set.theme), view = 'home', size = 5, page = 0, G = null;
const icon = (id, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24"><use href="#i-${id}"/></svg>`;
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const calm = matchMedia('(prefers-reduced-motion:reduce)');

// ---------- 問題 ----------
async function loadSize(n) {
  if (D[n]) return D[n];
  let rows = window.iroData?.[n]; // アプリ版は暗号を解いた中身から渡される
  if (!rows) { const r = await fetch(`data/p${n}.json`); if (!r.ok) throw new Error(r.status); rows = await r.json() }
  D[n] = rows.map(([name, lv, bits, pal, art]) => {
    const sol = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) sol[i] = parseInt(bits[i >> 2], 16) >> (3 - (i & 3)) & 1;
    return { name, lv, sol, pal: pal.match(/.{6}/g).map(c => '#' + c), art: [...art].map(c => c === '.' ? -1 : parseInt(c, 36)) };
  });
  return D[n];
}
const ready = Promise.all(SIZES.map(loadSize)).then(() => { $('#wait').textContent = ''; drawHome(); if (view === 'list') drawList() })
  .catch(() => { $('#wait').textContent = '問題を読み込めませんでした。通信を確認して開き直してください。' });

function lineClue(sol, n, k, col) { const r = []; let c = null; for (let j = 0; j < n; j++) { const i = col ? j * n + k : k * n + j; if (sol[i]) { if (!c) r.push(c = { cells: [] }); c.cells.push(i) } else c = null } return r }
// 1行ぶんを論理だけで進める（0=不明 1=塗り 2=空き）
function solveLine(st, cl) {
  const n = st.length, k = cl.length, W = k + 1, pre = new Uint8Array((n + 1) * W), suf = new Uint8Array((n + 2) * W), e = [0]; for (let i = 0; i < n; i++) e.push(e[i] + (st[i] === 2)); pre[0] = 1;
  for (let i = 1; i <= n; i++) for (let j = 0; j <= k; j++) { let ok = st[i - 1] !== 1 && pre[(i - 1) * W + j]; if (!ok && j) { const s = i - cl[j - 1]; if (s >= 0 && e[i] === e[s]) ok = s === 0 ? j === 1 : st[s - 1] !== 1 && pre[(s - 1) * W + j - 1] } pre[i * W + j] = ok ? 1 : 0 }
  suf[n * W + k] = 1;
  for (let i = n - 1; i >= 0; i--) for (let j = k; j >= 0; j--) { let ok = st[i] !== 1 && suf[(i + 1) * W + j]; if (!ok && j < k) { const t = i + cl[j]; if (t <= n && e[t] === e[i]) ok = t === n ? j === k - 1 : st[t] !== 1 && suf[(t + 1) * W + j + 1] } suf[i * W + j] = ok ? 1 : 0 }
  const f = new Uint8Array(n), b = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (st[i] !== 1) for (let j = 0; j <= k; j++) if (pre[i * W + j] && suf[(i + 1) * W + j]) { b[i] = 1; break }
  for (let j = 0; j < k; j++) for (let s = 0; s + cl[j] <= n; s++) { const t = s + cl[j]; if (e[t] !== e[s]) continue; const l = s === 0 ? j === 0 : st[s - 1] !== 1 && pre[(s - 1) * W + j], r = t === n ? j === k - 1 : st[t] !== 1 && suf[(t + 1) * W + j + 1]; if (l && r) for (let i = s; i < t; i++) f[i] = 1 }
  return [...st].map((_, i) => f[i] && b[i] ? 0 : f[i] ? 1 : 2);
}

// ---------- 振動と音 ----------
// Android は Vibration API。iPhone の Safari にはこれがないので、盤面に重ねた透明なスイッチ部品(#sw)の
// 「カチッ」を使う。タップは標準動作で鳴り、なぞっている間はスイッチの中央線を指の左右に動かして鳴らす。
const sw = $('#sw'), canVibrate = typeof navigator.vibrate === 'function', hasSwitch = 'switch' in HTMLInputElement.prototype;
let actx = null;
const buzz = ms => { if (S.set.vib && canVibrate) try { navigator.vibrate(ms) } catch { } };
const swipe = { t0: 0, on: false, want: false, flush() { if (this.want) this.tick(); this.want = false }, start() { this.want = false; this.t0 = performance.now(); this.on = sw.checked }, tick() { if (!hasSwitch || canVibrate || !S.set.vib || performance.now() - this.t0 < 230) return; this.on = !this.on; sw.style.transform = `translateX(${this.on ? -600 : 600}%)`; sw.getBoundingClientRect() }, end() { setTimeout(() => sw.style.transform = '', 0) } };
function beep(f, d = .05, w = 0) { if (!S.set.sound) return; try { actx ||= new AudioContext(); actx.resume(); const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + w; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d) } catch { } }
const feel = kind => { const p = [10, 18, 32][S.set.power - 1]; if (kind === 1) { buzz(p); beep(720) } else if (kind === 2) { buzz(Math.round(p * .75)); beep(480) } else if (kind === 'line') { buzz([p, 35, p * 1.5]); beep(980, .09) } else if (kind === 'miss') { buzz([45, 40, 70]); beep(150, .2) } else if (kind === 'done') { buzz([25, 50, 25, 50, 90]);[523, 659, 784, 1047].forEach((f, i) => beep(f, .22, i * .11)) } else { buzz(8) } };
function syncSwitch() { for (const e of [sw, $('#mode')]) e.toggleAttribute('switch', S.set.vib) }

// ---------- 画面の切り替え ----------
function show(v) { if (view === 'play' && v !== 'play') leave(); view = v; for (const e of document.querySelectorAll('.view')) e.classList.toggle('on', e.id === v); if (v === 'home') drawHome(); if (v === 'list') drawList() }
function applyTheme() {
  T = themeById(S.set.theme); loadFont(T.font); const r = document.documentElement; r.dataset.t = T.id; r.style.colorScheme = T.dk ? 'dark' : 'light';
  const v = themeVars(T); v['--heart'] = ['dark', 'brutal'].includes(T.id) ? T.ink : lumi(hex(T.lv[0])) > 0 && T.id === 'japandi' ? '#a4503c' : T.id === 'neon' ? '#ff2fa0' : '#e0566f'; if (T.id === 'dark') { v['--knob'] = '#121212'; v['--kink'] = '#eee' } else { v['--knob'] = '#fff'; v['--kink'] = '#2b2b2b' }
  for (const k in v) r.style.setProperty(k, v[k]); document.querySelector('meta[name=theme-color]')?.setAttribute('content', T.bg); redraw(); document.fonts?.ready.then(redraw); setTimeout(redraw, 700);
}
const redraw = () => { if (view === 'home') drawHome(); if (view === 'list') drawList(); dirty() };
document.fonts?.addEventListener?.('loadingdone', () => dirty());

function fit(cv, w, h = w) { const d = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); const g = cv.getContext('2d'); g.scale(d, d); return g }
const LOGO = ['01010', '11111', '11111', '01110', '00100'];
function miniBoard(cv, t, w) { // テーマ見本と表紙の小さな盤面
  const g = fit(cv, w), c = w / 6.5, o = c * 1.4;
  LOGO.forEach((r, y) => [...r].forEach((v, x) => { g.fillStyle = t.cell; g.fillRect(o + x * c, o + y * c, c, c) }));
  LOGO.forEach((r, y) => [...r].forEach((v, x) => v === '1' ? paintCell(g, t, o + x * c, o + y * c, c, mix(hex(t.f1), hex(t.f2), y / 4)) : paintX(g, t, o + x * c, o + y * c, c)));
  g.strokeStyle = t.grid; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(o + i * c, o); g.lineTo(o + i * c, o + 5 * c); g.moveTo(o, o + i * c); g.lineTo(o + 5 * c, o + i * c) } g.stroke(); g.strokeStyle = t.bold; g.lineWidth = 1.5; g.strokeRect(o, o, 5 * c, 5 * c);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${c * .5}px ${themeVars(t)['--font']}`;
  ['2', '4', '4', '4', '2'].forEach((s, i) => { g.fillStyle = t.cb; g.fillRect(o + i * c + 1, o - c * 1.1, c - 2, c * 1.04); g.fillStyle = t.ci; g.fillText(s, o + (i + .5) * c, o - c * .5) });
  ['1 1', '5', '5', '3', '1'].forEach((s, i) => { g.fillStyle = t.cb; g.fillRect(o - c * 1.3, o + i * c + 1, c * 1.24, c - 2); g.fillStyle = t.ci; g.fillText(s, o - c * .68, o + (i + .55) * c) });
}
function artTo(cv, n, p, w, prog) { const g = fit(cv, w), c = w / n; if (prog) { g.fillStyle = T.cell; g.fillRect(0, 0, w, w) } for (let i = 0; i < n * n; i++) { if (prog ? prog[i] !== '1' : p.art[i] < 0) continue; g.fillStyle = prog ? rgb(mix(hex(T.f1), hex(T.f2), Math.floor(i / n) / n)) : p.pal[p.art[i]]; g.fillRect((i % n) * c, Math.floor(i / n) * c, c + .4, c + .4) } }

const total = n => D[n]?.length || 500; // 問題を足すとここも増える
function drawHome() {
  const w = $('#logo').clientWidth; if (w) miniBoard($('#logo'), T, w);
  $('#levels').innerHTML = SIZES.map((n, i) => { const c = Object.keys(S.clear[n]).length; return `<button class="card lvl" data-size="${n}" style="--c:${T.lv[i]}"><i class="chip"></i><b>${n}×${n}</b><span>${c} / ${total(n)} クリア</span><div class="bar2"><i style="width:${c / total(n) * 100}%"></i></div></button>` }).join('');
  const id = S.last, pr = id && S.prog[id], b = $('#cont'); b.hidden = !(pr && D[id.split('-')[0]]);
  if (!b.hidden) { const [n, i] = id.split('-').map(Number); artTo(b.querySelector('canvas'), n, D[n][i], 54, pr.c); b.querySelector('b').textContent = '続きから'; b.querySelector('span').textContent = `${n}×${n} No.${i + 1}　${fmt(pr.s)}` }
}
const PER = 50, pages = () => Math.ceil(total(size) / PER);
function drawList() {
  if (!D[size]) return; const c = S.clear[size]; $('#ltitle').textContent = `${size}×${size}`; const s = document.createElement('small'); s.textContent = `${Object.keys(c).length} / ${total(size)} クリア`; $('#ltitle').append(s);
  $('#lpage').textContent = `${page * PER + 1}〜${Math.min(total(size), page * PER + PER)}`;
  const box = $('#tiles'); box.textContent = '';
  for (let i = page * PER; i < Math.min(total(size), (page + 1) * PER); i++) { const p = D[size][i], id = size + '-' + i, b = document.createElement('button'); b.className = 'card tile'; b.dataset.p = i;
    const cv = c[i] || S.prog[id] ? b.appendChild(document.createElement('canvas')) : null, em = document.createElement('em');
    if (cv) { artTo(cv, size, p, 60, c[i] ? null : S.prog[id].c); em.textContent = c[i] ? p.name : `${i + 1} 途中`; b.append(em); b.setAttribute('aria-label', `${i + 1}番 ${c[i] ? p.name + ' クリア済み' : '途中'}`) }
    else { const nb = document.createElement('b'); nb.textContent = i + 1; const l = document.createElement('span'); l.className = 'lv'; l.innerHTML = [1, 2, 3, 4, 5].map(k => `<i class="${k <= p.lv ? 'on' : ''}"></i>`).join(''); b.append(nb, l); b.setAttribute('aria-label', `${i + 1}番 むずかしさ${p.lv}`) }
    box.append(b) }
}
function jump(from) { const c = S.clear[size]; for (let k = 0; k < total(size); k++) { const i = (from + k) % total(size); if (!c[i]) return i } return -1 }

// ---------- 盤面 ----------
const cv = $('#cv'), stage = $('#stage'); let g2 = cv.getContext('2d'), VW = 0, VH = 0, L = {}, raf = 0;
const dirty = () => { raf ||= requestAnimationFrame(frame) };
const maxH = n => ({ 5: 3, 10: 4, 15: 5, 20: 6 })[n];
function open(n, i, again) {
  size = n; page = Math.floor(i / PER); const p = D[n][i], id = n + '-' + i, sv = again ? null : S.prog[id], cleared = !sv && !again && S.clear[n][i];
  G = { n, i, id, p, c: new Uint8Array(n * n), h: sv ? sv.h : maxH(n), s: sv ? sv.s : 0, rows: [], cols: [], hist: [], z: 1, px: 0, py: 0, fin: !!cleared, t0: 0, touched: false, sparks: [], hot: null, flash: [] };
  if (sv) G.c.set([...sv.c].map(Number)); if (cleared) { G.c.set(p.sol); G.s = cleared[1] }
  for (let k = 0; k < n; k++) { G.rows.push(lineClue(p.sol, n, k, false)); G.cols.push(lineClue(p.sol, n, k, true)) }
  G.mr = Math.max(1, ...G.rows.map(r => r.length)); G.mc = Math.max(1, ...G.cols.map(r => r.length));
  $('#mode').checked = false; store.saveLast(id); show('play'); head(); size_(); if (S.set.hearts && !G.fin && G.h <= 0) over();
}
function head() { if (!G) return; const t = $('#ptitle'); t.textContent = `${G.n}×${G.n}　No.${G.i + 1}`; const s = document.createElement('small'); s.id = 'clock'; s.textContent = fmt(G.s); t.append(s);
  $('#hearts').innerHTML = S.set.hearts ? Array.from({ length: maxH(G.n) }, (_, k) => `<svg viewBox="0 0 24 24" class="${k < G.h ? '' : 'off'}"><use href="#i-heart"/></svg>`).join('') : ''; $('#hearts').setAttribute('aria-label', S.set.hearts ? `ハート残り${G.h}` : '');
  $('#play').classList.toggle('fin', G.fin); $('#undo').disabled = !G.hist.length; $('#dname').textContent = G.fin ? G.p.name : ''; $('#dtime').textContent = G.fin ? `クリア　${fmt(G.s)}` : '' }
function size_() { VW = stage.clientWidth; VH = stage.clientHeight; if (!VW || !VH) return; g2 = fit(cv, VW, VH); dirty() }
new ResizeObserver(size_).observe(stage);
function layout() {
  const { n, mr, mc } = G, kr = n > 9 ? .7 : .56, a = mr * kr + .35, b = mc * .74 + .25, c0 = Math.min((VW - 4) / (n + a), (VH - 4) / (n + b), 78), zm = Math.max(1.4, Math.min(5, 62 / c0));
  G.zmax = zm; G.z = Math.max(1, Math.min(zm, G.z)); const c = c0 * G.z, cs = c0 * Math.min(G.z, 1.45), cw = a * cs, ch = b * cs, bw = Math.min(n * c, VW - 4 - cw), bh = Math.min(n * c, VH - 4 - ch);
  const mx = n * c - bw, my = n * c - bh; G.px = Math.max(0, Math.min(mx, G.px)); G.py = Math.max(0, Math.min(my, G.py));
  L = { c0, c, cs, cw, ch, bw, bh, kr, bx: (VW - cw - bw) / 2 + cw, by: (VH - ch - bh) / 2 + ch }; $('#zlabel').textContent = G.z < 1.02 ? '全体' : Math.round(G.z * 100) + '%';
}
function zoomTo(z, x = VW / 2, y = VH / 2) { const o = L.c, ux = (x - L.bx + G.px) / o, uy = (y - L.by + G.py) / o; G.z = z; layout(); G.px = ux * L.c - (x - L.bx); G.py = uy * L.c - (y - L.by); dirty() }
const runDone = (r, col) => { const { n, c } = G, a = r.cells[0], z = r.cells.at(-1), d = col ? n : 1; if (!r.cells.every(i => c[i] === 1)) return false;
  const before = col ? a >= n : a % n > 0, after = col ? z + n < n * n : z % n < n - 1; return !(before && c[a - d] === 1) && !(after && c[z + d] === 1) };
const lineDone = (k, col) => { const { n, c, p } = G; for (let j = 0; j < n; j++) { const i = col ? j * n + k : k * n + j; if ((c[i] === 1) !== !!p.sol[i]) return false } return true };
const fillColor = i => { const { n, p } = G; if (S.set.color && S.set.hearts && p.art[i] >= 0) return visible(p.pal[p.art[i]], T.cell); return mix(hex(T.f1), hex(T.f2), n > 1 ? Math.floor(i / n) / (n - 1) : 0) };

function frame(now) {
  raf = 0; if (view !== 'play' || !G || !VW) return; const g = g2; g.clearRect(0, 0, VW, VH);
  if (G.fin) return drawArt(g, now);
  layout(); const { n, c: st, px, py } = G, { c, cs, cw, ch, bw, bh, bx, by, kr } = L, font = themeVars(T)['--font'];
  const x0 = Math.floor(px / c), x1 = Math.min(n - 1, Math.floor((px + bw - .5) / c)), y0 = Math.floor(py / c), y1 = Math.min(n - 1, Math.floor((py + bh - .5) / c)), hot = S.set.line ? G.hot : null;
  // 盤面
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); g.fillStyle = T.cell; g.fillRect(bx, by, bw, bh);
  if (hot) { g.globalAlpha = .55; g.fillStyle = T.hot; g.fillRect(bx, by + hot[1] * c - py, bw, c); g.fillRect(bx + hot[0] * c - px, by, c, bh); g.globalAlpha = 1 }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x, X = bx + x * c - px, Y = by + y * c - py; if (st[i] === 2) paintX(g, T, X, Y, c) }
  const lines = (step, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n; i += step) { const X = bx + i * c - px, Y = by + i * c - py; g.moveTo(X, by - py); g.lineTo(X, by - py + n * c); g.moveTo(bx - px, Y); g.lineTo(bx - px + n * c, Y) } g.stroke() };
  const after = T.st === 'flat' || T.st === 'dots'; if (!after) lines(1, T.grid, 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * n + x; if (st[i] === 1) paintCell(g, T, bx + x * c - px, by + y * c - py, c, fillColor(i)) }
  if (after) { g.globalAlpha = .75; lines(1, T.grid, 1); g.globalAlpha = 1 } if (n > 5) lines(5, T.bold, 1.6);
  for (const f of G.flash) { const k = (now - f.t) / 420; if (k < 1) { g.globalAlpha = (1 - k) * .55; g.fillStyle = f.bad ? '#ff2b2b' : '#ffffff'; if (f.i !== undefined) g.fillRect(bx + (f.i % n) * c - px, by + Math.floor(f.i / n) * c - py, c, c); else f.col ? g.fillRect(bx + f.k * c - px, by, c, bh) : g.fillRect(bx, by + f.k * c - py, bw, c); g.globalAlpha = 1 } }
  G.flash = G.flash.filter(f => now - f.t < 420); g.restore();
  g.strokeStyle = T.bold; g.lineWidth = 1.8; g.strokeRect(bx, by, bw, bh);
  // 数字
  const fs = Math.max(8, cs * (n > 9 ? .56 : .46)); g.font = `700 ${fs}px ${font}`; g.textBaseline = 'middle'; g.textAlign = 'center'; const rad = Math.min(T.r / 3, c * .16);
  g.save(); g.beginPath(); g.rect(bx - 1, 0, bw + 2, by); g.clip();
  for (let x = x0; x <= x1; x++) { const X = bx + x * c - px, on = hot && hot[0] === x; g.fillStyle = on ? T.hot : T.cb; rr(g, X + c * .04, by - ch, c * .92, ch - 2, [rad, rad, 0, 0]); g.fill(); g.fillStyle = T.ci; const r = G.cols[x], s = cs * .74;
    if (!r.length) { g.globalAlpha = .25; g.fillText('0', X + c / 2, by - s * .5 - 1) } r.forEach((q, k) => { g.globalAlpha = runDone(q, true) ? .22 : 1; g.fillText(q.cells.length, X + c / 2, by - (r.length - k - .5) * s - 2) }); g.globalAlpha = 1 } g.restore();
  g.save(); g.beginPath(); g.rect(0, by - 1, bx, bh + 2); g.clip();
  for (let y = y0; y <= y1; y++) { const Y = by + y * c - py, on = hot && hot[1] === y; g.fillStyle = on ? T.hot : T.cb; rr(g, bx - cw, Y + c * .04, cw - 2, c * .92, [rad, 0, 0, rad]); g.fill(); g.fillStyle = T.ci; const r = G.rows[y], s = cs * kr;
    if (!r.length) { g.globalAlpha = .25; g.fillText('0', bx - s * .6 - 1, Y + c * .53) } r.forEach((q, k) => { g.globalAlpha = runDone(q, false) ? .22 : 1; g.fillText(q.cells.length, bx - (r.length - k - .5) * s - 4, Y + c * .53) }); g.globalAlpha = 1 } g.restore();
  // なぞっているマスの数
  if (G.count > 1 && hot) { const r = 17, X = Math.max(r, Math.min(VW - r, bx + (hot[0] + .5) * c - px + (hot[0] > n / 2 ? -46 : 46))), Y = Math.max(r, by + (hot[1] + .5) * c - py - 40); g.fillStyle = T.ink; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.fillStyle = T.dk ? '#111' : '#fff'; g.font = `700 16px ${font}`; g.fillText(G.count, X, Y + 1) }
  if (G.flash.length) dirty();
}
function drawArt(g, now) { // クリア後の絵
  const { n, p } = G, w = Math.min(VW * .86, VH * .86, 560), c = w / n, ox = (VW - w) / 2, oy = (VH - w) / 2, dt = G.t0 && !calm.matches ? now - G.t0 : 1e9; let more = false;
  g.fillStyle = T.dk && T.id !== 'victorian' ? '#f4f1ea' : T.cell; rr(g, ox - c * .6, oy - c * .6, w + c * 1.2, w + c * 1.2, Math.min(T.r, 18)); g.fill();
  for (let i = 0; i < n * n; i++) { if (p.art[i] < 0) continue; const x = i % n, y = Math.floor(i / n), k = Math.max(0, Math.min(1, (dt - (x + y) / n * 420) / 240)); if (k < 1) more = true; if (!k) { if (p.sol[i]) { g.globalAlpha = .25; g.fillStyle = p.pal[p.art[i]]; g.fillRect(ox + x * c, oy + y * c, c, c); g.globalAlpha = 1 } continue } const s = c * (k < 1 ? k * (1.35 - .35 * k) : 1) + .5; g.fillStyle = p.pal[p.art[i]]; g.fillRect(ox + (x + .5) * c - s / 2, oy + (y + .5) * c - s / 2, s, s) }
  if (dt < 1900) { more = true; for (const q of G.sparks) { const k = (dt - q.d) / 1100; if (k < 0 || k > 1) continue; const r = q.r * Math.sin(k * Math.PI), X = q.x * VW, Y = q.y * VH - k * 26; g.fillStyle = q.c; g.globalAlpha = .9; g.beginPath(); for (let a = 0; a < 8; a++) { const R = a % 2 ? r * .28 : r, an = a * Math.PI / 4; g.lineTo(X + Math.sin(an) * R, Y - Math.cos(an) * R) } g.fill(); g.globalAlpha = 1 } }
  if (more) dirty();
}

// ---------- 操作 ----------
const cellAt = (x, y) => { const u = Math.floor((x - L.bx + G.px) / L.c), v = Math.floor((y - L.by + G.py) / L.c); return [u, v] };
const inBoard = (x, y) => x >= L.bx && y >= L.by && x < L.bx + L.bw && y < L.by + L.bh;
let P = null; // いまの指の動き
const at = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
function down(x, y, alt) { if (!G || G.fin || G.h <= 0 && S.set.hearts) return; if (!inBoard(x, y)) { P = { pan: 1, x, y }; return } const k = cellAt(x, y); P = { k, last: k, alt, started: false, ch: [] }; G.hot = k; dirty() }
function begin() { const i = P.k[1] * G.n + P.k[0], cur = G.c[i], pen = ($('#mode').checked !== !!P.alt) ? 2 : 1; P.started = true;
  if (cur === 0 || cur === 2 && pen === 1) { /* 塗りモードでは×印を消さず、飛ばして塗る */ P.from = 0; P.to = pen } else if (cur === 1 && S.set.hearts) { P.from = 0; P.to = pen } else { P.from = cur; P.to = 0 } apply(...P.k) }
function apply(x, y) { // 1マス塗る。変わったら true
  const i = y * G.n + x, st = G.c; if (P.stop || st[i] !== P.from) return false; if (P.to === 1 && S.set.hearts && !G.p.sol[i]) return miss(i);
  P.ch.push([i, st[i]]); st[i] = P.to; G.touched = true; feel(P.to || 2); swipe.want = true; if (P.to === 1) lines(x, y); return true }
function lines(x, y) { let hit = false; for (const [k, col] of [[y, false], [x, true]]) if (lineDone(k, col)) { hit = true; G.flash.push({ k, col, t: performance.now() }); if (S.set.autox) for (let j = 0; j < G.n; j++) { const i = col ? j * G.n + k : k * G.n + j; if (G.c[i] === 0) { P?.ch.push([i, 0]); G.c[i] = 2 } } } if (hit) feel('line') }
function miss(i) { G.c[i] = 2; G.h--; G.touched = true; if (P) P.stop = true; G.flash.push({ i, bad: 1, t: performance.now() }); feel('miss'); swipe.want = true; head(); dirty(); if (G.h <= 0) setTimeout(over, 450); return true }
function over() { if (!G || G.fin || G.h > 0) return; const id = G.id; up(true); ask('ハートがなくなりました', 'ハートを戻して続ける', '最初からやり直す', () => { G.h = maxH(G.n); save(); head() }, () => restart(), id) }
function moveTo(x, y) { if (!P || P.pan || P.stop && P.started) return; let [u, v] = cellAt(x, y); const n = G.n; if (!P.axis) { const dx = Math.abs(u - P.k[0]), dy = Math.abs(v - P.k[1]); if (!dx && !dy) return; P.axis = dx >= dy ? 'x' : 'y' }
  if (P.axis === 'x') v = P.k[1]; else u = P.k[0]; u = Math.max(0, Math.min(n - 1, u)); v = Math.max(0, Math.min(n - 1, v)); if (!P.started) begin(); let [a, b] = P.last; while ((a !== u || b !== v) && !P.stop) { a += Math.sign(u - a); b += Math.sign(v - b); apply(a, b); P.last = [a, b] } G.hot = P.last;
  let q = 0; const val = G.c[P.last[1] * n + P.last[0]], step = P.axis === 'x' ? [1, 0] : [0, 1]; if (val) { q = 1; for (const s of [1, -1]) for (let X = P.last[0] + step[0] * s, Y = P.last[1] + step[1] * s; X >= 0 && Y >= 0 && X < n && Y < n && G.c[Y * n + X] === val; X += step[0] * s, Y += step[1] * s) q++ } G.count = q; dirty() }
function up(cancel) { if (!P || !G) return; const q = P; if (!q.pan) { if (!q.started && !cancel) begin(); if (q.ch.length) { G.hist.push(q.ch); if (G.hist.length > 300) G.hist.shift() } } P = null; G.hot = null; G.count = 0; if (!q.pan && q.started) { save(); check(); head() } dirty() }
function check() { if (G.fin) return; for (let i = 0; i < G.c.length; i++) if ((G.c[i] === 1) !== !!G.p.sol[i]) return; G.fin = true; G.t0 = performance.now(); G.sparks = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 9 + Math.random() * 17, d: Math.random() * 800, c: ['#f08a5d', '#e0647d', '#58b7d8', '#d977e6', '#f2c14e'][Math.random() * 5 | 0] })); store.setClear(G.n, G.i, Math.round(G.s)); store.dropProg(G.id); feel('done'); head(); size_() }
function save() { if (!G || G.fin || !G.touched) return; store.saveProg(G.id, { c: [...G.c].join(''), h: G.h, s: Math.round(G.s), t: Date.now() }) }
function leave() { save(); store.flush(); P = null }
function undo() { const h = G?.hist.pop(); if (!h) return; for (const [i, v] of h.reverse()) G.c[i] = v; G.touched = true; save(); head(); dirty(); feel() }
function restart() { const { n, i } = G; store.dropProg(G.id); open(n, i, true) }
function hint() {
  if (!G || G.fin) return; const { n, c, p } = G, ok = c.map((v, i) => v === (p.sol[i] ? 1 : 2) ? v : 0); let best = null;
  for (const col of [false, true]) for (let k = 0; k < n; k++) { const ix = Array.from({ length: n }, (_, j) => col ? j * n + k : k * n + j); if (lineDone(k, col)) continue; const r = solveLine(ix.map(i => ok[i]), (col ? G.cols : G.rows)[k].map(q => q.cells.length)), gain = r.filter((v, j) => v && !ok[ix[j]]).length; if (!best || gain > best.gain) best = { gain, ix, r, k, col } }
  if (!best) return; let t = best.ix; if (S.set.hint === 'one') { const j = best.r.findIndex((v, j) => v === 1 && !ok[t[j]]), j2 = t.findIndex(i => p.sol[i] && c[i] !== 1); t = [t[j >= 0 ? j : j2]] }
  P = { ch: [], started: true }; for (const i of t) { const v = p.sol[i] ? 1 : 2; if (c[i] !== v) { P.ch.push([i, c[i]]); c[i] = v } if (S.set.hint === 'one') G.flash.push({ i, t: performance.now() }) } if (S.set.hint !== 'one') G.flash.push({ k: best.k, col: best.col, t: performance.now() });
  G.touched = true; const seen = new Set(P.ch.map(q => q[0])); for (const i of seen) if (c[i] === 1) for (const [k, col] of [[Math.floor(i / n), false], [i % n, true]]) if (S.set.autox && lineDone(k, col)) for (let j = 0; j < n; j++) { const m = col ? j * n + k : k * n + j; if (!c[m]) { P.ch.push([m, 0]); c[m] = 2 } }
  // 開けた場所が見えるように寄せる
  if (G.z > 1.02) { const i = t[t.length >> 1]; if (t.length === 1 || best.col) G.px = (i % n + .5) * L.c - L.bw / 2; if (t.length === 1 || !best.col) G.py = (Math.floor(i / n) + .5) * L.c - L.bh / 2 }
  feel('line'); up() }

// 指: 標準動作を止めない（止めると iPhone の触感が出ない）。スクロールは CSS の touch-action で防ぐ
let pinch = null;
const two = e => { const [a, b] = [at(e.touches[0]), at(e.touches[1])]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 } };
stage.addEventListener('touchstart', e => { if (!G || G.fin) return; if (e.touches.length === 1) { swipe.start(); down(...at(e.touches[0])) } else if (e.touches.length === 2) { if (P && !P.pan && P.started && P.ch.length) { for (const [i, v] of P.ch.reverse()) G.c[i] = v } P = null; G.hot = null; G.count = 0; pinch = { ...two(e), z: G.z }; dirty() } }, { passive: true });
stage.addEventListener('touchmove', e => { if (!G || G.fin) return; if (pinch && e.touches.length === 2) { const q = two(e); zoomTo(pinch.z * q.d / pinch.d, q.x, q.y); G.px -= q.x - pinch.x; G.py -= q.y - pinch.y; pinch.x = q.x; pinch.y = q.y; dirty(); return } if (pinch || !P) return; const [x, y] = at(e.touches[0]); if (P.pan) { G.px -= x - P.x; G.py -= y - P.y; P.x = x; P.y = y; dirty() } else { moveTo(x, y); swipe.flush() } }, { passive: true });
stage.addEventListener('touchend', e => { if (!e.touches.length) { if (pinch) pinch = null; else up(); swipe.end() } }, { passive: true });
stage.addEventListener('touchcancel', () => { pinch = null; if (P) { if (P.started) up(); else { P = null; if (G) { G.hot = null; G.count = 0 } dirty() } } swipe.end() });
for (const ev of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
stage.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 1) { stage.setPointerCapture(e.pointerId); down(...at(e), e.button === 2) } });
stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !P) return; const [x, y] = at(e); if (P.pan) { G.px -= x - P.x; G.py -= y - P.y; P.x = x; P.y = y; dirty() } else moveTo(x, y) });
stage.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') up() });
stage.addEventListener('wheel', e => { if (!G || G.fin) return; e.preventDefault(); if (e.ctrlKey || e.metaKey) zoomTo(G.z * Math.exp(-e.deltaY / 200), ...at(e)); else { G.px += e.deltaX; G.py += e.deltaY; dirty() } }, { passive: false });
$('#mode').addEventListener('change', () => feel());
addEventListener('keydown', e => { if (view !== 'play' || document.querySelector('dialog[open]')) return; if (e.key === 'x') $('#mode').click(); if (e.key === 'z') undo(); if (e.key === 'h') hint() });

// ---------- 設定 ----------
function ask(t, y, n, fy, fn) { const d = $('#d-ask'); $('#askt').textContent = t; $('#asky').textContent = y; $('#askn').textContent = n; $('#asky').onclick = () => { d.close(); fy?.() }; $('#askn').onclick = () => { d.close(); fn?.() }; d.oncancel = e => { if (fn) e.preventDefault() }; if (!d.open) d.showModal() }
const OPTS = [['vib', '振動', canVibrate ? '塗るとき、×印を付けるときに震えます' : hasSwitch ? 'iPhoneの触感を使います（本体の設定で「システムの触覚」がオンのとき）' : 'この端末のブラウザは振動に対応していません'], ...(canVibrate ? [['power', '振動の強さ', '', [[1, '弱'], [2, '中'], [3, '強']]]] : []), ['sound', '効果音', '塗ったときに小さな音を鳴らします'], ['hearts', 'ハート', '間違えて塗るとハートが減ります。オフにすると、間違いを知らせずに自由に塗れます'], ['autox', '残りを×印で埋める', '行や列が完成したら、空いたマスに×印を付けます'], ['color', '絵の色で塗る', '塗ったマスに絵の色が出ます。オフか、ハートがオフのときは着せ替えの色です'], ['line', '行と列を目立たせる', 'さわっているマスの行と列に色を付けます'], ['hint', 'ヒントで開く量', '', [['line', '1列'], ['one', '1マス']]]];
// ---------- アプリ版だけ: アイコン選び ----------
// iPhone は「ホーム画面に追加」したときのアイコンを使い続けるので、追加する前に Safari で選ぶ
const appIcon = window.iroIcon, alone = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
function drawIcons() {
  if (!appIcon) return; $('#iconbox').hidden = false; let [m, t] = appIcon.get().split('-');
  $('#iconnow').src = `icons/${m}-${t}.png`; $('#motifs').innerHTML = Object.entries(ICON_MOTIFS).map(([k, v]) => `<button data-motif="${k}" aria-pressed="${k === m}">${v.name}</button>`).join('');
  $('#icons').innerHTML = THEMES.map(q => `<button data-icon="${m}-${q.id}" aria-pressed="${q.id === t}"><img src="icons/${m}-${q.id}.png" width="72" height="72" loading="lazy" alt=""><span>${q.name}</span></button>`).join('');
  $('#iconnote').textContent = alone ? 'ホーム画面のアイコンは、追加したときの絵のまま変わりません。変えるには、先に下の「セーブデータをコピー」を押し、Safariでこのゲームのページを開いてアイコンを選び、もう一度ホーム画面に追加してください。そのあと新しいアプリでセーブデータを読み込みます。' : '選んでから、Safariの共有ボタンで「ホーム画面に追加」を押すと、この絵のアイコンになります。';
}
$('#iconbox').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [m, t] = appIcon.get().split('-'); appIcon.set(b.dataset.icon || `${b.dataset.motif}-${t}`); drawIcons(); feel() });
function drawOpts() { $('#opts').innerHTML = OPTS.map(([k, t, s, c]) => `<div class="opt"><span id="o-${k}">${t}<small>${s}</small></span>${c ? `<div class="seg">${c.map(([v, l]) => `<button data-opt="${k}" data-v="${v}" aria-pressed="${String(S.set[k]) === String(v)}">${l}</button>`).join('')}</div>` : `<div class="tg"><input type="checkbox" switch id="c-${k}" data-opt="${k}" aria-labelledby="o-${k}" ${S.set[k] ? 'checked' : ''}><i></i></div>`}</div>`).join('');
  $('#savenote').textContent = S.cloud === 'ok' ? '1マスごとに自動で保存しています。同じClaudeアカウントで開けば、スマホとタブレットのどちらでも続きから遊べます。' : S.localOk ? '1マスごとに、この端末のブラウザへ自動で保存しています。' : 'このブラウザでは保存できません。プライベートブラウズを切って開き直してください。' }
function drawThemes() { const box = $('#themes'); if (!box.children.length) for (const t of THEMES) { const b = document.createElement('button'); b.className = 'th'; b.dataset.theme = t.id; const v = themeVars(t); delete v['--font']; for (const k in v) b.style.setProperty(k, v[k]); const c = document.createElement('canvas'), d = document.createElement('div'), n = document.createElement('b'), s = document.createElement('span'); n.textContent = t.name; s.textContent = t.note; d.append(n, s); b.append(c, d); box.append(b); miniBoard(c, t, 92) } for (const b of box.children) { b.setAttribute('aria-pressed', b.dataset.theme === T.id); b.style.setProperty('--sel', T.ac) } }
function settings(top) { drawOpts(); drawIcons(); if (window.iroApp) { $('#verbox').hidden = false; $('#vernote').textContent = `バージョン ${iroApp.version}` } drawThemes(); const d = $('#d-set'); if (!d.open) d.showModal(); d.querySelector('.scroll').scrollTop = top ? 0 : $('#opts').previousElementSibling.offsetTop - $('#th-h').offsetTop }
$('#opts').addEventListener('click', e => { const b = e.target.closest('button[data-opt]'); if (b) setOpt(b.dataset.opt, b.dataset.opt === 'power' ? +b.dataset.v : b.dataset.v), drawOpts() });
$('#opts').addEventListener('change', e => { if (e.target.dataset.opt) setOpt(e.target.dataset.opt, e.target.checked) });
function setOpt(k, v) { S.set[k] = v; store.saveSet(); syncSwitch(); feel(1); if (G) { if (k === 'hearts' && v && !G.fin) { for (let i = 0; i < G.c.length; i++) if (G.c[i] === 1 && !G.p.sol[i]) G.c[i] = 2; G.hist = []; if (G.h <= 0) G.h = maxH(G.n); save(); check() } head() } dirty() }
$('#themes').addEventListener('click', e => { const b = e.target.closest('.th'); if (b) { S.set.theme = b.dataset.theme; store.saveSet(); applyTheme(); drawThemes(); feel() } });

const ACT = { home: () => show('home'), back: () => { page = Math.floor(G.i / PER); show('list') }, settings: () => settings(false), themes: () => settings(true), help: () => $('#d-help').showModal(), close: e => e.closest('dialog').close(), prev: () => { page = (page + pages() - 1) % pages(); drawList(); $('#list .scroll').scrollTop = 0 }, next: () => { page = (page + 1) % pages(); drawList(); $('#list .scroll').scrollTop = 0 },
  jump: () => { const i = jump(page * PER); if (i >= 0) { page = Math.floor(i / PER); drawList(); $(`#tiles [data-p="${i}"]`).scrollIntoView({ block: 'center' }) } }, undo, hint, zin: () => zoomTo(G.z * 1.35), zout: () => zoomTo(G.z / 1.35), fit: () => { G.z = 1; dirty() }, again: () => open(G.n, G.i, true),
  copysave: async () => { const x = $('#mvtext'), box = $('#mvbox'); try { x.value = await store.exportText() } catch { $('#mvmsg').textContent = 'セーブデータを書き出せませんでした。'; return } box.hidden = false; $('#mvgo').hidden = true; x.readOnly = true;
    try { await navigator.clipboard.writeText(x.value); $('#mvmsg').textContent = 'コピーしました。移す先の「セーブデータを読み込む」に貼り付けてください。' } catch { x.focus(); x.select(); $('#mvmsg').textContent = '自動でコピーできませんでした。上の文字をすべて選んでコピーしてください。' } },
  pastesave: () => { const x = $('#mvtext'); $('#mvbox').hidden = false; $('#mvgo').hidden = false; x.readOnly = false; x.value = ''; x.focus(); $('#mvmsg').textContent = 'コピーした文字を貼り付けて「読み込む」を押してください。今の記録は消えず、足し合わされます。' },
  loadsave: async () => { try { await store.importText($('#mvtext').value) } catch { $('#mvmsg').textContent = '読み込めませんでした。文字が全部コピーできているか確かめてください。'; return } $('#mvbox').hidden = true; $('#mvmsg').textContent = '読み込みました。'; applyTheme(); syncSwitch(); drawOpts(); drawThemes(); if (view === 'play') { G.touched = false; show('home') } },
  checkup: async () => { const v = $('#vernote'), t = `バージョン ${iroApp.version}`; v.textContent = t + '　確認しています'; v.textContent = t + '　' + await iroApp.check() },
  reset: () => ask('この問題を最初からやり直しますか？', '最初からやり直す', 'やめる', restart), nextp: () => { const i = jump(G.i + 1); if (i < 0) show('list'); else open(G.n, i) } };
document.addEventListener('click', e => { const a = e.target.closest('[data-act]'); if (a) return ACT[a.dataset.act](a); const z = e.target.closest('[data-size]'); if (z) { size = +z.dataset.size; const i = jump(0); page = i < 0 ? 0 : Math.floor(i / PER); show('list'); $('#list .scroll').scrollTop = 0; return } const p = e.target.closest('[data-p]'); if (p) return open(size, +p.dataset.p); if (e.target.closest('#cont')) { const [n, i] = S.last.split('-').map(Number); open(n, i) } });
for (const d of document.querySelectorAll('dialog.sheet')) d.addEventListener('click', e => { if (e.target === d) d.close() });
$('#mode').addEventListener('touchstart', () => { }, { passive: true });

let tick = 0; setInterval(() => { if (view === 'play' && G && !G.fin && !document.hidden && !document.querySelector('dialog[open]')) { G.s++; const c = $('#clock'); if (c) c.textContent = fmt(G.s); if (++tick % 15 === 0) save() } }, 1000);
addEventListener('visibilitychange', () => { if (document.hidden) { save(); store.flush() } }); addEventListener('pagehide', () => { save(); store.flush() });
addEventListener('resize', () => { if (view === 'home') drawHome() });
store.onmerge(() => { applyTheme(); syncSwitch(); if (view === 'play' && G && !G.touched && !G.fin && S.prog[G.id]?.c) open(G.n, G.i) });
applyTheme(); syncSwitch();
const snap = () => { save(); return { view, size, page, i: G?.i } }, hot = window.claude?.hot; hot?.snapshot?.(snap);
window.iroGame = { snap, busy: () => !!P || !!pinch }; // アプリ版の更新で使う
const resume = d => { if (d?.view && d.view !== 'home') ready.then(() => { size = d.size; page = d.page || 0; d.view === 'play' && D[size] ? open(size, d.i) : show('list') }) };
let back = null; try { back = JSON.parse(sessionStorage.getItem('iromasu.back')); sessionStorage.removeItem('iromasu.back') } catch { }
hot?.ready ? hot.ready(resume) : resume(hot?.data || back);
}
