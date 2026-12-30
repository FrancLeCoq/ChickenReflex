/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir LICENSE. */
'use strict';
/* =====================================================================
   LES ACTEURS : Francis, le Valet, la Reine, le Roi, le renard, les objets.

   Chaque image est posée sur un maillage. Des « os » (tête, queue, pattes,
   robe, aile) tirent sur ce maillage, et des ressorts font traîner la tête et
   la queue derrière le corps. Le dessin se fait en WebGL ; sans WebGL, le
   même code bouge les images entières en 2D.

   Une « pose » est calculée à chaque image à partir de trois phases :
     entree  la cible jaillit sur son perchoir
     vie     elle bouge selon son caractère
     sortie  touchée, ratée ou esquivée
   ===================================================================== */
const Acteurs = (() => {
const RAD = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lisse = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- Planches ----------
   w,h : cadre du dessin · tw,th : taille du fichier
   c   : calques {n nom, s [x,y,l,h] dans le fichier, p [x,y] dans le cadre}
   os  : points d'articulation, en pixels du cadre
         cx,pied  aplomb du personnage
         tete     [x, y, y tout suit, y rien ne suit]
         queue    [x, y, x droite, y bas]
         hanche   [y, x de séparation gauche/droite]
         aile     [x, y] l'épaule
         robe     [y haut, y bas]
   k   : hauteur à l'écran, en part de la taille de la cible               */
const FRANCIS_OS = {cx:262, pied:650, tete:[322,372,262,418], queue:[212,372,236,478], hanche:[556,292], aile:[236,392], ventre:455};
const PLANCHES = {
  pilote:   {f:'francis-pilote',   w:500,h:680,tw:809,th:642,k:1.06,os:FRANCIS_OS,
             c:[{n:'corps',s:[0,0,459,642],p:[24,22]},{n:'aile',s:[463,0,176,178],p:[94,348]},{n:'paupieres',s:[643,0,166,68],p:[291,168]}]},
  coeur:    {f:'francis-coeur',    w:500,h:680,tw:648,th:642,k:1.06,os:FRANCIS_OS,
             c:[{n:'corps',s:[0,0,469,642],p:[17,22]},{n:'aile',s:[473,0,175,173],p:[92,347]}]},
  stupefait:{f:'francis-stupefait',w:500,h:680,tw:637,th:644,k:1.06,os:FRANCIS_OS,
             c:[{n:'corps',s:[0,0,460,644],p:[28,23]},{n:'aile',s:[464,0,173,178],p:[99,346]}]},
  triste:   {f:'francis-triste',   w:500,h:680,tw:443,th:631,k:1.06,os:{...FRANCIS_OS,aile:null},
             c:[{n:'corps',s:[0,0,443,631],p:[34,37]}]},
  valet:    {f:'valet',w:526,h:680,tw:493,th:646,k:1.06,
             os:{cx:284,pied:648,tete:[336,322,232,352],queue:[196,352,232,440],hanche:[560,296],ventre:440},
             c:[{n:'corps',s:[0,0,493,646],p:[17,18]}]},
  reine:    {f:'reine',w:469,h:680,tw:436,th:647,k:1.1,
             os:{cx:250,pied:648,tete:[276,338,250,372],queue:[166,372,178,440],robe:[400,650],ventre:430},
             c:[{n:'corps',s:[0,0,436,647],p:[17,17]}]},
  roi:      {f:'roi',w:505,h:680,tw:472,th:647,k:1.12,
             os:{cx:250,pied:648,tete:[304,338,250,372],queue:[176,372,190,440],hanche:[578,276],robe:[400,640],ventre:440},
             c:[{n:'corps',s:[0,0,472,647],p:[17,17]}]},
  renard:   {f:'renard',w:529,h:600,tw:472,th:590,k:1.0,
             os:{cx:262,pied:584,tete:[264,392,330,420],queueD:[392,540,[[155,405],[190,430],[230,448],[279,473],[291,441],[328,411],[362,379]]],ventre:480},
             c:[{n:'corps',s:[0,0,472,590],p:[50,4]}]},
  oeuf:     {f:'oeuf', w:342,h:420,tw:306,th:394,k:.80,os:{cx:171,pied:398,mou:1},c:[{n:'corps',s:[0,0,306,394],p:[18,13]}]},
  piege:    {f:'piege',w:344,h:500,tw:308,th:467,k:.96,os:{cx:171,pied:478,mou:.4},c:[{n:'corps',s:[0,0,308,467],p:[18,20]}]},
  piece:    {f:'piece',w:420,h:420,tw:410,th:410,k:.80,os:{cx:210,pied:410},c:[{n:'corps',s:[0,0,410,410],p:[5,5]}]},
  mais:     {f:'mais', w:339,h:500,tw:315,th:483,k:.98,os:{cx:170,pied:492,tige:[492,40]},c:[{n:'corps',s:[0,0,315,483],p:[11,13]}]},
  ver:      {f:'ver',  w:361,h:460,tw:316,th:286,k:1.12,os:{cx:180,pied:420,tige:[430,150]},c:[{n:'corps',s:[0,0,316,286],p:[21,141]}]},
};

/* =====================================================================
   MAILLAGE : grille de points + poids de chaque os
   ===================================================================== */
function maillage(pl, calque) {
  const [sx, sy, w, h] = calque.s, [ox, oy] = calque.p, os = pl.os;
  const pas = calque.n === 'corps' ? 18 : 30;
  const nx = Math.max(2, Math.round(w / pas)), ny = Math.max(2, Math.round(h / pas));
  const n = (nx + 1) * (ny + 1);
  const m = {n, x:new Float32Array(n), y:new Float32Array(n), v:new Float32Array(n * 4),
    tete:new Float32Array(n), queue:new Float32Array(n), pg:new Float32Array(n), pd:new Float32Array(n),
    robe:new Float32Array(n), ventre:new Float32Array(n), tige:new Float32Array(n), aile:calque.n === 'aile'};
  let i = 0;
  for (let r = 0; r <= ny; r++) for (let c = 0; c <= nx; c++, i++) {
    const x = ox + w * c / nx, y = oy + h * r / ny;
    m.x[i] = x; m.y[i] = y;
    m.v[i * 4 + 2] = (sx + w * c / nx) / pl.tw; m.v[i * 4 + 3] = (sy + h * r / ny) / pl.th;
    if (os.queue && !m.aile) {
      const [qx, qy, xd, yb] = os.queue;
      const zone = Math.max(lisse(xd + 4, xd - 52, x) * lisse(qy - 10, qy - 60, y), lisse(172, 118, x) * lisse(yb, yb - 40, y));
      m.queue[i] = zone * lisse(24, 120, Math.hypot(x - qx, y - qy));
    }
    if (os.queueD) {
      // La queue du renard commence là où s'arrête sa joue : on suit ce contour.
      const [qx, qy, bord] = os.queueD, j = Math.max(1, bord.findIndex(b => b[0] > y)), [ya, xa] = bord[j - 1], [yb, xb] = bord[j];
      const xg = y >= bord[bord.length - 1][0] ? bord[bord.length - 1][1] : xa + (xb - xa) * clamp((y - ya) / (yb - ya), 0, 1);
      m.queue[i] = lisse(xg, xg + 36, x) * lisse(140, 175, y) * lisse(20, 190, Math.hypot(x - qx, y - qy));
    }
    if (os.tete) {
      const [, , y1, y2] = os.tete;
      let k = lisse(y2, y1, y);
      if (os.queue && y > 150) k *= Math.max(lisse(os.queue[2] - 14, os.queue[2] + 14, x), lisse(205, 170, y));
      m.tete[i] = k * (1 - m.queue[i]);
    }
    if (os.hanche) {
      const [yh, xs] = os.hanche, k = lisse(yh, yh + 44, y), d = lisse(xs - 3, xs + 3, x);
      m.pg[i] = k * (1 - d); m.pd[i] = k * d;
    }
    if (os.robe) m.robe[i] = lisse(os.robe[0], os.robe[1], y);
    if (os.ventre) m.ventre[i] = Math.exp(-(((y - os.ventre) / 105) ** 2)) * (1 - m.queue[i]);
    if (os.tige) m.tige[i] = clamp((os.tige[0] - y) / (os.tige[0] - os.tige[1]), 0, 1);
  }
  const idx = new Uint16Array(nx * ny * 6); let k = 0;
  for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) {
    const a = r * (nx + 1) + c, b = a + 1, d = a + nx + 1, e = d + 1;
    idx.set([a, b, d, b, e, d], k); k += 6;
  }
  m.idx = idx; m.nom = calque.n; m.calque = calque;
  return m;
}

/* La pose au repos. Les angles sont en degrés, x/y en part de la taille. */
const REPOS = {x:0, y:0, k:1, sx:1, sy:1, rot:0, axe:0, tete:0, teteX:0, teteY:0, queue:0, aile:0,
               pg:0, pd:0, pgY:0, pdY:0, robe:0, souffle:0, clin:0, alpha:1, blanc:0, tige:0, onde:0, phase:0};

/* Calcule la position à l'écran de chaque point du maillage. */
function deformer(pl, m, p, X, Y, ech) {
  const os = pl.os, v = m.v, H = pl.h;
  const ct = Math.cos(p.tete * RAD), st = Math.sin(p.tete * RAD);
  const cq = Math.cos(p.queue * RAD), sq = Math.sin(p.queue * RAD);
  const ca = Math.cos(p.aile * RAD), sa = Math.sin(p.aile * RAD);
  const cg = Math.cos(p.pg * RAD), sg = Math.sin(p.pg * RAD);
  const cd = Math.cos(p.pd * RAD), sd = Math.sin(p.pd * RAD);
  const cr = Math.cos(p.rot * RAD), sr = Math.sin(p.rot * RAD);
  const kx = ech * p.k * p.sx, ky = ech * p.k * p.sy, ax = p.axe * H;   // axe de rotation : 0 = pieds, .5 = centre
  const [tx, ty] = os.tete || [0, 0], q = os.queue || os.queueD || [0, 0], [yh, xs] = os.hanche || [0, 0], al = os.aile;
  for (let i = 0; i < m.n; i++) {
    let x = m.x[i], y = m.y[i], w;
    if (m.aile) {
      const dx = x - al[0], dy = y - al[1];
      x = al[0] + dx * ca - dy * sa; y = al[1] + dx * sa + dy * ca;
    } else {
      if ((w = m.queue[i])) { const dx = x - q[0], dy = y - q[1]; x += w * (dx * cq - dy * sq - dx); y += w * (dx * sq + dy * cq - dy); }
      if ((w = m.pg[i])) { const dx = x - (xs - 66), dy = y - yh; x += w * (dx * cg - dy * sg - dx); y += w * (dx * sg + dy * cg - dy + p.pgY * H); }
      if ((w = m.pd[i])) { const dx = x - (xs + 40), dy = y - yh; x += w * (dx * cd - dy * sd - dx); y += w * (dx * sd + dy * cd - dy + p.pdY * H); }
    }
    if ((w = m.tete[i])) { const dx = x - tx, dy = y - ty; x += w * (dx * ct - dy * st - dx + p.teteX * H); y += w * (dx * st + dy * ct - dy + p.teteY * H); }
    if ((w = m.ventre[i])) x += (x - os.cx) * p.souffle * w;
    if ((w = m.robe[i])) x += w * (p.robe * H + (x - os.cx) * Math.abs(p.robe) * 1.2);
    if ((w = m.tige[i])) { x += w * w * p.tige * H + Math.sin(w * 5 + p.phase) * p.onde * H * w; }
    const dx = (x - os.cx) * kx, dy = (y - os.pied + ax) * ky;
    v[i * 4] = X + dx * cr - dy * sr;
    v[i * 4 + 1] = Y - ax * ky + dx * sr + dy * cr;
  }
}

/* =====================================================================
   THÉÂTRE : la toile sur laquelle jouent les acteurs
   ===================================================================== */
const VS = `attribute vec4 a;uniform vec2 r;varying vec2 u;varying vec2 q;
void main(){u=a.zw;q=a.xy;gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);}`;
const FS = `precision mediump float;varying vec2 u;varying vec2 q;uniform sampler2D t;uniform float o;uniform float b;uniform vec3 m;
void main(){vec4 c=texture2D(t,u);
if(m.z>0.){vec2 d=q-m.xy;float k=d.y<0.?smoothstep(m.z*1.02,m.z*1.02-1.5,abs(d.x)):smoothstep(m.z,m.z-1.5,length(d));c*=k;}
c.rgb=mix(c.rgb,vec3(c.a),b);gl_FragColor=c*o;}`;

class Theatre {
  constructor(toile) {
    this.toile = toile; this.images = {}; this.mailles = {}; this.dpr = 1; this.L = this.H = 1;
    for (const k in PLANCHES) this.mailles[k] = PLANCHES[k].c.map(c => maillage(PLANCHES[k], c));
    const opt = {alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false};
    this.gl = toile.getContext('webgl2', opt) || toile.getContext('webgl', opt);
    if (this.gl) {
      this.preparer();
      toile.addEventListener('webglcontextlost', e => { e.preventDefault(); this.perdu = true; });
      toile.addEventListener('webglcontextrestored', () => { this.perdu = false; this.preparer(); for (const k in this.images) this.texture(k); });
    } else this.c2 = toile.getContext('2d');
  }
  preparer() {
    const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    this.u = {}; for (const n of ['r', 't', 'o', 'b', 'm']) this.u[n] = gl.getUniformLocation(p, n);
    this.a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(this.a);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.tex = {};
    for (const k in this.mailles) for (const m of this.mailles[k]) {
      m.vb = gl.createBuffer(); m.ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    }
  }
  texture(k) {
    const gl = this.gl; if (!gl || this.perdu) return;
    const t = this.tex[k] = gl.createTexture(), v2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.images[k]);
    for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (v2) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, v2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  }
  charger(noms, base) {
    return Promise.all(noms.map(k => new Promise(ok => {
      if (this.images[k]) return ok();
      const im = new Image();
      im.onload = () => { this.images[k] = im; this.texture(k); ok(); };
      im.onerror = () => ok();                       // absente : le jeu dessinera l'emoji
      im.src = base + PLANCHES[k].f + '.webp';
    })));
  }
  pret(k) { return !!this.images[k]; }
  taille(L, H, dpr) {
    this.L = L; this.H = H; this.dpr = dpr;
    this.toile.width = Math.round(L * dpr); this.toile.height = Math.round(H * dpr);
  }
  effacer() {
    if (this.gl) { const gl = this.gl; gl.viewport(0, 0, this.toile.width, this.toile.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(this.u.r, this.L, this.H); }
    else { this.c2.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); this.c2.clearRect(0, 0, this.L, this.H); }
  }
  /* X,Y : aplomb des pieds en px · taille : taille de la cible · masque [x,y,rayon] : médaillon */
  dessiner(k, p, X, Y, taille, masque) {
    const pl = PLANCHES[k]; if (!this.images[k] || p.alpha <= .004) return;
    const ech = taille * pl.k / pl.h;
    X += p.x * taille; Y += p.y * taille;
    if (this.c2) return this.dessiner2D(pl, k, p, X, Y, ech, masque);
    const gl = this.gl; if (this.perdu) return;
    gl.bindTexture(gl.TEXTURE_2D, this.tex[k]);
    gl.uniform1f(this.u.b, p.blanc); masque ? gl.uniform3f(this.u.m, ...masque) : gl.uniform3f(this.u.m, 0, 0, 0);
    for (const m of this.mailles[k]) {
      if (m.nom === 'paupieres' && p.clin < .5) continue;
      deformer(pl, m, p, X, Y, ech);
      gl.uniform1f(this.u.o, p.alpha);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(this.a, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.idx.length, gl.UNSIGNED_SHORT, 0);
    }
  }
  dessiner2D(pl, k, p, X, Y, ech, masque) {
    const c = this.c2, os = pl.os, ax = p.axe * pl.h * ech * p.k * p.sy;
    c.save();
    if (masque) { const [x, y, r] = masque; c.beginPath(); c.rect(x - r, 0, 2 * r, y); c.arc(x, y, r, 0, Math.PI); c.clip(); }
    c.globalAlpha = p.alpha; c.translate(X, Y - ax); c.rotate(p.rot * RAD); c.translate(0, ax);
    c.scale(ech * p.k * p.sx, ech * p.k * p.sy); c.translate(-os.cx, -os.pied);
    for (const q of pl.c) {
      if (q.n === 'paupieres' && p.clin < .5) continue;
      c.save();
      if (q.n === 'aile') { c.translate(...os.aile); c.rotate(p.aile * RAD); c.translate(-os.aile[0], -os.aile[1]); }
      c.drawImage(this.images[k], ...q.s, ...q.p, q.s[2], q.s[3]); c.restore();
    }
    c.restore();
  }
}

/* =====================================================================
   ACTEUR : un personnage en scène
   ===================================================================== */
const osc = (t, periode, dec = 0) => Math.sin((t / periode + dec) * Math.PI * 2);
const sortieDouce = t => 1 - (1 - t) ** 3;

class Acteur {
  /* perso : clé de jeu (francis, valet, reine, roi, fox, bomb, egg, corn, worm, coin) */
  constructor(perso, x, y, taille) {
    Object.assign(this, {perso, x, y, taille, phase:'entree', depuis:0, age:0, duree:0, grain:Math.random() * 10, fini:false, hate:0});
    this.image = {francis:'pilote', fox:'renard', bomb:'piege', egg:'oeuf', corn:'mais', worm:'ver', coin:'piece'}[perso] || perso;
    this.p = {...REPOS}; this.r = {tete:[0, 0], queue:[0, 0], robe:[0, 0]}; this.px = null;
  }
  jouer(phase, duree = 0) { this.phase = phase; this.depuis = 0; this.duree = duree; }

  avancer(dt) {
    dt = Math.min(dt, 50); this.age += dt; this.depuis += dt;
    const p = Object.assign(this.p, REPOS);
    (CHOREGRAPHIE[this.phase] || CHOREGRAPHIE.vie)(this, p, this.depuis);
    // Les ressorts : tête, queue et robe suivent le corps avec un temps de retard.
    const s = dt / 1000, vx = this.px === null ? 0 : (p.x - this.px) / Math.max(s, .004), vy = this.px === null ? 0 : (p.y - this.py) / Math.max(s, .004);
    this.px = p.x; this.py = p.y;
    const tire = (r, but, raide, frein) => { for (let i = 0; i < 2; i++) { const h = s / 2; r[1] += ((but - r[0]) * raide - r[1] * frein) * h; r[0] += r[1] * h; } return r[0]; };
    p.tete = clamp(tire(this.r.tete, p.tete - clamp(vx * 5, -14, 14) + clamp(vy * 3, -9, 9), 520, 26), -32, 32);
    p.queue = clamp(tire(this.r.queue, p.queue + clamp(vy * 7, -26, 26) - clamp(vx * 6, -20, 20), 260, 13), -40, 40);
    p.robe = clamp(tire(this.r.robe, p.robe - clamp(vx * .02, -.06, .06) - p.rot * .0009, 200, 9), -.12, .12);
    if (this.duree && this.depuis >= this.duree && this.phase.startsWith('sort')) this.fini = true;
  }
}

/* Le jaillissement : déjà bien visible à la première image (c'est un jeu de
   réflexes), puis un rebond amorti. */
function jaillir(p, t) {
  p.k *= 1 - .28 * Math.exp(-t / 55) * Math.cos(t / 42);
  const e = .20 * Math.exp(-t / 80) * Math.cos(t / 46);
  p.sy *= 1 + e; p.sx *= 1 - e * .8;
  p.blanc = Math.max(0, .32 - t / 150);
}

/* ---------- Le caractère de chacun, tant que la cible est là ---------- */
const VIE = {
  // Francis : petits coups de tête de poule, claquettes, frisson d'aile.
  francis(a, p, t) {
    const pas = Math.floor(t / 190 + a.grain);
    p.tete = [-9, 7, -2, 11, 1, -12, 5][pas % 7];
    p.teteX = [0, .012, -.008, .014, 0, -.01, .01][pas % 7];
    const d = osc(t, 380);
    p.y = -Math.abs(d) * .035; p.sy *= 1 + .03 * osc(t, 190, .25); p.sx *= 1 - .02 * osc(t, 190, .25);
    if (d > 0) { p.pg = 14 * d; p.pgY = -.03 * d; } else { p.pd = 14 * d; p.pdY = .03 * d; }
    p.aile = 10 + 10 * osc(t, 130) + 78 * Math.max(0, 1 - t / 330) * Math.abs(osc(t, 120));
    p.queue = 7 * osc(t, 300); p.rot = 2.2 * osc(t, 760);
    p.clin = t > 420 && t < 520 ? 1 : 0;
  },
  // Le Valet : il se dandine, épaule après épaule, et salue du béret.
  valet(a, p, t) {
    const d = osc(t, 520);
    p.rot = 6 * d; p.x = .022 * d; p.y = -.02 * Math.abs(d);
    if (d > 0) { p.pg = 16 * d; p.pgY = -.035 * d; } else { p.pd = 16 * d; p.pdY = .035 * d; }
    p.tete = -9 * d + (t > 300 && t < 620 ? 13 : 0); p.queue = 9 * osc(t, 260); p.souffle = .03 * osc(t, 260);
  },
  // La Reine : une pirouette en entrant, puis le balancement de la robe.
  reine(a, p, t) {
    const tour = clamp(t / 340, 0, 1);
    if (tour < 1) { const c = Math.cos(sortieDouce(tour) * Math.PI * 2); p.sx *= Math.abs(c) < .16 ? .16 * Math.sign(c || 1) : c; }
    p.robe = .038 * osc(t, 620); p.tete = 6 * osc(t, 620, .2) - 2; p.x = .014 * osc(t, 620, .1);
    p.y = -.012 * (1 + osc(t, 310)); p.queue = 6 * osc(t, 420);
  },
  // Le Roi : il tombe de tout son poids, puis bombe le torse.
  roi(a, p, t) {
    if (t < 90) { p.y = -.16 * (1 - (t / 90) ** 2); p.sy *= 1.08; }
    else { const e = Math.exp(-(t - 90) / 90) * Math.cos((t - 90) / 34); p.sy *= 1 - .17 * e; p.sx *= 1 + .14 * e; }
    p.souffle = .055 + .055 * osc(t, 640); p.teteY = -.008 * (1 + osc(t, 640)); p.tete = -4 + 7 * osc(t, 1100);
    p.robe = .022 * osc(t, 900); p.queue = 5 * osc(t, 640); p.sy *= 1 + .015 * osc(t, 640);
  },
  // Le renard : il ondule, la queue fouette, il avance vers toi.
  fox(a, p, t) {
    p.x = .03 * osc(t, 700); p.rot = 3 * osc(t, 700, .2); p.k *= 1 + .07 * clamp(t / 700, 0, 1);
    p.tete = 8 * osc(t, 460); p.teteY = .012 * osc(t, 230); p.queue = 15 * osc(t, 340);
    p.sy *= 1 + .025 * osc(t, 230); p.souffle = .02 * osc(t, 230);
  },
  bomb(a, p, t) { p.rot = 4 * osc(t, 90) * (.4 + clamp(t / 500, 0, 1)); p.k *= 1 + .04 * Math.abs(osc(t, 240)); },
  egg(a, p, t) { const e = Math.exp(-t / 700); p.rot = 13 * osc(t, 420) * e; p.y = -.05 * Math.abs(osc(t, 420)) * e; p.sy *= 1 + .03 * osc(t, 210); },
  corn(a, p, t) { p.tige = .055 * osc(t, 460); p.y = -.03 * Math.abs(osc(t, 460)); p.sy *= 1 + .03 * osc(t, 230); },
  worm(a, p, t) { p.tige = .07 * osc(t, 420); p.onde = .02; p.phase = t / 60; p.sy *= 1 + .09 * osc(t, 260); p.sx *= 1 - .06 * osc(t, 260); },
  coin(a, p, t) { const c = Math.cos(t / 150); p.sx *= Math.abs(c) < .12 ? .12 * Math.sign(c || 1) : c; p.y = -.03 - .02 * osc(t, 500); },
};

/* ---------- Touché : la fête, en « duree » ms (le temps mort du niveau) ---------- */
const TOUCHE = {
  // Yeux en cœur, bond, battement d'ailes et vrille.
  francis(a, p, k, t) {
    a.image = 'coeur';
    const s = Math.sin(clamp(k * 1.12, 0, 1) * Math.PI);
    p.y = -.42 * s - .5 * lisse(.72, 1, k); p.rot = -10 * s; p.axe = .45;
    const v = Math.cos(lisse(.22, .74, k) * Math.PI * 2); p.sx *= Math.abs(v) < .14 ? .14 * Math.sign(v || 1) : v;
    p.sy *= 1 + .14 * Math.sin(k * Math.PI * 2);
    p.aile = 48 + 52 * osc(t, 88); p.pg = 34 * s; p.pd = -30 * s; p.queue = 24 * osc(t, 110); p.tete = -12 * s;
  },
  // La roue.
  valet(a, p, k) { p.axe = .46; p.rot = 360 * sortieDouce(k); p.y = -.34 * Math.sin(k * Math.PI) - .2 * lisse(.7, 1, k); p.x = .22 * Math.sin(k * Math.PI * 2) * .6; p.pg = 30; p.pd = -30; },
  // Double pirouette qui s'élève.
  reine(a, p, k) { const v = Math.cos(k * Math.PI * 4); p.sx *= Math.abs(v) < .14 ? .14 * Math.sign(v || 1) : v; p.y = -.5 * k * k - .1 * Math.sin(k * Math.PI); p.robe = .1; p.tete = -8; },
  // Il s'accroupit, puis décolle.
  roi(a, p, k) { const b = lisse(0, .26, k), d = clamp((k - .26) / .74, 0, 1); p.sy *= 1 - .22 * b * (1 - lisse(.26, .4, k)) + .16 * d; p.sx *= 1 + .16 * b * (1 - lisse(.26, .4, k)) - .08 * d; p.y = -.78 * d * d; p.pg = 18 * d; p.pd = -18 * d; p.tete = -10 * b; p.robe = .06 * Math.sin(d * 9); },
  // Le renard mordu à l'hameçon : il te saute dessus.
  fox(a, p, k) { p.k *= 1 + .75 * sortieDouce(k); p.y = .16 * k; p.tete = 14 * Math.sin(k * 16); p.queue = 25 * Math.sin(k * 14); p.alpha = 1 - lisse(.62, 1, k); },
  bomb(a, p, k) { p.k *= 1 + .5 * k; p.blanc = clamp(k * 5, 0, 1); p.alpha = 1 - lisse(.1, .34, k); },
  objet(a, p, k) { p.k *= 1 + .5 * k; p.blanc = clamp(1 - k * 2.4, 0, 1); p.alpha = 1 - lisse(.05, .42, k); },
};

const CHOREGRAPHIE = {
  entree(a, p, t) { jaillir(p, t); VIE[a.perso](a, p, t); if (a.hate > .7) p.x += .008 * osc(t, 60) * (a.hate - .7) / .3; },
  sortieTouche(a, p, t) {
    const k = clamp(t / a.duree, 0, 1), f = TOUCHE[a.perso];
    (f || TOUCHE.objet)(a, p, k, t);
    if (f && a.perso !== 'fox' && a.perso !== 'bomb') { p.blanc = Math.max(0, .7 - t / 70); p.k *= 1 - .45 * lisse(.72, 1, k); p.alpha = 1 - lisse(.84, 1, k); }
  },
  // Trop tard : Francis fond en larmes, les autres tournent le dos.
  sortieRate(a, p, t) {
    const k = clamp(t / a.duree, 0, 1);
    if (a.perso === 'francis') { a.image = 'triste'; p.tete = 10 * k; p.queue = -18; p.sy *= 1 - .08 * Math.sin(k * Math.PI * 3); }
    else if (PLANCHES[a.image].os.tete) { p.sx *= 1 - 1.9 * lisse(0, .4, k); p.tete = 12; }
    p.y = .75 * lisse(.35, 1, k) ** 1.5; p.rot = 14 * lisse(.3, 1, k); p.k *= 1 - .3 * lisse(.4, 1, k); p.alpha = 1 - lisse(.62, 1, k);
  },
  // Bien vu : le renard file, l'œuf piégé fait long feu.
  sortieEsquive(a, p, t) {
    const k = clamp(t / a.duree, 0, 1);
    if (a.perso === 'fox') { p.x = 1.3 * k * k; p.y = -.1 * Math.abs(Math.sin(k * 9)); p.rot = 9 * Math.sin(k * 9); p.queue = 22 * Math.sin(k * 18); p.sx *= 1 - .1 * k; }
    else { p.y = .7 * k * k; p.rot = 50 * k; }
    p.k *= 1 - .25 * k; p.alpha = 1 - lisse(.6, 1, k);
  },

  /* ---------- Francis hors partie ---------- */
  accueil(a, p, t) {
    jaillir(p, t); const pas = Math.floor(t / 900), tir = Math.abs(Math.sin(pas * 12.9898 + a.grain) * 43758.5453) % 1;
    a.image = 'pilote';
    p.souffle = .016 * osc(t, 2100); p.sy *= 1 + .010 * osc(t, 2100); p.teteY = -.004 * osc(t, 2100, .1);
    p.tete = tir < .25 ? -9 : tir < .5 ? 8 : tir < .62 ? 3 : 0; p.teteX = tir > .8 ? .012 : 0;
    p.queue = 4 * osc(t, 1700) + (tir > .7 ? 8 * osc(t, 300) : 0);
    p.clin = (t % 2700) > 2580 || (t % 6100) > 5990 ? 1 : 0;
    const f = t % 5400; if (f > 4300 && f < 5200) { const k = (f - 4300) / 900, s = Math.sin(k * Math.PI); p.aile = (52 + 40 * osc(t, 130)) * s; p.y = -.07 * Math.abs(Math.sin(k * Math.PI * 3)); p.tete = -7 * s; }
  },
  // On touche Francis sur l'accueil : il est ravi.
  caresse(a, p, t) { TOUCHE.francis(a, p, clamp(t / 760, 0, .72), t); if (t > 760) a.jouer('accueil'); },
  victoire(a, p, t) {
    jaillir(p, t); a.image = 'coeur'; const c = t % 980, k = clamp(c / 560, 0, 1), s = Math.sin(k * Math.PI);
    p.y = -.24 * s; p.sy *= c < 560 ? 1 + .06 * s : 1 - .10 * Math.exp(-(c - 560) / 80) * Math.cos((c - 560) / 38);
    p.aile = s > 0 && c < 560 ? 44 + 46 * osc(t, 100) : 6 * osc(t, 300); p.pg = 24 * s; p.pd = -22 * s; p.rot = 5 * osc(t, 1960); p.queue = 12 * osc(t, 240); p.tete = 6 * osc(t, 490);
  },
  defaite(a, p, t) {
    jaillir(p, t); a.image = 'triste';
    p.sy *= 1 - .022 * Math.max(0, osc(t, 420)); p.tete = 7 + 3 * osc(t, 1700); p.teteY = .008 * Math.max(0, osc(t, 420)); p.queue = -14 + 3 * osc(t, 1700); p.souffle = .015 * osc(t, 420);
  },

  /* ---------- Le médaillon du tableau d'affichage ---------- */
  veille(a, p, t) { a.image = 'pilote'; p.tete = [-6, 5, 0, 8, -3][Math.floor(t / 520) % 5]; p.sy *= 1 + .008 * osc(t, 700); p.clin = (t % 1900) > 1800 ? 1 : 0; },
  ravi(a, p, t) { a.image = 'coeur'; const e = Math.exp(-t / 260); p.y = -.10 * Math.abs(Math.sin(t / 90)) * e; p.tete = 11 * Math.sin(t / 60) * e; p.k *= 1 + .12 * Math.exp(-t / 90); },
  choque(a, p, t) { a.image = 'stupefait'; const e = Math.exp(-t / 320); p.x = .035 * Math.sin(t / 18) * e; p.k *= 1 + .2 * Math.exp(-t / 140); p.tete = -8 * e; },
  decu(a, p, t) { a.image = 'triste'; p.tete = 9; p.y = .015 * Math.min(1, t / 160); p.sy *= 1 - .015 * Math.max(0, osc(t, 300)); },
  malin(a, p, t) { a.image = 'pilote'; p.clin = t > 60 && t < 460 ? 1 : 0; p.tete = 9 * Math.sin(Math.min(t / 420, 1) * Math.PI * 2); },
  presse(a, p, t) { a.image = 'stupefait'; p.x = .008 * osc(t, 70); p.tete = 5 * osc(t, 260); },
};

return {Theatre, Acteur, PLANCHES, CHOREGRAPHIE};
})();
