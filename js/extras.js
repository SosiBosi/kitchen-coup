// Extras: procedural SFX, ending collection stats, share button. Hooks wrap globals; gameplay untouched.
(function(){
'use strict';
const tx3 = (ru, uk, en) => (typeof LANG !== 'undefined' ? (LANG === 'uk' ? uk : LANG === 'en' ? en : ru) : ru);
const $ = id => document.getElementById(id);

// ---------- SFX ----------
// Files audio/sfx/{click,heli,win,lose}.mp3 are tried first; procedural fallback if missing.
let ctx = null, noiseBuf = null;
const vol = () => (window.AUDIO ? window.AUDIO.sfxVol() : 0.6);
function ensure(){
  if(ctx) { if(ctx.state === 'suspended') try { ctx.resume(); } catch(e){} return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null;
  try {
    ctx = new AC();
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1;
  } catch(e){ ctx = null; }
  return ctx;
}
const files = {};
['click','heli','win','lose'].forEach(n => {
  const f = files[n] = {ok:false, a:null};
  try {
    const a = new Audio(); a.preload = 'auto';
    a.addEventListener('canplaythrough', () => { f.ok = true; }, {once:true});
    a.addEventListener('error', () => { f.ok = false; if(!f.a2){ f.a2 = true; a.src = 'audio/sfx/' + n + '.ogg'; } else f.dead = true; });
    a.src = 'audio/sfx/' + n + '.mp3'; f.a = a;
  } catch(e){}
});
function playFile(n, gain){
  const f = files[n]; if(!f || !f.ok || !f.a) return false;
  try { const c = f.a.cloneNode(); c.volume = Math.min(1, gain); const p = c.play(); if(p && p.catch) p.catch(() => {}); return true; } catch(e){ return false; }
}
// procedural voices (all scaled by v = AUDIO.sfxVol())
function tone(type, f0, f1, t0, dur, peak, dest){
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f0, t); if(f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noiseBurst(t0, dur, peak, type, freq, q){
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + t0;
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
  g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t, Math.random()*0.5); s.stop(t + dur + 0.01);
}
function lp(freq){ const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.connect(ctx.destination); return f; }
function play(name, fn){
  try {
    if(window.__autoplay) return; const v = vol(); if(v <= 0) return;
    if(playFile(name, v)) return;
    if(ensure()) fn(v);
  } catch(e){}
}
const sfx = {
  // rough mechanical toggle: short filtered noise + low thump, no musical pitch
  click: () => play('click', v => {
    const r = 0.9 + Math.random()*0.25;
    noiseBurst(0, 0.03, 0.5*v, 'bandpass', 1800*r, 0.8);
    tone('sine', 110*r, 60*r, 0, 0.04, 0.7*v);
  }),
  // lower, gritty siren
  siren: () => play('heli', v => {
    for(let i=0;i<3;i++){
      const o = ctx.createOscillator(), g = ctx.createGain(), f = lp(700), t = ctx.currentTime + i*0.6;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.linearRampToValueAtTime(420, t + 0.5);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1*v, t + 0.05); g.gain.linearRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(f); o.start(t); o.stop(t + 0.6);
    }
  }),
  // dull low brass-like stinger
  good: () => play('win', v => {
    const t = ctx.currentTime, f = lp(500), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16*v, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    g.connect(f);
    [110, 164.8, 220].forEach(fr => [-6, 6].forEach(dt => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = dt;
      o.connect(g); o.start(t); o.stop(t + 1.15);
    }));
  }),
  // deep boom
  bad: () => play('lose', v => {
    tone('sine', 70, 28, 0, 1.2, 0.9*v);
    noiseBurst(0, 0.5, 0.35*v, 'lowpass', 300, 0.7);
  }),
};
const unlock = () => { ensure(); };
addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true);
document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('button'); if(b && !b.disabled) sfx.click(); }, true);

// ---------- endings collection ----------
const seenMap = () => { try { return JSON.parse(localStorage.getItem('kc-ends') || '{}') || {}; } catch(e){ return {}; } };
const DEAD_ENDS = ['people', 'coup'];   // legacy x_kremlin endings: no event leads there since the staged Moscow storm
const allIds = () => Object.keys(ENDINGS).filter(id => ENDINGS[id] && ENDINGS[id].title && ENDINGS[id].text && !DEAD_ENDS.includes(id));
const seenIds = () => { const m = seenMap(); return allIds().filter(id => m[id]); };
// labels are re-evaluated per call so language switches apply
const L = () => ({
  count: tx3('Концовок открыто: {a} из {b}', 'Кінцівок відкрито: {a} з {b}', 'Endings found: {a} of {b}'),
  btn: tx3('Концовки', 'Кінцівки', 'Endings'),
  share: tx3('Поделиться', 'Поділитися', 'Share'),
  copied: tx3('Скопировано', 'Скопійовано', 'Copied'),
  head: tx3('Коллекция концовок', 'Колекція кінцівок', 'Ending collection'),
  ok: tx3('Назад', 'Назад', 'Back'),
  msg: tx3('Кухонный путч: я получил концовку «{t}». {s}', 'Кухонний путч: я отримав кінцівку «{t}». {s}', 'Kitchen Putsch: I got the ending "{t}". {s}'),
});
const clean = s => String(s == null ? '' : s).replace(/\u2014/g, '-').replace(/\s+/g, ' ').trim();

function addEndExtras(id){
  const E = ENDINGS[id]; if(!E) return;
  const l = L(), total = allIds().length, n = seenIds().length;
  let line = $('end-col');
  if(!line){ line = document.createElement('div'); line.id = 'end-col'; const st = $('end-stats'); st.parentNode.insertBefore(line, st.nextSibling); }
  line.textContent = l.count.replace('{a}', n).replace('{b}', total);
  const box = $('end-btns'); if(!box) return;
  const b = document.createElement('button'); b.className = 'share-b'; b.textContent = l.share;
  b.onclick = ev => { ev.stopPropagation(); share(id, b); };
  box.appendChild(b);
}
function share(id, btn){
  const E = ENDINGS[id], l = L();
  let title = '', text = '';
  try { title = clean(T(E.title)); text = clean(typeof fillWhy === 'function' ? fillWhy(E.text) : T(E.text)); } catch(e){}
  let sent = (text.match(/^.*?[.!?…](?=\s|$)/) || [text])[0];
  if(sent.length > 120) sent = sent.slice(0, 117).replace(/\s+\S*$/, '') + '...';
  const msg = l.msg.replace('{t}', title).replace('{s}', sent);
  const url = location.href;
  const done = () => { const old = btn.textContent; btn.textContent = L().copied; setTimeout(() => { btn.textContent = old === L().copied ? L().share : old; }, 2000); };
  const copy = () => { try { navigator.clipboard.writeText(msg + ' ' + url).then(done, () => {}); } catch(e){} };
  try {
    if(navigator.share){ navigator.share({text: msg, url}).then(done, copy); }
    else copy();
  } catch(e){ copy(); }
}
function showCollection(){
  const l = L(), m = seenMap(), ids = allIds();
  const lines = ids.map(id => m[id] ? '+ ' + clean(T(ENDINGS[id].title)) : '? ???');
  present({pic:'prig', scene:'road', time: l.count.replace('{a}', seenIds().length).replace('{b}', ids.length), title: l.head, text: lines.join('\n'),
    buttons:[{html: l.ok, fn: () => toTitle()}]});
  const t = $('ev-text'); if(t) t.classList.add('kc-list');
}

// ---------- hooks ----------
if(typeof present === 'function'){ const _p = present; present = function(){ const t = $('ev-text'); if(t) t.classList.remove('kc-list'); return _p.apply(this, arguments); }; }
if(typeof showEvent === 'function'){ const _se = showEvent; showEvent = function(e){ const r = _se.apply(this, arguments); try { if(e && e.id === 'x_heli') sfx.siren(); } catch(_){} return r; }; }
if(typeof finish === 'function'){
  const _f = finish;
  finish = function(id){
    const r = _f.apply(this, arguments);
    try { if(!window.__autoplay && ENDINGS[id]){ addEndExtras(id); const tier = ENDINGS[id].tier; if(tier === 'win') sfx.good(); else if(tier === 'lose') sfx.bad(); } } catch(e){ console.warn(e); }
    return r;
  };
}
if(typeof renderTitle === 'function'){
  const _rt = renderTitle;
  renderTitle = function(){
    const r = _rt.apply(this, arguments);
    try { const m = $('t-menu'); if(m){ const b = document.createElement('button'); b.textContent = L().btn; b.onclick = showCollection; m.appendChild(b); } } catch(e){}
    return r;
  };
}
})();
