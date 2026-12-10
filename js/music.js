// Background music from files (audio/music/<mood>.mp3|.ogg, optional <mood>2, <mood>3) + audio panel (music/sfx volume, mute).
// Missing files are silently skipped. See audio/README.txt.
(function(){
'use strict';
const MOODS = []; // music removed by request; sounds only
const MAXN = 3, EXTS = ['mp3','ogg'], FADE_MS = 1500, TICK = 50;
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, String(v)); } catch(e){} };
const clamp = v => Math.max(0, Math.min(100, isNaN(v) ? 0 : v));
let volM = clamp(parseFloat(lsGet('kc-vol-music', 5)));
let volS = clamp(parseFloat(lsGet('kc-vol-sfx', 60)));
let muted = lsGet('kc-music', '1') === '0';
let wanted = null, cur = null, started = false, btn = null, panel = null;
const tr = (ru, uk, en) => (typeof LANG !== 'undefined' ? (LANG === 'uk' ? uk : LANG === 'en' ? en : ru) : ru);

window.AUDIO = { sfxVol: () => muted ? 0 : volS / 100, musicVol: () => muted ? 0 : volM / 100, muted: () => muted };

// ---- track discovery ----
const found = {};   // mood -> Promise<string[]>
function probeOne(base){
  return new Promise(res => {
    let i = 0;
    const next = () => {
      if(i >= EXTS.length) return res(null);
      const url = base + '.' + EXTS[i++], a = new Audio();
      a.preload = 'metadata';
      a.addEventListener('loadedmetadata', () => res(url), {once:true});
      a.addEventListener('error', next, {once:true});
      a.src = url;
    };
    next();
  });
}
function tracksFor(mood){
  if(!found[mood]) found[mood] = Promise.all([1,2,3].slice(0, MAXN).map(n => probeOne('audio/music/' + mood + (n === 1 ? '' : n))))
    .then(l => l.filter(Boolean)).catch(() => []);
  return found[mood];
}

// ---- playback with crossfade ----
const act = [];  // {el, f, target, mood}
let ticker = 0;
const level = () => muted ? 0 : volM / 100;
function tick(){
  const step = TICK / FADE_MS;
  for(let i = act.length - 1; i >= 0; i--){
    const p = act[i];
    if(p.f < p.target) p.f = Math.min(p.target, p.f + step); else if(p.f > p.target) p.f = Math.max(p.target, p.f - step);
    try { p.el.volume = Math.max(0, Math.min(1, p.f * level())); } catch(e){}
    if(p.target === 0 && p.f <= 0){ try { p.el.pause(); } catch(e){} act.splice(i, 1); }
  }
  if(!act.length){ clearInterval(ticker); ticker = 0; }
}
function kick(){ if(!ticker) ticker = setInterval(tick, TICK); }
function fadeOutAll(){ for(const p of act) p.target = 0; kick(); }
function playTrack(mood, list, last){
  let url = list[0];
  if(list.length > 1){ const pool = list.filter(u => u !== last); url = pool[Math.floor(Math.random() * pool.length)]; }
  const el = new Audio(url); el.loop = list.length === 1; el.volume = 0;
  const p = {el, f: 0, target: 1, mood};
  el.addEventListener('error', () => { p.target = 0; p.f = 0; }, {once:true});
  if(list.length > 1) el.addEventListener('ended', () => {
    const i = act.indexOf(p); if(i >= 0) act.splice(i, 1);
    if(cur === mood) playTrack(mood, list, url);
  }, {once:true});
  act.push(p); kick();
  const pr = el.play(); if(pr && pr.catch) pr.catch(() => {});
}
function setMood(mood){
  wanted = mood;
  if(!started || MOODS.indexOf(mood) < 0 || mood === cur) return;
  cur = mood; fadeOutAll();
  tracksFor(mood).then(list => { if(cur === mood && list.length) playTrack(mood, list, null); });
}

// ---- volume / mute / panel ----
function refresh(){
  if(btn){ btn.textContent = muted ? '♪̸' : '♪'; btn.classList.toggle('off', muted); btn.title = tr('Звук', 'Звук', 'Audio') + ' (M)'; }
  if(panel){
    const q = s => panel.querySelector(s);
    q('.ap-m').value = volM; q('.ap-s').value = volS; q('.ap-x').checked = muted;
    q('.ap-lm').textContent = tr('Музыка', 'Музика', 'Music'); q('.ap-ls').textContent = tr('Звуки', 'Звуки', 'Sounds');
    q('.ap-lx').textContent = tr('Выключить звук', 'Вимкнути звук', 'Mute');
    q('.ap-vm').textContent = volM; q('.ap-vs').textContent = volS;
  }
  for(const p of act){ try { p.el.volume = Math.max(0, Math.min(1, p.f * level())); } catch(e){} }
}
function setMuted(m){ muted = !!m; lsSet('kc-music', muted ? '0' : '1'); start(); refresh(); }
function toggle(){ setMuted(!muted); }
function start(){
  if(started) return;
  started = true; setMood(wanted || currentMood());
}
function buildPanel(){
  panel = document.createElement('div'); panel.id = 'audio-panel'; panel.hidden = true;
  panel.innerHTML = '<label class="ap-r" hidden><span class="ap-lm"></span><b class="ap-vm"></b><input class="ap-m" type="range" min="0" max="100" step="1"></label>' +
    '<label class="ap-r"><span class="ap-ls"></span><b class="ap-vs"></b><input class="ap-s" type="range" min="0" max="100" step="1"></label>' +
    '<label class="ap-c"><input class="ap-x" type="checkbox"><span class="ap-lx"></span></label>';
  document.body.appendChild(panel);
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  panel.querySelector('.ap-m').addEventListener('input', e => { volM = clamp(+e.target.value); lsSet('kc-vol-music', volM); start(); refresh(); });
  panel.querySelector('.ap-s').addEventListener('input', e => { volS = clamp(+e.target.value); lsSet('kc-vol-sfx', volS); refresh(); });
  panel.querySelector('.ap-x').addEventListener('change', e => setMuted(e.target.checked));
}
function openPanel(open){ panel.hidden = !open; if(open) refresh(); }

function typing(e){ const t = e.target; return t && (t.tagName === 'INPUT' && t.type !== 'checkbox' && t.type !== 'range' || t.tagName === 'TEXTAREA' || t.isContentEditable); }

// ---- mood from game state ----
function currentMood(){
  const on = document.querySelector('.screen.on'), id = on ? on.id : 's-title';
  if(id === 's-title') return 'menu';
  if(id === 's-end') return 'end';
  try {
    if(typeof S !== 'undefined' && S){
      const hh = (START_HOUR + S.hour) % 24;
      if(S.k3 || S.ch3) return 'ch3';
      if(S.msk) return 'storm';
      if(S.ch2 || hh >= 0 && hh < 5) return 'tense';
    }
  } catch(e){}
  return 'road';
}
function sync(){ try { setMood(currentMood()); } catch(e){} }
function wrap(name){
  const old = window[name]; if(typeof old !== 'function') return;
  window[name] = function(){ const r = old.apply(this, arguments); sync(); return r; };
}
function init(){
  btn = document.createElement('button'); btn.id = 'music-btn'; btn.type = 'button';
  document.body.appendChild(btn); buildPanel(); refresh();
  btn.addEventListener('pointerdown', e => e.stopPropagation());
  btn.addEventListener('click', e => { e.stopPropagation(); start(); openPanel(panel.hidden); });
  document.addEventListener('pointerdown', e => { if(!panel.hidden && !panel.contains(e.target) && e.target !== btn) openPanel(false); }, true);
  const first = () => { start(); removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true); };
  addEventListener('pointerdown', first, true); addEventListener('keydown', first, true);
  addEventListener('keydown', e => {
    if((e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e)) toggle();
    else if(e.key === 'Escape' && !panel.hidden) openPanel(false);
  });
  wrap('show'); wrap('render'); wrap('finish');
  wanted = currentMood();
}
init();
window.KCMusic = { setMood, toggle };
})();
