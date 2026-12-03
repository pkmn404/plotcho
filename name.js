/* ぷろっちょ: ネーム（name / page layout）screen. Runs after the main script and uses window.Plotcho. */
(function(){
'use strict';
const P = window.Plotcho;
if (!P) return;
const { S, $, h } = P;

/* ---------- constants ---------- */
const W = 1000, H = 1414, M = 56, G = 16;      // page units (B5-like ratio), outer margin, gutter
const SW = 3, FS = 26;                           // balloon stroke, balloon font size
const MAX_PANELS = 16;
const INK = '#1A1A1A', SKIN = '#F2F2EF', HAIR = '#5E5E5A';
const BODY = { vw: 40, vh: 100, path: 'M11 23Q20 19 29 23L31 55L27 56L26 97L21 97L20 62L19 62L18 97L13 97L13 56L9 55Z' };
const FACE = { vw: 100, vh: 110, neck: 'M40 84V110M64 84V110', face: 'M22 48Q22 12 52 12Q82 12 80 50Q78 82 52 88Q26 84 22 48Z', hair: 'M20 46Q18 6 52 6Q86 6 82 46Q72 24 52 22Q32 24 20 46Z' };
const SHAPES = [{ id: 'normal', name: '普通' }, { id: 'shout', name: '叫び' }, { id: 'think', name: '心の声' }, { id: 'narr', name: 'ナレ' }];
const INSET = { normal: 0.16, shout: 0.26, think: 0.2, narr: 0.08 };
const PEN = { 1: 3, 2: 6, 3: 12 }, ERASER = 30, PADR = 1.5, ZMAX = 5;
const SVGNS = 'http://www.w3.org/2000/svg';
const I = {
  chevL: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  chevR: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  close: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  help: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 17.2v.1"/></svg>',
  pen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/></svg>',
  save: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 19h14"/></svg>',
  splitV: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 4v16" stroke-dasharray="2 2"/></svg>',
  splitH: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 12h18" stroke-dasharray="2 2"/></svg>',
  undo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  dn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  trash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  eraser: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 20h12"/><path d="M4.5 15.5l9-9a1.5 1.5 0 0 1 2.1 0l3.9 3.9a1.5 1.5 0 0 1 0 2.1L12 20H8.5z"/><path d="M9 11l5 5"/></svg>'
};
const FIG_COLORS = [
  { c: null, name: '色なし' }, { c: '#F2A99B', name: '赤' }, { c: '#F5C98A', name: 'オレンジ' }, { c: '#EEDC7A', name: '黄' },
  { c: '#A9D69A', name: '緑' }, { c: '#9DC0EE', name: '青' }, { c: '#C6AEEA', name: '紫' }, { c: '#F2ADCB', name: 'ピンク' }, { c: '#B9977A', name: '茶' }
];
const POSES = ['front', 'side', 'back'];
function circ(cx, cy, r){ return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z'; }
/* every figure is a list of paths: [d, fill or null, stroke?] in its own box (body 40x100, face 100x110) */
function figParts(f){
  const pose = POSES.includes(f.pose) ? f.pose : 'front', col = f.color || null;
  if (f.kind === 'face'){
    const hair = col || HAIR;
    if (pose === 'side') return [
      ['M44 84V110M62 84V110', null, true],
      ['M30 50Q28 14 58 12Q84 12 85 40L91 53L85 57Q84 80 62 88Q34 86 30 50Z', SKIN, true],
      ['M26 50Q20 6 58 6Q88 6 86 34Q70 22 52 26Q42 32 40 52Q34 60 26 50Z', hair, true],
      ['M44 52Q36 55 41 64', null, true],
      [circ(74, 50, 3), INK, false]];
    if (pose === 'back') return [
      ['M40 84V110M64 84V110', null, true],
      ['M22 48Q22 8 52 8Q82 8 80 50Q78 84 52 88Q26 84 22 48Z', hair, true],
      ['M42 18Q50 50 44 82M62 16Q64 50 58 84', null, true]];
    return [
      [FACE.neck, null, true], [FACE.face, SKIN, true], [FACE.hair, hair, true],
      [circ(58, 54, 3), INK, false], [circ(74, 54, 3), INK, false]];
  }
  const torso = col || SKIN;
  if (pose === 'side') return [
    ['M14 23Q21 19 26 23L27.5 55L23.5 56L23 97L17.5 97L17 56L14 55Z', torso, true],
    ['M21 27Q24 40 22 51', null, true],
    [circ(20, 10, 8), SKIN, true], ['M27.6 8L30.4 11L27.6 12.6', null, true], [circ(25.6, 9, 1.3), INK, false]];
  if (pose === 'back') return [
    [BODY.path, torso, true], ['M20 25V54', null, true], [circ(20, 10, 8), HAIR, true]];
  return [[BODY.path, torso, true], [circ(20, 10, 8), SKIN, true], [circ(24.5, 9, 1.3), INK, false]];
}
function figSvg(f){
  const face = f.kind === 'face', t = f.flip ? ' style="transform:scaleX(-1)"' : '';
  return '<svg viewBox="0 0 ' + (face ? '100 110' : '40 100') + '" preserveAspectRatio="none" aria-hidden="true"' + t + '>' +
    figParts(f).map(([d, fill, st]) => '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (st ? ' stroke="#1A1A1A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"' : '') + '/>').join('') + '</svg>';
}
function iconFig(kind){
  return kind === 'face'
    ? '<svg width="24" height="26" viewBox="0 0 100 110" aria-hidden="true"><path d="' + FACE.face + '" fill="' + SKIN + '" stroke="#1A1A1A" stroke-width="6"/><path d="' + FACE.hair + '" fill="' + HAIR + '" stroke="#1A1A1A" stroke-width="6"/></svg>'
    : '<svg width="12" height="28" viewBox="0 0 40 100" aria-hidden="true"><circle cx="20" cy="10" r="8" fill="' + SKIN + '" stroke="#1A1A1A" stroke-width="4"/><path d="' + BODY.path + '" fill="' + SKIN + '" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round"/></svg>';
}
const ICON_BAL = '<svg width="26" height="22" viewBox="0 0 100 100" aria-hidden="true" style="overflow:visible"><path d="M30 84L10 108L44 90Z" fill="#fff" stroke="#1A1A1A" stroke-width="6"/><path d="M3 50A47 45 0 1 0 97 50A47 45 0 1 0 3 50Z" fill="#fff" stroke="#1A1A1A" stroke-width="6"/></svg>';

/* ---------- state ---------- */
const N = {
  pages: {}, loaded: false, cur: null, sel: null, drawing: false, msg: '',
  listOpen: false, listSel: null, plotOpen: null, drawerOpen: false, curScene: null,
  dragging: false, plotPending: false, dragEndAt: 0, timers: {}, scale: 0.4, pageDraws: new Map(),
  view: { z: 1, x: 0, y: 0 }, gestureAt: 0
};
const uid = (p) => p + P.uid36();
const clone = (o) => JSON.parse(JSON.stringify(o));
const num = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const idOk = (v) => typeof v === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(v);
const Store = () => P.Store;

/* ---------- layout tree ---------- */
function newLeaf(s){ return { t: 'p', id: uid('k'), s: s || 1 }; }
function defaultLayout(){ return { t: 'c', s: 1, k: [newLeaf(1), newLeaf(2), newLeaf(1)] }; }
function rects(node, x, y, w, hh, out){
  if (node.t === 'p'){ out[node.id] = { x, y, w, h: hh }; return out; }
  const n = node.k.length, sum = node.k.reduce((a, c) => a + c.s, 0) || 1;
  if (node.t === 'c'){
    const avail = hh - G * (n - 1); let cy = y;
    node.k.forEach((c) => { const ch = avail * c.s / sum; rects(c, x, cy, w, ch, out); cy += ch + G; });
  } else {
    const avail = w - G * (n - 1); let cx = x + w;
    node.k.forEach((c) => { const cw = avail * c.s / sum; cx -= cw; rects(c, cx, y, cw, hh, out); cx -= G; });
  }
  return out;
}
const pageRects = (page) => rects(page.layout, M, M, W - 2 * M, H - 2 * M, {});
/* the gaps between neighbouring panels, so they can be dragged */
function gutters(node, x, y, w, hh, out){
  out = out || [];
  if (node.t === 'p') return out;
  const n = node.k.length, sum = node.k.reduce((a, c) => a + c.s, 0) || 1;
  if (node.t === 'c'){
    const avail = hh - G * (n - 1); let cy = y;
    node.k.forEach((c, i) => {
      const ch = avail * c.s / sum; gutters(c, x, cy, w, ch, out); cy += ch;
      if (i < n - 1) out.push({ node, i, dir: 'c', x, y: cy, w, h: G, avail, sum });
      cy += G;
    });
  } else {
    const avail = w - G * (n - 1); let cx = x + w;
    node.k.forEach((c, i) => {
      const cw = avail * c.s / sum; cx -= cw; gutters(c, cx, y, cw, hh, out);
      if (i < n - 1) out.push({ node, i, dir: 'r', x: cx - G, y, w: G, h: hh, avail, sum });
      cx -= G;
    });
  }
  return out;
}
function leafOrder(node, out){ out = out || []; if (node.t === 'p') out.push(node.id); else node.k.forEach((c) => leafOrder(c, out)); return out; }
function parentOf(node, target){
  if (node.t === 'p') return null;
  for (const c of node.k){ if (c === target) return node; const r = parentOf(c, target); if (r) return r; }
  return null;
}
function findLeaf(node, id){ if (node.t === 'p') return node.id === id ? node : null; for (const c of node.k){ const r = findLeaf(c, id); if (r) return r; } return null; }
function biggestLeaf(page){ const R = pageRects(page); let best = null, area = -1; for (const [id, r] of Object.entries(R)){ if (r.w * r.h > area){ area = r.w * r.h; best = id; } } return best; }
function panelAt(page, x, y){ const R = pageRects(page); for (const [id, r] of Object.entries(R)) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id; return null; }

/* ---------- geometry ---------- */
function figW(f){ return f.kind === 'face' ? f.h * FACE.vw / FACE.vh : f.h * BODY.vw / BODY.vh; }
function balPath(b){
  const cx = b.x, cy = b.y, rx = b.w / 2, ry = b.h / 2, f = (v) => v.toFixed(1);
  if (b.shape === 'narr') return 'M' + f(cx - rx) + ' ' + f(cy - ry) + 'H' + f(cx + rx) + 'V' + f(cy + ry) + 'H' + f(cx - rx) + 'Z';
  if (b.shape === 'shout'){
    const n = 18; let d = '';
    for (let i = 0; i < n * 2; i++){ const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? 0.74 : 1; d += (i ? 'L' : 'M') + f(cx + rx * r * Math.cos(a)) + ' ' + f(cy + ry * r * Math.sin(a)); }
    return d + 'Z';
  }
  if (b.shape === 'think'){
    const n = 12, pts = [];
    for (let i = 0; i < n; i++){ const a = i * 2 * Math.PI / n; pts.push([cx + rx * 0.86 * Math.cos(a), cy + ry * 0.86 * Math.sin(a)]); }
    let d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
    for (let i = 0; i < n; i++){ const p = pts[i], q = pts[(i + 1) % n], r = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 * 1.1; d += 'A' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(q[0]) + ' ' + f(q[1]); }
    return d + 'Z';
  }
  return 'M' + f(cx - rx) + ' ' + f(cy) + 'A' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(cx + rx) + ' ' + f(cy) + 'A' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(cx - rx) + ' ' + f(cy) + 'Z';
}
function fitFont(b){
  const lines = String(b.text || '').replace(/\r/g, '').split('\n');
  const longest = Math.max(1, ...lines.map((l) => Array.from(l).length));
  const ins = INSET[b.shape] || 0.16, iw = b.w * (1 - ins * 2), ih = b.h * (1 - ins * 2);
  const fs = b.vert ? Math.min(FS, ih / longest, iw / (lines.length * 1.45)) : Math.min(FS, iw / longest, ih / (lines.length * 1.45));
  return Math.max(9, fs * 0.92);
}
function tailPath(b){
  if (!b.tail) return '';
  const rx = b.w / 2, ry = b.h / 2, tx = b.x + b.tail.dx, ty = b.y + b.tail.dy, f = (v) => v.toFixed(1);
  const ang = Math.atan2(b.tail.dy / ry, b.tail.dx / rx), sp = 0.24, k = 0.78;
  const p1 = [b.x + rx * k * Math.cos(ang - sp), b.y + ry * k * Math.sin(ang - sp)];
  const p2 = [b.x + rx * k * Math.cos(ang + sp), b.y + ry * k * Math.sin(ang + sp)];
  return 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'L' + f(tx) + ' ' + f(ty) + 'L' + f(p2[0]) + ' ' + f(p2[1]) + 'Z';
}

/* ---------- pages: data ---------- */
function newPage(){ const now = Date.now(); return { layout: defaultLayout(), figs: [], balloons: [], memos: {}, hasDrawing: false, createdAt: now, updatedAt: now }; }
function pageIds(){
  const ids = Object.keys(N.pages), have = new Set(ids), out = [], seen = new Set();
  for (const id of (S.work && S.work.pageOrder) || []) if (have.has(id) && !seen.has(id)){ out.push(id); seen.add(id); }
  return out.concat(ids.filter((id) => !seen.has(id)).sort((a, b) => (N.pages[a].createdAt || 0) - (N.pages[b].createdAt || 0)));
}
function setPageOrder(ids){ S.work = Object.assign({}, S.work, { pageOrder: ids.slice() }); P.touchWork(); }
const curPage = () => (N.cur && N.pages[N.cur]) || null;
function writePage(pid){
  clearTimeout(N.timers[pid]); delete N.timers[pid];
  const pg = N.pages[pid]; if (!pg || !S.workId) return;
  Store().setPage(S.workId, pid, clone(pg)).catch(P.onWriteErr);
}
function savePage(pid, now){
  const pg = N.pages[pid]; if (!pg) return;
  pg.updatedAt = Date.now();
  clearTimeout(N.timers[pid]);
  if (now) writePage(pid); else N.timers[pid] = setTimeout(() => writePage(pid), 450);
}
function flushPages(){ Object.keys(N.timers).forEach(writePage); }
function onPages(map){
  const next = {}; let changed = !N.loaded;
  for (const [pid, pg] of Object.entries(map)){
    const local = N.pages[pid];
    if (local && (N.timers[pid] || (local.updatedAt || 0) >= (pg.updatedAt || 0))) next[pid] = local;
    else { next[pid] = pg; changed = true; if (local) N.pageDraws.delete(pid); }
  }
  for (const pid of Object.keys(N.timers)) if (!next[pid] && N.pages[pid]) next[pid] = N.pages[pid];
  for (const pid of Object.keys(N.pages)) if (!next[pid]) changed = true;
  N.pages = next; N.loaded = true;
  if (N.cur && !N.pages[N.cur]){ N.cur = null; changed = true; }
  if (S.view !== 'name' || !changed) return;
  if (!pageIds().length){ addPage(); return; }
  if (!N.cur){ N.cur = pageIds()[0]; pad.load(N.cur); }
  renderAll();
}

/* ---------- drawing pad (transparent layer over the page) ---------- */
class Pad {
  constructor(){
    this.cv = document.createElement('canvas'); this.cv.width = W * PADR; this.cv.height = H * PADR; this.cv.className = 'ndraw';
    this.cv.setAttribute('aria-label', 'ページに重ねて描く場所');
    this.g = this.cv.getContext('2d'); this.g.setTransform(PADR, 0, 0, PADR, 0, 0);
    this.base = null; this.strokes = []; this.cur = null; this.ptr = null;
    this.tool = 'pen'; this.size = 2; this.color = INK; this.pid = null; this.dirty = false; this.timer = null; this.loading = false;
    this.cv.addEventListener('pointerdown', (e) => this.down(e));
    this.cv.addEventListener('pointermove', (e) => this.move(e));
    this.cv.addEventListener('pointerup', (e) => this.up(e));
    this.cv.addEventListener('pointercancel', (e) => this.up(e));
  }
  pos(e){ const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  lastClear(){ for (let i = this.strokes.length - 1; i >= 0; i--) if (this.strokes[i].clear) return i; return -1; }
  isBlank(){ const c = this.lastClear(); return (c >= 0 || !this.base) && this.strokes.length - (c + 1) === 0; }
  style(s){ const g = this.g; g.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'; g.strokeStyle = g.fillStyle = s.erase ? '#000' : s.color; g.lineWidth = s.w; g.lineCap = 'round'; g.lineJoin = 'round'; }
  paint(s){
    const g = this.g, p = s.pts; this.style(s);
    if (p.length === 1){ g.beginPath(); g.arc(p[0][0], p[0][1], s.w / 2, 0, Math.PI * 2); g.fill(); }
    else { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  redraw(){
    const g = this.g; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    const c = this.lastClear();
    if (c < 0 && this.base) g.drawImage(this.base, 0, 0, W, H);
    for (let i = c + 1; i < this.strokes.length; i++) this.paint(this.strokes[i]);
  }
  down(e){
    if (!N.drawing || this.ptr !== null || this.loading || !this.pid) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try { this.cv.setPointerCapture(e.pointerId); } catch (err) {}
    this.ptr = e.pointerId;
    const erase = this.tool === 'eraser';
    this.cur = { erase, color: this.color, w: erase ? ERASER : PEN[this.size], pts: [this.pos(e)] };
    this.strokes.push(this.cur); this.paint(this.cur);
  }
  move(e){
    if (e.pointerId !== this.ptr || !this.cur) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const g = this.g; this.style(this.cur);
    for (const ev of (evs.length ? evs : [e])){
      const p = this.pos(ev), pts = this.cur.pts, last = pts[pts.length - 1];
      if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) < 1.2) continue;
      g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); pts.push(p);
    }
    g.globalCompositeOperation = 'source-over';
  }
  up(e){
    if (e.pointerId !== this.ptr) return;
    this.ptr = null; this.cur = null;
    if (this.strokes.length > 160) this.flatten();
    this.changed();
  }
  flatten(){
    const keep = this.strokes.slice(-40);
    this.strokes = this.strokes.slice(0, -40); this.redraw();
    const off = document.createElement('canvas'); off.width = W * PADR; off.height = H * PADR; off.getContext('2d').drawImage(this.cv, 0, 0);
    this.base = this.isBlank() ? null : off; this.strokes = keep; this.redraw();
  }
  cancel(){ if (!this.cur) return; this.strokes.pop(); this.cur = null; this.ptr = null; this.redraw(); }
  undo(){ if (!this.strokes.length) return; this.strokes.pop(); this.redraw(); this.changed(); }
  clear(){ if (this.isBlank()) return; this.strokes.push({ clear: true }); this.redraw(); this.changed(); P.toast('全部消しました。「元に戻す」で戻せます'); }
  changed(){ this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.save(), 1500); if (N.drawing) renderTools(); }
  async save(){
    clearTimeout(this.timer);
    if (!this.dirty || !this.pid || !S.workId) return;
    this.dirty = false;
    const pid = this.pid, wid = S.workId, blank = this.isBlank();
    const url = blank ? null : this.cv.toDataURL('image/png');
    try {
      if (blank) await Store().deletePageDrawing(wid, pid); else await Store().setPageDrawing(wid, pid, url);
      N.pageDraws.set(pid, { src: url });
      const pg = N.pages[pid];
      if (pg && S.workId === wid){ pg.hasDrawing = !blank; savePage(pid, true); }
    } catch (e){ this.dirty = true; P.onWriteErr(e); }
  }
  async load(pid){
    await this.save();
    this.pid = pid; this.base = null; this.strokes = []; this.cur = null; this.ptr = null; this.dirty = false;
    this.redraw();
    const pg = pid && N.pages[pid];
    if (!pg || !pg.hasDrawing) return;
    this.loading = true;
    try {
      const src = await pageDrawingSrc(pid);
      if (src && this.pid === pid){
        await new Promise((res) => { const im = new Image(); im.onload = () => { if (this.pid === pid) this.base = im; res(); }; im.onerror = () => res(); im.src = src; });
        if (this.pid === pid) this.redraw();
      }
    } catch (e){ console.error(e); }
    this.loading = false;
  }
}
const pad = new Pad();
async function pageDrawingSrc(pid){
  const pg = N.pages[pid]; if (!pg || !pg.hasDrawing) return null;
  if (pad.pid === pid && (pad.strokes.length || pad.dirty)) return pad.cv.toDataURL('image/png');
  const hit = N.pageDraws.get(pid); if (hit && hit.src) return hit.src;
  const src = await Store().getPageDrawing(S.workId, pid);
  const ok = typeof src === 'string' && /^data:image\/png;base64,/.test(src) ? src : null;
  N.pageDraws.set(pid, { src: ok });
  return ok;
}

/* ---------- markup ---------- */
const HELP_BTN = '<button class="btn icon help-btn" type="button" data-help aria-label="ヘルプ" title="ヘルプ">' + I.help + '</button>';
const view = document.createElement('section');
view.className = 'view'; view.id = 'name-view'; view.hidden = true;
view.innerHTML =
'<header class="bar">' +
  '<button class="btn link" type="button" id="nm-back" aria-label="作品一覧に戻る">' + I.chevL + '<span class="back-label">作品一覧</span></button>' +
  '<div class="vsep"></div>' +
  '<h1 class="work-title" id="nm-title"></h1>' +
  '<div class="seg modeswitch" role="group" aria-label="画面の切り替え"><button type="button" data-goto-plot aria-pressed="false">プロット</button><button type="button" class="on" aria-pressed="true">ネーム</button></div>' +
  '<div class="grow"></div>' +
  '<div class="sync" data-sync></div>' + HELP_BTN +
  '<button class="btn primary" type="button" id="nm-done" hidden>描き終わる</button>' +
'</header>' +
'<div class="nm-body" id="nm-body">' +
  '<div class="nm-strip" id="nm-strip">' +
    '<button class="btn icon" type="button" id="nm-sprev" aria-label="前のシーンを作業中にする">' + I.chevL + '</button>' +
    '<button class="nm-strip-main" type="button" id="nm-smain" aria-expanded="false" aria-controls="nm-plot"></button>' +
    '<button class="btn icon" type="button" id="nm-snext" aria-label="次のシーンを作業中にする">' + I.chevR + '</button>' +
  '</div>' +
  '<section class="nm-col nm-plot" id="nm-plot" aria-label="プロット">' +
    '<div class="nm-head"><h2>プロット</h2><div class="grow"></div>' +
      '<div class="seg mini" id="nm-bm" role="group" aria-label="見せ方"><button type="button" data-bm="text">文字</button><button type="button" data-bm="pic">絵</button></div>' +
      '<button class="btn icon" type="button" id="nm-plot-close" aria-label="プロットを閉じる">' + I.close + '</button></div>' +
    '<div class="nm-list" id="nm-scenes"></div>' +
    '<div class="nm-foot">タップで全文を表示、長押しで並べ替え</div>' +
  '</section>' +
  '<section class="nm-center" aria-label="ページ">' +
    '<div class="nm-nav">' +
      '<button class="btn icon" type="button" id="nm-prev" aria-label="前のページ">' + I.chevL + '</button>' +
      '<span class="pno" id="nm-pno"></span><span class="meta" id="nm-ptotal"></span>' +
      '<button class="btn icon" type="button" id="nm-next" aria-label="次のページ">' + I.chevR + '</button>' +
      '<div class="grow"></div>' +
      '<button class="btn link" type="button" id="nm-list-btn">ページ一覧</button>' +
      '<button class="btn outline" type="button" id="nm-add-page">＋ページ</button>' +
    '</div>' +
    '<div class="nm-stage" id="nm-stage"></div>' +
  '</section>' +
  '<section class="nm-col nm-tools" id="nm-tools" aria-label="道具"></section>' +
  '<div class="nm-pages" id="nm-pages" hidden>' +
    '<div class="nm-pages-head">' +
      '<button class="btn link" type="button" id="nm-pages-close">' + I.chevL + 'ネームに戻る</button>' +
      '<h2>ページ一覧</h2><span class="meta" id="nm-pages-count"></span><div class="grow"></div>' +
      '<button class="btn quiet" type="button" id="nm-save-all">' + I.save + '全ページを画像で保存</button>' +
      '<button class="btn primary" type="button" id="nm-pages-add">＋ページを追加</button>' +
    '</div>' +
    '<div class="nm-pgrid" id="nm-pgrid"></div>' +
    '<div class="nm-pbar"><span class="meta">長押しで持ち上げて、左右に動かすと順番を入れ替えられます。</span>' +
      '<button class="btn quiet" type="button" id="nm-p-open">このページを開く</button>' +
      '<button class="btn quiet" type="button" id="nm-p-save">画像で保存</button>' +
      '<button class="btn quiet" type="button" id="nm-p-dup">複製</button>' +
      '<button class="btn quiet danger" type="button" id="nm-p-del">削除</button></div>' +
  '</div>' +
'</div>';
document.body.insertBefore(view, $('#modal'));

const helpOv = document.createElement('div');
helpOv.className = 'help-ov'; helpOv.id = 'help-ov'; helpOv.hidden = true;
helpOv.setAttribute('role', 'dialog'); helpOv.setAttribute('aria-modal', 'true'); helpOv.setAttribute('aria-label', 'ヘルプ');
helpOv.innerHTML = '<header class="bar"><h1 class="app-name">ヘルプ</h1><div class="grow"></div><button class="btn primary" type="button" id="help-close">閉じる</button></header><iframe id="help-frame" title="ネームの考え方"></iframe>';
document.body.append(helpOv);

/* ---------- open / close ---------- */
async function openName(){
  await P.leavePlot();
  N.drawing = false; N.listOpen = false; N.drawerOpen = false; N.msg = '';
  P.showView('name');
  if (N.loaded && !pageIds().length) addPage();
  if (!N.cur || !N.pages[N.cur]) N.cur = pageIds()[0] || null;
  if (pad.pid !== N.cur) pad.load(N.cur).then(() => renderPage());
  renderAll();
}
async function leaveName(){
  N.drawing = false;
  await pad.save(); flushPages();
}
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-goto-name],[data-goto-plot],[data-help]');
  if (!t) return;
  if (t.hasAttribute('data-goto-name')){ if (S.workId) openName(); }
  else if (t.hasAttribute('data-goto-plot')){ await leaveName(); P.enterPlot(); }
  else openHelp();
});
$('#nm-back').addEventListener('click', async () => { await leaveName(); P.goWorks(false); });

P.on('open', (wid) => {
  N.pages = {}; N.loaded = false; N.cur = null; N.sel = null; N.drawing = false; N.plotOpen = null; N.pageDraws = new Map();
  N.curScene = P.lsGet('plotcho:nmCur:' + wid) || null;
  P.subs.pages = Store().watchPages(wid, onPages);
});
P.on('close', () => { flushPages(); pad.save(); pad.pid = null; });
P.on('flush', () => { flushPages(); pad.save(); });
P.on('hide', () => { flushPages(); pad.save(); });
P.on('scenes', () => { if (S.view === 'name') renderPlot(); });
P.on('work', () => { if (S.view === 'name'){ renderHeader(); renderPlot(); renderNav(); } });
P.on('boardMode', () => { if (S.view === 'name') renderPlot(); });

/* ---------- help ---------- */
function openHelp(){
  const f = $('#help-frame');
  if (!f.getAttribute('src')) f.setAttribute('src', './help.html');
  helpOv.hidden = false; $('#help-close').focus();
}
$('#help-close').addEventListener('click', () => { helpOv.hidden = true; });
helpOv.addEventListener('keydown', (e) => { if (e.key === 'Escape') helpOv.hidden = true; });

/* ---------- render: everything ---------- */
function renderAll(){
  if (S.view !== 'name') return;
  renderHeader(); renderPlot(); renderNav(); renderPage(); renderTools();
  $('#nm-pages').hidden = !N.listOpen;
  if (N.listOpen) renderPageList();
}
function renderHeader(){
  $('#nm-title').textContent = (S.work && S.work.title) || '（無題の作品）';
  $('#nm-done').hidden = !N.drawing;
}

/* ---------- plot column ---------- */
function renderPlot(){
  if (N.dragging){ N.plotPending = true; return; }
  N.plotPending = false;
  const pic = S.boardMode === 'pic';
  document.querySelectorAll('#nm-bm [data-bm]').forEach((b) => { const on = b.dataset.bm === S.boardMode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  const ids = P.orderedIds(), list = $('#nm-scenes');
  if (N.curScene && !S.scenes[N.curScene]) N.curScene = null;
  list.replaceChildren(...ids.map((id, i) => plotCard(id, i, pic)));
  if (!ids.length) list.append(h('p', { class: 'nm-empty', text: 'まだシーンがありません。プロット画面でシーンを書くと、ここに並びます。' }));
  renderStrip();
  $('#nm-plot').classList.toggle('open', N.drawerOpen);
  $('#nm-smain').setAttribute('aria-expanded', N.drawerOpen ? 'true' : 'false');
}
function plotCard(id, i, pic){
  const s = S.scenes[id], cur = N.curScene === id, open = N.plotOpen === id;
  let frame = null;
  if (pic){
    frame = h('span', { class: 'ncard-frame' });
    if (s.hasDrawing){ const img = h('img', { alt: '' }); P.sceneImage(id, (src) => { if (src){ img.src = src; if (!frame.contains(img)) frame.replaceChildren(img); } }); }
    else frame.textContent = '絵なし';
  }
  const main = h('button', { type: 'button', class: 'ncard-main', 'aria-expanded': open ? 'true' : 'false',
    onclick: () => { if (Date.now() - N.dragEndAt < 400) return; N.plotOpen = open ? null : id; renderPlot(); } },
    h('span', { class: 'ncard-row' },
      h('span', { class: 'ncard-no', text: String(i + 1) }),
      h('span', { class: 'ncard-title', text: s.title || '（タイトルなし）' }),
      cur ? h('span', { class: 'badge', text: '作業中' }) : null),
    frame,
    open ? h('span', { class: 'ncard-body', text: s.body || '（内容はまだありません）' })
         : (pic ? null : h('span', { class: 'ncard-desc', text: s.body || '' })));
  const card = h('div', { class: 'ncard' + (cur ? ' cur' : ''), 'data-id': id }, main);
  if (open) card.append(h('div', { class: 'ncard-act' },
    h('button', { type: 'button', class: 'btn quiet', text: cur ? '作業中の印を外す' : '作業中の印を付ける', onclick: () => setCurScene(cur ? null : id) })));
  return card;
}
function setCurScene(id){
  N.curScene = id;
  if (S.workId) P.lsSet('plotcho:nmCur:' + S.workId, id || '');
  renderPlot();
}
function renderStrip(){
  const ids = P.orderedIds(), id = N.curScene || ids[0], s = id && S.scenes[id], main = $('#nm-smain');
  main.replaceChildren();
  if (!s){ main.append(h('span', { class: 'd', text: 'プロットにシーンがありません' })); return; }
  main.append(
    h('span', { class: 'chip', text: 'プロット ' + (ids.indexOf(id) + 1) }),
    h('span', { class: 't', text: s.title || '（タイトルなし）' }),
    h('span', { class: 'd', text: s.body || '' }),
    h('span', { svg: I.down, style: 'display:flex;color:var(--muted);margin-left:auto' }));
  $('#nm-sprev').disabled = ids.indexOf(id) <= 0; $('#nm-snext').disabled = ids.indexOf(id) >= ids.length - 1;
}
function stepScene(d){ const ids = P.orderedIds(), i = ids.indexOf(N.curScene || ids[0]); const j = Math.min(ids.length - 1, Math.max(0, i + d)); if (ids[j]) setCurScene(ids[j]); }
$('#nm-sprev').addEventListener('click', () => stepScene(-1));
$('#nm-snext').addEventListener('click', () => stepScene(1));
$('#nm-smain').addEventListener('click', () => { N.drawerOpen = !N.drawerOpen; renderPlot(); });
$('#nm-plot-close').addEventListener('click', () => { N.drawerOpen = false; renderPlot(); });
document.querySelectorAll('#nm-bm [data-bm]').forEach((b) => b.addEventListener('click', () => P.setBoardMode(b.dataset.bm)));
function initPlotSort(){
  if (!window.Sortable) return;
  window.Sortable.create($('#nm-scenes'), {
    draggable: '.ncard', animation: 160, delay: 300, delayOnTouchOnly: false, touchStartThreshold: 8,
    forceFallback: true, fallbackOnBody: true, fallbackTolerance: 3,
    ghostClass: 'drag-ghost', chosenClass: 'drag-chosen', fallbackClass: 'drag-lifted', scroll: true, scrollSensitivity: 80,
    onChoose(){ try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {} },
    onStart(){ N.dragging = true; },
    onEnd(ev){
      N.dragging = false;
      if (ev.oldIndex !== ev.newIndex){
        N.dragEndAt = Date.now();
        const ids = Array.from($('#nm-scenes').children).map((el) => el.dataset.id).filter(Boolean);
        S.work = Object.assign({}, S.work, { order: ids });
        P.touchWork(ids);
      }
      renderPlot();
    }
  });
}

/* ---------- page navigation ---------- */
function renderNav(){
  const ids = pageIds(), i = ids.indexOf(N.cur);
  $('#nm-pno').textContent = i >= 0 ? String(i + 1) : '–';
  $('#nm-ptotal').textContent = '／ ' + ids.length + 'ページ';
  $('#nm-prev').disabled = i <= 0; $('#nm-next').disabled = i < 0 || i >= ids.length - 1;
}
async function gotoPage(pid){
  if (!pid || !N.pages[pid]) return;
  await pad.save();
  N.cur = pid; N.sel = null; N.msg = ''; N.view = { z: 1, x: 0, y: 0 };
  renderAll();
  await pad.load(pid); renderPage();
}
function addPage(after){
  if (!S.workId) return null;
  const ids = pageIds(), pid = uid('p'), pg = newPage();
  N.pages[pid] = pg; savePage(pid, true);
  const at = after ? ids.indexOf(after) + 1 : ids.length;
  ids.splice(at < 0 ? ids.length : at, 0, pid);
  setPageOrder(ids);
  N.cur = pid; N.sel = null; N.msg = '';
  pad.load(pid);
  renderAll();
  return pid;
}
$('#nm-prev').addEventListener('click', () => { const ids = pageIds(), i = ids.indexOf(N.cur); if (i > 0) gotoPage(ids[i - 1]); });
$('#nm-next').addEventListener('click', () => { const ids = pageIds(), i = ids.indexOf(N.cur); if (i >= 0 && i < ids.length - 1) gotoPage(ids[i + 1]); });
$('#nm-add-page').addEventListener('click', async () => { await pad.save(); addPage(N.cur); P.toast('3段のページを追加しました'); });

/* ---------- page rendering ---------- */
function svgEl(tag, attrs){ const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
function buildPage(page, opt){
  const w = opt.width, s = w / W, interactive = !!opt.interactive;
  const el = h('div', { class: 'npage' + (interactive ? '' : ' static') + (interactive && N.drawing ? ' drawing' : '') });
  el.style.width = Math.round(w) + 'px'; el.style.height = Math.round(w * H / W) + 'px';
  const R = pageRects(page), order = leafOrder(page.layout);
  const sel = interactive ? N.sel : null;
  order.forEach((pid, idx) => {
    const r = R[pid], on = !!sel && sel.kind === 'panel' && sel.id === pid;
    const pe = h('div', { class: 'npanel' + (on ? ' sel' : ''), 'data-pid': pid });
    Object.assign(pe.style, { left: r.x * s + 'px', top: r.y * s + 'px', width: r.w * s + 'px', height: r.h * s + 'px' });
    if (!interactive) pe.style.borderWidth = Math.max(1, 3 * s) + 'px';
    if (interactive) pe.append(h('button', { type: 'button', class: 'npanel-hit', 'aria-label': 'コマ ' + (idx + 1) + ' を選ぶ', onclick: () => { if (Date.now() - N.gestureAt < 450) return; select('panel', pid); } }));
    if (interactive || w > 200) pe.append(h('span', { class: 'npanel-no', text: String(idx + 1) }));
    page.figs.forEach((f) => {
      if (f.panel !== pid) return;
      const fon = !!sel && sel.kind === 'fig' && sel.id === f.id;
      const fe = h(interactive ? 'button' : 'span', { class: 'nfig' + (fon ? ' sel' : ''), 'aria-label': interactive ? figLabel(f) : null, type: interactive ? 'button' : null, svg: figSvg(f) });
      Object.assign(fe.style, { left: (f.cx - r.x) * s + 'px', top: (f.cy - r.y) * s + 'px', width: figW(f) * s + 'px', height: f.h * s + 'px' });
      if (!interactive) fe.style.borderWidth = '0';
      if (interactive){ fe.addEventListener('pointerdown', (e) => dragFig(e, f.id)); fe.addEventListener('click', () => { if (!N.sel || N.sel.id !== f.id) select('fig', f.id); }); }
      pe.append(fe);
    });
    el.append(pe);
  });
  if (interactive && !N.drawing){
    gutters(page.layout, M, M, W - 2 * M, H - 2 * M).forEach((gt) => {
      const gb = h('button', { type: 'button', class: 'ngut ' + (gt.dir === 'c' ? 'h' : 'v'), 'aria-label': gt.dir === 'c' ? 'コマの境目（上下に引っぱって大きさを変える）' : 'コマの境目（左右に引っぱって大きさを変える）' });
      const pad = 10; // a little wider than the gap so a finger can catch it
      if (gt.dir === 'c') Object.assign(gb.style, { left: gt.x * s + 'px', top: (gt.y * s - pad) + 'px', width: gt.w * s + 'px', height: (gt.h * s + pad * 2) + 'px' });
      else Object.assign(gb.style, { left: (gt.x * s - pad) + 'px', top: gt.y * s + 'px', width: (gt.w * s + pad * 2) + 'px', height: gt.h * s + 'px' });
      gb.addEventListener('pointerdown', (e) => dragGutter(e, gt));
      el.append(gb);
    });
  }
  if (opt.pad) el.append(opt.pad.cv);
  else if (opt.drawingSrc) el.append(h('img', { class: 'ndraw', src: opt.drawingSrc, alt: '' }));
  const svg = svgEl('svg', { class: 'nsvg', viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  page.balloons.forEach((b) => {
    const d = balPath(b), t = tailPath(b);
    svg.append(svgEl('path', { d, fill: '#FFFFFF', stroke: INK, 'stroke-width': SW * 2, 'stroke-linejoin': 'round' }));
    if (t) svg.append(svgEl('path', { d: t, fill: '#FFFFFF', stroke: INK, 'stroke-width': SW, 'stroke-linejoin': 'round' }));
    svg.append(svgEl('path', { d, fill: '#FFFFFF' }));
  });
  el.append(svg);
  page.balloons.forEach((b) => {
    const on = !!sel && sel.kind === 'bal' && sel.id === b.id, ins = INSET[b.shape] || 0.16;
    const be = h(interactive ? 'button' : 'span', { class: 'nbal' + (on ? ' sel' : ''), type: interactive ? 'button' : null, 'aria-label': interactive ? '吹き出し：' + (b.text || '') : null });
    Object.assign(be.style, { left: b.x * s + 'px', top: b.y * s + 'px', width: b.w * s + 'px', height: b.h * s + 'px' });
    if (!interactive) be.style.borderWidth = '0';
    const te = h('span', { class: 'nbal-text', text: b.text || '' });
    Object.assign(te.style, { left: ins * 100 + '%', right: ins * 100 + '%', top: ins * 100 + '%', bottom: ins * 100 + '%', fontSize: fitFont(b) * s + 'px', writingMode: b.vert ? 'vertical-rl' : 'horizontal-tb' });
    be.append(te);
    if (interactive){ be.addEventListener('pointerdown', (e) => dragBal(e, b.id)); be.addEventListener('click', () => { if (!N.sel || N.sel.id !== b.id) select('bal', b.id); }); }
    el.append(be);
  });
  if (interactive && sel && !N.drawing){
    if (sel.kind === 'fig'){
      const f = page.figs.find((x) => x.id === sel.id), r = f && R[f.panel];
      if (f && r){
        const hx = Math.min(f.cx + figW(f) / 2, r.x + r.w - 6), hy = Math.min(f.cy + f.h / 2, r.y + r.h - 6);
        const hd = h('button', { type: 'button', class: 'nhandle', 'aria-label': '大きさを変える' });
        Object.assign(hd.style, { left: hx * s + 'px', top: hy * s + 'px' });
        hd.addEventListener('pointerdown', (e) => dragFigSize(e, f.id));
        el.append(hd);
      }
    } else if (sel.kind === 'bal'){
      const b = page.balloons.find((x) => x.id === sel.id);
      if (b){
        const hd = h('button', { type: 'button', class: 'nhandle', 'aria-label': '吹き出しの大きさを変える' });
        Object.assign(hd.style, { left: (b.x + b.w / 2) * s + 'px', top: (b.y + b.h / 2) * s + 'px' });
        hd.addEventListener('pointerdown', (e) => dragBalSize(e, b.id));
        el.append(hd);
        if (b.tail){
          const th = h('button', { type: 'button', class: 'nhandle tail', 'aria-label': 'しっぽの向きを変える' });
          Object.assign(th.style, { left: (b.x + b.tail.dx) * s + 'px', top: (b.y + b.tail.dy) * s + 'px' });
          th.addEventListener('pointerdown', (e) => dragTail(e, b.id));
          el.append(th);
        }
      }
    }
  }
  return el;
}
function renderPage(){
  if (S.view !== 'name') return;
  const stage = $('#nm-stage'), page = curPage();
  if (!page){
    stage.replaceChildren(h('div', { class: 'nm-empty' }, h('p', { text: N.loaded ? 'ページがありません。' : '読み込み中…' }),
      N.loaded ? h('button', { type: 'button', class: 'btn primary', text: '＋ページを追加', onclick: () => addPage() }) : null));
    return;
  }
  validateSel(page);
  const r = stage.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const fit = Math.max(120, Math.min(r.width - 12, (r.height - 12) * W / H));
  N.fit = fit;
  const v = N.view, w = fit * v.z, hh = w * H / W;
  if (v.z <= 1){ v.z = 1; v.x = (r.width - w) / 2; v.y = (r.height - hh) / 2; }
  else {
    const keep = 80;
    v.x = Math.min(r.width - keep, Math.max(keep - w, v.x));
    v.y = Math.min(r.height - keep, Math.max(keep - hh, v.y));
  }
  N.scale = w / W;
  const el = buildPage(page, { width: w, interactive: true, pad });
  el.style.position = 'absolute'; el.style.left = v.x + 'px'; el.style.top = v.y + 'px'; el.style.transformOrigin = '0 0';
  stage.replaceChildren(el, zoomBar());
}
function zoomBar(){
  const z = N.view.z;
  return h('div', { class: 'nzoom', role: 'group', 'aria-label': '表示の大きさ' },
    h('button', { type: 'button', class: 'nzb', 'aria-label': '縮小', text: '−', disabled: z <= 1 ? true : null, onclick: () => zoomBy(1 / 1.4) }),
    h('span', { class: 'nzv', text: Math.round(z * 100) + '%' }),
    h('button', { type: 'button', class: 'nzb', 'aria-label': '拡大', text: '＋', disabled: z >= ZMAX ? true : null, onclick: () => zoomBy(1.4) }),
    h('button', { type: 'button', class: 'nzb wide', text: '全体', disabled: z <= 1 ? true : null, onclick: resetZoom }));
}
function zoomAt(z, cx, cy){
  const v = N.view, z0 = v.z;
  z = Math.max(1, Math.min(ZMAX, z));
  v.x = cx - (cx - v.x) * z / z0; v.y = cy - (cy - v.y) * z / z0; v.z = z;
  renderPage();
}
function zoomBy(k){ const r = $('#nm-stage').getBoundingClientRect(); zoomAt(N.view.z * k, r.width / 2, r.height / 2); }
function resetZoom(){ N.view = { z: 1, x: 0, y: 0 }; renderPage(); }

/* two fingers on the page (not on a figure or balloon): zoom and move the view */
(function initViewGesture(){
  const stage = $('#nm-stage'), pts = new Map();
  let g = null;
  const local = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const mid = () => { const [a, b] = Array.from(pts.values()); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || !curPage()) return;
    pts.set(e.pointerId, local(e));
    if (pts.size === 2 && !g){
      e.preventDefault(); e.stopPropagation();
      pad.cancel();
      const m = mid(); g = { m0: m, z0: N.view.z, x0: N.view.x, y0: N.view.y, el: stage.querySelector('.npage') };
      N.gestureAt = Date.now();
    }
  }, true);
  stage.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (!g || pts.size < 2 || !g.el) return;
    e.preventDefault();
    const m = mid(), z = Math.max(1, Math.min(ZMAX, g.z0 * m.d / g.m0.d)), k = z / g.z0;
    const nx = m.x - (g.m0.x - g.x0) * k, ny = m.y - (g.m0.y - g.y0) * k;
    g.el.style.transform = 'translate(' + (nx - g.x0) + 'px,' + (ny - g.y0) + 'px) scale(' + k + ')';
    g.next = { z, x: nx, y: ny };
    N.gestureAt = Date.now();
  }, { capture: true, passive: false });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (g){ if (g.next) N.view = g.next; g = null; N.gestureAt = Date.now(); pts.clear(); renderPage(); }
  };
  stage.addEventListener('pointerup', end, true);
  stage.addEventListener('pointercancel', end, true);
  stage.addEventListener('wheel', (e) => {
    if (!curPage()) return;
    const r = stage.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey){ e.preventDefault(); zoomAt(N.view.z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top); }
    else if (N.view.z > 1){ e.preventDefault(); N.view.x -= e.deltaX; N.view.y -= e.deltaY; renderPage(); }
  }, { passive: false });
})();
if (window.ResizeObserver) new ResizeObserver(() => { if (S.view === 'name') renderPage(); }).observe($('#nm-stage'));
function validateSel(page){
  const s = N.sel; if (!s) return;
  const ok = s.kind === 'panel' ? !!findLeaf(page.layout, s.id) : s.kind === 'fig' ? page.figs.some((f) => f.id === s.id) : page.balloons.some((b) => b.id === s.id);
  if (!ok) N.sel = null;
}
function select(kind, id){ N.sel = { kind, id }; N.msg = ''; renderPage(); renderTools(); }

/* ---------- dragging ---------- */
function drag(e, onMove, onEnd, onPinch){
  if (N.drawing) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const sx = e.clientX, sy = e.clientY, s = N.scale, id = e.pointerId; let moved = false, pinch = null, done = false;
  const pts = new Map([[id, { x: sx, y: sy }]]);
  const dist = () => { const [a, b] = Array.from(pts.values()); return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const down2 = (ev) => {
    if (!onPinch || ev.pointerType === 'mouse' || pts.size >= 2 || pts.has(ev.pointerId)) return;
    ev.preventDefault(); ev.stopPropagation();
    pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    pinch = { d0: dist() }; moved = true; onPinch(1, true);
  };
  const mv = (ev) => {
    if (!pts.has(ev.pointerId) || done) return;
    pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch){ ev.preventDefault(); onPinch(dist() / pinch.d0, false); return; }
    if (ev.pointerId !== id) return;
    if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
    moved = true; ev.preventDefault();
    onMove((ev.clientX - sx) / s, (ev.clientY - sy) / s);
  };
  const up = (ev) => {
    if (!pts.has(ev.pointerId) || done) return;
    done = true;
    window.removeEventListener('pointerdown', down2, true);
    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    onEnd(moved);
  };
  window.addEventListener('pointerdown', down2, true);
  window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
function dragGutter(e, gt){
  const page = curPage(); if (!page) return;
  const A = gt.node.k[gt.i], B = gt.node.k[gt.i + 1], sa = A.s, sb = B.s;
  const before = pageRects(page), origin = page.figs.map((f) => ({ f, cx: f.cx, cy: f.cy }));
  const min = 60 / gt.avail * gt.sum;   // keep every panel at least about 60 units
  drag(e, (dx, dy) => {
    let dw = (gt.dir === 'c' ? dy : -dx) / gt.avail * gt.sum;
    dw = Math.max(min - sa, Math.min(sb - min, dw));
    A.s = sa + dw; B.s = sb - dw;
    const after = pageRects(page);
    origin.forEach(({ f, cx, cy }) => {
      const r0 = before[f.panel], r1 = after[f.panel]; if (!r0 || !r1) return;
      f.cx = r1.x + (cx - r0.x) / r0.w * r1.w; f.cy = r1.y + (cy - r0.y) / r0.h * r1.h;
    });
    renderPage();
  }, (moved) => { if (moved) savePage(N.cur); renderPage(); });
}
function dragFig(e, fid){
  const page = curPage(), f = page && page.figs.find((x) => x.id === fid); if (!f) return;
  const ox = f.cx, oy = f.cy;
  if (!N.sel || N.sel.id !== fid){ N.sel = { kind: 'fig', id: fid }; N.msg = ''; renderTools(); }
  let base = f.h;
  drag(e, (dx, dy) => { f.cx = ox + dx; f.cy = oy + dy; renderPage(); }, (moved) => {
    if (moved){
      const pid = panelAt(page, f.cx, f.cy); if (pid && pid !== f.panel) f.panel = pid;
      savePage(N.cur);
    }
    renderPage(); renderTools();
  }, (k, start) => { if (start){ base = f.h; return; } f.h = Math.max(16, Math.min(4000, base * k)); renderPage(); });
  renderPage();
}
function dragFigSize(e, fid){
  const page = curPage(), f = page && page.figs.find((x) => x.id === fid); if (!f) return;
  const oh = f.h, asp = figW(f) / f.h;
  drag(e, (dx, dy) => { f.h = Math.max(16, Math.min(4000, oh + dy + dx / asp)); renderPage(); }, (moved) => { if (moved) savePage(N.cur); renderPage(); renderTools(); });
}
function dragBal(e, bid){
  const page = curPage(), b = page && page.balloons.find((x) => x.id === bid); if (!b) return;
  const ox = b.x, oy = b.y;
  if (!N.sel || N.sel.id !== bid){ N.sel = { kind: 'bal', id: bid }; N.msg = ''; renderTools(); }
  let bw = b.w, bh = b.h;
  drag(e, (dx, dy) => { b.x = ox + dx; b.y = oy + dy; renderPage(); }, (moved) => { if (moved) savePage(N.cur); renderPage(); renderTools(); },
    (k, start) => { if (start){ bw = b.w; bh = b.h; return; } b.w = Math.max(40, Math.min(1400, bw * k)); b.h = Math.max(40, Math.min(1400, bh * k)); renderPage(); });
  renderPage();
}
function dragBalSize(e, bid){
  const page = curPage(), b = page && page.balloons.find((x) => x.id === bid); if (!b) return;
  const ow = b.w, oh = b.h;
  drag(e, (dx, dy) => { b.w = Math.max(40, Math.min(1400, ow + dx * 2)); b.h = Math.max(40, Math.min(1400, oh + dy * 2)); renderPage(); }, (moved) => { if (moved) savePage(N.cur); renderPage(); });
}
function dragTail(e, bid){
  const page = curPage(), b = page && page.balloons.find((x) => x.id === bid); if (!b || !b.tail) return;
  const ox = b.tail.dx, oy = b.tail.dy;
  drag(e, (dx, dy) => { b.tail = { dx: ox + dx, dy: oy + dy }; renderPage(); }, (moved) => { if (moved) savePage(N.cur); renderPage(); });
}

/* ---------- commands ---------- */
function targetPanel(page){
  const s = N.sel;
  if (s && s.kind === 'panel' && findLeaf(page.layout, s.id)) return s.id;
  if (s && s.kind === 'fig'){ const f = page.figs.find((x) => x.id === s.id); if (f && findLeaf(page.layout, f.panel)) return f.panel; }
  if (s && s.kind === 'bal'){ const b = page.balloons.find((x) => x.id === s.id); const p = b && panelAt(page, b.x, b.y); if (p) return p; }
  return biggestLeaf(page);
}
function addFig(kind){
  const page = curPage(); if (!page) return;
  const pid = targetPanel(page), r = pageRects(page)[pid];
  const hh = kind === 'face' ? Math.min(r.h * 0.8, 300) : Math.min(r.h * 0.85, 520);
  const f = { id: uid('f'), panel: pid, kind, cx: r.x + r.w / 2, cy: r.y + r.h / 2, h: Math.max(40, hh), flip: false };
  page.figs.push(f); savePage(N.cur);
  select('fig', f.id);
}
function addBalloon(){
  const page = curPage(); if (!page) return;
  const pid = targetPanel(page), r = pageRects(page)[pid];
  const b = { id: uid('b'), x: r.x + r.w / 2, y: r.y + r.h / 2, w: 130, h: 230, shape: 'normal', vert: true, text: 'セリフ', tail: { dx: 60, dy: 130 } };
  page.balloons.push(b); savePage(N.cur);
  select('bal', b.id);
}
function split(dir){
  const page = curPage(); if (!page || !N.sel || N.sel.kind !== 'panel') return;
  if (leafOrder(page.layout).length >= MAX_PANELS){ N.msg = '1ページのコマは' + MAX_PANELS + 'までにしています。'; renderTools(); return; }
  const node = findLeaf(page.layout, N.sel.id); if (!node) return;
  const parent = parentOf(page.layout, node), nl = newLeaf(1);
  if (parent.t === dir){
    const i = parent.k.indexOf(node), half = node.s / 2;
    node.s = half; nl.s = half; parent.k.splice(i + 1, 0, nl);
  } else {
    const wrap = { t: dir, s: node.s, k: [node, nl] };
    node.s = 1; parent.k[parent.k.indexOf(node)] = wrap;
  }
  savePage(N.cur); select('panel', nl.id);
}
function merge(){
  const page = curPage(); if (!page || !N.sel || N.sel.kind !== 'panel') return;
  if (leafOrder(page.layout).length <= 1){ N.msg = 'これ以上は戻せません。'; renderTools(); return; }
  const node = findLeaf(page.layout, N.sel.id), parent = parentOf(page.layout, node);
  const i = parent.k.indexOf(node), nb = parent.k[i > 0 ? i - 1 : i + 1];
  nb.s += node.s; parent.k.splice(i, 1);
  const heir = leafOrder(nb)[0];
  page.figs.forEach((f) => { if (f.panel === node.id) f.panel = heir; });
  delete page.memos[node.id];
  if (parent.k.length === 1 && parent !== page.layout){
    const gp = parentOf(page.layout, parent), only = parent.k[0];
    only.s = parent.s; gp.k[gp.k.indexOf(parent)] = only;
  }
  savePage(N.cur); select('panel', heir);
}
function moveRow(d){
  const page = curPage(); if (!page || !N.sel || N.sel.kind !== 'panel') return;
  const root = page.layout, i = root.k.findIndex((c) => !!findLeaf(c, N.sel.id)), j = i + d;
  if (i < 0 || j < 0 || j >= root.k.length){ N.msg = d < 0 ? 'いちばん上の段です。' : 'いちばん下の段です。'; renderTools(); return; }
  const before = pageRects(page);
  const t = root.k[i]; root.k[i] = root.k[j]; root.k[j] = t;
  const after = pageRects(page);
  // figures and balloons travel with the panel they sit in
  page.figs.forEach((f) => { const a = before[f.panel], b = after[f.panel]; if (a && b){ f.cx += b.x - a.x; f.cy += b.y - a.y; } });
  page.balloons.forEach((b) => {
    const p = Object.keys(before).find((id) => { const r = before[id]; return b.x >= r.x && b.x <= r.x + r.w && b.y >= r.y && b.y <= r.y + r.h; });
    if (p){ b.x += after[p].x - before[p].x; b.y += after[p].y - before[p].y; }
  });
  savePage(N.cur); renderPage(); renderTools();
}
function selFig(){ const page = curPage(); return page && N.sel && N.sel.kind === 'fig' ? page.figs.find((f) => f.id === N.sel.id) : null; }
function selBal(){ const page = curPage(); return page && N.sel && N.sel.kind === 'bal' ? page.balloons.find((b) => b.id === N.sel.id) : null; }
function bringFront(){
  const page = curPage(); if (!page || !N.sel) return;
  const arr = N.sel.kind === 'fig' ? page.figs : page.balloons, i = arr.findIndex((x) => x.id === N.sel.id);
  if (i >= 0){ arr.push(arr.splice(i, 1)[0]); savePage(N.cur); renderPage(); }
}
function removeSel(){
  const page = curPage(); if (!page || !N.sel) return;
  if (N.sel.kind === 'fig'){ const f = selFig(); page.figs = page.figs.filter((x) => x.id !== N.sel.id); N.sel = f ? { kind: 'panel', id: f.panel } : null; }
  else if (N.sel.kind === 'bal'){ page.balloons = page.balloons.filter((x) => x.id !== N.sel.id); N.sel = null; }
  savePage(N.cur); renderPage(); renderTools();
}

/* ---------- tools column ---------- */
function tb(label, opts){
  opts = opts || {};
  return h('button', { type: 'button', class: 'tb' + (opts.row ? ' row' : '') + (opts.on ? ' on' : '') + (opts.danger ? ' danger' : ''), 'aria-pressed': opts.on == null ? null : (opts.on ? 'true' : 'false'),
    'aria-label': opts.aria || null, disabled: opts.disabled || null, onclick: opts.onclick, svg: opts.svg || null }, opts.svg ? label : null, opts.svg ? null : label);
}
function renderTools(){
  if (S.view !== 'name') return;
  renderHeader();
  const box = $('#nm-tools'), page = curPage();
  if (N.drawing){ box.replaceChildren(drawTools()); return; }
  const place = h('div', { class: 'nm-place' },
    h('span', { class: 'thead', text: '置く（いつでも使えます）' }),
    h('div', { class: 'grid' },
      tb('全身', { row: true, svg: iconFig('body'), onclick: () => addFig('body'), disabled: !page }),
      tb('顔', { row: true, svg: iconFig('face'), onclick: () => addFig('face'), disabled: !page }),
      tb('吹き出し', { row: true, svg: ICON_BAL, onclick: addBalloon, disabled: !page })),
    page ? h('span', { class: 'ntarget', text: 'コマ ' + (leafOrder(page.layout).indexOf(targetPanel(page)) + 1) + ' の真ん中に置かれます（コマをタップすると置き先が変わります）' }) : null);
  const ctx = h('div', { class: 'nm-ctx' });
  if (page) ctx.append(...context(page));
  const foot = h('div', { class: 'nm-tfoot' },
    h('button', { type: 'button', class: 'btn outline', svg: I.pen, onclick: startDrawing, disabled: !page }, '描く'),
    h('button', { type: 'button', class: 'btn primary', svg: I.save, onclick: () => N.cur && savePageImage(N.cur), disabled: !page }, '画像で保存'));
  box.replaceChildren(place, ctx, foot);
}
function context(page){
  const s = N.sel, out = [];
  const msg = N.msg ? h('p', { class: 'tmsg', text: N.msg }) : null;
  if (s && s.kind === 'panel'){
    const no = leafOrder(page.layout).indexOf(s.id) + 1;
    const memo = h('textarea', { id: 'nm-memo', rows: '3', placeholder: 'このコマで何を見せるか' });
    memo.value = page.memos[s.id] || '';
    memo.addEventListener('input', () => { page.memos[s.id] = memo.value; savePage(N.cur); });
    out.push(
      h('span', { class: 'thead', text: 'コマ ' + no + ' を選択中' }),
      h('div', { class: 'tsec' },
        h('span', { class: 'thead', text: 'コマ割り' }),
        h('div', { class: 'tgrid' },
          tb('縦に割る', { svg: I.splitV, onclick: () => split('r') }),
          tb('横に割る', { svg: I.splitH, onclick: () => split('c') }),
          tb('割る前に戻す', { svg: I.undo, onclick: merge })),
        h('div', { class: 'tgrid two' },
          tb('段を上へ', { row: true, svg: I.up, onclick: () => moveRow(-1) }),
          tb('段を下へ', { row: true, svg: I.dn, onclick: () => moveRow(1) })),
        h('p', { class: 'tnote', text: 'コマとコマの間のつまみを引っぱると、コマの大きさを変えられます。' }),
        msg),
      h('div', { class: 'tsec' }, h('label', { class: 'thead', for: 'nm-memo', text: 'コマのメモ（画像には出ません）' }), memo));
    return out;
  }
  const f = selFig();
  if (f){
    const size = h('input', { type: 'range', id: 'nm-fsize', min: '16', max: '1600', step: '1' });
    size.value = String(Math.round(f.h));
    size.addEventListener('input', () => { f.h = Number(size.value); savePage(N.cur); renderPage(); });
    out.push(
      h('span', { class: 'thead', text: figLabel(f) + 'を選択中' }),
      h('p', { class: 'tnote', text: '指でドラッグして動かせます。2本指で広げる・縮めるか、青い四角を引っぱると大きさが変わります。向きは「左右反転」と組み合わせて使えます。' }),
      h('div', { class: 'tsec' }, h('span', { class: 'thead', text: '向き' }),
        h('div', { class: 'tgrid' }, ...POSES.map((ps) => tb(POSE_NAMES[f.kind][ps], { on: (f.pose || 'front') === ps, onclick: () => { f.pose = ps; savePage(N.cur); renderPage(); renderTools(); } })))),
      h('div', { class: 'tsec' }, h('span', { class: 'thead', text: '色（キャラ分け用）' }),
        h('div', { class: 'ncolors', role: 'group', 'aria-label': '色' }, ...FIG_COLORS.map((fc) => h('button', { type: 'button', class: 'ncolor' + ((f.color || null) === fc.c ? ' on' : '') + (fc.c ? '' : ' none'),
          'aria-label': fc.name, 'aria-pressed': (f.color || null) === fc.c ? 'true' : 'false', title: fc.name, style: fc.c ? 'background:' + fc.c : null,
          onclick: () => { f.color = fc.c; savePage(N.cur); renderPage(); renderTools(); } })))),
      h('div', { class: 'tsec' }, h('label', { class: 'thead', for: 'nm-fsize', text: '大きさ' }), size),
      h('div', { class: 'tgrid' },
        tb('左右反転', { onclick: () => { f.flip = !f.flip; savePage(N.cur); renderPage(); } }),
        tb('いちばん前へ', { onclick: bringFront }),
        tb('削除', { danger: true, svg: I.trash, onclick: removeSel })));
    return out;
  }
  const b = selBal();
  if (b){
    const txt = h('textarea', { id: 'nm-btext', rows: '3', placeholder: 'セリフ（改行もできます）' });
    txt.value = b.text || '';
    txt.addEventListener('input', () => { b.text = txt.value; savePage(N.cur); renderPage(); });
    const shapeBtn = (sp) => {
      const prev = { x: 50, y: 50, w: 92, h: 88, shape: sp.id };
      return tb(sp.name, { on: b.shape === sp.id, svg: '<svg width="30" height="24" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + balPath(prev) + '" fill="#fff" stroke="#1A1A1A" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>',
        onclick: () => { b.shape = sp.id; savePage(N.cur); renderPage(); renderTools(); } });
    };
    out.push(
      h('span', { class: 'thead', text: '吹き出しを選択中' }),
      h('div', { class: 'tsec' }, h('label', { class: 'thead', for: 'nm-btext', text: 'セリフ' }), txt),
      h('div', { class: 'tsec' }, h('span', { class: 'thead', text: '形' }), h('div', { class: 'tgrid four' }, ...SHAPES.map(shapeBtn))),
      h('div', { class: 'tsec' }, h('span', { class: 'thead', text: '文字の向き' }),
        h('div', { class: 'tgrid two' },
          tb('縦書き', { on: !!b.vert, onclick: () => setVert(b, true) }),
          tb('横書き', { on: !b.vert, onclick: () => setVert(b, false) }))),
      h('div', { class: 'tsec' }, h('span', { class: 'thead', text: 'しっぽ' }),
        h('div', { class: 'tgrid two' },
          tb('あり', { on: !!b.tail, onclick: () => { if (!b.tail){ b.tail = { dx: b.w * 0.5, dy: b.h * 0.7 }; savePage(N.cur); renderPage(); renderTools(); } } }),
          tb('なし', { on: !b.tail, onclick: () => { b.tail = null; savePage(N.cur); renderPage(); renderTools(); } })),
        b.tail ? h('p', { class: 'tnote', text: '白い丸を動かすと、しっぽの向きと長さが変わります。' }) : null),
      h('p', { class: 'tnote', text: '吹き出しはドラッグで動かせます。2本指で広げる・縮めるか、青い四角で大きさが変わります。コマの枠をまたいで置けます。' }),
      h('div', { class: 'tgrid two' },
        tb('いちばん前へ', { onclick: bringFront }),
        tb('削除', { danger: true, svg: I.trash, onclick: removeSel })));
    return out;
  }
  out.push(h('p', { class: 'tnote', text: 'コマ・人物・吹き出しをタップすると、ここに道具が出ます。' }));
  return out;
}
const POSE_NAMES = { body: { front: '正面', side: '横向き', back: '後ろ姿' }, face: { front: '正面', side: '横顔', back: '後頭部' } };
function figLabel(f){ const k = f.kind === 'face' ? 'face' : 'body'; const ps = POSE_NAMES[k][f.pose || 'front']; return (k === 'face' ? '人物（顔' : '人物（全身') + (ps === '正面' ? '' : '・' + ps) + '）'; }
function setVert(b, v){
  if (!!b.vert === v) return;
  b.vert = v; const a = Math.min(b.w, b.h), c = Math.max(b.w, b.h);
  if (v){ b.w = a; b.h = c; } else { b.w = c; b.h = a; }
  savePage(N.cur); renderPage(); renderTools();
}

/* ---------- drawing mode ---------- */
function startDrawing(){ if (!curPage()) return; N.drawing = true; N.sel = null; renderPage(); renderTools(); }
async function stopDrawing(){ N.drawing = false; await pad.save(); renderPage(); renderTools(); }
$('#nm-done').addEventListener('click', stopDrawing);
function drawTools(){
  const pens = [[1, 6, '細'], [2, 10, '中'], [3, 16, '太']].map(([v, d, l]) => {
    const on = pad.tool === 'pen' && pad.size === v;
    const bt = h('button', { type: 'button', class: 'tbtn' + (on ? ' on' : ''), 'aria-label': 'ペン ' + l, 'aria-pressed': on ? 'true' : 'false', onclick: () => { pad.tool = 'pen'; pad.size = v; renderTools(); } },
      h('span', { class: 'dot', style: 'width:' + d + 'px;height:' + d + 'px;background:' + pad.color }));
    return bt;
  });
  const er = h('button', { type: 'button', class: 'tbtn' + (pad.tool === 'eraser' ? ' on' : ''), 'aria-label': '消しゴム', 'aria-pressed': pad.tool === 'eraser' ? 'true' : 'false', svg: I.eraser, onclick: () => { pad.tool = 'eraser'; renderTools(); } });
  const cols = [['#1A1A1A', '黒'], ['#D9452B', '赤'], ['#2B6BE0', '青']].map(([c, l]) => h('button', { type: 'button', class: 'tbtn' + (pad.color === c ? ' on' : ''), 'aria-label': l, 'aria-pressed': pad.color === c ? 'true' : 'false', onclick: () => { pad.color = c; pad.tool = 'pen'; renderTools(); } }, h('span', { class: 'swatch', style: 'background:' + c })));
  const undo = h('button', { type: 'button', class: 'tbtn', 'aria-label': '元に戻す', svg: I.undo, disabled: pad.strokes.length ? null : true, onclick: () => pad.undo() });
  const clr = h('button', { type: 'button', class: 'tbtn danger', 'aria-label': '全消去', svg: I.trash, disabled: pad.isBlank() ? true : null, onclick: () => pad.clear() });
  return h('div', { style: 'display:contents' },
    h('div', { class: 'nm-place' }, h('span', { class: 'thead', text: '描く（ページ全体に重ねて描けます）' })),
    h('div', { class: 'nm-ctx' },
      h('div', { class: 'ntoolbar', role: 'toolbar', 'aria-label': '描画ツール' }, ...pens, er, h('div', { class: 'tsep' }), ...cols, h('div', { class: 'tsep' }), undo, clr),
      h('p', { class: 'tnote', text: '背景や動きの線などを、コマの線の上から自由に描けます。2本指で拡大・縮小と移動ができます。描いている間は、人物や吹き出しは動かせません。' })),
    h('div', { class: 'nm-tfoot' }, h('button', { type: 'button', class: 'btn primary', text: '描き終わる', onclick: stopDrawing })));
}

/* ---------- page list ---------- */
function openList(){ N.listOpen = true; N.listSel = N.cur; flushPages(); pad.save(); renderAll(); }
function closeList(){ N.listOpen = false; $('#nm-pages').hidden = true; renderAll(); }
$('#nm-list-btn').addEventListener('click', openList);
$('#nm-pages-close').addEventListener('click', closeList);
function renderPageList(){
  const grid = $('#nm-pgrid'), ids = pageIds();
  if (N.listSel && !N.pages[N.listSel]) N.listSel = null;
  $('#nm-pages-count').textContent = ids.length + 'ページ';
  grid.replaceChildren(...ids.map((pid, i) => {
    const on = pid === N.listSel, holder = h('span', {});
    const pageEl = buildPage(N.pages[pid], { width: 150, interactive: false });
    holder.append(pageEl);
    pageDrawingSrc(pid).then((src) => { if (src){ const im = h('img', { class: 'ndraw', src, alt: '' }); const svg = pageEl.querySelector('.nsvg'); pageEl.insertBefore(im, svg); } }).catch(() => {});
    return h('div', { class: 'pthumb' + (on ? ' sel' : ''), 'data-pid': pid },
      h('button', { type: 'button', class: 'pthumb-btn', 'aria-label': (i + 1) + 'ページ目を選ぶ', 'aria-pressed': on ? 'true' : 'false',
        onclick: () => { N.listSel = pid; renderPageList(); }, ondblclick: () => { closeList(); gotoPage(pid); } }, holder),
      h('span', { class: 'pthumb-no', text: (i + 1) + 'ページ' + (pid === N.cur ? '（開いている）' : '') }));
  }));
  ['#nm-p-open', '#nm-p-save', '#nm-p-dup', '#nm-p-del'].forEach((q) => { $(q).disabled = !N.listSel; });
}
function initPageSort(){
  if (!window.Sortable) return;
  window.Sortable.create($('#nm-pgrid'), {
    draggable: '.pthumb', animation: 160, delay: 300, delayOnTouchOnly: false, touchStartThreshold: 8,
    forceFallback: true, fallbackOnBody: true, fallbackTolerance: 3, ghostClass: 'drag-ghost', fallbackClass: 'drag-lifted',
    onEnd(ev){
      if (ev.oldIndex === ev.newIndex) return;
      const ids = Array.from($('#nm-pgrid').children).map((el) => el.dataset.pid).filter(Boolean);
      setPageOrder(ids); renderPageList(); renderNav();
    }
  });
}
$('#nm-pages-add').addEventListener('click', () => { const pid = addPage(N.listSel || N.cur); N.listSel = pid; N.listOpen = true; renderAll(); });
$('#nm-p-open').addEventListener('click', () => { const pid = N.listSel; closeList(); gotoPage(pid); });
$('#nm-p-save').addEventListener('click', () => N.listSel && savePageImage(N.listSel));
$('#nm-p-dup').addEventListener('click', async () => {
  const src = N.listSel && N.pages[N.listSel]; if (!src) return;
  const pid = uid('p'), now = Date.now(), copy = Object.assign(clone(src), { createdAt: now, updatedAt: now });
  N.pages[pid] = copy;
  if (src.hasDrawing){ const d = await pageDrawingSrc(N.listSel); if (d){ await Store().setPageDrawing(S.workId, pid, d); N.pageDraws.set(pid, { src: d }); } else copy.hasDrawing = false; }
  savePage(pid, true);
  const ids = pageIds().filter((x) => x !== pid); ids.splice(ids.indexOf(N.listSel) + 1, 0, pid); setPageOrder(ids);
  N.listSel = pid; renderPageList(); renderNav(); P.toast('ページを複製しました');
});
$('#nm-p-del').addEventListener('click', async () => {
  const pid = N.listSel; if (!pid) return;
  const n = pageIds().indexOf(pid) + 1;
  const r = await P.modal({ title: 'ページを削除', text: n + 'ページ目を削除します。描いた絵も消え、元に戻せません。', buttons: [{ label: 'キャンセル', value: null }, { label: '削除する', value: 'ok', kind: 'dangerfill' }] });
  if (r.value !== 'ok') return;
  clearTimeout(N.timers[pid]); delete N.timers[pid];
  if (pad.pid === pid){ pad.dirty = false; clearTimeout(pad.timer); pad.pid = null; }
  delete N.pages[pid]; N.pageDraws.delete(pid);
  try { await Store().deletePage(S.workId, pid); } catch (e){ P.onWriteErr(e); }
  const ids = pageIds(); setPageOrder(ids);
  if (N.cur === pid){ N.cur = ids[Math.min(n - 1, ids.length - 1)] || null; if (N.cur) pad.load(N.cur); }
  N.listSel = N.cur;
  if (!ids.length){ addPage(); N.listSel = N.cur; }
  renderAll();
});
$('#nm-save-all').addEventListener('click', async () => {
  const ids = pageIds(); if (!ids.length) return;
  P.toast(ids.length + 'ページ分の画像を保存します');
  for (const pid of ids){ await savePageImage(pid, true); await new Promise((r) => setTimeout(r, 700)); }
});

/* ---------- image export ---------- */
const FONT = '"Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
function drawFigure(g, f){
  const face = f.kind === 'face', vw = face ? FACE.vw : BODY.vw, vh = face ? FACE.vh : BODY.vh, sc = f.h / vh, w = vw * sc;
  g.save(); g.translate(f.cx, f.cy); if (f.flip) g.scale(-1, 1); g.translate(-w / 2, -f.h / 2); g.scale(sc, sc);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 2.4 / sc;
  figParts(f).forEach(([d, fill, st]) => { const p = new Path2D(d); if (fill){ g.fillStyle = fill; g.fill(p); } if (st) g.stroke(p); });
  g.restore();
}
const ROT = new Set(['ー', '―', '…', '‥', '〜', '～', '−', '-', '（', '）', '(', ')', '「', '」', '『', '』', '【', '】', '〔', '〕', '＝', '=', '→', '←']);
const SMALLPUNCT = new Set(['、', '。', '，', '．']);
function drawBalloonText(g, b){
  const text = (b.text || '').replace(/\r/g, ''); if (!text) return;
  const ins = INSET[b.shape] || 0.16, iw = b.w * (1 - ins * 2), ih = b.h * (1 - ins * 2), fs = fitFont(b);
  g.fillStyle = INK; g.font = fs + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (b.vert){
    const ch = fs, lh = fs * 1.45, per = Math.max(1, Math.floor(ih / ch + 0.01));
    const cols = [];
    text.split('\n').forEach((line) => { const cs = Array.from(line); if (!cs.length){ cols.push([]); return; } for (let i = 0; i < cs.length; i += per) cols.push(cs.slice(i, i + per)); });
    const rows = Math.max(1, ...cols.map((c) => c.length));
    let x = b.x + (cols.length - 1) * lh / 2;
    const top = b.y - rows * ch / 2;
    cols.forEach((col) => {
      col.forEach((c, i) => {
        const y = top + ch * i + ch / 2;
        if (ROT.has(c)){ g.save(); g.translate(x, y); g.rotate(Math.PI / 2); g.fillText(c, 0, 0); g.restore(); }
        else if (SMALLPUNCT.has(c)) g.fillText(c, x + fs * 0.55, y - fs * 0.55);
        else g.fillText(c, x, y);
      });
      x -= lh;
    });
  } else {
    g.textAlign = 'left';
    const lh = fs * 1.45, lines = [];
    text.split('\n').forEach((para) => {
      let cur = '';
      for (const c of Array.from(para)){ if (g.measureText(cur + c).width > iw && cur){ lines.push(cur); cur = c; } else cur += c; }
      lines.push(cur);
    });
    const bw = Math.max(...lines.map((l) => g.measureText(l).width)), x0 = b.x - bw / 2, top = b.y - lines.length * lh / 2;
    lines.forEach((l, i) => g.fillText(l, x0, top + lh * i + lh / 2));
  }
}
async function pageCanvas(pid, scale){
  const page = N.pages[pid], c = document.createElement('canvas');
  c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const g = c.getContext('2d'); g.scale(scale, scale);
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
  const R = pageRects(page);
  for (const id of leafOrder(page.layout)){
    const r = R[id];
    g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    page.figs.filter((f) => f.panel === id).forEach((f) => drawFigure(g, f));
    g.restore();
    g.lineWidth = 3; g.strokeStyle = INK; g.strokeRect(r.x, r.y, r.w, r.h);
  }
  const src = await pageDrawingSrc(pid);
  if (src) await new Promise((res) => { const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0, W, H); res(); }; im.onerror = () => res(); im.src = src; });
  g.lineJoin = 'round';
  page.balloons.forEach((b) => {
    const shape = new Path2D(balPath(b)), tp = tailPath(b);
    g.fillStyle = '#FFFFFF'; g.strokeStyle = INK;
    g.fill(shape); g.lineWidth = SW * 2; g.stroke(shape);
    if (tp){ const t = new Path2D(tp); g.fill(t); g.lineWidth = SW; g.stroke(t); }
    g.fill(shape);
    drawBalloonText(g, b);
  });
  return c;
}
function fileSafe(s){ return (s || '無題').replace(/[^\p{L}\p{N} ._-]+/gu, '_').slice(0, 60); }
async function savePageImage(pid, quiet){
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    if (pad.pid === pid) await pad.save();
    const c = await pageCanvas(pid, 1.24);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const n = pageIds().indexOf(pid) + 1;
    const name = fileSafe(S.work && S.work.title) + '_' + n + 'ページ.png';
    const ok = await P.saveFile(blob, name);
    if (ok && !quiet) P.toast('「' + name + '」を保存しました');
  } catch (e){ console.error(e); P.toast('画像を保存できませんでした。もう一度試してください。'); }
}

/* ---------- backup support ---------- */
function sanitizePage(p){
  if (!p || typeof p !== 'object') return null;
  const ids = new Set();
  const node = (n, depth) => {
    if (!n || typeof n !== 'object' || depth > 8) return null;
    const s = num(n.s, 0.01, 100, 1);
    if (n.t === 'p'){ if (!idOk(n.id) || ids.has(n.id) || ids.size >= MAX_PANELS) return null; ids.add(n.id); return { t: 'p', id: n.id, s }; }
    if (n.t === 'c' || n.t === 'r'){
      const k = (Array.isArray(n.k) ? n.k : []).map((c) => node(c, depth + 1)).filter(Boolean);
      return k.length ? { t: n.t, s, k } : null;
    }
    return null;
  };
  let layout = node(p.layout, 0);
  if (!layout) layout = defaultLayout();
  else if (layout.t !== 'c') layout = { t: 'c', s: 1, k: [layout] };
  const leaves = new Set(leafOrder(layout)), first = leafOrder(layout)[0];
  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const figs = (Array.isArray(p.figs) ? p.figs : []).slice(0, 200).filter((f) => f && idOk(f.id) && (f.kind === 'body' || f.kind === 'face')).map((f) => ({
    id: f.id, kind: f.kind, panel: leaves.has(f.panel) ? f.panel : first,
    cx: num(f.cx, -2000, 3000, W / 2), cy: num(f.cy, -2000, 4000, H / 2), h: num(f.h, 8, 4000, 200), flip: !!f.flip,
    pose: POSES.includes(f.pose) ? f.pose : 'front', color: FIG_COLORS.some((x) => x.c && x.c === f.color) ? f.color : null }));
  const balloons = (Array.isArray(p.balloons) ? p.balloons : []).slice(0, 200).filter((b) => b && idOk(b.id)).map((b) => ({
    id: b.id, x: num(b.x, -500, 1500, W / 2), y: num(b.y, -500, 2000, H / 2), w: num(b.w, 20, 1400, 120), h: num(b.h, 20, 1400, 190),
    shape: SHAPES.some((s) => s.id === b.shape) ? b.shape : 'normal', vert: !!b.vert, text: str(b.text, 2000),
    tail: b.tail && typeof b.tail === 'object' ? { dx: num(b.tail.dx, -2000, 2000, 0), dy: num(b.tail.dy, -2000, 2000, 0) } : null }));
  const memos = {};
  if (p.memos && typeof p.memos === 'object') for (const k of Object.keys(p.memos)) if (leaves.has(k)) memos[k] = str(p.memos[k], 2000);
  return { layout, figs, balloons, memos, hasDrawing: false, createdAt: num(p.createdAt, 0, 1e15, 0), updatedAt: num(p.updatedAt, 0, 1e15, 0) };
}
window.PlotchoName = { sanitizePage };

initPlotSort(); initPageSort();
})();
