/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir LICENSE. */
'use strict';
/* =====================================================================
   LES EFFETS : la cocarde de stand forain, le perchoir, les plumes, les
   éclats, les points qui s'envolent.
   ===================================================================== */
const Effets = (() => {
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hasard = (a, b) => a + Math.random() * (b - a);
const toile = (w, h, f) => { const t = document.createElement('canvas'); t.width = w; t.height = h; f(t.getContext('2d'), w, h); return t; };
const POLICE = "'Lilita One','Fredoka One',sans-serif";

/* ---------- La cible : cocarde peinte sur bois, ou panneau d'alerte ---------- */
let COCARDE, ALERTE;
function disque(anneaux, clous) {
  return toile(520, 520, c => {
    c.translate(260, 260); c.fillStyle = 'rgba(14,20,56,.28)'; c.beginPath(); c.arc(5, 13, 243, 0, TAU); c.fill();
    for (const [r, f, o] of anneaux) { const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, f); g.addColorStop(1, o); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }
    c.save(); c.beginPath(); c.arc(0, 0, 240, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(20,20,60,.09)'; c.lineWidth = 3; for (let x = -180; x < 240; x += 80) { c.beginPath(); c.moveTo(x, -240); c.lineTo(x, 240); c.stroke(); }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 234, Math.PI * 1.02, Math.PI * 1.55); c.stroke();
    if (clous) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.fillStyle = clous; c.beginPath(); c.arc(Math.cos(a) * 222, Math.sin(a) * 222, 6, 0, TAU); c.fill(); }
  });
}
function preparer() {
  COCARDE = disque([[242, '#2c5bcb', '#143384'], [202, '#ffffff', '#e4e6f0'], [112, '#f2384c', '#b8142e']], '#ffd451');
  ALERTE = toile(560, 560, c => {
    c.translate(280, 280); const etoile = (R, r, n) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = i % 2 ? r : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
    c.save(); c.translate(5, 13); c.fillStyle = 'rgba(14,8,30,.32)'; etoile(268, 216, 18); c.fill(); c.restore();
    let g = c.createLinearGradient(-220, -220, 220, 220); g.addColorStop(0, '#ff5a3c'); g.addColorStop(1, '#a50f2c'); c.fillStyle = g; etoile(268, 216, 18); c.fill();
    g = c.createLinearGradient(-180, -180, 180, 180); g.addColorStop(0, '#4a1740'); g.addColorStop(1, '#210a2a'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 200, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, 200, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,90,60,.16)'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-32, 230); c.lineTo(32, 230); c.fill(); } c.restore();
    c.strokeStyle = '#ffcf3f'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 200, 0, TAU); c.stroke();
  });
}
/* b : {x,y,taille,piege,t,sortie,reste} — centre de la cible, taille, temps restant 0..1.
   Tout pend a deux cordes accrochees a la hauteur « haut ». */
function cible(c, b, haut) {
  const T = b.taille, R = T * .62, e = Math.exp(-b.t / 60) * Math.cos(b.t / 44), k = (1 - .22 * e) * (1 - (b.sortie || 0) ** 2), yp = b.y + T * .5,   // le perchoir, sous les pattes
    dx = Math.sin(b.t / 420 + 1) * T * .014 * (1 + 2.6 * Math.exp(-b.t / 260)), bal = -dx / Math.max(60, yp - haut);
  if (k <= .02) return dx;
  c.save(); c.globalAlpha = 1 - (b.sortie || 0);
  c.translate(b.x, haut); c.rotate(bal); c.translate(-b.x, -haut);
  // Les cordes
  c.lineCap = 'round'; for (const s of [-1, 1]) { const x = b.x + s * T * .52; c.strokeStyle = '#5c3b1e'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(x, -20); c.lineTo(x, yp); c.stroke(); c.strokeStyle = '#d9ab6a'; c.lineWidth = 2.4; c.stroke(); }
  // Le disque
  const im = b.piege ? ALERTE : COCARDE, D = R * 2 * (b.piege ? 1.10 : 1) * k; c.save(); c.translate(b.x, b.y); if (b.piege) c.rotate(b.t / 1500); c.drawImage(im, -D / 2, -D / 2, D, D); c.restore();
  // Le temps qui reste, sur le pourtour
  if (b.reste !== undefined && !b.sortie) { c.lineCap = 'round'; c.lineWidth = Math.max(4, T * .036); c.strokeStyle = 'rgba(12,18,54,.35)'; c.beginPath(); c.arc(b.x, b.y, R * 1.09 * k, 0, TAU); c.stroke(); c.strokeStyle = b.reste < .32 ? '#ff4a3a' : '#ffd23f'; c.beginPath(); c.arc(b.x, b.y, R * 1.09 * k, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(b.reste, 0, 1)); c.stroke(); }
  // Le perchoir
  const l = T * 1.16, h = Math.max(9, T * .075), x = b.x - l / 2; c.fillStyle = 'rgba(14,20,56,.25)'; rr(c, x + 3, yp + 5, l, h, h / 2); c.fill();
  const g = c.createLinearGradient(0, yp, 0, yp + h); g.addColorStop(0, '#e9b36c'); g.addColorStop(.45, '#b9793a'); g.addColorStop(1, '#6f4019'); c.fillStyle = g; rr(c, x, yp - h * .25, l, h, h / 2); c.fill(); c.strokeStyle = '#472709'; c.lineWidth = 2; c.stroke();
  c.fillStyle = 'rgba(40,16,4,.30)'; c.beginPath(); c.ellipse(b.x, yp + h * .08, T * .30 * k, h * .26, 0, 0, TAU); c.fill();
  c.restore();
  return dx;                                          // l'acteur suit le balancement
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* ---------- Les particules : chacune est une petite image pré-dessinée ---------- */
const FORMES = {
  plume:(c, col) => { const g = c.createLinearGradient(8, 0, 56, 0); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.moveTo(4, 34); c.bezierCurveTo(14, 8, 42, 8, 60, 26); c.bezierCurveTo(44, 46, 18, 48, 4, 34); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(1, 36); c.quadraticCurveTo(30, 24, 56, 27); c.stroke(); },
  coquille:(c, col) => { c.fillStyle = col[1]; c.beginPath(); c.moveTo(8, 40); c.quadraticCurveTo(12, 10, 40, 8); c.lineTo(46, 22); c.lineTo(56, 30); c.lineTo(42, 40); c.lineTo(34, 54); c.lineTo(24, 42); c.closePath(); c.fill(); c.strokeStyle = '#3b1d12'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.fillStyle = col[0]; c.beginPath(); c.ellipse(24, 24, 9, 6, -.6, 0, TAU); c.fill(); },
  grain:(c) => { c.fillStyle = '#ffc72e'; c.strokeStyle = '#a85f06'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 8); c.bezierCurveTo(58, 12, 54, 52, 32, 56); c.bezierCurveTo(10, 52, 6, 12, 32, 8); c.fill(); c.stroke(); c.fillStyle = '#fff2b0'; c.beginPath(); c.ellipse(25, 24, 6, 9, .3, 0, TAU); c.fill(); },
  popcorn:(c) => { c.strokeStyle = '#a8763a'; c.lineWidth = 3; c.fillStyle = '#fffaf0'; for (const [x, y, r] of [[22, 24, 14], [42, 22, 13], [46, 42, 12], [26, 44, 13]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); } c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(33, 33, 15, 0, TAU); c.fill(); c.fillStyle = '#f2b93a'; c.beginPath(); c.ellipse(34, 36, 7, 5, .5, 0, TAU); c.fill(); },
  piece:(c) => { c.fillStyle = '#d98a0c'; c.strokeStyle = '#6b3806'; c.lineWidth = 3; c.beginPath(); c.arc(32, 32, 27, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(31, 31, 20, 0, TAU); c.fill(); c.fillStyle = '#9c5a08'; c.font = "800 25px " + POLICE; c.textAlign = 'center'; c.fillText('1F', 31, 40); },
  coeur:(c) => { const g = c.createLinearGradient(10, 6, 50, 58); g.addColorStop(0, '#ff7a8c'); g.addColorStop(1, '#d3122f'); c.fillStyle = g; c.strokeStyle = '#7a0b20'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 56); c.bezierCurveTo(-6, 30, 10, 4, 32, 20); c.bezierCurveTo(54, 4, 70, 30, 32, 56); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(20, 23, 6, 4, -.6, 0, TAU); c.fill(); },
  trefle:(c) => { c.fillStyle = '#1c2350'; for (const [x, y] of [[32, 18], [19, 36], [45, 36]]) { c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); } c.beginPath(); c.moveTo(29, 30); c.lineTo(35, 30); c.lineTo(41, 58); c.lineTo(23, 58); c.fill(); },
  perle:(c) => { const g = c.createRadialGradient(24, 22, 3, 32, 32, 24); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#f0e6e2'); g.addColorStop(1, '#a89aa8'); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 21, 0, TAU); c.fill(); },
  couronne:(c) => { c.fillStyle = '#ffcf3a'; c.strokeStyle = '#7a4305'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(8, 50); c.lineTo(5, 20); c.lineTo(20, 33); c.lineTo(32, 10); c.lineTo(44, 33); c.lineTo(59, 20); c.lineTo(56, 50); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d3122f'; c.beginPath(); c.arc(32, 41, 5, 0, TAU); c.fill(); },
  etoile:(c, col) => { c.fillStyle = col[0]; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 11 : 28; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.fill(); },
  papier:(c, col) => { c.fillStyle = col[0]; c.fillRect(14, 20, 36, 24); },
  fumee:(c, col) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.fillRect(0, 0, 64, 64); },
  goutte:(c) => { const g = c.createLinearGradient(0, 8, 0, 56); g.addColorStop(0, '#d8f2ff'); g.addColorStop(1, '#3f9fe0'); c.fillStyle = g; c.beginPath(); c.moveTo(32, 5); c.bezierCurveTo(40, 24, 50, 32, 50, 42); c.arc(32, 42, 18, 0, Math.PI); c.bezierCurveTo(14, 32, 24, 24, 32, 5); c.fill(); },
};
const COL = {plume:[['#c8722f', '#7e3d18'], ['#1fa08c', '#0a5a56'], ['#e8a050', '#a8541f']], coquille:[['#fff7ea', '#efc99c']], etoile:[['#ffd23f'], ['#fff6c4']], papier:[['#2450b8'], ['#ffffff'], ['#e3263b']],
  fumee:[['rgba(255,240,220,.85)', 'rgba(255,240,220,0)'], ['rgba(70,50,60,.8)', 'rgba(70,50,60,0)'], ['rgba(255,190,60,.95)', 'rgba(255,90,20,0)']]};
const cache = {};
const image = (f, v) => cache[f + v] || (cache[f + v] = toile(64, 64, c => FORMES[f](c, (COL[f] || [[]])[v])));
/* Tout dessiner d'avance : le premier coup de la partie ne doit pas saccader. */
const prechauffer = () => { for (const f in FORMES) for (let v = 0; v < (COL[f] || [0]).length; v++) image(f, v); };

let parts = [], ondes = [], textes = [], griffes = null;
const MAX = 190;
function jeter(f, n, x, y, o = {}) {
  const v = COL[f] ? COL[f].length : 1;
  for (let i = 0; i < n && parts.length < MAX; i++) {
    const a = hasard(...(o.angle || [0, TAU])), s = hasard(...(o.force || [120, 380])), d = (o.rayon || 0) * Math.sqrt(Math.random());
    parts.push({im:image(f, o.v ?? (i % v)), x:x + Math.cos(a) * d + hasard(-1, 1) * (o.large || 8), y:y + Math.sin(a) * d + hasard(-1, 1) * 8, vx:Math.cos(a) * s, vy:Math.sin(a) * s - (o.saut || 0), g:o.g ?? 620, f:o.f ?? .985,
      r:Math.random() * TAU, vr:hasard(-8, 8) * (o.tour ?? 1), t:0, vie:hasard(...(o.vie || [420, 820])), k:hasard(...(o.k || [.26, .46])), flotte:o.flotte || 0, gonfle:o.gonfle || 0, plat:o.plat || 0, d:Math.random() * 9});
  }
}
const onde = (x, y, r, cols, ms = 420) => cols.forEach((col, i) => ondes.push({x, y, r, col, t:-i * 55, ms}));
const texte = (s, x, y, o) => { textes.push({s, x, y, t:0, ms:o.ms || 620, k:o.k || 34, col:o.col, bord:o.bord || '#14205a', sous:o.sous, pt:o.pt}); if (textes.length > 6) textes.shift(); };

/* ---------- Le bouquet propre à chaque cible ---------- */
const BOUQUETS = {
  francis(x, y, T, r) { jeter('plume', 12, x, y, {rayon:r, force:[140, 420], g:260, flotte:60, vie:[700, 1250], k:[.32, .6], f:.965}); jeter('coeur', 5, x, y - T * .35, {rayon:r, angle:[-2.4, -.7], force:[140, 300], g:80, vie:[600, 950], k:[.3, .5], tour:.15}); },
  valet(x, y, T, r) { jeter('trefle', 9, x, y, {rayon:r, force:[160, 420], g:420, k:[.3, .52]}); jeter('papier', 14, x, y, {rayon:r, force:[160, 460], g:380, plat:1, k:[.16, .28], vie:[600, 1000]}); },
  reine(x, y, T, r) { jeter('perle', 14, x, y, {rayon:r, force:[160, 430], g:640, k:[.16, .32]}); jeter('coeur', 9, x, y - T * .2, {rayon:r * 1.3, angle:[-2.8, -.3], force:[160, 380], g:60, k:[.3, .56], vie:[700, 1100], tour:.15}); },
  roi(x, y, T, r) { jeter('couronne', 7, x, y - T * .2, {rayon:r * 1.4, angle:[-2.8, -.3], force:[240, 480], g:560, k:[.42, .7], tour:.4, vie:[700, 1100]}); jeter('piece', 12, x, y, {rayon:r, force:[180, 480], g:640, k:[.26, .44], plat:1}); jeter('etoile', 10, x, y, {rayon:r, force:[200, 520], g:60, k:[.2, .4]}); },
  egg(x, y, T, r) { jeter('coquille', 11, x, y + T * .1, {rayon:r * 1.2, force:[120, 360], k:[.36, .66]}); jeter('fumee', 3, x, y, {v:0, force:[10, 60], g:0, gonfle:2.4, k:[.6, 1], vie:[260, 420]}); },
  corn(x, y, T, r) { jeter('popcorn', 10, x, y, {rayon:r * 1.2, force:[180, 430], saut:90, k:[.34, .62]}); jeter('grain', 9, x, y, {rayon:r, force:[160, 430], k:[.2, .32]}); },
  worm(x, y, T, r) { jeter('etoile', 9, x, y + T * .15, {v:0, rayon:r, force:[150, 380], g:120, k:[.2, .4]}); jeter('goutte', 5, x, y, {rayon:r, force:[120, 280], k:[.18, .3]}); },
  coin(x, y, T, r) { jeter('piece', 13, x, y, {rayon:r, angle:[-2.7, -.45], force:[220, 500], g:900, k:[.3, .5], plat:1, vie:[600, 950]}); },
  fox(x, y, T, r) { griffes = {x, y, T, t:0}; jeter('plume', 14, x, y, {rayon:r * 1.3, force:[200, 520], g:300, flotte:50, vie:[600, 1000], f:.96}); },
  bomb(x, y, T, r) { jeter('fumee', 8, x, y, {v:2, rayon:r, force:[80, 300], g:0, gonfle:1.8, k:[.8, 1.4], vie:[170, 300], f:.9}); jeter('fumee', 7, x, y, {v:1, rayon:r, force:[60, 220], g:-90, gonfle:1.6, k:[.7, 1.3], vie:[320, 620], f:.92}); jeter('coquille', 11, x, y, {rayon:r, force:[260, 620], k:[.3, .5]}); },
};
function bouquet(perso, x, y, T) {
  (BOUQUETS[perso] || BOUQUETS.egg)(x, y, T, T * .22);
  if (perso === 'fox' || perso === 'bomb') onde(x, y, T * .95, ['#ff4a3a', '#ffcf3f']); else onde(x, y, T * .95, ['#2c5bcb', '#ffffff', '#e8304a']);
}
const etincelles = (x, y) => jeter('etoile', 1, x, y, {force:[40, 170], g:260, k:[.08, .2], vie:[160, 340]});
const larmes = (x, y, l) => jeter('goutte', 1, x + (Math.random() > .5 ? l : -l), y, {force:[0, 20], g:560, k:[.18, .28], vie:[520, 760], tour:0, large:3});
const cotillons = L => jeter('papier', 3, Math.random() * L, -10, {angle:[1.2, 1.9], force:[60, 150], g:70, plat:1, k:[.16, .3], vie:[2400, 3600], large:L / 3, flotte:30, f:.995});
const poussiere = (x, y, T) => jeter('fumee', 6, x, y, {v:0, angle:[Math.PI - .3, TAU + .3], force:[T * .2, T * .75], g:0, gonfle:1.5, k:[T / 760, T / 420], vie:[240, 420], f:.93, large:T * .3});

function avancer(dt) {
  const s = dt / 1000, fr = dt / 16.7;
  for (const p of parts) { p.t += dt; const f = Math.pow(p.f, fr); p.vx *= f; p.vy = p.vy * f + p.g * s; p.x += p.vx * s + (p.flotte ? Math.sin(p.t / 190 + p.d) * p.flotte * s : 0); p.y += p.vy * s; p.r += p.vr * s * (p.flotte ? .4 : 1); }
  parts = parts.filter(p => p.t < p.vie);
  for (const o of ondes) o.t += dt; ondes = ondes.filter(o => o.t < o.ms);
  for (const x of textes) x.t += dt; textes = textes.filter(x => x.t < x.ms);
  if (griffes && (griffes.t += dt) > 300) griffes = null;
}
/* Une nouvelle cible arrive : ce qui vole encore passe derriere elle. */
function reculer() { for (const p of parts) p.fond = true; for (const x of textes) x.t = Math.max(x.t, x.ms - 170); griffes = null; }
function grain(c, p) { const k = p.t / p.vie, z = 64 * p.k * (1 + p.gonfle * k); c.save(); c.globalAlpha = k > .65 ? (1 - k) / .35 : 1; c.translate(p.x, p.y); c.rotate(p.r); if (p.plat) c.scale(1, Math.cos(p.t / 85 + p.d)); c.drawImage(p.im, -z / 2, -z / 2, z, z); c.restore(); }
function dessous(c) {      // derrière les acteurs
  for (const p of parts) if (p.fond) grain(c, p);
  for (const o of ondes) { if (o.t < 0) continue; const k = o.t / o.ms, e = 1 - (1 - k) ** 3; c.globalAlpha = 1 - k; c.strokeStyle = o.col; c.lineWidth = 15 * (1 - k) + 1; c.beginPath(); c.arc(o.x, o.y, o.r * (.35 + e), 0, TAU); c.stroke(); }
  c.globalAlpha = 1;
}
function dessus(c) {       // devant les acteurs
  for (const p of parts) if (!p.fond) grain(c, p);
  if (griffes) { const {x, y, T, t} = griffes, k = clamp(t / 110, 0, 1), a = 1 - clamp((t - 180) / 120, 0, 1); c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(.5); for (const d of [-.26, 0, .26]) { const l = T * (.62 - Math.abs(d) * .5); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(d * T, -l); c.quadraticCurveTo(d * T + T * .075, -l + l * k, d * T, -l + 2 * l * k); c.quadraticCurveTo(d * T - T * .02, -l + l * k, d * T, -l); c.fill(); c.strokeStyle = '#c4122e'; c.lineWidth = 3; c.stroke(); } c.restore(); }
  c.textAlign = 'center'; c.lineJoin = 'round';
  for (const x of textes) { const k = x.t / x.ms, e = 1 + .5 * Math.exp(-x.t / 60) - .06 * Math.exp(-x.t / 120), y = x.y - 34 * (1 - (1 - k) ** 2); c.save(); c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.translate(x.x, y); c.scale(e, e);
    c.font = `${x.k}px ${POLICE}`; c.lineWidth = x.k * .26; c.strokeStyle = x.bord; c.strokeText(x.s, 0, 0); c.fillStyle = x.col; c.fillText(x.s, 0, 0);
    if (x.sous) { c.font = `${x.k * .44}px ${POLICE}`; c.lineWidth = x.k * .16; c.strokeText(x.sous, 0, x.k * .56); c.fillStyle = '#fff'; c.fillText(x.sous, 0, x.k * .56); } c.restore(); }
  c.globalAlpha = 1;
}
const vider = () => { parts = []; ondes = []; textes = []; griffes = null; };
return {preparer, prechauffer, cible, bouquet, texte, etincelles, larmes, cotillons, poussiere, avancer, dessous, dessus, reculer, vider};
})();
