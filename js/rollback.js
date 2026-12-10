// ===================== Branch points: after a defeat, jump back to a key decision =====================
// Milestones are saved on arrival in every city and before key forks (MKAD, evacuation, encirclement...).
Object.assign(UI, {
  rbHdr:  tx(`Вернуться к развилке:`, `Повернутися до розвилки:`, `Go back to a turning point:`),
  rbCity: tx(`{c}, {t} · {f} бойцов`, `{c}, {t} · {f} бійців`, `{c}, {t} · {f} men`),
  rbFork: tx(`перед выбором «{e}»`, `перед вибором «{e}»`, `before "{e}"`),
});
let MILES = []; try { MILES = JSON.parse(localStorage.getItem('kc-miles')||'[]'); } catch(e){ MILES = []; }
const FORKS = ['x_mkad','x_kremlin','x_evac','x_collapse','x_surround','x_block','x_heli','x_friend','x_last_','fp_verdict','fp_open'];
function mileSave(label){ if(window.__autoplay || !S || S.end) return;
  const key = label.k; if(MILES.length && MILES[MILES.length-1].k === key) return;
  MILES.push({k:key, lab:label, s:JSON.stringify(S)}); if(MILES.length > 14) MILES.shift();
  try { localStorage.setItem('kc-miles', JSON.stringify(MILES)); } catch(e){ MILES.splice(0, 4); } }
const _render_rb = render;
render = function(){ if(S && !S.end && !S.queue.length) mileSave({k:'c'+S.pos+'|'+S.dir+'|'+(S.ch2?1:0)+'|'+(S.msk?1:0), type:'city', pos:S.pos, h:S.hour, f:S.fighters});
  return _render_rb.apply(this, arguments); };
const _showEvent_rb = showEvent;
showEvent = function(e){ if(e && FORKS.some(p => e.id === p || (p.endsWith('_') && e.id.startsWith(p))))
    mileSave({k:'e'+e.id+'|'+S.hour, type:'fork', ev:e.title, pos:S.pos, h:S.hour, f:S.fighters});
  return _showEvent_rb(e); };
const _newGame_rb = newGame;
newGame = function(){ MILES = []; localStorage.removeItem('kc-miles'); return _newGame_rb.apply(this, arguments); };
function mileLabel(m){ const L = m.lab, c = T(ROUTE[L.pos].nm), base = T(UI.rbCity).replace('{c}', c).replace('{t}', clockStr(L.h).split('·').pop().trim()).replace('{f}', fmt(L.f));
  return L.type === 'fork' ? base + ' ' + T(UI.rbFork).replace('{e}', T(L.ev)) : base; }
function mileGo(i){ const m = MILES[i]; if(!m) return; MILES = MILES.slice(0, i+1); localStorage.setItem('kc-miles', JSON.stringify(MILES));
  S = JSON.parse(m.s); S.reports = []; S.end = null; UNDO = []; localStorage.removeItem('kc-undo'); log('↶ ' + mileLabel(m)); save(); nextEvent(); }
const _finish_rb = finish;
finish = function(id){ _finish_rb(id); if(window.__autoplay) return; const E = ENDINGS[id]; if(!E || !MILES.length) return;
  // offer up to 4 turning points: forks first, then the last cities
  const idx = MILES.map((m,i)=>i), forks = idx.filter(i=>MILES[i].lab.type==='fork').slice(-2), cities = idx.filter(i=>MILES[i].lab.type==='city').slice(-6).filter((_,k,a)=> k===a.length-1 || k===a.length-3 || k===0);
  const pick = [...new Set([...forks, ...cities])].sort((a,b)=>b-a).slice(0, 4);
  setTimeout(()=>{ const p = document.querySelector('#s-end .ev-panel'); if(!p || p.querySelector('.rb-box')) return;
    const box = document.createElement('div'); box.className = 'rb-box'; box.innerHTML = `<div class="rb-h">${T(UI.rbHdr)}</div>`;
    for(const i of pick){ const b = document.createElement('button'); b.className = 'rb-b'; b.textContent = '↶ ' + mileLabel(MILES[i]); b.onclick = () => mileGo(i); box.appendChild(b); }
    p.appendChild(box); }, E.tier === 'lose' ? 600 : 1200); };
