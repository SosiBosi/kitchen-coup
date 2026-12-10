// ===================== v0.6 engine: Utkin advisor, phone calls, achievements =====================
Object.assign(UI, {
  utkin:   tx(`Уткин`, `Уткін`, `Utkin`),
  achT:    tx(`Достижения`, `Досягнення`, `Achievements`),
  achNew:  tx(`Новые достижения`, `Нові досягнення`, `New achievements`),
  achCnt:  tx(`Открыто {a} из {b}`, `Відкрито {a} з {b}`, `Unlocked {a} of {b}`),
  achLock: tx(`???`, `???`, `???`),
});

// ---- Utkin: second advisor line under Штиль ----
function utkinLine(){
  if(typeof UTKIN === 'undefined' || !S) return '';
  const pick = arr => arr[(S.pos*7 + S.hour*3) % arr.length];
  if(S.ch2 && UTKIN.stand) return UTKIN.stand;
  if(S.rage >= 55 && UTKIN.heli && (S.hour % 3 === 0)) return UTKIN.heli;
  const th = (UTKIN.thoughts||[]).filter(x => { try { return !x.cond || x.cond(S); } catch(e){ return false; } });
  if(th.length && (S.pos + S.hour) % 2) return pick(th).t;
  if(S.dir < 0 && UTKIN.back) return UTKIN.back;
  return (UTKIN.city||{})[ROUTE[S.pos].id] || (th.length ? pick(th).t : '');
}
const _render6 = render;
render = function(){ const r = _render6.apply(this, arguments);
  try { const A = $('actions'); if(A && !A.querySelector('.utk')){ const line = utkinLine();
      if(line){ const d = document.createElement('div'); d.className = 'adv utk'; const txt = T(line).replace(/^\s*(Уткин|Уткін|Utkin)\s*:\s*[«"“]?/, '').replace(/[»"”]\.?\s*$/, '').replace(/^[«"“]/, ''); d.innerHTML = `<b>${T(UI.utkin)}:</b> «${txt}»`;
        const first = A.querySelector('.adv'); if(first) first.after(d); else A.prepend(d); } } } catch(e){ console.warn(e); }
  return r; };

// ---- {c} in call texts = the city you are calling from ----
function fillC(o){ if(!o || typeof o !== 'object') return o; const c = T(ROUTE[S.pos].nm), out = {};
  for(const k in o) out[k] = typeof o[k] === 'string' ? o[k].split('{c}').join(c) : o[k]; return out; }
const _showEvent6 = showEvent;
showEvent = function(e){
  if(e && e.id==='x_call_governor'){ const gp = {rostov:'golubev', shakhty:'golubev', kamensk:'golubev', voronezh:'gusev', lipetsk:'artamonov', elets:'artamonov', tula:'dyumin', km200:'dyumin', moscow:'sobyanin'}[ROUTE[S.pos].id]; if(gp && hasPic(gp)) e = Object.assign({}, e, {pic:gp}); }
  if(e && e.id==='x_call_gen' && (S.pos>2 || S.ch2)){ e = Object.assign({}, e, {text:e.textFar||e.text, ch:e.ch.map(c=>c.hfar ? Object.assign({}, c, {h:c.hfar}) : c)}); }
  if(e && (e.id||'').startsWith('x_call_')){ e = Object.assign({}, e, {title:fillC(e.title), text:fillC(e.text), ch:e.ch.map(c=>Object.assign({}, c, {t:fillC(c.t), h:fillC(c.h), res:fillC(c.res)}))}); }
  return _showEvent6(e); };

// ---- achievements ----
const achGet = () => JSON.parse(localStorage.getItem('kc-ach') || '{}');
function achCheck(id){
  if(typeof ACHIEVEMENTS === 'undefined') return [];
  const have = achGet(), fresh = [];
  for(const a of ACHIEVEMENTS){ if(have[a.id]) continue; let ok = false; try { ok = !!a.test(S, id); } catch(e){}
    if(ok){ have[a.id] = Date.now(); fresh.push(a); } }
  if(fresh.length && !window.__autoplay) localStorage.setItem('kc-ach', JSON.stringify(have));
  return fresh; }
const _finish6 = finish;
finish = function(id){ const fresh = achCheck(id); _finish6(id);
  if(window.__autoplay || !fresh.length) return;
  const box = document.createElement('div'); box.className = 'ach-new';
  box.innerHTML = `<b>🏆 ${T(UI.achNew)}</b>` + fresh.map(a=>`<div>${a.ico} <b>${T(a.t)}</b>: ${T(a.d)}</div>`).join('');
  setTimeout(()=>{ const p = document.querySelector('#s-end .ev-panel'); if(p && !p.querySelector('.ach-new')) p.appendChild(box); }, 900); };
function showAch(){
  const have = achGet(), L = ((typeof ACHIEVEMENTS !== 'undefined') ? ACHIEVEMENTS : []).filter(a => a.id !== 'a_people' && a.id !== 'a_coup');   // endings unreachable since the staged Moscow storm
  const lines = L.map(a => have[a.id] ? `${a.ico}  ${T(a.t)}: ${T(a.d)}` : `🔒  ${T(UI.achLock)}: ${T(a.d)}`);
  present({pic:'prig', scene:'road', time:T(UI.achCnt).replace('{a}', Object.keys(have).filter(k=>L.some(a=>a.id===k)).length).replace('{b}', L.length),
    title:T(UI.achT), text:lines.join('\n'), buttons:[{html:T(UI.ok), fn:()=>{ document.querySelectorAll('.ev-panel.ach').forEach(p=>p.classList.remove('ach')); toTitle(); }}]});
  setTimeout(()=>{ const p = document.querySelector('.screen.on .ev-panel'); if(p){ p.classList.add('ach'); p.scrollTop = 0; } }, 50); }
const _renderTitle6 = renderTitle;
renderTitle = function(){ _renderTitle6(); const m = $('t-menu'); const b = document.createElement('button'); b.textContent = '🏆 ' + T(UI.achT); b.onclick = showAch; m.appendChild(b); };
if(document.getElementById('s-title').classList.contains('on')) renderTitle();
