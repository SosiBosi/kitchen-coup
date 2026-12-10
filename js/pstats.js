// Player stats: personal numbers kept in localStorage (kc-pstats) + global ending rarity from GoatCounter public counters.
(function(){
  if(typeof finish !== 'function' || typeof newGame !== 'function') return;
  const KEY = 'kc-pstats', GC = 'https://kitchencoup.goatcounter.com/counter/';
  const W = {
    btn:   {ru:'📊 Статистика', uk:'📊 Статистика', en:'📊 Stats'},
    head:  {ru:'Ваша статистика', uk:'Ваша статистика', en:'Your stats'},
    games: {ru:'Партий начато', uk:'Партій розпочато', en:'Games started'},
    time:  {ru:'Время в игре', uk:'Час у грі', en:'Time played'},
    ends:  {ru:'Концовок получено', uk:'Кінцівок отримано', en:'Endings reached'},
    uniq:  {ru:'Разных концовок', uk:'Різних кінцівок', en:'Unique endings'},
    tiers: {ru:'Победы / ничьи / поражения', uk:'Перемоги / нічиї / поразки', en:'Wins / draws / losses'},
    msk:   {ru:'Доходил до штурма Москвы', uk:'Доходив до штурму Москви', en:'Reached the Moscow storm'},
    krem:  {ru:'Брал Кремль', uk:'Брав Кремль', en:'Took the Kremlin'},
    fast:  {ru:'Самая быстрая победа', uk:'Найшвидша перемога', en:'Fastest win'},
    most:  {ru:'Больше всего бойцов в финале', uk:'Найбільше бійців у фіналі', en:'Most fighters at the end'},
    fav:   {ru:'Любимая концовка', uk:'Улюблена кінцівка', en:'Most frequent ending'},
    rare:  {ru:'Ваши самые редкие концовки', uk:'Ваші найрідкісніші кінцівки', en:'Your rarest endings'},
    rareN: {ru:'{p}% игроков', uk:'{p}% гравців', en:'{p}% of players'},
    endP:  {ru:'Эту концовку получили {p}% игроков', uk:'Цю кінцівку отримали {p}% гравців', en:'{p}% of players got this ending'},
    hour:  {ru:'{h}-й час марша', uk:'{h}-а година маршу', en:'hour {h} of the march'},
    times: {ru:'раз', uk:'разів', en:'times'},
    none:  {ru:'пока нет', uk:'поки нема', en:'none yet'},
    h:     {ru:'ч', uk:'год', en:'h'}, m: {ru:'мин', uk:'хв', en:'min'},
    back:  {ru:'Назад', uk:'Назад', en:'Back'},
  };
  const t = o => (typeof T === 'function' ? T(o) : o.ru);
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e){ return {}; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch(e){} };
  const bump = (fn) => { const d = load(); fn(d); save(d); };
  const num = n => (typeof fmt === 'function' ? fmt(n) : String(n));
  const dur = ms => { const m = Math.round(ms / 60000), h = Math.floor(m / 60); return (h ? h + ' ' + t(W.h) + ' ' : '') + (m % 60) + ' ' + t(W.m); };
  const title = id => { try { return String(t(ENDINGS[id].title)).replace(/\s+/g, ' ').trim(); } catch(e){ return id; } };

  // ---- personal tracking ----
  const _ng = window.newGame;
  window.newGame = function(){ const r = _ng.apply(this, arguments); bump(d => { d.games = (d.games||0) + 1; d.first = d.first || Date.now(); }); return r; };
  const _fin = window.finish;
  window.finish = function(id){
    const dup = typeof S !== 'undefined' && S && S.end === id;
    const r = _fin.apply(this, arguments);
    if(!dup && !window.__autoplay && typeof S !== 'undefined' && S){
      const E = (typeof ENDINGS !== 'undefined' && ENDINGS[id]) || {};
      bump(d => {
        d.ends = (d.ends||0) + 1; d.ec = d.ec || {}; d.ec[id] = (d.ec[id]||0) + 1;
        d.tier = d.tier || {}; d.tier[E.tier||'neu'] = (d.tier[E.tier||'neu']||0) + 1;
        if(E.tier === 'win' && S.hour != null && (d.fast == null || S.hour < d.fast)) d.fast = S.hour;
        if(S.fighters != null && (d.most == null || S.fighters > d.most)) d.most = Math.round(S.fighters);
      });
      setTimeout(() => endLine(id), 60);
    }
    return r;
  };
  setInterval(() => {
    if(document.hidden || typeof S === 'undefined' || !S || S.end) return;
    const ttl = document.getElementById('s-title'); if(ttl && ttl.classList.contains('on')) return;
    const F = S.flags || (S.flags = {});
    bump(d => {
      d.ms = (d.ms||0) + 15000;
      if(S.msk && !F._psM){ F._psM = 1; d.msk = (d.msk||0) + 1; }
      if(S.k3 && !F._psK){ F._psK = 1; d.krem = (d.krem||0) + 1; }
    });
  }, 15000);

  // ---- global rarity (GoatCounter unique visitors per path) ----
  const cnt = path => fetch(GC + path + '.json').then(r => r.json()).then(j => parseInt(String(j.count_unique||j.count||'0').replace(/\D/g, ''), 10) || 0).catch(() => 0);
  let totP = null;
  const total = () => totP || (totP = Promise.all(['ru','uk','en'].map(l => cnt('ending-any-' + l))).then(a => a.reduce((x, y) => x + y, 0)));
  const pct = id => Promise.all([cnt('ending-' + id), total()]).then(([n, all]) => all >= 5 ? Math.max(1, Math.min(100, Math.round(n / all * 100))) : null);
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);

  function endLine(id){
    const line = document.getElementById('end-col'); if(!line) return;
    pct(id).then(p => { if(p == null || line.querySelector('.ps-p')) return;
      const s = document.createElement('span'); s.className = 'ps-p'; s.textContent = ' · ' + t(W.endP).replace('{p}', p); line.appendChild(s); });
  }

  // ---- stats screen ----
  async function showStats(){
    const d = load(), ec = d.ec || {}, tr = d.tier || {};
    let seen = {}; try { seen = JSON.parse(localStorage.getItem('kc-ends') || '{}') || {}; } catch(e){}
    const ids = [...new Set([...Object.keys(seen), ...Object.keys(ec)])].filter(id => typeof ENDINGS !== 'undefined' && ENDINGS[id]);
    let fav = null; Object.keys(ec).forEach(id => { if(!fav || ec[id] > ec[fav]) fav = id; });
    const rows = [
      [W.games, num(d.games||0)],
      [W.time, dur(d.ms||0)],
      [W.ends, num(d.ends||0)],
      [W.uniq, ids.length],
      [W.tiers, (tr.win||0) + ' / ' + (tr.neu||0) + ' / ' + ((tr.lose||0) + (tr.secret||0))],
      [W.msk, (d.msk||0) + ' ' + t(W.times)],
      [W.krem, (d.krem||0) + ' ' + t(W.times)],
      [W.fast, d.fast != null ? t(W.hour).replace('{h}', d.fast) : t(W.none)],
      [W.most, d.most != null ? num(d.most) : t(W.none)],
      [W.fav, fav ? title(fav) + ' (' + ec[fav] + ')' : t(W.none)],
    ].map(([k, v]) => t(k) + ': ' + v);
    if(ids.length){
      const ps = await withTimeout(Promise.all(ids.map(id => pct(id).then(p => [id, p]))), 3000);
      const rare = (ps || []).filter(x => x[1] != null).sort((a, b) => a[1] - b[1]).slice(0, 3);
      if(rare.length){ rows.push('', t(W.rare) + ':'); rare.forEach(([id, p]) => rows.push('• ' + title(id) + ', ' + t(W.rareN).replace('{p}', p))); }
    }
    present({pic:'prig', scene:'road', time: t(W.btn).replace(/^\S+\s/, ''), title: t(W.head), text: rows.join('\n'),
      buttons:[...(window.kcShowHistory ? [{html: '📜 ' + t({ru:'История забегов', uk:'Історія забігів', en:'Run history'}), fn: () => window.kcShowHistory()}] : []), {html: t(W.back), fn: () => toTitle()}]});
    const el = document.getElementById('ev-text'); if(el) el.classList.add('kc-list');
  }

  const _rt = window.renderTitle;
  window.renderTitle = function(){ const r = _rt.apply(this, arguments);
    try { const m = document.getElementById('t-menu'); if(m && !m.querySelector('.ps-btn')){ const b = document.createElement('button'); b.className = 'ps-btn'; b.textContent = t(W.btn); b.onclick = showStats; m.appendChild(b); } } catch(e){}
    return r; };
  try { if(document.getElementById('s-title').classList.contains('on')) renderTitle(); } catch(e){}
})();
