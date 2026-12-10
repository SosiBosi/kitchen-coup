// ===================== Interactive route map v7 (real geography, crisp pixel art) =====================
// Cities are placed from real lat/lon, rotated so that Rostov→Moscow runs left→right.
// The art is drawn on a 960x300 logical pixel layer, then scaled "sharp-bilinear" into a canvas buffer
// that matches the element's CSS size × devicePixelRatio. Labels are drawn natively (crisp text),
// tooltips are an HTML overlay (#map-tip). Contacts on the map can be phoned.
(function(){
const GEO = { rostov:[39.72,47.23], shakhty:[40.21,47.71], kamensk:[40.27,48.32], boguchar:[40.55,49.93], voronezh:[39.20,51.67],
  lipetsk:[39.60,52.61], elets:[38.50,52.62], tula:[37.62,54.19], km200:[37.55,54.62], moscow:[37.62,55.75], camp:[39.30,47.05],
  kursk:[36.19,51.73] };
const RIVERS = {
  don:[[38.3,54.05],[38.6,53.6],[39.1,53.0],[38.95,52.4],[39.05,51.9],[39.15,51.55],[39.5,51.0],[40.1,50.45],[40.45,50.15],[41.0,49.9],[41.8,49.4],[42.6,48.9],[43.6,48.7],[42.9,48.2],[42.1,47.65],[41.2,47.55],[40.5,47.5],[40.0,47.3],[39.72,47.2],[39.2,47.15],[38.8,47.1]],
  donets:[[36.6,50.6],[37.4,49.6],[38.3,49.0],[39.3,48.6],[40.27,48.32],[40.6,48.0],[40.9,47.62]],
  oka:[[36.0,52.9],[36.1,53.6],[36.25,54.5],[37.0,54.9],[37.4,54.92],[38.1,55.0],[38.75,55.1],[39.5,55.0]],
  voronezhR:[[39.6,52.6],[39.4,52.2],[39.25,51.8],[39.15,51.55]],
  moskva:[[36.9,55.72],[37.35,55.8],[37.62,55.74],[37.9,55.62],[38.4,55.35],[38.75,55.1]],
  sosna:[[37.1,52.45],[37.7,52.55],[38.5,52.6],[39.0,52.5]],
  upa:[[37.9,53.95],[37.62,54.17],[37.3,54.3],[36.9,54.45]],
};
const RIVER_W = {don:4, donets:3, oka:4, voronezhR:2, moskva:2, sosna:2, upa:2};
const W = 960, H = 300, A = GEO.rostov, B = GEO.moscow, LONK = 0.64;
const ax = (B[0]-A[0])*LONK, ay = B[1]-A[1], AL = Math.hypot(ax, ay), dx = ax/AL, dy = ay/AL, K = 784/AL;
function projF(lon, lat){ const px = (lon-A[0])*LONK, py = lat-A[1]; const u = px*dx + py*dy, v = -px*dy + py*dx; return [88 + u*K, 158 - v*K]; }
function proj(lon, lat){ const p = projF(lon, lat); return [Math.round(p[0]), Math.round(p[1])]; }
const P = id => proj(...(GEO[id] || GEO.rostov));
const R = (g,x,y,w,h,c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
let seed = 1; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
const hsh = i => { const s = Math.sin(i*12.9898 + 78.233)*43758.5453; return s - Math.floor(s); };
const clampN = (v,a,b) => Math.max(a, Math.min(b, v));
const isNight = () => { const hh = (START_HOUR + (S ? S.hour : 0)) % 24; return hh>=22 || hh<4; };
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
function pcircle(g, cx, cy, r, col){ g.fillStyle = col; const ri = Math.round(r); for(let yy=-ri; yy<=ri; yy++){ const w = Math.floor(Math.sqrt(r*r - yy*yy)); g.fillRect(Math.round(cx)-w, Math.round(cy)+yy, w*2+1, 1); } }
// sample a polyline into ~1px steps (Catmull-Rom when smooth)
function sample(pts, smooth){ const out = [];
  for(let i=0;i<pts.length-1;i++){ const p0 = pts[Math.max(0,i-1)], p1 = pts[i], p2 = pts[i+1], p3 = pts[Math.min(pts.length-1,i+2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0]-p1[0], p2[1]-p1[1])*1.5));
    for(let k=0;k<n;k++){ const t = k/n;
      if(!smooth){ out.push([p1[0]+(p2[0]-p1[0])*t, p1[1]+(p2[1]-p1[1])*t]); continue; }
      const t2 = t*t, t3 = t2*t;
      out.push([0.5*((2*p1[0]) + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                0.5*((2*p1[1]) + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]); } }
  out.push(pts[pts.length-1]); return out; }
function stamp(g, sp, w, col, oy){ g.fillStyle = col; const h = Math.floor(w/2); oy = oy||0; for(const [x,y] of sp) g.fillRect(Math.round(x)-h, Math.round(y)-h+oy, w, w); }
function makeNoise(sd, cell){ seed = sd; const gw = Math.ceil(W/cell)+2, gh = Math.ceil(H/cell)+2, G = []; for(let i=0;i<gw*gh;i++) G.push(rnd());
  return (x,y)=>{ const fx = x/cell, fy = y/cell, ix = fx|0, iy = fy|0, tx = fx-ix, ty = fy-iy, sx = tx*tx*(3-2*tx), sy = ty*ty*(3-2*ty);
    const a = G[iy*gw+ix], b = G[iy*gw+ix+1], c = G[(iy+1)*gw+ix], d = G[(iy+1)*gw+ix+1]; return a + (b-a)*sx + (c-a)*sy + (a-b-c+d)*sx*sy; }; }
const hex = c => [parseInt(c.slice(1,3),16), parseInt(c.slice(3,5),16), parseInt(c.slice(5,7),16)];

// ---------- the road (index-aligned with ROUTE) ----------
let roadPts = null, roadLen = null;
function road(){ if(roadPts) return roadPts;
  roadPts = ROUTE.map(r => projF(...(GEO[r.id] || GEO.rostov)));
  { const r1 = roadPts[1], r2 = roadPts[2], L = Math.hypot(r2[0]-r1[0], r2[1]-r1[1]); roadPts[0] = [r1[0] - (r2[0]-r1[0])/L*40, r1[1] - (r2[1]-r1[1])/L*40]; } // the camp: down the M4, toward the front
  roadLen = [0]; for(let i=1;i<roadPts.length;i++) roadLen.push(roadLen[i-1] + Math.hypot(roadPts[i][0]-roadPts[i-1][0], roadPts[i][1]-roadPts[i-1][1]));
  return roadPts; }
// point at arc length d (extrapolated past both ends)
function roadAt(d){ road(); const n = roadPts.length; let i = 0;
  if(d <= 0){ const a = roadPts[1], b = roadPts[0], L = roadLen[1]; return [b[0] + (b[0]-a[0])/L*(-d), b[1] + (b[1]-a[1])/L*(-d), Math.atan2(a[1]-b[1], a[0]-b[0])]; }
  if(d >= roadLen[n-1]){ const a = roadPts[n-2], b = roadPts[n-1], L = roadLen[n-1]-roadLen[n-2], e = d-roadLen[n-1]; return [b[0] + (b[0]-a[0])/L*e, b[1] + (b[1]-a[1])/L*e, Math.atan2(b[1]-a[1], b[0]-a[0])]; }
  while(roadLen[i+1] < d) i++;
  const a = roadPts[i], b = roadPts[i+1], t = (d-roadLen[i])/(roadLen[i+1]-roadLen[i]);
  return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, Math.atan2(b[1]-a[1], b[0]-a[0])]; }
const nodeD = i => { road(); return roadLen[clampN(i, 0, roadLen.length-1)]; };

// ---------- static layer (terrain, fields, forests, rivers, roads) ----------
let base = null;
function buildBase(){
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  // 1) terrain: dry steppe (south, left) → forest-steppe → mixed forest (north, right), Bayer-dithered bands
  const PAL = ['#b3a263','#a49b5c','#8f9152','#7a8549','#647640','#516737'].map(hex);
  const n1 = makeNoise(7, 46), n2 = makeNoise(11, 13), img = g.createImageData(W, H), d = img.data;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const v = x/W*0.95 + (n1(x,y)*0.65 + n2(x,y)*0.35 - 0.5)*0.55 + 0.02;
    const band = clampN(v*5, 0, 4.999), i = band|0, f = band - i, th = BAYER[(y&3)*4 + (x&3)];
    let col = PAL[f > th ? i+1 : i], m = 1;
    const e = Math.min(x, W-1-x, y, H-1-y); if(e < 14 && th > e/14) m = 0.82;           // dithered vignette
    const o = (y*W + x)*4; d[o] = col[0]*m; d[o+1] = col[1]*m; d[o+2] = col[2]*m; d[o+3] = 255; }
  g.putImageData(img, 0, 0);
  // 2) fields with furrows and shelter belts (лесополосы), dense in the south
  seed = 21;
  const FIELDS = [['#c4ad5e','#b9a254'],['#8aa04c','#7e9444'],['#7c6040','#6e5436'],['#a59640','#998a38'],['#b7b070','#aaa364']];
  for(let i=0;i<420;i++){ const x = rnd()*W|0, y = rnd()*H|0, k = x/W;
    if(rnd() > 1.05 - k*1.25) continue;
    const w = 14 + rnd()*26|0, h = 7 + rnd()*9|0, sk = (rnd()-.5)*0.6, F = FIELDS[rnd()*FIELDS.length|0], sun = F[0]==='#a59640';
    for(let r=0;r<h;r++){ const ox = Math.round(r*sk); g.fillStyle = r%2 ? F[1] : F[0]; g.fillRect(x+ox, y+r, w, 1);
      if(sun && r%2===0) for(let q=1;q<w;q+=3){ g.fillStyle = '#e6c63e'; g.fillRect(x+ox+q, y+r, 1, 1); } }
    if(rnd() < 0.75){ const ox = Math.round(h*sk); for(let q=0;q<w;q+=2){ g.fillStyle = q%4 ? '#3c5a2e' : '#2c4424'; g.fillRect(x+ox+q, y+h, 2, 1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x+ox+q+1, y+h+1, 1, 1); } } }
  // 3) rivers sampled now (trees grow along them)
  const rivers = Object.entries(RIVERS).map(([k,pts]) => [k, sample(pts.map(p=>projF(...p)), true)]);
  // 4) forests: noise clumps, thicker towards Moscow, plus riparian woods
  const nf = makeNoise(5, 22);
  const tree = (x,y) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x+1, y+3, 4, 2);
    g.fillStyle = '#22341a'; g.fillRect(x+1, y-1, 3, 1); g.fillRect(x, y, 5, 3); g.fillRect(x+1, y+3, 3, 1);
    g.fillStyle = '#365428'; g.fillRect(x+1, y, 3, 2); g.fillStyle = '#4f7236'; g.fillRect(x+1, y, 1, 1); g.fillRect(x+2, y-1, 1, 1); };
  seed = 33;
  for(let y=2;y<H-4;y+=3) for(let x=((y/3)%2)*2; x<W-4; x+=4){ const k = x/W, th = 0.80 - k*0.36;
    if(nf(x,y) > th && rnd() < 0.9) tree(x + (rnd()*2|0), y); }
  for(const [k,sp] of rivers){ for(let i=0;i<sp.length;i+=5){ if(rnd() > 0.32) continue; const [x,y] = sp[i], s = rnd()<.5?-1:1; tree(Math.round(x + s*(4+rnd()*6)), Math.round(y + s*(3+rnd()*4))); } }
  // 5) rivers: dark bank, water, highlight on the north bank; Voronezh reservoir
  for(const [k,sp] of rivers){ const w = RIVER_W[k]; stamp(g, sp, w+2, '#2b4756'); }
  { const v = proj(39.25, 51.75); for(let i=-9;i<=9;i++){ pcircle(g, v[0]+i*0.2, v[1]-i*0.9, 2.4, '#2b4756'); } for(let i=-9;i<=9;i++) pcircle(g, v[0]+i*0.2, v[1]-i*0.9, 1.4, '#4a87a8'); }
  for(const [k,sp] of rivers){ const w = RIVER_W[k]; stamp(g, sp, w, '#4a87a8'); }
  for(const [k,sp] of rivers){ const w = RIVER_W[k]; if(w >= 3){ stamp(g, sp.filter((_,i)=>i%7<4), 1, '#86c0da', -1); } }
  // 6) roads: side road to Kursk, dirt track from the camp, the M4 itself
  const rp = road().map(p=>[p[0],p[1]]), vor = rp[ROUTE.findIndex(r=>r.id==='voronezh')], ku = projF(...GEO.kursk);
  const side = sample([vor, [vor[0]-14, vor[1]-40], [ku[0]+6, ku[1]+30], ku], true);
  stamp(g, side, 4, '#3a3428'); stamp(g, side, 2, '#8a7c62');
  
  const m4 = sample([[rp[0][0]*3-rp[1][0]*2, rp[0][1]*3-rp[1][1]*2]].concat(rp), false);
  stamp(g, m4, 7, '#1c1a16'); stamp(g, m4, 5, '#4c4942'); stamp(g, m4.filter((_,i)=>i%9<4), 1, '#a8a088');
  // 7) MKAD ring
  const mc = P('moscow'); for(let a=0;a<6.3;a+=0.02){ const x = mc[0] + Math.cos(a)*26, y = mc[1] - 4 + Math.sin(a)*15; R(g, x-1, y-1, 3, 3, '#26241f'); }
  for(let a=0;a<6.3;a+=0.02){ const x = mc[0] + Math.cos(a)*26, y = mc[1] - 4 + Math.sin(a)*15; R(g, x, y, 1, 1, '#6e695e'); }
  // 8) scattered hamlets
  seed = 77;
  for(let i=0;i<46;i++){ const p = m4[rnd()*m4.length|0], s = rnd()<.5?-1:1, x = Math.round(p[0] + (rnd()-.5)*40), y = Math.round(p[1] + s*(10 + rnd()*26));
    for(let q=0;q<2+rnd()*3;q++){ const hx = x + q*4 + (rnd()*2|0), hy = y + (rnd()*3|0); R(g, hx, hy, 3, 2, '#d8cfb8'); R(g, hx, hy-1, 3, 1, rnd()<.5 ? '#8a3a2a' : '#5a6a7a'); R(g, hx, hy+2, 3, 1, 'rgba(0,0,0,.25)'); } }
  return c; }

// ---------- sprites ----------
function spriteCanvas(rows, pal){ const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const g = c.getContext('2d');
  rows.forEach((r,y)=>{ for(let x=0;x<r.length;x++){ const ch = r[x]; if(ch==='.') continue; g.fillStyle = pal[ch] || '#f0f'; g.fillRect(x,y,1,1); } }); return c; }
let SPR = null;
function sprites(){ if(SPR) return SPR;
  const mi8 = spriteCanvas([
    "...............kk.........",
    "............kkkOOkkk......",
    "k..........kOllllllOkk....",
    "Ok........kOOlllllllOOkk..",
    "OOk.....kkOOwOwOwOwOOObbk.",
    "kOOkkkkkOOOOOOOOOOOOOObbbk",
    ".kOOOOOOOooooooooooooOOOOk",
    "..kkkkkkkkkoooooooooooook.",
    "...........k.kk.....kk....",
  ], {k:'#141810', O:'#5d6a40', o:'#434d2e', l:'#7d8a5a', b:'#a8d4e2', w:'#232a1a'});
  const ka52 = spriteCanvas([
    "..............kk........",
    "k.............kk........",
    "Gk..........kkGGkk......",
    "GGk.......kkGGGGbbbk....",
    "kGGkkkkkkkGLLGGGbbbbk...",
    ".kGGGGGGGGGGGGGGGGGGGkk.",
    "..kkkkkkkkgggggggggggGGk",
    "........kgggkkkkkgggkk..",
    "........kkkk.....kkkk...",
  ], {k:'#0e1012', G:'#4b525a', g:'#33383e', L:'#6c757f', b:'#9ccbe0'});
  return SPR = {mi8, ka52}; }

// tiny vehicles (side view, facing right; mirrored via f=-1)
const VC0 = {o:'#12140c', a:'#4f5a32', b:'#6e7a46', c:'#2e3420', t:'#5e5a3e', w:'#1e1e1a', s:'#8a8a6a'};
const VCG = {o:'#5a6c8c', a:'#c8dcf4', b:'#eef6ff', c:'#9ab0d0', t:'#b8cce8', w:'#7084a8', s:'#ffffff'};
let VC = VC0;
function vehicle(g, kind, x, y, f, night, lights){
  const px = (rx, ry, w, h, c) => R(g, f>0 ? x+rx : x-rx-w+1, y+ry, w, h, c);
  if(kind==='tank'){ px(-5,-2,11,3,VC.o); px(-4,-1,9,1,VC.a); px(-5,1,11,2,VC.o); px(-4,1,9,1,VC.c); for(let q=-3;q<=3;q+=2) px(q,1,1,1,VC.s);
    px(-2,-4,5,2,VC.o); px(-1,-4,3,1,VC.b); px(3,-4,5,1,VC.o); }
  else if(kind==='btr'){ px(-5,-3,10,4,VC.o); px(-4,-2,8,2,VC.a); px(4,-2,2,2,VC.o); px(-4,-3,6,1,VC.b); px(0,-4,2,1,VC.o);
    for(const q of [-4,-1,2]) px(q,1,2,2,VC.w); }
  else if(kind==='ural'){ px(-5,-4,7,4,VC.o); px(-4,-3,5,2,VC.t); px(-4,-4,5,1,'#7a7454'); px(2,-3,3,4,VC.o); px(3,-2,1,1,'#9cc4d0'); px(2,-1,2,1,VC.a);
    for(const q of [-4,-2,2]) px(q,0,2,2,VC.w); }
  else { px(-3,-3,7,3,VC.o); px(-2,-2,5,1,VC.a); px(-1,-3,3,1,VC.b); for(const q of [-2,2]) px(q,0,2,2,VC.w); }
  if(night) lights.push([f>0 ? x+5 : x-5, y-1, 1, 1, '#ffe9a0'], [f>0 ? x+7 : x-8, y-1, 2, 1, 'rgba(255,233,160,.35)']);
}
const COLUMN = ['tank','btr','ural','tigr','ural','tank','btr','ural','ural','tigr','tank','ural','btr','ural','tigr','tank'];

// ---------- city icons ----------
function smoke(g, x, y, t, n, col, hgt, drift, size, period){
  for(let k=0;k<n;k++){ const a = ((t/period) + k/n) % 1;
    const sx = x + a*drift + Math.sin(a*7 + k*2.1)*1.5, sy = y - a*hgt, r = size*0.35 + a*size;
    pcircle(g, sx, sy, r, col.replace('A', (0.85*(1-a*a)).toFixed(2))); } }
function flames(g, x, y, w, t, lights){ for(let i=0;i<w;i++){ const h = 2 + ((hsh(i + Math.floor(t/90))*4)|0);
  R(g, x+i, y-h, 1, h, '#e0602a'); R(g, x+i, y-h+1, 1, Math.max(1,h-2), '#f4b03c'); if(h>4) R(g, x+i, y-h, 1, 1, '#ffe080'); }
  lights.push([x-1, y-6, w+2, 6, 'rgba(255,140,40,.35)']); }
function houses(g, x, y, n, sd, win){ for(let i=0;i<n;i++){ const hx = x + i*5, h = 3 + (hsh(sd+i)*2|0);
  R(g, hx, y-h, 4, h, i%2 ? '#d6ccb4' : '#c8bda2'); R(g, hx, y-h-1, 4, 1, hsh(sd+i*3)<.5 ? '#8a3a2a' : '#56687a'); R(g, hx+1, y-h-2, 2, 1, hsh(sd+i*3)<.5 ? '#8a3a2a' : '#56687a'); win(hx+1, y-h+1); } }
function blocks(g, x0, x1, y, sd, maxH, win){ for(let x=x0, i=0; x<x1; i++){ const w = 3 + (hsh(sd+i)*3|0), h = 5 + (hsh(sd+i*7)*maxH|0);
  R(g, x, y-h, w, h, i%2 ? '#8e897c' : '#a29c8c'); R(g, x+w-1, y-h, 1, h, '#6e6a60'); R(g, x, y-h, w, 1, '#bdb6a4');
  for(let wy=y-h+2; wy<y-1; wy+=2) for(let wx=x+1; wx<x+w-1; wx+=2) if(hsh(wx*31+wy*17+sd) < .55) win(wx, wy); x += w; } }
// returns the icon's bounding box (logical) for label placement
function cityIcon(g, id, x, y, t, night, lights){
  const win = (wx, wy) => { if(night) lights.push([wx, wy, 1, 1, hsh(wx*7+wy) < .2 ? '#fff4c8' : '#e8b85a']); else R(g, wx, wy, 1, 1, '#4e5864'); };
  const blink = Math.floor(t/600)%2;
  if(id==='moscow'){
    blocks(g, x-34, x+30, y-2, 5, 9, win);
    // Kremlin: red wall, towers, Spasskaya with the star, Ivan the Great bell tower
    R(g, x-30, y-6, 26, 5, '#9a3426'); for(let q=x-30;q<x-4;q+=2) R(g, q, y-7, 1, 1, '#9a3426'); R(g, x-30, y-2, 26, 1, '#6a2018');
    R(g, x-26, y-15, 2, 9, '#e8e2d0'); R(g, x-26, y-17, 2, 2, '#e0b040'); R(g, x-25, y-18, 1, 1, '#e0b040');                // bell tower
    R(g, x-22, y-12, 6, 6, '#c8bfa6'); R(g, x-21, y-14, 4, 2, '#3e6a4a'); R(g, x-20, y-15, 2, 1, '#e0b040');                // palace + domes
    for(const [tx2,h] of [[-31,10],[-5,10]]){ R(g, x+tx2, y-h, 3, h-1, '#a83a2a'); R(g, x+tx2, y-h-2, 3, 2, '#3e6a4a'); R(g, x+tx2+1, y-h-3, 1, 1, '#3e6a4a'); }
    R(g, x-14, y-16, 4, 15, '#b03e2c'); R(g, x-14, y-16, 1, 15, '#c85a40'); R(g, x-13, y-12, 2, 2, '#e8e0c8');           // Spasskaya
    R(g, x-14, y-19, 4, 3, '#3e6a4a'); R(g, x-13, y-22, 2, 3, '#3e6a4a'); R(g, x-13, y-24, 2, 2, blink ? '#ff4a3a' : '#c8281c');
    if(night) lights.push([x-13, y-24, 2, 2, '#ff5040']);
    // Stalin high-rise
    R(g, x+2, y-12, 13, 11, '#cfc6ac'); R(g, x+4, y-21, 9, 9, '#cfc6ac'); R(g, x+6, y-28, 5, 7, '#cfc6ac'); R(g, x+7, y-33, 3, 5, '#cfc6ac');
    R(g, x+12, y-12, 3, 11, '#a39a82'); R(g, x+11, y-21, 2, 9, '#a39a82'); R(g, x+10, y-28, 1, 7, '#a39a82');
    R(g, x+8, y-38, 1, 5, '#d8b048'); R(g, x+7, y-39, 3, 1, '#e0b040'); R(g, x+8, y-40, 1, 1, '#ff5a40');
    for(let wy=y-10; wy<y-2; wy+=2) for(let wx=x+3; wx<x+12; wx+=2) win(wx, wy); for(let wy=y-19; wy<y-13; wy+=2) for(let wx=x+5; wx<x+11; wx+=2) win(wx, wy);
    // Ostankino tower
    const ox = x+26; R(g, ox-2, y-6, 1, 5, '#b8b2a4'); R(g, ox+2, y-6, 1, 5, '#b8b2a4'); R(g, ox-1, y-10, 3, 5, '#c8c2b4');
    R(g, ox, y-40, 1, 31, '#d0cabc'); R(g, ox-1, y-40, 1, 31, '#a8a294'); R(g, ox-2, y-36, 5, 3, '#8a8478'); R(g, ox-2, y-36, 5, 1, '#c8c2b4');
    for(let q=0;q<12;q+=2) R(g, ox-1, y-52+q, 2, 1, q%4 ? '#e8e4dc' : '#c83a2a'); R(g, ox-1, y-52, 1, 12, 'rgba(0,0,0,.15)');
    R(g, ox, y-56, 1, 4, '#9a9488'); R(g, ox, y-57, 1, 1, blink ? '#ff4a3a' : '#601c14'); if(night && blink) lights.push([ox-1, y-58, 3, 3, 'rgba(255,74,58,.6)'], [ox, y-57, 1, 1, '#ff6a50']);
    return [x-36, y-58, 66, 58]; }
  if(id==='voronezh'){
    blocks(g, x-14, x+4, y-2, 9, 8, win);
    // oil depot: tanks, one burning hard
    for(const [ox,ow] of [[8,7],[16,6],[23,6]]){ R(g, x+ox, y-6, ow, 5, '#b4b0a4'); R(g, x+ox, y-7, ow, 1, '#d0ccc0'); R(g, x+ox+ow-1, y-6, 1, 5, '#7a766c'); R(g, x+ox, y-2, ow, 1, '#5a5850'); }
    R(g, x+8, y-6, 7, 5, '#3a3430'); R(g, x+8, y-7, 7, 1, '#4a4038');
    smoke(g, x+11, y-14, t, 9, 'rgba(26,22,20,A)', 46, 26, 6, 2600);
    flames(g, x+8, y-6, 7, t, lights);
    return [x-15, y-16, 46, 16]; }
  if(id==='tula'){
    blocks(g, x-18, x-8, y-2, 13, 5, win);
    R(g, x-6, y-7, 20, 6, '#9a3a2a'); R(g, x-6, y-2, 20, 1, '#6a2418'); for(let q=x-6;q<x+14;q+=2) R(g, q, y-8, 1, 1, '#9a3a2a');
    for(const tq of [-8, 2, 13]){ R(g, x+tq, y-11, 3, 10, '#a8402e'); R(g, x+tq, y-11, 1, 10, '#c05a40'); R(g, x+tq, y-13, 3, 2, '#2e4a34'); R(g, x+tq+1, y-14, 1, 1, '#2e4a34'); }
    R(g, x-3, y-12, 4, 5, '#e6e0cc'); R(g, x-3, y-14, 4, 2, '#d8b040'); R(g, x-2, y-15, 2, 1, '#d8b040'); R(g, x-1, y-17, 1, 2, '#d8b040');  // cathedral
    R(g, x+7, y-14, 2, 7, '#e6e0cc'); R(g, x+7, y-16, 2, 2, '#d8b040');
    return [x-19, y-18, 36, 18]; }
  if(id==='lipetsk'){
    blocks(g, x-16, x-4, y-2, 17, 6, win);
    R(g, x-2, y-6, 14, 5, '#5e5a54'); for(let q=0;q<14;q+=3){ R(g, x-2+q, y-8, 2, 2, '#5e5a54'); R(g, x-2+q, y-8, 1, 1, '#7c766c'); }  // sheds, saw-tooth roofs
    R(g, x+13, y-14, 5, 13, '#46423e'); R(g, x+14, y-16, 3, 2, '#46423e'); R(g, x+12, y-9, 7, 1, '#6a645c'); R(g, x+15, y-3, 2, 2, '#f08a30'); // blast furnace
    if(night) lights.push([x+14, y-4, 4, 3, 'rgba(255,140,50,.5)'], [x+15, y-3, 2, 2, '#ffb050']);
    for(const cx2 of [x+1, x+6, x+21]){ for(let q=0;q<14;q+=2) R(g, cx2, y-15+q, 2, 2, q%4 ? '#d8d2c6' : '#b8402e'); R(g, cx2-1, y-2, 4, 1, '#5e5a54'); }
    smoke(g, x+1, y-17, t, 4, 'rgba(210,206,198,A)', 18, 10, 3, 3000); smoke(g, x+22, y-17, t+700, 4, 'rgba(200,196,190,A)', 18, 10, 3, 3300);
    return [x-17, y-24, 42, 24]; }
  if(id==='rostov'){
    blocks(g, x-22, x-10, y-2, 23, 9, win);
    // Southern Military District HQ: columns, pediment, flag
    R(g, x-9, y-9, 20, 8, '#dcd0b2'); R(g, x-9, y-2, 20, 1, '#9a907a'); R(g, x-10, y-10, 22, 1, '#b8ac90');
    for(let q=x-7;q<x+10;q+=3) R(g, q, y-8, 1, 6, '#a89c80');
    for(let q=0;q<5;q++) R(g, x-3+q, y-11-q, 12-q*2, 1, '#cfc2a2');
    R(g, x+1, y-21, 1, 6, '#e8e8e8'); R(g, x+2, y-21, 4, 1, '#f4f4f4'); R(g, x+2, y-20, 4, 1, '#3a5ac8'); R(g, x+2, y-19, 4, 1, '#d23a2a');
    blocks(g, x+12, x+22, y-2, 29, 6, win);
    return [x-23, y-22, 46, 22]; }
  if(id==='shakhty'){
    houses(g, x-12, y-1, 3, 31, win);
    for(const [ox,h] of [[4,8],[12,11]]){ for(let q=0;q<h;q++) R(g, x+ox-q+h-1, y-1-h+q, 1+ (q*2), 1, q%3 ? '#2a2622' : '#3a3530'); }
    R(g, x+3, y-15, 1, 14, '#5a524a'); R(g, x+8, y-15, 1, 14, '#5a524a'); R(g, x+3, y-15, 6, 1, '#5a524a'); pcircle(g, x+5.5, y-16, 2, '#7a7066'); R(g, x+5, y-16, 1, 1, '#2a2622');
    return [x-13, y-19, 37, 19]; }
  if(id==='elets'){
    houses(g, x-14, y-1, 2, 41, win);
    R(g, x-3, y-10, 12, 9, '#ece6d6'); R(g, x+7, y-10, 2, 9, '#c4bca8'); R(g, x-3, y-2, 12, 1, '#a8a090');
    for(const [ox,h] of [[-2,3],[6,3],[2,7]]){ R(g, x+ox, y-10-h, 3, h, '#ece6d6'); pcircle(g, x+ox+1, y-11-h, 1.6, '#2a3448'); R(g, x+ox+1, y-14-h, 1, 2, '#e0b040'); }
    return [x-15, y-22, 26, 22]; }
  if(id==='km200'){
    R(g, x+6, y-12, 1, 11, '#c8c8c8'); R(g, x+3, y-15, 9, 5, '#1e5ab4'); R(g, x+3, y-15, 9, 1, '#f0f0f0'); R(g, x+3, y-11, 9, 1, '#f0f0f0');
    R(g, x+4, y-13, 1, 1, '#fff'); R(g, x+6, y-13, 2, 1, '#fff'); R(g, x+9, y-13, 2, 1, '#fff');
    return [x+2, y-16, 11, 16]; }
  // small towns: Kamensk, Boguchar
  houses(g, x-11, y-1, 4, id.length*7, win);
  if(id==='boguchar'){ R(g, x+10, y-10, 3, 9, '#e6e0cc'); pcircle(g, x+11, y-11, 1.5, '#3e6a4a'); R(g, x+11, y-14, 1, 2, '#e0b040'); }
  return [x-12, y-15, 26, 15]; }

// ---------- contacts you can phone ----------
// pos: map point; ev: event id (from content files); avail(): extra condition
const CONTACTS = [
  {id:'kremlin', ev:'x_call_kremlin', ico:'☎', at:()=>{ const m = P('moscow'); return [m[0]-12, m[1]-33]; }, nm:tx(`Приёмная мистера П`,`Приймальня містера П`,`Mr. P's office`)},
  {id:'shoigu',  ev:'x_call_shoigu',  ico:'☎', at:()=>{ const m = P('moscow'); return [m[0]-48, m[1]-18]; }, nm:tx(`Минобороны`,`Міноборони`,`Defense Ministry`)},
  {id:'tv',      ev:'x_call_tv',      ico:'☎', at:()=>{ const m = P('moscow'); return [m[0]+40, m[1]-52]; }, nm:tx(`Останкино`,`Останкіно`,`Ostankino TV`)},
  {id:'gen',     ev:'x_call_gen',     ico:'☎', at:()=>{ const r = P('rostov'); return [r[0]-30, r[1]+22]; }, nm:tx(`Генералы в штабе округа`,`Генерали в штабі округу`,`Generals at the HQ`)},
  {id:'luka',    ev:'x_call_luka',    ico:'☎', edge:'↑', at:()=>[636, 14], nm:tx(`Минск`,`Мінськ`,`Minsk`)},
  {id:'budanov', ev:'x_friend',       ico:'☎', edge:'↑', at:()=>[300, 14], nm:tx(`Киев`,`Київ`,`Kyiv`), avail:()=> S.pos>=5 && S.dir>0, why:tx(`позже, после Воронежа`,`пізніше, після Воронежа`,`later, after Voronezh`)},
  {id:'kadyrov', ev:'x_call_kadyrov', ico:'☎', edge:'↓', at:()=>[18, H-16], nm:tx(`Грозный`,`Грозний`,`Grozny`)},
  {id:'governor',ev:'x_call_governor',ico:'☎', gov:1, at:()=>{ const p = P(ROUTE[Math.max(1,S.pos)].id); return [p[0]+2, p[1]+18]; }, nm:tx(`Губернатор`,`Губернатор`,`The governor`)},
];
const CALL_UI = {
  call: tx(`Позвонить`,`Подзвонити`,`Call`), busy: tx(`одна связь в час`,`один дзвінок на годину`,`one call per hour`),
  done: tx(`уже звонили`,`вже дзвонили`,`already called`), none: tx(`не берут трубку`,`не беруть слухавку`,`no answer`),
  hint: tx(`📞 На карте можно звонить, наведите на ☎`,`📞 На карті можна дзвонити, наведіть на ☎`,`📞 You can make calls from the map, hover a ☎`),
};
window.CALL_UI = CALL_UI;
function contactState(c){
  if(!S || S.end) return {ok:false, why:''};
  if(!EVENTS.find(e=>e.id===c.ev)) return {ok:false, why:T(CALL_UI.none)};
  const key = c.gov ? 'call_gov'+S.pos : 'call_'+c.id;
  if(S.flags[key] || (c.id==='budanov' && S.flags.friend)) return {ok:false, why:T(CALL_UI.done)};
  if(c.avail && !c.avail()) return {ok:false, why:T(c.why||CALL_UI.none)};
  if(S.flags.callH === S.hour) return {ok:false, why:T(CALL_UI.busy)};
  if(S.queue && S.queue.length) return {ok:false, why:''};
  return {ok:true, key}; }
function doCall(c){ const st = contactState(c); if(!st.ok) return;
  snap(); S.flags[st.key] = 1; S.flags.callH = S.hour; if(c.id==='budanov') S.flags.friend = 1;
  S.flags.callCity = S.pos; S.queue.unshift(c.ev); log('📞 ' + T(c.nm)); save(); nextEvent(); }
function phoneBadge(g, x, y, ok, hot, t){
  const pulse = ok && Math.floor(t/600)%2;
  R(g, x-7, y-7, 15, 15, '#000'); R(g, x-6, y-6, 13, 13, ok ? (hot ? '#f0cc70' : pulse ? '#c09440' : '#8a6c34') : '#3a352e');
  R(g, x-6, y-6, 13, 1, ok ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.08)');
  const pc = ok ? '#1a1410' : '#6a645a';
  const G = ['.#######.','##.....##','##.###.##','..#####..','.##.#.##.','.#######.','.#######.'];
  G.forEach((r,yy)=>{ for(let xx=0;xx<9;xx++) if(r[xx]==='#') R(g, x-4+xx, y-3+yy, 1, 1, pc); }); }

// ---------- helicopters ----------
let heliLeave = null;
function drawHelis(g, cx, cy, n, t, night, lights){
  const sp = sprites();
  if(S.flags && S.flags.night){ if(heliLeave == null) heliLeave = t; } else heliLeave = null;
  const p = heliLeave == null ? 0 : (t - heliLeave)/2600; if(p > 1.6) return;
  const hs = [];
  for(let i=0;i<n;i++){
    const a = t/2600 + i*Math.PI*2/n + i*0.4, rx = 58 + i*15, ry = 20 + i*6, alt = 24 + i*5 + Math.sin(t/420 + i)*1.5;
    let x = cx + Math.cos(a)*rx, gy = cy - 2 + Math.sin(a)*ry, face = -Math.sin(a) >= 0 ? 1 : -1;
    if(p > 0){ const out = p*p*520; x += Math.cos(a)*out*0.3 + out; gy -= out*0.35; face = 1; }
    hs.push({x, gy, y: gy - alt, face, kind: i===1 ? 'mi8' : 'ka52', depth: Math.sin(a)}); }
  hs.sort((a,b)=>a.depth-b.depth);
  for(const h of hs){ if(p === 0){ g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(Math.round(h.x)-9, Math.round(h.gy), 18, 2); g.fillRect(Math.round(h.x)-6, Math.round(h.gy)-1, 12, 1); } }
  for(const h of hs){
    const img = sp[h.kind], w = img.width, hh = img.height, x0 = Math.round(h.x - w/2), y0 = Math.round(h.y - hh/2);
    if(h.face > 0) g.drawImage(img, x0, y0); else { g.save(); g.translate(x0 + w, y0); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore(); }
    // rotor disc: faint blur + a blade sweeping (3 frames)
    const mastX = h.face > 0 ? x0 + (h.kind==='mi8' ? 15 : 14) : x0 + w - (h.kind==='mi8' ? 16 : 15), fr = Math.floor(t/45) % 3, half = h.kind==='mi8' ? 16 : 14;
    const rotor = ry => { g.fillStyle = 'rgba(30,30,28,.35)'; g.fillRect(mastX-half, ry, half*2+1, 1);
      const L = [half, 5, 10][fr]; g.fillStyle = '#1a1a18'; g.fillRect(mastX-L, ry, L*2+1, 1); if(fr===1){ g.fillRect(mastX, ry-1, 1, 1); } };
    if(h.kind==='ka52'){ rotor(y0-1); rotor(y0+1); } else rotor(y0-1);
    // tail rotor
    const tx2 = h.face > 0 ? x0 : x0 + w - 1, ty2 = y0 + 3;
    if(fr===0) R(g, tx2, ty2-2, 1, 5, 'rgba(20,20,20,.75)'); else if(fr===1) R(g, tx2-2, ty2, 5, 1, 'rgba(20,20,20,.75)'); else { R(g, tx2-1, ty2-1, 1, 1, '#1a1a18'); R(g, tx2+1, ty2+1, 1, 1, '#1a1a18'); }
    if(Math.floor(t/400 + h.x)%2){ lights.push([h.face > 0 ? x0 + 4 : x0 + w - 5, y0 + hh - 3, 1, 1, '#ff4030']); }
    if(night) lights.push([h.face > 0 ? x0 + w + 1 : x0 - 9, y0 + hh - 2, 8, 1, 'rgba(255,250,210,.18)']);
  } }

// ---------- column along the road ----------
function drawColumn(g, headD, n, along, t, night, lights, ghost){
  const f = along >= 0 ? 1 : -1;     // +1: moving toward Moscow; the tail trails behind
  for(let k=n-1;k>=0;k--){ const d = headD - along*(k*10 + 3), [x,y,ang] = roadAt(d), face = Math.cos(ang)*f >= 0 ? 1 : -1;
    const bob = ((k + Math.floor(t/240)) % 2), kind = COLUMN[k % COLUMN.length];
    if(ghost){ if(hsh(k + Math.floor(t/140)) < .25) continue; }
    vehicle(g, kind, Math.round(x), Math.round(y) - bob, face, night, lights); }
  if(!ghost){ const [x,y] = roadAt(headD + along*5); smoke(g, roadAt(headD - along*(n*10+6))[0], roadAt(headD - along*(n*10+6))[1], t, 3, 'rgba(190,170,120,A)', 6, -6*f, 2, 1400); return [x,y]; } }
function flag(g, x, y, t, col, col2){ R(g, x, y-14, 1, 14, '#e8e4da'); R(g, x, y-15, 1, 1, '#d8b040');
  const wv = Math.floor(t/220)%2; R(g, x+1, y-14, 6, 2, col); R(g, x+1, y-12, 6, 2, col2 || col); R(g, x+6+wv, y-14+wv, 1, 3, col); }

// ---------- labels (native, crisp) ----------
function overlap(a, b){ return !(a[0]+a[2] <= b[0] || b[0]+b[2] <= a[0] || a[1]+a[3] <= b[1] || b[1]+b[3] <= a[1]); }
function outlined(g, txt, X, Y, col, lw){ g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = 'rgba(8,7,6,.92)'; g.strokeText(txt, X, Y); g.fillStyle = col; g.fillText(txt, X, Y); }

// ---------- tooltip overlay ----------
function tipEl(){ let el = document.getElementById('map-tip');
  if(!el && document.body){ el = document.createElement('div'); el.id = 'map-tip'; document.body.appendChild(el); } return el; }
function hideTip(){ const el = document.getElementById('map-tip'); if(el) el.style.display = 'none'; }

// ---------- draw ----------
let hover = null, mouse = null, pix = null, tmp = null, view = {ox:0, oy:0, s:1};
function drawMap(cv, S){
  const t = performance.now(), night = isNight();
  if(drawMap._lang !== LANG){ base = null; drawMap._lang = LANG; }
  if(!base) base = buildBase();
  if(!pix){ pix = document.createElement('canvas'); pix.width = W; pix.height = H; }
  const g = pix.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0);
  const lights = [], rp = road(), ids = ROUTE.map(r=>r.id), pos = Math.max(1, S.pos);
  // travelled part of the road, dusty orange
  if(pos > 1){ const sp = sample(rp.slice(1, pos+1), false); stamp(g, sp, 3, '#b07e3a'); stamp(g, sp.filter((_,i)=>i%9<4), 1, '#e8b860'); }
  // dug-up legs: broken asphalt and excavators
  if(S.dug) for(const k of Object.keys(S.dug)){ const i = +k; if(!S.dug[k] || !(i>=1 && i<rp.length-1)) continue;
    const a = rp[i], b = rp[i+1];
    for(const f of [0.38, 0.5, 0.62]){ const x = a[0]+(b[0]-a[0])*f, y = a[1]+(b[1]-a[1])*f; pcircle(g, x, y, 3.2, '#3a2a1a'); pcircle(g, x, y, 2, '#5a4026'); R(g, x+3, y-4, 4, 2, '#7a5a34'); R(g, x+4, y-5, 2, 1, '#8a6a40'); }
    const mx = Math.round(a[0]+(b[0]-a[0])*0.5), my = Math.round(a[1]+(b[1]-a[1])*0.5) - 6, arm = Math.floor(t/500)%2;
    for(const [ex, ef] of [[mx-12, 1], [mx+12, -1]]){ const px = (rx, ry, w, h, c) => R(g, ef>0 ? ex+rx : ex-rx-w+1, my+ry, w, h, c);
      px(-4,1,9,2,'#1e1e1a'); px(-3,1,1,1,'#6a6a5a'); px(1,1,1,1,'#6a6a5a'); px(-4,-3,7,4,'#e0a820'); px(-3,-5,4,2,'#e0a820'); px(-2,-4,2,1,'#9cc4d0'); px(-4,-3,7,1,'#f4c840');
      px(3,-6-arm,1,4,'#c89018'); px(3,-7-arm,4,1,'#c89018'); px(6,-6-arm,1,4+arm,'#c89018'); px(5,-2,3,2,'#3a3a34'); } }
  // cities, node markers, rear guards, burnt depots
  const icons = [];
  for(let i=1;i<ROUTE.length;i++){ const Rt = ROUTE[i], [x,y] = P(Rt.id);
    icons[i] = cityIcon(g, Rt.id, x, y - 3, t, night, lights);
    const st = S.stance[i], known = S.known[i] || i<=S.pos, col = i<S.pos ? '#6a6258' : (known && st ? STANCE_COL[st] : '#b0a690');
    R(g, x-3, y-3, 7, 7, '#000'); R(g, x-2, y-2, 5, 5, col); R(g, x-2, y-2, 5, 1, 'rgba(255,255,255,.35)');
    if(i===pos){ const r = 6 + (Math.floor(t/300)%3); g.fillStyle = 'rgba(255,255,255,.55)'; for(let a=0;a<6.3;a+=0.25) g.fillRect(Math.round(x+Math.cos(a)*r), Math.round(y+Math.sin(a)*r*0.6), 1, 1); }
    if(S.burnt && S.burnt[i]){ const bx = x - 16, by = y + 8; for(const ox of [0,6]){ R(g, bx+ox, by-4, 5, 4, '#2a2622'); R(g, bx+ox, by-5, 5, 1, '#3e3832'); }
      flames(g, bx+1, by-4, 3, t+i*300, lights); smoke(g, bx+4, by-8, t+i*500, 6, 'rgba(36,32,28,A)', 30, 14, 4, 2400); }
    if(S.rear && S.rear[i]){ const fx = x + 8, fy = y + 10; R(g, fx-4, fy-2, 7, 3, '#4a5430'); R(g, fx-3, fy-3, 5, 1, '#5e6a3c'); flag(g, fx+3, fy, t + i*170, '#1a1a1a', '#c22a1c'); } }
  // decoy: a ghost column on the side road toward Kursk
  if(S.decoy && (S.decoy.until == null || S.hour <= S.decoy.until)){ const vor = rp[ids.indexOf('voronezh')], ku = projF(...GEO.kursk);
    const side = sample([vor, [vor[0]-14, vor[1]-40], [ku[0]+6, ku[1]+30], ku], true), L = side.length;
    g.globalAlpha = 0.55 + 0.2*Math.sin(t/200); VC = VCG;
    for(let k=0;k<6;k++){ const idx = Math.floor((t/40 + (5-k)*14 + 20) % (L*0.8)), p = side[Math.min(L-1, idx)], q = side[Math.min(L-1, idx+3)];
      if(hsh(k + Math.floor(t/160)) < .2) continue; vehicle(g, COLUMN[k], Math.round(p[0]), Math.round(p[1]), q[0] >= p[0] ? 1 : -1, false, lights); }
    g.globalAlpha = 1; VC = VC0; }
  // detachment: a second, smaller column ahead toward ROUTE[target]
  if(S.detach && S.detach.target != null && ROUTE[S.detach.target]){ const tgt = clampN(S.detach.target|0, 1, ROUTE.length-1), along = tgt >= S.pos ? 1 : -1;
    const from = nodeD(pos), to = nodeD(tgt), left = S.detach.done ? 0 : Math.max(0, (+S.detach.eta || 0) - S.hour), prog = left > 0 ? 1/(left+1) : 1;
    const headD = from + (to-from)*prog + (to===from ? 0 : along*Math.min(Math.abs(to-from)*0.12, 8));
    const nn = clampN(Math.round((S.detach.men||800)/500), 2, 8);
    const hp = drawColumn(g, headD, nn, along, t, night, lights);
    if(hp) flag(g, Math.round(hp[0]), Math.round(hp[1]) - 2, t+400, '#e0b040', '#1a1a1a');
    const tp = rp[tgt]; if(Math.floor(t/400)%2){ g.fillStyle = '#e0b040'; for(const [ox,oy] of [[-6,0],[6,0],[0,-5],[0,5]]) g.fillRect(Math.round(tp[0]+ox)-1, Math.round(tp[1]+oy), ox?3:1, ox?1:2); } }
  // the main column: length reflects the fighters
  const along = S.dir < 0 ? -1 : 1, n = clampN(Math.round(S.fighters/550), 2, 24), headD = nodeD(pos);
  const hp = drawColumn(g, headD, n, along, t, night, lights);
  flag(g, Math.round(hp[0]), Math.round(hp[1]) - 3, t, '#1a1a1a', '#c22a1c');
  // helicopters: 1 at rage 50, 2 at 80, 3 at 95+; during a city defense they circle the city
  const nh = S.rage >= 95 ? 3 : S.rage >= 80 ? 2 : S.rage >= 50 ? 1 : 0;
  if(nh){ let c = hp; if(S.ch2){ const ci = clampN((S.ch2.city != null ? S.ch2.city : S.pos)|0, 1, ROUTE.length-1); c = rp[ci]; } drawHelis(g, c[0], c[1], nh, t, night, lights); }
  else heliLeave = null;
  // night: tint everything, then the lights
  if(night){ g.fillStyle = 'rgba(10,14,42,.56)'; g.fillRect(0, 0, W, H); }
  for(const [x,y,w,h,c] of lights){ R(g, x, y, w, h, c); }
  // contacts
  hover = null; const cboxes = [];
  for(const c of CONTACTS){ const [x,y] = c.at(), st = contactState(c);
    const hot = mouse && Math.abs(mouse[0]-x) <= 9 && Math.abs(mouse[1]-y) <= 9; if(hot) hover = c;
    phoneBadge(g, x, y, st.ok, hot, t); cboxes.push([x-8, y-8, 17, 17]); }

  // ---- blit to the canvas buffer (matches CSS size × DPR; sharp-bilinear scaling) ----
  const dpr = (typeof window!=='undefined' && window.devicePixelRatio) || 1;
  let bw = Math.round((cv.clientWidth || 0)*dpr), bh = Math.round((cv.clientHeight || 0)*dpr);
  if(!bw || !bh){ bw = W; bh = H; } bw = Math.min(bw, 3840); bh = Math.min(bh, 1600);
  if(cv.width !== bw || cv.height !== bh){ cv.width = bw; cv.height = bh; }
  const s = Math.min(bw/W, bh/H), ox = Math.round((bw - W*s)/2), oy = Math.round((bh - H*s)/2); view = {ox, oy, s, dpr};
  const out = cv.getContext('2d'); out.setTransform(1,0,0,1,0,0); out.fillStyle = '#0b0a09'; out.fillRect(0, 0, bw, bh);
  if(Math.abs(s - Math.round(s)) < 0.02 || s < 1){ out.imageSmoothingEnabled = s < 1; out.drawImage(pix, ox, oy, Math.round(W*s), Math.round(H*s)); }
  else { const k = Math.ceil(s); if(!tmp){ tmp = document.createElement('canvas'); } if(tmp.width !== W*k){ tmp.width = W*k; tmp.height = H*k; }
    const tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = false; tg.drawImage(pix, 0, 0, W*k, H*k);
    out.imageSmoothingEnabled = true; out.imageSmoothingQuality = 'high'; out.drawImage(tmp, ox, oy, Math.round(W*s), Math.round(H*s)); }
  // ---- labels: crisp text in buffer pixels, placed so they don't cover icons or contacts ----
  const css = clampN(Math.round(9*s/dpr), 9, 13), fs = Math.round(css*dpr), X = lx => ox + lx*s, Y = ly => oy + ly*s;
  out.textBaseline = 'alphabetic'; out.textAlign = 'center';
  // rivers & the Kursk road (small italic)
  out.font = `italic ${Math.round(Math.max(10, css)*dpr)}px "PT Mono", monospace`;
  const rl = [[tx('Дон','Дон','Don'), 40.25, 50.35], [tx('Ока','Ока','Oka'), 36.55, 54.95], [tx('Сев. Донец','Сів. Донець','Donets'), 38.3, 48.75], [tx('Курск','Курськ','Kursk'), 36.6, 51.78]];
  for(const [txt, lo, la] of rl){ const p = projF(lo, la); outlined(out, T(txt), X(p[0]), Y(p[1]), txt.en==='Kursk' ? '#d8cdb4' : '#9fd0e8', 3*dpr); }
  out.font = `${fs}px "Press Start 2P", monospace`;
  const placed = [], obst = icons.filter(Boolean).concat(cboxes), lh = fs/s + 2/s*dpr;
  for(let i=1;i<ROUTE.length;i++){ const Rt = ROUTE[i], [x,y] = P(Rt.id), ib = icons[i], txt = T(Rt.nm).toUpperCase(), lw = out.measureText(txt).width/s + 4;
    const cands = [[x, y + 7 + lh], [x, ib[1] - 3], [ib[0] + ib[2] + 3 + lw/2, y + lh/2], [ib[0] - 3 - lw/2, y + lh/2], [x, y + 20 + lh], [x, ib[1] - 3 - lh]];
    let best = cands[0], bestScore = 1e9;
    for(const [cx, cy] of cands){ const box = [cx - lw/2, cy - lh, lw, lh + 1]; let sc = 0;
      for(const o of obst) if(overlap(box, o)) sc += 10; for(const o of placed) if(overlap(box, o)) sc += 25;
      if(box[0] < 2 || box[0]+box[2] > W-2 || box[1] < 2 || box[1]+box[3] > H-2) sc += 40;
      if(sc < bestScore){ bestScore = sc; best = [cx, cy]; } if(sc === 0) break; }
    placed.push([best[0] - lw/2, best[1] - lh, lw, lh + 1]);
    const col = i===pos ? '#ffffff' : i<S.pos ? '#9a9080' : '#efe3c6';
    outlined(out, txt, X(best[0]), Y(best[1]), col, Math.max(3, 3*dpr)); }
  // edge contacts: direction + name
  out.textAlign = 'left'; out.font = `${Math.round(Math.max(9, css-1)*dpr)}px "Press Start 2P", monospace`;
  for(const c of CONTACTS) if(c.edge){ const [x,y] = c.at(), ok = contactState(c).ok; outlined(out, c.edge + ' ' + T(c.nm), X(x + 11), Y(y) + fs*0.4, ok ? '#f4d68a' : '#9a9080', Math.max(3, 3*dpr)); }
  // tooltip
  const tip = tipEl();
  if(tip){ if(hover){ const st = contactState(hover), [hx, hy] = hover.at(), r = cv.getBoundingClientRect(), sb = Math.min(r.width/bw, r.height/bh), offx = (r.width - bw*sb)/2, offy = (r.height - bh*sb)/2;
      tip.innerHTML = `<div class="mt-n">${T(hover.nm)}</div>` + ((st.ok || st.why) ? `<div class="mt-a">${st.ok ? '📞 ' + T(CALL_UI.call) : st.why}</div>` : '');
      tip.className = st.ok ? 'ok' : 'off'; tip.style.display = 'block';
      const cxp = r.left + offx + X(hx)*sb, cyp = r.top + offy + Y(hy)*sb, tw = tip.offsetWidth, th = tip.offsetHeight, vw = window.innerWidth || 1e4;
      tip.style.left = Math.round(clampN(cxp - tw/2, 4, vw - tw - 4)) + 'px';
      tip.style.top = Math.round(cyp - th - 12*sb*s > 4 ? cyp - th - 10*s*sb : cyp + 12*s*sb) + 'px'; }
    else tip.style.display = 'none'; }
  cv.style.cursor = hover && contactState(hover).ok ? 'pointer' : 'default';
}
window.drawMap = drawMap;
// mouse → logical map pixels (the canvas may be scaled with object-fit: contain, and the art is letterboxed inside the buffer)
function toCanvas(cv, e){ const r = cv.getBoundingClientRect(), bw = cv.width, bh = cv.height, sb = Math.min(r.width/bw, r.height/bh), offx = (r.width - bw*sb)/2, offy = (r.height - bh*sb)/2;
  const bx = (e.clientX - r.left - offx)/sb, by = (e.clientY - r.top - offy)/sb; return [(bx - view.ox)/view.s, (by - view.oy)/view.s]; }
const cvEl = () => document.getElementById('map-cv');
document.addEventListener('mousemove', e => { const cv = cvEl(); if(!cv || e.target !== cv){ if(mouse){ mouse = null; hideTip(); } return; } mouse = toCanvas(cv, e); });
document.addEventListener('mouseleave', () => { mouse = null; hideTip(); });
let lastTouch = 0, tapped = null;
document.addEventListener('pointerdown', e => { if(e.pointerType === 'touch' || e.pointerType === 'pen') lastTouch = Date.now(); }, true);
document.addEventListener('click', e => { const cv = cvEl(); if(!cv || e.target !== cv || !S) return; mouse = toCanvas(cv, e); drawMap(cv, S);
  // touch: first tap shows the tooltip, second tap on the same contact calls
  if(Date.now() - lastTouch < 800){ if(hover && hover !== tapped){ tapped = hover; return; } if(!hover){ tapped = null; return; } }
  if(hover){ const c = hover; tapped = null; hideTip(); mouse = null; doCall(c); } });
window.mapContacts = CONTACTS; window.doCall = doCall; window.contactState = contactState;
})();
