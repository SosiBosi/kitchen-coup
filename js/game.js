// ===================== ENGINE =====================
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n).toLocaleString(LANG==='en'?'en-US':'ru-RU');
const SAVE = 'kc-save-v3';
// "TikTok views" meta-score: 1 point ≈ 41k views
const views = p => { const v = p*350000 + (S ? S.hour*900000 : 0); return v>=1e6 ? (v/1e6).toFixed(1).replace('.', LANG==='en'?'.':',') + (LANG==='en'?'M':' млн') : fmt(v); };
let S = null, RNG = Math.random;

function newState(){
  return {hour:0, pos:0, orders:2, fighters:8000, fuel:70, morale:70, love:35, hype:25, rage:10, luka:40, popcorn:0, wigs:0,
    stance:{}, known:{}, done:{}, uses:{}, fired:{}, flags:{passed:0}, blocked:false, queue:[], log:[], end:null, hist:[],
    dir:1, rear:{}, rostovHeld:17000, wait:{}, stop:null, seenOpt:{}, aa:0, waves:0, burnt:{}, sp:{}};
}

// ---------- effects ----------
const RES = ['fighters','fuel','morale','love','hype','rage','luka','popcorn','wigs','aa'];
const CAP = {morale:100, love:100, hype:100, rage:100, luka:100, fuel:100};
function apply(fx){ if(!fx) return;
  for(const k of RES) if(fx[k]){ S[k] = S[k] + fx[k]; if(CAP[k]) S[k] = clamp(S[k], 0, CAP[k]); else S[k] = Math.max(0, S[k]); } }
function fxText(fx){ if(!fx) return '';
  return RES.filter(k=>fx[k]).map(k=>{ const v=fx[k]; const sign=v>0?'+':'−';
    return T(UI[k]) + ' ' + sign + (k==='fighters'?fmt(Math.abs(v)):Math.abs(v)); }).join(' · '); }
// Compact arrows instead of numbers on buttons: ▲ / ▲▲ good (green), ▼ bad (red). Commotion up is bad.
const ICON = {fighters:'👥', fuel:'⛽', morale:'✊', love:'♥', hype:'📢', rage:'☢', luka:'☎', popcorn:'▶', wigs:'🦱'};
function fxArrows(fx){ if(!fx) return '';
  return RES.filter(k=>fx[k]).map(k=>{ const v = fx[k], big = k==='fighters' ? Math.abs(v)>=800 : k==='wigs' ? false : Math.abs(v)>=15;
    const good = k==='rage' ? v<0 : v>0; return `<b class="${good?'up':'dn'}">${ICON[k]}${(v>0?'▲':'▼').repeat(big?2:1)}</b>`; }).join(' '); }
// Plain-language consequences (the client wants them spelled out, not emoji).
const FXW = {
  fighters:[tx(`пополнение`,`поповнення`,`reinforcements`), tx(`потеряем людей`,`втратимо людей`,`we lose men`)],
  fuel:[tx(`топливо`,`пальне`,`fuel`), tx(`уйдёт топливо`,`піде пальне`,`burns fuel`)],
  morale:[tx(`бойцы воспрянут`,`бійці збадьоряться`,`morale up`), tx(`бойцы приуныют`,`бійці занепадуть духом`,`morale down`)],
  love:[tx(`народ поверит в нас`,`народ повірить у нас`,`people believe in us`), tx(`народ отвернётся`,`народ відвернеться`,`people turn away`)],
  hype:[tx(`шум в сети`,`галас у мережі`,`internet buzz`), tx(`о нас забудут`,`про нас забудуть`,`we fade from the news`)],
  rage:[tx(`Кремль разозлится`,`Кремль розлютиться`,`the Kremlin gets angrier`), tx(`Кремль притихнет`,`Кремль притихне`,`the Kremlin cools down`)],
  luka:[tx(`Батька ближе`,`Батька ближче`,`Lukashenko warms up`), tx(`Батька теряет терпение`,`Батька втрачає терпіння`,`Lukashenko loses patience`)],
  popcorn:[tx(`взорвём TikTok`,`підірвемо TikTok`,`goes viral`), tx(`TikTok скучает`,`TikTok нудьгує`,`TikTok is bored`)],
  wigs:[tx(`ещё парик`,`ще перука`,`another wig`), tx(`минус парик`,`мінус перука`,`lose a wig`)],
  aa:[tx(`ракеты ПВО`,`ракети ППО`,`MANPADS`), tx(`минус ракеты ПВО`,`мінус ракети ППО`,`fewer MANPADS`)],
};
const BIGW = tx(`сильно: `,`сильно: `,`a lot: `);
function fxWords(fx){ if(!fx) return '';
  return RES.filter(k=>fx[k]).map(k=>{ const v = fx[k], big = k==='fighters' ? Math.abs(v)>=800 : k==='wigs' ? false : Math.abs(v)>=15;
    const good = k==='rage' ? v<0 : v>0; const w = T(FXW[k][v>0?0:1]);
    return `<b class="${good?'up':'dn'}">${big && !['fighters','fuel','aa'].includes(k) ? T(BIGW) : ''}${w}${['fighters','fuel','aa'].includes(k) ? ' '+(v>0?'+':'−')+fmt(Math.abs(v)) : ''}</b>`; }).join(' · '); }
function log(text, cls){ S.log.unshift({h:S.hour, text, cls:cls||''}); S.log.length = Math.min(S.log.length, 60); }

// ---------- time ----------
function clock(h){ const t = START_HOUR + h; return {day: 23 + Math.floor(t/24), hh: String(t%24).padStart(2,'0') + ':00'}; }
function clockStr(h){ const c = clock(h); return c.day + ' ' + T(UI.june) + ' · ' + c.hh; }

// ---------- stances along the road ----------
function rollStance(i){
  const R = ROUTE[i];
  const v = R.b + S.love*0.35 + S.hype*0.15 + (S.fighters-8000)/200 - S.rage*0.2 - (S.rage>=100?15:0) + (RNG()*20-10);
  if(S.rage>=100 && v>=45) return 'pass';
  return v>=70 ? 'join' : v>=45 ? 'pass' : v>=25 ? 'block' : 'shoot';
}
function ensureStance(i){ if(i<ROUTE.length && !S.stance[i]) S.stance[i] = rollStance(i); }

// ---------- stops: a few options per stop, time for two ----------
const PICKS = 3, DRAW = 5;
function tagsOf(i){ const R = ROUTE[i]; return {any:1, gar:!!R.gar, nogar:!R.gar, city:!!R.city, village:!R.city, fuel:!!R.fuel && !S.burnt[i], nofuel:!R.fuel || !!S.burnt[i], wig:!!R.wig, rostov:R.id==='rostov'}; }
function allOpts(){ return BASE_STOPS.concat(typeof STOPS!=='undefined' ? STOPS : []); }
function optById(id){ return allOpts().find(o=>o.id===id); }
function poolFor(i){ const tg = tagsOf(i);
  return allOpts().filter(o=>tg[o.need||'any'] && (!o.at || o.at===ROUTE[i].id) && (o.minPos==null||i>=o.minPos) && (o.maxPos==null||i<=o.maxPos)
    && !(o.always && S.done[o.id+i]) && !(o.rear && S.rear[i])); }
function buildStop(){
  const prev = S.stop && S.stop.pos===S.pos ? S.stop.opts : [];
  const pool = poolFor(S.pos), always = pool.filter(o=>o.always);
  let rest = pool.filter(o=>!o.always && !prev.includes(o.id)); const pick = [];
  while(pick.length < DRAW-always.length && rest.length){
    const ws = rest.map(o=>(o.w||1)*(o.at?2.5:1)/(1+(S.seenOpt[o.id]||0)*2)); let r = RNG()*ws.reduce((a,b)=>a+b,0);
    let k = ws.findIndex(w=>(r-=w)<0); if(k<0) k = 0; pick.push(rest[k]); rest.splice(k,1); }
  pick.forEach(o=>S.seenOpt[o.id]=(S.seenOpt[o.id]||0)+1);
  const free = pick.filter(o=>o.free), real = pick.filter(o=>!o.free);
  S.stop = {pos:S.pos, opts:always.concat(real, free).map(o=>o.id), used:[], left:PICKS, brief:pickBrief()};
}
// Advisor (callsign «Штиль») briefs at each stop; sometimes Prigozhin thinks to himself instead.
function pickBrief(){ if(typeof ADVISOR==='undefined') return null;
  const th = (ADVISOR.thoughts||[]).filter(t=>{ try{ return t.cond(S); }catch(e){ return false; } });
  if(th.length && RNG()<0.35) return {k:'th', i:ADVISOR.thoughts.indexOf(th[(RNG()*th.length)|0])};
  const arr = S.dir<0 ? ADVISOR.back : (ADVISOR.city||{})[ROUTE[S.pos].id]; if(!arr || !arr.length) return null;
  return {k:S.dir<0?'back':'city', i:(RNG()*arr.length)|0}; }
function briefHTML(){ if(typeof ADVISOR==='undefined' || !S.stop) return ''; const b = S.stop.brief; let out = '';
  if(b){ if(b.k==='th'){ const t = ADVISOR.thoughts[b.i]; if(t) out += `<div class="adv th">${T(UI.thinks)}: <i>${T(t)}</i></div>`; }
    else { const arr = b.k==='back' ? ADVISOR.back : ADVISOR.city[ROUTE[S.pos].id]; if(arr && arr[b.i]) out += `<div class="adv"><b>${T(UI.shtil)}:</b> «${T(arr[b.i])}»</div>`; } }
  const W = ADVISOR.warn||{}, v = S.hour%2, near = S.pos>=7 && S.dir>0;
  const w = [[S.fuel < legFuel() && legHours(), 'fuel'], [S.rage>=80, 'rage'], [S.morale<25, 'morale'], [near && S.fighters<10000, 'fighters'],
    [S.wait[S.pos]>=1, 'dug'], [S.pos>=4 && S.dir>0 && !Object.keys(S.rear).length, 'norear'], [S.love>=70, 'love']].find(x=>x[0]);
  if(w && W[w[1]] && W[w[1]].length) out += `<div class="adv warn"><b>${T(UI.shtil)}:</b> «${T(W[w[1]][v%W[w[1]].length])}»</div>`;
  return out; }
function ensureStop(){ if(!S.stop || S.stop.pos!==S.pos) buildStop(); }
function doOpt(o){
  if(!o) return; ensureStop(); if((!o.free && S.stop.left<1) || S.stop.used.includes(o.id)) return;
  S.stop.used.push(o.id); if(!o.free) S.stop.left--; if(o.always) S.done[o.id+S.pos] = 1;
  apply(o.fx); let res = o.res ? T(o.res) : '';
  if(o.chance){ const p = o.chance.base + (o.chance.stat ? (S[o.chance.stat]||0)/250 : 0), r = RNG() < p ? o.ok : o.fail;
    if(r){ apply(r.fx); if(r.sky) S.flags.skyQuiet = Math.max(S.flags.skyQuiet||0, S.hour + r.sky); if(r.res) res = (res ? res+'\n\n' : '') + T(r.res); } }
  if(o.rear){ S.rear[S.pos] = 1; }
  if(o.intel){ for(let k=1;k<=2;k++){ const i = S.pos + k*S.dir; if(i>=0 && i<ROUTE.length){ S.known[i]=1; ensureStance(i); } } S.flags.intelHour = S.hour; }
  log(T(o.t)); if(checkLose()) return;
  if(res) report(hasPic(o.pic) ? o.pic : ['prig@road','prig@think','prig@phone','prig'][S.stop.used.length%4], o.t, res, 0, PIC_SCENE[o.pic] || 'road');
  save(); nextEvent();
}
// Spend support / hype / morale on unique moves (once per stop unless noted).
function specials(){ const out = [], R = ROUTE[S.pos], used = k => S.sp[k+S.pos];
  if(S.pos>=1){ const n = R.city ? 600 : 350;
    out.push({t:UI.volT, h:UI.volH, fx:{love:-20, fighters:n}, ok: S.love>=30 && !used('vol'), why: used('vol') ? T(UI.once) : T(UI.needLove).replace('{n}',30),
      fn:()=>{ snap(); S.sp['vol'+S.pos]=1; apply({love:-20, fighters:n}); log(T(UI.volT)+' +'+n,'good'); report('army', UI.volT, T(UI.volRes).replace('{n}', fmt(n)).replace('{c}', T(R.nm)), 0, 'avenue'); save(); nextEvent(); }}); }
  if(S.pos>=2){ const cd = S.flags.allyPos!=null && Math.abs(S.pos - S.flags.allyPos) < 3 && S.flags.allyHour > S.hour-4;
    out.push({t:UI.allyT, h:UI.allyH, fx:{hype:-30, rage:-25}, ok: S.hype>=30 && !cd, why: cd ? T(UI.allyCd) : T(UI.needHype).replace('{n}',30),
      fn:()=>{ snap(); S.flags.allyPos = S.pos; S.flags.allyHour = S.hour; apply({hype:-30, rage:-25}); const city = T(ALLY_CITIES[(S.hour+S.pos)%ALLY_CITIES.length]);
        let txt = T(UI.allyRes).replace('{c}', city); if(RNG()<0.2){ apply({love:-10, rage:15}); txt += '\n\n' + T(UI.allyFail); }
        log(T(UI.allyT)+': '+city); report('prig@phone', UI.allyT, txt, 0, 'hq'); save(); nextEvent(); }}); }
  if(S.pos>=5 && S.dir>0 && !S.flags.friend){
    out.push({t:UI.friendT, h:UI.friendH, fx:{}, ok:true, fn:()=>{ snap(); S.flags.friend = 1; S.queue.unshift('x_friend'); save(); nextEvent(); }}); }
  return out; }
const legTo = () => S.pos + S.dir;
const legHours = () => { const to = legTo(); if(to<0||to>=ROUTE.length) return 0; return S.dir>0 ? ROUTE[to].dt : ROUTE[S.pos].dt; };
const legFuel = () => 8*legHours();
function fuelLeftHere(){ ensureStop(); return S.stop.left>0 && S.stop.opts.some(id=>(id==='refuel'||id==='siphon') && !S.stop.used.includes(id)); }
function march(){
  const to = legTo(); let h = legHours(); if(!h || S.fuel < legFuel()) { S.forced = 0; return; } snap();
  S.fuel -= legFuel(); S.morale = clamp(S.morale+2,0,100);
  if(S.forced){ S.forced = 0; h = Math.max(1, h-1); S.morale = clamp(S.morale-15,0,100); log(T(UI.forced)); }
  for(let k=0;k<h;k++) if(hourTick()) return;
  S.pos = to; S.stop = null; ensureStance(S.pos); const st = S.stance[S.pos], nm = T(ROUTE[S.pos].nm);
  log((S.dir>0?'▶ ':'◀ ') + nm, 'good');
  if(S.dir < 0) return arriveBack(st, nm);
  if(ROUTE[S.pos].fuel && !S.burnt[S.pos] && RNG()<0.22){ S.burnt[S.pos] = 1; report('army', UI.burntT, T(UI.burnt).replace('{n}', nm), 1); }
  if(st==='join'){ const j = ROUTE[S.pos].gar ? 600 : 250; S.fighters += j; S.flags.passed++; S.flags.lastJoin = j; log(T(UI.joined)+' +'+j,'good'); }
  else if(st==='pass'){ S.flags.passed++; log(T(UI.passed)); }
  else if(st==='block'){ log(T(UI.stance_block),'bad'); S.queue.unshift('x_block'); }
  else if(st==='shoot'){ const l = 60 + Math.round(RNG()*120); S.fighters = Math.max(0,S.fighters-l); S.morale = clamp(S.morale-6,0,100); S.love = clamp(S.love-5,0,100); log(T(UI.shotAt)+' −'+l,'bad');
    S.flags.shots = (S.flags.shots||0)+1; report('army', UI.repShotT, T(UI.repShot).replace('{n}', nm).replace('{lost}', fmt(l)), 1); }
  if(checkLose()) return;
  if(S.pos>=ROUTE.length-1){ S.queue = ['x_mkad']; }
  else queueEvents();
  if(window.__autoplay) return;
  const line = {join:[UI.joined,'good'], pass:[UI.passed,''], block:[UI.blocked,'bad'], shoot:[UI.shotAt,'bad']}[st];
  arrive(nm, T(line[0]) + (st==='join' ? ' +'+fmt(S.flags.lastJoin||0) : ''), line[1], ()=>{ save(); nextEvent(); }, st);
}
// Retreating: stops without a rear guard can be ambushed. Rostov is the end of the road.
function arriveBack(st, nm){
  let line = '', cls = '';
  if(S.rear[S.pos]){ line = T(UI.safeBack).replace('{n}', nm); cls = 'good'; }
  else { const p = (st==='block'||st==='shoot' ? 0.5 : 0.25) + S.rage/400;
    if(RNG() < p){ const l = 250 + Math.round(RNG()*350); S.fighters = Math.max(0, S.fighters-l); S.morale = clamp(S.morale-8,0,100); S.flags.shots = (S.flags.shots||0)+1;
      line = T(UI.ambush).replace('{n}', nm).replace('{lost}', fmt(l)); cls = 'bad'; report('army', UI.ambushT, line, 1); }
    else line = T(UI.passed); }
  if(S.fighters < 2500) return finish('ambush');
  if(S.pos <= 1) return startRostov('column');
  queueEvents(); if(window.__autoplay) return;
  arrive(nm, line, cls, ()=>{ save(); nextEvent(); }, cls==='bad' ? 'shoot' : 'pass', -1);
}
// At the ring road the only way on is the finale choice.
function atMkad(){ if(S.pos>=ROUTE.length-1 && S.dir>0){ if(S.flags.mkad) S.flags.mkadTried = 1; S.fired.x_mkad = 0; if(!S.queue.includes('x_mkad')) S.queue.unshift('x_mkad'); } }
function digIn(){ snap(); S.wait[S.pos] = (S.wait[S.pos]||0)+1; const gar = ROUTE[S.pos].gar;
  S.rage = clamp(S.rage + (gar ? 0 : 5), 0, 100); S.morale = clamp(S.morale+8,0,100);
  const vol = S.love>=50 ? 150 + Math.round(RNG()*250) : 0; S.fighters += vol; log('⛺ ' + T(ROUTE[S.pos].nm));
  if(hourTick()) return; if(S.wait[S.pos] >= 3) return S.fighters >= 1500 ? startStand('siege') : finish('siege');
  report('prig@map', UI.digInT, [T(UI.digRest), vol ? T(UI.digVol).replace('{n}', fmt(vol)) : '', gar ? T(UI.digGar) : T(UI.digNoGar), T(UI.digLeft).replace('{n}', 3-S.wait[S.pos])].filter(Boolean).join(' '), 0, 'hq');
  buildStop(); queueEvents(); save(); nextEvent(); }
function turnBack(){ snap(); S.dir = -1; S.stop = null; ensureStop(); log(T(UI.retreat),'bad'); save(); render(); }
function arrive(name, line, cls, next, outcome, dir){
  show('arrive'); $('arr-time').textContent = clockStr(S.hour); $('arr-name').textContent = name.toUpperCase();
  $('arr-line').textContent = line; $('arr-line').className = cls; if(cls==='bad') flashScreen();
  $('arr-name').style.animation='none'; void $('arr-name').offsetWidth; $('arr-name').style.animation='';
  let done = false; const go = () => { if(done) return; done = true; $('s-arrive').onclick = null; if(window.stopAnim) stopAnim(); next(); };
  $('s-arrive').onclick = go; const dur = window.playArrival ? playArrival($('arr-cv'), outcome||'pass', ROUTE[S.pos].id, dir||1) : 2600; setTimeout(go, dur);
}

// ---------- undo: one step back, even after death ----------
let UNDO = []; try { UNDO = JSON.parse(localStorage.getItem('kc-undo')||'[]'); } catch(e){ UNDO = []; }
function snap(){ if(window.__autoplay) return; UNDO.push(JSON.stringify(S)); if(UNDO.length>20) UNDO.shift(); try{ localStorage.setItem('kc-undo', JSON.stringify(UNDO)); }catch(e){} }
function undo(){ if(!UNDO.length) return; S = JSON.parse(UNDO.pop()); localStorage.setItem('kc-undo', JSON.stringify(UNDO)); S.reports = []; log('↶ ' + T(UI.undone)); save(); nextEvent(); }
// ---------- one hour passes ----------
function hourTick(){
  if(S.end) return true;
  S.hist.push({h:S.hour, fighters:S.fighters, fuel:S.fuel, morale:S.morale, love:S.love, hype:S.hype, rage:S.rage, luka:S.luka});
  S.hour++;
  S.rage = clamp(S.rage + 2 + Math.max(S.pos,0)*0.4, 0, 100);
  S.hype = clamp(S.hype - 2, 0, 100);
  S.morale = clamp(S.morale - 2, 0, 100);
  for(const e of EVENTS) if(e.at===S.hour && !S.fired[e.id] && !S.queue.includes(e.id)) S.queue.push(e.id);
  // helicopters come in waves as fury crosses 60/80/95; at total war, every 3 hours
  const TH = [60, 80, 95], quiet = (S.flags.skyQuiet||0) > S.hour;
  if(!quiet && ((S.waves < 3 && S.rage >= TH[S.waves]) || (S.rage >= 100 && S.hour - (S.flags.lastWave||0) >= 3)) && !S.queue.includes('x_heli')){
    S.waves++; S.flags.lastWave = S.hour; S.queue.unshift('x_heli'); S.fired.x_heli = 0; }
  if(S.rage >= 100 && !S.flags.warSeen){ S.flags.warSeen = 1; report('mrp', UI.warT, T(UI.war), 1); }
  if(S.dir>0 && S.pos>=7 && S.pos<=9 && S.fighters < 6000 && !S.flags.evac && !S.ch2){ S.flags.evac = 1; S.queue.unshift('x_evac'); }
  if(S.fighters < 4500 && S.rage >= 70 && !S.flags.surround && S.pos>=2 && !S.ch2){ S.flags.surround = 1; S.queue.unshift('x_surround'); }
  if(checkLose()) return true;
  if(S.hour >= LAST_HOUR && !S.ch2){ if(S.fighters >= 3000) startStand('akhmat'); else finish('akhmat'); return true; }
  return false;
}
function checkLose(){
  if(S.end) return true;
  if(S.ch2){ if(S.fighters < 800){ finish(stFall()); return true; } if(S.morale <= 0){ finish('turned'); return true; } return false; }
  if(S.fighters < 2500){
    if(S.dir>0 && S.pos>=3 && !S.ch2 && !S.flags.collapse){ S.flags.collapse = 1; S.fighters = Math.max(S.fighters, 1200); S.queue.unshift('x_collapse'); return false; }
    finish(S.ch2 ? 'rostovfall' : S.dir<0 ? 'ambush' : S.wait[S.pos] ? 'siege' : 'burned'); return true; }
  if(S.morale <= 0){ finish('turned'); return true; }
  return false;
}
// Stuck: can't make the next leg, no fuel option left here, and no time left to dig in safely.
function checkStuck(){ if(S.end || S.pos>=ROUTE.length-1) return false;
  if(S.fuel < legFuel() && !fuelLeftHere() && (S.wait[S.pos]||0) >= 2){ finish('stuck'); return true; } return false; }

// ---------- events ----------
function queueEvents(){
  for(const e of EVENTS) if(e.at!=null && e.at<=S.hour && e.at>=S.hour-2 && !S.fired[e.id] && !S.queue.includes(e.id)) S.queue.push(e.id);
  for(const e of EVENTS) if(e.cond && !e.w && !S.fired[e.id] && !S.queue.includes(e.id) && e.cond(S)){ S.queue.push(e.id); break; }
  // one weighted random meme/side event, most hours
  const picks = S.hour<1 ? 0 : 1 + (RNG()<0.45 ? 1 : 0);
  for(let n=0;n<picks;n++){
    const pool = EVENTS.filter(e=>e.w && !S.fired[e.id] && !S.queue.includes(e.id) && (!e.cond || e.cond(S)));
    let r = RNG()*pool.reduce((a,e)=>a+e.w,0); const pick = pool.find(e=>(r-=e.w)<0); if(pick) S.queue.push(pick.id);
  }
}
// ---------- full-screen scene presentation ----------
const PIC_SCENE = {hq:'hq', yevkurov:'hq', rostov:'tankflowers', fsb:'police', army:'tanks', 'prig@map':'hq', 'prig@tv':'hq', 'prig@phone':'hq', 'prig@road':'road', 'prig@night':'road'};
const hasPic = k => { if(!k) return false; const b = (PIC_ALIAS[k]||k).split('@')[0]; return b==='mrp' || (typeof PORTRAITS!=='undefined' && !!PORTRAITS[b]); };
const ROSTOV_SC = ['avenue','avenue2','hug','youth','tankflowers','police','tanks','hq'];
const hashStr = s => [...s].reduce((a,c)=>(a*31+c.charCodeAt(0))|0, 7);
function sceneFor(e){ if(e.scene) return e.scene; if(PIC_SCENE[e.pic]) return PIC_SCENE[e.pic];
  if(S && S.pos>=1 && S.pos<=2) return ROSTOV_SC[Math.abs(hashStr(e.id||'x'))%ROSTOV_SC.length]; return 'road'; }
let curScene = {cv:null, key:'road', tint:null}, typing = null;
function typeText(el, text, done){
  if(typing) clearInterval(typing.id); el.textContent = ''; let i = 0;
  typing = {done(){ clearInterval(typing.id); el.textContent = text; typing = null; done && done(); }};
  typing.id = setInterval(()=>{ i += 1 + (text[i]===' '?1:0); el.textContent = text.slice(0,i); if(i>=text.length) typing.done(); }, 24);
}
function revealButtons(box){ [...box.children].forEach((b,i)=>setTimeout(()=>b.classList.add('in'), 120 + i*160)); }
// opts: {screen:'event'|'end', pic, scene, tint, time, title, text, extra, buttons:[{html, fn}], alarm}
function present(o){
  const pre = o.screen==='end' ? 'end' : 'ev', sec = $('s-'+(o.screen||'event'));
  show(o.screen||'event'); sec.classList.toggle('alarm', !!o.alarm);
  curScene = {cv:$(pre+'-bg'), key:o.scene||'road', tint:o.tint||null}; drawScene(curScene.cv, curScene.key, performance.now(), curScene.tint);
  const hasP = o.pic && drawBigPortrait($(pre+'-pic'), o.pic);
  $(pre+'-pic').classList.toggle('off', !hasP); sec.classList.toggle('noportrait', !hasP);
  $(pre+'-pic').style.animation = 'none'; void $(pre+'-pic').offsetWidth; $(pre+'-pic').style.animation = '';
  if(o.alarm){ sec.classList.remove('shake'); void sec.offsetWidth; sec.classList.add('shake'); }
  const tEl = $(pre==='end'?'end-tier':'ev-time'), hEl = $(pre==='end'?'end-title':'ev-title'), pEl = $(pre==='end'?'end-text':'ev-text');
  const box = $(pre==='end'?'end-btns':'ev-ch');
  tEl.textContent = o.time||''; hEl.textContent = o.title||''; box.innerHTML = '';
  if(o.extra) o.extra(false);
  o.buttons.forEach(bt=>{ const b = document.createElement('button'); b.innerHTML = bt.html; b.onclick = ev => { ev.stopPropagation(); if(typing) return typing.done(); bt.fn(); }; box.appendChild(b); });
  typeText(pEl, o.text||'', () => { if(o.extra) o.extra(true); revealButtons(box); });
}
['s-event','s-end'].forEach(id=>document.getElementById(id).addEventListener('click', ()=>{ if(typing) typing.done(); }));

// Reports: plain-language cards about what just happened to the column (shown before regular events).
function report(pic, title, text, flash, scene){ if(window.__autoplay) return; (S.reports = S.reports||[]).push({pic, title, text, flash:!!flash, scene}); }
function flashScreen(){ const st = $('stage'); st.classList.remove('flash'); void st.offsetWidth; st.classList.add('flash'); }
function showReport(r){
  if(r.flash) flashScreen();
  present({pic: hasPic(r.pic) ? r.pic : null, scene: r.scene || (r.pic==='heli'||r.pic==='army' ? (S.pos<=2?'tanks':'road') : sceneFor({pic:r.pic,id:T(r.title)})),
    tint: r.flash ? '#e07050' : null, alarm: r.flash, time: clockStr(S.hour) + ' · ' + T(ROUTE[S.pos].nm).toUpperCase(),
    title: T(r.title), text: r.text, buttons:[{html:T(UI.ok), fn:()=>{ S.reports.shift(); save(); nextEvent(); }}]});
}
function nextEvent(){ if(S.end || window.__autoplay) return;
  if(S.reports && S.reports.length) return showReport(S.reports[0]);
  if(!S.queue.length){ show('game'); render(); return; } showEvent(EVENTS.find(e=>e.id===S.queue[0])); }
const PRIG_POSES = ['prig','prig@map','prig@think','prig@phone','prig@road','prig@angry','prig@tv','prig24b@think'];
function undoBtn(list){ return UNDO.length ? list.concat([{html:`<span class="undo-s">↶ ${T(UI.undo)}</span>`, fn:undo}]) : list; }
function showEvent(e){
  if(e.pic==='prig' || e.pic==='tv') e = Object.assign({}, e, {pic: e.pic==='tv' ? 'prig@tv' : PRIG_POSES[Math.abs(hashStr(e.id))%PRIG_POSES.length]});
  const isPerson = hasPic(e.pic);
  present({pic: isPerson ? e.pic : null, scene: sceneFor(e), time: clockStr(S.hour) + ' · ' + T(ROUTE[S.pos].nm).toUpperCase(),
    title: T(e.title), text: T(e.text),
    buttons: undoBtn(e.ch.filter(c=>!c.need || c.need(S)).map((c,i)=>({html:`${i+1}. ${T(c.t)}${c.h?`<span class="hint">${T(c.h)}</span>`:''}<span class="fx">${fxWords(c.fx)}</span>`, fn:()=>choose(e,c)})))});
}
function choose(e,c){
  if(e.id.startsWith('x_')) snap();
  S.queue.shift(); S.fired[e.id] = 1; apply(c.fx); if(c.flag) S.flags[c.flag] = 1;
  log(T(e.title) + ': ' + T(c.t));
  if(c.res){ log(T(c.res)); report(e.pic, e.title, T(c.res)); }
  if(c.end){ finish(c.end); return; }
  if(c.run){ const r = c.run(); if(S.end) return; if(r){ log(r); report(e.pic, e.title, r); } }
  if(checkLose()) return;
  if(c.go==='deal'){ S.queue = []; openDeal(); return; }
  if(c.anim && window.playArrival && !window.__autoplay){ save(); arrive(T(e.title), '', c.anim==='heliDown' ? 'good' : 'bad', ()=>{ save(); nextEvent(); }, c.anim); return; }
  save(); nextEvent();
}

// ---------- negotiations ----------
let picked = new Set();
const DEAL_MIN = 45; // below this the Kremlin doesn't take the call seriously
function leverage(){
  return Math.round(S.pos*8 + S.hype*0.3 + S.love*0.2 + S.fighters/400 - S.rage*0.4 + (S.flags.lukaCall?15:0) + (S.flags.mkad?5:0) + (S.dir<0 && !S.ch2?-15:0) + (S.ch2 ? S.ch2.turn*7 + S.ch2.def*0.3 : 0) + (S.flags.fpLev||0));
}
function openDeal(){
  show('deal'); picked = new Set(['amnesty','safe','belarus']); renderDeal();
}
function renderDeal(){
  const L = leverage(), cost = [...picked].reduce((a,id)=>a+DEMANDS.find(d=>d.id===id).c, 0);
  $('deal-title').textContent = T(UI.dealT) + ' · ' + clockStr(S.hour);
  $('deal-lev').innerHTML = `${T(UI.lever)}: <b>${L}</b> · ${T(UI.ask)}: <b>${cost}</b>
    <div class="meter"><i style="width:${clamp(cost,0,120)/1.2}%"></i><i class="need" style="width:${clamp(L,0,120)/1.2}%"></i></div>`;
  $('deal-list').innerHTML = '';
  for(const d of DEMANDS){
    const locked = d.need && !d.need(S), el = document.createElement('div');
    el.className = 'dem' + (picked.has(d.id)?' on':'') + (locked?' locked':'');
    el.innerHTML = `${picked.has(d.id)?'☑':'☐'} ${T(d.t)} ${locked?'<small>('+T(d.lock)+')</small>':''}<span class="c">${d.c}</span>`;
    el.onclick = () => { if(locked) return; if(picked.has(d.id)) picked.delete(d.id); else { picked.add(d.id); if(d.alt) picked.delete(d.alt); } renderDeal(); };
    $('deal-list').appendChild(el);
  }
  $('deal-sum').textContent = L < DEAL_MIN ? T(UI.dealLow).replace('{n}', DEAL_MIN) : cost > L ? T(UI.dealOver).replace('{n}', cost - L) : '';
  $('deal-btns').innerHTML = '';
  const b1 = document.createElement('button'); b1.textContent = T(UI.send); b1.onclick = sendDeal;
  const b2 = document.createElement('button'); b2.textContent = T(UI.back); b2.onclick = () => { if(S.pos>=ROUTE.length-1 && S.dir>0) finish('dayoff'); else { show('game'); render(); } };
  $('deal-btns').append(b1,b2);
}
function sendDeal(){
  snap();
  const L = leverage(), cost = [...picked].reduce((a,id)=>a+DEMANDS.find(d=>d.id===id).c, 0);
  if(cost > L || L < DEAL_MIN){ S.rage = clamp(S.rage+20,0,100); S.luka = clamp(S.luka-25,0,100); log(T(UI.rejected),'bad');
    report('mrp', UI.dealT, T(UI.rejected), 1); if(hourTick()) return; atMkad(); save(); nextEvent(); return; }
  S.flags.dealDone = 1;
  if(picked.has('africa')) return finish('africa');
  if(picked.has('shoigu') && picked.has('gera')) return finish('justice');
  finish('belarus');
}

// ---------- endings ----------
function fillWhy(w){ if(!w) return ''; const m = {f:fmt(S.fighters), m:S.morale, l:S.love, s:S.flags.strikes||0, o:S.flags.shots||0, n:T(ROUTE[S.pos].nm), h:S.hour,
  r:Object.keys(S.rear).length, g:fmt(S.rostovHeld||0), w:S.wait[S.pos]||Math.max(0,...Object.values(S.wait),0)};
  return T(w).replace(/\{(\w)\}/g, (x,k)=> m[k]!=null ? m[k] : x); }
function finish(id){
  S.end = id; localStorage.removeItem(SAVE); const E = ENDINGS[id];
  const ach = JSON.parse(localStorage.getItem('kc-ends')||'{}'); ach[id]=1; localStorage.setItem('kc-ends', JSON.stringify(ach));
  if(window.__autoplay) return;
  const sc = {win:'avenue', neu:'avenue2', lose:'road', secret:'road'}[E.tier];
  const stats = T(UI.stats).replace('{h}', S.hour).replace('{n}', T(ROUTE[S.pos].nm)).replace('{f}', fmt(S.fighters))
    + ' · ' + T(UI.views) + ': ' + views(S.popcorn);
  present({screen:'end', pic: E.pic==='tv'||E.pic==='army'||E.pic==='heli' ? 'prig' : (E.pic||'prig'), scene: sc, tint: E.tier==='lose' ? '#c06048' : null, alarm: E.tier==='lose',
    time: T(UI[E.tier]), title: T(E.title), text: fillWhy(E.text),
    extra: done => { $('end-epi').textContent = done ? [fillWhy(E.why), E.epi ? T(E.epi) : ''].filter(Boolean).join('\n\n') : ''; $('end-stats').textContent = done ? stats : ''; },
    buttons: (UNDO.length ? [{html:'↶ '+T(UI.undo), fn:undo}] : []).concat([{html:T(UI.again), fn:newGame}, {html:T(UI.toMenu), fn:toTitle}])});
}

// ---------- rendering ----------
function show(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on', s.id==='s-'+id)); }
function rageLevel(){ return S.rage<40 ? T(UI.rage0) : S.rage<70 ? T(UI.rage1) : T(UI.rage2); }
function render(){
  if(window.__autoplay) return;
  const intelNow = S.flags.intelHour === S.hour;
  const perHour = 2 + S.pos*0.4, nextTh = S.waves<3 ? [60,80,95][S.waves] : 100, strikeH = Math.max(1, Math.ceil((nextTh-S.rage)/perHour));
  // [label, value, css, bar 0..100 or null, barColor]
  const items = [
    ['🕐', clockStr(S.hour), '', null],
    [T(UI.fighters), fmt(S.fighters), S.fighters<4000?'bad':'', clamp(S.fighters/120,0,100), '#8fc46a'],
    ['⛽ '+T(UI.fuel), S.fuel + ' · ' + Math.floor(S.fuel/8) + '▶', S.fuel<20?'bad':'', S.fuel, S.fuel<20?'#d0533a':'#d8b84a'],
    [T(UI.morale), S.morale+'%', S.morale<25?'bad':'', S.morale, S.morale<25?'#d0533a':'#8fc46a'],
    [T(UI.love), S.love+'%', S.love>=60?'good':'', S.love, '#e0a040'],
    [T(UI.hype), S.hype, S.hype>=60?'good':'', S.hype, '#6f93c9'],
    ['☢ '+T(UI.rage), Math.round(S.rage)+'/100 · ' + (S.rage>=100 ? T(UI.warShort) : (S.flags.skyQuiet||0) > S.hour ? T(UI.skyShut).replace('{h}', S.flags.skyQuiet - S.hour) : T(UI.heliIn).replace('{h}', strikeH)), S.rage>=70?'bad':'', S.rage, S.rage>=70?'#d0533a':S.rage>=40?'#e0803a':'#9a8f7c'],
    [T(UI.luka), S.luka, S.luka<=0?'bad':'', S.luka, '#9a8f7c'],
    ['▶ '+T(UI.views), views(S.popcorn), '', null],
  ];
  items.splice(3, 0, ['🚀 '+T(UI.aa), S.aa, S.aa?'good':'', null]);
  if(S.wigs) items.push(['🦱 '+T(UI.wigs), S.wigs+'/3', S.wigs>=3?'good':'', null]);
  $('hud').innerHTML = items.map(([l,v,c,b,bc])=>`<div class="hud-i${l.startsWith('☢')?' rage':''}"><div class="hud-l">${l}</div><div class="hud-v ${c}">${v}</div>${b!=null?`<div class="hb"><i style="width:${clamp(b,0,100)}%;background:${bc}"></i></div>`:''}</div>`).join('');
  drawMap($('map-cv'), S);

  if(S.ch2) return renderRostov();
  ensureStop(); if(checkStuck()) return;
  const A = $('actions'), R = ROUTE[S.pos];
  A.innerHTML = `<div class="hdr">${T(UI.stopHdr)}: ${T(R.nm).toUpperCase()} · ${T(R.gar?UI.gar:UI.nogar)}${S.rear[S.pos]?' · '+T(UI.rearHere):''}${S.dir<0?' · '+T(UI.dirBack):''}</div>
    ${briefHTML()}<div class="sub">${S.stop.left>0 ? T(UI.picks).replace('{n}', S.stop.left) : T(UI.picks0)}</div>`;
  for(const id of S.stop.opts){ const o = optById(id); if(!o) continue; const used = S.stop.used.includes(id), b = document.createElement('button');
    b.className = 'opt' + (used?' used':'') + (o.free?' free':''); b.innerHTML = `${used?'✓ ':''}${T(o.t)}${o.free?` <small>${T(UI.freeT)}</small>`:''}<span class="fx">${T(o.d)}</span>${o.h?`<span class="hint">${T(o.h)}</span>`:''}<span class="arr">${[o.chance?`<b class="dn">${T(UI.risk)}</b>`:'', fxWords(o.fx)].filter(Boolean).join(' · ')}</span>`;
    b.disabled = used || (!o.free && S.stop.left<1); b.onclick = () => doOpt(o); A.appendChild(b); }
  const sp = specials(); if(sp.length){ const h2 = document.createElement('div'); h2.className = 'hdr'; h2.textContent = T(UI.spHdr); A.appendChild(h2);
    sp.forEach(x=>{ const b = document.createElement('button'); b.className = 'opt sp'; b.disabled = !x.ok;
      b.innerHTML = `${T(x.t)}<span class="hint">${T(x.h)}</span><span class="arr">${x.ok ? fxWords(x.fx) : `<b class="dn">${x.why}</b>`}</span>`; b.onclick = x.fn; A.appendChild(b); }); }
  const hd = document.createElement('div'); hd.className = 'hdr'; hd.textContent = T(UI.leave); A.appendChild(hd);
  const to = legTo();
  if(S.pos>=ROUTE.length-1 && S.dir>0){ const mb = document.createElement('button'); mb.className = 'big'; mb.textContent = T(UI.toMkad); mb.onclick = () => { atMkad(); nextEvent(); }; A.appendChild(mb); }
  if(to>=0 && to<ROUTE.length && !(S.dir<0 && S.pos<=1)){ const mb = document.createElement('button'); mb.className = 'big'; const ok = S.fuel >= legFuel();
    mb.innerHTML = (S.dir>0?T(UI.goFwd):T(UI.goBack)).replace('{n}', T(ROUTE[to].nm)) + `<span class="fx">${ok ? T(UI.legFx).replace('{h}', legHours()).replace('{f}', legFuel()) : T(UI.noFuelLeg)}</span>`;
    mb.disabled = !ok; mb.onclick = march; A.appendChild(mb);
    if(legHours()>=2 && ok){ const fb = document.createElement('button'); const can = S.morale>=30;
      fb.innerHTML = `${T(UI.forced)}<span class="hint">${T(UI.forcedH)}</span><span class="arr">${can ? fxWords({morale:-15}) : `<b class="dn">${T(UI.needMorale).replace('{n}',30)}</b>`}</span>`;
      fb.disabled = !can; fb.onclick = () => { S.forced = 1; march(); }; A.appendChild(fb); } }
  if(S.pos>=1){ const w = (S.wait[S.pos]||0)+1, b = document.createElement('button'); b.innerHTML = `${T(UI.digIn)}<span class="fx">${T(UI.digInFx).replace('{w}', w)}</span>`; b.onclick = digIn; A.appendChild(b); }
  if(S.dir>0 && S.pos>=2){ const b = document.createElement('button'); b.innerHTML = `${T(UI.retreat)}<span class="fx">${T(UI.retreatFx).replace('{r}', Object.keys(S.rear).length)}</span>`; b.onclick = turnBack; A.appendChild(b); }
  if(S.pos>=1){ const b = document.createElement('button'); b.disabled = S.luka<=0 || S.rage>=100; b.innerHTML = `${T(UI.dealB)}<span class="fx">${S.luka<=0?T(UI.closed):S.rage>=100?T(UI.warShort):T(UI.lever)+': '+leverage()}</span>`; b.onclick = openDeal; A.appendChild(b); }
  if(UNDO.length){ const ub = document.createElement('button'); ub.innerHTML = `↶ ${T(UI.undo)}<span class="fx">${T(UI.undoFx)}</span>`; ub.onclick = undo; A.appendChild(ub); }
  const hb = document.createElement('button'); hb.textContent = '? ' + T(UI.helpT); hb.className = 'help-b'; hb.onclick = () => showHelp(true); A.appendChild(hb);

  const nx = S.pos+S.dir >= 0 && S.pos+S.dir < ROUTE.length ? S.pos+S.dir : null;
  const stTxt = i => (S.known[i] && S.stance[i]) ? T(UI['stance_'+S.stance[i]]) : T(UI.unknown);
  $('node-info').innerHTML = `<b>${T(UI.here)}:</b> ${T(ROUTE[S.pos].nm)}<br>` +
    (nx!=null ? `<b>${T(UI.next)}:</b> ${T(ROUTE[nx].nm)}: ${stTxt(nx)}` : '');
  $('log').innerHTML = S.log.map(l=>`<div class="${l.cls}">[${clock(l.h).hh}] ${l.text}</div>`).join('');
  const tk = TICKER[LANG].filter(([a,b])=>S.hour>=a && S.hour<=b).map(x=>x[2]).slice(-6).join('   ✦   ');
  if($('ticker-in').textContent !== tk) $('ticker-in').textContent = tk;
  renderDebug();
}

// ---------- save / flow ----------
function save(){ if(!window.__autoplay) localStorage.setItem(SAVE, JSON.stringify(S)); }
function newGame(){ UNDO = []; localStorage.removeItem('kc-undo'); S = newState(); ensureStance(1); ensureStop();
  if(!localStorage.getItem('kc-help')){ localStorage.setItem('kc-help','1'); S.reports = [{pic:'prig', title:UI.helpT, text:T(UI.help)}]; }
  queueEvents(); save(); nextEvent(); }
function showHelp(inGame){ present({pic:'prig', scene:'road', time:'', title:T(UI.helpT), text:T(UI.help),
  buttons:[{html:T(UI.ok), fn:()=> inGame ? (show('game'),render()) : toTitle()}]}); }
function contGame(){ S = JSON.parse(localStorage.getItem(SAVE)); if(!S) return newGame(); nextEvent(); }
function toTitle(){ show('title'); renderTitle(); }
function renderTitle(){
  $('t-name').textContent = T(UI.title); $('t-sub').textContent = T(UI.subtitle);
  const m = $('t-menu'); m.innerHTML = '';
  const b1 = document.createElement('button'); b1.textContent = T(UI.newGame); b1.onclick = newGame; m.appendChild(b1);
  if(localStorage.getItem(SAVE)){ const b2 = document.createElement('button'); b2.textContent = T(UI.cont); b2.onclick = contGame; m.appendChild(b2); }
  const b3 = document.createElement('button'); b3.textContent = T(UI.helpT); b3.onclick = () => showHelp(false); m.appendChild(b3);
  const L = $('t-langs'); L.innerHTML = '';
  [['ru','Русский'],['uk','Українська'],['en','English']].forEach(([k,n])=>{ const b = document.createElement('button'); b.textContent = n;
    b.className = LANG===k?'on':''; b.onclick = () => { setLang(k); renderTitle(); }; L.appendChild(b); });
  document.title = T(UI.title);
}

// ---------- DEBUG PANEL (press ` or F2) ----------
function renderDebug(){
  const D = $('debug'); if(!D.classList.contains('on') || !S) return;
  const ends = JSON.parse(localStorage.getItem('kc-ends')||'{}');
  D.innerHTML = `<b>DEBUG</b> (\` / F2)<br>
    <button onclick="S.rage=95;render()">rage 95</button><button onclick="S.wigs=3;render()">wigs 3</button>
    <button onclick="S.pos=Math.min(9,S.pos+1);ensureStance(S.pos);S.stop=null;render()">pos+1</button><button onclick="S.hour=LAST_HOUR-1;render()">hour 26</button>
    <button onclick="S.fighters+=5000;render()">+5000</button><button onclick="openDeal()">deal</button>
    <button onclick="autoplay(200)">autoplay ×200</button>
    <div id="dbg-auto"></div>
    <pre>${JSON.stringify({hour:S.hour,pos:S.pos,lev:leverage(),stance:S.stance,flags:S.flags,queue:S.queue},null,1)}</pre>
    <div>endings seen: ${Object.keys(ends).join(', ')||'-'}</div>`;
}
// Random-play balance check: plays N games with a simple bot, shows ending distribution.
function autoplay(n){
  window.__autoplay = 1; const keep = S, res = {};
  for(let g=0; g<n; g++){
    S = newState(); ensureStance(1); ensureStop(); queueEvents(); let guard = 0;
    while(!S.end && guard++ < 600){
      if(S.queue.length){ const e = EVENTS.find(x=>x.id===S.queue[0]); const chs = e.ch.filter(c=>!c.need||c.need(S)); const c = chs[(RNG()*chs.length)|0];
        S.queue.shift(); S.fired[e.id]=1; apply(c.fx); if(c.flag) S.flags[c.flag]=1;
        if(c.end){ finish(c.end); break; } if(c.run){ c.run(); if(S.end) break; }
        if(checkLose()) break; if(c.go==='deal'){ S.queue=[]; botDeal(); } continue; }
      if(S.ch2){ const C = S.ch2, av = C.opts.filter(id=>!C.used.includes(id) && !rOpt(id).free && (!rOpt(id).need || rOpt(id).need(S)));
        if(C.left>0 && av.length){ doROpt(rOpt(av[(RNG()*av.length)|0])); continue; }
        if(C.airport && RNG()<0.1){ finish('escape'); break; } if(S.luka>0 && S.rage<100 && RNG()<0.15){ botDeal(); continue; } rHold(); continue; }
      ensureStop(); if(checkStuck()) break;
      { const sp = specials().filter(x=>x.ok && x.t!==UI.friendT); if(sp.length && RNG()<0.3){ sp[(RNG()*sp.length)|0].fn(); continue; } }
      if(S.stop.left>0 && S.stop.opts.some(id=>!S.stop.used.includes(id) && !optById(id).free)){ const fuelO = S.stop.opts.find(id=>(id==='refuel'||id==='siphon') && !S.stop.used.includes(id));
        const free = S.stop.opts.filter(id=>!S.stop.used.includes(id) && !optById(id).free); const id = (fuelO && S.fuel<60) ? fuelO : free[(RNG()*free.length)|0];
        doOpt(optById(id)); continue; }
      if(S.pos>=1 && S.luka>0 && RNG()<0.06 + S.pos*0.02){ botDeal(); continue; }
      if(S.dir>0 && S.pos>=3 && S.fighters<5000 && RNG()<0.3){ turnBack(); continue; }
      if(S.fuel >= legFuel() && legHours() && RNG()<0.85){ march(); continue; }
      if(S.pos>=1) digIn(); else march();
    }
    res[S.end||'none'] = (res[S.end||'none']||0)+1;
  }
  window.__autoplay = 0; S = keep;
  const out = Object.entries(res).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k}: ${Math.round(v/n*100)}%`).join('<br>');
  console.log('autoplay', res); $('dbg-auto') ? $('dbg-auto').innerHTML = out : 0; return res;
}
function botDeal(){ const L = leverage(), out = S.wigs>=3 ? 'africa' : 'belarus';
  picked = new Set(L>=130 ? ['shoigu','gera','amnesty','safe','wagner'] : L>=100 ? ['shoigu','gera', out] : ['amnesty','safe', out]);
  const cost = [...picked].reduce((a,id)=>a+DEMANDS.find(d=>d.id===id).c,0);
  if(cost > L || L < DEAL_MIN){ S.rage=clamp(S.rage+20,0,100); S.luka=clamp(S.luka-25,0,100); if(!hourTick()) atMkad(); return; }
  S.flags.dealDone=1; finish(picked.has('africa')?'africa':picked.has('shoigu')?'justice':'belarus'); }

document.addEventListener('keydown', e => {
  if((e.key==='`' || e.key==='F2') && /[?&]debug\b/.test(location.search)){ $('debug').classList.toggle('on'); renderDebug(); e.preventDefault(); return; }
  const ev = $('s-event').classList.contains('on'); if(ev && /^[1-9]$/.test(e.key)){ const b = $('ev-ch').children[+e.key-1]; if(b) b.click(); }
});

// title animation + map bob
let _lastScene = 0, _lastMap = 0;
(function loop(t){ t = t||0; if($('s-title').classList.contains('on')) drawTitle($('title-cv'), t);
  else if($('s-game').classList.contains('on') && S){ if(t-_lastMap>50){ _lastMap = t; drawMap($('map-cv'), S); } }
  else if(curScene.cv && curScene.cv.closest('.screen').classList.contains('on') && t-_lastScene>80){ _lastScene = t; drawScene(curScene.cv, curScene.key, t, curScene.tint); }
  requestAnimationFrame(loop); })();
(function grain(){ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256,256);
  for(let i=0;i<d.data.length;i+=4){ const v = Math.random()*255|0; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=255; }
  g.putImageData(d,0,0); $('grain').style.backgroundImage = `url(${c.toDataURL()})`; })();
setLang(LANG); renderTitle();
