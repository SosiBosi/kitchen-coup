// ===================== Night & weather: real June daylight, one random weather per game =====================
// Hour 0 = 23 June 21:00 (START_HOUR). Central Russia in late June: sunset ~21:20, sunrise ~04:40.
// Night (22:00–04:59): no helicopter waves (queued at dawn instead), jumpier checkpoints, faster morale drain, risky forced marches.
// Weather (rolled once per game, S.wx): clear | heat (daytime fuel +25%) | storm (2 h: no helicopters, every leg +1 h) | fog (05:00–07:59: ambushes).
// Wraps engine functions only; anim.js reads window.NT for the arrival scenes.
(function(){
if(typeof S === 'undefined' && typeof newState !== 'function') return;

const hhOf = h => ((START_HOUR + h) % 24 + 24) % 24;
const phase = h => { const x = hhOf(h); return (x>=22 || x<5) ? 'night' : x<7 ? 'dawn' : x>=21 ? 'dusk' : 'day'; };
const isNight = h => phase(h)==='night';
const pad = n => String(n).padStart(2,'0') + ':00';

function rollWx(){ const r = RNG();
  const kind = r<0.40 ? 'clear' : r<0.65 ? 'heat' : r<0.85 ? 'storm' : 'fog';
  const w = {kind}; if(kind==='storm') w.at = 10 + Math.floor(RNG()*11); // 07:00–17:00 on the 24th
  return w; }
function wx(){ if(!S) return {kind:'clear'}; if(!S.wx) S.wx = rollWx(); return S.wx; }
const stormOn = h => { const w = wx(); return w.kind==='storm' && h>=w.at && h<w.at+2; };
const fogOn = h => wx().kind==='fog' && h>=8 && h<=10;             // 05:00–07:59 on the 24th
const heatOn = h => wx().kind==='heat' && hhOf(h)>=10 && hhOf(h)<=19 && h<24;
// what the sky is doing right now (for HUD and anim.js)
function now(h){ if(h==null) h = S ? S.hour : 0; const w = wx();
  if(stormOn(h)) return 'storm'; if(fogOn(h)) return 'fog'; if(heatOn(h)) return 'heat';
  if(w.kind==='storm' && h>=w.at+2 && h<w.at+6) return 'wet'; return 'clear'; }
window.NT = {hhOf, phase, isNight, now, wx, stormOn, fogOn, heatOn};

Object.assign(UI, {
  ntPh:   {night:tx(`Ночь`,`Ніч`,`Night`), dawn:tx(`Рассвет`,`Світанок`,`Dawn`), day:tx(`День`,`День`,`Day`), dusk:tx(`Вечер`,`Вечір`,`Evening`)},
  ntWx:   {clear:tx(`ясно`,`ясно`,`clear`), heat:tx(`жара`,`спека`,`heatwave`), storm:tx(`гроза`,`гроза`,`thunderstorm`), fog:tx(`туман`,`туман`,`fog`), wet:tx(`после грозы`,`після грози`,`after the storm`)},
  ntSky:  tx(`небо пустое до 05:00`,`небо порожнє до 05:00`,`no air until 05:00`),
  ntStormAt: tx(`гроза к {t}`,`гроза о {t}`,`storm at {t}`),
  ntFogAt:   tx(`к утру туман`,`під ранок туман`,`fog by morning`),
  ntHdr:  tx(`Погода`,`Погода`,`Weather`),
  ntNight:tx(`Ночь до рассвета в 04:40: вертолёты не взлетают, но посты нервные и чаще стреляют, а бойцы устают быстрее.`,
             `Ніч до світанку о 04:40: гелікоптери не злітають, зате пости нервові й частіше стріляють, а бійці втомлюються швидше.`,
             `Night until sunrise at 04:40: no helicopters, but checkpoints are jumpy and shoot more, and the men tire faster.`),
  ntForcedN: tx(`В темноте можно потерять машины в кювете`,`У темряві можна втратити машини в кюветі`,`In the dark, trucks end up in ditches`),
  ntStorm:tx(`Гроза ещё {n} ч: вертолёты на земле, но колонна ползёт, любой переход на час дольше.`,
             `Гроза ще {n} год: гелікоптери на землі, але колона повзе, будь-який перехід на годину довший.`,
             `Storm for {n} more h: helicopters grounded, but the column crawls, every leg takes an hour longer.`),
  ntStormSoon: tx(`К {t} придёт гроза: на два часа вертолётам будет не до вас, но дорога встанет.`,
             `О {t} прийде гроза: на дві години гелікоптерам буде не до вас, але дорога стане.`,
             `A storm is due at {t}: two hours without helicopters, but the road will crawl.`),
  ntHeat: tx(`Жара: на марше моторы съедают на четверть больше топлива.`,
             `Спека: на марші мотори з'їдають на чверть більше пального.`,
             `Heatwave: on the march engines burn a quarter more fuel.`),
  ntFog:  tx(`Туман до восьми утра: на въезде легко нарваться на засаду.`,
             `Туман до восьмої ранку: на в'їзді легко наскочити на засідку.`,
             `Fog until 8 a.m.: easy to drive into an ambush.`),
  ntDitchT: tx(`НОЧНОЙ МАРШ-БРОСОК`,`НІЧНИЙ МАРШ-КИДОК`,`NIGHT DASH`),
  ntDitch:  tx(`На скорости в темноте «Урал» ушёл в кювет и потянул за собой бензовоз. −{n} бойцов.`,
               `На швидкості в темряві «Урал» пішов у кювет і потягнув за собою бензовоз. −{n} бійців.`,
               `At speed in the dark, a Ural went into the ditch and took a fuel truck with it. −{n} men.`),
  ntFogT:   tx(`ЗАСАДА В ТУМАНЕ`,`ЗАСІДКА В ТУМАНІ`,`AMBUSH IN THE FOG`),
  ntFogAmb: tx(`{c}: из тумана по головной машине бьют из гранатомёта. Пока развернулись, стрелков уже нет. −{n} бойцов.`,
               `{c}: з туману по головній машині б'ють із гранатомета. Поки розвернулися, стрільців уже нема. −{n} бійців.`,
               `{c}: an RPG out of the fog hits the lead vehicle. By the time the column turns, the shooters are gone. −{n} men.`),
  ntSlow:   tx(`Гроза: колонна ползёт, переход занял лишний час`,`Гроза: колона повзе, перехід забрав зайву годину`,`Storm: the column crawls, the leg took an extra hour`),
  ntDawnHeli: tx(`Рассвет. Вертолёты, которые ждали ночь, поднимаются в воздух.`,`Світанок. Гелікоптери, що чекали ніч, піднімаються в повітря.`,`Dawn. The helicopters that waited out the night are taking off.`),
});

// ---- state ----
const _newState = newState;
newState = function(){ const s = _newState.apply(this, arguments); s.wx = rollWx(); return s; };

// ---- skip one undo snapshot (used when the storm adds an hour before march() snapshots) ----
let skipSnap = 0;
const _snap = snap;
snap = function(){ if(skipSnap){ skipSnap = 0; return; } return _snap.apply(this, arguments); };

// ---- hourTick: hold helicopter waves at night / in a storm; night drains morale ----
const _hourTick = hourTick;
hourTick = function(){
  if(!S || S.end) return _hourTick.apply(this, arguments);
  const nh = S.hour + 1, hold = isNight(nh) || stormOn(nh), old = S.flags.skyQuiet, mine = S.hour + 2;
  const hadHeli = S.queue.includes('x_heli');
  if(hold && !((old||0) > nh)) S.flags.skyQuiet = mine;
  const r = _hourTick.apply(this, arguments);
  if(hold && S.flags.skyQuiet === mine){ if(old == null) delete S.flags.skyQuiet; else S.flags.skyQuiet = old; }
  if(S.end) return r;
  // would a wave have come? remember it, so the dawn wave is explained
  if(hold && !S.queue.includes('x_heli')){ const TH = [60,80,95];
    if((S.waves < 3 && S.rage >= TH[S.waves]) || (S.rage >= 100 && S.hour - (S.flags.lastWave||0) >= 3)) S.flags.ntHeld = (S.flags.ntHeld||0) + 1; }
  else if(!hold && S.flags.ntHeld && !hadHeli && S.queue.includes('x_heli') && !S.flags.ntDawnSaid){ S.flags.ntDawnSaid = 1; log(T(UI.ntDawnHeli), 'bad'); }
  if(isNight(S.hour) && !S.ch2){ S.morale = clamp(S.morale - 1, 0, 100); if(!r && checkLose()) return true; }
  return r;
};

// ---- checkpoints are jumpier at night ----
const _rollStance = rollStance;
rollStance = function(i){ let st = _rollStance.apply(this, arguments);
  if(S && isNight(S.hour) && !(S.rage>=100 && st==='pass')){
    if(st==='block' && RNG()<0.35) st = 'shoot';
    else if(st==='pass' && RNG()<0.15) st = 'block'; }
  return st; };

// ---- march: storm slows, heat burns fuel, night dash crashes, dawn fog ambushes ----
const _march = march;
march = function(){
  if(!S || S.end) return _march.apply(this, arguments);
  const h = legHours(), can = h && S.fuel >= legFuel(); if(!can) return _march.apply(this, arguments);
  const h0 = S.hour, forced = !!S.forced, dir = S.dir;
  if(stormOn(h0) || stormOn(h0+1)){ snap(); skipSnap = 1; log(T(UI.ntSlow), 'bad');
    if(hourTick()){ skipSnap = 0; return; } }
  const darkLeg = forced && (isNight(S.hour) || isNight(S.hour+1));
  let heatX = 0; for(let k=0;k<h;k++) if(heatOn(S.hour+k)) heatX += 2;
  const posBefore = S.pos, r = _march.apply(this, arguments); skipSnap = 0;
  if(S.end || S.pos === posBefore) return r;
  if(heatX) S.fuel = Math.max(0, S.fuel - heatX);
  const nm = T(ROUTE[S.pos].nm);
  if(darkLeg && RNG() < 0.4){ const l = 80 + Math.round(RNG()*120); S.fighters = Math.max(0, S.fighters - l); S.morale = clamp(S.morale-4, 0, 100);
    log(T(UI.ntDitchT) + ' −' + l, 'bad'); report('army', UI.ntDitchT, T(UI.ntDitch).replace('{n}', fmt(l)), 1); }
  if(fogOn(S.hour) && !S.ch2 && dir > 0){ const st = S.stance[S.pos], p = (st==='block'||st==='shoot') ? 0.35 : 0.15;
    if(RNG() < p){ const l = 100 + Math.round(RNG()*150); S.fighters = Math.max(0, S.fighters - l); S.morale = clamp(S.morale-5, 0, 100); S.flags.shots = (S.flags.shots||0)+1;
      log(T(UI.ntFogT) + ' −' + l, 'bad'); report('army', UI.ntFogT, T(UI.ntFogAmb).replace('{c}', nm).replace('{n}', fmt(l)), 1); } }
  if(!S.end) checkLose();
  return r;
};

// ---- HUD item + plain-words weather line in the stop panel ----
function wxLabel(){ const h = S.hour, w = wx(), n = now(h);
  let v = T(UI.ntWx[n] || UI.ntWx.clear);
  if(n==='clear' && w.kind==='storm' && h < w.at) v = T(UI.ntStormAt).replace('{t}', pad(hhOf(w.at)));
  else if(n==='clear' && w.kind==='fog' && h < 8) v = T(UI.ntFogAt);
  else if(n==='clear' && w.kind==='heat' && phase(h)!=='night' && h < 24) v = T(UI.ntWx.heat);
  if(isNight(h) || stormOn(h)) v += ' · ' + T(UI.ntSky);
  return v; }
const _render = render;
render = function(){ const r = _render.apply(this, arguments);
  if(window.__autoplay || !S) return r;
  try {
    const hud = $('hud'); if(hud && hud.insertAdjacentHTML){ const ph = phase(S.hour), ic = {night:'🌙', dawn:'🌅', day:'☀', dusk:'🌇'}[ph];
      hud.insertAdjacentHTML('beforeend', `<div class="hud-i nt"><div class="hud-l">${ic} ${T(UI.ntPh[ph])}</div><div class="hud-v${now(S.hour)==='storm'||isNight(S.hour)?' good':''}">${wxLabel()}</div></div>`); }
    const A = $('actions'); if(A && !S.ch2 && A.querySelector && !A.querySelector('.ntw')){
      const h = S.hour, w = wx(), lines = [];
      if(isNight(h) || isNight(h+1)) lines.push(T(UI.ntNight));
      if(stormOn(h)) lines.push(T(UI.ntStorm).replace('{n}', w.at+2-h));
      else if(w.kind==='storm' && w.at > h && w.at - h <= 3) lines.push(T(UI.ntStormSoon).replace('{t}', pad(hhOf(w.at))));
      if(heatOn(h) || heatOn(h+1)) lines.push(T(UI.ntHeat));
      if(fogOn(h) || fogOn(h+1)) lines.push(T(UI.ntFog));
      if(lines.length){ const d = document.createElement('div'); d.className = 'adv warn ntw'; d.innerHTML = `<b>${T(UI.ntHdr)}:</b> ${lines.join(' ')}`;
        const sub = A.querySelector('.sub'); if(sub) sub.before(d); else A.prepend(d); }
      if(isNight(h) || isNight(h+1)) A.querySelectorAll('button').forEach(b=>{ if(b.innerHTML.startsWith(T(UI.forced))){ const hint = b.querySelector('.hint'); if(hint && !hint.dataset.nt){ hint.dataset.nt = 1; hint.textContent += '. ' + T(UI.ntForcedN); } } });
    }
  } catch(e){ console.warn(e); }
  return r; };

// ---- events ----
const road = S => !S.ch2 && S.pos>=1 && S.pos < ROUTE.length-1;
const nightC = S => road(S) && isNight(S.hour);
const nextKnown = () => { const i = S.pos + S.dir; if(i>=0 && i<ROUTE.length){ ensureStance(i); S.known[i] = 1; S.flags.intelHour = S.hour; return T(ROUTE[i].nm); } return ''; };
const lose = (a, b) => { const l = a + Math.round(RNG()*b); S.fighters = Math.max(0, S.fighters - l); return l; };

EVENTS.push(
  {id:'nt_gai', w:2, cond:S=>nightC(S) && S.dir>0, pic:'army', scene:'police',
   title:tx(`НОЧНОЙ ПОСТ ДПС`,`НІЧНИЙ ПОСТ ДПС`,`3 A.M. TRAFFIC STOP`),
   text:tx(`Три часа ночи, пост ДПС. Инспектор выходит с жезлом, видит танк и долго листает планшет в поисках нужной статьи.`,
           `Третя ночі, пост ДПС. Інспектор виходить із жезлом, бачить танк і довго гортає планшет у пошуках потрібної статті.`,
           `3 a.m., traffic police post. The officer steps out with his baton, sees a tank, and scrolls his tablet looking for the right fine.`),
   ch:[
    {t:tx(`Проехать молча`,`Проїхати мовчки`,`Drive past`), h:tx(`Ничего не теряем, но он доложит наверх, где мы`,`Нічого не втрачаємо, але він доповість нагору, де ми`,`Costs nothing, but he'll report where we are`), fx:{rage:4},
     res:tx(`Инспектор отдаёт честь девятому танку подряд. Рация у него в руке шипит до рассвета.`,`Інспектор віддає честь дев'ятому танку поспіль. Рація в його руці шипить до світанку.`,`He salutes the ninth tank in a row. His radio hisses until dawn.`)},
    {t:tx(`Попросить показать объезд`,`Попросити показати об'їзд`,`Ask him for a detour`), h:tx(`Он знает, кто ждёт на следующем посту. Крюк съест топливо`,`Він знає, хто чекає на наступному посту. Гак з'їсть пальне`,`He knows who's at the next checkpoint. The detour burns fuel`), fx:{fuel:-6},
     run:()=>{ const n = nextKnown(); return T(tx(`Инспектор рисует схему на обороте протокола. Про ${n} он знает всё, включая имя кума начальника.`,`Інспектор малює схему на звороті протоколу. Про ${n} він знає все, навіть ім'я кума начальника.`,`He sketches a map on the back of a ticket. He knows everything about ${n}, including the chief's best man.`)); }},
    {t:tx(`Выписать штраф ему`,`Виписати штраф йому`,`Write HIM a ticket`), h:tx(`Ролик разлетится по сети. Кремлю не понравится`,`Ролик розлетиться мережею. Кремлю не сподобається`,`The clip goes viral. The Kremlin won't like it`), fx:{hype:10, popcorn:4, rage:5},
     res:tx(`«Стоянка на пути следования колонны». Инспектор расписывается. К утру видео в каждом канале.`,`«Стоянка на шляху колони». Інспектор розписується. До ранку відео в кожному каналі.`,`"Parking in the path of a convoy." He signs it. By morning it's on every channel.`)},
   ]},
  {id:'nt_sleepy', w:2, cond:S=>nightC(S) && S.hour>=4, pic:'prig@road', scene:'road',
   title:tx(`ВОДИТЕЛИ ЗАСЫПАЮТ`,`ВОДІЇ ЗАСИНАЮТЬ`,`DRIVERS NODDING OFF`),
   text:tx(`Пятый час ночью за рулём. Один «Урал» уже поцеловал отбойник, водитель уверяет, что моргнул.`,
           `П'ята година вночі за кермом. Один «Урал» уже поцілував відбійник, водій запевняє, що просто кліпнув.`,
           `Hour five of night driving. One Ural already kissed the guardrail. The driver swears he just blinked.`),
   ch:[
    {t:tx(`Встать на час`,`Стати на годину`,`Stop for an hour`), h:tx(`Бойцы выспятся, но потеряем час`,`Бійці виспляться, але втратимо годину`,`The men sleep, but we lose an hour`), fx:{morale:8},
     run:()=>{ if(hourTick()) return ''; return T(tx(`Колонна спит в кабинах. Храп слышно до соседней области.`,`Колона спить у кабінах. Хропіння чути аж у сусідній області.`,`The column sleeps in the cabs. The snoring carries into the next region.`)); }},
    {t:tx(`Выгрести энергетики с заправки`,`Вигребти енергетики з заправки`,`Clear out a gas station's energy drinks`), h:tx(`Едем дальше. Местным это не понравится`,`Їдемо далі. Місцевим це не сподобається`,`We keep going. Locals won't like it`), fx:{morale:4, love:-5},
     res:tx(`С полок уходит всё, до последней банки. Кассир пробивает это как форс-мажор.`,`З полиць іде все, до останньої банки. Касир пробиває це як форс-мажор.`,`Every last can is gone. The cashier rings it up as force majeure.`)},
    {t:tx(`Гнать как есть`,`Гнати як є`,`Push on`), h:tx(`Не теряем время, но кто-то уедет в кювет`,`Не втрачаємо часу, але хтось поїде в кювет`,`No time lost, but someone ends up in a ditch`),
     run:()=>{ if(RNG()<0.5){ const l = lose(40, 70); return T(tx(`Под утро два грузовика в кювете. −${l} бойцов.`,`Під ранок дві вантажівки в кюветі. −${l} бійців.`,`By dawn two trucks are in the ditch. −${l} men.`)); }
       return T(tx(`Обошлось. Водители не помнят последние сорок километров.`,`Обійшлося. Водії не пам'ятають останніх сорока кілометрів.`,`It works out. Nobody remembers the last forty kilometres.`)); }},
   ]},
  {id:'nt_lights', w:2, cond:S=>nightC(S), pic:'prig@night', scene:'road',
   title:tx(`ФАРЫ`,`ФАРИ`,`HEADLIGHTS`),
   text:tx(`Над трассой гудит невидимый самолёт. Губа: «Ил-22. Пересчитывает нас по фарам».`,
           `Над трасою гуде невидимий літак. Губа: «Іл-22. Перераховує нас по фарах».`,
           `An unseen plane drones over the highway. Guba: "Il-22. It's counting us by our headlights."`),
   ch:[
    {t:tx(`Погасить фары`,`Погасити фари`,`Lights off`), h:tx(`Кремль не узнает, сколько нас. Пойдём медленнее, потеряем час`,`Кремль не дізнається, скільки нас. Підемо повільніше, втратимо годину`,`The Kremlin won't know our numbers. We go slower and lose an hour`), fx:{rage:-6},
     run:()=>{ if(hourTick()) return ''; return T(tx(`Колонна ползёт по разметке на ощупь. В штабах до утра спорят, сколько вас: две тысячи или двадцать.`,`Колона повзе по розмітці навпомацки. У штабах до ранку сперечаються, скільки вас: дві тисячі чи двадцять.`,`The column feels its way along the road markings. HQ argues till dawn whether you're two thousand or twenty.`)); }},
    {t:tx(`Ехать с фарами`,`Їхати з фарами`,`Keep them on`), h:tx(`Не теряем время. Кремль пересчитает каждую машину`,`Не втрачаємо часу. Кремль перерахує кожну машину`,`No time lost. The Kremlin counts every truck`), fx:{rage:6, morale:2},
     res:tx(`Колонна светится на тридцать километров. Где-то в Москве аналитик впервые за год видит всё чётко.`,`Колона світиться на тридцять кілометрів. Десь у Москві аналітик уперше за рік бачить усе чітко.`,`The column glows for thirty kilometres. Somewhere in Moscow an analyst sees clearly for the first time this year.`)},
   ]},
  {id:'nt_tg', w:2, cond:S=>nightC(S), pic:'prig@phone', scene:'road',
   title:tx(`ТРИ ЧАСА НОЧИ, TELEGRAM`,`ТРЕТЯ НОЧІ, TELEGRAM`,`3 A.M. TELEGRAM`),
   text:tx(`Каналы сообщают, что колонна под Тулой, под Воронежем и уже у Кремля. У всех прибавились подписчики.`,
           `Канали повідомляють, що колона під Тулою, під Воронежем і вже біля Кремля. У всіх побільшало підписників.`,
           `Channels report the column is near Tula, near Voronezh, and already at the Kremlin. Everyone gained subscribers.`),
   ch:[
    {t:tx(`Записать голосовое`,`Записати голосове`,`Record a voice note`), h:tx(`Шум в сети. Кремль разозлится и узнает, где мы на самом деле`,`Галас у мережі. Кремль розлютиться й дізнається, де ми насправді`,`Internet buzz. The Kremlin gets angry and learns where we really are`), fx:{hype:12, rage:6},
     res:tx(`Голосовое на четыре минуты, из них три, про снаряды. Каналы перепечатывают с пометкой «срочно».`,`Голосове на чотири хвилини, з них три, про снаряди. Канали передруковують з позначкою «терміново».`,`A four-minute voice note, three of them about shells. Channels repost it as "URGENT".`)},
    {t:tx(`Пусть пишут`,`Хай пишуть`,`Let them talk`), h:tx(`Чем больше версий, тем меньше Кремль понимает. Но о нас начнут забывать`,`Що більше версій, то менше Кремль розуміє. Але про нас почнуть забувати`,`More versions, less clarity for the Kremlin. But we fade from the news`), fx:{rage:-5, hype:-6},
     res:tx(`К утру колонна, по данным каналов, находится в семи местах одновременно.`,`До ранку колона, за даними каналів, перебуває в семи місцях одночасно.`,`By morning the column is, per Telegram, in seven places at once.`)},
   ]},
  {id:'nt_dawn', w:3, cond:S=>road(S) && phase(S.hour)==='dawn' && now(S.hour)!=='storm', pic:'army', scene:'road',
   title:tx(`РАССВЕТ НАД М4`,`СВІТАНОК НАД М4`,`SUNRISE ON THE M4`),
   text:tx(`04:40, над трассой встаёт солнце. Полколонны снимает рассвет на фоне танков, вторая половина спит в кузовах.`,
           `04:40, над трасою сходить сонце. Пів колони знімає світанок на тлі танків, друга половина спить у кузовах.`,
           `04:40, the sun comes up over the highway. Half the column is filming it behind the tanks. The other half is asleep in the trucks.`),
   ch:[
    {t:tx(`Пусть снимают`,`Хай знімають`,`Let them film`), h:tx(`Ролики разлетятся, бойцы воспрянут. Но по геометкам нас найдут`,`Ролики розлетяться, бійці збадьоряться. Але за геомітками нас знайдуть`,`Clips go viral, morale up. But geotags give us away`), fx:{popcorn:6, hype:8, morale:4, rage:5},
     res:tx(`Через час рассвет с танком набирает миллион просмотров. В комментариях уточняют, какой это километр.`,`За годину світанок із танком набирає мільйон переглядів. У коментарях уточнюють, який це кілометр.`,`An hour later the sunrise-with-tank has a million views. The comments are working out which kilometre it is.`)},
    {t:tx(`Телефоны в ящик`,`Телефони в скриньку`,`Phones in the box`), h:tx(`Кремль не узнает лишнего. Бойцы приуныют`,`Кремль не дізнається зайвого. Бійці занепадуть духом`,`The Kremlin learns nothing. Morale dips`), fx:{morale:-5, rage:-6},
     res:tx(`Ящик из-под патронов полон телефонов. Патронов в нём не было и раньше.`,`Скринька з-під набоїв повна телефонів. Набоїв у ній не було й раніше.`,`An ammo crate full of phones. There was never any ammo in it anyway.`)},
   ]},
  {id:'nt_fog', w:4, cond:S=>road(S) && fogOn(S.hour) && S.dir>0, pic:'prig@road', scene:'road',
   title:tx(`ТУМАН`,`ТУМАН`,`FOG`),
   text:tx(`Туман лёг на трассу так, что из кабины не видно капот. Местные говорят, впереди кто-то окопался.`,
           `Туман ліг на трасу так, що з кабіни не видно капота. Місцеві кажуть, попереду хтось окопався.`,
           `The fog is so thick you can't see the hood from the cab. Locals say someone dug in up ahead.`),
   ch:[
    {t:tx(`Пустить «Тигр» вперёд`,`Пустити «Тигр» уперед`,`Send a Tigr ahead`), h:tx(`Узнаем, кто ждёт на следующем посту. Уйдёт топливо`,`Дізнаємося, хто чекає на наступному посту. Піде пальне`,`We learn who's at the next post. Burns fuel`), fx:{fuel:-6},
     run:()=>{ const n = nextKnown(); return T(tx(`«Тигр» возвращается через сорок минут с докладом про ${n} и чужой фуражкой на капоте.`,`«Тигр» повертається за сорок хвилин із доповіддю про ${n} і чужим кашкетом на капоті.`,`The Tigr returns forty minutes later with a report on ${n} and someone else's cap on the hood.`)); }},
    {t:tx(`Переждать до солнца`,`Перечекати до сонця`,`Wait for the sun`), h:tx(`Безопасно, но потеряем час`,`Безпечно, але втратимо годину`,`Safe, but we lose an hour`),
     run:()=>{ if(hourTick()) return ''; return T(tx(`К семи туман уходит в поле. На обочине видны свежие окопы, пустые.`,`До сьомої туман іде в поле. На узбіччі видно свіжі окопи, порожні.`,`By seven the fog drifts off. Fresh trenches by the road, empty.`)); }},
    {t:tx(`Ехать вслепую`,`Їхати наосліп`,`Drive blind`), h:tx(`Не теряем время. Можно напороться на засаду`,`Не втрачаємо часу. Можна наскочити на засідку`,`No time lost. We might drive into an ambush`),
     run:()=>{ if(RNG()<0.4){ const l = lose(120, 140); S.flags.shots = (S.flags.shots||0)+1; return T(tx(`Из белой мглы бьёт пулемёт. Пока поняли, откуда,: −${l} бойцов.`,`З білої імли б'є кулемет. Поки зрозуміли звідки: −${l} бійців.`,`A machine gun opens up out of the white. By the time you find it: −${l} men.`)); }
       return T(tx(`Проскочили. Где-то сбоку в тумане кто-то долго кричал в рацию.`,`Проскочили. Десь збоку в тумані хтось довго кричав у рацію.`,`You slip through. Somewhere in the fog someone yells into a radio for a long time.`)); }},
   ]},
  {id:'nt_storm', w:4, cond:S=>road(S) && stormOn(S.hour), pic:'prig@road', scene:'road',
   title:tx(`ГРОЗА`,`ГРОЗА`,`THUNDERSTORM`),
   text:tx(`Над трассой гроза стеной. Вертолёты стоят на аэродромах, «Уралы» плывут по обочине.`,
           `Над трасою гроза стіною. Гелікоптери стоять на аеродромах, «Урали» пливуть узбіччям.`,
           `A wall of thunderstorm over the highway. Helicopters are grounded, the Urals are swimming along the shoulder.`),
   ch:[
    {t:tx(`Гнать, пока небо пустое`,`Гнати, поки небо порожнє`,`Push while the sky is empty`), h:tx(`Кремль потеряет нас из виду. Уйдёт топливо, кого-то стащит в кювет`,`Кремль загубить нас з поля зору. Піде пальне, когось стягне в кювет`,`The Kremlin loses track of us. Burns fuel, someone slides into a ditch`), fx:{fuel:-8, rage:-8},
     run:()=>{ if(RNG()<0.35){ const l = lose(50, 70); return T(tx(`Бензовоз сложился на мокром асфальте. −${l} бойцов, но колонна прошла под самым носом у штаба округа.`,`Бензовоз склався на мокрому асфальті. −${l} бійців, але колона пройшла під самим носом у штабу округу.`,`A fuel truck jackknifes on wet asphalt. −${l} men, but the column slips right past district HQ.`)); }
       return T(tx(`Под ливнем колонна проходит два поста. Постовые не выходят из будок.`,`Під зливою колона проходить два пости. Постові не виходять із будок.`,`In the downpour the column passes two checkpoints. Nobody steps out of the booths.`)); }},
    {t:tx(`Встать под мостом`,`Стати під мостом`,`Wait under a bridge`), h:tx(`Бойцы обсохнут, но потеряем час`,`Бійці обсохнуть, але втратимо годину`,`The men dry off, but we lose an hour`), fx:{morale:6},
     run:()=>{ if(hourTick()) return ''; return T(tx(`Под мостом три танка, сорок бойцов и местный рыбак, который не уйдёт ни при каком режиме.`,`Під мостом три танки, сорок бійців і місцевий рибалка, який не піде за жодного режиму.`,`Under the bridge: three tanks, forty men and a local fisherman who isn't leaving under any regime.`)); }},
    {t:tx(`Записать обращение под молнии`,`Записати звернення під блискавки`,`Record an address in the lightning`), h:tx(`Эпичное видео, шум в сети. Кремль оценит пафос`,`Епічне відео, галас у мережі. Кремль оцінить пафос`,`Epic footage, internet buzz. The Kremlin notices the drama`), fx:{hype:14, popcorn:5, rage:6},
     res:tx(`Молния бьёт точно на словах «где снаряды». Дубль один.`,`Блискавка б'є точно на словах «де снаряди». Дубль один.`,`Lightning strikes right on "where are the shells". One take.`)},
   ]},
  {id:'nt_mud', w:3, cond:S=>road(S) && now(S.hour)==='wet', pic:'army', scene:'road',
   title:tx(`ПОСЛЕ ГРОЗЫ`,`ПІСЛЯ ГРОЗИ`,`AFTER THE STORM`),
   text:tx(`Обочины превратились в кашу. Два «Урала» сели по оси, тягач на всю колонну один.`,
           `Узбіччя перетворилися на кашу. Два «Урали» сіли по осі, тягач на всю колону один.`,
           `The shoulders turned to porridge. Two Urals are stuck to the axles, and there's one tow truck for the whole column.`),
   ch:[
    {t:tx(`Вытаскивать`,`Витягати`,`Pull them out`), h:tx(`Сохраним машины, но потеряем час`,`Збережемо машини, але втратимо годину`,`Keep the trucks, lose an hour`),
     run:()=>{ if(hourTick()) return ''; return T(tx(`Тягач рвёт трос дважды, но вытаскивает обоих. Все в глине по пояс.`,`Тягач рве трос двічі, але витягає обох. Усі в глині по пояс.`,`The tow snaps its cable twice but gets both out. Everyone's mud to the waist.`)); }},
    {t:tx(`Бросить и пересадить людей`,`Кинути й пересадити людей`,`Leave them, move the men`), h:tx(`Без потери времени. Уйдёт топливо, бойцы приуныют`,`Без втрати часу. Піде пальне, бійці занепадуть духом`,`No time lost. Fuel lost, morale down`), fx:{fuel:-10, morale:-6},
     res:tx(`Два «Урала» остаются в поле. К вечеру местные снимут с них всё, кроме номеров.`,`Два «Урали» лишаються в полі. До вечора місцеві знімуть із них усе, крім номерів.`,`Two Urals stay in the field. By evening locals will have stripped everything but the plates.`)},
    {t:tx(`Позвать тракториста`,`Покликати тракториста`,`Call a local tractor`), need:S=>S.love>=40, h:tx(`Местные помогут, пока верят в нас. Поддержка потратится`,`Місцеві допоможуть, поки вірять у нас. Підтримка витратиться`,`Locals help while they still believe in us. Spends support`), fx:{love:-8, morale:3},
     res:tx(`МТЗ вытаскивает оба «Урала» за пачку сигарет и селфи с танком.`,`МТЗ витягає обидва «Урали» за пачку цигарок і селфі з танком.`,`A Belarus tractor pulls both Urals out for a pack of cigarettes and a selfie with a tank.`)},
   ]},
  {id:'nt_heat', w:3, cond:S=>road(S) && heatOn(S.hour), pic:'prig@road', scene:'road',
   title:tx(`ЖАРА`,`СПЕКА`,`HEATWAVE`),
   text:tx(`+34 в тени, а тени на М4 нет. В «Уралах» кипят радиаторы, в броне кипят бойцы.`,
           `+34 у тіні, а тіні на М4 немає. В «Уралах» кипять радіатори, у броні киплять бійці.`,
           `+34°C in the shade, and the M4 has no shade. Radiators boiling in the Urals, men boiling in the armour.`),
   ch:[
    {t:tx(`Встать у реки на час`,`Стати біля річки на годину`,`An hour by the river`), h:tx(`Бойцы воспрянут, моторы остынут. Потеряем час`,`Бійці збадьоряться, мотори охолонуть. Втратимо годину`,`Morale up, engines cool. We lose an hour`), fx:{morale:10},
     run:()=>{ if(hourTick()) return ''; return T(tx(`Пол колонны в реке в трусах и бронежилетах. Местные мальчишки снимают это лучше любого канала.`,`Пів колони в річці в трусах і бронежилетах. Місцеві хлопчаки знімають це краще за будь-який канал.`,`Half the column is in the river in underwear and body armour. Local kids film it better than any channel.`)); }},
    {t:tx(`Забрать воду на заправках`,`Забрати воду на заправках`,`Take the water from gas stations`), h:tx(`Едем дальше. Местным это не понравится`,`Їдемо далі. Місцевим це не сподобається`,`We keep going. Locals won't like it`), fx:{morale:4, love:-6},
     res:tx(`Холодильники пустеют за минуту. На кассе остаётся расписка с подписью «Музыкант».`,`Холодильники порожніють за хвилину. На касі лишається розписка з підписом «Музикант».`,`The fridges empty in a minute. The till gets an IOU signed "The Musician".`)},
    {t:tx(`Терпеть`,`Терпіти`,`Tough it out`), h:tx(`Не теряем время. Моторы съедят лишнее топливо, бойцы приуныют`,`Не втрачаємо часу. Мотори з'їдять зайве пальне, бійці занепадуть духом`,`No time lost. Engines eat extra fuel, morale down`), fx:{fuel:-6, morale:-6},
     res:tx(`Колонна едет с открытыми люками. Из одного торчат босые ноги.`,`Колона їде з відчиненими люками. З одного стирчать босі ноги.`,`The column drives with the hatches open. Bare feet stick out of one.`)},
   ]},
  {id:'nt_kvass', w:3, cond:S=>road(S) && heatOn(S.hour) && S.dir>0 && S.love>=35, pic:'army', scene:'road',
   title:tx(`КВАС ДЛЯ КОЛОННЫ`,`КВАС ДЛЯ КОЛОНИ`,`KVASS FOR THE COLUMN`),
   text:tx(`Как в Ростове несли кофе и шаурму, здесь выносят к дороге квас и холодную воду в канистрах.`,
           `Як у Ростові несли каву й шаурму, тут виносять до дороги квас і холодну воду в каністрах.`,
           `Like the coffee and shawarma in Rostov, here they carry kvass and cold water to the road in jerrycans.`),
   ch:[
    {t:tx(`Остановиться и поблагодарить`,`Зупинитися й подякувати`,`Stop and thank them`), h:tx(`Народ поверит в нас, бойцы воспрянут. Кремль увидит кадры`,`Народ повірить у нас, бійці збадьоряться. Кремль побачить кадри`,`People believe in us, morale up. The Kremlin sees the footage`), fx:{love:6, morale:5, rage:4},
     res:tx(`Бабушка наливает квас в кружку прямо на броне и спрашивает, кормят ли вас.`,`Бабуся наливає квас у кухоль просто на броні й питає, чи вас годують.`,`A grandma pours kvass into a mug right on the armour and asks if they feed you.`)},
    {t:tx(`Брать на ходу`,`Брати на ходу`,`Grab it on the move`), h:tx(`Не теряем время и не светимся. Местные обидятся`,`Не втрачаємо часу й не світимося. Місцеві образяться`,`No time lost, no footage. Locals feel snubbed`), fx:{morale:3, love:-3},
     res:tx(`Канистры передают в люки на скорости тридцать. Половина кваса на асфальте.`,`Каністри передають у люки на швидкості тридцять. Половина квасу на асфальті.`,`Jerrycans are passed into hatches at thirty km/h. Half the kvass ends up on the asphalt.`)},
   ]},
);
})();
