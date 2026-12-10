// ===================== Guba's storyline: «Губа в эфире», HQ moments, stream chat overlay, ending guba_stream =====================
// Own counters in S.flags: gubaTrust (starts 0, +/-), gubaStream (how many times Guba streamed what you allowed), gm_* (moments seen).
// Also nudges the old meters S.guba / S.utk from utkin_line.js if they exist.
// Events: gs_rostov, gs_road, gs_moscow (streams); gm_mum, gm_opinion, gm_utk_arg, gm_fear, gm_donation, gm_radio,
//   gm_horror, gm_face, gm_sleep, gm_twitch (personal moments). Ending: guba_stream (secret), reached from x_msk_air or x_msk_throne.
// Chat overlay: key C toggles, localStorage 'kc-chat' ('0' = off). Never shown during window.__autoplay.
(function(){
if(typeof EVENTS === 'undefined' || typeof ENDINGS === 'undefined' || typeof tx !== 'function') return;

const t3 = (ru, uk, en) => T(tx(ru, uk, en));
const trust = () => (S && S.flags.gubaTrust) || 0;
const streams = () => (S && S.flags.gubaStream) || 0;
const gT = d => { S.flags.gubaTrust = (S.flags.gubaTrust || 0) + d;
  if(S.guba != null) S.guba = clamp(S.guba + d*4, 0, 100); };
const uT = d => { if(S.utk != null) S.utk = clamp(S.utk + d, 0, 100); };
const gStream = () => { S.flags.gubaStream = (S.flags.gubaStream || 0) + 1; };
const fwd = S => S.dir > 0 && !S.ch2 && !S.msk && !S.end;
const calm = S => !S.msk && !S.end && (!S.flags.gmLast || S.hour - S.flags.gmLast >= 2 || S.hour < S.flags.gmLast);
const night = () => { const hh = (START_HOUR + S.hour) % 24; return hh >= 22 || hh < 5; };
const gPic = () => (typeof hasPic === 'function' && hasPic('guba')) ? 'guba' : 'prig@phone';
const E = o => { Object.defineProperty(o, 'pic', {get:gPic, enumerable:true}); return o; };

const W = {up:tx(`Губа одобрит`, `Губа схвалить`, `Guba approves`), dn:tx(`Губа обидится`, `Губа образиться`, `Guba will sulk`)};
// choice wrapper: trust change (+ spoken hint), optional extra effect
function C(c, dt, extra){
  const h0 = c.h, tag = dt > 0 ? W.up : dt < 0 ? W.dn : null;
  const j = L => [h0 ? (h0[L] || h0.ru) : '', tag ? tag[L] : ''].filter(Boolean).join('. ');
  const r0 = c.run;
  return Object.assign({}, c, {h:{get ru(){ return j('ru'); }, get uk(){ return j('uk'); }, get en(){ return j('en'); }},
    run:()=>{ gT(dt); if(extra) extra(); S.flags.gmLast = S.hour; return r0 ? r0() : ''; }});
}

// ===================== stream chat overlay =====================
const GC = {on: localStorage.getItem('kc-chat') !== '0', n:0, last:-9, box:null, timers:[]};
const NICK_COL = ['#e0a040', '#8fc46a', '#6f93c9', '#d8b84a', '#d0533a', '#b58be0'];
const nickCol = n => NICK_COL[[...n].reduce((a,c)=>a + c.charCodeAt(0), 0) % NICK_COL.length];
const M = (nick, ru, uk, en) => ({nick, m:{ru, uk, en}});
function chatBox(){ if(GC.box) return GC.box; const b = document.createElement('div'); b.id = 'gchat'; b.setAttribute('aria-hidden', 'true');
  document.body.appendChild(b); GC.box = b; return b; }
function clearTimers(){ GC.timers.forEach(clearTimeout); GC.timers = []; }
function hideChat(){ clearTimers(); if(GC.box) GC.box.classList.remove('on'); }
// A reaction: pick ~5 lines from a pool (kept in order, so the chat "develops"), mix in 1 generic reaction, show one by one.
const ILY = {nick:{ru:`ильяс`, uk:`ільяс`, en:`ilyas`}, m:{ru:`передай привет ильясу из нефтеюганска`, uk:`передай привіт Ільясу з Нефтеюганська`, en:`say hi to Ilyas from Nefteyugansk`}};

// realistic random nicks: placeholder nicks in pools are swapped for these at display time, no repeats within a burst
const FAKE = new Set(['бабушка_губы','стас_водитель','тётя_Люда','wifi_нк','zolik_07','золик_из_нк']);
const MODN = new Set(['мод_Валера']);
const NICKS = ['dimon_1337','sanya228','kotletka_pure','vovan_nkz','tyoma_xd','lexa_zxc','baton_rus','ne_spi_ustal','pelmen4ik','mishanya_08','kirill_kek','pivo_s_vobloi','sleepy_artyom','denchik_rofl','grisha_vpn','nikita2007','sonya_kitty','lizka_meow','polina_ne_spit','shawarma_enjoyer','krot_v_shapke','vasya_bez_wifi','goga_xdd','artemka_pro','borsch_lover','no_name_42','marat_kzn','ruslan_ekb','olezhka_spb','sibiryak_42','ugol_kuzbass','egorka_ttv','bulochka_s_makom','chill_guy_rus','fedya_fps','toxic_tima','nastya_lol','vlad_on_shift','sasha_ne_sasha','kefir_1l','dobryi_vecher22','lenivets_max','garik_nk','zhora_s_raiona','alina_xo','kostya_vnature','batonchik99','tapok_v_dele'];
const MODS = ['tihiy_dima','sergey_nk','nochnoy_dozor'];
function nickFor(l, used){
  const raw = typeof l.nick === 'string' ? l.nick : null;
  const fromList = (list) => { const free = list.filter(n => !used.has(n)); const n = (free.length ? free : list)[Math.floor(Math.random() * (free.length ? free : list).length)]; used.add(n); return n; };
  if(raw && MODN.has(raw)) return {n: fromList(MODS), mod: true};
  if(raw && (FAKE.has(raw) || used.has(raw))) return {n: fromList(NICKS)};
  const n = T(l.nick); used.add(n); return {n};
}
function pickLines(pool){
  const idx = pool.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 4 + (Math.random() < .5 ? 1 : 0)).sort((a, b) => a - b);
  const out = idx.map(i => pool[i]);
  const g = GEN[Math.floor(Math.random() * GEN.length)];
  out.splice(1 + Math.floor(Math.random() * out.length), 0, g);
  return out;
}
function burst(src, force){
  if(!GC.on || window.__autoplay || !S || !src || !src.length) return;
  if(!force && GC.n - GC.last < 3) return;
  GC.last = GC.n;
  const F = S.flags; F.gcb = (F.gcb || 0) + 1;
  if(!F.ilyAt) F.ilyAt = [2 + Math.floor(Math.random() * 3), 5 + Math.floor(Math.random() * 4)];
  let lines = pickLines(src);
  if(F.gcb === 1 || F.gcb === F.ilyAt[0] || F.gcb === F.ilyAt[1]) lines.splice(F.gcb === 1 ? 1 : 1 + Math.floor(Math.random() * lines.length), 0, ILY);
  const b = chatBox(); clearTimers(); b.innerHTML = ''; b.classList.add('on');
  let t = 400; const used = new Set();
  lines = lines.map(l => (l === ILY ? {l, nk:T(ILY.nick)} : (r => ({l, nk:r.n, mod:r.mod}))(nickFor(l, used))));
  lines.forEach(({l, nk: nk0, mod}) => { t += 700 + Math.random() * 600;
    GC.timers.push(setTimeout(() => {
      const d = document.createElement('div'); d.className = 'gc-l';
      const nk = nk0, n = document.createElement('b'); n.textContent = (mod ? '⚔ ' : '') + nk + ': '; n.style.color = nickCol(nk);
      d.appendChild(n); d.appendChild(document.createTextNode(T(l.m))); b.appendChild(d);
      while(b.children.length > 6) b.removeChild(b.firstChild); }, t)); });
  GC.timers.push(setTimeout(hideChat, t + 5000));
}
function toggleChat(){
  GC.on = !GC.on; localStorage.setItem('kc-chat', GC.on ? '1' : '0');
  if(!GC.on){ hideChat(); return; }
  if(window.__autoplay) return;
  const b = chatBox(); clearTimers(); b.innerHTML = ''; b.classList.add('on');
  const d = document.createElement('div'); d.className = 'gc-l'; d.style.opacity = '.7'; d.textContent = t3(`чат включён (C)`, `чат увімкнено (C)`, `chat on (C)`); b.appendChild(d);
  GC.timers.push(setTimeout(hideChat, 2200));
}
document.addEventListener('keydown', e => {
  const tg = e.target && e.target.tagName; if(tg === 'INPUT' || tg === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.key === 'c' || e.key === 'C' || e.key === 'с' || e.key === 'С') toggleChat();
});

// what the chat says at key moments (after your choice). Each pool = ~8-10 lines in rough order of a developing chat; a burst takes a random subset.
const X = (nick, s) => M(nick, s, s, s);
const GEN = [ M(`стас_водитель`, `похуй`, `та пофіг`, `idc`), M(`zolik_07`, `похуй похуй похуй`, `пофіг пофіг`, `dont care lol`), M(`wifi_нк`, `ебать`, `ох бляха`, `holy shit`), M(`тётя_Люда`, `пиздец`, `капець`, `fucked`), M(`zolik_07`, `бля ору`, `бляха ору`, `lmao fuck`), M(`стас_водитель`, `нихуя себе`, `нічого собі`, `no fucking way`), M(`мод_Валера`, `чат, без мата. ладно, с матом`, `чат, без мату. добре, з матом`, `chat, no swearing. fine, swear`), M(`тётя_Люда`, `харош`, `харош`, `based`), M(`zolik_07`, `оценил`, `оцінив`, `noted`), M(`стас_водитель`, `ну показал и показал`, `ну показав і показав`, `ok and?`), M(`wifi_нк`, `И КАК?`, `І ЯК?`, `AND?`), M(`zolik_07`, `уф`, `уф`, `oof`), M(`тётя_Люда`, `в кураж вошли`, `увійшли в кураж`, `theyre cooking`), M(`мод_Валера`, `ЛЮДИ ЩА БУДЕТ`, `ЛЮДИ ЗАРАЗ БУДЕ`, `CHAT ITS HAPPENING`), X(`стас_водитель`, `рип`),X(`zolik_07`, `KEKW`), X(`wifi_нк`, `?`), X(`strogo`, `Pog`), X(`стас_водитель`, `F`), M(`тётя_Люда`, `ору`, `ору`, `lol`), X(`stintik`, `Sadge`), X(`strogo`, `monkaW`), X(`zolik_07`, `Clap`),
  X(`wifi_нк`, `ЗАЗАХАХА`), X(`zolik_07`, `ХВХВХХАХА`), X(`стас_водитель`, `xdd xdd`), X(`sasavot`, `KEKW KEKW KEKW`), X(`мод_Валера`, `+`), X(`wifi_нк`, `+++`), X(`тётя_Люда`, `я`), X(`zolik_07`, `уже`),
  M(`стас_водитель`, `и чё`, `і шо`, `and so`), M(`wifi_нк`, `чиво`, `чиво`, `wat`), M(`zolik_07`, `факт`, `факт`, `fact`), M(`тётя_Люда`, `пфф`, `пфф`, `pff`), M(`wifi_нк`, `ну да`, `ну да`, `yeah sure`), M(`zolik_07`, `хорош`, `хорош`, `nice one`), X(`strogo`, `Sadge Sadge Sadge`), X(`stintik`, `Pog Pog Pog`)];
const POOL = {
  open: [
    M(`sasavot`, `хесус в эфире, всем привет`, `хесус в ефірі, всім привіт`, `hesus is live, hi everyone`),
    M(`zolik_07`, `а что за колонна на фоне?`, `а що за колона на фоні?`, `what's the convoy in the background?`),
    M(`мод_Валера`, `без спойлеров, чат`, `без спойлерів, чат`, `no spoilers chat`),
    M(`stintik`, `сейчас скажет, что не политика`, `зараз скаже, що не політика`, `he'll say it's not politics in 3, 2`),
    M(`wifi_нк`, `звук есть, картинка в пыли`, `звук є, картинка в пилюці`, `sound's fine, picture's dusty`),
    M(`strogo`, `шеф в кадре, NOTED`, `шеф у кадрі, NOTED`, `the boss is in frame NOTED`),
    M(`тётя_Люда`, `у вас там экскурсия или как`, `у вас там екскурсія чи як`, `is this a tour or what`),
    M(`бабушка_губы`, `Лёша, ты хоть поел?`, `Льоша, ти хоч поїв?`, `Lyosha did you even eat?`),
    M(`стас_водитель`, `солярку не забыли?`, `солярку не забули?`, `did anyone bring diesel?`)],
  x_heli0: [
    M(`стас_водитель`, `тишина в эфире, это плохо`, `тиша в ефірі, це погано`, `radio silence is never good`),
    M(`мод_Валера`, `камеру вверх не наводим`, `камеру вгору не наводимо`, `don't point the camera up`),
    M(`strogo`, `monkaW monkaW monkaW`, `monkaW monkaW monkaW`, `monkaW monkaW monkaW`),
    M(`zolik_07`, `хесус пригнись +++`, `хесус пригнись +++`, `hesus duck +++`),
    M(`wifi_нк`, `лаги или дым? чиво`, `лаги чи дим? чиво`, `lag or smoke? wat`),
    M(`sasavot`, `ЕБАТЬ ГРОМКО`, `БЛЯХА ГУЧНО`, `HOLY SHIT LOUD`),
    M(`бабушка_губы`, `Лёша, зайди в машину`, `Льоша, зайди в машину`, `Lyosha get in the car`),
    M(`тётя_Люда`, `я борщ уронила от этого звука`, `я борщ впустила від цього звуку`, `I dropped my borscht at that sound`)],
  x_heli1: [
    M(`тётя_Люда`, `люди с чаем? ору`, `люди з чаєм? ору`, `people with tea? lol`),
    M(`мод_Валера`, `вертолёты ждут, пока все выйдут из кадра`, `гелікоптери чекають, поки всі вийдуть з кадру`, `the helis are waiting for everyone to clear the frame`),
    M(`стас_водитель`, `живой щит, но на добровольных началах`, `живий щит, але на добровільних засадах`, `a human shield, but voluntary`),
    M(`zolik_07`, `а бабки с хлебом тоже тут`, `а бабці з хлібом теж тут`, `grannies with bread are here too`),
    M(`strogo`, `Pog, дорога вышла в тренд`, `Pog, дорога вийшла в тренд`, `Pog the road is trending`),
    M(`бабушка_губы`, `Лёша, не снимай бабушек`, `Льоша, не знімай бабусь`, `Lyosha stop filming grannies`),
    M(`wifi_нк`, `дроны над толпой, имба`, `дрони над натовпом, імба`, `drones above the crowd, imba`)],
  x_heli2: [
    M(`стас_водитель`, `лесополоса спасёт, я там грибы собирал`, `лісосмуга врятує, я там гриби збирав`, `the treeline will save us, I picked mushrooms there`),
    M(`strogo`, `все в кусты, камеру не терять +`, `усі в кущі, камеру не губити +`, `everyone to the bushes, keep the cam +`),
    M(`мод_Валера`, `чат, не пишем, где они прячутся`, `чат, не пишемо, де вони ховаються`, `chat don't type where they're hiding`),
    M(`zolik_07`, `Starege`, `Starege`, `Starege`),
    M(`sasavot`, `хесус в кустах, это новый формат`, `хесус у кущах, це новий формат`, `hesus in the bushes, new format`),
    M(`тётя_Люда`, `колонна как стадо коров, разбежались`, `колона як череда корів, розбіглися`, `the convoy scattered like cows`),
    M(`wifi_нк`, `сигнал есть? чиво молчим`, `сигнал є? чого мовчимо`, `is there signal? why quiet`),
    M(`бабушка_губы`, `Лёша, ноги береги`, `Льоша, ноги бережи`, `Lyosha watch your feet`)],
  x_heli3: [
    M(`стас_водитель`, `едем и не оглядываемся, классика`, `їдемо й не озираємось, класика`, `drive and don't look back, classic`),
    M(`мод_Валера`, `смотрим на дорогу, а не вверх`, `дивимось на дорогу, а не вгору`, `eyes on the road, not up`),
    M(`strogo`, `не тормозим, чат за вас`, `не гальмуємо, чат за вас`, `no brakes, chat's with you`),
    M(`zolik_07`, `хесус ну скажи что-нибудь, мм`, `хесус ну скажи щось, мм`, `hesus say something, mmm`),
    M(`wifi_нк`, `у меня стрим дёргается, а у них?`, `у мене стрім смикається, а в них?`, `my stream is stuttering, how about theirs?`),
    M(`sasavot`, `Prayge`, `Prayge`, `Prayge`),
    M(`тётя_Люда`, `где-то над нами что-то жужжит`, `десь над нами щось дзижчить`, `something's buzzing above us`),
    M(`бабушка_губы`, `Лёша, я свечку поставила`, `Льоша, я свічку поставила`, `Lyosha I lit a candle`)],
  v3_airbase0: [
    M(`стас_водитель`, `топливо! ну наконец нормальная тема`, `пальне! ну нарешті нормальна тема`, `fuel! finally a normal topic`),
    M(`мод_Валера`, `сколько бочек, чат уточняет`, `скільки бочок, чат уточнює`, `how many barrels, chat is asking`),
    M(`zolik_07`, `а нам налить? я`, `а нам налити? я`, `and us? me`),
    M(`strogo`, `заправка на халяву, +`, `заправка на халяву, +`, `free gas station, +`),
    M(`тётя_Люда`, `кто с канистрой? я я я`, `хто з каністрою? я я я`, `who has a canister? me me me`),
    M(`wifi_нк`, `хесус а дорого? сколько`, `хесус а дорого? скільки`, `hesus is it expensive? how much`),
    M(`бабушка_губы`, `Лёша, только не пей это`, `Льоша, тільки не пий це`, `Lyosha don't drink it`),
    M(`sasavot`, `наконец-то деловой разговор`, `нарешті діловий розмова`, `finally, a businesslike conversation`)],
  v3_airbase1: [
    M(`мод_Валера`, `попросил не взлетать, прямо как в аэропорту`, `попросив не злітати, прямо як в аеропорту`, `asked them not to take off, like at an airport`),
    M(`стас_водитель`, `вежливо, но настойчиво`, `ввічливо, але наполегливо`, `polite but firm`),
    M(`zolik_07`, `а они послушаются? хз`, `а вони послухаються? хз`, `will they listen? idk`),
    M(`strogo`, `Modge, мне казалось, просить не надо`, `Modge, мені здавалося, просити не треба`, `Modge I thought we don't ask`),
    M(`тётя_Люда`, `вежливость решает`, `ввічливість вирішує`, `politeness wins`),
    M(`wifi_нк`, `трубку взяли? и как?`, `слухавку взяли? і як?`, `did they pick up? and how?`),
    M(`sasavot`, `NOTED`, `NOTED`, `NOTED`),
    M(`бабушка_губы`, `Лёша, скажи спасибо`, `Льоша, скажи дякую`, `Lyosha say thank you`)],
  v3_airbase2: [
    M(`мод_Валера`, `узнаёт приказ, как на экзамене`, `дізнається наказ, як на іспиті`, `asking for the orders like at an exam`),
    M(`zolik_07`, `а приказ у них есть вообще?`, `а наказ у них взагалі є?`, `do they even have orders?`),
    M(`стас_водитель`, `приказ потеряли, классика`, `наказ загубили, класика`, `lost the order, classic`),
    M(`strogo`, `Hmmm`, `Hmmm`, `Hmmm`),
    M(`wifi_нк`, `канцелярия на обеде, ну да`, `канцелярія на обіді, ну да`, `office is at lunch, ok sure`),
    M(`тётя_Люда`, `пока они ищут, колонна едет`, `поки вони шукають, колона їде`, `while they search, the convoy rolls`),
    M(`sasavot`, `ну спросите хотя бы`, `ну спитайте хоча б`, `at least ask`),
    M(`бабушка_губы`, `Лёша, не перебивай`, `Льоша, не перебивай`, `Lyosha don't interrupt`)],
  luka0: [
    M(`sasavot`, `Батька в эфире, звук норм`, `Батько в ефірі, звук норм`, `Batka is on, sound is fine`),
    M(`мод_Валера`, `сорок минут, чат, запасайтесь чаем`, `сорок хвилин, чат, запасайтесь чаєм`, `forty minutes chat, get tea`),
    M(`zolik_07`, `картошка опять, ору`, `картопля знову, ору`, `potatoes again lmao`),
    M(`тётя_Люда`, `он на каждом слове кивает, это норм?`, `він на кожному слові киває, це норм?`, `he nods at every word, is that ok?`),
    M(`стас_водитель`, `я пока бензин долил`, `я поки бензин долив`, `I've topped up while he talks`),
    M(`wifi_нк`, `скип +`, `скіп +`, `skip +`),
    M(`strogo`, `NOPERS, не скипаем`, `NOPERS, не скіпаємо`, `NOPERS no skipping`),
    M(`бабушка_губы`, `Лёша, дай ему договорить`, `Льоша, дай йому договорити`, `Lyosha let him finish`),
    M(`stintik`, `Starege`, `Starege`, `Starege`)],
  luka1: [
    M(`мод_Валера`, `гарантии как в банке, ору`, `гарантії як у банку, ору`, `guarantees like a bank, lol`),
    M(`zolik_07`, `а у Батьки есть печать?`, `а у Батька є печатка?`, `does Batka have a stamp?`),
    M(`стас_водитель`, `в письменном виде, плиз`, `в письмовому вигляді, плз`, `in writing please`),
    M(`тётя_Люда`, `без бумажки никуда, факт`, `без папірця нікуди, факт`, `nothing without paper, fact`),
    M(`strogo`, `Hmmm, он согласился?`, `Hmmm, він погодився?`, `Hmmm did he agree?`),
    M(`wifi_нк`, `да + ++ да да`, `так + ++ так так`, `yes + ++ yes yes`),
    M(`sasavot`, `NOTED`, `NOTED`, `NOTED`),
    M(`бабушка_губы`, `Лёша, пусть ещё чаю нальёт`, `Льоша, хай ще чаю наллє`, `Lyosha ask him to pour more tea`)],
  luka2: [
    M(`мод_Валера`, `сами справимся. и чё`, `самі впораємось. і шо`, `we will handle it. and so`),
    M(`zolik_07`, `батьке понравится? ну да`, `батькові сподобається? ну да`, `batka will like it? sure`),
    M(`стас_водитель`, `Батька обидится, а нам ехать`, `Батько образиться, а нам їхати`, `Batka will sulk and we still have to drive`),
    M(`тётя_Люда`, `он старый, поймёт, факт`, `він старий, зрозуміє, факт`, `he is old, he will get it, fact`),
    M(`strogo`, `Waiting`, `Waiting`, `Waiting`),
    M(`wifi_нк`, `на громкой слышно, норм`, `на гучній чути, норм`, `speaker is audible, norm`),
    M(`sasavot`, `ХЕСУС, не вешай трубку`, `ХЕСУС, не вішай слухавку`, `HESUS don't hang up`),
    M(`бабушка_губы`, `Лёша, перезвони, неудобно`, `Льоша, передзвони, незручно`, `Lyosha call back it's rude`)],
  x_mkad0: [
    M(`стас_водитель`, `МКАД, пробок нет, это странно`, `МКАД, заторів нема, це дивно`, `ring road, no traffic, that's weird`),
    M(`мод_Валера`, `экскаваторы поперёк, чат, объезжаем`, `екскаватори впоперек, чат, об'їжджаємо`, `excavators across, chat, go around`),
    M(`zolik_07`, `заходим или в навигатор?`, `заходимо чи в навігатор?`, `going in or into the navigator?`),
    M(`strogo`, `Pog, Москва на экране`, `Pog, Москва на екрані`, `Pog Moscow on screen`),
    M(`тётя_Люда`, `все такие серьёзные, ору`, `всі такі серйозні, ору`, `everyone so serious, lol`),
    M(`wifi_нк`, `ща лаги будут, ну вот`, `зараз лаги будуть, ну от`, `lag incoming, here we go`),
    M(`бабушка_губы`, `Лёша, надень шапку, там ветер`, `Льоша, вдягни шапку, там вітер`, `Lyosha put a hat on it's windy`),
    M(`sasavot`, `хесус, где лицо?`, `хесус, де обличчя?`, `hesus where's the face?`)],
  x_mkad1: [
    M(`мод_Валера`, `ультиматум, пишем в протокол`, `ультиматум, пишемо в протокол`, `ultimatum, logging it`),
    M(`стас_водитель`, `с вежливым лицом, как на приёме`, `з ввічливим обличчям, як на прийомі`, `with a polite face like at a reception`),
    M(`zolik_07`, `и какой срок? и чё`, `і який термін? і шо`, `and the deadline? and so`),
    M(`strogo`, `ЕЕЕ, ультиматум`, `ЕЕЕ, ультиматум`, `EEE ultimatum`),
    M(`тётя_Люда`, `лучше б пирожков привезли`, `краще б пиріжків привезли`, `they should've brought pies instead`),
    M(`wifi_нк`, `в чате ставят: ответят в среду`, `в чаті ставлять: відповідять у середу`, `chat bets they'll answer Wednesday`),
    M(`бабушка_губы`, `Лёша, вежливо надо`, `Льоша, ввічливо треба`, `Lyosha be polite`),
    M(`sasavot`, `NOTED`, `NOTED`, `NOTED`)],
  x_mkad2: [
    M(`стас_водитель`, `стоим на МКАДе, как в пробке`, `стоїмо на МКАДі, як у заторі`, `parked on the ring road like in traffic`),
    M(`мод_Валера`, `ждём ответа, чат, чай в руки`, `чекаємо відповіді, чат, чай у руки`, `waiting for an answer, chat grab tea`),
    M(`zolik_07`, `Waiting`, `Waiting`, `Waiting`),
    M(`тётя_Люда`, `по-русски: стоим, ждём, едим`, `по-російськи: стоїмо, чекаємо, їмо`, `very Russian: stand, wait, eat`),
    M(`strogo`, `хоть бы музыку включили`, `хоч би музику ввімкнули`, `at least put music on`),
    M(`wifi_нк`, `у меня стрим стоит? или они стоят?`, `у мене стрім стоїть? чи вони стоять?`, `is my stream frozen or are they?`),
    M(`sasavot`, `Starege`, `Starege`, `Starege`),
    M(`бабушка_губы`, `Лёша, там холодно, зайди`, `Льоша, там холодно, зайди`, `Lyosha it's cold go inside`)],
  x_mkad3: [
    M(`стас_водитель`, `развернулись, как будто и не ехали`, `розвернулись, ніби й не їхали`, `turned around like we never came`),
    M(`мод_Валера`, `назад в Ростов, чат, всё по плану`, `назад у Ростов, чат, все за планом`, `back to Rostov chat, all as planned`),
    M(`zolik_07`, `а зачем тогда ехали?`, `а навіщо тоді їхали?`, `then why did we come?`),
    M(`strogo`, `Sadge`, `Sadge`, `Sadge`),
    M(`тётя_Люда`, `зато прокатились`, `зате покатались`, `at least we got a ride`),
    M(`wifi_нк`, `обратно по тому же маршруту?`, `назад тим самим маршрутом?`, `same route back?`),
    M(`sasavot`, `PepeHands`, `PepeHands`, `PepeHands`),
    M(`бабушка_губы`, `Лёша, главное, что живой`, `Льоша, головне, що живий`, `Lyosha the main thing is you're fine`)],
  x_msk_air0: [
    M(`мод_Валера`, `суфлёр пустой, но держится`, `суфлер порожній, але тримається`, `teleprompter's empty but he's holding`),
    M(`zolik_07`, `в эфире! все молчим`, `в ефірі! всі мовчимо`, `on air! everyone quiet`),
    M(`strogo`, `шеф, только без мата`, `шефе, тільки без мату`, `boss no swearing please`),
    M(`тётя_Люда`, `воротник поправь`, `комір поправ`, `fix your collar`),
    M(`стас_водитель`, `смотрю на работе, не палите`, `дивлюсь на роботі, не палите`, `watching at work, don't tell`),
    M(`wifi_нк`, `у меня 3 секунды задержки`, `у мене 3 секунди затримки`, `I have a 3 second delay`),
    M(`sasavot`, `Hesusrock`, `Hesusrock`, `Hesusrock`),
    M(`бабушка_губы`, `Лёша, не моргай`, `Льоша, не моргай`, `Lyosha don't blink`)],
  x_msk_air1: [
    M(`мод_Валера`, `призвать армию не стрелять, смело`, `закликати армію не стріляти, сміливо`, `urging the army not to shoot, bold`),
    M(`zolik_07`, `слышно как все выдыхают`, `чути як усі видихають`, `you can hear everyone exhale`),
    M(`стас_водитель`, `хоть одна нормальная просьба за день`, `хоч одне нормальне прохання за день`, `one normal request all day`),
    M(`strogo`, `Prayge`, `Prayge`, `Prayge`),
    M(`тётя_Люда`, `а они подпишутся?`, `а вони підпишуться?`, `will they subscribe?`),
    M(`wifi_нк`, `с такой связью не слышат`, `з таким зв'язком не чують`, `with this connection nobody hears`),
    M(`sasavot`, `Clap`, `Clap`, `Clap`),
    M(`бабушка_губы`, `Лёша, правильно говоришь`, `Льоша, правильно кажеш`, `Lyosha you're saying it right`)],
  x_msk_air2: [
    M(`мод_Валера`, `регионы, у вас пять минут на мысли`, `регіони, у вас п'ять хвилин на думки`, `regions you have five minutes to think`),
    M(`zolik_07`, `обращаются к регионам, а регионы в чате`, `звертаються до регіонів, а регіони в чаті`, `addressing the regions, the regions are in chat`),
    M(`стас_водитель`, `я из региона, мне было приятно`, `я з регіону, мені було приємно`, `I'm from a region, that was nice`),
    M(`strogo`, `ОКЕЙ, а карта где?`, `ОКЕЙ, а карта де?`, `ok where's the map?`),
    M(`тётя_Люда`, `у нас в области опять интернет пропал`, `у нас в області знову інтернет пропав`, `internet went down in our oblast again`),
    M(`wifi_нк`, `а я в НК, нас слышно?`, `а я в НК, нас чути?`, `I'm in NK, can you hear us?`),
    M(`sasavot`, `NOTED`, `NOTED`, `NOTED`),
    M(`бабушка_губы`, `Лёша, привет моему региону`, `Льоша, привіт моєму регіону`, `Lyosha say hi to my region`)],
  x_msk_throne0: [
    M(`бабушка_губы`, `Лёша, это Кремль? а где чай`, `Льоша, це Кремль? а де чай`, `Lyosha is that the Kremlin? where's the tea`),
    M(`мод_Валера`, `комитет справедливости, записываем`, `комітет справедливості, записуємо`, `justice committee, noting it down`),
    M(`zolik_07`, `а печать у них есть?`, `а печатка в них є?`, `do they have a stamp?`),
    M(`стас_водитель`, `самый серьёзный стрим на канале`, `найсерйозніший стрім на каналі`, `most serious stream on the channel`),
    M(`strogo`, `ракурс так себе, Clap`, `ракурс так собі, Clap`, `angle's meh Clap`),
    M(`тётя_Люда`, `паркет красивый`, `паркет гарний`, `nice parquet`),
    M(`wifi_нк`, `Starege`, `Starege`, `Starege`),
    M(`sasavot`, `хесус на троне, ор`, `хесус на троні, ор`, `hesus on the throne lol`)],
  x_msk_throne1: [
    M(`мод_Валера`, `обыск Кремля, чат, без селфи`, `обшук Кремля, чат, без селфі`, `searching the Kremlin chat no selfies`),
    M(`zolik_07`, `ищем где печатают меню`, `шукаємо де друкують меню`, `looking for where they print the menu`),
    M(`стас_водитель`, `ящики открывают, как на таможне`, `ящики відкривають, як на митниці`, `opening drawers like customs`),
    M(`strogo`, `NOTED, пишите всё`, `NOTED, пишіть усе`, `NOTED write it all down`),
    M(`тётя_Люда`, `главное, ничего не разбить`, `головне, нічого не розбити`, `just don't break anything`),
    M(`wifi_нк`, `в шкафу только папки`, `у шафі тільки папки`, `just folders in the cabinet`),
    M(`sasavot`, `okStare`, `okStare`, `okStare`),
    M(`бабушка_губы`, `Лёша, ничего не бери`, `Льоша, нічого не бери`, `Lyosha don't take anything`)],
  x_msk_throne2: [
    M(`мод_Валера`, `Батька нотариусом, это сильно`, `Батько нотаріусом, це сильно`, `Batka as notary, that's strong`),
    M(`zolik_07`, `с печатью приедет?`, `з печаткою приїде?`, `will he bring a stamp?`),
    M(`стас_водитель`, `заверит всё, даже погоду`, `завірить усе, навіть погоду`, `he'll certify everything, even the weather`),
    M(`strogo`, `Modge`, `Modge`, `Modge`),
    M(`тётя_Люда`, `зато бесплатно, по дружбе`, `зате безкоштовно, по дружбі`, `at least it's free, friends discount`),
    M(`wifi_нк`, `в чате нотариус уже с картошкой`, `в чаті нотаріус уже з картоплею`, `chat says notary already has potatoes`),
    M(`sasavot`, `Starege`, `Starege`, `Starege`),
    M(`бабушка_губы`, `Лёша, уважай старших`, `Льоша, поважай старших`, `Lyosha respect your elders`)],
  x_msk_throne3: [
    M(`стас_водитель`, `в буфет! наконец нормальное решение`, `в буфет! нарешті нормальне рішення`, `the buffet! finally a normal decision`),
    M(`мод_Валера`, `что в меню, чат пишет`, `що в меню, чат пише`, `chat asks what's on the menu`),
    M(`zolik_07`, `хесус, покажи тарелку`, `хесус, покажи тарілку`, `hesus show the plate`),
    M(`strogo`, `Pog, еда в кадре`, `Pog, їжа в кадрі`, `Pog food on screen`),
    M(`тётя_Люда`, `пироги там были, я знаю`, `пироги там були, я знаю`, `there were pies there, I know`),
    M(`wifi_нк`, `колбаса по нормальной цене`, `ковбаса по нормальній ціні`, `sausage at a decent price`),
    M(`sasavot`, `ор, самый честный стрим`, `ор, найчесніший стрім`, `lol the most honest stream`),
    M(`бабушка_губы`, `Лёша, не жуй на камеру`, `Льоша, не жуй на камеру`, `Lyosha don't chew on camera`)],
  gs_rostov0: [
    M(`zolik_07`, `уралы считаю: 41`, `урали рахую: 41`, `counting trucks: 41`),
    M(`strogo`, `настоящих 36, я посчитал`, `справжніх 36, я порахував`, `only 36 are real, I counted`),
    M(`мод_Валера`, `хватит считать, снимай дальше`, `досить рахувати, знімай далі`, `stop counting keep filming`),
    M(`стас_водитель`, `я бы три бензовоза добавил`, `я б три бензовози додав`, `I'd add three fuel trucks`),
    M(`тётя_Люда`, `красиво стоят, как на параде`, `гарно стоять, як на параді`, `they stand nicely, like a parade`),
    M(`wifi_нк`, `дрон покажи сверху`, `дрон покажи зверху`, `show the drone view`),
    M(`sasavot`, `хесус, ракурс огонь`, `хесус, ракурс вогонь`, `hesus angle is fire`),
    M(`бабушка_губы`, `Лёша, не заезжай под колёса`, `Льоша, не заїжджай під колеса`, `Lyosha stay away from the wheels`)],
  gs_rostov1: [
    M(`бабушка_губы`, `Лёша, а он поел?`, `Льоша, а він поїв?`, `Lyosha did he eat enough?`),
    M(`strogo`, `Уткин молчит, KEKW`, `Уткін мовчить, KEKW`, `Utkin's silent KEKW`),
    M(`zolik_07`, `тушёнка с банки это новый мерч?`, `тушонка з банки це новий мерч?`, `is stew from a can the new merch?`),
    M(`мод_Валера`, `человек просто ужинает, оставьте`, `людина просто вечеряє, залиште`, `the man is just having dinner, leave him`),
    M(`стас_водитель`, `я бы тоже убрал камеру`, `я б теж прибрав камеру`, `I'd also ask you to put the cam away`),
    M(`тётя_Люда`, `дайте ему хлеба хоть`, `дайте йому хліба хоч`, `give him some bread at least`),
    M(`wifi_нк`, `он смотрит прямо в камеру, жуть`, `він дивиться прямо в камеру, жуть`, `he's staring right into the cam, creepy`),
    M(`sasavot`, `okStare`, `okStare`, `okStare`)],
  gs_road0: [
    M(`sasavot`, `голосую, где кнопка`, `голосую, де кнопка`, `voting, where's the button`),
    M(`zolik_07`, `голосую за подумать`, `голосую за подумати`, `voting for think some more`),
    M(`мод_Валера`, `голосуем плюсом, минус не принимается`, `голосуємо плюсом, мінус не приймається`, `vote with +, minus is not accepted`),
    M(`strogo`, `+`, `+`, `+`),
    M(`стас_водитель`, `-`, `-`, `-`),
    M(`тётя_Люда`, `у меня внучка за этот вариант`, `у мене внучка за цей варіант`, `my granddaughter is for this one`),
    M(`wifi_нк`, `результат: чат поделился`, `результат: чат розділився`, `result: chat is split`),
    M(`бабушка_губы`, `Лёша, решай сам, ты же шеф`, `Льоша, вирішуй сам, ти ж шеф`, `Lyosha you decide you're the chief`)],
  gs_road1: [
    M(`zolik_07`, `это точно Батька?`, `це точно Батько?`, `is that really Batka?`),
    M(`мод_Валера`, `Батька на громкой, всем притихнуть`, `Батько на гучній, всім притихнути`, `Batka on speaker everyone quiet`),
    M(`бабушка_губы`, `Лёша, не перебивай старшего`, `Льоша, не перебивай старшого`, `Lyosha don't interrupt your elders`),
    M(`стас_водитель`, `про картошку будет, ставлю +`, `про картоплю буде, ставлю +`, `it'll be about potatoes, +`),
    M(`strogo`, `Starege`, `Starege`, `Starege`),
    M(`тётя_Люда`, `хоть слышно, и то хорошо`, `хоч чути, і то добре`, `at least it's audible`),
    M(`wifi_нк`, `у него дача, он уже в курсе`, `у нього дача, він уже в курсі`, `he has a dacha, he already knows`),
    M(`sasavot`, `Hesusrock`, `Hesusrock`, `Hesusrock`)],
  gs_road2: [
    M(`стас_водитель`, `шаурма в кадре, оценка 10`, `шаурма в кадрі, оцінка 10`, `shawarma in frame, 10 out of 10`),
    M(`zolik_07`, `дорога, ещё дорога, снова дорога`, `дорога, ще дорога, знову дорога`, `road, more road, road again`),
    M(`мод_Валера`, `снято честно, без монтажа`, `знято чесно, без монтажу`, `shot honestly, no edit`),
    M(`strogo`, `Pog, берёзка`, `Pog, берізка`, `Pog birch tree`),
    M(`тётя_Люда`, `а можно подольше эту берёзу?`, `а можна довше цю березу?`, `can we linger on that birch?`),
    M(`wifi_нк`, `я бы в окно ещё поглядел`, `я б у вікно ще подивився`, `I'd look out the window a bit more`),
    M(`sasavot`, `ASMR, а не стрим`, `ASMR, а не стрім`, `this is ASMR not a stream`),
    M(`бабушка_губы`, `Лёша, не отвлекайся от дороги`, `Льоша, не відволікайся від дороги`, `Lyosha eyes on the road`)],
  gs_moscow0: [
    M(`zolik_07`, `лаги, но едем`, `лаги, але їдемо`, `lag but we're moving`),
    M(`wifi_нк`, `донат пришёл? я не вижу`, `донат прийшов? я не бачу`, `did a donation come in? can't see it`),
    M(`strogo`, `тише, он поворачивает`, `тихо, він повертає`, `shh he's turning`),
    M(`мод_Валера`, `Москва из кабины, смотрим молча`, `Москва з кабіни, дивимось мовчки`, `Moscow from the cab, watch quietly`),
    M(`стас_водитель`, `ну хоть пробок нет`, `ну хоч заторів нема`, `at least no traffic`),
    M(`тётя_Люда`, `красивая Москва, чисто`, `гарна Москва, чисто`, `Moscow is pretty and clean`),
    M(`sasavot`, `Pog`, `Pog`, `Pog`),
    M(`бабушка_губы`, `Лёша, пристегнись`, `Льоша, пристебнись`, `Lyosha buckle up`)],
  gs_moscow1: [
    M(`strogo`, `рейд кому-нибудь нужен?`, `рейд комусь потрібен?`, `anyone need a raid?`),
    M(`бабушка_губы`, `потом, Лёша, потом`, `потім, Льоша, потім`, `later Lyosha later`),
    M(`wifi_нк`, `хесус, а ты как?`, `хесус, а ти як?`, `hesus what about you?`),
    M(`мод_Валера`, `опрос открыт, голосуйте плюсом`, `опитування відкрите, голосуйте плюсом`, `poll is open, vote with +`),
    M(`zolik_07`, `+`, `+`, `+`),
    M(`стас_водитель`, `-`, `-`, `-`),
    M(`тётя_Люда`, `большинство за то, чтобы поспать`, `більшість за те, щоб поспати`, `most are for taking a nap`),
    M(`sasavot`, `Waiting`, `Waiting`, `Waiting`)]
};
POOL.luka_ = [POOL.luka0, POOL.luka1, POOL.luka2];
const CHAT = {
  x_heli: [POOL.x_heli0, POOL.x_heli1, POOL.x_heli2, POOL.x_heli3],
  v3_airbase: [POOL.v3_airbase0, POOL.v3_airbase1, POOL.v3_airbase2],
  x_mkad: [POOL.x_mkad0, POOL.x_mkad1, POOL.x_mkad2, POOL.x_mkad3],
  x_msk_air: [POOL.x_msk_air0, POOL.x_msk_air1, POOL.x_msk_air2],
  x_msk_throne: [POOL.x_msk_throne0, POOL.x_msk_throne1, POOL.x_msk_throne2, POOL.x_msk_throne3],
  rd_luka1: POOL.luka_, rd_luka2a: POOL.luka_, rd_luka2b: POOL.luka_, rd_luka3: POOL.luka_, x_call_luka: POOL.luka_, x_msk_luka: POOL.luka_
};
const _choose = choose;
choose = function(e, c){
  const r = _choose.apply(this, arguments);
  try { GC.n++;
    if(e && e.id && e.id.startsWith('gs_')){ if(c && c.chat) burst(POOL[c.chat], 1); }
    else if(e && CHAT[e.id] && S && !S.end){ const set = CHAT[e.id], i = Math.max(0, e.ch.indexOf(c)); burst(set[Math.min(i, set.length - 1)]); }
    else if(S && !S.end && !S.flags.gcb && GC.n >= 2) burst(POOL.open, 1);   // the first burst of a new game must happen early
  } catch(err){ console.warn(err); }
  return r; };
const _showEvent = showEvent;
showEvent = function(e){ const r = _showEvent.apply(this, arguments);
  try { if(e && e.id === 'x_msk_throne') burst(CHAT.x_msk_throne[0], 1); } catch(err){ console.warn(err); }
  return r; };

// ===================== «Губа в эфире»: what to stream =====================
const STREAMS = [
 E({id:'gs_rostov', cond:S=>fwd(S) && S.pos >= 1 && S.pos <= 3 && calm(S), scene:'hq',
  title:tx(`ГУБА В ЭФИРЕ`, `ГУБА В ЕФІРІ`, `GUBA GOES LIVE`),
  text:tx(`Ростов, штаб округа. Губа ставит телефон на капот «Тигра», поправляет лампу и шепчет: «Шеф, сорок тысяч в чате. Что показываем?» Уткин в стороне ест тушёнку из банки и не подозревает, что он тоже в кадре.`,
          `Ростов, штаб округу. Губа ставить телефон на капот «Тигра», поправляє лампу й шепоче: «Шефе, сорок тисяч у чаті. Що показуємо?» Уткін осторонь їсть тушонку з бляшанки й не підозрює, що він теж у кадрі.`,
          `Rostov, district HQ. Guba props his phone on the hood of a Tigr, adjusts his ring light and whispers: "Boss, forty thousand in chat. What do we show?" Off to the side Utkin is eating stew from a can, unaware he's in frame.`),
  ch:[
   C({t:tx(`Колонну`, `Колону`, `The column`), fx:{hype:10, rage:4},
    h:tx(`Шум в сети, Кремль чуть злее`, `Галас у мережі, Кремль трохи лютіший`, `Buzz online, the Kremlin gets a bit angrier`),
    chat:'gs_rostov0',
    run:()=>{ gStream(); return t3(`Губа показывает колонну сверху и снизу. Чат считает «Уралы». Насчитал сорок один, настоящих тридцать шесть.`, `Губа показує колону зверху й знизу. Чат рахує «Урали». Нарахував сорок один, справжніх тридцять шість. Решту, як водиться, домалювали.`, `Guba films the column from above and below. Chat counts the trucks. Counts forty-one. Thirty-six are real.`); }}, 1),
   C({t:tx(`Уткина с тушёнкой`, `Уткіна з тушонкою`, `Utkin with his stew`), fx:{hype:6, morale:4},
    h:tx(`Бойцам смешно, Уткину нет`, `Бійцям смішно, Уткіну ні`, `The men laugh, Utkin doesn't`),
    chat:'gs_rostov1',
    run:()=>{ gStream(); uT(-3); return t3(`Уткин замечает камеру и говорит одно слово: «Убери». Чат просит добавки. Банку тушёнки Губа получает в качестве компенсации.`, `Уткін помічає камеру й каже одне слово: «Прибери». Чат просить добавки. Бляшанку тушонки Губа отримує як компенсацію.`, `Utkin spots the camera and says one word: "Off." Chat asks for seconds. Guba gets the can of stew as compensation.`); }}, 1),
   C({t:tx(`Ничего. Выключи`, `Нічого. Вимкни`, `Nothing. Turn it off`), fx:{rage:-3, hype:-5},
    h:tx(`Кремль чуть притихнет, о нас забудут`, `Кремль трохи притихне, про нас забудуть`, `The Kremlin cools a little, we fade from the news`),
    res:tx(`Губа выключает эфир. В чате «?», в кабине тишина. Телефон он кладёт экраном вниз и обижается молча.`, `Губа вимикає ефір. У чаті «?», у кабіні тиша. Телефон він кладе екраном донизу й ображається мовчки.`, `Guba ends the stream. Chat says "?", the cab goes quiet. He lays the phone face down and sulks in silence.`)}, -2),
 ]}),
 E({id:'gs_road', cond:S=>fwd(S) && S.pos >= 4 && S.pos <= 8 && calm(S), scene:'road',
  title:tx(`ГУБА В ЭФИРЕ: ТРАССА`, `ГУБА В ЕФІРІ: ТРАСА`, `GUBA IS LIVE: THE HIGHWAY`),
  text:tx(`Остановка на трассе. Губа переворачивает планшет: в чате уже открыт опрос «Куда едем?». Вариантов три: «вперёд», «домой», «ещё подумать». За спиной у него по громкой связи Батька что-то говорит про картошку.`,
          `Зупинка на трасі. Губа перевертає планшет: у чаті вже відкрито опитування «Куди їдемо?». Варіантів три: «вперед», «додому», «ще подумати». За спиною в нього по гучному зв'язку Батько щось каже про бульбу.`,
          `A stop on the highway. Guba flips his tablet around: chat already has a poll, "Where to?" Three options: "forward", "home", "think some more". Behind him, on speaker, Lukashenko says something about potatoes.`),
  ch:[
   C({t:tx(`Пусть чат решает`, `Хай чат вирішує`, `Let chat decide`),
    h:tx(`Исход не угадать: чат может быть за, а может против`, `Результат не вгадати: чат може бути за, а може проти`, `Hard to say: chat may be for, or against`),
    chat:'gs_road0',
    run:()=>{ gStream(); if(RNG() < 0.65){ apply({morale:6, hype:8}); return t3(`«Вперёд» набирает 61%, «ещё подумать» 34%, «домой» 5%. Все пятеро, судя по нику, чьи-то мамы.`, `«Вперед» набирає 61%, «ще подумати» 34%, «додому» 5%. Усі п'ятеро, судячи з ніків, чиїсь мами.`, `"Forward" gets 61%, "think some more" 34%, "home" 5%. All five, going by the nicknames, are somebody's mum.`); }
      apply({morale:-5, hype:6}); return t3(`«Домой» набирает 48%. Губа закрывает вкладку и говорит, что опрос нерепрезентативный.`, `«Додому» набирає 48%. Губа закриває вкладку й каже, що опитування нерепрезентативне.`, `"Home" gets 48%. Guba closes the tab and says the poll isn't representative.`); }}, 1),
   C({t:tx(`Батьку на громкую, в эфир`, `Батька на гучну, в ефір`, `Put Lukashenko on air`), need:S=>S.luka > 0, fx:{hype:10, rage:5, luka:-4},
    h:tx(`Шум в сети, Кремль злее. Батька может обидеться`, `Галас у мережі, Кремль лютіший. Батько може образитися`, `Buzz online, the Kremlin angrier. Lukashenko may take offence`),
    chat:'gs_road1',
    run:()=>{ gStream(); return t3(`Батька говорит четыре минуты. Чат узнаёт про урожай, про санкции и про колорадского жука. Что Батька в эфире, он, кажется, не понял и отвечал, как обычно, всем сразу.`, `Батько говорить чотири хвилини. Чат дізнається про врожай, санкції й колорадського жука. Що він в ефірі, Батько, здається, не зрозумів і відповідав, як завжди, усім одразу.`, `Lukashenko talks for four minutes. Chat learns about the harvest, sanctions and the Colorado beetle. He doesn't seem to realise he's on air and answers, as usual, everyone at once.`); }}, 1),
   C({t:tx(`Просто дорогу из окна`, `Просто дорогу з вікна`, `Just the road from the window`), fx:{hype:4, morale:3},
    h:tx(`Тихо и без риска`, `Тихо й без ризику`, `Quiet, no risk`),
    chat:'gs_road2',
    run:()=>{ gStream(); return t3(`Губа молчит сорок минут. Чат пишет, что это лучший эфир года, и половина смотрит в обратную сторону от дороги.`, `Губа мовчить сорок хвилин. Чат пише, що це найкращий ефір року, і половина дивиться в той бік, де дороги немає.`, `Guba says nothing for forty minutes. Chat calls it the stream of the year. Half of them just watch the road.`); }}, 1),
   C({t:tx(`Выключи. Едем`, `Вимкни. Їдемо`, `Turn it off. We move`), fx:{hype:-4, rage:-2},
    h:tx(`Колонна быстрее, о нас забудут`, `Колона швидше, про нас забудуть`, `The column is quicker, we fade from the news`),
    res:tx(`Губа складывает планшет и смотрит в окно. Опрос остаётся открытым. Итог так никто и не узнает.`, `Губа складає планшет і дивиться у вікно. Опитування лишається відкритим. Результат так ніхто й не дізнається.`, `Guba folds the tablet and stares out of the window. The poll stays open. Nobody ever finds out the result.`)}, -2),
 ]}),
 E({id:'gs_moscow', cond:S=>fwd(S) && S.pos >= 8 && calm(S), scene:'road',
  title:tx(`ГУБА В ЭФИРЕ: МОСКВА`, `ГУБА В ЕФІРІ: МОСКВА`, `GUBA IS LIVE: MOSCOW`),
  text:tx(`Москва в лобовом стекле. Губа держит телефон двумя руками, как будто боится уронить страну. «Шеф, нас смотрят сто двадцать тысяч. Они хотят видеть город». Уткин на заднем сиденье смотрит в окно и не хочет, чтобы его видели.`,
          `Москва у лобовому склі. Губа тримає телефон обома руками, наче боїться впустити країну. «Шефе, нас дивляться сто двадцять тисяч. Вони хочуть бачити місто». Уткін на задньому сидінні дивиться у вікно й не хоче, щоб його бачили.`,
          `Moscow in the windshield. Guba holds the phone in both hands as if afraid to drop the country. "Boss, a hundred and twenty thousand are watching. They want to see the city." Utkin, in the back seat, looks out the window and does not want to be seen.`),
  ch:[
   C({t:tx(`Показать Москву из кабины`, `Показати Москву з кабіни`, `Show Moscow from the cab`), fx:{hype:12, rage:6},
    h:tx(`Шум в сети, Кремль злее`, `Галас у мережі, Кремль лютіший`, `Buzz online, the Kremlin angrier`),
    chat:'gs_moscow0',
    run:()=>{ gStream(); return t3(`Губа поворачивает телефон к горизонту. Чат отвечает единогласно: «МОСКВА» заглавными. Потом тридцать секунд никто не пишет.`, `Губа повертає телефон до горизонту. Чат відповідає одностайно: «МОСКВА» великими літерами. Потім тридцять секунд ніхто не пише.`, `Guba swings the phone toward the horizon. Chat replies as one: "MOSCOW" in capitals. Then for thirty seconds nobody types.`); }}, 1),
   C({t:tx(`Дать чату слово: входим или нет`, `Дати чату слово: входимо чи ні`, `Ask chat: do we go in`), fx:{hype:8},
    h:tx(`Шум в сети. Губа будет счастлив`, `Галас у мережі. Губа буде щасливий`, `Buzz online. Guba will be thrilled`),
    chat:'gs_moscow1',
    run:()=>{ gStream(); S.flags.gubaPoll = 1; return t3(`Чат голосует. «Входить» 52%, «потом» 47%, один человек пишет «Хесус, а ты как?» Губа делает вид, что читает следующее сообщение.`, `Чат голосує. «Входити» 52%, «потім» 47%, одна людина пише «Хесус, а ти як?» Губа вдає, що читає наступне повідомлення.`, `Chat votes. "Go in" 52%, "later" 47%, and one person types "Hesus, what do you think?" Guba pretends he's reading the next message.`); }}, 2),
   C({t:tx(`Выключи. Тут не до эфира`, `Вимкни. Тут не до ефіру`, `Turn it off. Not now`), fx:{morale:3, rage:-2},
    h:tx(`Бойцы собраннее`, `Бійці зібранніші`, `The men are sharper`),
    res:tx(`Губа выключает. Чат прощается. Золик из Новокузнецка пишет «удачи», и Губа читает это уже вслух, без эфира.`, `Губа вимикає. Чат прощається. Золік із Новокузнецька пише «удачі», і Губа читає це вже вголос, без ефіру.`, `Guba cuts the stream. Chat says goodbye. A zolik from Novokuznetsk types "good luck", and Guba reads it out loud, off air.`)}, -1),
 ]}),
];

// ===================== personal moments at HQ =====================
const MOM = [
 E({id:'gm_mum', w:3, cond:S=>fwd(S) && S.pos >= 1 && S.pos <= 4 && calm(S), scene:'hq',
  title:tx(`МАМА ГУБЫ`, `МАМА ГУБИ`, `GUBA'S MUM`),
  text:tx(`Телефон Губы звонит между двумя сообщениями из чата. Он смотрит на экран, бледнеет и прячет телефон в рукав. «Мама. Из Новокузнецка. Третий раз за час». Она знает, что он «на работе», и спрашивает, поел ли он.`,
          `Телефон Губи дзвонить між двома повідомленнями з чату. Він дивиться на екран, блідне й ховає телефон у рукав. «Мама. З Новокузнецька. Третій раз за годину». Вона знає, що він «на роботі», і питає, чи він поїв.`,
          `Guba's phone rings between two chat messages. He looks at the screen, goes pale and hides the phone in his sleeve. "Mum. From Novokuznetsk. Third time this hour." She knows he's "at work" and asks whether he's eaten.`),
  ch:[
   C({t:tx(`Дай ей трубку, поздороваюсь`, `Дай їй слухавку, привітаюся`, `Give her the phone, I'll say hello`), fx:{love:2},
    h:tx(`Губа не забудет`, `Губа не забуде`, `Guba won't forget it`),
    run:()=>t3(`Вы говорите «здравствуйте». Мама Губы просит следить, чтобы он надевал шапку, и называет вас Евгением Викторовичем. Вы киваете, хотя она вас не видит.`, `Ви кажете «здрастуйте». Мама Губи просить стежити, щоб він вдягав шапку, і називає вас Євгеном Вікторовичем. Ви киваєте, хоч вона вас не бачить.`, `You say hello. Guba's mum asks you to make sure he wears a hat, and calls you Yevgeny Viktorovich. You nod, though she can't see you.`)}, 2),
   C({t:tx(`Пусть ответит и вернётся`, `Хай відповість і повернеться`, `Let him answer and come back`),
    run:()=>t3(`Губа отвечает в машине, пятнадцать минут. По голосу понятно, что он врёт про каску.`, `Губа відповідає в машині, п'ятнадцять хвилин. З голосу зрозуміло, що він бреше про каску.`, `Guba answers in the truck for fifteen minutes. From his voice you can tell he's lying about the helmet.`)}, 1),
   C({t:tx(`Не сейчас`, `Не зараз`, `Not now`), fx:{morale:-1},
    res:tx(`Губа сбрасывает. Через минуту мама присылает голосовое на четыре минуты. Он слушает в одно ухо, не отрываясь от карты, и ни разу не отвечает.`, `Губа скидає. Через хвилину мама надсилає голосове на чотири хвилини. Він слухає одним вухом, не відриваючись від карти, і жодного разу не відповідає.`, `Guba declines the call. A minute later his mum sends a four-minute voice message. He listens with one ear, eyes on the map, and never replies.`)}, -2),
 ]}),
 E({id:'gm_opinion', w:3, cond:S=>fwd(S) && S.pos >= 3 && S.pos <= 7 && calm(S), scene:'hq',
  title:tx(`ГУБА ИМЕЕТ МНЕНИЕ`, `ГУБА МАЄ ДУМКУ`, `GUBA HAS AN OPINION`),
  text:tx(`Губа мнётся у карты, потом решается. «Шеф, можно честно? По-моему, вы то идёте напролом, то ждёте звонка. Это как смотреть три сезона и ни разу не узнать, кто убийца». Уткин молча кивает. Первый раз за сутки.`,
          `Губа мнеться біля карти, потім наважується. «Шефе, можна чесно? По-моєму, ви то йдете напролом, то чекаєте дзвінка. Це як дивитися три сезони й жодного разу не дізнатися, хто вбивця». Уткін мовчки киває. Перший раз за добу.`,
          `Guba hovers at the map, then decides. "Boss, can I be honest? You either charge ahead or wait for a phone call. It's like watching three seasons and never finding out who the killer is." Utkin nods in silence. First time in a day.`),
  ch:[
   C({t:tx(`Говори`, `Кажи`, `Go on`), fx:{morale:2},
    h:tx(`Выслушать, пока едем`, `Вислухати, поки їдемо`, `Hear him out while we drive`),
    run:()=>t3(`Губа говорит двадцать минут. По делу из них три, зато хорошие. Вы запоминаете одну.`, `Губа говорить двадцять хвилин. По суті з них три, зате добрі. Ви запам'ятовуєте одну.`, `Guba talks for twenty minutes. Three of them are useful, and good. You remember one.`)}, 2),
   C({t:tx(`Ты начштаба, а не комментатор`, `Ти начштабу, а не коментатор`, `You're chief of staff, not a pundit`), fx:{morale:-2},
    res:tx(`Губа кивает и идёт к машине. В эфире потом говорит, что «шеф знает лучше». Говорит без выражения.`, `Губа киває й іде до машини. В ефірі потім каже, що «шеф знає краще». Каже без виразу.`, `Guba nods and walks to his truck. On stream later he says "the boss knows best." He says it with no expression at all.`)}, -2),
   C({t:tx(`Уткин, ты согласен?`, `Уткін, ти згоден?`, `Utkin, do you agree?`),
    run:()=>{ uT(2); return t3(`Уткин: «Да». Это всё, что он говорит до вечера. Губа засчитывает как победу и три часа ходит гордый.`, `Уткін: «Так». Це все, що він каже до вечора. Губа зараховує як перемогу й три години ходить гордий.`, `Utkin: "Yes." That's all he says until evening. Guba counts it as a victory and walks around proud for three hours.`); }}, 1),
 ]}),
 E({id:'gm_utk_arg', w:3, cond:S=>fwd(S) && !S.flags.utGone && S.pos >= 2 && S.pos <= 8 && calm(S), scene:'road',
  title:tx(`ТЕЛЕФОН НА БРОНЕ`, `ТЕЛЕФОН НА БРОНІ`, `PHONE ON THE ARMOUR`),
  text:tx(`У Уткина и Губы спор. Губа приклеил телефон на броню «Урала» скотчем и вещает. Уткин стоит напротив и смотрит на телефон, как на противника. «Это эфир», говорит Губа. «Убери», говорит Уткин. Других слов у него сегодня нет.`,
          `В Уткіна й Губи суперечка. Губа приклеїв телефон на броню «Урала» скотчем і мовить. Уткін стоїть навпроти й дивиться на телефон, як на противника. «Це ефір», каже Губа. «Прибери», каже Уткін. Інших слів у нього сьогодні нема.`,
          `Utkin and Guba are arguing. Guba has taped a phone to the armour of a Ural and is broadcasting. Utkin stands opposite and stares at the phone like an enemy. "It's a stream," says Guba. "Off," says Utkin. He has no other words today.`),
  ch:[
   C({t:tx(`Телефон остаётся`, `Телефон лишається`, `The phone stays`), fx:{hype:6},
    h:tx(`Шум в сети. Уткин запомнит`, `Галас у мережі. Уткін запам'ятає`, `Buzz online. Utkin won't forget`),
    run:()=>{ uT(-4); return t3(`Уткин смотрит на вас, на телефон, на вас. «Хорошо». И уходит. Губа машет в камеру дрожащей рукой.`, `Уткін дивиться на вас, на телефон, на вас. «Добре». І йде. Губа махає в камеру тремтячою рукою.`, `Utkin looks at you, at the phone, at you. "Fine." And leaves. Guba waves at the camera with a shaky hand.`); }}, 2),
   C({t:tx(`Телефон убрать`, `Телефон прибрати`, `Take the phone down`), fx:{morale:3},
    h:tx(`Уткин оценит`, `Уткін оцінить`, `Utkin approves`),
    run:()=>{ uT(4); return t3(`Губа отклеивает скотч, а вместе с ним кусок краски. Уткин впервые за сутки доволен. Чат ничего не понял и поддержал.`, `Губа відклеює скотч, а разом із ним шматок фарби. Уткін уперше за добу задоволений. Чат нічого не зрозумів і підтримав.`, `Guba peels off the tape, and a patch of paint with it. Utkin is pleased for the first time in a day. Chat understood nothing and supported it.`); }}, -2),
   C({t:tx(`Телефон на каску`, `Телефон на каску`, `Phone goes on a helmet`), fx:{hype:4},
    h:tx(`Компромисс: никто не доволен`, `Компроміс: ніхто не задоволений`, `A compromise: nobody's happy`),
    run:()=>t3(`Телефон переезжает на каску Губы. Каска теперь не налезает на причёску, зато эфир идёт с высоты его роста. Уткин не комментирует. Он смотрит.`, `Телефон переїжджає на каску Губи. Каска тепер не налазить на зачіску, зате ефір іде з висоти його зросту. Уткін не коментує. Він дивиться.`, `The phone moves to Guba's helmet. The helmet no longer fits over his hair, but the stream now runs from his own eye level. Utkin doesn't comment. He watches.`)}, 1),
 ]}),
 E({id:'gm_fear', w:3, cond:S=>!S.msk && !S.end && S.hour >= 4 && calm(S), scene:'hq',
  title:tx(`А ЕСЛИ ОН СМОТРИТ`, `А ЯКЩО ВІН ДИВИТЬСЯ`, `WHAT IF HE'S WATCHING`),
  text:tx(`Губа сидит тихо, а это редкость. «Шеф, а если Пал Лаич смотрит мой стрим? Не весь, хоть кусок. С донатами». Он грызёт ноготь. Мистер П в это время, по данным Пескова, занят государственными делами.`,
          `Губа сидить тихо, а це рідкість. «Шефе, а якщо Пал Лаїч дивиться мій стрім? Не весь, хоч шматок. З донатами». Він гризе ніготь. Містер П у цей час, за даними Пєскова, зайнятий державними справами.`,
          `Guba sits quietly, which is rare. "Boss, what if Pal Laich is watching my stream? Not all of it, a bit. With donations." He chews a nail. Mr. P, according to Peskov, is busy with affairs of state.`),
  ch:[
   C({t:tx(`Пусть смотрит и ставит лайк`, `Хай дивиться й ставить лайк`, `Let him watch and like it`), fx:{hype:4, rage:3},
    h:tx(`Шум в сети, Кремль злее`, `Галас у мережі, Кремль лютіший`, `Buzz online, the Kremlin angrier`),
    run:()=>t3(`Губа смеётся нервно: «Ихи-хяхя». Потом ещё долго смотрит в камеру так, будто там кто-то есть.`, `Губа сміється нервово: «Іхі-хяхя». Потім іще довго дивиться в камеру так, наче там хтось є.`, `Guba laughs nervously: "Ihi-hyahya." Then he stares into the camera for a long while like someone's in there.`)}, 1),
   C({t:tx(`Выключи эфир на час`, `Вимкни ефір на годину`, `Stay off air for an hour`), fx:{hype:-4, rage:-3},
    h:tx(`Кремль чуть притихнет`, `Кремль трохи притихне`, `The Kremlin cools a little`),
    res:tx(`Губа выключает и выдыхает. Впервые за сутки у него нет аудитории, и он не знает, куда деть руки.`, `Губа вимикає й видихає. Уперше за добу в нього нема аудиторії, і він не знає, куди діти руки.`, `Guba goes dark and exhales. For the first time in a day he has no audience and doesn't know what to do with his hands.`)}, 1),
   C({t:tx(`Он смотрит. Следи за словами`, `Він дивиться. Стеж за словами`, `He's watching. Mind your words`), fx:{morale:-2},
    res:tx(`Следующий час Губа говорит «уважаемые» вместо «пиздец». Чат отмечает падение лексики.`, `Наступну годину Губа каже «шановні» замість «капець». Чат відзначає падіння лексики.`, `For the next hour Guba says "esteemed viewers" instead of "fuck". Chat notes the drop in vocabulary.`)}, -1),
 ]}),
 E({id:'gm_donation', w:3, cond:S=>fwd(S) && S.pos >= 2 && calm(S), scene:'road',
  title:tx(`ДОНАТ`, `ДОНАТ`, `A DONATION`),
  text:tx(`Телефон Губы оживает: донат. Робот читает сообщение ровным голосом: «Хесус, привет. Держись там. Колонну видно хорошо, лампу тоже». Губа смотрит в сторону, потом на вас. «Это не мне. Это чату. Кому-то в чате». Он держит телефон так, чтобы вы не видели имя.`,
          `Телефон Губи оживає: донат. Робот читає повідомлення рівним голосом: «Хесус, привіт. Тримайся там. Колону видно добре, лампу теж». Губа дивиться вбік, потім на вас. «Це не мені. Це чату. Комусь у чаті». Він тримає телефон так, щоб ви не бачили імені.`,
          `Guba's phone lights up: a donation. A robot voice reads it flatly: "Hesus, hi. Hang in there. The column looks great, the lamp too." Guba looks away, then at you. "That's not for me. That's for chat. Someone in chat." He holds the phone so you can't see the name.`),
  ch:[
   C({t:tx(`Читай вслух`, `Читай уголос`, `Read it out loud`), fx:{hype:6},
    h:tx(`Шум в сети`, `Галас у мережі`, `Buzz online`),
    run:()=>t3(`Робот зачитывает второй раз. Губа переводит: «Это он про лампу». Золики шлют ещё три доната, все про лампу.`, `Робот зачитує вдруге. Губа перекладає: «Це він про лампу». Золіки шлють іще три донати, усі про лампу.`, `The robot reads it a second time. Guba translates: "He means the lamp." The zoliks send three more donations, all about the lamp.`)}, 1),
   C({t:tx(`Деньги на солярку`, `Гроші на солярку`, `Put it toward diesel`), fx:{fuel:6},
    h:tx(`Немного топлива`, `Трохи пального`, `A little fuel`),
    run:()=>t3(`Донатов хватает на пять бочек. Губа записывает в блокнот: «Дизель, золики». Бухгалтерия впервые честная.`, `Донатів вистачає на п'ять бочок. Губа записує в блокнот: «Дизель, золіки». Бухгалтерія вперше чесна.`, `The donations cover five barrels. Guba writes in a notebook: "Diesel, zoliks." The books are honest for the first time.`)}, 1),
   C({t:tx(`А кто такой Хесус?`, `А хто такий Хесус?`, `Who is Hesus?`),
    h:tx(`Губа смутится`, `Губа збентежиться`, `Guba will squirm`),
    res:tx(`«Один знакомый, шеф. Далеко, в другом городе». Он отвечает так быстро, что вопрос не успевает закончиться.`, `«Один знайомий, шефе. Далеко, в іншому місті». Він відповідає так швидко, що питання не встигає закінчитися.`, `"A guy I know, boss. Far away, another city." He answers so fast the question hasn't finished yet.`)}, -1),
 ]}),
 E({id:'gm_radio', w:3, cond:S=>fwd(S) && S.pos >= 5 && S.pos <= 9 && calm(S), scene:'road',
  title:tx(`ПОЗЫВНОЙ`, `ПОЗИВНИЙ`, `A CALL SIGN`),
  text:tx(`Рация трещит: «Хесус, Хесус, ответь четвёртому». Колонна замирает. Губа на секунду забывает дышать. Позывного «Хесус» в списках нет. Связист, молодой парень из Кемерово, смотрит на него с гордостью.`,
          `Рація тріщить: «Хесус, Хесус, відповідай четвертому». Колона завмирає. Губа на секунду забуває дихати. Позивного «Хесус» у списках нема. Зв'язківець, молодий хлопець із Кемерова, дивиться на нього з гордістю.`,
          `The radio crackles: "Hesus, Hesus, answer Four." The column freezes. Guba forgets to breathe for a second. There is no call sign "Hesus" on the roster. The radio operator, a young lad from Kemerovo, looks at him with pride.`),
  ch:[
   C({t:tx(`Позывной Губа, остальное в чат`, `Позивний Губа, решту в чат`, `Call sign is Guba. The rest goes to chat`),
    h:tx(`Губа выдохнет`, `Губа видихне`, `Guba breathes out`),
    run:()=>t3(`Связист извиняется и больше не повторяет. Губа смотрит на него с благодарностью и с подозрением.`, `Зв'язківець перепрошує й більше не повторює. Губа дивиться на нього з вдячністю й підозрою.`, `The operator apologises and doesn't repeat it. Guba looks at him with gratitude and suspicion.`)}, 1),
   C({t:tx(`Хесус так Хесус`, `Хесус то Хесус`, `Hesus it is, then`), fx:{morale:4},
    run:()=>t3(`Новый позывной утверждён. Бойцы произносят его так, будто ждут чуда. Губа соглашается, что чудо им не помешало бы.`, `Новий позивний затверджено. Бійці вимовляють його так, ніби чекають дива. Губа погоджується, що диво їм не завадило б.`, `The new call sign is approved. The men say it like they're expecting a miracle. Guba agrees a miracle wouldn't hurt.`)}, -1),
 ]}),
 E({id:'gm_horror', w:3, cond:S=>fwd(S) && S.pos >= 3 && night() && calm(S), scene:'road',
  title:tx(`ПУСТАЯ ЗАПРАВКА`, `ПОРОЖНЯ ЗАПРАВКА`, `AN EMPTY GAS STATION`),
  text:tx(`Ночь, пустая заправка, у колонки мигает лампа. Губа не выходит из «Тигра». «Шеф, я в хоррорах такое проходил. Сначала мигает свет, потом кто-то говорит "пойдём проверим", а дальше ранавэй, только уже поздно».`,
          `Ніч, порожня заправка, біля колонки блимає лампа. Губа не виходить із «Тигра». «Шефе, я в хорорах таке проходив. Спершу блимає світло, потім хтось каже "ходімо перевіримо", а далі ранавей, тільки вже пізно».`,
          `Night, an empty gas station, a lamp flickering by the pump. Guba won't get out of the Tigr. "Boss, I've played this in horror games. First the light flickers, then someone says 'let's go check', and then it's runaway, but too late."`),
  ch:[
   C({t:tx(`Проверим вместе`, `Перевіримо разом`, `We check it together`), fx:{fuel:8},
    h:tx(`Немного топлива. Губа оценит`, `Трохи пального. Губа оцінить`, `A little fuel. Guba approves`),
    run:()=>t3(`Вы идёте вместе. В подсобке спит сторож. Дизель есть. Губа кричит один раз, тихо.`, `Ви йдете разом. У підсобці спить сторож. Дизель є. Губа кричить один раз, тихо.`, `You go together. A night watchman sleeps in the back room. There's diesel. Guba screams once, quietly.`)}, 2),
   C({t:tx(`Иди один, начштаба`, `Іди сам, начштабу`, `Go alone, chief of staff`), fx:{fuel:8},
    h:tx(`Немного топлива. Губа обидится`, `Трохи пального. Губа образиться`, `A little fuel. Guba will sulk`),
    run:()=>t3(`Губа идёт. В подсобке спит сторож. Губа не кричит, но возвращается через минуту бледный и с дизелем.`, `Губа йде. У підсобці спить сторож. Губа не кричить, але повертається за хвилину блідий і з дизелем.`, `Guba goes. A watchman is asleep in the back. Guba doesn't scream, but he's back in a minute, pale, with diesel.`)}, -2),
   C({t:tx(`Уткин, сходи`, `Уткіне, сходи`, `Utkin, go`), fx:{fuel:8},
    h:tx(`Немного топлива`, `Трохи пального`, `A little fuel`),
    run:()=>{ uT(2); return t3(`Уткин выходит молча. Лампа гаснет, потом загорается. Он возвращается с ключом от колонки. Губа смотрит на него, как на героя фильма.`, `Уткін виходить мовчки. Лампа гасне, потім загоряється. Він повертається з ключем від колонки. Губа дивиться на нього, як на героя фільму.`, `Utkin walks out without a word. The lamp dies, then comes back on. He returns with the key to the pump. Guba looks at him like a movie hero.`); }}, 1),
 ]}),
 E({id:'gm_face', w:3, cond:S=>fwd(S) && S.pos >= 2 && S.pos <= 7 && calm(S), scene:'hq',
  title:tx(`ЛИЦО`, `ОБЛИЧЧЯ`, `THE FACE`),
  text:tx(`В чате второй час одно слово: «лицо». Губа держит камеру на ботинках и объясняет, что у начальника штаба лица не бывает, только должность. Чат не согласен. Золик из Новокузнецка предлагает хотя бы подбородок.`,
          `У чаті другу годину одне слово: «обличчя». Губа тримає камеру на черевиках і пояснює, що в начальника штабу обличчя не буває, тільки посада. Чат не згоден. Золік із Новокузнецька пропонує хоча б підборіддя.`,
          `Chat has typed one word for two hours: "face". Guba keeps the camera on his boots and explains that a chief of staff has no face, only a job title. Chat disagrees. A zolik from Novokuznetsk offers to settle for the chin.`),
  ch:[
   C({t:tx(`Покажи им лицо`, `Покажи їм обличчя`, `Show them your face`), fx:{hype:8},
    h:tx(`Шум в сети`, `Галас у мережі`, `Buzz online`),
    run:()=>t3(`Губа поворачивает камеру. Чат пишет «ну наконец». Через минуту Губа переворачивает её обратно. Он красный, как стоп-сигнал.`, `Губа повертає камеру. Чат пише «ну нарешті». За хвилину Губа перевертає її назад. Він червоний, як стоп-сигнал.`, `Guba turns the camera around. Chat types "finally." A minute later he flips it back. He's red as a brake light.`)}, -1),
   C({t:tx(`Нечего им показывать`, `Нічого їм показувати`, `Nothing to show them`),
    h:tx(`Губа оценит`, `Губа оцінить`, `Guba approves`),
    run:()=>t3(`Камера остаётся на ботинках. Чат учится узнавать Губу по обуви. К вечеру в комментариях уже две версии, чьи это ботинки.`, `Камера лишається на черевиках. Чат учиться впізнавати Губу за взуттям. До вечора в коментарях уже дві версії, чиї це черевики.`, `The camera stays on his boots. Chat learns to recognise Guba by his shoes. By evening there are two theories in the comments about whose boots they are.`)}, 1),
   C({t:tx(`Балаклаву надень`, `Балаклаву вдягни`, `Put on a balaclava`), fx:{hype:4},
    run:()=>t3(`Губа находит балаклаву. Чат в восторге. Через десять минут ему становится жарко, и он снова ходит с лицом.`, `Губа знаходить балаклаву. Чат у захваті. Через десять хвилин йому стає жарко, і він знову ходить з обличчям.`, `Guba finds a balaclava. Chat loves it. Ten minutes later he's too hot and goes back to having a face.`)}, 0),
 ]}),
 E({id:'gm_sleep', w:3, cond:S=>fwd(S) && S.pos >= 3 && calm(S), scene:'road',
  title:tx(`ГУБА СПИТ`, `ГУБА СПИТЬ`, `GUBA IS ASLEEP`),
  text:tx(`Губа заснул в кабине «Урала», телефон на груди, эфир идёт. Двенадцать тысяч человек смотрят, как он спит. В чате тихо, кто-то пишет «не будите». Он посапывает в такт дворникам.`,
          `Губа заснув у кабіні «Урала», телефон на грудях, ефір іде. Дванадцять тисяч людей дивляться, як він спить. У чаті тихо, хтось пише «не будіть». Він посапує в такт двірникам.`,
          `Guba has fallen asleep in a Ural cab, phone on his chest, stream still running. Twelve thousand people watch him sleep. Chat is quiet; someone types "don't wake him." He snores in time with the wipers.`),
  ch:[
   C({t:tx(`Не будить`, `Не будити`, `Let him sleep`), fx:{morale:2, hype:4},
    h:tx(`Губа оценит`, `Губа оцінить`, `Guba approves`),
    run:()=>t3(`Золики бдят до утра. Утром Губа просыпается, видит двенадцать тысяч и говорит «доброе утро» в пустоту, то есть в чат.`, `Золіки пильнують до ранку. Зранку Губа прокидається, бачить дванадцять тисяч і каже «добрий ранок» у порожнечу, тобто в чат.`, `The zoliks keep watch till morning. At dawn Guba wakes up, sees twelve thousand viewers and says good morning into the void, meaning chat.`)}, 2),
   C({t:tx(`Разбудить, есть дело`, `Розбудити, є справа`, `Wake him, there's work`),
    h:tx(`Губа обидится`, `Губа образиться`, `Guba will sulk`),
    res:tx(`Губа вскакивает и сразу говорит: «Я не спал». Чат пишет: «спал». Дело, кстати, пустяковое.`, `Губа схоплюється й одразу каже: «Я не спав». Чат пише: «спав». Справа, до речі, дрібна.`, `Guba jumps up and says right away: "I wasn't asleep." Chat types: "you were." The job, by the way, is trivial.`)}, -1),
   C({t:tx(`Уткин, накрой его`, `Уткіне, накрий його`, `Utkin, cover him up`),
    h:tx(`Губа оценит`, `Губа оцінить`, `Guba approves`),
    run:()=>{ uT(2); return t3(`Уткин молча накрывает Губу курткой. Это попадает в кадр. Чат молчит секунд двадцать, потом пишет «Дмитрий Валерьевич».`, `Уткін мовчки накриває Губу курткою. Це потрапляє в кадр. Чат мовчить секунд двадцять, потім пише «Дмитре Валерійовичу».`, `Utkin silently covers Guba with his jacket. It's in frame. Chat is silent for twenty seconds, then types "Dmitry Valeryevich."`); }}, 1),
 ]}),
 E({id:'gm_twitch', w:3, cond:S=>fwd(S) && S.pos >= 6 && calm(S), scene:'hq',
  title:tx(`ТВИЧ ЗАКРОЮТ`, `ТВІЧ ЗАКРИЮТЬ`, `TWITCH MAY GET BLOCKED`),
  text:tx(`Губа читает что-то с телефона и хмурится. «Шеф, пишут, что Твич в России могут закрыть. У меня сорок тысяч в эфире. Это больше, чем в Шахтах». Он говорит тихо, как о болезни родственника.`,
          `Губа читає щось із телефону й хмурнішає. «Шефе, пишуть, що Твіч у росії можуть закрити. У мене сорок тисяч в ефірі. Це більше, ніж у Шахтах». Він каже тихо, як про хворобу родича.`,
          `Guba reads something on his phone and frowns. "Boss, they say Twitch could get blocked in Russia. I've got forty thousand live. That's more than the whole of Shakhty." He says it quietly, like news of a relative's illness.`),
  ch:[
   C({t:tx(`Тогда быстрее в Москву`, `Тоді швидше до Москви`, `Then we hurry to Moscow`), fx:{morale:2},
    run:()=>t3(`Губа кивает: «Значит, чтобы успеть до блокировки, надо ехать». Он считает это логикой, и колонна слышит.`, `Губа киває: «Значить, щоб устигнути до блокування, треба їхати». Він вважає це логікою, і колона чує.`, `Guba nods: "So to beat the block, we need to move." He thinks that's logic, and the column hears him.`)}, 1),
   C({t:tx(`Перейдёшь на другой сайт`, `Перейдеш на інший сайт`, `Move to another site`),
    run:()=>t3(`«ВКонтакте? Там меня знают родственники и ещё трое». Он задумывается о карьере и не говорит о ней до вечера.`, `«ВКонтакте? Там мене знають родичі й іще троє». Він замислюється про кар'єру й не говорить про неї до вечора.`, `"VK? My relatives watch me there, plus three others." He starts thinking about his career and says nothing more about it until evening.`)}, 0),
   C({t:tx(`Не твоя забота`, `Не твоя турбота`, `Not your concern`), fx:{morale:-1},
    h:tx(`Губа обидится`, `Губа образиться`, `Guba will sulk`),
    res:tx(`Губа прячет телефон. Сорок тысяч в эфире и ни одного человека рядом, с кем можно об этом поговорить.`, `Губа ховає телефон. Сорок тисяч в ефірі й жодної людини поруч, з ким можна про це поговорити.`, `Guba pockets the phone. Forty thousand watching and nobody next to him to talk to about it.`)}, -1),
 ]}),
];
EVENTS.push(...STREAMS, ...MOM);

// ===================== ending: guba_stream =====================
const GL = lines => ({ru:lines.map(x=>x.ru).join('\n'), uk:lines.map(x=>x.uk).join('\n'), en:lines.map(x=>x.en).join('\n')});
ENDINGS.guba_stream = {tier:'secret', pic:'guba',
  title:tx(`ГУБА БЕРЁТ ВЛАСТЬ ЧЕРЕЗ СТРИМ`, `ГУБА БЕРЕ ВЛАДУ ЧЕРЕЗ СТРІМ`, `GUBA TAKES POWER VIA STREAM`),
  text:tx(`Губа включает эфир прямо в кабинете. К полудню смотрят четыре миллиона, к вечеру тридцать. Он спрашивает чат, что делать со страной, и чат отвечает. Окошко справа, ответы идут быстрее, чем из Думы. Первый вопрос: «Шойгу?». Вариантов три: «да», «нет» и «ихи». Песков говорит, что это не выборы. «Это не выборы» набирает 71%. Вы подписываете то, что проголосовали. Уткин смотрит в монитор и молчит дольше обычного.`,
          `Губа вмикає ефір просто в кабінеті. До обіду дивляться чотири мільйони, до вечора тридцять. Він питає чат, що робити з країною, і чат відповідає. Віконце праворуч, відповіді йдуть швидше, ніж із Думи. Перше питання: «Шойгу?». Варіантів три: «так», «ні» й «іхі». Пєсков каже, що це не вибори. «Це не вибори» набирає 71%. Ви підписуєте те, за що проголосували. Уткін дивиться в монітор і мовчить довше, ніж зазвичай. Росіяни голосують із задоволенням: вперше результат не оголошують заздалегідь.`,
          `Guba goes live right in the office. By noon four million are watching, by evening thirty. He asks chat what to do with the country, and chat answers. A box on the right, answers faster than the Duma. First question: "Shoigu?" Three options: "yes", "no" and "ihi". Peskov says this is not an election. "This is not an election" gets 71%. You sign whatever they voted for. Utkin stares at the monitor and says nothing for longer than usual.`),
  why:tx(`Почему: вы слушали Губу, давали ему эфир, и он вырос из чата в страну. Бойцов {f}, народ {l}%, и все они уже в голосовании.`,
         `Чому: ви слухали Губу, давали йому ефір, і він виріс із чату в країну. Бійців {f}, народ {l}%, і всі вони вже в голосуванні.`,
         `Why: you listened to Guba and gave him airtime, and he grew from a chat into a country. {f} fighters, people at {l}%, and every one of them is already voting.`)};
{ const L3 = [
    {ru:`· Пригожин: подписывает то, что проголосовал чат. Читает редко, чат это уважает.`, uk:`· Пригожин: підписує те, що проголосував чат. Читає рідко, чат це поважає.`, en:`· Prigozhin: signs whatever chat voted for. Reads it rarely; chat respects that.`},
    {ru:`· Мистер П: смотрит стрим с дачи и голосует вместе со всеми. Ник не раскрывает, чат догадался на второй день.`, uk:`· Містер П: дивиться стрім із дачі й голосує разом з усіма. Нік не розкриває, чат здогадався на другий день.`, en:`· Mr. P: watches the stream from his dacha and votes with everyone. Keeps his nickname secret; chat guessed on day two.`},
    {ru:`· Уткин: модератор. Банит молча.`, uk:`· Уткін: модератор. Банить мовчки.`, en:`· Utkin: moderator. Bans without a word.`},
    {ru:`· Губа: глава Общего чата. Голосование каждое утро по шести вопросам, самый частый: «пенсия?». Мама из Новокузнецка в чате старше всех и пишет капсом.`, uk:`· Губа: голова Загального чату. Голосування щоранку з шести питань, найчастіше: «пенсія?». Мама з Новокузнецька в чаті найстарша й пише капсом.`, en:`· Guba: head of the General Chat. A vote every morning on six questions; the most common is "pension?" His mum from Novokuznetsk is the oldest user in chat and types in all caps.`},
    {ru:`· Шойгу, Герасимов, Кадыров: попали в опрос. Двое вылетели в первом туре, третий проголосовал за себя сорок раз.`, uk:`· Шойгу, Герасимов, Кадиров: потрапили в опитування. Двоє вилетіли в першому турі, третій проголосував за себе сорок разів.`, en:`· Shoigu, Gerasimov, Kadyrov: put into a poll. Two were out in round one; the third voted for himself forty times.`},
  ]; ENDINGS.guba_stream.epi = GL(L3); }

if(typeof ACHIEVEMENTS !== 'undefined' && Array.isArray(ACHIEVEMENTS)){
  ACHIEVEMENTS.push({id:'a_guba_stream', ico:'📺', t:tx(`Губа в эфире`, `Губа в ефірі`, `Guba Goes Live`),
    d:tx(`Дайте Губе вести страну из чата`, `Дайте Губі вести країну з чату`, `Let Guba run the country from chat`), test:(S, end) => end === 'guba_stream'});
}

// ===================== reaching the ending: an extra choice in two late Moscow scenes =====================
const GATE = S => trust() >= 4 && streams() >= 2;
function inject(){
  const add = (id, ch) => { const e = EVENTS.find(x => x.id === id); if(!e || e.ch.some(c => c.end === 'guba_stream')) return; e.ch.push(ch); };
  add('x_msk_air', {t:tx(`Отдать эфир Губе: пусть чат решает`, `Віддати ефір Губі: хай чат вирішує`, `Hand the air to Guba: chat decides`), need:GATE, end:'guba_stream',
    h:tx(`Губа стримил для вас и вы ему верили. Страна голосует в чате`, `Губа стрімив для вас, і ви йому вірили. Країна голосує в чаті`, `Guba streamed for you and you trusted him. The country votes in chat`)});
  add('x_msk_throne', {t:tx(`Губа, включай стрим из кабинета`, `Губо, вмикай стрім із кабінету`, `Guba, start streaming from the office`), need:GATE, end:'guba_stream',
    h:tx(`Губа стримил для вас и вы ему верили. Страна голосует в чате`, `Губа стрімив для вас, і ви йому вірили. Країна голосує в чаті`, `Guba streamed for you and you trusted him. The country votes in chat`)});
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();

window.GUBA = {streams:STREAMS.map(e=>e.id), moments:MOM.map(e=>e.id), burst, toggle:toggleChat};
})();
