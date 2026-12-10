// ===================== Arrival / combat animations (side view, real scale) =====================
// Scale: 1 px = 0.25 m (4 px per metre). Human 1.75 m = 7 px. T-72 hull 6.9 m = 28 px (38 px with gun), 2.2 m tall = 9 px.
// Ural-4320 7.4 m = 30 px, 2.9 m = 12 px. BTR-80 7.6 m = 31 px, 2.4 m = 10 px. Tigr 5.7 m = 23 px. Booth 2.5 m = 10 px.
// Jersey barrier 2 m x 0.8 m = 8 x 3 px. Mi-8 at depth 0.55 ≈ 40 px. Background buildings at depth 0.4.
(function(){
const W = 320, H = 190, GY = 152, FAR = GY - 9, CW = 200, CH = 112; // world size; camera crop is CW x CH, zoomed to the canvas // GY: near lane wheel line; FAR: far roadside line
let raf = null; window.stopAnim = () => { if(raf) cancelAnimationFrame(raf); raf = null; };
const R = (g,x,y,w,h,c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const lerp = (a,b,t) => a + (b-a)*Math.max(0,Math.min(1,t));
const ease = t => t<0?0:t>1?1:t*t*(3-2*t);
let seed = 1; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;

// ---------- palette ----------
const P = { wag:'#454b33', wagD:'#2f3424', tent:'#6c6845', tentD:'#55513a', tire:'#1b1b18', glass:'#8fa6a8', army:'#56643a', armyD:'#3d4829',
  skin:'#c9a184', helm:'#39412a', wagSold:'#2d3125', conscr:'#5a6440', conc:'#a4a29a', concD:'#7b7972', red:'#c22a1c', white:'#e8e4da',
  road:'#3a3936', roadD:'#2c2b29', line:'#c9c3a8', grass:'#4c5a2f', grassD:'#3b4725', dirt:'#5e5340' };

// ---------- sky & background ----------
function skyColors(){ const hh = typeof S!=='undefined' && S ? (START_HOUR + S.hour) % 24 : 12;
  if(hh>=22 || hh<4) return ['#0b1020','#1d2740', true];
  if(hh<7) return ['#2b3550','#d08a5c', false];
  if(hh<19) return ['#7d9bb8','#c9d3d6', false];
  return ['#3a3150','#d4764a', false]; }
function sky(g){ const [a,b,night] = skyColors(); const gr = g.createLinearGradient(0,0,0,FAR-10); gr.addColorStop(0,a); gr.addColorStop(1,b); g.fillStyle = gr; g.fillRect(0,0,W,FAR);
  if(night){ seed = 7; for(let i=0;i<40;i++) R(g, rnd()*W, rnd()*80, 1, 1, rnd()<0.3?'#fff':'#9aa'); } return night; }
// building at depth: x, width, height in px (already scaled)
function bld(g, x, w, h, c, win, night){ R(g, x, FAR-12-h, w, h, c);
  for(let yy=FAR-10-h; yy<FAR-14; yy+=3) for(let xx=x+1; xx<x+w-1; xx+=2) if(rnd()<0.55) R(g, xx, yy, 1, 1, night ? (rnd()<0.4?'#e8c06a':'#1c1f26') : win); }
function landmark(g, city, night, t){ seed = 11; const base = FAR-12, fog = night ? '#141824' : '#7b8790', fog2 = night ? '#1b2030' : '#8b979e';
  // generic skyline at depth 0.4: a 9-storey block (27 m) = 43 px
  const sky = n => { for(let i=0;i<n;i++){ const w = 10+rnd()*14|0, h = 20+rnd()*26|0; bld(g, (i*37 + rnd()*12)%W, w, h, i%2?fog:fog2, night?'#1c1f26':'#9aa6ad', night); } };
  if(city==='rostov'){ sky(6); // golden-dome cathedral + HQ with columns
    R(g, 40, base-30, 18, 30, fog2); R(g, 46, base-38, 6, 8, fog2); R(g, 47, base-42, 4, 4, '#c9a24a'); R(g, 48, base-46, 2, 4, '#c9a24a');
    R(g, 200, base-22, 56, 22, '#9a8e7a'); for(let i=0;i<8;i++) R(g, 203+i*7, base-18, 2, 18, '#c8bfa9'); R(g, 198, base-25, 60, 3, '#857a68'); }
  else if(city==='shakhty'){ // spoil heaps (terrikons)
    [[30,60,34],[140,80,44],[250,70,30]].forEach(([x,w,h])=>{ g.fillStyle = night?'#15171c':'#4a4540'; g.beginPath(); g.moveTo(x,base); g.lineTo(x+w/2,base-h); g.lineTo(x+w,base); g.fill(); }); sky(3); }
  else if(city==='voronezh'){ sky(5); // burning oil depot tanks
    for(let i=0;i<4;i++){ const x = 206+i*20; R(g, x, base-8, 16, 8, '#959ba0'); R(g, x+11, base-8, 5, 8, '#80868b'); R(g, x+1, base-9, 14, 1, '#888e93'); R(g, x+2, base-8, 2, 8, '#aab0b4'); for(let k=0;k<4;k++) R(g, x+13, base-7+k*2, 1, 1, '#6a7075'); }
    for(let k=0;k<26;k++){ const a = (t/1000*0.2 + k*0.11)%1; const sx = 236 + Math.sin(k)*6 + a*30, sy = base-12 - a*90; g.fillStyle = `rgba(20,18,16,${0.75*(1-a)})`; g.beginPath(); g.arc(sx, sy, 4+a*14, 0, 7); g.fill(); }
    for(let k=0;k<14;k++){ const fx = 228 + (k%7)*4 + Math.sin(t/70+k*1.7)*1.5, fh = 2 + ((Math.sin(t/55+k*2.3)+1)*2.5|0);
      R(g, fx, base-9-fh, 2, fh, k%3 ? '#f07a1e' : '#ffb43a'); if(k%4===0) R(g, fx, base-10-fh, 1, 1, '#ffe28a'); } }
  else if(city==='lipetsk'){ sky(4); for(let i=0;i<4;i++){ R(g, 180+i*22, base-56, 4, 56, '#7c7068'); R(g, 180+i*22, base-56, 4, 3, P.red);
      for(let k=0;k<8;k++){ const a = (t/1000*0.15 + k*0.13 + i*0.3)%1; g.fillStyle = `rgba(200,200,200,${0.5*(1-a)})`; g.beginPath(); g.arc(182+i*22 + a*20, base-58 - a*30, 2+a*7, 0, 7); g.fill(); } } }
  else if(city==='tula'){ sky(3); // kremlin wall with swallowtail merlons and towers
    const wc = night ? '#2a1c22' : '#9a6a62', tw = night ? '#2e1f25' : '#a2716a'; R(g, 60, base-14, 200, 14, wc); for(let x=60;x<260;x+=5){ R(g, x, base-17, 3, 3, wc); R(g, x+1, base-17, 1, 1, '#a9c0cc'); }
    [60,140,250].forEach(x=>{ R(g, x-3, base-30, 12, 30, tw); R(g, x+6, base-30, 3, 30, wc); g.fillStyle = night ? '#1c2420' : '#6d7d6a'; g.beginPath(); g.moveTo(x-4,base-30); g.lineTo(x+3,base-42); g.lineTo(x+10,base-30); g.fill(); }); }
  else if(city==='moscow'){ sky(8); // Stalin high-rise
    R(g, 150, base-60, 30, 60, fog2); R(g, 156, base-80, 18, 20, fog2); R(g, 161, base-95, 8, 15, fog2); R(g, 164, base-108, 2, 13, fog2); R(g, 163, base-110, 4, 3, '#b8484a'); }
  else if(city==='elets'){ // big cathedral over a small town
    for(let i=0;i<9;i++) R(g, 20+i*34, base-8, 14, 8, fog2); R(g, 150, base-36, 26, 36, '#c9c3b6'); R(g, 158, base-48, 10, 12, '#c9c3b6'); R(g, 160, base-54, 6, 6, '#3e5e7a'); R(g, 162, base-60, 2, 6, '#c9a24a'); }
  else if(city==='km200'){ for(let i=0;i<3;i++) R(g, 40+i*110, base-6, 12, 6, fog2); R(g, 250, base-40, 2, 40, '#555'); R(g, 240, base-40, 22, 10, '#2f5f3a'); }
  else { for(let i=0;i<7;i++){ R(g, 15+i*44, base-8, 16, 8, fog2); g.fillStyle = fog; g.beginPath(); g.moveTo(14+i*44,base-8); g.lineTo(23+i*44,base-14); g.lineTo(32+i*44,base-8); g.fill(); } }
}
function ground(g, night, scroll){
  // treeline on the horizon
  seed = 3; const tc = night ? '#10140f' : '#3a4630', tl = night ? '#151a12' : '#4a5838';
  for(let x=-4;x<W;){ const r = 3 + rnd()*4|0, h = r + rnd()*4|0; g.fillStyle = tc; g.beginPath(); g.arc(x+r, FAR-8-h, r, 0, 7); g.fill(); g.fillRect(x, FAR-8-h, r*2, h);
    g.fillStyle = tl; g.fillRect(x+r-1, FAR-8-h-r+1, 2, 1); x += r + 1 + rnd()*r|0; }
  R(g, 0, FAR-10, W, 4, night ? '#141a12' : P.grassD);
  R(g, 0, FAR-6, W, 6, night ? '#1a2016' : P.grass);            // far shoulder
  R(g, 0, FAR, W, GY-FAR+5, night ? '#1f1f1e' : P.road);       // asphalt (two lanes)
  for(let x=-(scroll%24); x<W; x+=24) R(g, x, FAR+6, 12, 1, night ? '#6d6a5c' : P.line);
  R(g, 0, GY+5, W, 2, night ? '#2a2925' : '#57534a');            // shoulder edge
  R(g, 0, GY+7, W, H-GY-7, night ? '#161b12' : P.grassD); R(g, 0, GY+12, W, 3, night ? '#11150e' : '#323d20'); // ditch
  seed = 5; for(let i=0;i<120;i++) R(g, rnd()*W, GY+8+rnd()*30, 1, 1+rnd()*2|0, night ? '#20281a' : (rnd()<0.5?P.grass:'#5f6b3a'));
  // concrete power-line poles on the far side (8 m = 32 px) and km posts on the near side
  for(let x=(-scroll*0.9)%90; x<W; x+=90){ R(g, x, FAR-38, 2, 32, night?'#3a3a36':'#9a988e'); R(g, x-4, FAR-36, 10, 1, night?'#3a3a36':'#7d7b73'); }
  for(let x=(-scroll*1.1)%140 + 60; x<W; x+=140){ R(g, x, GY+5, 2, 5, P.white); R(g, x, GY+5, 2, 1, '#222'); }
}

// ---------- units (x = left edge, y = ground line, facing right) ----------
function wheel(g,x,y,r){ x|=0; const d = Math.round(r*2); R(g, x-(d>>1), y-d+1, d, d-1, P.tire); R(g, x-(d>>1)+1, y-d, d-2, d+1, P.tire); R(g, x, y-(d>>1), 1, 1, '#6a6a60'); }
const shadow = (g,x,y,w) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x|0, y|0, w, 1); };
const lite = c => { const n = parseInt(c.slice(1),16); const f = v => Math.min(255, v+22); return '#'+[n>>16,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join(''); };
function tank(g,x,y,c,cd,gunUp){ x|=0; y|=0; shadow(g, x-1, y, 30);
  R(g, x+1, y-3, 26, 3, '#22221e'); R(g, x+2, y-3, 24, 1, '#2e2e29');                                  // continuous track
  for(let i=0;i<6;i++){ R(g, x+3+i*4, y-2, 3, 2, '#3c3d35'); R(g, x+4+i*4, y-2, 1, 1, '#6a6b60'); }   // road wheels with hubs
  R(g, x+1, y-2, 2, 2, '#3c3d35'); R(g, x+25, y-2, 2, 2, '#3c3d35');                                    // idler + sprocket
  R(g, x, y-5, 28, 2, cd); R(g, x+1, y-6, 25, 1, c); R(g, x+26, y-5, 2, 1, c);                         // hull + glacis
  R(g, x+1, y-6, 25, 1, lite(c));                                                                      // fender highlight
  R(g, x+9, y-9, 11, 3, c); R(g, x+10, y-10, 8, 1, lite(c)); R(g, x+11, y-11, 3, 1, cd);                // turret + commander hatch
  for(let i=0;i<4;i++) R(g, x+10+i*3, y-9, 2, 1, cd);                                                   // ERA blocks
  const gy = y-8 - (gunUp?1:0); R(g, x+20, gy, 18, 1, '#2a2e20'); R(g, x+27, gy, 3, 1, cd); R(g, x+27, gy-1, 3, 1, '#2a2e20'); // gun + evacuator
  R(g, x+2, y-7, 5, 1, '#5b5a44'); }                                                                     // stowage
function ural(g,x,y,c,cd,kind){ x|=0; y|=0; shadow(g, x, y, 31);
  R(g, x, y-5, 30, 2, '#262622'); R(g, x+1, y-5, 19, 1, '#3a3a33');                                      // chassis + frame
  if(kind==='fuel'){ R(g, x+1, y-11, 19, 6, '#7f8072'); R(g, x+2, y-12, 17, 1, '#7f8072'); R(g, x+1, y-9, 19, 1, '#6a6b60'); }
  else if(kind==='sand'){ R(g, x+1, y-10, 19, 5, '#7a4a2a'); R(g, x+3, y-12, 15, 2, '#c2a46a'); }
  else { R(g, x+1, y-12, 19, 7, P.tent); R(g, x+1, y-12, 19, 1, lite(P.tent)); R(g, x+1, y-6, 19, 1, P.tentD); for(let k=5;k<19;k+=5) R(g, x+k, y-11, 1, 5, P.tentD); }
  R(g, x+21, y-11, 6, 6, c); R(g, x+21, y-11, 6, 1, lite(c)); R(g, x+22, y-10, 4, 3, P.glass); R(g, x+22, y-10, 1, 1, '#c8dadc'); // cab + window + glint
  R(g, x+27, y-8, 3, 3, cd); R(g, x+27, y-9, 2, 1, cd);                                                  // sloped hood
  wheel(g, x+5, y, 2.5); wheel(g, x+11, y, 2.5); wheel(g, x+25, y, 2.5); }
function btr(g,x,y,c,cd){ x|=0; y|=0; shadow(g, x, y, 32);
  R(g, x+1, y-8, 29, 5, c); R(g, x+2, y-8, 26, 1, lite(c)); R(g, x, y-6, 31, 2, cd); R(g, x+27, y-7, 3, 1, c); R(g, x+12, y-10, 5, 2, cd); R(g, x+17, y-10, 7, 1, cd);
  [5,12,19,26].forEach(k=>wheel(g, x+k, y, 2)); }
function tigr(g,x,y,c,cd){ x|=0; y|=0; shadow(g, x, y, 24); R(g, x, y-6, 23, 3, c); R(g, x+3, y-9, 14, 1, lite(c)); R(g, x+3, y-9, 14, 3, c); R(g, x+11, y-8, 5, 2, P.glass); R(g, x+18, y-7, 5, 2, cd); wheel(g, x+5, y, 2); wheel(g, x+18, y, 2); }
// person: 7 px tall. pose: stand | walk | aim | run | wave
function man(g,x,y,body,helm,pose,t,face){ x|=0; y|=0; const f = face||1, step = (Math.floor(t/140)%2);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x-1, y, 4, 1);                                // shadow
  R(g, x, y-7, 2, 1, helm); R(g, x-1+(f>0?1:0), y-8, 2, 1, helm); R(g, f>0 ? x+1 : x, y-6, 1, 1, P.skin); R(g, f>0 ? x : x+1, y-6, 1, 1, helm); // helmet + face
  R(g, x-1, y-5, 3, 3, body); R(g, f>0 ? x+1 : x-1, y-5, 1, 3, '#1f2219');                  // torso with shaded side
  if(pose==='walk' || pose==='run'){ R(g, x-(step?0:1)*f, y-2, 1, 2, body); R(g, x+1+(step?1:0)*f, y-2, 1, 2, body); }
  else { R(g, x, y-2, 1, 2, body); R(g, x+1, y-2, 1, 2, body); }
  if(pose==='aim'||pose==='fire'){ R(g, f>0 ? x+2 : x-4, y-5, 4, 1, '#151511'); if(pose==='fire' && Math.floor(t/70+x)%4===0) R(g, f>0 ? x+6 : x-6, y-6, 1, 3, '#ffe08a'), R(g, f>0 ? x+5 : x-7, y-5, 3, 1, '#ffe08a'); }                             // rifle
  else if(pose==='wave') R(g, f>0 ? x+2 : x-1, y-8+(step?0:1), 1, 2, P.skin);
  else R(g, f>0 ? x+2 : x-1, y-5, 1, 3, '#151511'); }
function booth(g,x,y,ruined){ x|=0; y|=0;
  if(ruined){ R(g, x, y-3, 11, 3, '#6d6a60'); R(g, x+2, y-5, 4, 2, '#5d5a52'); R(g, x+7, y-4, 3, 1, P.red); return; }
  R(g, x, y-10, 10, 10, '#d7d2c4'); R(g, x-1, y-11, 12, 1, '#8b3a2c'); R(g, x+2, y-8, 6, 3, '#6f8a96'); R(g, x, y-2, 10, 1, P.red); }
function barrier(g,x,y,up){ x|=0; R(g, x-1, FAR-6, 3, 6, '#555');
  const down = Math.round((GY+3-FAR) * (1-up)), upLen = Math.round(16*up);
  for(let i=0;i<down;i++) R(g, x, FAR+i, 1, 1, (i>>1)%2 ? P.red : P.white);
  for(let i=0;i<upLen;i++) R(g, x, FAR-6-i, 1, 1, (i>>1)%2 ? P.red : P.white); }
function bubble(g,x,y,icon){ x|=0; y|=0; R(g, x, y, 11, 7, '#ece6d6'); R(g, x+1, y-1, 9, 1, '#ece6d6'); R(g, x+1, y+7, 9, 1, '#ece6d6'); R(g, x+3, y+8, 2, 2, '#ece6d6');
  if(icon==='!'){ R(g, x+5, y+1, 1, 3, P.red); R(g, x+5, y+5, 1, 1, P.red); }
  else if(icon==='ok'){ R(g, x+3, y+3, 1, 1, '#3a7a2a'); R(g, x+4, y+4, 1, 1, '#3a7a2a'); R(g, x+5, y+3, 1, 1, '#3a7a2a'); R(g, x+6, y+2, 1, 1, '#3a7a2a'); R(g, x+7, y+1, 1, 1, '#3a7a2a'); }
  else { R(g, x+2, y+3, 1, 1, '#222'); R(g, x+5, y+3, 1, 1, '#222'); R(g, x+8, y+3, 1, 1, '#222'); } }
function jersey(g,x,y){ R(g, x, y-3, 8, 3, P.conc); R(g, x+1, y-3, 6, 1, '#b8b6ae'); R(g, x, y-1, 8, 1, P.concD); }
function kamazFront(g,x,y){ x|=0; y|=0; R(g, x, y-12, 10, 9, '#d27a1a'); R(g, x+1, y-11, 8, 3, P.glass); R(g, x+1, y-6, 8, 1, '#333'); wheel(g, x+1, y, 2); wheel(g, x+9, y, 2); R(g, x-1, y-14, 12, 2, '#c2a46a'); }
function heli(g,x,y,s,t,face,tilt){ g.save(); g.translate(x,y); g.rotate(tilt||0); g.scale(s*face, s);
  g.fillStyle = '#3e4836'; g.beginPath(); g.ellipse(0,0,26,7,0,0,7); g.fill();                              // Mi-8 fuselage (18 m ≈ 72 px at 1.0)
  g.fillRect(-60,-3,36,4); g.fillRect(-64,-12,6,12);                                                         // tail boom + fin
  g.fillStyle = '#8fa6a8'; g.fillRect(14,-5,9,4);                                                            // cockpit glass
  g.fillStyle = '#2a3026'; g.fillRect(-6,-10,14,3); g.fillRect(-2,7,3,4); g.fillRect(10,7,3,4);              // engine + gear
  const fr = Math.floor(t/45)%3; g.fillStyle = 'rgba(25,25,25,.7)'; g.fillRect(fr===0?-40:fr===1?-26:-12, -12, fr===0?80:fr===1?52:24, 1.6); g.fillStyle = 'rgba(25,25,25,.25)'; g.fillRect(-40,-12,80,1.6);
  g.fillStyle = 'rgba(30,30,30,.5)'; g.fillRect(-64,-15+ (t/20%6),1.5,7); g.restore(); }

// ---------- particles ----------
let parts = [];
function puff(x,y,vx,vy,life,c,sz,grow){ parts.push({x,y,vx,vy,life,max:life,c,sz,grow:grow||0}); }
function boom(x,y,big){ for(let i=0;i<(big?26:12);i++){ const a = rnd()*6.28, v = (big?40:22)*rnd(); puff(x,y,Math.cos(a)*v,Math.sin(a)*v-10,0.35+rnd()*0.3,i%3?'#ffb040':'#fff2b0',2); }
  for(let i=0;i<(big?22:10);i++) puff(x+rnd()*10-5, y-rnd()*5, rnd()*8-4, -6-rnd()*10, 1.4+rnd(), ['#2a2622','#3d3833','#55504a'][i%3], 2+rnd()*2, 3); }
function tickParts(g, dt){ parts = parts.filter(p=>(p.life-=dt)>0);
  for(const p of parts){ p.x += p.vx*dt; p.y += p.vy*dt; p.vy += (p.grow? -2 : 30)*dt*(p.grow?0:1); const a = p.life/p.max, s = p.sz + (1-a)*p.grow;
    g.globalAlpha = p.grow ? (a>0.5?0.85:a>0.25?0.6:0.35) : 1; g.fillStyle = p.c; const q = Math.max(1, Math.round(s)); g.fillRect(Math.round(p.x-q/2), Math.round(p.y-q/2), q, q); } g.globalAlpha = 1; }
function tracer(g,x1,y1,x2,y2,k,c){ const L = Math.hypot(x2-x1,y2-y1) || 1, d = 4/L, x = lerp(x1,x2,k), y = lerp(y1,y2,k), xb = lerp(x1,x2,k-d), yb = lerp(y1,y2,k-d); if(k<=0||k>=1) return; g.fillStyle = c||'#ffd75a'; g.fillRect(x|0, y|0, 1, 1);
  g.globalAlpha = 0.5; g.fillRect(xb|0, yb|0, 1, 1); g.fillRect(((x+xb)/2)|0, ((y+yb)/2)|0, 1, 1); g.globalAlpha = 1; }

// ---------- the column ----------
const COLUMN = [['tigr',23],['tank',38],['ural',30],['ural',30],['btr',31],['fuel',30],['tank',38],['ural',30],['ural',30],['fuel',30],['ural',30]];
const GAP = 20; // ~5 m: bunched up near a checkpoint (on the march it is 15-25 m)
function drawColumn(g, head, y, t, moving, extra){ let x = head; const list = (extra||[]).concat(COLUMN); const pos = [];
  for(const [k,len] of list){ x -= len; const bob = moving && (Math.floor(t/110 + x)%2) ? -1 : 0;
    if(x < W+40 && x+len > -40){
      if(k==='tank') tank(g, x, y+bob, P.wag, P.wagD); else if(k==='btr') btr(g, x, y+bob, P.wag, P.wagD); else if(k==='tigr') tigr(g, x, y+bob, '#2f3326', '#202219');
      else if(k==='fuel') ural(g, x, y+bob, P.wag, P.wagD, 'fuel'); else if(k==='army') btr(g, x, y+bob, P.army, P.armyD); else if(k==='armyural') ural(g, x, y+bob, P.army, P.armyD);
      else ural(g, x, y+bob, P.wag, P.wagD); }
    pos.push([k, x, len]); x -= GAP; }
  if(moving){ for(const [k,px,len] of pos) if(px > -10 && px < W && rnd() < 0.08) puff(px-1, y-3, -8, -3, 0.8, 'rgba(160,150,130,.6)', 2, 3); }
  return pos; }

// ---------- scenes ----------
const world = document.createElement('canvas'); world.width = W; world.height = H;
function play(cv, outcome, city, dir){ stopAnim(); const out = cv.getContext('2d'), g = world.getContext('2d'); out.imageSmoothingEnabled = false; g.imageSmoothingEnabled = false; parts = [];
  if(cv.width !== CW){ cv.width = CW; cv.height = CH; } out.imageSmoothingEnabled = false;
  const camX = outcome.startsWith('heli') ? 40 : 82, camY = H - CH - 2;
  const CP = 214; // checkpoint x
  const dur = {pass:4200, join:5600, block:4200, shoot:5400, heliDown:5200, heliHit:4800}[outcome] || 4200;
  const t0 = performance.now(); let last = t0, scroll = 0, fired = {};
  const once = (k, fn) => { if(!fired[k]){ fired[k] = 1; fn(); } };
  function frame(now){ const t = now - t0, dt = Math.min(0.05, (now-last)/1000); last = now; const s = t/1000;
    g.setTransform(1,0,0,1,0,0); if(dir<0){ g.setTransform(-1,0,0,1,W,0); }
    const night = sky(g); landmark(g, city, night, t); ground(g, night, scroll);
    let head = 0, moving = true;
    if(outcome==='pass'){ head = lerp(60, 330, s/4.2); booth(g, CP+22, FAR); barrier(g, CP+20, FAR+1, 1);
      man(g, CP+35, FAR+2, P.conscr, P.helm, 'stand', t, -1); man(g, CP+39, FAR+2, P.conscr, P.helm, 'wave', t, -1); }
    else if(outcome==='join'){ const stop = 190;
      head = s<1.6 ? lerp(30, stop, ease(s/1.6)) : s<2.8 ? stop : lerp(stop, 360, (s-2.8)/2.8); moving = !(s>=1.6 && s<2.8);
      booth(g, CP+22, FAR); barrier(g, CP+20, FAR+1, ease((s-2.2)/0.6));
      const wx = s<1.7 ? CP+30 : lerp(CP+30, stop+4, (s-1.7)/0.8);
      man(g, wx, FAR+2, P.conscr, P.helm, s>1.7 && s<2.5 ? 'walk' : 'wave', t, -1); man(g, CP+38, FAR+2, P.conscr, P.helm, 'wave', t, -1); man(g, CP+42, FAR+2, P.conscr, P.helm, 'stand', t, -1);
      // the garrison's own vehicles pull out and join the column
      const gx = s<3.2 ? 0 : (s-3.2)*55; btr(g, CP+52 + gx, FAR, P.army, P.armyD); ural(g, CP+88 + gx, FAR, P.army, P.armyD);
      if(s>1.9 && s<2.5) bubble(g, wx-4, FAR-19, '...'); if(s>2.5 && s<3.4) bubble(g, wx-4, FAR-19, 'ok'); }
    else if(outcome==='block'){ const stop = 170;
      head = s<1.5 ? lerp(20, stop, ease(s/1.5)) : stop; moving = s<1.5;
      booth(g, CP+40, FAR); for(let i=0;i<4;i++) man(g, CP+16+i*7, FAR+2, P.conscr, P.helm, s>1.8 ? 'aim' : 'stand', t, -1);
      jersey(g, CP-2, GY); jersey(g, CP+7, GY); jersey(g, CP+3, FAR+4); kamazFront(g, CP+22, GY-1);
      if(s>1.5){ const wx = lerp(stop+4, CP-12, (s-1.5)/1.2); man(g, wx, GY-1, P.wagSold, '#24281d', s<2.7 ? 'walk' : 'stand', t, 1); }
      if(s>2.8) bubble(g, CP-16, GY-18, '...'); if(s>3.2) bubble(g, CP+12, FAR-19, '!'); }
    else if(outcome==='shoot'){ const stop = 160;
      head = s<1.4 ? lerp(20, stop, ease(s/1.4)) : s<3.0 ? stop : lerp(stop, 380, (s-3.0)/2.4); moving = s<1.4 || s>3.0;
      const ruined = s > 2.5; booth(g, CP+30, FAR, ruined); if(!ruined || s<3.0){ jersey(g, CP+2, GY); }
      const fleeing = s > 2.6;
      for(let i=0;i<3;i++){ const mx = fleeing ? CP+18+i*7 + (s-2.6)*40 : CP+18+i*7; if(mx < W+5) man(g, mx, FAR+2, P.conscr, P.helm, fleeing ? 'run' : (s>1.5 ? 'fire' : 'aim'), t, fleeing ? 1 : -1);
        if(!fleeing && s>1.5 && Math.floor(t/90+i)%3===0){ R(g, CP+15+i*7, FAR-5, 2, 1, '#ffe08a'); } }
      if(s>1.5 && s<2.5) for(let k=0;k<3;k++){ const ph = ((s*3 + k*0.33) % 1); tracer(g, CP+15+k*7, FAR-4, stop-20-k*30, GY-6, ph); }
      if(s>1.8 && s<2.4) for(let k=0;k<2;k++){ const ph = ((s*4 + k*0.5) % 1); tracer(g, stop-55, GY-9, CP+20, FAR-4, ph, '#ff7a4a'); }
      if(s>2.2) once('gun', ()=>{ puff(stop-23+38, GY-8, 30, -4, 0.25, '#fff2b0', 3); });
      if(s>2.3 && s<2.42) tracer(g, stop-23+38, GY-8, CP+34, FAR-5, (s-2.3)/0.12, '#fff');
      if(s>2.45) once('boom', ()=>boom(CP+35, FAR-5, true)); }
    else if(outcome==='heliDown' || outcome==='heliHit'){ head = lerp(80, 300, s/5);
      const hx = lerp(W+40, -60, s/4.6), hy = 100 + Math.sin(s*2)*3;
      if(outcome==='heliDown'){
        const lx = 175, ly = GY+11; man(g, lx, ly, P.wagSold, '#24281d', 'stand', t, 1); R(g, lx-2, ly-8, 6, 1, '#4a4d3e'); R(g, lx+3, ly-9, 1, 1, '#6a6d5e');           // MANPADS gunner
        const hit = 2.7, mt = (s-1.9)/(hit-1.9);
        let px = hx, py = hy, tilt = 0;
        if(s>hit){ const k = (s-hit); px = lerp(W+40, -60, hit/4.6) - k*28; py = hy + k*k*26; tilt = -k*0.6; if(rnd()<0.8) puff(px, py, rnd()*4-2, -4, 1.4, rnd()<0.5?'#2a2622':'#4a4540', 2, 3); if(rnd()<0.5) puff(px, py, 0, 0, 0.3, '#ff9a2a', 2); }
        if(py < FAR-14) heli(g, px, py, 0.55, t, -1, tilt); else once('crash', ()=>{ boom(px, FAR-14, true); });
        if(s>1.9 && s<hit){ const mx = lerp(lx+2, hx, ease(mt)), my = lerp(ly-8, hy, mt) - Math.sin(mt*3.1)*12; puff(mx, my, 0, -1, 1.0, 'rgba(225,225,220,.55)', 1, 2); R(g, mx, my, 1, 1, '#fff'); }
        if(s>hit) once('hitboom', ()=>boom(lerp(W+40,-60,hit/4.6), hy, false)); }
      else { heli(g, hx, hy, 0.55, t, -1, -0.08);
        if(s>1.2 && s<1.8) for(let k=0;k<4;k++){ const ph = (s-1.2)*2.2 - k*0.12; if(ph>0 && ph<1) tracer(g, hx-10, hy+4, 90 - k*6, GY-6, ph, '#ffb060'); }
        if(s>1.75) once('hit', ()=>{ boom(88, GY-6, true); boom(70, GY-5, false); });
        if(s>1.9){ for(let k=0;k<2;k++) puff(70 + rnd()*30, GY-10, rnd()*4-2, -10, 2.2, '#1c1a18', 4, 8); if(rnd()<0.6) puff(80+rnd()*20, GY-8, 0, -6, 0.4, '#ff8a2a', 2); } } }
    const cpos = drawColumn(g, head, GY, t, moving);
    if(night){ g.save(); g.setTransform(1,0,0,1,0,0); g.fillStyle = 'rgba(10,16,40,.5)'; g.fillRect(0, FAR-60, W, H); g.restore(); }
    tickParts(g, dt);
    if(moving) scroll += dt*30;
    // letterbox + vignette
    g.setTransform(1,0,0,1,0,0);
    out.setTransform(1,0,0,1,0,0); out.drawImage(world, dir<0 ? W-camX-CW : camX, camY, CW, CH, 0, 0, CW, CH);
    out.fillStyle = '#000'; out.fillRect(0, 0, CW, 6); out.fillRect(0, CH-7, CW, 7);
    if(t < dur + 600) raf = requestAnimationFrame(frame); }
  raf = requestAnimationFrame(frame); return dur; }
window.playArrival = play;
})();
