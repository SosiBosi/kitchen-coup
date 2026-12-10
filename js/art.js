// ===================== PIXEL ART (all drawn in code) =====================
const PAL = {k:'#000', d:'#1b1814', g:'#4a443b', l:'#9a8f7c', w:'#e8dcc4', s:'#d9b08c', S:'#a87a58',
  r:'#c0392b', o:'#e0a040', y:'#f2d16b', b:'#4b6fa8', B:'#2b3f66', G:'#5f7f4f', n:'#3d5a2e', c:'#8fb8d8', p:'#f5f0e0', u:'#6b4a2e'};

// Sprites as text grids (16x16). Each char = palette key, '.' = transparent. Drawn at 6x into 96px canvases.
const SPR = {
  prig:[ // bald, stern, in a field jacket
    '................',
    '.....ssssss.....',
    '....ssssssss....',
    '...ssssssssss...',
    '...sskkssskks...',
    '...ssssssssss...',
    '...sssSsSssss...',
    '....sskkkkss....',
    '....ssssssss....',
    '.....SssssS.....',
    '...nnnnSSnnnn...',
    '..nnnGnnnnGnnn..',
    '..nnnnnnnnnnnn..',
    '..nnGnnnnnnGnn..',
    '..nnnnnnnnnnnn..',
    '..nnnnnnnnnnnn..'],
  luka:[ // moustache, comb-over
    '................',
    '....llllll......',
    '...llssssll.....',
    '...ssssssssl....',
    '...sskkssskks...',
    '...ssssssssss...',
    '...ssssSsssss...',
    '...sukuuuukus...',
    '....ssssssss....',
    '....sskkkkss....',
    '.....ssssss.....',
    '...ggggwwgggg...',
    '..gggggwwggggg..',
    '..gggggrrggggg..',
    '..gggggrrggggg..',
    '..gggggggggggg..'],
  tv:[
    '......k...k.....',
    '.......k.k......',
    '........k.......',
    '..gggggggggggg..',
    '..gccccccccccg..',
    '..gccccwcccccg..',
    '..gcccwwwccccg..',
    '..gccwwwwwcccg..',
    '..gcccwwwccccg..',
    '..gccccwkccccg..',
    '..gccccccccccg..',
    '..gccccccccccg..',
    '..gggggggggggg..',
    '..gggggggggogg..',
    '...g........g...',
    '................'],
  heli:[
    '................',
    'kkkkkkkkkkkkkkk.',
    '.......k........',
    '.....ggggg......',
    '...ggcccggg.....',
    '..gggcccgggggggg',
    '..ggggggggg...gk',
    '...ggggggg......',
    '....k...k.......',
    '...kkkkkkk......',
    '................',
    '........o.......',
    '.......ooo......',
    '......orrro.....',
    '.....ooooooo....',
    '................'],
  army:[
    '................',
    '................',
    '................',
    '.......nnnn.....',
    '......nnnnnkkkkk',
    '......nnnnn.....',
    '...nnnnnnnnnn...',
    '..nnnnnnnnnnnn..',
    '..ngggggggggggn.',
    '.gkgkgkgkgkgkgk.',
    '..gggggggggggg..',
    '................',
    'llllllllllllllll',
    '..w....w....w...',
    'llllllllllllllll',
    '................'],
  phone:[
    '................',
    '.....kkkkkk.....',
    '.....kccccck....',
    '.....kccccck....',
    '.....kccccck....',
    '.....kccccck....',
    '.....kccccck....',
    '.....kccccck....',
    '.....kccccck....',
    '.....kkkkkkk....',
    '.....kwkwkwk....',
    '.....kkkkkkk....',
    '.....kwkwkwk....',
    '.....kkkkkkk....',
    '................',
    '................'],
  popcorn:[
    '................',
    '.....p.p.pp.....',
    '....pppppppp....',
    '...pppypppppp...',
    '...pppppppypp...',
    '...rwrwrwrwrw...',
    '...rwrwrwrwrw...',
    '....rwrwrwrw....',
    '....rwrwrwrw....',
    '....rwrwrwrw....',
    '.....rwrwrw.....',
    '.....rwrwrw.....',
    '................',
    '..bbbbbbyyyyyy..',
    '..bbbbbbyyyyyy..',
    '................'],
  hq:[
    '................',
    '.......r........',
    '.......k........',
    '.....wwwww......',
    '...wwwwwwwww....',
    '..wwwwwwwwwww...',
    '..wkwkwkwkwkw...',
    '..wwwwwwwwwww...',
    '..wkwkwkwkwkw...',
    '..wwwwwwwwwww...',
    '..wkwkwkwkwkw...',
    '..wwwwkkkwwww...',
    '..wwwwkkkwwww...',
    'llllllllllllllll',
    '................',
    '................'],
  rostov:[
    '................',
    '..y.....y....y..',
    '................',
    '....r.......r...',
    '...rrr.....rrr..',
    '..ssss.....ssss.',
    '..skks.....skks.',
    '..ssss.....ssss.',
    '...rr...p...rr..',
    '..rrrr.ppp.rrrr.',
    '..rrrr..p..rrrr.',
    '..r..r.....r..r.',
    '.nnnnnnnnnnnnnnn',
    '.ngnngnngnngnngn',
    '................',
    '................'],
  yanuk:[
    '................',
    '....uuuu........',
    '...ssssss.......',
    '...skssks.......',
    '...ssssss.......',
    '....sSSs........',
    '...bbbbbb.......',
    '..bbbbbbbb..k...',
    '..bbbbbbbb.kk...',
    '...bb..bbkkk....',
    '.......kkkkk....',
    '......kkwkkk....',
    '......kkkkk.....',
    '.......k..k.....',
    '.......k..k.....',
    '......kk..kk....'],
  iosif:[
    '................',
    '....kkkkkk......',
    '...ksssssk......',
    '...sskssks......',
    '...ssssssk......',
    '....ssss........',
    '..kkkkkkkk..g...',
    '.kkkkwwkkkk.g...',
    '.kkkkwwkkkkgg...',
    '.kkkkkkkkkk.....',
    '.kkkkkkkkkk.....',
    '................',
    '..y.....y....y..',
    '...y...y.y..y...',
    '................',
    '................'],
  fsb:[
    '................',
    '.....bbbbbb.....',
    '....bbbbbbbb....',
    '...bbyyyyyybb...',
    '...bbyrrrrybb...',
    '...bbyrwwrybb...',
    '...bbyrwwrybb...',
    '...bbyrrrrybb...',
    '....bbyyyybb....',
    '.....bbyybb.....',
    '......bbbb......',
    '.......bb.......',
    '................',
    '................',
    '................',
    '................'],
  mrp:[ // Mr. P: a short silhouette in a suit, face in shadow
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggg....gggggg'.replace(/\./g,'k'),
    'gggggkkkkkkggggg',
    'gggggkkkkkkggggg',
    'gggggkkkkkkggggg',
    'ggggggkkkkgggggg',
    'gggggggkkggggggg',
    'gggkkkkkkkkkkggg',
    'ggkkkkkkwkkkkkgg',
    'ggkkkkkwwkkkkkgg',
    'ggkkkkkrwkkkkkgg',
    'ggkkkkkrkkkkkkgg',
    'ggkkkkkkkkkkkkgg',
    'ggkkkkkkkkkkkkgg',
    'ggkkkkkkkkkkkkgg'],
  africa:[
    'yyyyyyyyyyyyyyyy',
    'yyyyyyyyyyyoooyy',
    'yyyyyyyyyyooooyy',
    'yyyyyyyyyyyoooyy',
    'yyyyyGGGyyyyyyyy',
    'yyyyGGuGGyyyyyyy',
    'yyyyyyuyyyyyyyyy',
    'yyyyyyuyysssyyyy',
    'yyyyyyuyyskksyyy',
    'yyyyyyuyyssssyyy',
    'oooooouooonnnooo',
    'oooooooooonnnooo',
    'ooooooooooonoooo',
    'oooooooooooooooo',
    'oooooooooooooooo',
    'oooooooooooooooo'],
};

// Pixelized photo portraits (js/gen/portraits.js). Aliases map event pic keys to people.
const PIC_ALIAS = {putin:'mrp'};
const _imgCache = {};
function portraitImg(key){ if(typeof PORTRAITS==='undefined' || !PORTRAITS[key]) return null;
  if(!_imgCache[key]){ const i = new Image(); i.src = PORTRAITS[key]; _imgCache[key] = i; } return _imgCache[key]; }
function drawPic(cv, key){
  key = PIC_ALIAS[key] || key;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const img = portraitImg(key);
  if(img){
    const paint = () => { g.fillStyle = '#141210'; g.fillRect(0,0,cv.width,cv.height);
      const s = Math.min(cv.width/img.width, cv.height/img.height), w = img.width*s, h = img.height*s;
      g.drawImage(img, (cv.width-w)/2, (cv.height-h)/2, w, h);
      g.fillStyle = 'rgba(0,0,0,.16)'; for(let y=0;y<cv.height;y+=3) g.fillRect(0,y,cv.width,1); };
    if(img.complete) paint(); else img.onload = paint; return;
  }
  const S = SPR[key] || SPR.prig, n = S.length, px = cv.width / n;
  g.fillStyle = key==='africa' ? PAL.y : '#141210'; g.fillRect(0,0,cv.width,cv.height);
  for(let y=0;y<n;y++) for(let x=0;x<S[y].length;x++){ const c = S[y][x]; if(c==='.'||c===' ') continue;
    g.fillStyle = PAL[c] || '#f0f'; g.fillRect(Math.floor(x*px), Math.floor(y*px), Math.ceil(px), Math.ceil(px)); }
  // scanlines for that old-TV feel
  g.fillStyle = 'rgba(0,0,0,.18)'; for(let y=0;y<cv.height;y+=3) g.fillRect(0,y,cv.width,1);
}

// ---- route map (480x150) ----
const STANCE_COL = {join:'#8fc46a', pass:'#d8b84a', block:'#e0803a', shoot:'#d0533a'};
function drawMap(cv, S){
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const W = cv.width, H = cv.height;
  g.fillStyle = '#0b0a09'; g.fillRect(0,0,W,H);
  // fields
  for(let i=0;i<70;i++){ const x=(i*97)%W, y=(i*53)%H; g.fillStyle = i%3?'#14130f':'#18160f'; g.fillRect(x,y,14,6); }
  const N = ROUTE.length, x0 = 28, x1 = W-40, ys = i => 100 - Math.sin(i/(N-1)*Math.PI)*28 - i*3;
  const xs = i => x0 + (x1-x0)*i/(N-1);
  // road
  g.strokeStyle = '#3a332b'; g.lineWidth = 6; g.beginPath(); for(let i=0;i<N;i++) i?g.lineTo(xs(i),ys(i)):g.moveTo(xs(i),ys(i)); g.stroke();
  g.strokeStyle = '#6b6152'; g.lineWidth = 1; g.setLineDash([3,4]); g.beginPath(); for(let i=0;i<N;i++) i?g.lineTo(xs(i),ys(i)):g.moveTo(xs(i),ys(i)); g.stroke(); g.setLineDash([]);
  // Moscow skyline
  g.fillStyle = '#2a2420'; [[W-34,30,6,40],[W-26,20,8,50],[W-16,34,6,36],[W-10,40,8,30]].forEach(r=>g.fillRect(...r));
  g.fillStyle = PAL.r; g.fillRect(W-23,14,2,6);
  // nodes
  g.font = '7px "Press Start 2P"'; g.textAlign = 'center';
  for(let i=0;i<N;i++){
    const R = ROUTE[i], x = xs(i), y = ys(i), st = S.stance[i], known = S.known[i] || i<=S.pos;
    g.fillStyle = i<S.pos ? '#5a5248' : (known && st ? STANCE_COL[st] : '#7a7060');
    const r = R.city ? 5 : 3; g.fillRect(x-r, y-r, r*2, r*2);
    g.fillStyle = i===S.pos ? '#fff' : '#9a8f7c'; g.fillText(T(R.nm), x, y + (i%2? -12 : 18));
  }
  // column sprite (trucks) with a little bob
  const cx = xs(S.pos), cy = ys(S.pos), t = (Date.now()/300|0)%2;
  for(let k=0;k<3;k++){ const tx = cx-18+k*7, ty = cy-4-t*(k%2);
    g.fillStyle = '#3d5a2e'; g.fillRect(tx,ty,6,4); g.fillStyle = '#5f7f4f'; g.fillRect(tx+4,ty-1,2,2); g.fillStyle='#000'; g.fillRect(tx+1,ty+4,1,1); g.fillRect(tx+4,ty+4,1,1); }
  g.fillStyle = PAL.r; g.fillRect(cx-1, cy-14, 1, 8); g.fillStyle = '#111'; g.fillRect(cx, cy-14, 5, 3);
}

// ---- title scene (320x180): night/dawn on the M-4, column rolls to the horizon ----
const _TT = {bg:null, ov:null, fog:null, lang:null, t0:null};
const _TF = { // 3x5 pixel font for the road sign
  '0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001',
  '5':'111100111001111','6':'111100111101111','7':'111001001001001','8':'111101111101111','9':'111101111001111',
  'М':'101111111101101','О':'111101101101111','С':'111100100100111','К':'101101110101101','В':'110101110101110','А':'010101111101101',
  'M':'101111111101101','O':'111101101101111','S':'111100111001111','C':'111100100100111','W':'101101111111101'};
function _ttText(g, s, x, y, col){ g.fillStyle = col;
  for(const ch of s){ const m = _TF[ch]; if(m) for(let i=0;i<15;i++) if(m[i]==='1') g.fillRect(x+i%3, y+((i/3)|0), 1, 1); x += 4; } }
function _ttCv(w,h){ const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c,g]; }
const _TT_VX = 215, _TT_VY = 96, _TT_SIGN = {x:150, y:60, w:44, h:22};
function _ttWord(){ return (typeof LANG!=='undefined' && LANG==='en') ? 'MOSCOW' : 'МОСКВА'; }

function _ttBuild(){
  const W = 320, H = 180, VX = _TT_VX, VY = _TT_VY;
  const [bg, g] = _ttCv(W,H);
  // sky: deep night to cold dawn at the horizon
  const sky = g.createLinearGradient(0,0,0,VY); sky.addColorStop(0,'#05060d'); sky.addColorStop(.55,'#161226'); sky.addColorStop(.85,'#3d2230'); sky.addColorStop(1,'#8a4a34');
  g.fillStyle = sky; g.fillRect(0,0,W,VY);
  // stars
  for(let i=0;i<70;i++){ const x = (i*71+13)%W, y = (i*37+5)%62; g.fillStyle = i%7 ? '#6a6a80' : '#c8c8d8'; g.fillRect(x,y,1,1); }
  // dawn glow behind the Kremlin
  for(let r=44;r>0;r-=4){ g.fillStyle = 'rgba(224,160,64,'+(0.02+ (44-r)/44*0.05)+')'; g.fillRect(VX-r*2, VY-r*0.8, r*4, r*0.8+1); }
  // far city skyline + Kremlin wall and towers
  g.fillStyle = '#1d1420'; for(let i=0;i<W;i+=5){ const h = 2+((i*13)%7); g.fillRect(i, VY-h, 4, h+1); }
  g.fillStyle = '#140d16'; g.fillRect(VX-28,VY-5,56,6);
  for(let k=-2;k<=2;k++){ if(k===0) continue; g.fillRect(VX+k*11-2, VY-9, 4, 5); g.fillRect(VX+k*11-1, VY-11, 2, 2); }
  g.fillRect(VX-3, VY-16, 6, 12); g.fillRect(VX-2, VY-19, 4, 3); g.fillRect(VX-1, VY-23, 2, 4);
  g.fillStyle = '#ffd36a'; g.fillRect(VX-3, VY-13, 1, 1); g.fillRect(VX+2, VY-11, 1, 1); g.fillRect(VX+22,VY-3,1,1);
  // tree lines both sides, getting taller toward the viewer
  for(let x=0;x<W;x++){ const dx = Math.abs(x-VX); if(dx<14) continue;
    const h = 3 + Math.min(26, (dx-14)*0.16) + ((x*7)%5); g.fillStyle = (x*3)%4 ? '#0b0f0b' : '#101710'; g.fillRect(x, VY-h+3, 1, h); }
  // ground
  g.fillStyle = '#0a0d09'; g.fillRect(0,VY+1,W,H-VY);
  // road trapezoid
  const k = (W+90-VX)/(H-VY);
  g.fillStyle = '#26211f'; g.beginPath(); g.moveTo(VX-1,VY+1); g.lineTo(VX+1,VY+1); g.lineTo(VX+(H-VY)*k,H); g.lineTo(VX-(H-VY)*k,H); g.closePath(); g.fill();
  for(let y=VY+1;y<H;y++){ const hw = (y-VY)*k; // shoulders, edge lines, wet sheen
    g.fillStyle = '#4d453c'; g.fillRect(VX-hw|0, y, 1+(hw>40), 1); g.fillRect((VX+hw|0)-(hw>40), y, 1+(hw>40), 1);
    g.fillStyle = 'rgba(224,160,64,'+(0.05*(1-(y-VY)/(H-VY)))+')'; g.fillRect(VX-hw, y, hw*2, 1); }
  // roadside guard posts on both sides
  for(let d=0.3; d<13; d*=1.45){ const s = 1/(1+d), y = VY + s*(H-VY), hw = (y-VY)*k+6*s, h = Math.max(1,Math.round(5*s));
    g.fillStyle = '#6b6152'; g.fillRect(VX-hw|0, y-h|0, Math.max(1,s*2|0), h); g.fillRect(VX+hw|0, y-h|0, Math.max(1,s*2|0), h); }
  // mast with a blinking light (light is dynamic)
  g.fillStyle = '#1a1a22'; g.fillRect(302,24,1,VY-24); g.fillRect(300,50,5,1); g.fillRect(301,70,3,1);
  // sign: green board on two posts
  const SG = _TT_SIGN; g.fillStyle = '#2b2b2b'; g.fillRect(SG.x+6,SG.y+SG.h,2,VY+14-SG.y-SG.h); g.fillRect(SG.x+SG.w-8,SG.y+SG.h,2,VY+14-SG.y-SG.h);
  g.fillStyle = '#e8e8e0'; g.fillRect(SG.x,SG.y,SG.w,SG.h); g.fillStyle = '#1f6b3a'; g.fillRect(SG.x+1,SG.y+1,SG.w-2,SG.h-2);
  const word = _ttWord(); _ttText(g, word, SG.x + ((SG.w-(word.length*4-1))>>1), SG.y+3, '#f0f0e8');
  // shawarma kiosk at the right roadside
  const kx = 262, ky = 100;
  g.fillStyle = '#3a2a1e'; g.fillRect(kx,ky,30,16); g.fillStyle = '#6b2a1c'; g.fillRect(kx-2,ky-3,34,4);
  g.fillStyle = '#e0a040'; for(let i=0;i<34;i+=4) g.fillRect(kx-2+i,ky-3,2,4);
  g.fillStyle = '#ffcf6a'; g.fillRect(kx+4,ky+4,16,8); g.fillStyle = '#7a4a1a'; g.fillRect(kx+4,ky+11,16,1);
  g.fillStyle = '#1b1814'; g.fillRect(kx+9,ky+6,3,6); g.fillRect(kx+9,ky+4,3,2); // tiny figure (no face)
  g.fillStyle = '#c0392b'; g.fillRect(kx+22,ky+5,5,3); g.fillStyle = '#e0a040'; g.fillRect(kx+23,ky+6,3,1); // spit sign
  g.fillStyle = '#3a2a1e'; g.fillRect(kx+23,ky-8,5,5); g.fillStyle = '#6b6152'; g.fillRect(kx+22,ky-9,7,2); // pot on the roof
  g.fillStyle = 'rgba(255,207,106,.10)'; g.fillRect(kx-4,ky+16,32,3); g.fillRect(kx,ky+19,24,2);
  _TT.bg = bg;
  // overlay: darkening behind the menu, vignette, scanlines
  const [ov, o] = _ttCv(W,H);
  const lg = o.createLinearGradient(0,0,175,0); lg.addColorStop(0,'rgba(2,2,5,.82)'); lg.addColorStop(.6,'rgba(2,2,5,.55)'); lg.addColorStop(1,'rgba(2,2,5,0)');
  o.fillStyle = lg; o.fillRect(0,0,175,H);
  const bgr = o.createLinearGradient(0,H-40,0,H); bgr.addColorStop(0,'rgba(0,0,0,0)'); bgr.addColorStop(1,'rgba(0,0,0,.5)'); o.fillStyle = bgr; o.fillRect(0,H-40,W,40);
  const tg = o.createLinearGradient(0,0,0,24); tg.addColorStop(0,'rgba(0,0,0,.45)'); tg.addColorStop(1,'rgba(0,0,0,0)'); o.fillStyle = tg; o.fillRect(0,0,W,24);
  o.fillStyle = 'rgba(0,0,0,.2)'; for(let y=0;y<H;y+=2) o.fillRect(0,y,W,1);
  _TT.ov = ov;
  // fog strip (tileable horizontally, 320 wide)
  const [fg, f] = _ttCv(W,26);
  for(let i=0;i<26;i++){ const x = (i*61)%W, w = 40+(i*37)%70, y = (i*7)%20;
    for(const ox of [-W,0,W]){ f.fillStyle = 'rgba(150,120,125,.07)'; f.fillRect(x+ox,y,w,4); f.fillStyle = 'rgba(150,120,125,.05)'; f.fillRect(x+ox+6,y+4,w-12,3); } }
  _TT.fog = fg; _TT.lang = _ttWord();
}

function drawTitle(cv, t, game){
  if(!_TT.bg || _TT.lang !== _ttWord()) _ttBuild();
  if(_TT.t0 === null) _TT.t0 = t;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const W = cv.width, H = cv.height;
  const VX = _TT_VX, VY = _TT_VY, k = (W+90-VX)/(H-VY);
  g.drawImage(_TT.bg, 0, 0);
  // twinkling stars + Kremlin star pulse
  for(let i=0;i<7;i++){ if(((t/260+i*5)|0)%4===0) continue; g.fillStyle = '#e8e8f4'; g.fillRect((i*47+20)%W, (i*23+6)%50, 1, 1); }
  const pu = 0.5+0.5*Math.sin(t/700);
  g.fillStyle = 'rgba(255,80,60,'+(0.10+0.12*pu)+')'; g.fillRect(VX-4,VY-29,9,9); g.fillStyle = 'rgba(255,90,60,'+(0.2+0.2*pu)+')'; g.fillRect(VX-2,VY-27,5,5);
  g.fillStyle = '#ff5a40'; g.fillRect(VX-1,VY-26,3,3); g.fillStyle = '#ffd0a0'; g.fillRect(VX,VY-25,1,1);
  // mast light
  if(((t/600)|0)%2===0){ g.fillStyle = 'rgba(255,40,30,.3)'; g.fillRect(300,21,5,5); g.fillStyle = '#ff3a2a'; g.fillRect(302,23,1,2); }
  // helicopter crossing the sky every ~22s
  const hp = ((t - _TT.t0) % 22000) / 22000;
  if(hp < 0.45){ const u = hp/0.45, hx = -16 + u*350 | 0, hy = 30 + Math.round(Math.sin(u*5)*3);
    g.fillStyle = '#05050a'; g.fillRect(hx,hy,7,3); g.fillRect(hx-6,hy,6,1); g.fillRect(hx-6,hy-2,1,3); g.fillRect(hx+2,hy+3,3,1);
    g.fillRect(hx-((t/50|0)%2?2:0), hy-2, 9+((t/50|0)%2?4:0), 1);
    if(((t/450)|0)%2===0){ g.fillStyle = '#ff3a2a'; g.fillRect(hx-6,hy-3,1,1); g.fillRect(hx+3,hy+4,1,1); } }
  // sign countdown (number ticks down while the screen stays open)
  const SG = _TT_SIGN; let n = 1098 - Math.min(1097, (((t - _TT.t0)/2500)|0));
  if(game){ try { n = Math.max(1, Math.round(1098*(1 - (typeof S!=='undefined'&&S?S.pos:0)/(ROUTE.length-1)))) || 1098; } catch(e){ n = 1098; } }
  g.fillStyle = '#1f6b3a'; g.fillRect(SG.x+2, SG.y+10, SG.w-4, 8);
  const ns = String(n); _ttText(g, ns, SG.x + ((SG.w-(ns.length*4-1))>>1), SG.y+12, '#f0f0e8');
  // dashed centre line in perspective, moving away
  const v = 0.0007, ph = (t*v) % 1;
  for(let j=0;j<14;j++){ const d1 = j+ph, d2 = d1+0.4, y1 = VY + (H-VY)/(1+d1), y2 = VY + (H-VY)/(1+d2);
    g.fillStyle = '#9a8f7c'; g.fillRect(VX, y2|0, Math.max(1, 3/(1+d1)+.5|0), Math.max(1, Math.round(y1-y2))); }
  // column: far to near drawing order, moving away from the viewer
  const L = 14, items = [[0,-1,0],[1.3,1,0],[2.3,-1,0],[3.7,1,1],[5.2,-1,0],[6.4,1,0],[8,-1,1],[9.4,1,0],[11,-1,0],[12.3,1,0]], list = [];
  for(const it of items){ const d = (it[0] + t*v) % L; list.push([d, it[1], it[2]]); }
  list.sort((a,b)=>b[0]-a[0]);
  for(const [d, lane, tank] of list){
    const s = 1/(1+d+0.25), y = VY + s*(H-VY), cx = VX + lane*s*95, a = Math.min(1, d/0.9)*(d>L-1 ? Math.max(0,(L-d)) : 1);
    if(a<=0.02) continue;
    const w = Math.max(2, Math.round((tank?44:38)*s)), h = Math.max(2, Math.round((tank?15:24)*s)), x = Math.round(cx-w/2), yb = Math.round(y);
    g.globalAlpha = a;
    g.fillStyle = 'rgba(255,50,30,.22)'; g.fillRect(x-1, yb, w+2, Math.max(1,Math.round(5*s)));
    g.fillStyle = '#08090a'; g.fillRect(x, yb-1, w, 1+(s>.3)); // wheels / tracks
    g.fillStyle = tank ? '#2a3a22' : '#2f4424'; g.fillRect(x, yb-h, w, h-1);
    g.fillStyle = tank ? '#3d5a2e' : '#3d5a2e'; g.fillRect(x, yb-h, w, Math.max(1, h>>2));
    if(tank){ const tw = Math.max(1,(w*.5)|0); g.fillStyle = '#34482a'; g.fillRect(x+((w-tw)>>1), yb-h-Math.max(1,(h*.5)|0), tw, Math.max(1,(h*.5)|0)); }
    else if(s>.15){ g.fillStyle = '#243319'; g.fillRect(x+(w>>2), yb-h+(h>>2), Math.max(1,w>>1), Math.max(1,h>>1)); }
    g.fillStyle = '#ff3a2a'; const lw = Math.max(1, s*3|0), ly = yb-Math.max(1,(h*.25)|0)-1;
    g.fillRect(x+1, ly, lw, lw); g.fillRect(x+w-1-lw, ly, lw, lw);
    g.globalAlpha = 1;
  }
  // kiosk steam
  for(let i=0;i<6;i++){ const age = (t/70 + i*9) % 54, a = 1-age/54;
    g.fillStyle = 'rgba(225,225,230,'+(0.4*a)+')'; g.fillRect(262+25+Math.round(Math.sin(age/7+i)*2), 100-9-(age*0.55|0), 2+(age>20?1:0), 2); }
  // fog + rain
  const fo = (t*0.004) % W; g.drawImage(_TT.fog, -fo, VY-14); g.drawImage(_TT.fog, W-fo, VY-14);
  g.drawImage(_TT.fog, -((t*0.007)%W), VY+14); g.drawImage(_TT.fog, W-((t*0.007)%W), VY+14);
  g.fillStyle = 'rgba(160,180,200,.2)';
  for(let i=0;i<45;i++){ const y = (t*(0.1+(i%3)*0.03) + i*37) % (H+6) - 3, x = (((i*83)%W) - y*0.25 + W*2) % W; g.fillRect(x|0, y|0, 1, 3); }
  if(!game) g.drawImage(_TT.ov, 0, 0);
}

// ---- full-screen scenes (320x180): pixelized CC0 photos from Rostov or the animated night highway ----
const _sceneImg = {};
function sceneImg(key){ if(typeof SCENES==='undefined' || !SCENES[key]) return null;
  if(!_sceneImg[key]){ const i = new Image(); i.src = SCENES[key]; _sceneImg[key] = i; } return _sceneImg[key]; }
function drawScene(cv, key, t, tint){
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const W = cv.width, H = cv.height;
  const img = key!=='road' && sceneImg(key);
  if(img && img.complete && img.width){
    // slow drift ("ken burns"), integer pixel steps
    const ox = Math.round(Math.sin(t/9000)*8) - 8, oy = Math.round(Math.cos(t/11000)*4) - 4;
    g.drawImage(img, ox, oy, W+16, H+8);
  } else drawTitle(cv, t, true);
  // grade: crush to black/blood
  g.globalCompositeOperation = 'multiply';
  const gr = g.createLinearGradient(0,0,0,H); const road = !img || !img.complete; gr.addColorStop(0, tint||(road?'#ffe6d0':'#c8aa96')); gr.addColorStop(1, road?'#c07050':'#4a2216');
  g.fillStyle = gr; g.fillRect(0,0,W,H);
  g.globalCompositeOperation = 'source-over';
  // grain
  for(let i=0;i<260;i++){ const x=(Math.random()*W)|0, y=(Math.random()*H)|0; g.fillStyle = Math.random()<.5?'rgba(0,0,0,.35)':'rgba(255,230,200,.06)'; g.fillRect(x,y,1,1); }
  g.fillStyle = 'rgba(0,0,0,.22)'; for(let y=0;y<H;y+=2) g.fillRect(0,y,W,1);
}
// large character portrait (64x80); Mr. P is drawn as a pure silhouette
function drawBigPortrait(cv, key){
  key = PIC_ALIAS[key] || key; cv.dataset.key = key; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0,0,cv.width,cv.height);
  if(key==='mrp'){ // short man in a suit, no face, red rim light
    g.fillStyle = '#5a140c'; g.beginPath(); g.ellipse(32,30,10,12,0,0,7); g.fill();
    g.beginPath(); g.moveTo(7,80); g.lineTo(13,49); g.quadraticCurveTo(32,38,51,49); g.lineTo(57,80); g.fill();
    g.fillStyle = '#050403';
    g.beginPath(); g.ellipse(32,30,9,11,0,0,7); g.fill();
    g.fillRect(28,38,8,6); g.beginPath(); g.moveTo(8,80); g.lineTo(14,50); g.quadraticCurveTo(32,40,50,50); g.lineTo(56,80); g.fill();
    g.fillStyle = '#7a1a10'; g.fillRect(31,48,2,10); return true; }
  const [base, pose] = key.split('@'); const img = portraitImg(base); if(!img) return false;
  const paint = () => { if(cv.dataset.key!==key) return; g.clearRect(0,0,cv.width,cv.height);
    if(pose) drawPose(g, img, pose, cv.width, cv.height); else g.drawImage(img, 0, 0, cv.width, cv.height); };
  if(img.complete) paint(); else img.onload = paint; return true;
}

// Poses: the same photo staged differently, so Prigozhin isn't one static face.
function drawPose(g, img, pose, W, H){
  const tint = (c, op) => { g.globalCompositeOperation = op||'multiply'; g.fillStyle = c; g.fillRect(0,0,W,H); g.globalCompositeOperation = 'source-over'; };
  const keepAlpha = () => { g.globalCompositeOperation = 'destination-in'; g.drawImage(img,0,0,W,H); g.globalCompositeOperation = 'source-over'; };
  if(pose==='phone') pose = 'think'; if(pose==='tv') pose = 'map';
  if(pose==='angry' || pose==='think'){ // close-up crop
    const z = pose==='angry' ? 1.35 : 1.2; g.save(); if(pose==='think'){ g.translate(W,0); g.scale(-1,1); }
    g.drawImage(img, W*(1-z)/2, -H*0.02, W*z, H*z); g.restore();
    tint(pose==='angry' ? '#f0a088' : '#8fa0c0'); if(pose==='angry'){ const gr = g.createRadialGradient(W/2,H*0.4,8,W/2,H*0.4,W*0.8); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(120,10,5,.55)'); g.fillStyle = gr; g.fillRect(0,0,W,H); }
    return; }
  g.drawImage(img, 0, 0, W, H);
  if(pose==='night'){ const d = g.getImageData(0,0,W,H), a = d.data;
    for(let i=0;i<a.length;i+=4){ const v = (a[i]*.3+a[i+1]*.6+a[i+2]*.1)*(0.8+Math.random()*0.4); a[i]=v*.25; a[i+1]=Math.min(255,v*1.1); a[i+2]=v*.3; }
    g.putImageData(d,0,0); g.fillStyle='rgba(0,0,0,.35)'; for(let y=0;y<H;y+=2) g.fillRect(0,y,W,1); return; }
  if(pose==='map'){ tint('#e0b070'); const gr = g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'rgba(255,220,150,.0)'); gr.addColorStop(1,'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0,0,W,H); keepAlpha();
    g.fillStyle='#3b2a18'; g.fillRect(0,62,W,18); g.fillStyle='#8d9a6a'; g.beginPath(); g.moveTo(4,64); g.lineTo(60,63); g.lineTo(63,80); g.lineTo(0,80); g.fill();
    g.fillStyle='#6f7d52'; for(let i=0;i<14;i++) g.fillRect((i*23)%58+2, 66+(i*7)%12, 4, 2);
    g.strokeStyle='#c0281a'; g.lineWidth=1.2; g.beginPath(); g.moveTo(8,77); g.lineTo(20,72); g.lineTo(33,73); g.lineTo(46,68); g.lineTo(57,65); g.stroke();
    g.fillStyle='#e8d9a8'; g.fillRect(55,63,4,4); g.fillStyle='#d9b38c'; g.fillRect(36,60,9,5); return; }
  if(pose==='phone'){ tint('#c8d4c0'); g.fillStyle='#c99a7a'; g.fillRect(44,40,9,12); g.fillStyle='#0d0d0d'; g.fillRect(46,22,6,22);
    g.fillStyle='rgba(140,200,255,.35)'; g.fillRect(47,24,4,18); return; }
  if(pose==='tv'){ tint('#d8c8c0'); g.strokeStyle='rgba(240,240,240,.8)'; g.lineWidth=1;
    [[3,3,1,1],[61,3,-1,1],[3,77,1,-1],[61,77,-1,-1]].forEach(([x,y,sx,sy])=>{ g.beginPath(); g.moveTo(x,y+6*sy); g.lineTo(x,y); g.lineTo(x+6*sx,y); g.stroke(); });
    g.fillStyle='#e0201a'; g.beginPath(); g.arc(9,10,2,0,7); g.fill(); g.fillStyle='#eee'; g.font='6px monospace'; g.fillText('REC',13,12);
    g.fillStyle='rgba(0,0,0,.18)'; for(let y=0;y<H;y+=2) g.fillRect(0,y,W,1); return; }
  if(pose==='road'){ tint('#e09a60'); g.fillStyle='rgba(255,200,120,.18)'; for(let i=0;i<5;i++) g.fillRect(0, 20+i*11, W, 1);
    g.fillStyle='#14100c'; g.fillRect(0,70,W,10); g.fillStyle='#2b2118'; g.fillRect(0,68,W,2); return; }
}
