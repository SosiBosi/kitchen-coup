// Anonymous play stats via GoatCounter (no cookies, no personal data). Only counts on the public site.
(function(){
  if(/^(localhost|127\.|\[::1\]|$)/.test(location.hostname) || location.protocol === 'file:') return;
  const s = document.createElement('script'); s.async = true; s.src = '//gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://kitchencoup.goatcounter.com/count'); document.head.appendChild(s);
  const u = document.createElement('script'); u.defer = true; u.src = 'https://cloud.umami.is/script.js';
  u.setAttribute('data-website-id', '08d0ab71-884a-426c-a85c-3b2cad223357'); document.head.appendChild(u);
  const uq = [];
  u.onload = () => { while(uq.length) uq.shift()(); };
  const q = [];
  function ev(path, title, data){
    if(window.__autoplay) return;
    const send = () => { try { window.goatcounter.count({path: path, title: title || path, event: true}); } catch(e){} };
    if(window.goatcounter && window.goatcounter.count) send(); else q.push(send);
    const us = () => { try { const d = Object.assign({lang: lang()}, data || {}); window.umami.track(title || path, d); } catch(e){} };
    if(window.umami && window.umami.track) us(); else uq.push(us);
  }
  s.onload = () => { while(q.length) q.shift()(); };
  const lang = () => (typeof LANG !== 'undefined' ? LANG : 'ru');
  function wrap(name, fn){ const old = window[name]; if(typeof old !== 'function') return;
    window[name] = function(){ try { fn.apply(this, arguments); } catch(e){} return old.apply(this, arguments); }; }
  const LN = {ru:'русский', uk:'українська', en:'english'};
  const chap = () => (S && (S.k3 ? 'После Кремля' : S.ch3 ? 'Глава 3' : S.msk ? 'Штурм Москвы' : 'Марш')) || '?';
  let t0 = 0;
  wrap('newGame', () => { t0 = Date.now(); ev('new-game-' + lang(), 'Новая игра (' + (LN[lang()]||lang()) + ')'); });
  wrap('finish', id => { if(!id || (S && S.end === id)) return; let t = id, tier = '';
    try { const ru = ENDINGS[id].title; t = (ru && ru.ru) || T(ru) || id; tier = ENDINGS[id].tier; } catch(e){}
    const mins = t0 ? Math.round((Date.now() - t0) / 60000) : null;
    ev('ending-' + id, 'Концовка: ' + t, {ending: t, id: id, tier: tier, chapter: chap(), minutes: mins, hour: S && S.hour});
    ev('ending-any-' + lang(), 'Дошёл до концовки (' + (LN[lang()]||lang()) + ')', {ending: t}); });
  wrap('contGame', () => ev('continue', 'Продолжить сохранение'));
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#t-langs button, .langs button');
    if(b) setTimeout(() => ev('lang-' + lang(), 'Выбрал язык: ' + (LN[lang()]||lang())), 0); }, true);
  // chapters: report once per game when the state first appears
  setInterval(() => {
    try {
      if(typeof S === 'undefined' || !S || window.__autoplay) return;
      const F = S.flags || (S.flags = {});
      if(S.msk && !F._stM){ F._stM = 1; ev('chapter-moscow', 'Глава: штурм Москвы'); }
      if(S.k3 && !F._stK){ F._stK = 1; ev('chapter-kremlin', 'Глава: После Кремля'); }
      if(S.ch3 && !F._stB){ F._stB = 1; ev('chapter-3', 'Глава 3 (после сделки)'); }
    } catch(e){}
  }, 3000);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.don-sub a, .don-b, #t-credit a.tg');
    if(!a) return;
    if(a.classList.contains('don-b')) ev('donate-open', 'Донат: открыл выбор');
    else if(a.classList.contains('tg')) { if(/gogdblf/.test(a.href)) ev('studio-tg', 'Клик на канал студии (Telegram)'); else ev('author-tg', 'Клик на автора (Telegram)'); }
    else ev('donate-' + (a.href.indexOf('t.me') >= 0 ? 'tg' : 'web'), 'Донат: ' + a.textContent);
  }, true);
  try { if(document.getElementById("s-title").classList.contains("on")) renderTitle(); } catch(e){}
})();
