// Site chrome: fullscreen toggle, author credit, donate link.
const DONATE = { tg: 'https://t.me/tribute/app?startapp=dW7i', web: 'https://web.tribute.tg/d/W7i' };
const AUTHOR_TG = 'gogdbl', STUDIO_TG = 'gogdblf';
(function(){
  const L = o => (typeof T === 'function' ? T(o) : o.ru);
  const S_ = {
    fs:  {ru:'Полный экран', uk:'Повний екран', en:'Fullscreen'},
    by:  {ru:'автор', uk:'автор', en:'by'},
    st:  {ru:'канал студии', uk:'канал студії', en:'studio channel'},
    don: {ru:'♥ Поддержать автора', uk:'♥ Підтримати автора', en:'♥ Support the author'},
    dtg: {ru:'Через Telegram Tribute', uk:'Через Telegram Tribute', en:'Via Telegram Tribute'},
    dweb:{ru:'Через сайт Tribute', uk:'Через сайт Tribute', en:'Via Tribute website'},
    menu:{ru:'В меню', uk:'У меню', en:'Main menu'},
  };
  function fsOn(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fsToggle(){
    try {
      if(fsOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { const el = document.documentElement; (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
    } catch(e){}
  }
  function toMenu(){
    try { if(typeof S !== 'undefined' && S && !S.end && typeof save === 'function') save(); } catch(e){}
    try { if(typeof renderTitle === 'function') renderTitle(); if(typeof show === 'function') show('title'); } catch(e){}
  }
  function build(){
    if(!document.getElementById('fs-btn')){
      const b = document.createElement('button'); b.id = 'fs-btn'; b.textContent = '⛶';
      b.onclick = e => { e.stopPropagation(); fsToggle(); }; document.body.appendChild(b);
    }
    if(!document.getElementById('menu-btn')){
      const h = document.createElement('button'); h.id = 'menu-btn'; h.textContent = '⌂';
      h.onclick = e => { e.stopPropagation(); toMenu(); }; document.body.appendChild(h);
    }
    const hb = document.getElementById('menu-btn'); if(hb) hb.title = L(S_.menu);
    const m = document.getElementById('t-menu');
    if(m && !m.querySelector('.don-b')){
      const d = document.createElement('button'); d.className = 'don-b'; d.textContent = L(S_.don);
      const sub = document.createElement('div'); sub.className = 'don-sub'; sub.hidden = true;
      [['dtg', DONATE.tg], ['dweb', DONATE.web]].forEach(([k, u]) => {
        const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = L(S_[k]); sub.appendChild(a); });
      d.onclick = () => { sub.hidden = !sub.hidden; };
      const btns = [...m.children], cont = btns[1] && localStorage.getItem(typeof SAVE !== 'undefined' ? SAVE : '') ? btns[1] : btns[0];
      if(cont && cont.nextSibling){ m.insertBefore(sub, cont.nextSibling); m.insertBefore(d, sub); } else { m.appendChild(d); m.appendChild(sub); }
    }
    const box = document.querySelector('#s-title .title-box'); if(!box) return;
    let c = document.getElementById('t-credit');
    if(!c){ c = document.createElement('div'); c.id = 't-credit'; box.appendChild(c); }
    c.innerHTML = '';
    const a = document.createElement('a'); a.href = 'https://t.me/' + AUTHOR_TG; a.target = '_blank'; a.rel = 'noopener';
    a.className = 'tg'; a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#2aabee"/><path d="M5.4 11.8l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.3-.1l-6.7 4.2-2.9-.9c-.6-.2-.6-.6.1-.9z" fill="#fff"/></svg><span>' + L(S_.by) + ' @' + AUTHOR_TG + '</span>'; c.appendChild(a);
    const a2 = a.cloneNode(true); a2.href = 'https://t.me/' + STUDIO_TG; a2.querySelector('span').textContent = L(S_.st) + ' @' + STUDIO_TG; c.appendChild(a2);
    const fb = document.getElementById('fs-btn'); if(fb) fb.title = L(S_.fs) + ' (F)';
  }
  document.addEventListener('keydown', e => {
    const t = e.target && e.target.tagName; if(t === 'INPUT' || t === 'TEXTAREA') return;
    if((e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') && !e.ctrlKey && !e.metaKey && !e.altKey) fsToggle();
  });
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  // rebuild on language change / title redraw
  const _old = window.renderTitle; if(typeof _old === 'function') window.renderTitle = function(){ const r = _old.apply(this, arguments); build(); return r; };
  window.siteBuild = build;
})();

// ---- Title screen: slideshow of real pixelized photos of the column (Rostov, 24 June 2023) ----
(function(){
  if(typeof drawTitle !== 'function') return;
  const road = drawTitle, KEYS = ['tankflowers','youth','tanks','hug'], DUR = 7000, FADE = 1200, imgs = {};
  function img(k){ if(typeof SCENES === 'undefined' || !SCENES[k]) return null; if(!imgs[k]){ const i = new Image(); i.src = SCENES[k]; imgs[k] = i; } return imgs[k]; }
  function blit(g, im, W, H, u, dir){
    const z = 1.04 + 0.08*u, w = W*z, h = H*z, ox = (W - w)*(dir ? u : 1-u), oy = (H - h)*0.5;
    g.drawImage(im, Math.round(ox), Math.round(oy), Math.round(w), Math.round(h));
  }
  let t0 = null;
  drawTitle = function(cv, t, game){
    if(game) return road(cv, t, true);
    const list = KEYS.map(img).filter(i => i && i.complete && i.width);
    if(!list.length) return road(cv, t, false);
    if(t0 === null) t0 = t;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.imageSmoothingEnabled = false;
    const e = t - t0, n = Math.floor(e / DUR), u = (e % DUR) / DUR, a = list[n % list.length], b = list[(n+1) % list.length];
    g.globalAlpha = 1; blit(g, a, W, H, u, n % 2);
    const f = (e % DUR) - (DUR - FADE);
    if(f > 0 && list.length > 1){ g.globalAlpha = f / FADE; blit(g, b, W, H, 0, (n+1) % 2); g.globalAlpha = 1; }
    // keep the menu readable: dark on the left, light vignette elsewhere
    const gr = g.createLinearGradient(0, 0, W*0.62, 0);
    gr.addColorStop(0, 'rgba(10,8,6,.82)'); gr.addColorStop(0.55, 'rgba(10,8,6,.45)'); gr.addColorStop(1, 'rgba(10,8,6,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(10,8,6,.25)'; g.fillRect(0, H-14, W, 14);
  };
})();
