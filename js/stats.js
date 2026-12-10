// Anonymous play stats via GoatCounter (no cookies, no personal data). Only counts on the public site.
(function(){
  if(!/github\.io$/.test(location.hostname)) return;
  const s = document.createElement('script'); s.async = true; s.src = '//gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://kitchencoup.goatcounter.com/count'); document.head.appendChild(s);
  const u = document.createElement('script'); u.defer = true; u.src = 'https://cloud.umami.is/script.js';
  u.setAttribute('data-website-id', '08d0ab71-884a-426c-a85c-3b2cad223357'); document.head.appendChild(u);
  const uq = [];
  u.onload = () => { while(uq.length) uq.shift()(); };
  const q = [];
  function ev(path, title){
    if(window.__autoplay) return;
    const send = () => { try { window.goatcounter.count({path: path, title: title || path, event: true}); } catch(e){} };
    if(window.goatcounter && window.goatcounter.count) send(); else q.push(send);
    const us = () => { try { window.umami.track(title || path); } catch(e){} };
    if(window.umami && window.umami.track) us(); else uq.push(us);
  }
  s.onload = () => { while(q.length) q.shift()(); };
  const lang = () => (typeof LANG !== 'undefined' ? LANG : 'ru');
  function wrap(name, fn){ const old = window[name]; if(typeof old !== 'function') return;
    window[name] = function(){ try { fn.apply(this, arguments); } catch(e){} return old.apply(this, arguments); }; }
  wrap('newGame', () => ev('new-game-' + lang(), 'Новая игра (' + lang() + ')'));
  wrap('finish', id => { if(!id) return; let t = id; try { t = T(ENDINGS[id].title) || id; } catch(e){} ev('ending-' + id, 'Концовка: ' + t); });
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
    else if(a.classList.contains('tg')) ev('author-tg', 'Клик на автора (Telegram)');
    else ev('donate-' + (a.href.indexOf('t.me') >= 0 ? 'tg' : 'web'), 'Донат: ' + a.textContent);
  }, true);
})();
