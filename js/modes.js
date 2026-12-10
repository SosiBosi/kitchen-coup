// Modes (Hardcore, Daily march), run history, end-screen share card, click-to-share chat lines.
(function(){
  if(typeof newGame !== 'function' || typeof finish !== 'function') return;
  const t = o => (typeof T === 'function' ? T(o) : o.ru);
  const $ = id => document.getElementById(id);
  const URL_ = 'https://sosibosi.github.io/kitchen-coup/';
  const W = {
    modes:  {ru:'⚔ Режимы', uk:'⚔ Режими', en:'⚔ Modes'},
    mHead:  {ru:'Режимы игры', uk:'Режими гри', en:'Game modes'},
    mText:  {ru:'Хардкор: отката нет, солярки и боевого духа меньше, Кремль злится быстрее, топливо уходит быстрее. Для тех, кто уже видел пару концовок.\n\nМарш дня: у всех игроков сегодня одинаковые случайности. Сыграйте и сравните результат в комментариях канала.',
             uk:'Хардкор: відкату нема, соляри й бойового духу менше, Кремль злиться швидше, пальне витрачається швидше. Для тих, хто вже бачив кілька кінцівок.\n\nМарш дня: у всіх гравців сьогодні однакові випадковості. Зіграйте й порівняйте результат у коментарях каналу.',
             en:'Hardcore: no undo, less diesel and morale, the Kremlin gets angry faster and fuel burns faster. For those who have seen a few endings.\n\nDaily march: every player gets the same random events today. Play it and compare results in the channel comments.'},
    hc:     {ru:'☠ Хардкор', uk:'☠ Хардкор', en:'☠ Hardcore'},
    daily:  {ru:'📅 Марш дня', uk:'📅 Марш дня', en:'📅 Daily march'},
    back:   {ru:'Назад', uk:'Назад', en:'Back'},
    hcTag:  {ru:'ХАРДКОР', uk:'ХАРДКОР', en:'HARDCORE'},
    dTag:   {ru:'МАРШ ДНЯ', uk:'МАРШ ДНЯ', en:'DAILY MARCH'},
    hist:   {ru:'История забегов', uk:'Історія забігів', en:'Run history'},
    hEmpty: {ru:'Пока пусто. Сыграйте хотя бы одну партию.', uk:'Поки порожньо. Зіграйте хоча б одну партію.', en:'Nothing yet. Finish at least one run.'},
    hRow:   {ru:'{d}  {m}{e}, {h}-й час, бойцов {f}', uk:'{d}  {m}{e}, {h}-а година, бійців {f}', en:'{d}  {m}{e}, hour {h}, {f} fighters'},
    card:   {ru:'🖼 Картинка', uk:'🖼 Картинка', en:'🖼 Image'},
    cSub:   {ru:'{h}-й час марша · бойцов: {f}', uk:'{h}-а година маршу · бійців: {f}', en:'Hour {h} of the march · fighters: {f}'},
    cGame:  {ru:'КУХОННЫЙ ПУТЧ', uk:'КУХОННИЙ ПУТЧ', en:'KITCHEN COUP'},
    cPlay:  {ru:'Играть бесплатно:', uk:'Грати безкоштовно:', en:'Play free:'},
    tier:   {win:{ru:'ПОБЕДА', uk:'ПЕРЕМОГА', en:'VICTORY'}, neu:{ru:'НИЧЬЯ', uk:'НІЧИЯ', en:'DRAW'}, lose:{ru:'ПОРАЖЕНИЕ', uk:'ПОРАЗКА', en:'DEFEAT'}, secret:{ru:'СЕКРЕТНАЯ', uk:'СЕКРЕТНА', en:'SECRET'}},
    copied: {ru:'Скопировано', uk:'Скопійовано', en:'Copied'},
    chatMsg:{ru:'Чат стрима Губы: «{l}». Кухонный путч, играть бесплатно:', uk:'Чат стріму Губи: «{l}». Кухонний путч, грати безкоштовно:', en:'Guba\'s stream chat: "{l}". Kitchen Coup, play free:'},
    dShare: {ru:'Марш дня {d}: «{e}», {h}-й час, бойцов {f}. А у вас?', uk:'Марш дня {d}: «{e}», {h}-а година, бійців {f}. А у вас?', en:'Daily march {d}: "{e}", hour {h}, {f} fighters. Beat that?'},
  };
  const num = n => (typeof fmt === 'function' ? fmt(n) : String(n));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
  const dShort = s => { const p = String(s).split('-'); return p.length === 3 ? p[2] + '.' + p[1] : s; };
  const etitle = id => { try { return String(t(ENDINGS[id].title)).replace(/\s+/g, ' ').trim(); } catch(e){ return id; } };
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  const seedOf = s => { let h = 2166136261; for(const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const setRng = f => { try { RNG = f; } catch(e){} };

  // ---- mode plumbing ----
  let PEND = null;
  const _ns = window.newState;
  window.newState = function(){ const s = _ns.apply(this, arguments);
    if(PEND === 'hc'){ s.hc = 1; s.fuel -= 15; s.morale -= 10; }
    if(PEND === 'daily'){ s.daily = today(); }
    return s; };
  const _ng = window.newGame;
  window.newGame = function(){ setRng(PEND === 'daily' ? mulberry(seedOf('kc-' + today())) : Math.random); const r = _ng.apply(this, arguments); PEND = null; return r; };
  const _cg = window.contGame;
  if(typeof _cg === 'function') window.contGame = function(){ const r = _cg.apply(this, arguments);
    try { setRng(S && S.daily ? mulberry(seedOf('kc-' + S.daily + '-' + S.hour)) : Math.random); } catch(e){} return r; };
  const start = m => { PEND = m; newGame(); };

  // hardcore: no undo, harsher drift
  const _snap = window.snap; if(typeof _snap === 'function') window.snap = function(){ if(typeof S !== 'undefined' && S && S.hc) return; return _snap.apply(this, arguments); };
  const _ub = window.undoBtn; if(typeof _ub === 'function') window.undoBtn = function(list){ if(typeof S !== 'undefined' && S && S.hc) return list; return _ub.apply(this, arguments); };
  const _ap = window.apply;
  if(typeof _ap === 'function') window.apply = function(fx){
    if(fx && typeof S !== 'undefined' && S && S.hc){ fx = Object.assign({}, fx);
      if(fx.rage > 0) fx.rage = Math.round(fx.rage * 1.3);
      if(fx.fuel < 0) fx.fuel = Math.round(fx.fuel * 1.25);
      if(fx.morale < 0) fx.morale = Math.round(fx.morale * 1.2); }
    return _ap.call(this, fx); };

  function showModes(){
    present({pic:'prig', scene:'road', time:'', title: t(W.mHead), text: t(W.mText),
      buttons:[{html: t(W.hc), fn: () => start('hc')}, {html: t(W.daily) + ' ' + dShort(today()), fn: () => start('daily')}, {html: t(W.back), fn: () => toTitle()}]});
  }

  // ---- history ----
  const HK = 'kc-runs';
  const runs = () => { try { return JSON.parse(localStorage.getItem(HK) || '[]') || []; } catch(e){ return []; } };
  function showHistory(){
    const r = runs().slice().reverse();
    const lines = r.length ? r.map(x => t(W.hRow).replace('{d}', dShort(x.d)).replace('{m}', (x.hc ? '☠ ' : '') + (x.dl ? '📅 ' : ''))
      .replace('{e}', etitle(x.id)).replace('{h}', x.h).replace('{f}', num(x.f))) : [t(W.hEmpty)];
    present({pic:'prig', scene:'road', time:'', title: t(W.hist), text: lines.join('\n'), buttons:[{html: t(W.back), fn: () => toTitle()}]});
    const el = $('ev-text'); if(el) el.classList.add('kc-list');
  }
  window.kcShowHistory = showHistory;

  // ---- finish hook: history, mode tag, card + daily share buttons ----
  const _fin = window.finish;
  window.finish = function(id){
    const dup = typeof S !== 'undefined' && S && S.end === id;
    const r = _fin.apply(this, arguments);
    if(dup || window.__autoplay || typeof S === 'undefined' || !S) return r;
    const run = {d: today(), id, h: S.hour, f: Math.round(S.fighters||0), hc: S.hc ? 1 : 0, dl: S.daily ? 1 : 0};
    try { const a = runs(); a.push(run); while(a.length > 20) a.shift(); localStorage.setItem(HK, JSON.stringify(a)); } catch(e){}
    setTimeout(() => endExtras(id, run), 80);
    return r;
  };
  function endExtras(id, run){
    const box = $('end-btns'); if(!box || box.querySelector('.card-b')) return;
    if(run.hc || run.dl){ const st = $('end-stats'); if(st && !st.querySelector('.mode-tag')){ const s = document.createElement('div'); s.className = 'mode-tag';
      s.textContent = [run.hc ? '☠ ' + t(W.hcTag) : '', run.dl ? '📅 ' + t(W.dTag) + ' ' + dShort(run.d) : ''].filter(Boolean).join('  ·  '); st.appendChild(s); } }
    const again = [...box.querySelectorAll('button')].find(x => /Ещё раз|Ще раз|again/i.test(x.textContent));
    if(again && (run.hc || run.dl)) again.addEventListener('click', () => { PEND = run.hc ? 'hc' : 'daily'; }, true);
    const b = document.createElement('button'); b.className = 'card-b'; b.textContent = t(W.card);
    b.onclick = e => { e.stopPropagation(); makeCard(id, run); }; box.appendChild(b);
    if(run.dl){ const d = document.createElement('button'); d.className = 'share-b'; d.textContent = '📅 ' + t(W.daily).replace(/^\S+\s/, '');
      d.onclick = e => { e.stopPropagation(); copy(t(W.dShare).replace('{d}', dShort(run.d)).replace('{e}', etitle(id)).replace('{h}', run.h).replace('{f}', num(run.f)) + ' ' + URL_, d); };
      box.appendChild(d); }
  }
  function copy(text, btn){
    const done = () => { if(!btn) return toast(t(W.copied)); const o = btn.textContent; btn.textContent = t(W.copied); setTimeout(() => btn.textContent = o, 1800); };
    try { navigator.clipboard.writeText(text).then(done, () => {}); } catch(e){}
  }
  function toast(msg){ let el = $('kc-toast'); if(!el){ el = document.createElement('div'); el.id = 'kc-toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1600); }

  // ---- share card (canvas PNG) ----
  function wrap(ctx, text, max){ const words = String(text).split(' '), out = []; let line = '';
    words.forEach(w => { const test = line ? line + ' ' + w : w; if(ctx.measureText(test).width > max && line){ out.push(line); line = w; } else line = test; });
    if(line) out.push(line); return out; }
  async function makeCard(id, run){
    const E = ENDINGS[id] || {}, Wd = 1200, H = 630, c = document.createElement('canvas'); c.width = Wd; c.height = H;
    const x = c.getContext('2d'); try { await document.fonts.load('40px "Press Start 2P"'); } catch(e){}
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c120e'); g.addColorStop(1, '#070707'); x.fillStyle = g; x.fillRect(0, 0, Wd, H);
    x.fillStyle = 'rgba(0,0,0,.25)'; for(let y = 0; y < H; y += 5) x.fillRect(0, y, Wd, 2);
    const red = '#d8332a', cream = '#efe6d2', gold = '#e0a040', F = s => s + 'px "Press Start 2P", monospace';
    x.fillStyle = red; x.fillRect(60, 60, 8, 36); x.font = F(22); x.fillStyle = red; x.fillText(t(W.cGame), 84, 90);
    const tr = (W.tier[E.tier] && t(W.tier[E.tier])) || ''; x.fillStyle = E.tier === 'lose' ? '#c06048' : gold; x.font = F(20);
    x.fillText(tr + (run.hc ? '  ☠ ' + t(W.hcTag) : '') + (run.dl ? '  ' + t(W.dTag) + ' ' + dShort(run.d) : ''), 60, 170);
    x.font = F(48); let y = 250; wrap(x, etitle(id).toUpperCase(), Wd - 120).slice(0, 3).forEach(l => { x.fillStyle = red; x.fillText(l, 64, y + 5); x.fillStyle = cream; x.fillText(l, 60, y); y += 66; });
    x.font = F(20); x.fillStyle = cream; x.fillText(t(W.cSub).replace('{h}', run.h).replace('{f}', num(run.f)), 60, Math.max(y + 20, 440));
    x.fillStyle = '#9a8f7a'; x.font = F(16); x.fillText(t(W.cPlay), 60, 545); x.fillStyle = gold; x.fillText(URL_.replace('https://', '').replace(/\/$/, ''), 60, 580);
    c.toBlob(async blob => { if(!blob) return; const file = new File([blob], 'kitchen-coup-' + id + '.png', {type:'image/png'});
      try { if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], text: etitle(id) + ' · ' + URL_}); return; } } catch(e){}
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }, 'image/png');
  }

  // ---- click a chat line to copy it with a link ----
  document.addEventListener('click', e => { const l = e.target && e.target.closest && e.target.closest('#gchat .gc-l'); if(!l) return;
    const txt = l.textContent.replace(/\s+/g, ' ').trim(); if(!txt || txt.length < 4) return;
    copy(t(W.chatMsg).replace('{l}', txt) + ' ' + URL_, null); }, true);

  // ---- menu button ----
  const _rt = window.renderTitle;
  window.renderTitle = function(){ const r = _rt.apply(this, arguments);
    try { const m = $('t-menu'); if(m && !m.querySelector('.md-btn')){ const b = document.createElement('button'); b.className = 'md-btn'; b.textContent = t(W.modes); b.onclick = showModes;
      const first = m.querySelector('button'); if(first && first.nextSibling) m.insertBefore(b, first.nextSibling); else m.appendChild(b); } } catch(e){}
    return r; };
  try { if($('s-title').classList.contains('on')) renderTitle(); } catch(e){}
})();
