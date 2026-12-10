// ===================== In-game TEXT EDITOR (menu → «Редактор текстов») =====================
// Edits any {ru,uk,en} text and TALK lines. Changes apply live, autosave as a draft in localStorage,
// and «Сохранить в игру» writes js/gen/text_overrides.js through serve.js (POST /__save/).
(function(){
const DRAFT = 'kc-text-ovr';
const L3 = (ru, uk, en) => ({ru, uk, en});
const EUI = {
  menu: L3(`✎ Редактор текстов`, `✎ Редактор текстів`, `✎ Text editor`),
  hdr: L3(`РЕДАКТОР ТЕКСТОВ`, `РЕДАКТОР ТЕКСТІВ`, `TEXT EDITOR`),
  search: L3(`Поиск по тексту или id…`, `Пошук за текстом або id…`, `Search text or id…`),
  save: L3(`💾 Сохранить в игру`, `💾 Зберегти в гру`, `💾 Save to game`),
  exp: L3(`⬇ Экспорт`, `⬇ Експорт`, `⬇ Export`), imp: L3(`⬆ Импорт`, `⬆ Імпорт`, `⬆ Import`),
  close: L3(`✕ В меню`, `✕ У меню`, `✕ Menu`), all: L3(`все языки`, `усі мови`, `all languages`),
  changed: L3(`изменено`, `змінено`, `edited`), onlyCh: L3(`только изменённые`, `лише змінені`, `edited only`),
  preview: L3(`▶ Предпросмотр`, `▶ Попередній перегляд`, `▶ Preview`), reset: L3(`↺ вернуть`, `↺ повернути`, `↺ revert`),
  pick: L3(`Выберите слева, что редактировать. Изменения сразу видны в игре и сохраняются как черновик. Чтобы закрепить их в файлах игры, нажмите «Сохранить в игру».`,
           `Оберіть ліворуч, що редагувати. Зміни одразу видно в грі й зберігаються як чернетка. Щоб закріпити їх у файлах гри, натисніть «Зберегти в гру».`,
           `Pick something on the left. Edits apply instantly and autosave as a draft. Press "Save to game" to write them into the game files.`),
  saved: L3(`Сохранено в js/gen/text_overrides.js`, `Збережено в js/gen/text_overrides.js`, `Saved to js/gen/text_overrides.js`),
  noSrv: L3(`Сервер не принял файл. Черновик в браузере цел, нажмите «Экспорт», чтобы сохранить вручную.`, `Сервер не прийняв файл. Чернетка в браузері ціла, натисніть «Експорт».`, `Server refused. Your draft is safe in the browser, use Export.`),
  code: L3(`Часть текста этого события собирается кодом и здесь не редактируется.`, `Частина тексту цієї події збирається кодом і тут не редагується.`, `Some of this event's text is built by code and can't be edited here.`),
  back: L3(`← Назад в редактор`, `← Назад до редактора`, `← Back to editor`),
  empty: L3(`Ничего не найдено`, `Нічого не знайдено`, `Nothing found`),
};
const tt = x => x==null ? '' : typeof x==='string' ? x : (typeof x==='object' && typeof x.ru==='string') ? (x[LANG] || x.ru) : '';
const g = name => { try { return (0, eval)(name); } catch(e){ return undefined; } };

// ---------- sources ----------
const CATS = [
  {id:'ev',  nm:L3(`События`,`Події`,`Events`), src:['EVENTS']},
  {id:'end', nm:L3(`Концовки`,`Фінали`,`Endings`), src:['ENDINGS']},
  {id:'adv', nm:L3(`Советник Губа`,`Радник Губа`,`Advisor Guba`), src:['ADVISOR']},
  {id:'talk',nm:L3(`Разговоры на привалах`,`Розмови на привалах`,`Halt dialogues`), src:['TALK']},
  {id:'utk', nm:L3(`Уткин`,`Уткін`,`Utkin`), src:['UTKIN','UTK_MSK']},
  {id:'stop',nm:L3(`Действия на остановках`,`Дії на зупинках`,`Stop actions`), src:['STOPS','STAND_OPTS','ROSTOV_OPTS','MSK_OPTS','PLANS']},
  {id:'ch3', nm:L3(`Глава 3`,`Розділ 3`,`Chapter 3`), src:['CH3']},
  {id:'ach', nm:L3(`Достижения`,`Досягнення`,`Achievements`), src:['ACHIEVEMENTS']},
  {id:'ui',  nm:L3(`Интерфейс и прочее`,`Інтерфейс та інше`,`Interface & misc`), src:['UI','ROUTE','CONTACTS','CALL_UI','INTRO','TICKER','DEMANDS']},
];
const isLeaf = n => n && typeof n==='object' && !Array.isArray(n) && (() => { const d = Object.getOwnPropertyDescriptor(n,'ru'); return d && typeof d.value==='string'; })();
const isLine = n => Array.isArray(n) && n.length===4 && typeof n[0]==='string' && n[0].length<=2 && typeof n[1]==='string' && typeof n[2]==='string';
function walk(node, path, out, depth){
  if(node==null || depth>8) return;
  if(isLeaf(node)){ out.push({path, leaf:node, kind:'obj'}); return; }
  if(isLine(node)){ out.push({path, leaf:node, kind:'arr'}); return; }
  if(typeof node!=='object' || (typeof Node!=='undefined' && node instanceof Node)) return;
  for(const k of Object.keys(node)){ if(k[0]==='_') continue; const d = Object.getOwnPropertyDescriptor(node, k); if(!d || !('value' in d)) continue;
    const v = d.value; if(v && typeof v==='object') walk(v, path.concat(k), out, depth+1); }
}
function countLeaves(n){ const o = []; walk(n, [], o, 0); return o.length; }
function hasCode(n, depth){ if(!n || typeof n!=='object' || depth>4) return false; for(const k of Object.keys(n)){ const d = Object.getOwnPropertyDescriptor(n,k); if(d && typeof d.get==='function') return true; const v = d && d.value; if(typeof v==='function' && /^(run|res|text|title)$/.test(k)) return true; if(v && typeof v==='object' && hasCode(v, depth+1)) return true; } return false; }
// item = {src, ip:[steps], node, label}
function itemsOf(srcName){
  const C = srcName==='TALK' ? window.TALK : g(srcName); if(!C || typeof C!=='object') return [];
  const out = [];
  const add = (node, ip, label) => {
    if(!node || typeof node!=='object') return;
    if(!isLeaf(node) && !Array.isArray(node) && (countLeaves(node) > 36 || (srcName==='TALK' && ip.length<2)) && ip.length < 3){
      for(const k of Object.keys(node)){ const d = Object.getOwnPropertyDescriptor(node,k); if(d && d.value && typeof d.value==='object') add(d.value, ip.concat(k), label+' · '+(srcName==='TALK' && SPK[k] ? tt(SPK[k]) : k)); }
      return; }
    if(countLeaves(node)) out.push({src:srcName, ip, node, label});
  };
  if(Array.isArray(C)) C.forEach((e,i) => { const id = e && typeof e.id==='string' ? e.id : null; add(e, [id ? '#'+id : String(i)], id || (srcName+' '+i)); });
  else Object.keys(C).forEach(k => { const d = Object.getOwnPropertyDescriptor(C,k); if(d && d.value && typeof d.value==='object') add(d.value, [k], (srcName==='ROUTE'||srcName==='EVENTS'?'':srcName==='UI'?'':'')+k); });
  return out;
}
function resolve(srcName, ip){ let n = srcName==='TALK' ? window.TALK : g(srcName);
  for(const s of ip){ if(n==null) return null; n = s[0]==='#' ? (Array.isArray(n) ? n.find(e=>e && e.id===s.slice(1)) : n[s.slice(1)]) : n[s]; } return n; }
const keyOf = (src, ip, path) => [src, ip.join('/'), path.join('/')].join('|');
const LI = {ru:1, uk:2, en:3};
const getV = (f, l) => f.kind==='arr' ? f.leaf[LI[l]] : f.leaf[l];
const setV = (f, l, v) => { if(f.kind==='arr') f.leaf[LI[l]] = v; else f.leaf[l] = v; };

// ---------- overrides ----------
let OVR = {}; const ORIG = {};
function loadOvr(){ let d = {}; try { d = JSON.parse(localStorage.getItem(DRAFT)||'{}'); } catch(e){}
  OVR = Object.assign({}, window.TEXT_OVERRIDES||{}, d); }
function applyAll(){ let n = 0;
  for(const key of Object.keys(OVR)){ const [src, ips, ps] = key.split('|'); const node = resolve(src, ips ? ips.split('/') : []); if(!node) continue;
    let leaf = node; const path = ps ? ps.split('/') : []; for(const s of path){ if(leaf==null) break; leaf = leaf[s]; }
    if(!leaf) continue; const f = {leaf, kind: isLine(leaf) ? 'arr' : 'obj'}; if(f.kind==='obj' && !isLeaf(leaf)) continue;
    if(!ORIG[key]) ORIG[key] = {ru:getV(f,'ru'), uk:getV(f,'uk'), en:getV(f,'en')};
    for(const l of ['ru','uk','en']) if(typeof OVR[key][l]==='string') setV(f, l, OVR[key][l]); n++; }
  return n; }
let saveT = 0; const draft = () => { clearTimeout(saveT); saveT = setTimeout(()=>localStorage.setItem(DRAFT, JSON.stringify(OVR)), 300); };

// ---------- UI ----------
let cat = 'ev', q = '', lang = null, onlyCh = false, curItem = null, list = [];
function css(){ if(document.getElementById('ed-css')) return; const s = document.createElement('style'); s.id = 'ed-css'; s.textContent = `
#s-editor{background:#0d0b0a;color:#e8dcc4;display:none;flex-direction:column;font:14px 'PT Mono',monospace}
#s-editor.on{display:flex}
#ed-top{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;border-bottom:2px solid #6b1a10;background:#160f0c}
#ed-top h2{font:12px 'Press Start 2P',monospace;color:#e0a060;margin:0 10px 0 0}
#ed-top select,#ed-top input,#ed-top button{font:13px 'PT Mono',monospace;background:#22170f;color:#e8dcc4;border:1px solid #6b4a2a;padding:4px 8px}
#ed-top input[type=search]{flex:1;min-width:180px}
#ed-top button:hover{background:#3a2414}
#ed-top .on{background:#6b1a10;border-color:#e0a060}
#ed-st{font-size:12px;color:#9c8;margin-left:6px}
#ed-body{flex:1;display:flex;min-height:0}
#ed-list{width:34%;max-width:440px;overflow:auto;border-right:1px solid #3a2414}
#ed-list div{padding:5px 10px;border-bottom:1px solid #1f1510;cursor:pointer;font-size:13px;line-height:1.3}
#ed-list div:hover{background:#22170f}#ed-list div.sel{background:#3a1a10}
#ed-list div small{display:block;color:#8a7a68;font-size:11px}
#ed-list div.ch::before{content:'● ';color:#e0a060}
#ed-main{flex:1;overflow:auto;padding:10px 16px}
#ed-main h3{font:12px 'Press Start 2P',monospace;color:#e0a060;margin:4px 0 10px;line-height:1.5}
.ed-f{margin:0 0 12px;padding:6px 8px;border-left:3px solid #3a2414;background:#140e0b}
.ed-f.ch{border-left-color:#e0a060}
.ed-f .lab{font-size:12px;color:#c9a27a;margin-bottom:4px;display:flex;gap:8px;align-items:center}
.ed-f .lab button{font:11px 'PT Mono',monospace;background:none;border:1px solid #6b4a2a;color:#e0a060;cursor:pointer;padding:0 6px}
.ed-f .row{display:flex;gap:6px;align-items:flex-start;margin-top:3px}
.ed-f .row b{width:26px;font-size:11px;color:#8a7a68;padding-top:5px}
.ed-f textarea{flex:1;font:14px/1.4 'PT Mono',monospace;background:#0a0807;color:#f0e6d0;border:1px solid #3a2414;padding:5px 7px;resize:vertical;min-height:30px}
.ed-f textarea:focus{outline:none;border-color:#e0a060}
.ed-note{color:#8a7a68;font-size:12px;margin:0 0 10px}
.ed-pv{font:13px 'PT Mono',monospace;background:#3a1a10;color:#f0e6d0;border:1px solid #e0a060;padding:4px 10px;cursor:pointer;margin-bottom:10px}
`; document.head.appendChild(s); }
function build(){
  if(document.getElementById('s-editor')) return; css();
  const s = document.createElement('section'); s.id = 's-editor'; s.className = 'screen';
  s.innerHTML = `<div id="ed-top"><h2></h2><select id="ed-cat"></select><input id="ed-q" type="search"><span id="ed-langs"></span>
    <label style="font-size:12px"><input type="checkbox" id="ed-only"> <span id="ed-onlyL"></span></label>
    <button id="ed-save"></button><button id="ed-exp"></button><button id="ed-imp"></button><button id="ed-close"></button><span id="ed-st"></span></div>
    <div id="ed-body"><div id="ed-list"></div><div id="ed-main"></div></div>`;
  (document.getElementById('stage') || document.body).appendChild(s);
  const $e = id => document.getElementById(id);
  $e('ed-cat').onchange = e => { cat = e.target.value; curItem = null; refresh(); };
  $e('ed-q').oninput = e => { q = e.target.value.trim().toLowerCase(); refreshList(); };
  $e('ed-only').onchange = e => { onlyCh = e.target.checked; refreshList(); };
  $e('ed-save').onclick = saveFile; $e('ed-exp').onclick = exportJson; $e('ed-imp').onclick = importJson;
  $e('ed-close').onclick = () => { show('title'); renderTitle(); };
}
function labels(){ const $e = id => document.getElementById(id);
  document.querySelector('#ed-top h2').textContent = tt(EUI.hdr);
  $e('ed-cat').innerHTML = CATS.map(c=>`<option value="${c.id}"${c.id===cat?' selected':''}>${tt(c.nm)}</option>`).join('');
  $e('ed-q').placeholder = tt(EUI.search); $e('ed-onlyL').textContent = tt(EUI.onlyCh);
  $e('ed-save').textContent = tt(EUI.save); $e('ed-exp').textContent = tt(EUI.exp); $e('ed-imp').textContent = tt(EUI.imp); $e('ed-close').textContent = tt(EUI.close);
  const L = $e('ed-langs'); L.innerHTML = '';
  [['ru','RU'],['uk','UA'],['en','EN'],[null,tt(EUI.all)]].forEach(([k,n]) => { const b = document.createElement('button'); b.textContent = n; b.className = lang===k ? 'on' : '';
    b.onclick = () => { lang = k; labels(); if(curItem) openItem(curItem); }; L.appendChild(b); });
  status();
}
function status(){ const n = Object.keys(OVR).length; const el = document.getElementById('ed-st'); if(el) el.textContent = `${tt(EUI.changed)}: ${n}`; }
function fieldsOf(it){ const o = []; walk(it.node, [], o, 0); return o; }
function itemChanged(it){ const p = keyOf(it.src, it.ip, []).slice(0,-0); const pre = it.src+'|'+it.ip.join('/')+'|'; return Object.keys(OVR).some(k=>k.startsWith(pre)); }
function blob(it){ if(it._b) return it._b; return it._b = (it.label+' '+fieldsOf(it).map(f=>[getV(f,'ru'),getV(f,'uk'),getV(f,'en')].join(' ')).join(' ')).toLowerCase(); }
function refresh(){ const c = CATS.find(x=>x.id===cat); list = []; c.src.forEach(sn => list.push(...itemsOf(sn))); labels(); refreshList(); renderMain(); }
function refreshList(){
  const box = document.getElementById('ed-list'); box.innerHTML = '';
  const shown = list.filter(it => (!q || blob(it).includes(q)) && (!onlyCh || itemChanged(it)));
  if(!shown.length){ box.innerHTML = `<div style="cursor:default;color:#8a7a68">${tt(EUI.empty)}</div>`; return; }
  shown.slice(0, 600).forEach(it => { const d = document.createElement('div'); const n = it.node;
    const title = tt(n && n.title) || (fieldsOf(it)[0] ? (getV(fieldsOf(it)[0], LANG) || '') : '');
    d.innerHTML = `${esc(title.slice(0,70)) || esc(it.label)}<small>${esc(it.label)}</small>`;
    if(itemChanged(it)) d.classList.add('ch'); if(curItem && curItem.src===it.src && curItem.ip.join('/')===it.ip.join('/')) d.classList.add('sel');
    d.onclick = () => { curItem = it; openItem(it); box.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel')); d.classList.add('sel'); };
    box.appendChild(d); });
}
const esc = s => String(s).replace(/[&<>]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const NAMES = {title:L3(`Заголовок`,`Заголовок`,`Title`), text:L3(`Текст`,`Текст`,`Text`), t:L3(`Кнопка`,`Кнопка`,`Button`), h:L3(`Подсказка`,`Підказка`,`Hint`),
  res:L3(`Результат`,`Результат`,`Result`), why:L3(`Почему так`,`Чому так`,`Why`), d:L3(`Описание`,`Опис`,`Description`), nm:L3(`Название`,`Назва`,`Name`),
  adv:L3(`Совет`,`Порада`,`Advice`), sub:L3(`Подпись`,`Підпис`,`Caption`), ch:L3(`Вариант`,`Варіант`,`Choice`), epi:L3(`Эпилог`,`Епілог`,`Epilogue`)};
const SPK = {p:L3(`Вы`,`Ви`,`You`), g:L3(`Губа`,`Губа`,`Guba`), u:L3(`Уткин`,`Уткін`,`Utkin`), c:L3(`Чат`,`Чат`,`Chat`)};
function fieldLabel(f){ const parts = []; const p = f.path;
  for(let i=0;i<p.length;i++){ const k = p[i];
    if(k==='ch' && /^\d+$/.test(p[i+1]||'')){ parts.push(`${tt(NAMES.ch)} ${+p[i+1]+1}`); i++; continue; }
    parts.push(NAMES[k] ? tt(NAMES[k]) : /^\d+$/.test(k) ? '#'+(+k+1) : k); }
  if(f.kind==='arr') parts.push(tt(SPK[f.leaf[0]]) || f.leaf[0]);
  return parts.join(' · ') || tt(NAMES.text); }
function openItem(it){ curItem = it; renderMain(); }
function renderMain(){
  const M = document.getElementById('ed-main'); M.innerHTML = '';
  if(!curItem){ M.innerHTML = `<p class="ed-note" style="font-size:14px;max-width:640px">${tt(EUI.pick)}</p>`; return; }
  const it = curItem, n = it.node; const h = document.createElement('h3'); h.textContent = (tt(n && n.title) || it.label) + '  ·  ' + it.label; M.appendChild(h);
  if(['EVENTS','ENDINGS','TALK','CH3'].includes(it.src) || (n && n.title && n.text)){ const pv = document.createElement('button'); pv.className = 'ed-pv'; pv.textContent = tt(EUI.preview); pv.onclick = () => preview(it); M.appendChild(pv); }
  if(hasCode(n, 0)){ const p = document.createElement('p'); p.className = 'ed-note'; p.textContent = tt(EUI.code); M.appendChild(p); }
  fieldsOf(it).forEach(f => {
    const key = keyOf(it.src, it.ip, f.path); const box = document.createElement('div'); box.className = 'ed-f' + (OVR[key] ? ' ch' : '');
    const lab = document.createElement('div'); lab.className = 'lab'; lab.innerHTML = `<span>${esc(fieldLabel(f))}</span>`;
    const rb = document.createElement('button'); rb.textContent = tt(EUI.reset); rb.style.display = OVR[key] ? '' : 'none';
    rb.onclick = () => { const o = ORIG[key]; if(o) for(const l of ['ru','uk','en']) setV(f, l, o[l]); delete OVR[key]; draft(); status(); it._b = null; renderMain(); refreshList(); };
    lab.appendChild(rb); box.appendChild(lab);
    (lang ? [lang] : ['ru','uk','en']).forEach(l => {
      const row = document.createElement('div'); row.className = 'row'; const ta = document.createElement('textarea'); ta.value = getV(f, l) || '';
      const fit = () => { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight+2)+'px'; };
      ta.oninput = () => { if(!ORIG[key]) ORIG[key] = {ru:getV(f,'ru'), uk:getV(f,'uk'), en:getV(f,'en')};
        setV(f, l, ta.value); const o = ORIG[key]; const cur = {ru:getV(f,'ru'), uk:getV(f,'uk'), en:getV(f,'en')};
        const diff = {}; for(const x of ['ru','uk','en']) if(cur[x]!==o[x]) diff[x] = cur[x];
        if(Object.keys(diff).length) OVR[key] = diff; else delete OVR[key];
        box.classList.toggle('ch', !!OVR[key]); rb.style.display = OVR[key] ? '' : 'none'; it._b = null; draft(); status(); fit(); };
      row.innerHTML = `<b>${l==='uk'?'UA':l.toUpperCase()}</b>`; row.appendChild(ta); box.appendChild(row); setTimeout(fit, 0); });
    M.appendChild(box); });
}
function preview(it){
  const n = it.node; let title = tt(n.title) || it.label, text = tt(n.text) || '', btns = [];
  if(it.src==='TALK'){ const lines = fieldsOf(it).map(f => `${tt(SPK[f.leaf[0]])}: ${getV(f, LANG)}`); text = lines.join('\n'); title = it.label.toUpperCase(); }
  if(!text) text = tt(n.why) || tt(n.epi) || tt(n.d) || '';
  if(Array.isArray(n.ch)) n.ch.forEach(c => btns.push({html:`<b>${esc(tt(c.t))}</b>${c.h ? `<br><small>${esc(tt(c.h))}</small>` : ''}`, fn:back}));
  btns.push({html:tt(EUI.back), fn:back});
  const pic = typeof n.pic==='string' && hasPic(n.pic) ? n.pic : (it.src==='TALK' ? (it.ip.join('/').endsWith('/u') ? 'utkin' : 'guba') : null);
  present({pic, scene:'road', time:'✎ ' + it.label, title, text, buttons:btns});
}
function back(){ show('editor'); }
function payload(){ return 'window.TEXT_OVERRIDES = ' + JSON.stringify(OVR, null, 1) + ';\n'; }
async function saveFile(){ const st = document.getElementById('ed-st');
  try { const r = await fetch('/__save/text_overrides.js', {method:'POST', body:payload()}); if(!r.ok) throw 0; window.TEXT_OVERRIDES = JSON.parse(JSON.stringify(OVR)); st.textContent = tt(EUI.saved); }
  catch(e){ st.textContent = tt(EUI.noSrv); } setTimeout(status, 4000); }
function exportJson(){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([payload()], {type:'text/javascript'})); a.download = 'text_overrides.js'; a.click(); }
function importJson(){ const i = document.createElement('input'); i.type = 'file'; i.accept = '.js,.json';
  i.onchange = () => { const f = i.files[0]; if(!f) return; f.text().then(t => { try { const j = JSON.parse(t.replace(/^[^{]*/, '').replace(/;\s*$/, '')); Object.assign(OVR, j); applyAll(); draft(); refresh(); } catch(e){ alert('JSON?'); } }); }; i.click(); }
function openEditor(){ build(); show('editor'); refresh(); }
window.openEditor = openEditor;

// apply saved texts at load
loadOvr(); try { applyAll(); } catch(e){ console.warn('text overrides', e); }

// menu button: hidden for now (client request). Open with F8, or add ?editor to the URL to show the button.
const SHOW_BTN = /[?&]editor\b/.test(location.search);
document.addEventListener('keydown', e => { if(e.key==='F8'){ e.preventDefault(); openEditor(); } });
const _rt = renderTitle;
renderTitle = function(){ const r = _rt.apply(this, arguments);
  try { const m = document.getElementById('t-menu'); if(SHOW_BTN && m && !m.querySelector('.ed-btn')){ const b = document.createElement('button'); b.className = 'ed-btn'; b.textContent = tt(EUI.menu); b.onclick = openEditor; m.appendChild(b); } } catch(e){}
  return r; };
if(document.getElementById('s-title') && document.getElementById('s-title').classList.contains('on')) renderTitle();
})();
