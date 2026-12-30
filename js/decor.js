/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir LICENSE. */
'use strict';
/* =====================================================================
   LE DÉCOR : la fête du village, peinte en canvas.
   Trois heures de la journée, une par niveau : matin, soir, nuit.
   Le ciel, les nuages et la terre sont sur trois toiles : elles ne sont
   peintes qu'une fois, seuls les nuages glissent (transformation CSS).
   ===================================================================== */
const Decor = (() => {
const TAU = Math.PI * 2;
const MOODS = {
  matin:{ciel:['#3f9fe6','#9ad6f5','#e6f6f2'], astre:{x:.80,y:.17,r:34,c:'#fff6cf',h:'rgba(255,244,190,'}, nuage:['#ffffff','#cfe4f3','#ffffff'],
    loin:'#a8d2d8', loin2:'#8cc4ad', colline:['#9ccb62','#6fae48'], ble:['#ffdf6e','#eeb431'], rang:'#5a9a3e', pre:['#8bc84c','#4d9a3a'], tonte:'rgba(255,255,190,.16)',
    arbre:['#5fa544','#2f7038'], mur:['#e04a38','#a82a24'], toit:['#6f7f94','#4a566b'], bois:['#fff3dc','#c9a981'], pierre:['#fff1d6','#e2c69c'], tuile:'#cf6a42', vitre:'#35507a', barriere:['#fffaf0','#c8bca6'],
    paille:['#ffe07a','#e0a030','#a86a14'], chemin:'#f0d49a', ombre:'rgba(24,60,40,.22)', fleurs:1, herbe:['#3f8a34','#75b83f'], voile:null},
  soir:{ciel:['#3d3a86','#e2607a','#ffc56e'], astre:{x:.24,y:.50,r:52,c:'#fff0b8',h:'rgba(255,196,110,'}, nuage:['#ffb59a','#b8587f','#ffe0b0'],
    loin:'#b8637f', loin2:'#8f4b73', colline:['#a9713f','#74503b'], ble:['#ffc25a','#d27a2c'], rang:'#6e4a35', pre:['#b98a3c','#5f5a35'], tonte:'rgba(255,190,110,.18)',
    arbre:['#7a4a4a','#432a42'], mur:['#b8323a','#6f1c38'], toit:['#5c4a72','#38305a'], bois:['#ffdcb0','#a8705c'], pierre:['#ffd6a8','#b87a6c'], tuile:'#8f3a42', vitre:'#ffd66e', barriere:['#ffe3bd','#a87a68'],
    paille:['#ffcf6e','#cf7f2c','#7e4420'], chemin:'#e0a468', ombre:'rgba(60,20,50,.28)', fleurs:.9, herbe:['#4a4a2c','#8c7434'], voile:'rgba(255,120,60,.08)'},
  nuit:{ciel:['#0b1440','#1f3a86','#5b78c4'], astre:{x:.78,y:.16,r:38,c:'#fff8df',h:'rgba(190,215,255,',lune:1}, nuage:['#4a62a8','#26397a','#8ea6dc'], etoiles:1,
    loin:'#2f4a8c', loin2:'#243c78', colline:['#23507a','#173a62'], ble:['#5b7f8c','#33587a'], rang:'#17365e', pre:['#22586a','#10304e'], tonte:'rgba(150,200,255,.08)',
    arbre:['#1a4058','#0c2140'], mur:['#7a2c4c','#3f1838'], toit:['#33437a','#1c2752'], bois:['#c8cdf0','#5f6ba6'], pierre:['#a5add6','#5a689e'], tuile:'#4a2f5c', vitre:'#ffd873', barriere:['#c3cdf2','#5b69a8'],
    paille:['#c9b06c','#7d6c56','#3f3a4c'], chemin:'#6d86a6', ombre:'rgba(4,10,34,.4)', fleurs:.6, herbe:['#0f3348','#2a6670'], voile:'rgba(16,24,80,.14)'},
};
function alea(g) { return () => (g = (g * 16807) % 2147483647) / 2147483647; }
const deg = (c, x0, y0, x1, y1, t) => { const g = c.createLinearGradient(x0, y0, x1, y1); t.forEach((k, i) => g.addColorStop(i / (t.length - 1), k)); return g; };
const rond = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };

function ciel(c, W, H, m) {
  c.fillStyle = deg(c, 0, 0, 0, H * .66, m.ciel); c.fillRect(0, 0, W, H);
  const r = alea(77);
  if (m.etoiles) for (let i = 0; i < 130; i++) { const y = r() ** 1.5 * H * .52; c.globalAlpha = (.35 + r() * .65) * (1 - y / (H * .56)); c.fillStyle = r() > .8 ? '#ffe9b0' : '#fff'; rond(c, r() * W, y, .5 + r() * 1.3); c.fill(); }
  c.globalAlpha = 1;
  const a = m.astre, x = W * a.x, y = H * a.y, R = a.r * Math.min(1.5, Math.max(1, W / 520));
  // Rayons larges, très légers
  if (!a.lune) { c.save(); c.translate(x, y); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); const g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, a.h + '.20)'); g.addColorStop(1, a.h + '0)'); c.fillStyle = g; poly(c, [[-4, 0], [4, 0], [H * .062, H * .62], [-H * .062, H * .62]]); c.fill(); } c.restore(); }
  const h = c.createRadialGradient(x, y, R * .6, x, y, R * 5.2); h.addColorStop(0, a.h + '.75)'); h.addColorStop(.3, a.h + '.26)'); h.addColorStop(1, a.h + '0)'); c.fillStyle = h; c.fillRect(0, 0, W, H);
  c.fillStyle = a.c; rond(c, x, y, R); c.fill();
  if (a.lune) { c.save(); rond(c, x, y, R); c.clip(); c.fillStyle = 'rgba(150,170,220,.35)'; for (const [dx, dy, k] of [[-.35, -.2, .24], [.2, .3, .3], [.35, -.35, .16], [-.25, .45, .14], [.02, -.02, .12]]) { rond(c, x + dx * R, y + dy * R, k * R); c.fill(); } c.fillStyle = 'rgba(70,90,160,.28)'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.arc(x - R * .32, y - R * .2, R * 1.06, 0, TAU, true); c.fill(); c.restore(); }
}

function nuage(c, x, y, s, m) {
  const B = [[0, 0, 34], [38, -15, 42], [84, -6, 36], [118, 6, 24], [-32, 9, 22]];
  const forme = (dy, k) => { c.beginPath(); for (const [a, b, r] of B) { c.moveTo(x + (a + r * k) * s, y + (b + dy) * s); c.arc(x + a * s, y + (b + dy) * s, r * k * s, 0, TAU); } };
  c.save(); c.beginPath(); c.rect(x - 90 * s, y - 90 * s, 280 * s, 90 * s + 22 * s); c.clip();
  c.fillStyle = m.nuage[1]; forme(0, 1); c.fill();
  c.fillStyle = m.nuage[0]; forme(-7, .93); c.fill();
  c.globalAlpha = .7; c.fillStyle = m.nuage[2]; c.beginPath(); for (const [a, b, r] of B.slice(0, 3)) { c.moveTo(x + (a - r * .1) * s, y + (b - r * .4) * s); c.arc(x + (a - r * .22) * s, y + (b - r * .36) * s, r * .46 * s, 0, TAU); } c.fill();
  c.restore();
}
function nuages(c, W, H, m) {
  c.globalAlpha = m === MOODS.nuit ? .55 : .95;
  for (const [x, y, s] of [[.06, .13, .62], [.46, .075, .42], [.70, .25, .74], [.24, .33, .5], [.92, .40, .46]]) nuage(c, x * W, y * H, s, m);
  c.globalAlpha = 1;
}

/* Une crête de collines, somme de deux sinus */
const crete = (W, y, a, f, d) => x => y - a * (Math.sin(x / W * f + d) * .65 + Math.sin(x / W * f * 2.3 + d * 1.7) * .35);
function relief(c, W, H, f, col) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, f(x)); c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill(); }

function terre(c, W, H, m) {
  const U = Math.min(1.25, Math.max(.8, Math.min(W / 390, H / 760))), r = alea(41), Y = k => H * k;
  relief(c, W, H, crete(W, Y(.600), 20 * U, 5, .6), m.loin);
  relief(c, W, H, crete(W, Y(.625), 15 * U, 7, 2.2), m.loin2);

  /* --- Le village et son clocher --- */
  const vx = W * .30, vy = Y(.632), maison = (x, y, l, h, t) => {
    c.fillStyle = m.pierre[0]; c.fillRect(x, y - h, l, h); c.fillStyle = m.pierre[1]; c.fillRect(x + l * .62, y - h, l * .38, h);
    c.fillStyle = m.tuile; poly(c, [[x - 3, y - h], [x + l * .3, y - h - t], [x + l * .8, y - h - t], [x + l + 3, y - h]]); c.fill();
    c.fillStyle = m.vitre; c.fillRect(x + l * .18, y - h * .66, l * .15, h * .3); c.fillRect(x + l * .72, y - h * .66, l * .13, h * .3); };
  const s = U * 1.15;
  maison(vx - 74 * s, vy + 5 * s, 30 * s, 17 * s, 11 * s); maison(vx - 40 * s, vy + 3 * s, 25 * s, 21 * s, 12 * s);
  c.fillStyle = m.pierre[0]; c.fillRect(vx - 9 * s, vy - 52 * s, 18 * s, 56 * s); c.fillStyle = m.pierre[1]; c.fillRect(vx + 2 * s, vy - 52 * s, 7 * s, 56 * s);
  c.fillStyle = m.toit[0]; poly(c, [[vx - 12 * s, vy - 51 * s], [vx, vy - 94 * s], [vx + 12 * s, vy - 51 * s]]); c.fill(); c.fillStyle = m.toit[1]; poly(c, [[vx + 2 * s, vy - 51 * s], [vx, vy - 94 * s], [vx + 12 * s, vy - 51 * s]]); c.fill();
  c.strokeStyle = m.toit[1]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(vx, vy - 93 * s); c.lineTo(vx, vy - 104 * s); c.moveTo(vx - 4 * s, vy - 100 * s); c.lineTo(vx + 4 * s, vy - 100 * s); c.stroke();
  c.fillStyle = m.vitre; c.beginPath(); c.arc(vx - 2 * s, vy - 36 * s, 3.4 * s, Math.PI, 0); c.rect(vx - 5.4 * s, vy - 36 * s, 6.8 * s, 9 * s); c.fill();
  maison(vx + 9 * s, vy + 4 * s, 42 * s, 26 * s, 15 * s); maison(vx + 58 * s, vy + 6 * s, 27 * s, 16 * s, 11 * s);

  /* --- Les champs --- */
  const c1 = crete(W, Y(.655), 13 * U, 4, 4.4);
  c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, c1(x)); c.lineTo(W, H); c.closePath(); c.clip();
  c.fillStyle = deg(c, 0, Y(.63), 0, Y(.76), m.colline); c.fillRect(0, 0, W, H);
  c.strokeStyle = m.rang; c.globalAlpha = .5; for (let i = -9; i < 16; i++) { c.lineWidth = 2.4 * U; c.beginPath(); c.moveTo(W * .30 + i * 12 * U, Y(.62)); c.quadraticCurveTo(W * .22 + i * 27 * U, Y(.69), W * .10 + i * 46 * U, Y(.78)); c.stroke(); } c.globalAlpha = 1;
  // Le blé, à droite
  c.fillStyle = deg(c, 0, Y(.63), 0, Y(.75), m.ble); c.beginPath(); c.moveTo(W * .46, Y(.62)); c.quadraticCurveTo(W * .56, Y(.69), W * .40, Y(.80)); c.lineTo(W, H); c.lineTo(W, 0); c.closePath(); c.fill();
  c.strokeStyle = m.paille[2]; c.globalAlpha = .28; for (let i = 0; i < 26; i++) { c.lineWidth = 1.6 * U; c.beginPath(); c.moveTo(W * .47 + i * 15 * U, Y(.62)); c.quadraticCurveTo(W * .55 + i * 21 * U, Y(.69), W * .42 + i * 34 * U, Y(.80)); c.stroke(); } c.globalAlpha = 1;
  c.restore();

  /* --- Peupliers et arbres --- */
  const peuplier = (x, y, h) => { c.fillStyle = m.arbre[0]; c.beginPath(); c.ellipse(x, y - h * .52, h * .15, h * .5, 0, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = m.arbre[1]; c.beginPath(); c.ellipse(x + h * .1, y - h * .46, h * .13, h * .5, 0, 0, TAU); c.fill(); c.restore(); };
  for (let i = 0; i < 6; i++) peuplier(W * .50 + i * 17 * U, c1(W * .5 + i * 17 * U) + 5, (46 - Math.abs(i - 2) * 5) * U);

  /* --- La grange --- */
  const gx = Math.max(W * .70, W - 190 * U), gy = Y(.775), g = U * 1.02;
  c.fillStyle = m.ombre; c.beginPath(); c.ellipse(gx + 84 * g, gy + 2, 128 * g, 13 * g, 0, 0, TAU); c.fill();
  c.fillStyle = m.mur[1]; c.fillRect(gx + 104 * g, gy - 96 * g, 130 * g, 96 * g);
  c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1.5; for (let x = 116; x < 234; x += 13) { c.beginPath(); c.moveTo(gx + x * g, gy - 96 * g); c.lineTo(gx + x * g, gy); c.stroke(); }
  const pignon = [[0, 0], [0, -96], [14, -134], [52, -164], [90, -134], [104, -96], [104, 0]].map(([a, b]) => [gx + a * g, gy + b * g]);
  poly(c, pignon); c.fillStyle = deg(c, gx, gy - 160 * g, gx + 104 * g, gy, m.mur); c.fill();
  c.save(); poly(c, pignon); c.clip(); c.strokeStyle = 'rgba(0,0,0,.14)'; for (let x = 10; x < 104; x += 11) { c.beginPath(); c.moveTo(gx + x * g, gy - 170 * g); c.lineTo(gx + x * g, gy); c.stroke(); } c.restore();
  poly(c, [[52, -170], [96, -136], [112, -94], [250, -94], [250, -136], [200, -170]].map(([a, b]) => [gx + a * g, gy + b * g])); c.fillStyle = deg(c, 0, gy - 170 * g, 0, gy - 94 * g, m.toit); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(gx + (60 + i * 11) * g, gy + (-170 + i * 15) * g); c.lineTo(gx + 250 * g, gy + (-170 + i * 15) * g); c.stroke(); }
  c.strokeStyle = m.bois[0]; c.lineWidth = 6 * g; c.lineJoin = 'round'; c.beginPath(); [[-5, -92], [11, -136], [52, -168], [93, -136], [109, -92]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](gx + a * g, gy + b * g)); c.stroke();
  c.fillStyle = m === MOODS.matin ? '#6d1c1c' : m.vitre; c.beginPath(); c.arc(gx + 52 * g, gy - 118 * g, 13 * g, 0, TAU); c.fill(); c.lineWidth = 4 * g; c.stroke(); c.lineWidth = 2.4 * g; c.beginPath(); c.moveTo(gx + 39 * g, gy - 118 * g); c.lineTo(gx + 65 * g, gy - 118 * g); c.moveTo(gx + 52 * g, gy - 131 * g); c.lineTo(gx + 52 * g, gy - 105 * g); c.stroke();
  c.fillStyle = m.mur[1]; c.fillRect(gx + 24 * g, gy - 66 * g, 56 * g, 66 * g); c.strokeStyle = m.bois[0]; c.lineWidth = 4.4 * g; c.strokeRect(gx + 24 * g, gy - 66 * g, 28 * g, 66 * g); c.strokeRect(gx + 52 * g, gy - 66 * g, 28 * g, 66 * g);
  c.lineWidth = 3.2 * g; c.beginPath(); for (const o of [24, 52]) { c.moveTo(gx + o * g, gy - 66 * g); c.lineTo(gx + (o + 28) * g, gy); c.moveTo(gx + (o + 28) * g, gy - 66 * g); c.lineTo(gx + o * g, gy); } c.stroke();

  /* --- Le pré --- */
  const pr = crete(W, Y(.762), 9 * U, 3.4, 1.1);
  c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, pr(x)); c.lineTo(W, H); c.closePath(); c.fillStyle = deg(c, 0, Y(.75), 0, H, m.pre); c.fill(); c.clip();
  c.fillStyle = m.tonte; for (let i = -7; i < 9; i += 2) { const x0 = W * .52; poly(c, [[x0 + i * 16 * U, Y(.74)], [x0 + (i + 1) * 16 * U, Y(.74)], [x0 + (i + 1) * 92 * U, H], [x0 + i * 92 * U, H]]); c.fill(); }
  c.fillStyle = m.chemin; c.globalAlpha = .85; c.beginPath(); c.moveTo(gx + 38 * g, gy - 4); c.bezierCurveTo(gx + 10 * g, Y(.83), W * .30, Y(.84), W * .24, H); c.lineTo(W * .60, H); c.bezierCurveTo(W * .58, Y(.88), gx + 60 * g, Y(.84), gx + 74 * g, gy - 4); c.closePath(); c.fill(); c.globalAlpha = 1;
  c.restore();

  /* --- Barrière --- */
  const by = Y(.80), barre = (x0, x1) => { const n = Math.max(2, Math.round((x1 - x0) / (30 * U)));
    c.fillStyle = m.ombre; c.fillRect(x0, by + 1, x1 - x0, 5 * U);
    for (const dy of [-26, -13]) { c.fillStyle = m.barriere[0]; c.fillRect(x0, by + dy * U, x1 - x0, 5 * U); c.fillStyle = m.barriere[1]; c.fillRect(x0, by + (dy + 3.6) * U, x1 - x0, 2 * U); }
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0 - 8 * U) * i / n; c.fillStyle = m.barriere[0]; poly(c, [[x, by + 3], [x, by - 33 * U], [x + 4 * U, by - 38 * U], [x + 8 * U, by - 33 * U], [x + 8 * U, by + 3]]); c.fill(); c.fillStyle = m.barriere[1]; c.fillRect(x + 5.4 * U, by - 33 * U, 2.6 * U, 33 * U + 3); } };
  barre(-6, W * .20); if (W > 700) barre(W * .34, W * .52);

  /* --- Bottes de paille --- */
  const botte = (x, y, R) => { c.fillStyle = m.ombre; c.beginPath(); c.ellipse(x + R * .5, y + 2, R * 1.75, R * .24, 0, 0, TAU); c.fill();
    c.fillStyle = deg(c, 0, y - 2 * R, 0, y, [m.paille[1], m.paille[2]]); c.beginPath(); c.moveTo(x, y - 2 * R); c.lineTo(x + R * 1.3, y - 1.9 * R); c.ellipse(x + R * 1.3, y - R * .96, R * .55, R * .94, 0, -Math.PI / 2, Math.PI / 2); c.lineTo(x, y); c.closePath(); c.fill();
    c.fillStyle = m.paille[0]; c.beginPath(); c.ellipse(x, y - R, R * .84, R, 0, 0, TAU); c.fill(); c.strokeStyle = m.paille[1]; c.lineWidth = R * .075; for (let k = .78; k > .08; k -= .17) { c.beginPath(); c.ellipse(x + R * .02, y - R, R * .84 * k, R * k, .4, .3, TAU - .2); c.stroke(); }
    c.strokeStyle = m.paille[2]; c.globalAlpha = .5; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const yy = y - R * (1.75 - i * .19); c.beginPath(); c.moveTo(x + R * (.82 - Math.abs(i - 4) * .05), yy); c.lineTo(x + R * 1.7, yy + 2); c.stroke(); } c.globalAlpha = 1; };
  botte(W * .115, Y(.868), 31 * U); botte(W * .90, Y(.885), 27 * U);

  /* --- Herbes et fleurs du premier plan : bleuets, marguerites, coquelicots --- */
  const brin = (x, y, h, k, col) => { c.strokeStyle = col; c.lineWidth = 2.6 * U; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k * .3, y - h * .6, x + k, y - h); c.stroke(); };
  for (let x = -4; x < W + 6; x += 5 * U) { const bord = Math.abs(x / W - .5) * 2, h = (9 + 34 * bord ** 2.2 * (.6 + r() * .6)) * U; brin(x, H + 3, h, (r() - .5) * 16, m.herbe[r() > .5 ? 1 : 0]); }
  const fleur = (x, y, t, R) => { c.globalAlpha = 1; const col = ['#3f63d8', '#ffffff', '#e8263c'][t];
    if (t === 2) { c.fillStyle = col; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5; c.beginPath(); c.ellipse(x + Math.cos(a) * R * .45, y + Math.sin(a) * R * .36, R * .66, R * .54, a, 0, TAU); c.fill(); } c.fillStyle = '#2a0f1c'; rond(c, x, y, R * .27); c.fill(); }
    else { c.fillStyle = col; for (let i = 0; i < 9; i++) { const a = i * TAU / 9; c.beginPath(); c.ellipse(x + Math.cos(a) * R * .62, y + Math.sin(a) * R * .54, R * .44, R * .2, a, 0, TAU); c.fill(); } c.fillStyle = t ? '#ffc83a' : '#22307c'; rond(c, x, y, R * .33); c.fill(); }
    if (m.fleurs < 1) { c.globalAlpha = (1 - m.fleurs) * .9; c.fillStyle = m.ciel[0]; rond(c, x, y, R * 1.05); c.globalCompositeOperation = 'source-atop'; c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } };
  const nf = Math.round(Math.min(34, W / 22));
  for (let i = 0; i < nf; i++) { const g0 = i % 2, u = r() ** 1.4 * .26, x = W * (g0 ? 1 - u : u), h = (16 + r() * 52 * (1 - u * 2.4)) * U, k = (r() - .5) * 12; brin(x, H + 2, h, k, m.herbe[0]); fleur(x + k, H + 2 - h, i % 3, (6 + r() * 3.2) * U); }
  if (m.voile) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = m.voile; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
}

/* ---------- Mise en place ---------- */
const toiles = {}; let mood = 'matin', W = 0, H = 0;
function monter(racine) { for (const n of ['ciel', 'nuages', 'terre']) toiles[n] = racine.querySelector('#' + n); }
function peindre() {
  W = window.innerWidth; H = window.innerHeight; const d = Math.min(2, window.devicePixelRatio || 1), m = MOODS[mood];
  for (const n in toiles) { const t = toiles[n]; const L = n === 'nuages' ? W * 1.24 : W; t.width = Math.round(L * d); t.height = Math.round(H * d); const c = t.getContext('2d'); c.scale(d, d); ({ciel, nuages, terre})[n](c, L, H, m); }
}
function changer(n) { if (n === mood) return; mood = n; document.body.dataset.heure = n; peindre(); }
/* Une carte postale du décor, pour les boutons de niveau. Peinte une seule fois. */
const cartes = {};
function vignette(toile, n) {
  const w = toile.width, h = toile.height;
  if (!cartes[n]) {
    const t = cartes[n] = document.createElement('canvas'), c = t.getContext('2d'), L = 390, HH = 760, k = w / L, m = MOODS[n];
    t.width = w; t.height = h; c.scale(k, k); c.translate(0, -(HH * .80 - h / k)); ciel(c, L, HH, m); nuages(c, L, HH, m); terre(c, L, HH, m);
  }
  toile.getContext('2d').drawImage(cartes[n], 0, 0);
}

/* ---------- Ce qui bouge : guirlandes de fanions et lampions ---------- */
const TRI = [['#2450b8', '#183a8e'], ['#ffffff', '#cfd6e6'], ['#e3263b', '#ab142c']];
function guirlande(c, t, x0, y0, x1, y1, creux, vent, allume) {
  const P = k => { const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + creux * 4 * k * (1 - k); return [x + Math.sin(t / 1100 + k * 5) * 1.5, y + Math.sin(t / 900 + k * 7) * 1.8 * vent]; };
  c.strokeStyle = allume ? '#26356e' : '#6b5a48'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = P(i / 24); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  const n = Math.max(6, Math.round(Math.abs(x1 - x0) / 30)), l = Math.abs(x1 - x0) / n * .74;
  for (let i = 0; i < n; i++) {
    const k = (i + .5) / n, [x, y] = P(k), a = Math.atan2((y1 - y0) + creux * 4 * (1 - 2 * k), x1 - x0), b = Math.sin(t / 420 + i * 1.3) * .16 * vent;
    if (allume && i % 3 === 1) { lampion(c, x, y + 2, l * .44, t + i * 400); continue; }
    const [f, o] = TRI[i % 3]; c.save(); c.translate(x, y); c.rotate(a + b);
    c.fillStyle = f; poly(c, [[-l / 2, 0], [l / 2, 0], [0, l * 1.18]]); c.fill(); c.fillStyle = o; poly(c, [[l * .12, 0], [l / 2, 0], [0, l * 1.18]]); c.fill(); c.restore();
  }
}
let halo = null;
function lampion(c, x, y, r, t) {
  if (!halo) { halo = document.createElement('canvas'); halo.width = halo.height = 128; const h = halo.getContext('2d'), g = h.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,206,110,.75)'); g.addColorStop(.35, 'rgba(255,170,70,.28)'); g.addColorStop(1, 'rgba(255,150,50,0)'); h.fillStyle = g; h.fillRect(0, 0, 128, 128); }
  const k = 1 + .07 * Math.sin(t / 260); c.drawImage(halo, x - r * 4 * k, y + r - r * 4 * k, r * 8 * k, r * 8 * k);
  c.fillStyle = '#ffb63e'; c.beginPath(); c.ellipse(x, y + r, r, r * 1.12, 0, 0, TAU); c.fill(); c.fillStyle = '#fff0b0'; c.beginPath(); c.ellipse(x, y + r * 1.08, r * .52, r * .78, 0, 0, TAU); c.fill();
  c.fillStyle = '#b3263a'; c.fillRect(x - r * .45, y - r * .2, r * .9, r * .24); c.fillRect(x - r * .45, y + r * 2.02, r * .9, r * .24);
}
function animer(c, t, haut) {
  const nuit = mood === 'nuit', L = W;
  guirlande(c, t, -10, haut - 6, L * .52, haut - 14, 34, 1, nuit); guirlande(c, t + 700, L * .48, haut - 14, L + 10, haut - 8, 30, 1, nuit);
}
return {monter, peindre, changer, vignette, animer, get heure() { return mood; }};
})();
