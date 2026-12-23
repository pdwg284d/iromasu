// 保存。まず端末(localStorage)に書き、使えるときは本人専用の領域(db)にも控えて他の端末と合わせる。
// clear: {5:{番号:[時刻,秒]}}  prog: {"10-3":{c:マス,h:残りハート,s:秒,t:時刻}}
const SIZES = [5, 10, 15, 20];
const DEFAULTS = { theme: 'sakura', vib: true, power: 2, hearts: true, autox: true, color: true, line: true, sound: false, hint: 'line' };
const store = (() => {
  const K = 'iromasu.', ls = { get(k) { try { return JSON.parse(localStorage.getItem(K + k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); return true } catch { return false } }, del(k) { try { localStorage.removeItem(K + k) } catch { } } };
  const S = { set: { ...DEFAULTS, ...ls.get('set') }, clear: {}, prog: {}, last: ls.get('last'), cloud: 'wait', localOk: ls.set('test', 1) };
  for (const n of SIZES) S.clear[n] = ls.get('clear' + n) || {};
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(K + 'p-')) { const v = ls.get(k.slice(K.length)); if (v) S.prog[k.slice(K.length + 2)] = v } } } catch { }
  let db = null, base = '', busy = false, timer = 0; const queue = new Map(), subs = [];
  const later = (k, fn) => { queue.set(k, fn); clearTimeout(timer); timer = setTimeout(flush, 2500) };
  async function flush() {
    if (!db || busy || !queue.size) return; busy = true;
    for (const [k, fn] of [...queue]) { queue.delete(k); try { await fn(); S.cloud = 'ok' } catch (e) { if (!queue.has(k)) queue.set(k, fn); S.cloud = 'err'; break } }
    busy = false; if (queue.size) { clearTimeout(timer); timer = setTimeout(flush, S.cloud === 'err' ? 20000 : 500) }
  }
  const doc = n => db.doc(base + '/' + n);
  const join = (a, b) => { let ch = false; for (const k in b || {}) if (!a[k] || a[k][0] < b[k][0]) { a[k] = [...b[k]]; ch = true } return ch };
  const okProg = (id, v) => { const [n, i] = id.split('-').map(Number); return SIZES.includes(n) && i >= 0 && i < 9999 && v && typeof v.c === 'string' && v.c.length === n * n && !/[^012]/.test(v.c) };
  const pushClear = n => later('clear' + n, async () => { const s = await doc('clear-' + n).get(); if (s.exists) join(S.clear[n], s.data().d); ls.set('clear' + n, S.clear[n]); await doc('clear-' + n).set({ d: S.clear[n] }) });
  const api = {
    S, onmerge: f => subs.push(f), flush,
    saveSet() { S.set.t = Date.now(); ls.set('set', S.set); later('set', () => doc('settings').set({ ...S.set })) },
    saveLast(id) { S.last = id; ls.set('last', id) },
    saveProg(id, v) { S.prog[id] = v; ls.set('p-' + id, v); later('p-' + id, () => doc('p-' + id).set({ ...v })) },
    dropProg(id) { delete S.prog[id]; ls.del('p-' + id); later('p-' + id, () => doc('p-' + id).delete()) },
    // 引っ越し用の文字列。読み込みは今のデータに足し合わせる（同じ問題は新しいほうを残す）
    async exportText() {
      const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, set: S.set, clear: S.clear, prog: S.prog })); let out = bytes, tag = 'IRO0.';
      if (window.CompressionStream) { out = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); tag = 'IRO1.' }
      let b = ''; for (const x of out) b += String.fromCharCode(x); return tag + btoa(b);
    },
    async importText(text) {
      const m = text.replace(/\s/g, '').match(/^IRO([01])\.([A-Za-z0-9+/=]+)$/); if (!m) throw new Error('format');
      let bytes = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)); if (m[1] === '1') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      const d = JSON.parse(new TextDecoder().decode(bytes)); if (d?.v !== 1) throw new Error('version'); const num = x => Number.isFinite(x) && x >= 0;
      for (const n of SIZES) { const good = {}; for (const [k, v] of Object.entries(d.clear?.[n] || {})) if (/^\d{1,4}$/.test(k) && Array.isArray(v) && num(v[0]) && num(v[1])) good[k] = [v[0], v[1]]; if (join(S.clear[n], good)) { ls.set('clear' + n, S.clear[n]); pushClear(n) } }
      for (const [id, v] of Object.entries(d.prog || {})) { const [n, i] = id.split('-'), c = S.clear[n]?.[i]; if (/^\d+-\d+$/.test(id) && okProg(id, v) && num(v.t) && num(v.s) && num(v.h) && !(c && c[0] >= v.t) && !(S.prog[id]?.t >= v.t)) api.saveProg(id, { c: v.c, h: v.h, s: v.s, t: v.t }) }
      for (const k in DEFAULTS) if (typeof d.set?.[k] === typeof DEFAULTS[k]) S.set[k] = d.set[k]; api.saveSet();
      const last = Object.keys(S.prog).sort((a, b) => S.prog[b].t - S.prog[a].t)[0]; if (last) api.saveLast(last);
    },
    setClear(n, i, secs) { const o = S.clear[n][i]; S.clear[n][i] = [Date.now(), o ? Math.min(o[1], secs) : secs]; ls.set('clear' + n, S.clear[n]); pushClear(n) },
  };
  (async () => {
    try {
      if (!window.claude?.use) { S.cloud = 'none'; return }
      const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]); const uid = d && u && await u.id();
      if (!uid) { S.cloud = 'none'; return }
      base = 'data/users/' + uid; const snap = await d.collection(base).get(); const seen = {};
      for (const x of snap.docs) seen[x.id] = x.data();
      for (const n of SIZES) { const r = seen['clear-' + n]?.d || {}; if (join(S.clear[n], r)) ls.set('clear' + n, S.clear[n]); if (Object.keys(S.clear[n]).some(k => !r[k] || r[k][0] < S.clear[n][k][0])) pushClear(n) }
      for (const k in seen) if (k.startsWith('p-')) { const id = k.slice(2), v = seen[k]; if (okProg(id, v) && (!S.prog[id] || S.prog[id].t < v.t)) { S.prog[id] = { ...v }; ls.set('p-' + id, S.prog[id]) } }
      for (const id in S.prog) { const [n, i] = id.split('-'), c = S.clear[n]?.[i], v = S.prog[id]; if (c && c[0] >= v.t) api.dropProg(id); else if (!seen['p-' + id] || seen['p-' + id].t < v.t) later('p-' + id, () => doc('p-' + id).set({ ...v })) }
      const rs = seen.settings; if (rs && (rs.t || 0) > (S.set.t || 0)) { S.set = { ...DEFAULTS, ...rs }; ls.set('set', S.set) }
      if (!S.last || !S.prog[S.last]) S.last = Object.keys(S.prog).sort((a, b) => S.prog[b].t - S.prog[a].t)[0] || S.last;
      db = d; S.cloud = 'ok'; subs.forEach(f => f()); flush();
    } catch (e) { S.cloud = 'none'; console.warn('cloud save unavailable', e) }
  })();
  return api;
})();
