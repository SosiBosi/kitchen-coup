// ===================== Chapter: Storming Moscow =====================
// Entered from x_mkad ("enter the city") with a strong column. Each decision turn = 1 hour.
// State: S.msk = {stage, hour0, t, mode, def:{omon,rg,kant,taman,akhmat}, civ, civUs, held:{}, arm, agit, reg, mrp, law, bomb, ...}
// Hooks wrapped here: render, renderRostov, hourTick, checkLose, checkStuck (autoplay), fillWhy.
// Exports: window.startMoscowStorm(), window.renderMoscow(), window.mskBotStep().
(function(){
if(typeof EVENTS==='undefined' || typeof ENDINGS==='undefined') return;
const M = (ru, uk, en) => ({ru, uk, en});
const MAX_T = 9;

Object.assign(UI, {
  mskT:     M(`ШТУРМ МОСКВЫ`, `ШТУРМ МОСКВИ`, `STORMING MOSCOW`),
  mskIntro: M(`Колонна проходит МКАД у Варшавки. Экскаваторы перекопали съезды, но объезд есть в навигаторе. Губа: «Ну всё, приехали. Дальше каждый час, кварталы с людьми. Решай, как идём». Уткин уже пересчитал боекомплект.`,
              `Колона проходить МКАД біля Варшавки. Екскаватори перекопали з'їзди, але об'їзд є в навігаторі, як і все в Москві, крім здорового глузду. Губа: «Ну все, приїхали. Далі кожна година, квартали з людьми. Вирішуй, як ідемо». Уткін уже перерахував боєкомплект.`,
              `The column crosses the ring road at Varshavka. Excavators dug up the exits, but the navigator has a detour. Guba: "Well, here we are. From here every hour means blocks full of people. Decide how we go in." Utkin has already counted the ammo.`),
  mskHdr:   M(`ШТУРМ МОСКВЫ · {s} · ЧАС {t}/{n}`, `ШТУРМ МОСКВИ · {s} · ГОДИНА {t}/{n}`, `STORMING MOSCOW · {s} · HOUR {t}/{n}`),
  mskStat:  M(`Противник в городе ~{e}, наши ~{o}. Мирные жертвы: {c} (по нашей вине: {u}).`, `Противник у місті ~{e}, наші ~{o}. Мирні жертви: {c} (з нашої вини: {u}).`, `Enemy in the city ~{e}, ours ~{o}. Civilian deaths: {c} (caused by us: {u}).`),
  mskHeld:  M(`Наши объекты: {k}`, `Наші об'єкти: {k}`, `Held: {k}`),
  mskNone:  M(`нет`, `немає`, `none`),
  mskReg:   M(`Регионы «задумались»: {g}`, `Регіони «замислилися»: {g}`, `Regions "reconsidering": {g}`),
  mskMrpK:  M(`Мистер П: в Кремле (по словам Пескова)`, `Містер П: у Кремлі (за словами Пєскова)`, `Mr. P: in the Kremlin (per Peskov)`),
  mskMrpF:  M(`Мистер П: борт ушёл на северо-запад`, `Містер П: борт пішов на північний захід`, `Mr. P: his plane headed north-west`),
  mskLaw:   M(`военное положение`, `воєнний стан`, `martial law`),
  mskBomb:  M(`авиация бьёт по городу`, `авіація б'є по місту`, `aircraft are striking the city`),
  stHere:   M(`в городе против нас`, `у місті проти нас`, `in the city, against us`),
  stWay:    M(`в пути (~{n} ч)`, `у дорозі (~{n} год)`, `en route (~{n}h)`),
  stNeu:    M(`стоит, «ждёт приказа»`, `стоїть, «чекає наказу»`, `parked, "awaiting orders"`),
  stOurs:   M(`на нашей стороне`, `на нашому боці`, `on our side`),
  stFilm:   M(`снимает видео`, `знімає відео`, `filming a video`),
  stGone:   M(`уехали монтировать`, `поїхали монтувати`, `left to edit the footage`),
  mFast:    M(`Тактика: напролом`, `Тактика: напролом`, `Tactics: full speed`),
  mFastH:   M(`Противник слабее на 10%, но мирных в зоне боя почти вдвое больше. Нажмите, чтобы сменить`, `Противник слабший на 10%, але мирних у зоні бою майже вдвічі більше. Натисніть, щоб змінити`, `Enemy 10% weaker, but nearly twice the civilians in the line of fire. Click to switch`),
  mCare:    M(`Тактика: беречь мирных`, `Тактика: берегти мирних`, `Tactics: spare civilians`),
  mCareH:   M(`Мирных пострадает втрое меньше, но противник сильнее на 10%, а наши потери выше. Нажмите, чтобы сменить`, `Мирних постраждає втричі менше, але противник сильніший на 10%, а наші втрати вищі. Натисніть, щоб змінити`, `A third of the civilian harm, but the enemy is 10% stronger and our losses higher. Click to switch`),
  mAdv:     M(`▶ Вперёд: {n}`, `▶ Вперед: {n}`, `▶ Advance: {n}`),
  mStorm:   M(`⚔ Штурм: {n}`, `⚔ Штурм: {n}`, `⚔ Storm: {n}`),
  mVs:      M(`1 час · противник ~{e} · наши ~{o}`, `1 година · противник ~{e} · наші ~{o}`, `1 hour · enemy ~{e} · ours ~{o}`),
  mHold:    M(`⛨ Закрепиться на час`, `⛨ Закріпитися на годину`, `⛨ Dig in for an hour`),
  mHoldH:   M(`Решимость +8, мелкие стычки. К ним тоже подойдут подкрепления`, `Рішучість +8, дрібні сутички. До них теж підійдуть підкріплення`, `Morale +8, skirmishes. Their reinforcements arrive too`),
  mTalk:    M(`☎ Переговоры посреди штурма`, `☎ Переговори посеред штурму`, `☎ Negotiate mid-storm`),
  mTalkH:   M(`Без потери часа. Чем больше объектов у нас, тем сильнее рука`, `Без втрати часу. Що більше об'єктів у нас, то сильніша рука`, `Takes no time. The more we hold, the stronger our hand`),
  mTalkNo:  M(`Батька не берёт трубку`, `Батька не бере слухавку`, `Lukashenko isn't picking up`),
  mAir:     M(`📺 Прямой эфир из Останкино`, `📺 Прямий ефір з Останкіно`, `📺 Go live from Ostankino`),
  mAirH:    M(`Говорить со страной. Может закончить всё, так или иначе`, `Говорити з країною. Може закінчити все, так чи інакше`, `Talk to the country. It may end everything, one way or another`),
  mWinT:    M(`ПРОРЫВ`, `ПРОРИВ`, `BREAKTHROUGH`),
  mWin:     M(`{n}: прошли. Наши потери: {l}. Погибли мирные жители: {c}.`, `{n}: пройшли. Наші втрати: {l}. Загинули мирні жителі: {c}.`, `{n}: we're through. Our losses: {l}. Civilians killed: {c}.`),
  mFailT:   M(`ШТУРМ ЗАХЛЕБНУЛСЯ`, `ШТУРМ ЗАХЛИНУВСЯ`, `THE ASSAULT STALLS`),
  mFail:    M(`{n}: откатились. Наши потери: {l}, решимость −10. Погибли мирные жители: {c}.`, `{n}: відкотилися. Наші втрати: {l}, рішучість −10. Загинули мирні жителі: {c}.`, `{n}: we fell back. Our losses: {l}, morale −10. Civilians killed: {c}.`),
  mHoldT:   M(`ЧАС НА МЕСТЕ`, `ГОДИНА НА МІСЦІ`, `AN HOUR IN PLACE`),
  mHoldR:   M(`Бойцы отдыхают по очереди. Стычки на перекрёстках: −{l}. Губа: «Спим по сорок минут. Пока эти не подтянулись».`, `Бійці відпочивають по черзі. Сутички на перехрестях: −{l}. Губа: «Спимо по сорок хвилин. Поки ці не підтягнулися».`, `The men rest in shifts. Skirmishes at the crossroads: −{l}. Guba: "Forty-minute naps. Until they bring up reserves."`),
  uHereT:   M(`ДИВИЗИЯ В ГОРОДЕ`, `ДИВІЗІЯ В МІСТІ`, `A DIVISION ARRIVES`),
  uHere:    M(`{u}: вошла в город и заняла позиции против вас.`, `{u}: увійшла в місто й зайняла позиції проти вас.`, `{u} has entered the city and dug in against you.`),
  uNeuT:    M(`ДИВИЗИЯ ВСТАЛА`, `ДИВІЗІЯ СТАЛА`, `A DIVISION STOPS`),
  uNeu:     M(`{u}: встала у МКАД и «ждёт приказа». Приказ, видимо, тоже чего-то ждёт.`, `{u}: стала біля МКАДу й «чекає наказу». Наказ, схоже, теж чогось чекає.`, `{u} has parked at the ring road, "awaiting orders". The orders seem to be awaiting something too.`),
  uOursT:   M(`ДИВИЗИЯ С НАМИ`, `ДИВІЗІЯ З НАМИ`, `A DIVISION JOINS US`),
  uOurs:    M(`{u}: развернула башни. Комдив по рации: «Мы с вами. Только без телевизора».`, `{u}: розвернула башти. Комдив по рації: «Ми з вами. Тільки без телевізора».`, `{u} has turned its turrets around. The commander on the radio: "We're with you. Just keep the TV out of it."`),
  akhHereT: M(`«АХМАТ» ДОЕХАЛ`, `«АХМАТ» ДОЇХАВ`, `AKHMAT ARRIVES`),
  akhHere:  M(`«Ахмат» всё-таки доехал. Снял прибытие с трёх ракурсов и занял позиции у Садового.`, `«Ахмат» таки доїхав. Зняв прибуття з трьох ракурсів і зайняв позиції біля Садового.`, `Akhmat actually made it. Filmed its arrival from three angles and took positions on the Garden Ring.`),
  akhFilmT: M(`«АХМАТ» СНИМАЕТ`, `«АХМАТ» ЗНІМАЄ`, `AKHMAT IS FILMING`),
  akhFilm:  M(`«Ахмат» снимает у МКАД видео «штурма Москвы». Москва в кадре, фон.`, `«Ахмат» знімає біля МКАДу відео «штурму Москви». Москва в кадрі, тло.`, `Akhmat is filming "the storming of Moscow" at the ring road. Moscow is the backdrop.`),
  airT:     M(`АВИАЦИЯ НАД ГОРОДОМ`, `АВІАЦІЯ НАД МІСТОМ`, `AIRCRAFT OVER THE CITY`),
  airR:     M(`Удары по кварталам, где стоит колонна. Наши потери: {l}. Погибли мирные жители: {c}. По телевизору говорят, что это вы.`, `Удари по кварталах, де стоїть колона. Наші втрати: {l}. Загинули мирні жителі: {c}. По телевізору кажуть, що це ви.`, `Strikes on the blocks where the column stands. Our losses: {l}. Civilians killed: {c}. State TV says it was you.`),
});

const MSK_ST = [
  {id:'mkad',    nm:M(`МКАД`, `МКАД`, `Ring road`), mul:0.7, civ:20},
  {id:'butovo',  nm:M(`Варшавка · Южное Бутово`, `Варшавка · Південне Бутово`, `Varshavka · South Butovo`), mul:0.8, civ:120},
  {id:'sadovoe', nm:M(`Садовое кольцо`, `Садове кільце`, `Garden Ring`), mul:0.9, civ:80},
];
const MSK_TG = {
  kremlin:{nm:M(`Кремль`, `Кремль`, `the Kremlin`), mul:0.6, fix:3000, civ:30},
  mod:    {nm:M(`Минобороны · Фрунзенская`, `Міноборони · Фрунзенська`, `Defense Ministry · Frunzenskaya`), mul:0.45, fix:1000, civ:50},
  genstab:{nm:M(`Генштаб · Арбат`, `Генштаб · Арбат`, `General Staff · Arbat`), mul:0.45, fix:800, civ:60},
  tv:     {nm:M(`Останкино`, `Останкіно`, `Ostankino`), mul:0.3, fix:600, civ:40},
};
const MSK_U = {
  omon:  M(`ОМОН`, `ОМОН`, `Riot police`),
  rg:    M(`Росгвардия`, `Росгвардія`, `Rosgvardia`),
  kant:  M(`Кантемировская дивизия`, `Кантемирівська дивізія`, `Kantemirovskaya Division`),
  taman: M(`Таманская дивизия`, `Таманська дивізія`, `Tamanskaya Division`),
  akhmat:M(`«Ахмат»`, `«Ахмат»`, `Akhmat`),
};

// ---------- helpers ----------
const C_ = () => S.msk;
const mT = () => S.hour - S.msk.hour0;
const heldN = () => Object.keys(S.msk.held).length;
const heldNoK = () => ['mod','genstab','tv'].filter(k=>S.msk.held[k]).length;
const KREM_NEED = 2; // sites (of Ostankino, MoD, General Staff) needed before the Kremlin opens
function mAvail(k){ const C = C_(); if(C.stage < 2 || C.held[k]) return false; if(!C.first && !S.fired.x_msk_argue) return false;
  if(!C.first) return k !== 'kremlin' || heldNoK() >= KREM_NEED;
  if(k === 'kremlin') return heldNoK() >= KREM_NEED;
  return k === C.first || !!C.held[C.first]; }
function mLockWhy(k){ const C = C_();
  if(!C.first) return M(`сначала решите, куда бить`, `спершу вирішіть, куди бити`, `decide where to hit first`);
  if(k === 'kremlin') return M(`сначала возьмите ещё ${KREM_NEED - heldNoK()} из трёх объектов`, `спершу візьміть ще ${KREM_NEED - heldNoK()} з трьох об'єктів`, `take ${KREM_NEED - heldNoK()} more of the three sites first`);
  return M(`сначала ${T(MSK_TG[C.first].nm)}`, `спершу ${T(MSK_TG[C.first].nm)}`, `${T(MSK_TG[C.first].nm)} first`); }
const unitsWith = st => ['kant','taman'].filter(k=>S.msk.def[k].st===st).length;
function mOurs(){ const C = C_(); let o = S.fighters*(0.6 + S.morale/250) + C.arm + S.aa*200;
  for(const k in C.def) if(C.def[k].st==='ours') o += C.def[k].p*0.6;
  if(C.bombSafe && C.bomb) o *= 0.9; return Math.round(o); }
function mHere(){ const C = C_(); let s = 0; for(const k in C.def) if(C.def[k].st==='here') s += C.def[k].p; return s; }
function mTarget(k){ return k ? MSK_TG[k] : MSK_ST[Math.min(S.msk.stage+1, 2)]; }
function mEnemy(k){ const C = C_(), L = mTarget(k);
  let fix = L.fix||0; if(k==='kremlin'){ fix = (C.mrp==='fled' ? 2000 : 3800) - (C.vnuk ? 300 : 0); }
  let e = mHere()*L.mul + fix;
  if(k==='kremlin'){ e *= 1 - (C.held.mod?0.15:0) - (C.held.genstab?0.15:0) - (C.bridge?0.15:0); }
  e *= C.mode==='care' ? 1.1 : 0.9; if(C.scout) e *= 0.85; if(C.corr) e *= 1.1;
  return Math.max(300, Math.round(e)); }
function mOursVs(k){ const C = C_(); let o = mOurs();
  if(k==='kremlin' && C.kremBoost) o *= 1.15; if(k==='tv' && C.tvBoost) o *= 1.25; if(k==='mod' && C.modBoost) o *= 1.2; if(k==='genstab' && C.genBoost) o *= 1.2;
  return Math.round(o); }
// civilians hit by OUR fighting
function mCiv(base){ const C = C_(); if(!base) return 0;
  let n = base * (C.mode==='care' ? 0.35 : 1.8) * (0.6 + RNG()*0.8);
  if(C.corr) n *= 0.4; if(C.empty && C.empty > mT()) n *= 0.6; if(C.crowd && C.crowd > mT()) n *= 1.5;
  n = Math.round(n); C.civ += n; C.civUs += n; S.love = clamp(S.love - Math.ceil(n/15), 0, 100); return n; }
const rep = (pic, title, text, flash, scene) => report(pic, title, text, flash, scene||'tanks');
const sub = (s, o) => Object.keys(o).reduce((a,k)=>a.split('{'+k+'}').join(o[k]), s);

// ---------- prep options: 2 per hour ----------
const MSK_OPTS = [
  {id:'m_feed', t:M(`Накормить колонну`, `Нагодувати колону`, `Feed the column`), h:M(`Кейтеринг, ваше ремесло. Решимость +15`, `Кейтеринг, ваше ремесло. Рішучість +15`, `Catering is your trade. Morale +15`),
   fx:{morale:15}, res:M(`Полевая кухня встала у метро «Пражская». Очередь из бойцов и местных общая.`, `Польова кухня стала біля метро «Празька». Черга з бійців і місцевих спільна, перша справжня інтеграція за двадцять років.`, `A field kitchen sets up by Prazhskaya metro. Soldiers and locals share one queue.`)},
  {id:'m_luka', rep:1, t:M(`Позвонить Батьке`, `Подзвонити Батькові`, `Call Lukashenko`), h:M(`Батька ближе, Кремль остынет`, `Батька ближче, Кремль охолоне`, `Lukashenko warms up, the Kremlin cools`),
   fx:{luka:15, rage:-8}, res:M(`«Женя, ты уже в Москве?! Стой там. Ничего не ломай. Я перезвоню». Перезванивает через минуту, чтобы повторить.`, `«Женю, ти вже в Москві?! Стій там. Нічого не ламай. Я передзвоню». Передзвонює за хвилину, щоб повторити.`, `"Zhenya, you're IN Moscow?! Stay there. Don't break anything. I'll call back." He calls back a minute later to say it again.`)},
  {id:'m_agit', t:M(`Агитация в дивизиях`, `Агітація в дивізіях`, `Work on the divisions`), h:M(`Шанс от хайпа: армия скорее перейдёт к нам или встанет`, `Шанс від хайпу: армія радше перейде до нас або стане`, `Hype-based odds: the army is likelier to join us or stand aside`),
   chance:S=>0.3 + S.hype/150, ok:M(`В чатах Кантемировской и Таманской, ваши видео. Комбаты делают вид, что телефоны у бойцов давно изъяты.`, `У чатах Кантемирівської й Таманської, ваші відео. Комбати вдають, що телефони в бійців давно вилучені.`, `Your videos are all over the division group chats. Battalion commanders pretend the phones were confiscated ages ago.`),
   okRun:C=>{ C.agit++; }, failFx:{rage:5}, fail:M(`Агитаторов задержал особист. Листовки он оставил себе: «для отчёта».`, `Агітаторів затримав особіст. Листівки залишив собі: «для звіту».`, `A counterintelligence officer caught your agitators. He kept the leaflets "for the report".`)},
  {id:'m_tg', t:M(`Клич в Telegram`, `Клич у Telegram`, `Rally on Telegram`), need:S=>S.hype>=25, why:UI.needHype, wn:25,
   h:M(`Москвичи-добровольцы: +500 бойцов. Хайп потратится`, `Москвичі-добровольці: +500 бійців. Хайп витратиться`, `Moscow volunteers: +500 men. Spends hype`),
   fx:{hype:-20, fighters:500}, res:M(`Приходят охранники ТЦ, бывшие контрактники и двое курьеров с термосумками. Курьеров берут в разведку.`, `Приходять охоронці ТЦ, колишні контрактники й двоє кур'єрів з термосумками. Кур'єрів беруть у розвідку: місто знають, накази виконують за рейтинг.`, `Mall guards, ex-contract soldiers and two delivery couriers show up. The couriers go to recon.`)},
  {id:'m_corr', rep:1, t:M(`Предупредить жителей, открыть коридоры`, `Попередити жителів, відкрити коридори`, `Warn residents, open corridors`), h:M(`В этот час мирных пострадает втрое меньше. Противник тоже успеет подготовиться`, `Цієї години мирних постраждає втричі менше. Противник теж встигне підготуватися`, `This hour, far fewer civilians hurt. The enemy gets time to prepare too`),
   fx:{love:4}, run:C=>{ C.corr = 1; }, res:M(`По громкоговорителям: «Жители, уйдите от окон, проходы открыты». Многие уходят. Некоторые снимают, как уходят остальные.`, `Гучномовцями: «Жителі, відійдіть від вікон, проходи відкриті». Багато хто йде. Дехто знімає, як ідуть інші.`, `Loudspeakers: "Residents, stay away from windows, corridors are open." Many leave. Some film the others leaving.`)},
  {id:'m_scout', rep:1, t:M(`Разведка дворами`, `Розвідка дворами`, `Recon through the courtyards`), h:M(`Следующий бой, противник слабее на 15%. 100 человек в разведку`, `Наступний бій, противник слабший на 15%. 100 людей у розвідку`, `Next fight: enemy 15% weaker. 100 men go scouting`),
   fx:{fighters:-100}, run:C=>{ C.scout = 1; }, res:M(`Разведка вернулась со схемой постов и пакетом из «Пятёрочки». Схема точнее.`, `Розвідка повернулася зі схемою постів і пакетом із «П'ятірочки». Схема точніша.`, `Recon came back with a map of the checkpoints and a grocery bag. The map is more useful.`)},
  {id:'m_block', t:M(`Перекрыть МКАД за собой`, `Перекрити МКАД за собою`, `Seal the ring road behind you`), need:S=>['kant','taman'].some(k=>S.msk.def[k].st==='way'), why:M(`дивизии уже здесь`, `дивізії вже тут`, `divisions already here`),
   h:M(`Дивизии подойдут на час позже. Оставим 300 человек`, `Дивізії підійдуть на годину пізніше. Залишимо 300 людей`, `Divisions arrive an hour later. Costs 300 men`),
   fx:{fighters:-300}, run:C=>{ ['kant','taman'].forEach(k=>{ if(C.def[k].st==='way') C.def[k].eta++; }); }, res:M(`Фуры встали поперёк МКАД. Пробка до Химок. Москвичи впервые не замечают разницы.`, `Фури стали впоперек МКАДу. Затор до Хімок. Москвичі вперше не помічають різниці.`, `Trucks block the ring road. Traffic backs up to Khimki. Muscovites don't notice any difference.`)},
  {id:'m_arm', t:M(`Забрать технику Росгвардии`, `Забрати техніку Росгвардії`, `Seize Rosgvardia vehicles`), h:M(`Сила колонны +1 200. Кремль злее`, `Сила колони +1 200. Кремль лютіший`, `Column strength +1,200. The Kremlin gets angrier`),
   fx:{rage:8}, run:C=>{ C.arm += 1200; }, res:M(`На базе в Бутово стояли «Тигры» с документами и без экипажей. Экипажи «на совещании».`, `На базі в Бутово стояли «Тигри» з документами й без екіпажів. Екіпажі «на нараді».`, `The Butovo base had armored cars with paperwork and no crews. The crews are "in a meeting".`)},
  {id:'m_aa', t:M(`Привезти ПЗРК со склада в области`, `Привезти ПЗРК зі складу в області`, `Bring MANPADS from a regional depot`), h:M(`Две ракеты против авиации. Кремлю не понравится`, `Дві ракети проти авіації. Кремлю не сподобається`, `Two missiles for the aircraft. The Kremlin won't like it`),
   fx:{aa:2, rage:6}, res:M(`«Иглы» привезли в газели с надписью «Грузоперевозки». Это даже правда.`, `«Голки» привезли в газелі з написом «Вантажоперевезення». Це навіть правда.`, `The launchers arrive in a van marked "Moving services". Technically true.`)},
  {id:'m_speech', t:M(`Обращение с брони`, `Звернення з броні`, `Speech from the armor`), h:M(`Народ и сеть с нами. Кремль взбесится`, `Народ і мережа з нами. Кремль сказиться`, `The people and the internet rally. The Kremlin fumes`),
   fx:{love:8, hype:10, rage:8}, res:M(`Вы говорите про снаряды и кабинеты. Хлопают на «кабинетах». Видео в сети раньше, чем вы слезли.`, `Ви говорите про снаряди й кабінети. Плескають на «кабінетах». Відео в мережі раніше, ніж ви злізли.`, `You talk about shells and offices. Applause at "offices". The clip is online before you climb down.`)},
  {id:'m_rg', t:M(`Поговорить с Росгвардией`, `Поговорити з Росгвардією`, `Talk to Rosgvardia`), h:M(`Шанс от поддержки народа: часть Росгвардии уйдёт`, `Шанс від підтримки народу: частина Росгвардії піде`, `Odds depend on public support: some of Rosgvardia walks away`),
   chance:S=>0.25 + S.love/200, ok:M(`Два батальона сняли шлемы: «Нам за митинги платят, а не за это». Ушли строем.`, `Два батальйони зняли шоломи: «Нам за мітинги платять, а не за це». Пішли строєм, уперше без бабусь попереду.`, `Two battalions take their helmets off: "We're paid for protests, not this." They march away.`),
   okRun:C=>{ C.def.rg.p = Math.max(500, C.def.rg.p-1200); }, failFx:{morale:-5}, fail:M(`Переговорщика выслушали и отправили назад. Вежливо, с дубинкой.`, `Переговірника вислухали й відправили назад. Ввічливо, з кийком.`, `They heard your negotiator out and sent him back. Politely, with a baton.`)},
  {id:'m_bridge', t:M(`Занять Большой Каменный мост`, `Зайняти Великий Кам'яний міст`, `Take the Bolshoy Kamenny bridge`), need:S=>S.msk.stage>=2, why:M(`сначала Садовое`, `спершу Садове`, `reach the Garden Ring first`),
   h:M(`Кремль оборонять станет труднее на 15%. 200 человек на мост`, `Кремль обороняти стане важче на 15%. 200 людей на міст`, `The Kremlin is 15% harder to defend. 200 men on the bridge`),
   fx:{fighters:-200}, run:C=>{ C.bridge = 1; }, res:M(`Мост ваш. С него отличный вид на Кремль. Туристы просят подвинуть БТР из кадра.`, `Міст ваш. З нього чудовий вид на Кремль. Туристи просять посунути БТР з кадру.`, `The bridge is yours. Great view of the Kremlin. Tourists ask you to move the APC out of their shot.`)},
  {id:'m_medic', t:M(`Медпункт для всех`, `Медпункт для всіх`, `A first-aid post for everyone`), h:M(`Лечим своих и местных. Народ поверит, решимость чуть выше`, `Лікуємо своїх і місцевих. Народ повірить, рішучість трохи вища`, `Treat our men and locals alike. People believe in us, morale up a bit`),
   fx:{love:8, morale:5, fighters:-100}, res:M(`Медики работают в школьном спортзале. Местные приносят бинты, воду и вопросы.`, `Медики працюють у шкільному спортзалі. Місцеві приносять бинти, воду й запитання.`, `Medics work out of a school gym. Locals bring bandages, water and questions.`)},
  {id:'m_mayor', t:M(`Позвонить в мэрию`, `Подзвонити в мерію`, `Call City Hall`), h:M(`Мэрия перекроет улицы: два часа мирных на пути меньше. Кремль заметит`, `Мерія перекриє вулиці: дві години мирних на шляху менше. Кремль помітить`, `City Hall closes the streets: fewer civilians in the way for two hours. The Kremlin notices`),
   fx:{rage:4}, run:C=>{ C.empty = Math.max(C.empty||0, mT()+2); }, res:M(`В мэрии берут трубку со второго гудка: «Мы перекроем. Только плитку не трогайте».`, `У мерії беруть слухавку з другого гудка: «Ми перекриємо. Тільки плитку не чіпайте». Пріоритети столиці незмінні.`, `City Hall picks up on the second ring: "We'll close the streets. Just don't touch the paving tiles."`)},
  {id:'m_shaw', free:1, t:M(`Шаурма у метро`, `Шаурма біля метро`, `Shawarma by the metro`), h:M(`Для души. Ничего не стоит`, `Для душі. Нічого не коштує`, `For the soul. Costs nothing`),
   fx:{popcorn:8, morale:4}, res:M(`Продавец шаурмы у «Пражской» отказывается брать деньги. Потом передумывает. Потом снова отказывается.`, `Продавець шаурми біля «Празької» відмовляється брати гроші. Потім передумує. Потім знову відмовляється.`, `The shawarma guy at Prazhskaya refuses your money. Then changes his mind. Then refuses again.`)},
  {id:'m_selfie', free:1, t:M(`Разрешить селфи с танком`, `Дозволити селфі з танком`, `Allow selfies with the tank`), h:M(`Для души. Ничего не стоит`, `Для душі. Нічого не коштує`, `For the soul. Costs nothing`),
   fx:{popcorn:10, hype:3}, res:M(`Москвичи фотографируются с танком так же, как ростовчане утром. Только с другим выражением лица.`, `Москвичі фотографуються з танком так само, як ростовчани зранку. Тільки з виразом обличчя «а нам за це нічого не буде?».`, `Muscovites take selfies with the tank like Rostov did this morning. Different facial expression, though.`)},
];
const mOpt = id => MSK_OPTS.find(o=>o.id===id);
function mskTurn(){ const C = C_();
  const pool = MSK_OPTS.filter(o => (o.rep || !C.done[o.id]));
  const free = pool.filter(o=>o.free), real = pool.filter(o=>!o.free), pick = [];
  while(pick.length < 5 && real.length) pick.push(real.splice((RNG()*real.length)|0, 1)[0]);
  if(free.length) pick.push(free[(RNG()*free.length)|0]);
  C.opts = pick.map(o=>o.id); C.used = []; C.left = 2; }
function doMOpt(o){ const C = C_(); if(!o || S.end || C.used.includes(o.id) || (!o.free && C.left<1) || (o.need && !o.need(S))) return;
  snap(); C.used.push(o.id); if(!o.free) C.left--; C.done[o.id] = 1;
  apply(o.fx); if(o.run) o.run(C); let res = o.res ? T(o.res) : '';
  if(o.chance){ if(RNG() < o.chance(S)){ if(o.okRun) o.okRun(C); res = T(o.ok); } else { apply(o.failFx); res = T(o.fail); } }
  log(T(o.t)); if(checkLose()) return;
  rep(['prig@map','prig@phone','prig@road','prig@think'][C.used.length%4], o.t, res, 0, 'hq');
  if(!window.__autoplay){ save(); nextEvent(); } }

// ---------- the hour passes ----------
function mskTick(){ const C = C_();
  Object.assign(S.flags, {skyQuiet:S.hour+999, warSeen:1, surround:1, evac:1});
  const shim = !S.ch2; if(shim) S.ch2 = {msk:1, kind:'msk', turn:0, def:0, waves:[]};
  let r; try { r = hourTick(); } finally { if(shim && S.ch2 && S.ch2.msk) S.ch2 = null; }
  if(S.end) return true;
  S.queue = S.queue.filter(id => (id||'').startsWith('x_msk'));
  C.t = mT(); C.scout = 0; C.corr = 0;
  // divisions arrive and decide
  for(const k of ['kant','taman']){ const U = C.def[k]; if(U.st!=='way' || C.t < U.eta) continue;
    let po = 0.1 + S.love/400 + S.hype/500 + C.agit*0.12 + (C.held.genstab?0.12:0) + (C.bomb?0.12:0) + (C.promise[k]?0.2:0) - (C.threat[k]?0.1:0);
    let pn = 0.35 + (C.civUs < 300 ? 0.1 : -0.15) + (C.ask[k]?0.2:0) - (C.threat[k]?0.15:0);
    const x = RNG(); U.st = x < po ? 'ours' : x < po+pn ? 'neutral' : 'here';
    const key = U.st==='ours' ? 'uOurs' : U.st==='neutral' ? 'uNeu' : 'uHere';
    log(T(MSK_U[k]) + ': ' + T(UI[key+'T']), U.st==='here' ? 'bad' : 'good');
    rep('army', UI[key+'T'], T(UI[key]).replace('{u}', T(MSK_U[k])), U.st==='here'); }
  const A = C.def.akhmat;
  if(A.st==='film' && C.t>=4 && RNG() < (C.akhAngry ? 0.45 : 0.25)){ A.st = 'here'; rep('kadyrov', UI.akhHereT, T(UI.akhHere), 1); }
  else if(A.st==='film' && C.t>=3 && RNG()<0.3) rep('kadyrov', UI.akhFilmT, T(UI.akhFilm), 0, 'road');
  if(C.law) C.def.rg.p += C.lawSlow ? 300 : 600;
  // Mr. P's aviation over his own capital
  if(C.bomb){ const l = Math.round((150 + RNG()*200) * (S.aa>0 ? 0.6 : 1) * (C.bombHit ? 0.5 : 1)), c = Math.round((120 + RNG()*180) * (C.bombSafe ? 0.4 : 1));
    S.fighters = Math.max(0, S.fighters - l); C.civ += c; S.love = clamp(S.love+3, 0, 100); if(RNG()<0.5) C.reg++; S.flags.strikes = (S.flags.strikes||0)+1;
    rep('heli', UI.airT, sub(T(UI.airR), {l:fmt(l), c:fmt(c)}), 1);
    if(C.reg >= 6 && !C.held.kremlin){ finish('msk_split'); return true; } }
  if(checkLose()) return true;
  if(C.t >= MAX_T){ mskTimeout(); return true; }
  mskQueue(); mskTurn(); return false; }
// Chapter events: scheduled ones first, then a random one or two.
function mskQueue(){ const C = C_(), t = C.t, q = [], f = id => !S.fired[id] && !q.includes(id) && !S.queue.includes(id);
  if(t>=1 && f('x_msk_sobyanin')) q.push('x_msk_sobyanin');
  if(t>=1 && f('x_msk_kant') && C.def.kant.st==='way') q.push('x_msk_kant');
  if(t>=2 && f('x_msk_mrptv')) q.push('x_msk_mrptv');
  if(t>=2 && f('x_msk_taman') && C.def.taman.st==='way') q.push('x_msk_taman');
  if(C.held.kremlin && f('x_msk_throne')) q.unshift('x_msk_throne');
  const rnd = [
    [t>=2 && C.mrp!=='fled' && C.stage>=1, 'x_msk_plane', 0.4],
    [t>=2 && S.rage>=70 && !C.law, 'x_msk_law', 0.4],
    [t>=3 && S.rage>=90 && !C.bomb, 'x_msk_bomb', 0.2 + C.law*0.1 + heldN()*0.1],
    [t>=2, 'x_msk_akhmat', 0.5], [t>=1, 'x_msk_peskov', 0.4], [t>=1, 'x_msk_luka', 0.35],
    [C.stage>=1, 'x_msk_crowd', 0.6], [C.reg>=2, 'x_msk_regions', 0.6],
    [t>=1, 'x_msk_vnukovo', 0.3], [t>=1, 'x_msk_rosg', 0.3], [t>=2, 'x_msk_duma', 0.25],
  ];
  for(const [ok, id, p] of rnd){ if(q.length >= 3) break; if(ok && f(id) && RNG() < p) q.push(id); }
  S.queue.push(...q.slice(0, 3)); }

// ---------- big actions ----------
function mskStrike(k){ const C = C_(); if(S.end) return; if(k && !mAvail(k)) return; if(!k && C.stage>=2) return;
  snap(); const L = mTarget(k), nm = T(L.nm), en = mEnemy(k), ours = mOursVs(k), r = ours/en;
  const win = r >= 1 || (r >= 0.7 && RNG() < (r-0.7)/0.3);
  let l, c;
  if(win){ l = Math.round(en*0.1*(C.mode==='care'?1.2:1)); c = mCiv(L.civ); S.fighters = Math.max(0, S.fighters-l); apply({morale:4, hype:5});
    if(k){ C.held[k] = S.hour; if(k==='kremlin') C.narrow = r < 1.05 ? 1 : 0; if(k==='mod'||k==='genstab'||k==='tv') S.queue.push('x_msk_cap_'+k); }
    else { C.stage++; if(C.stage >= 2 && !C.first){ S.fired.x_msk_argue = 0; S.queue = S.queue.filter(id=>id!=='x_msk_argue'); S.queue.unshift('x_msk_argue'); } }
    log('⚔ ' + nm + ' ✓', 'good'); rep('army', UI.mWinT, sub(T(UI.mWin), {n:nm, l:fmt(l), c:fmt(c)}), 0); }
  else { l = Math.round(en*0.2*(C.mode==='care'?1.2:1)); c = mCiv(L.civ*0.7); S.fighters = Math.max(0, S.fighters-l); apply({morale:-10});
    log('⚔ ' + nm + ' ✗', 'bad'); rep('army', UI.mFailT, sub(T(UI.mFail), {n:nm, l:fmt(l), c:fmt(c)}), 1); }
  if(k==='kremlin' && win){ C.kremBoost = 0; }
  if(checkLose()) return;
  if(mskTick()) return;
  if(C.held.kremlin && !S.queue.includes('x_msk_throne')){ S.queue = S.queue.filter(id=>id!=='x_msk_throne'); S.queue.unshift('x_msk_throne'); }
  if(!window.__autoplay){ save(); nextEvent(); } }
function mskHold(){ const C = C_(); if(S.end) return; snap();
  const l = Math.round(100 + RNG()*150); S.fighters = Math.max(0, S.fighters-l); apply({morale:8}); mCiv(MSK_ST[C.stage].civ*0.25);
  log('⛨ ' + T(MSK_ST[C.stage].nm)); rep('prig@map', UI.mHoldT, T(UI.mHoldR).replace('{l}', fmt(l)), 0, 'hq');
  if(mskTick()) return; if(!window.__autoplay){ save(); nextEvent(); } }
function mskTalk(){ if(S.end || S.luka<=0 || S.queue.includes('x_msk_talks')) return; snap(); S.fired.x_msk_talks = 0; S.queue.unshift('x_msk_talks'); if(!window.__autoplay){ save(); nextEvent(); } }
function mskAir(){ const C = C_(); if(S.end || !C.held.tv) return; snap(); S.fired.x_msk_air = 0; S.queue.unshift('x_msk_air'); if(!window.__autoplay){ save(); nextEvent(); } }
function mskMode(){ const C = C_(); snap(); C.mode = C.mode==='care' ? 'fast' : 'care'; save(); render(); }

// ---------- endings resolution ----------
function mskJunta(){ const C = C_();
  if(C.civ >= 700 || S.fighters < 4000) return 'msk_pyrrhic';
  if(heldNoK() >= 1 || unitsWith('ours') >= 1) return 'msk_junta';
  return 'msk_civilwar'; }
function mskTimeout(){ const C = C_();
  if(C.held.kremlin) return finish(mskJunta());
  if(C.bomb && C.reg >= 3) return finish('msk_split');
  if(unitsWith('ours') >= 1 && (unitsWith('here') >= 1 || C.def.akhmat.st==='here')) return finish('msk_civilwar');
  if(unitsWith('here') === 0 && C.civUs < 600) return finish('msk_gohome');
  if(C.held.tv && S.love >= 45) return finish('msk_tv');
  return finish(heldN() ? 'msk_civilwar' : 'msk_crushed'); }

// ---------- endings ----------
Object.assign(ENDINGS, {
  msk_junta:{tier:'win', pic:'prig@map', title:M(`КОМИТЕТ СПРАВЕДЛИВОСТИ`, `КОМІТЕТ СПРАВЕДЛИВОСТІ`, `THE JUSTICE COMMITTEE`),
    text:M(`Утром в Кремле заседает «Комитет справедливости»: вы, Уткин, Губа и два генерала, перешедших ночью. Первый указ, о снарядах, второй, о переименовании Минобороны. Тот же диктор тем же голосом читает новые слова. Страна, привыкшая ко всему, привыкает.`,
           `Зранку в Кремлі засідає «Комітет справедливості»: ви, Уткін, Губа й два генерали, що перейшли вночі. Перший указ, про снаряди, другий, про перейменування Міноборони. Той самий диктор тим самим голосом читає нові слова. Країна, яка звикла до всього, звикає й до цього. Хунта змінилася, ковбаса та сама.`,
           `By morning a "Justice Committee" sits in the Kremlin: you, Utkin, Guba and two generals who switched sides overnight. Decree one: shells. Decree two: rename the Defense Ministry. Same anchor, same voice, new words. A country used to everything gets used to this too.`),
    why:M(`Почему: Кремль взят за {t} ч, у вас {f} бойцов и {l}% поддержки, дивизий перешло к вам: {d}, объектов кроме Кремля: {k}, мирных жертв: {c}. Армии не пришлось выбирать.`,
          `Чому: Кремль узято за {t} год, у вас {f} бійців і {l}% підтримки, дивізій перейшло до вас: {d}, об'єктів окрім Кремля: {k}, мирних жертв: {c}. Армії не довелося обирати.`,
          `Why: the Kremlin fell in {t}h; you kept {f} men and {l}% support, {d} division(s) defected, you held {k} other site(s), and civilian deaths stayed at {c}. The army never had to choose.`)},
  msk_pyrrhic:{tier:'neu', pic:'prig', title:M(`ПОБЕДА В ДЫМУ`, `ПЕРЕМОГА В ДИМУ`, `VICTORY IN SMOKE`),
    text:M(`Кремль ваш. Над Боровицкими воротами флаг, вокруг: Москва, которую вы шли спасать, в дыму. Вы подписываете первый указ на столе, под которым ещё прячется кто-то из аппарата. Победа есть. Праздновать её не с кем.`,
           `Кремль ваш. Над Боровицькими воротами прапор, навколо: Москва, яку ви йшли рятувати, у диму. Ви підписуєте перший указ на столі, під яким ще ховається хтось з апарату. Перемога є. Святкувати її ні з ким.`,
           `The Kremlin is yours. A flag over the Borovitsky Gate; around it, the Moscow you came to save, in smoke. You sign your first decree on a desk someone from the staff is still hiding under. You won. There's no one to celebrate with.`),
    why:M(`Почему: Кремль взят, но погибли {c} мирных жителей (от колонны: {u}), а у вас осталось {f} бойцов. Власть досталась вместе с руинами.`,
          `Чому: Кремль узято, але загинули {c} мирних жителів (від колони: {u}), а у вас лишилося {f} бійців. Влада дісталася разом із руїнами.`,
          `Why: you took the Kremlin, but {c} civilians died ({u} by your column) and you have {f} men left. The power came with the ruins attached.`)},
  msk_caught:{tier:'win', pic:'vvp', title:M(`ХОЗЯИН В ПОДВАЛЕ`, `ГОСПОДАР У ПІДВАЛІ`, `THE OWNER IN THE BASEMENT`),
    text:M(`Его выводят без наручников: Уткин сказал, что так солиднее. По телевизору третий час идёт балет. Страна ещё не знает, что смотреть больше некого.`,
           `Його виводять без кайданків: Уткін сказав, що так солідніше. По телевізору третю годину йде балет. Країна ще не знає, що дивитися більше нема на кого.`,
           `They walk him out without cuffs: Utkin said it looks more solid that way. TV has been showing ballet for three hours. The country doesn't know yet there's nobody left to watch.`),
    why:M(`Почему: борт не взлетел, Кремль взят, у вас {f} бойцов. Искать оказалось проще, чем договариваться.`, `Чому: борт не злетів, Кремль узято, у вас {f} бійців. Шукати виявилося простіше, ніж домовлятися.`, `Why: the plane never left, the Kremlin fell, you kept {f} men. Finding him was easier than negotiating.`)},
  msk_abdic:{tier:'win', pic:'vvp', title:M(`ОБРАЩЕНИЕ`, `ЗВЕРНЕННЯ`, `THE ADDRESS`),
    text:M(`Он читает с листа ровно, как всегда. Губа держит телефон вместо суфлёра и шепчет: «Пал Лаич, медленнее». После эфира в Останкино звонят из всех регионов сразу. Спрашивают одно: кому теперь отчитываться.`,
           `Він читає з аркуша рівно, як завжди. Губа тримає телефон замість суфлера й шепоче: «Пал Лаіч, повільніше». Після ефіру в Останкіно дзвонять з усіх регіонів одразу. Питають одне: кому тепер звітувати.`,
           `He reads from the sheet, flat as ever. Guba holds his phone up as a teleprompter and whispers, "Slower, Pal Laich." After the broadcast every region calls Ostankino at once. They all ask the same thing: who do we report to now.`),
    why:M(`Почему: Кремль и Останкино ваши, борт не взлетел. Страна привыкла верить телевизору. Телевизор теперь у вас.`, `Чому: Кремль і Останкіно ваші, борт не злетів. Країна звикла вірити телевізору. Телевізор тепер у вас.`, `Why: you held the Kremlin and Ostankino, and the plane never left. The country trusts the TV. You have the TV.`)},
  msk_minsk:{tier:'neu', pic:'luka', title:M(`ПОСЫЛКА В МИНСК`, `ПОСИЛКА В МІНСЬК`, `PARCEL FOR MINSK`),
    text:M(`Батька прилетает сам, через час. Жмёт вам руку, забирает гостя и говорит: «Агроусадьба, я ж говорил, пустая стоит». Теперь не пустая.`,
           `Батька прилітає сам, за годину. Тисне вам руку, забирає гостя й каже: «Агросадиба, я ж казав, порожня стоїть». Тепер не порожня.`,
           `Lukashenko flies in himself, within the hour. Shakes your hand, collects the guest and says, "The farmstead, told you, it's standing empty." Not anymore.`),
    why:M(`Почему: Кремль взят, Батька на вашей стороне ({b}). Суда не будет. Будет картошка.`, `Чому: Кремль узято, Батька на вашому боці ({b}). Суду не буде. Буде картопля.`, `Why: the Kremlin fell and Lukashenko is on your side ({b}). No trial. Potatoes instead.`)},
  msk_split:{tier:'lose', pic:'mrp', title:M(`РАСПАД`, `РОЗПАД`, `THE BREAKUP`),
    text:M(`Мистер П бомбит собственную столицу, и страна делает выводы. Одни регионы «временно приостанавливают», другие «берут паузу», третьи просто не отвечают. К утру вместо одной карты, пазл, и каждый губернатор записывает обращение. Вы контролируете Садовое кольцо. Примерно.`,
           `Містер П бомбить власну столицю, і країна нарешті робить висновки. Одні регіони «тимчасово призупиняють», інші «беруть паузу», треті просто не відповідають. До ранку замість однієї карти, пазл, і кожен губернатор записує звернення. Ви контролюєте Садове кільце. Приблизно. Сусіди дивляться на це з великим професійним інтересом.`,
           `Mr. P bombs his own capital, and the country draws conclusions. Some regions "temporarily suspend", some "take a pause", some just stop answering. By morning the map is a jigsaw and every governor is recording a video. You control the Garden Ring. Roughly.`),
    why:M(`Почему: авиация ударила по Москве, погибли {c} мирных, о своём «особом пути» заявили регионы: {g}. Центр перестал быть центром.`,
          `Чому: авіація вдарила по Москві, загинули {c} мирних, про свій «особливий шлях» заявили регіони: {g}. Центр перестав бути центром.`,
          `Why: aircraft struck Moscow, {c} civilians died, and {g} region(s) announced their "own path". The center stopped being the center.`)},
  msk_civilwar:{tier:'lose', pic:'army', title:M(`СМУТА`, `СМУТА`, `CIVIL WAR`),
    text:M(`Одна часть армии с вами, другая против, и обе уверены, что спасают страну. Бои идут на Садовом, в Telegram, карты фронта с названиями станций метро. Мистер П называет это «смутой», вы: «маршем». Все остальные, войной.`,
           `Одна частина армії з вами, інша проти, і обидві впевнені, що рятують країну. Бої йдуть на Садовому, у Telegram, карти фронту з назвами станцій метро. Містер П називає це «смутою», ви: «маршем». Усі інші, війною, яку росіяни так довго обіцяли комусь іншому.`,
           `Half the army is with you, half against, and both are sure they're saving the country. Fighting on the Garden Ring; Telegram posts front-line maps labeled with metro stations. Mr. P calls it "unrest", you call it a "march". Everyone else calls it a war.`),
    why:M(`Почему: за {t} ч армия раскололась (перешли к вам: {d}), а решающий объект так и не взят. Никто не победил, значит, воюют все.`,
          `Чому: за {t} год армія розкололася (перейшли до вас: {d}), а вирішального об'єкта так і не взято. Ніхто не переміг, отже, воюють усі.`,
          `Why: in {t}h the army split ({d} division(s) joined you) and no decisive site fell. Nobody won, so everybody fights.`)},
  msk_notary:{tier:'win', pic:'luka', title:M(`НОТАРИУС ИЗ МИНСКА`, `НОТАРІУС З МІНСЬКА`, `THE NOTARY FROM MINSK`),
    text:M(`Документ подписывают в Георгиевском зале. Батька прилетает с собственной ручкой и заверяет подписи: «Я всех предупреждал». Вам, гарантии и Минобороны без Шойгу, мистеру П: Кремль и возможность сказать, что всё под контролем. Оба уверены, что выиграли.`,
           `Документ підписують у Георгіївській залі. Батька прилітає з власною ручкою й засвідчує підписи: «Я всіх попереджав». Вам, гарантії й Міноборони без Шойгу, містеру П: Кремль і можливість сказати, що все під контролем. Обидва впевнені, що виграли. Батька впевнений, що виграв більше.`,
           `The deal is signed in St George's Hall. Lukashenko flies in with his own pen and notarizes it: "I warned everyone." You get guarantees and a Defense Ministry without Shoigu; Mr. P keeps the Kremlin and the line "everything is under control". Both of you think you won.`),
    why:M(`Почему: вы держали в Москве объектов: {k}, Батька был на вашей стороне ({b}), и продолжать штурм стало дороже бумаги.`,
          `Чому: ви тримали в Москві об'єктів: {k}, Батька був на вашому боці ({b}), і продовжувати штурм стало дорожче за папір.`,
          `Why: you held {k} site(s) in Moscow, Lukashenko was on your side ({b}), and storming on cost more than paper.`)},
  msk_tv:{tier:'secret', pic:'prig@tv', title:M(`ВЫ: ТЕЛЕВИЗОР`, `ВИ: ТЕЛЕВІЗОР`, `YOU ARE THE TV`),
    text:M(`Останкино ваше, и вы не выходите из эфира. Обращение, новости, утреннее шоу, где вы готовите котлеты. Через неделю страна привыкает: по всем каналам один человек, и он говорит, что всё хорошо. Разница с прошлым почти незаметна.`,
           `Останкіно ваше, і ви не виходите з ефіру. Звернення, новини, ранкове шоу, де ви готуєте котлети. За тиждень країна звикає: на всіх каналах одна людина, і вона каже, що все добре. Росіяни різниці не помічають, їм не вперше.`,
           `Ostankino is yours and you never go off air. Address, news, a morning show where you cook cutlets. A week later the country is used to it: one man on every channel, saying everything's fine. Barely different from before.`),
    why:M(`Почему: вы удержали Останкино, и {l}% людей предпочли смотреть вас, а не «Лебединое озеро». Кремль без телевизора, почти не Кремль.`,
          `Чому: ви втримали Останкіно, і {l}% людей воліли дивитися вас, а не «Лебедине озеро». Кремль без телевізора, майже не Кремль.`,
          `Why: you held Ostankino and {l}% of people chose you over Swan Lake. A Kremlin without TV is barely a Kremlin.`)},
  msk_buffet:{tier:'lose', pic:'prig', title:M(`АРЕСТ В БУФЕТЕ`, `АРЕШТ У БУФЕТІ`, `ARRESTED IN THE BUFFET`),
    text:M(`Кремль взят, и вы идёте туда, где всё начиналось, в буфет. Ваши котлеты, ваш компот, официант в белых перчатках. Перчатки оказываются ФСО. Арестовывают вежливо, дают доесть. В протоколе: «задержан на рабочем месте».`,
           `Кремль узято, і ви йдете туди, де все починалося, у буфет. Ваші котлети, ваш компот, офіціант у білих рукавичках. Рукавички виявляються ФСО. Арештовують ввічливо, дають доїсти. У протоколі: «затриманий на робочому місці».`,
           `The Kremlin is taken, and you go where it all began: the buffet. Your cutlets, your compote, a waiter in white gloves. The gloves turn out to be FSO. They arrest you politely and let you finish. The report says: "detained at his workplace".`),
    why:M(`Почему: вы ворвались в Кремль с {f} бойцами, но охрану так и не зачистили. На кухне вас знают слишком хорошо.`,
          `Чому: ви вдерлися до Кремля з {f} бійцями, але охорону так і не зачистили. На кухні вас знають надто добре.`,
          `Why: you burst into the Kremlin with {f} men but never cleared out the guard. The kitchen knows you far too well.`)},
  msk_gohome:{tier:'neu', pic:'army', title:M(`ВСЕ ПО ДОМАМ`, `УСІ ПО ДОМІВКАХ`, `EVERYBODY GOES HOME`),
    text:M(`Дивизии встали, ваши тоже встали. Никто не хочет стрелять первым по своим. К полудню колонны разъезжаются: армия, в казармы, вы, на юг, Росгвардия, на совещание. Собянин продлевает выходной. Москва открывает метро, будто ничего не было. Было.`,
           `Дивізії стали, ваші теж стали. Ніхто не хоче стріляти першим по своїх, по чужих завжди охочіше. До полудня колони роз'їжджаються: армія, в казарми, ви, на південь, Росгвардія, на нараду. Собянін продовжує вихідний. Москва відкриває метро, ніби нічого не було. Було.`,
           `The divisions stopped; so did your men. Nobody wants to fire first on their own. By noon the columns disperse: the army to barracks, you south, Rosgvardia to a meeting. The mayor extends the day off. Moscow reopens the metro like nothing happened. Something did.`),
    why:M(`Почему: дивизий, отказавшихся воевать: {z}, перешедших: {d}, мирных жертв от колонны всего {u}. Стрелять оказалось не в кого и незачем.`,
          `Чому: дивізій, що відмовилися воювати: {z}, що перейшли: {d}, мирних жертв від колони лише {u}. Стріляти виявилося нікого й нащо.`,
          `Why: {z} division(s) refused to fight, {d} switched sides, and your column killed only {u} civilians. There was no one to shoot and no reason to.`)},
  msk_crushed:{tier:'lose', pic:'army', title:M(`КОЛОННА РАЗБИТА`, `КОЛОНУ РОЗБИТО`, `THE COLUMN IS BROKEN`),
    text:M(`Колонна рассыпается в кварталах между Варшавкой и Садовым. «Уралы» брошены во дворах, бойцы уходят переулками без оружия. Вечером телевизор показывает «ликвидацию мятежа» и впервые за год говорит о боях правду.`,
           `Колона розсипається у кварталах між Варшавкою й Садовим. «Урали» кинуті у дворах, бійці йдуть провулками без зброї. Увечері телевізор показує «ліквідацію заколоту» і вперше за рік каже про бої правду.`,
           `The column falls apart in the blocks between Varshavka and the Garden Ring. Trucks abandoned in courtyards, men slipping away down side streets unarmed. That evening state TV shows "the mutiny liquidated" and, for once, tells the truth about a battle.`),
    why:M(`Почему: через {t} ч штурма у вас осталось {f} бойцов, а подкрепления к ним приходили каждый час. Москву не берут остатками.`,
          `Чому: після {t} год штурму у вас лишилося {f} бійців, а підкріплення до них приходили щогодини. Москву не беруть рештками.`,
          `Why: after {t}h of fighting you had {f} men left while their reinforcements arrived every hour. You don't take Moscow with leftovers.`)},
  msk_butcher:{tier:'lose', pic:'prig', title:M(`ЧУЖОЙ МЕТОД`, `ЧУЖИЙ МЕТОД`, `THEIR METHOD`),
    text:M(`Вы шли против тех, кто сидит в кабинетах, а погибли те, кто жил в Бутово. Видео из дворов расходятся быстрее ваших обращений. Бойцы начинают уходить сами, по одному, не глядя друг на друга. Спасать страну, убивая её жителей, это метод тех, против кого вы шли.`,
           `Ви йшли проти тих, хто сидить у кабінетах, а загинули ті, хто жив у Бутово. Відео з дворів розходяться швидше за ваші звернення. Бійці починають іти самі, по одному, не дивлячись одне на одного. Рятувати країну, вбиваючи її жителів, це метод тих, проти кого ви йшли.`,
           `You marched against the men in offices, and the people who died lived in Butovo. Videos from the courtyards spread faster than your speeches. Your men start leaving, one by one, not looking at each other. Saving a country by killing its people is the method of the ones you marched against.`),
    why:M(`Почему: от действий колонны погибли {u} мирных жителей. Поддержка упала до {l}%, а вместе с ней, смысл марша.`,
          `Чому: від дій колони загинули {u} мирних жителів. Підтримка впала до {l}%, а разом із нею, сенс маршу.`,
          `Why: your column killed {u} civilians. Support fell to {l}%, and the point of the march went with it.`)},
});

// ---------- events ----------
const fled = () => { S.msk.mrp = 'fled'; };
EVENTS.push(
  {id:'x_msk_sobyanin', pic:'sobyanin', scene:'police', title:M(`НЕРАБОЧИЙ ДЕНЬ`, `НЕРОБОЧИЙ ДЕНЬ`, `DAY OFF`),
   text:M(`Собянин объявил понедельник нерабочим и просит москвичей «ограничить передвижения». Москвичи ограничивают: едут смотреть на колонну.`,
          `Собянін оголосив понеділок неробочим і просить москвичів «обмежити пересування». Москвичі обмежують: їдуть дивитися на колону.`,
          `The mayor declared Monday a day off and asked Muscovites to "limit movement". Muscovites limit it to driving out to see the column.`),
   ch:[
    {t:M(`Попросить людей сидеть дома`, `Попросити людей сидіти вдома`, `Ask people to stay home`), h:M(`Три часа мирных на улицах меньше. Зеваки перестанут нас поддерживать`, `Три години мирних на вулицях менше. Роззяви перестануть нас підтримувати`, `Fewer civilians on the streets for three hours. Onlookers stop cheering us`),
     fx:{love:-5}, run:()=>{ S.msk.empty = Math.max(S.msk.empty||0, mT()+3); return ''; },
     res:M(`Вы записываете обращение: «Москвичи, не выходите». Половина выходит посмотреть, кто это просит.`, `Ви записуєте звернення: «Москвичі, не виходьте». Половина виходить подивитися, хто це просить.`, `You record a message: "Muscovites, stay inside." Half of them come out to see who's asking.`)},
    {t:M(`Позвать москвичей на улицы`, `Покликати москвичів на вулиці`, `Call Muscovites into the streets`), h:M(`Добровольцы и поддержка, но три часа мирные будут в зоне боя`, `Добровольці й підтримка, але три години мирні будуть у зоні бою`, `Volunteers and support, but civilians stay in the line of fire for three hours`),
     fx:{love:8, hype:10, fighters:400}, run:()=>{ S.msk.crowd = mT()+3; return ''; },
     res:M(`На Варшавке люди с телефонами и термосами. Некоторые, с охотничьими ружьями и вопросами.`, `На Варшавці люди з телефонами й термосами. Деякі, з мисливськими рушницями й запитаннями.`, `Varshavka fills with people holding phones and thermoses. Some hold hunting rifles and questions.`)},
    {t:M(`Пообещать не трогать плитку`, `Пообіцяти не чіпати плитку`, `Promise to spare the paving tiles`), h:M(`Мэрия отведёт ОМОН. Бойцы не поймут`, `Мерія відведе ОМОН. Бійці не зрозуміють`, `City Hall pulls the riot police back. The men won't get it`),
     fx:{morale:-5}, run:()=>{ S.msk.def.omon.p = Math.max(300, S.msk.def.omon.p-800); return ''; },
     res:M(`Через сорок минут ОМОН отводят «на обработку данных». Плитку всё равно поменяют весной.`, `За сорок хвилин ОМОН відводять «на обробку даних». Плитку все одно поміняють навесні це в Москві сильніше за будь-який заколот.`, `Forty minutes later the riot police are withdrawn "for data processing". The tiles get replaced in spring anyway.`)},
   ]},
  {id:'x_msk_peskov', pic:'peskov', scene:'hq', title:M(`ПЕСКОВ В КУРСЕ`, `ПЄСКОВ У КУРСІ`, `PESKOV IS AWARE`),
   text:M(`Песков: «Президент работает в Кремле. Ситуация под контролем. Других комментариев нет». Через минуту, другие комментарии.`,
          `Пєсков: «Президент працює в Кремлі. Ситуація під контролем. Інших коментарів немає». За хвилину, інші коментарі.`,
          `Peskov: "The President is working in the Kremlin. The situation is under control. No further comment." A minute later, further comment.`),
   ch:[
    {t:M(`Спросить в Telegram, в каком именно Кремле`, `Спитати в Telegram, у якому саме Кремлі`, `Ask on Telegram which Kremlin exactly`), h:M(`Шум в сети. Кремль злее`, `Галас у мережі. Кремль лютіший`, `Internet buzz. The Kremlin gets angrier`),
     fx:{hype:12, rage:8}, res:M(`Пост собирает миллион просмотров. Песков отвечает, что «вопрос некорректен». Вопрос собирает ещё миллион.`, `Пост збирає мільйон переглядів. Пєсков відповідає, що «питання некоректне». Питання збирає ще мільйон.`, `The post hits a million views. Peskov says the question is "incorrect". The question hits another million.`)},
    {t:M(`Проверить через своих во Внуково`, `Перевірити через своїх у Внуково`, `Check with your people at Vnukovo`), h:M(`Узнаем, где мистер П на самом деле. 100 человек на разведку`, `Дізнаємося, де містер П насправді. 100 людей на розвідку`, `Find out where Mr. P really is. 100 men on recon`),
     fx:{fighters:-100}, run:()=>{ if(S.msk.mrp!=='fled' && RNG()<0.5){ S.fired.x_msk_plane = 0; if(!S.queue.includes('x_msk_plane')) S.queue.splice(1, 0, 'x_msk_plane'); return T(M(`Свои во Внуково шепчут: борт готовят к вылету.`, `Свої у Внуково шепочуть: борт готують до вильоту.`, `Your people at Vnukovo whisper: the plane is being prepped.`)); }
       return T(M(`Борт стоит на месте. Мистер П, похоже, правда в Кремле. Или хочет, чтобы так думали.`, `Борт стоїть на місці. Містер П, схоже, справді в Кремлі. Або хоче, щоб так думали.`, `The plane hasn't moved. Mr. P may really be in the Kremlin. Or wants you to think so.`)); }},
    {t:M(`Промолчать`, `Промовчати`, `Say nothing`), h:M(`Ничего не изменится. Бойцы чуть успокоятся`, `Нічого не зміниться. Бійці трохи заспокояться`, `Nothing changes. The men calm down a little`),
     fx:{morale:3}, res:M(`Губа: «Песков в курсе. Мы тоже в курсе. Все в курсе, кроме Пескова».`, `Губа: «Пєсков у курсі. Ми теж у курсі. Усі в курсі, крім Пєскова».`, `Guba: "Peskov is aware. We're aware. Everyone's aware except Peskov."`)},
   ]},
  {id:'x_msk_mrptv', pic:'mrp', scene:'hq', title:M(`ОБРАЩЕНИЕ`, `ЗВЕРНЕННЯ`, `THE ADDRESS`),
   text:M(`Мистер П в эфире: «вооружённый мятеж», «удар в спину», «предательство». Вас по имени не называет. Все понимают, кого.`,
          `Містер П в ефірі: «збройний заколот», «удар у спину», «зрада». Вас на ім'я не називає. Усі розуміють, кого.`,
          `Mr. P on air: "armed mutiny", "stab in the back", "treason". He doesn't say your name. Everyone knows whose.`),
   ch:[
    {t:M(`Ответить: «Президент глубоко ошибается»`, `Відповісти: «Президент глибоко помиляється»`, `Reply: "The President is deeply mistaken"`), h:M(`Бойцы воспрянут, сеть зашумит. Кремль взбесится`, `Бійці збадьоряться, мережа загуде. Кремль сказиться`, `Morale and buzz up. The Kremlin goes ballistic`),
     fx:{morale:10, hype:10, rage:15}, res:M(`Голосовое на три минуты. Слово «ошибается» повторяется чаще, чем «президент».`, `Голосове на три хвилини. Слово «помиляється» повторюється частіше, ніж «президент».`, `A three-minute voice note. "Mistaken" comes up more often than "President".`)},
    {t:M(`Сказать, что вы патриоты, а не предатели`, `Сказати, що ви патріоти, а не зрадники`, `Say you're patriots, not traitors`), h:M(`Народ поверит. Дивизиям будет легче не стрелять`, `Народ повірить. Дивізіям буде легше не стріляти`, `People believe you. Easier for the divisions not to shoot`),
     fx:{love:8}, run:()=>{ S.msk.agit++; return ''; }, res:M(`Видео с флагом и без мата. Его пересылают даже в чатах офицерских жён.`, `Відео з прапором і без матюків. Його пересилають навіть у чатах офіцерських дружин.`, `A video with a flag and no swearing. It gets forwarded even in officers' wives' group chats.`)},
    {t:M(`Не отвечать`, `Не відповідати`, `Don't reply`), h:M(`Кремль чуть остынет. Решимость просядет`, `Кремль трохи охолоне. Рішучість просяде`, `The Kremlin cools a bit. Morale dips`),
     fx:{morale:-5, rage:-6}, res:M(`Уткин: «Пусть говорит. Мы делаем». Губа: «Ихи-хяхя. Пал Лаич, ты это серьёзно?»`, `Уткін: «Хай говорить. Ми робимо». Губа: «Іхі-хяхя. Пал Лаіч, ти це серйозно?»`, `Utkin: "Let him talk. We act." Guba: "Ihi-hyahya. Pal Laich, you serious?"`)},
   ]},
  {id:'x_msk_plane', pic:'mrp', scene:'road', title:M(`БОРТ НАД ВАЛДАЕМ`, `БОРТ НАД ВАЛДАЄМ`, `A PLANE OVER VALDAI`),
   text:M(`Flightradar: президентский борт взлетел и взял курс на северо-запад. Песков: «Президент работает в Кремле». Борт с ним не согласен.`,
          `Flightradar: президентський борт злетів і взяв курс на північний захід. Пєсков: «Президент працює в Кремлі». Борт із ним не згоден.`,
          `Flightradar: the presidential jet took off heading north-west. Peskov: "The President is working in the Kremlin." The jet disagrees.`),
   ch:[
    {t:M(`Объявить: «Кремль пуст»`, `Оголосити: «Кремль порожній»`, `Announce: "The Kremlin is empty"`), h:M(`Народ и сеть в восторге, регионы задумаются. Охрана Кремля всё равно ослабнет`, `Народ і мережа в захваті, регіони замисляться. Охорона Кремля все одно ослабне`, `Crowd and internet go wild, regions start wondering. The Kremlin guard thins out either way`),
     fx:{hype:15, love:5}, run:()=>{ fled(); S.msk.reg++; return ''; }, res:M(`Скриншот с Flightradar становится самой популярной картой страны.`, `Скриншот із Flightradar стає найпопулярнішою картою країни.`, `The Flightradar screenshot becomes the most popular map in the country.`)},
    {t:M(`Молчать: вдруг приманка`, `Мовчати: раптом приманка`, `Stay quiet: could be bait`), h:M(`Без риска. Охрана Кремля всё равно ослабнет`, `Без ризику. Охорона Кремля все одно ослабне`, `No risk. The Kremlin guard thins out either way`),
     fx:{morale:3}, run:()=>{ fled(); return ''; }, res:M(`Часть Кремлёвского полка улетает вместе с бортом. Остальные смотрят ему вслед.`, `Частина Кремлівського полку відлітає разом із бортом. Решта дивиться йому вслід.`, `Part of the Kremlin Regiment leaves with the plane. The rest watch it go.`)},
    {t:M(`Спросить Батьку, куда он летит`, `Спитати Батьку, куди він летить`, `Ask Lukashenko where it's going`), h:M(`Батька станет ближе`, `Батька стане ближчим`, `Lukashenko warms up`),
     fx:{luka:12}, run:()=>{ fled(); return ''; }, res:M(`«Не знаю. Мне не докладывают. Но мне всё рассказывают». Батька явно доволен вопросом.`, `«Не знаю. Мені не доповідають. Але мені все розповідають». Батька явно задоволений питанням.`, `"Don't know. Nobody reports to me. But everybody tells me everything." He's clearly pleased you asked.`)},
   ]},
  {id:'x_msk_law', pic:'mrp', scene:'police', title:M(`ВОЕННОЕ ПОЛОЖЕНИЕ`, `ВОЄННИЙ СТАН`, `MARTIAL LAW`),
   text:M(`В Москве режим КТО, к ночи, военное положение. Росгвардии добавляют людей каждый час. Губернаторы записывают видео поддержки, некоторые, с долгими паузами.`,
          `У Москві режим КТО, до ночі, воєнний стан. Росгвардії додають людей щогодини. Губернатори записують відео підтримки, деякі, з довгими паузами.`,
          `Moscow is under a counter-terror regime, martial law by nightfall. Rosgvardia gets more men every hour. Governors record loyalty videos, some with very long pauses.`),
   ch:[
    {t:M(`Идти быстрее, пока не стянули силы`, `Іти швидше, поки не стягнули сили`, `Push faster before they mass`), h:M(`Решимость вверх. Кремль злее`, `Рішучість вгору. Кремль лютіший`, `Morale up. The Kremlin gets angrier`),
     fx:{morale:8, rage:5}, run:()=>{ S.msk.law = 1; S.msk.reg++; return ''; }, res:M(`Уткин раздаёт приказы короче обычного. Обычно они в одно слово.`, `Уткін роздає накази коротші, ніж зазвичай. Зазвичай вони в одне слово.`, `Utkin's orders get even shorter. Usually they're one word.`)},
    {t:M(`Обратиться к губернаторам`, `Звернутися до губернаторів`, `Address the governors`), h:M(`Регионы задумаются. Кремль злее`, `Регіони замисляться. Кремль лютіший`, `Regions start wondering. The Kremlin gets angrier`),
     fx:{hype:5, rage:8}, run:()=>{ S.msk.law = 1; S.msk.reg += 2; return ''; }, res:M(`Два губернатора перезванивают. Один спрашивает, «что вы можете предложить региону».`, `Два губернатори передзвонюють. Один питає, «що ви можете запропонувати регіону».`, `Two governors call back. One asks "what you can offer the region".`)},
    {t:M(`Перекрыть подъезды фурами`, `Перекрити під'їзди фурами`, `Block the approaches with trucks`), h:M(`Подкрепления Росгвардии пойдут вдвое медленнее. 300 бойцов на заслоны`, `Підкріплення Росгвардії йтимуть удвічі повільніше. 300 бійців на заслони`, `Rosgvardia reinforcements arrive half as fast. 300 men on roadblocks`),
     fx:{fighters:-300}, run:()=>{ S.msk.law = 1; S.msk.lawSlow = 1; S.msk.reg++; return ''; }, res:M(`Фуры встали на Калужском и Киевском. Дальнобойщики требуют оплату по двойному тарифу: военное же положение.`, `Фури стали на Калузькому й Київському. Далекобійники вимагають оплату за подвійним тарифом: воєнний же стан.`, `Trucks block two highways. The drivers demand double rates: it's martial law, after all.`)},
   ]},
  {id:'x_msk_bomb', pic:'mrp', scene:'tanks', title:M(`УДАР ПО СВОЕЙ СТОЛИЦЕ`, `УДАР ПО ВЛАСНІЙ СТОЛИЦІ`, `STRIKING HIS OWN CAPITAL`),
   text:M(`Мистер П отдал приказ авиации. Бьют по кварталам, где стоит колонна, вместе с жителями. Телевизор называет это «точечной работой по мятежникам».`,
          `Містер П віддав наказ авіації. Б'ють по кварталах, де стоїть колона, разом із жителями. Телевізор називає це «точковою роботою по заколотниках». Для росіян це не новина, новина, що цього разу вдома.`,
          `Mr. P has ordered air strikes. They hit the blocks where the column stands, residents and all. State TV calls it "precision work against the mutineers".`),
   ch:[
    {t:M(`Увести колонну из жилых кварталов`, `Вивести колону з житлових кварталів`, `Pull the column out of residential blocks`), h:M(`Под ударами погибнет втрое меньше мирных. Колонна рассредоточится: сила −10%`, `Під ударами загине втричі менше мирних. Колона розосередиться: сила −10%`, `Far fewer civilians die in the strikes. The column disperses: strength −10%`),
     fx:{morale:-5}, run:()=>{ S.msk.bomb = 1; S.msk.bombSafe = 1; S.msk.reg++; return ''; }, res:M(`Техника уходит в промзоны и парки. Губа: «Пал Лаич бомбит свою столицу. Охуеть, приехали».`, `Техніка йде в промзони й парки. Губа: «Пал Лаіч бомбить власну столицю. Охрініти, приїхали».`, `The vehicles move into industrial zones and parks. Guba: "Pal Laich is bombing his own capital. Holy shit."`)},
    {t:M(`Снимать и показывать всё`, `Знімати й показувати все`, `Film and publish everything`), h:M(`Страна увидит, кто бьёт по Москве. Регионы и дивизии задумаются`, `Країна побачить, хто б'є по Москві. Регіони й дивізії замисляться`, `The country sees who's bombing Moscow. Regions and divisions start wondering`),
     fx:{hype:15, love:5}, run:()=>{ S.msk.bomb = 1; S.msk.reg += 2; S.msk.agit++; return ''; }, res:M(`Видео идут без комментариев. Комментарии не нужны.`, `Відео йдуть без коментарів. Коментарі не потрібні.`, `The videos go out with no commentary. None is needed.`)},
    {t:M(`Сбивать из ПЗРК`, `Збивати з ПЗРК`, `Shoot them down`), need:S=>S.aa>0, h:M(`Удары станут вдвое слабее. Кремль взбесится`, `Удари стануть удвічі слабшими. Кремль сказиться`, `Strikes lose half their force. The Kremlin goes ballistic`),
     fx:{aa:-1, rage:10, hype:8}, run:()=>{ S.msk.bomb = 1; S.msk.bombHit = 1; S.msk.reg++; return ''; }, res:M(`Самолёт уходит за МКАД с дымом. Остальные заходят выше и реже.`, `Літак іде за МКАД із димом. Решта заходить вище й рідше.`, `One jet trails smoke past the ring road. The rest come in higher and less often.`)},
   ]},
  {id:'x_msk_kant', pic:'army', scene:'tanks', title:M(`КАНТЕМИРОВСКАЯ НА ПОДХОДЕ`, `КАНТЕМИРІВСЬКА НА ПІДХОДІ`, `KANTEMIROVSKAYA APPROACHES`),
   text:M(`Кантемировская дивизия выдвигается из Наро-Фоминска. Комполка звонит сам: «Евгений Викторович, стрелять в вас не хочу. И приказ нарушать не хочу».`,
          `Кантемирівська дивізія висувається з Наро-Фомінська. Комполку дзвонить сам: «Євгене Вікторовичу, стріляти у вас не хочу. І наказ порушувати не хочу». Російський офіцер у природному стані.`,
          `The Kantemirovskaya Division rolls out of Naro-Fominsk. A regiment commander calls you himself: "Yevgeny Viktorovich, I don't want to shoot you. I don't want to disobey orders either."`),
   ch:[
    {t:M(`Пообещать снаряды и уважение`, `Пообіцяти снаряди й повагу`, `Promise shells and respect`), h:M(`Скорее перейдут к нам. Хайп потратится`, `Радше перейдуть до нас. Хайп витратиться`, `Likelier to join us. Spends hype`),
     fx:{hype:-5}, run:()=>{ S.msk.promise.kant = 1; return ''; }, res:M(`«Снаряды это аргумент», говорит комполка и кладёт трубку думать.`, `«Снаряди це аргумент», каже комполку й кладе слухавку думати.`, `"Shells are an argument," says the commander, and hangs up to think.`)},
    {t:M(`Попросить просто постоять`, `Попросити просто постояти`, `Ask them to just stand aside`), h:M(`Скорее останутся в стороне`, `Радше залишаться осторонь`, `Likelier to stay out of it`),
     run:()=>{ S.msk.ask.kant = 1; return ''; }, res:M(`«Постоять мы умеем», отвечает комполка. Это первое, чему их учили.`, `«Постояти ми вміємо», відповідає комполку. Це перше, чого їх навчили.`, `"Standing around we can do," says the commander. It's the first thing they were taught.`)},
    {t:M(`Пригрозить`, `Пригрозити`, `Threaten them`), h:M(`Бойцам понравится. Дивизия скорее пойдёт против нас`, `Бійцям сподобається. Дивізія радше піде проти нас`, `The men love it. The division is likelier to fight us`),
     fx:{morale:6}, run:()=>{ S.msk.threat.kant = 1; return ''; }, res:M(`Уткин берёт трубку и говорит три слова. Комполка запоминает все три.`, `Уткін бере слухавку й каже три слова. Комполку запам'ятовує всі три.`, `Utkin takes the phone and says three words. The commander remembers all three.`)},
   ]},
  {id:'x_msk_taman', pic:'army', scene:'tanks', title:M(`ТАМАНСКАЯ ИДЁТ ПО МИНКЕ`, `ТАМАНСЬКА ЙДЕ МІНКОЮ`, `TAMANSKAYA ON THE MINSK HIGHWAY`),
   text:M(`Таманская дивизия из Алабино идёт по Минскому шоссе. По рации слышно, как командиры спорят, кто старший. Один выходит на вашу частоту.`,
          `Таманська дивізія з Алабіно йде Мінським шосе. По рації чути, як командири сперечаються, хто старший. Один виходить на вашу частоту.`,
          `The Tamanskaya Division is coming down the Minsk highway from Alabino. On the radio its commanders argue over who's in charge. One of them switches to your frequency.`),
   ch:[
    {t:M(`Пообещать снаряды и уважение`, `Пообіцяти снаряди й повагу`, `Promise shells and respect`), h:M(`Скорее перейдут к нам. Хайп потратится`, `Радше перейдуть до нас. Хайп витратиться`, `Likelier to join us. Spends hype`),
     fx:{hype:-5}, run:()=>{ S.msk.promise.taman = 1; return ''; }, res:M(`«А контракт вы тоже продлите?» Деловой разговор.`, `«А контракт ви теж продовжите?» Діловий підхід.`, `"Would you renew our contracts too?" A businesslike chat.`)},
    {t:M(`Попросить постоять на Минке`, `Попросити постояти на Мінці`, `Ask them to wait on the highway`), h:M(`Скорее останутся в стороне`, `Радше залишаться осторонь`, `Likelier to stay out of it`),
     run:()=>{ S.msk.ask.taman = 1; return ''; }, res:M(`«Постоим. У нас всё равно заправщик отстал».`, `«Постоїмо. У нас однаково заправник відстав». Логістика, як завжди, на боці миру.`, `"We'll wait. Our fuel truck fell behind anyway."`)},
    {t:M(`Пригрозить`, `Пригрозити`, `Threaten them`), h:M(`Бойцам понравится. Дивизия скорее пойдёт против нас`, `Бійцям сподобається. Дивізія радше піде проти нас`, `The men love it. The division is likelier to fight us`),
     fx:{morale:6}, run:()=>{ S.msk.threat.taman = 1; return ''; }, res:M(`На частоте тишина. Потом спор, кто старший, возобновляется, но уже о вас.`, `На частоті тиша. Потім суперечка, хто старший, відновлюється, але вже про вас.`, `Silence on the channel. Then the argument about who's in charge resumes, now about you.`)},
   ]},
  {id:'x_msk_akhmat', pic:'kadyrov', scene:'road', title:M(`«АХМАТ» В ПУТИ`, `«АХМАТ» У ДОРОЗІ`, `AKHMAT IS ON ITS WAY`),
   text:M(`Кадыров сообщает: «Ахмат» уже под Москвой. Видео прилагается. На видео, заправка под Ростовом.`,
          `Кадиров повідомляє: «Ахмат» уже під Москвою. Відео додається. На відео, заправка під Ростовом.`,
          `Kadyrov announces Akhmat is outside Moscow. Video attached. The video shows a gas station near Rostov.`),
   ch:[
    {t:M(`Не обращать внимания`, `Не звертати уваги`, `Ignore it`), h:M(`Ничего не изменится. Может, и правда не доедут`, `Нічого не зміниться. Може, й справді не доїдуть`, `Nothing changes. Maybe they really won't make it`),
     res:M(`Губа: «Третий дубль "выдвижения". Режиссёр у них, гений, блядь».`, `Губа: «Третій дубль "висування". Режисер у них геній, бляха».`, `Guba: "Take three of 'moving out'. Fucking Spielberg over there."`)},
    {t:M(`Записать ответное видео`, `Записати відповідне відео`, `Post a reply video`), h:M(`Сеть посмеётся. «Ахмат» обидится и, возможно, приедет`, `Мережа посміється. «Ахмат» образиться й, можливо, приїде`, `The internet laughs. Akhmat gets offended and might actually show up`),
     fx:{hype:12, popcorn:6}, run:()=>{ S.msk.akhAngry = 1; return ''; }, res:M(`Вы снимаете ответ на фоне настоящей Москвы. Монтажа не требуется.`, `Ви знімаєте відповідь на тлі справжньої Москви. Монтаж не потрібен.`, `You film your reply in front of the actual Moscow. No editing required.`)},
    {t:M(`Предложить снять вас вместе`, `Запропонувати зняти вас разом`, `Offer a joint shoot`), h:M(`Если согласятся, в бой не пойдут. Кремль злее`, `Якщо погодяться, у бій не підуть. Кремль лютіший`, `If they agree, they won't fight. The Kremlin gets angrier`),
     fx:{rage:5}, run:()=>{ if(RNG()<0.5){ S.msk.def.akhmat.st = 'gone'; return T(M(`Согласились. Сняли. Уехали монтировать. В Москву больше не возвращались.`, `Погодилися. Зняли. Поїхали монтувати. До Москви більше не поверталися.`, `They agreed. Filmed. Left to edit. Never came back to Moscow.`)); }
       return T(M(`«Мы с предателями не снимаемся». Сняли отказ. Очень красиво.`, `«Ми зі зрадниками не знімаємося». Зняли відмову. Дуже гарно.`, `"We don't film with traitors." They filmed the refusal. Very nicely.`)); }},
   ]},
  {id:'x_msk_luka', pic:'luka', scene:'hq', title:M(`БАТЬКА НА ЛИНИИ`, `БАТЬКА НА ЛІНІЇ`, `LUKASHENKO ON THE LINE`),
   text:M(`Батька говорит уже другим голосом: «Женя, ну ты дал. Я им утром говорил, что ты доедешь. Не верили. Давай я сейчас позвоню, пока там ещё кто-то трубку берёт».`,
          `Батька говорить уже іншим голосом: «Женю, ну ти дав. Я їм зранку казав, що ти доїдеш. Не вірили. Давай я зараз подзвоню, поки там ще хтось слухавку бере».`,
          `Lukashenko sounds different now: "Zhenya, well, you did it. I told them this morning you'd get here. Nobody believed me. Let me call them now, while someone over there still picks up."`),
   ch:[
    {t:M(`Пусть звонит`, `Хай дзвонить`, `Let him call`), h:M(`Батька ближе, Кремль остынет. Бойцы решат, что вы колеблетесь`, `Батька ближче, Кремль охолоне. Бійці вирішать, що ви вагаєтеся`, `Lukashenko warms up, the Kremlin cools. The men think you're wavering`),
     fx:{luka:20, rage:-15, morale:-5}, res:M(`Батька звонит и перезванивает каждые десять минут с новостями. Новостей нет, но звонки бодрят.`, `Батька дзвонить і передзвонює щодесять хвилин із новинами. Новин немає, але дзвінки бадьорять.`, `He calls back every ten minutes with news. There is no news, but the calls are energizing.`)},
    {t:M(`Попросить быть посредником`, `Попросити бути посередником`, `Ask him to mediate`), h:M(`Если держим объект, сразу к переговорам. Если нет: Батька обидится`, `Якщо тримаємо об'єкт, одразу до переговорів. Якщо ні: Батька образиться`, `If we hold a site, straight to talks. If not, he sulks`),
     run:()=>{ if(heldN()){ S.fired.x_msk_talks = 0; S.queue.unshift('x_msk_talks'); return ''; } apply({luka:-10});
       return T(M(`«Посредником? С чем? У тебя даже Генштаба нет». Справедливо.`, `«Посередником? З чим? У тебе навіть Генштабу немає». Справедливо.`, `"Mediate what? You don't even have the General Staff." Fair.`)); }},
    {t:M(`Сказать, что звонить уже некому`, `Сказати, що дзвонити вже нікому`, `Say there's nobody left to call`), h:M(`Бойцам понравится. Батька обидится`, `Бійцям сподобається. Батька образиться`, `The men love it. Lukashenko sulks`),
     fx:{morale:8, hype:6, luka:-15}, res:M(`Батька молчит пять секунд. Для него это рекорд.`, `Батька мовчить п'ять секунд. Для нього це рекорд.`, `Five seconds of silence. A personal record for him.`)},
   ]},
  {id:'x_msk_argue', pic:'army', scene:'hq', title:M(`УТКИН ПРОТИВ ГУБЫ`, `УТКІН ПРОТИ ГУБИ`, `UTKIN VS GUBA`),
   text:M(`Садовое позади, впереди четыре цели. Уткин: «Генштаб. Без него армия слепая, а слепая армия к нам не полезет». Губа: «Нахуй Генштаб. Сначала Останкино: без телевизора всё остальное просто здания». Кремль оба оставляют на потом. Смотрят на вас.`,
          `Садове позаду, попереду чотири цілі. Уткін: «Генштаб. Без нього армія сліпа, а сліпа армія до нас не полізе». Губа: «Та до біса Генштаб. Спершу Останкіно: без телевізора все інше просто будівлі». Кремль обидва лишають на потім. Дивляться на вас.`,
          `The Garden Ring is behind you, four targets ahead. Utkin: "The General Staff. Without it the army's blind, and a blind army won't come at us." Guba: "Fuck the General Staff. Ostankino first: without TV the rest are just buildings." Both leave the Kremlin for last. They look at you.`),
   ch:[
    {t:M(`Прав Уткин: Генштаб`, `Правий Уткін: Генштаб`, `Utkin's right: General Staff`), h:M(`Первым штурмуем Генштаб, штурм сильнее. Остальное откроется после`, `Першим штурмуємо Генштаб, штурм сильніший. Решта відкриється після`, `General Staff first, with a stronger assault. The rest opens up after`),
     fx:{morale:6, rage:5}, run:()=>{ S.msk.first = 'genstab'; S.msk.genBoost = 1; return ''; }, res:M(`Уткин кивает. Губа сплёвывает и идёт заводить «Урал».`, `Уткін киває. Губа спльовує й іде заводити «Урал».`, `Utkin nods. Guba spits and goes to start the truck.`)},
    {t:M(`Прав Губа: Останкино`, `Правий Губа: Останкіно`, `Guba's right: Ostankino`), h:M(`Первым штурмуем Останкино, оно возьмётся легче. Уткин запомнит`, `Першим штурмуємо Останкіно, воно візьметься легше. Уткін запам'ятає`, `Ostankino first, and it falls easier. Utkin will remember`),
     fx:{morale:-3}, run:()=>{ S.msk.first = 'tv'; S.msk.tvBoost = 1; return ''; }, res:M(`Губа: «Вот и заебись». Уткин молча проверяет автомат.`, `Губа: «От і чудово, бляха». Уткін мовчки перевіряє автомат.`, `Guba: "Fucking finally." Utkin silently checks his rifle.`)},
    {t:M(`Оба мимо: Минобороны, найти Шойгу`, `Обидва повз: Міноборони, знайти Шойгу`, `Neither: Defense Ministry, find Shoigu`), h:M(`Бойцы хотят именно этого. Первым штурмуем Минобороны, штурм сильнее`, `Бійці хочуть саме цього. Першим штурмуємо Міноборони, штурм сильніший`, `It's what the men want. Ministry first, with a stronger assault`),
     fx:{morale:6}, run:()=>{ S.msk.first = 'mod'; S.msk.modBoost = 1; return ''; }, res:M(`На слове «Шойгу» колонна заводит моторы без команды. Губа: «Ну охуеть, а меня кто-нибудь слушает?»`, `На слові «Шойгу» колона заводить мотори без команди. Губа: «Ну капець, а мене хтось слухає?»`, `At the word "Shoigu" the column starts its engines without orders. Guba: "Oh, fuck me, does anyone listen to me?"`)},
   ]},
  {id:'x_msk_crowd', pic:'prig@road', scene:'avenue', title:M(`ЛЮДИ НА ВАРШАВКЕ`, `ЛЮДИ НА ВАРШАВЦІ`, `PEOPLE ON VARSHAVKA`),
   text:M(`На перекрёстке у Бутово, жители. Кто-то с цветами, кто-то с колясками, кто-то просто ехал в «Ашан». Колонна встала.`,
          `На перехресті біля Бутово, жителі. Хтось із квітами, хтось із візочками, хтось просто їхав в «Ашан». Колона стала.`,
          `Residents fill a crossroads near Butovo. Some with flowers, some with strollers, some just on their way to the supermarket. The column stops.`),
   ch:[
    {t:M(`Ждать, пока люди разойдутся`, `Чекати, поки люди розійдуться`, `Wait until people disperse`), h:M(`Никто не пострадает. Противник подтянет Росгвардию`, `Ніхто не постраждає. Противник підтягне Росгвардію`, `Nobody gets hurt. The enemy brings up more Rosgvardia`),
     fx:{love:6}, run:()=>{ S.msk.def.rg.p += 600; return ''; }, res:M(`Бойцы раздают воду. Люди расходятся медленно и с фотографиями.`, `Бійці роздають воду. Люди розходяться повільно й із фотографіями.`, `The men hand out water. People leave slowly, with photos.`)},
    {t:M(`Объехать дворами`, `Об'їхати дворами`, `Detour through the courtyards`), h:M(`Мирных не заденем. Бойцы вымотаются`, `Мирних не зачепимо. Бійці виснажаться`, `No civilians hurt. The men wear out`),
     fx:{morale:-7}, res:M(`Колонна петляет между пятиэтажками. Навигатор трижды предлагает развернуться.`, `Колона петляє між п'ятиповерхівками. Навігатор тричі пропонує розвернутися.`, `The column weaves between apartment blocks. The navigator suggests a U-turn three times.`)},
    {t:M(`Пробиваться сигналами и бронёй`, `Пробиватися сигналами й бронею`, `Push through with horns and armor`), h:M(`Быстро. Могут погибнуть люди`, `Швидко. Можуть загинути люди`, `Fast. People may die`),
     fx:{morale:4}, run:()=>{ const c = mCiv(30); return c ? T(M(`Проехали. В давке и под колёсами погибли люди: ${c}. Видео уже в сети.`, `Проїхали. У тисняві й під колесами загинули люди: ${c}. Відео вже в мережі.`, `Through. People died in the crush and under the wheels: ${c}. The video is already online.`)) : T(M(`Проехали. Люди успели отойти.`, `Проїхали. Люди встигли відійти.`, `Through. People got out of the way in time.`)); }},
   ]},
  {id:'x_msk_regions', pic:'mrp', scene:'hq', title:M(`РЕГИОНЫ ЗАДУМАЛИСЬ`, `РЕГІОНИ ЗАМИСЛИЛИСЯ`, `THE REGIONS WONDER`),
   text:M(`Три губернатора не записали видео поддержки. Один записал, но без звука. В Telegram это называют «заявлением».`,
          `Три губернатори не записали відео підтримки. Один записав, але без звуку. У Telegram це називають «заявою».`,
          `Three governors haven't posted loyalty videos. One did, but with no sound. Telegram calls it "a statement".`),
   ch:[
    {t:M(`Призвать регионы присоединиться`, `Закликати регіони приєднатися`, `Call on the regions to join`), h:M(`Регионов «с особым мнением» станет больше. Кремль взбесится`, `Регіонів «з окремою думкою» побільшає. Кремль сказиться`, `More regions with "their own view". The Kremlin goes ballistic`),
     fx:{rage:10, hype:8}, run:()=>{ S.msk.reg++; return ''; }, res:M(`Ещё один губернатор «уходит на больничный». Это тоже заявление.`, `Ще один губернатор «іде на лікарняний». Це теж заява.`, `Another governor "calls in sick". That's a statement too.`)},
    {t:M(`Сказать, что вы за единую страну`, `Сказати, що ви за єдину країну`, `Say you stand for one country`), h:M(`Народ поверит, регионы успокоятся`, `Народ повірить, регіони заспокояться`, `People believe you, the regions calm down`),
     fx:{love:6}, run:()=>{ S.msk.reg = Math.max(0, S.msk.reg-1); return ''; }, res:M(`Губернатор без звука включает звук. Говорит, что был со всеми.`, `Губернатор без звуку вмикає звук. Каже, що був з усіма.`, `The silent governor turns his sound on. Says he was with everyone all along.`)},
    {t:M(`Промолчать`, `Промовчати`, `Say nothing`), h:M(`Пусть решают сами`, `Хай вирішують самі`, `Let them sort it out`),
     res:M(`Губа: «Они реально сидят и ждут, кто победит. Ну охуеть теперь».`, `Губа: «Вони реально сидять і чекають, хто переможе. Ну охрініти тепер».`, `Guba: "They're literally sitting there waiting to see who wins. Unbelievable."`)},
   ]},
  {id:'x_msk_vnukovo', pic:'prig@phone', scene:'road', title:M(`ОЧЕРЕДЬ ВО ВНУКОВО`, `ЧЕРГА У ВНУКОВО`, `QUEUE AT VNUKOVO`),
   text:M(`Во Внуково очередь из бизнес-джетов: депутаты, чиновники, их собаки. Диспетчер просит «не мешать эвакуации».`,
          `У Внуково черга з бізнес-джетів: депутати, чиновники, їхні собаки. Диспетчер просить «не заважати евакуації». Еліта, яка «нікуди не поїде», їде.`,
          `Vnukovo has a queue of business jets: MPs, officials, their dogs. The dispatcher asks you "not to disrupt the evacuation".`),
   ch:[
    {t:M(`Пусть улетают`, `Хай летять`, `Let them fly`), h:M(`Кремль защищать будет некому. Народ поверит`, `Кремль захищати буде нікому. Народ повірить`, `Fewer people left to defend the Kremlin. People believe in us`),
     fx:{love:5}, run:()=>{ S.msk.vnuk = 1; return ''; }, res:M(`Джеты взлетают каждые три минуты. Охрана Кремля провожает их взглядом и тоже начинает собираться.`, `Джети злітають щотри хвилини. Охорона Кремля проводжає їх поглядом і теж починає збиратися.`, `A jet every three minutes. The Kremlin guard watches them go and starts packing too.`)},
    {t:M(`Перекрыть взлётку`, `Перекрити злітну смугу`, `Block the runway`), h:M(`Сеть в восторге. Кремль взбесится. 200 бойцов на аэропорт`, `Мережа в захваті. Кремль сказиться. 200 бійців на аеропорт`, `The internet loves it. The Kremlin goes ballistic. 200 men to the airport`),
     fx:{fighters:-200, hype:15, rage:10, popcorn:8}, res:M(`Депутаты в очереди на досмотр. Впервые как все.`, `Депутати в черзі на огляд. Уперше як усі.`, `MPs queue for a security check. Like normal people, for once.`)},
    {t:M(`Взять «сбор за вылет»`, `Узяти «збір за виліт»`, `Charge a "departure fee"`), h:M(`Деньги на добровольцев: +300 бойцов. Народ не поймёт`, `Гроші на добровольців: +300 бійців. Народ не зрозуміє`, `Money for volunteers: +300 men. People won't approve`),
     fx:{fighters:300, love:-5}, res:M(`Платят без торга. Один спрашивает, можно ли картой.`, `Платять без торгу. Один питає, чи можна карткою.`, `They pay without haggling. One asks if you take cards.`)},
   ]},
  {id:'x_msk_rosg', pic:'army', scene:'police', title:M(`РОСГВАРДИЯ ДУМАЕТ`, `РОСГВАРДІЯ ДУМАЄ`, `ROSGVARDIA HESITATES`),
   text:M(`Рота Росгвардии на Садовом сложила щиты. Командир объясняет: им платят за митинги, а не за войну.`,
          `Рота Росгвардії на Садовому склала щити. Командир пояснює: їм платять за мітинги, а не за війну.`,
          `A Rosgvardia company on the Garden Ring stacks its shields. The commander explains: they're paid for protests, not wars.`),
   ch:[
    {t:M(`Отпустить по домам`, `Відпустити додому`, `Send them home`), h:M(`Противника станет меньше. Бойцы не поймут мягкости`, `Противника поменшає. Бійці не зрозуміють м'якості`, `Fewer enemies. The men think you're soft`),
     fx:{morale:-3}, run:()=>{ S.msk.def.rg.p = Math.max(500, S.msk.def.rg.p-1000); return ''; }, res:M(`Уходят на метро. Метро закрыто. Уходят пешком.`, `Ідуть до метро. Метро зачинене. Ідуть пішки.`, `They head for the metro. It's closed. They walk.`)},
    {t:M(`Взять в колонну`, `Узяти в колону`, `Take them into the column`), h:M(`+500 бойцов, но ненадёжных: решимость просядет`, `+500 бійців, але ненадійних: рішучість просяде`, `+500 men, unreliable ones: morale dips`),
     fx:{fighters:500, morale:-6}, res:M(`Новенькие спрашивают, будет ли у вас премия за переработку.`, `Новенькі питають, чи буде у вас премія за переробку.`, `The new guys ask whether you pay overtime.`)},
    {t:M(`Разоружить и забрать технику`, `Роззброїти й забрати техніку`, `Disarm them and take the vehicles`), h:M(`Сила колонны выше, противника меньше. Кремль злее`, `Сила колони вища, противника менше. Кремль лютіший`, `Stronger column, weaker enemy. The Kremlin gets angrier`),
     fx:{rage:6}, run:()=>{ S.msk.arm += 800; S.msk.def.rg.p = Math.max(500, S.msk.def.rg.p-800); return ''; }, res:M(`Автозаки теперь ваши. Внутри, щиты и пачка бланков «задержан за участие».`, `Автозаки тепер ваші. Усередині, щити й пачка бланків «затриманий за участь».`, `The paddy wagons are yours now. Inside: shields and a stack of "detained for participating" forms.`)},
   ]},
  {id:'x_msk_duma', pic:'prig@tv', scene:'hq', title:M(`ГОСДУМА ЗАСЕДАЕТ`, `ДЕРЖДУМА ЗАСІДАЄ`, `THE DUMA CONVENES`),
   text:M(`Госдума собирает экстренное заседание. Кворума нет: половина депутатов во Внуково. Остальные единогласно осуждают и просят уточнить, кого.`,
          `Держдума збирає екстрене засідання. Кворуму немає: половина депутатів у Внуково. Решта одноголосно засуджує й просить уточнити, кого.`,
          `The Duma calls an emergency session. No quorum: half the MPs are at Vnukovo. The rest unanimously condemn, and ask who.`),
   ch:[
    {t:M(`Предложить проголосовать за вас`, `Запропонувати проголосувати за вас`, `Suggest they vote for you`), h:M(`Сеть посмеётся. Кремль злее`, `Мережа посміється. Кремль лютіший`, `The internet laughs. The Kremlin gets angrier`),
     fx:{hype:12, rage:6, popcorn:6}, res:M(`Голосование откладывают «до прояснения». Прояснения ждут с 2000 года.`, `Голосування відкладають «до з'ясування». З'ясування чекають з 2000 року.`, `The vote is postponed "pending clarity". They've been pending since 2000.`)},
    {t:M(`Игнорировать`, `Ігнорувати`, `Ignore it`), h:M(`Ничего не изменится`, `Нічого не зміниться`, `Nothing changes`),
     res:M(`Губа: «Осуждают. Ну всё, пиздец нам».`, `Губа: «Засуджують. Ну все, капець нам».`, `Guba: "They condemn. Well, we're fucked now."`)},
    {t:M(`Позвать депутатов в эфир`, `Покликати депутатів в ефір`, `Invite the MPs on air`), need:S=>!!S.msk.held.tv, h:M(`Регионы решат, что «власть» с вами. Народ не поверит`, `Регіони вирішать, що «влада» з вами. Народ не повірить`, `Regions think "the authorities" back you. People won't buy it`),
     fx:{love:-4}, run:()=>{ S.msk.reg++; return ''; }, res:M(`Депутаты приезжают с готовыми речами. Те же речи, другая фамилия.`, `Депутати приїжджають із готовими промовами. Ті самі промови, інше прізвище.`, `The MPs arrive with speeches ready. Same speeches, different surname.`)},
   ]},
  {id:'x_msk_cap_mod', pic:'shoigu', scene:'hq', title:M(`МИНОБОРОНЫ ВЗЯТО`, `МІНОБОРОНИ ВЗЯТО`, `THE DEFENSE MINISTRY FALLS`),
   text:M(`Кабинет министра пуст. На вешалке китель, на столе карта, на карте ничего. Шойгу исчез, как снаряды.`,
          `Кабінет міністра порожній. На вішаку кітель, на столі карта, на карті нічого. Шойгу зник, як снаряди.`,
          `The minister's office is empty. A jacket on the rack, a map on the desk, nothing on the map. Shoigu vanished like the shells.`),
   ch:[
    {t:M(`Объявить розыск Шойгу`, `Оголосити розшук Шойгу`, `Put out a wanted notice for Shoigu`), h:M(`Бойцы воспрянут, сеть зашумит`, `Бійці збадьоряться, мережа загуде`, `Morale and buzz up`),
     fx:{morale:10, hype:10}, res:M(`Ориентировка: «рост средний, особые приметы, отсутствие»`, `Орієнтування: «зріст середній, особливі прикмети, відсутність».`, `Wanted notice: "Height average. Distinguishing features: absence."`)},
    {t:M(`Забрать штабные карты`, `Забрати штабні карти`, `Take the staff maps`), h:M(`Узнаем, кто в армии колеблется: шанс переходов выше`, `Дізнаємося, хто в армії вагається: шанс переходів вищий`, `Learn who in the army is wavering: better odds of defections`),
     run:()=>{ S.msk.agit++; return ''; }, res:M(`На картах, части, которых нет, и подписи тех, кто есть. Последнее полезнее.`, `На картах, частини, яких немає, і підписи тих, хто є. Останнє корисніше.`, `The maps show units that don't exist, signed by people who do. The signatures are more useful.`)},
    {t:M(`Найти склад со снарядами`, `Знайти склад зі снарядами`, `Find the shell depot`), h:M(`Сила колонны выше. Кремль злее`, `Сила колони вища. Кремль лютіший`, `Stronger column. The Kremlin gets angrier`),
     fx:{rage:5}, run:()=>{ S.msk.arm += 1000; return ''; }, res:M(`Снаряды нашлись в подвале министерства. Все. Вот они где были.`, `Снаряди знайшлися в підвалі міністерства. Усі. Ось де вони були.`, `The shells were in the Ministry basement. All of them. So that's where they were.`)},
   ]},
  {id:'x_msk_cap_genstab', pic:'gera', scene:'hq', title:M(`ГЕНШТАБ ВЗЯТ`, `ГЕНШТАБ УЗЯТО`, `THE GENERAL STAFF FALLS`),
   text:M(`В Генштабе на Арбате горит свет и работает принтер. Печатает приказы, которые некому подписать. Герасимова нет, фуражка есть.`,
          `У Генштабі на Арбаті світиться й працює принтер. Друкує накази, які нікому підписати. Герасимова немає, кашкет є.`,
          `At the General Staff on Arbat the lights are on and a printer is running, printing orders nobody is left to sign. Gerasimov is gone. His cap isn't.`),
   ch:[
    {t:M(`Разослать приказ «не стрелять»`, `Розіслати наказ «не стріляти»`, `Send out a "hold fire" order`), h:M(`Армия скорее встанет или перейдёт. Кремль взбесится`, `Армія радше стане або перейде. Кремль сказиться`, `The army likelier stands down or defects. The Kremlin goes ballistic`),
     fx:{rage:10}, run:()=>{ S.msk.agit += 2; return ''; }, res:M(`Приказ уходит по всем каналам с правильной печатью. Печать, главное.`, `Наказ іде всіма каналами з правильною печаткою. Печатка, головне. Зміст ніхто не читає.`, `The order goes out on every channel with the right stamp. The stamp is what counts.`)},
    {t:M(`Звонить командирам по прямым линиям`, `Дзвонити командирам прямими лініями`, `Call commanders on the direct lines`), h:M(`Части, что уже в городе, могут перейти к нам`, `Частини, що вже в місті, можуть перейти до нас`, `Units already in the city may switch to us`),
     run:()=>{ let n = 0; for(const k of ['kant','taman']){ const U = S.msk.def[k]; if(U.st==='here' && RNG() < 0.3 + S.love/300){ U.st = RNG()<0.5 ? 'ours' : 'neutral'; n++; } }
       return n ? T(M(`Трубку берут. Слушают. Отводят технику.`, `Слухавку беруть. Слухають. Відводять техніку.`, `They pick up. They listen. They pull back their vehicles.`)) : T(M(`На том конце: «Кто говорит?» и короткие гудки.`, `На тому кінці: «Хто говорить?» і короткі гудки.`, `On the other end: "Who is this?" Then the dial tone.`)); }},
    {t:M(`Оставить гарнизон`, `Залишити гарнізон`, `Leave a garrison`), h:M(`Генштаб не отобьют. 300 бойцов останутся тут`, `Генштаб не відіб'ють. 300 бійців залишаться тут`, `They won't retake it. 300 men stay behind`),
     fx:{fighters:-300, morale:5}, res:M(`Гарнизон располагается в кабинетах. Один звонит маме по правительственной связи.`, `Гарнізон розташовується в кабінетах. Один дзвонить мамі урядовим зв'язком.`, `The garrison settles into the offices. One calls his mum on the government line.`)},
   ]},
  {id:'x_msk_cap_tv', pic:'prig@tv', scene:'hq', title:M(`ОСТАНКИНО`, `ОСТАНКІНО`, `OSTANKINO`),
   text:M(`Телецентр ваш. В студии ещё стоят декорации ток-шоу, где вчера вас называли предателем. Ведущий спрашивает, в каком гриме вас снимать.`,
          `Телецентр ваш. У студії ще стоять декорації ток-шоу, де вчора вас називали зрадником. Ведучий питає, в якому гримі вас знімати. Позиція в нього завжди гнучка.`,
          `The TV center is yours. The set of the talk show that called you a traitor yesterday is still up. The host asks which makeup you'd like.`),
   ch:[
    {t:M(`Сразу в эфир`, `Одразу в ефір`, `Go live right away`), h:M(`Народ и сеть с нами, регионы задумаются. Кремль взбесится`, `Народ і мережа з нами, регіони замисляться. Кремль сказиться`, `People and internet rally, regions wonder. The Kremlin goes ballistic`),
     fx:{love:10, hype:15, rage:10}, run:()=>{ S.msk.reg++; return ''; }, res:M(`Сорок минут без бумажки. Рейтинг выше, чем у новогоднего обращения.`, `Сорок хвилин без папірця. Рейтинг вищий, ніж у новорічного звернення.`, `Forty minutes, no script. Higher ratings than the New Year's address.`)},
    {t:M(`Пустить «Лебединое озеро»`, `Пустити «Лебедине озеро»`, `Run Swan Lake`), h:M(`Страна поймёт, что в Кремле проблемы. Регионы задумаются сильнее`, `Країна зрозуміє, що в Кремлі проблеми. Регіони замисляться сильніше`, `The country gets the message. Regions wonder harder`),
     fx:{hype:5}, run:()=>{ S.msk.reg += 2; return ''; }, res:M(`На всех каналах балет. Страна понимает всё без слов.`, `На всіх каналах балет. Країна розуміє все без слів, у неї досвід.`, `Ballet on every channel. The country understands without a word.`)},
    {t:M(`Оставить ведущих, пусть оправдываются`, `Залишити ведучих, хай виправдовуються`, `Keep the hosts on air, let them squirm`), h:M(`Сеть в восторге. Больше ничего`, `Мережа в захваті. Більше нічого`, `The internet loves it. Nothing more`),
     fx:{hype:10, popcorn:10}, res:M(`Ведущий за пять минут переходит от «предателя» к «патриоту». Без паузы.`, `Ведучий за п'ять хвилин переходить від «зрадника» до «патріота». Без паузи.`, `In five minutes the host goes from "traitor" to "patriot". No pause.`)},
   ]},
  {id:'x_msk_throne', pic:'prig@map', scene:'hq', title:M(`КРЕМЛЬ`, `КРЕМЛЬ`, `THE KREMLIN`),
   text:M(`Вы в Кремле. Кабинеты пусты, телефоны звонят. На столе в приёмной, меню завтрашнего банкета. Ваша же фирма.`,
          `Ви в Кремлі. Кабінети порожні, телефони дзвонять. На столі в приймальні, меню завтрашнього банкету. Ваша ж фірма.`,
          `You're in the Kremlin. Empty offices, ringing phones. On the reception desk: the menu for tomorrow's banquet. Your own company's.`),
   ch:[
    {t:M(`Провозгласить Комитет справедливости`, `Проголосити Комітет справедливості`, `Proclaim a Justice Committee`), h:M(`Власть ваша, если армия не против и город не в руинах`, `Влада ваша, якщо армія не проти й місто не в руїнах`, `Power is yours if the army doesn't object and the city isn't in ruins`),
     run:()=>{ finish(mskJunta()); return ''; }},
    {t:M(`Обыскать Кремль`, `Обшукати Кремль`, `Search the Kremlin`), need:S=>S.msk && S.msk.mrp!=='fled', h:M(`Борт так и не взлетел. Значит, хозяин где-то здесь`, `Борт так і не злетів. Отже, господар десь тут`, `The plane never took off. So the owner is somewhere here`),
     run:()=>{ S.fired.x_msk_found = 0; S.queue.unshift('x_msk_found'); return ''; }},
    {t:M(`Позвать Батьку нотариусом`, `Покликати Батьку нотаріусом`, `Call Lukashenko as notary`), need:S=>S.luka>=30, h:M(`Сделка с мистером П, заверенная в Минске. Не победа, но надолго`, `Угода з містером П, засвідчена в Мінську. Не перемога, але надовго`, `A deal with Mr. P, notarized in Minsk. Not a win, but it lasts`),
     end:'msk_notary'},
    {t:M(`Сначала, в кремлёвский буфет`, `Спершу, до кремлівського буфету`, `First, the Kremlin buffet`), h:M(`Бойцы заслужили. Охрану ещё не зачистили`, `Бійці заслужили. Охорону ще не зачистили`, `The men earned it. The guard hasn't been cleared yet`),
     run:()=>{ finish(S.msk.narrow || RNG() < 0.6 ? 'msk_buffet' : mskJunta()); return ''; }},
   ]},
  {id:'x_msk_found', pic:'vvp', scene:'hq', title:M(`НАШЁЛСЯ`, `ЗНАЙШОВСЯ`, `FOUND HIM`),
   text:M(`Бункер под Сенатским дворцом, третья дверь. Губа открывает её ногой и замирает. За столом сидит мистер П. Вблизи у мистера П есть фамилия, и все её знают. Он смотрит на вас так, будто это вы опоздали на совещание.`,
          `Бункер під Сенатським палацом, треті двері. Губа відчиняє їх ногою й завмирає. За столом сидить містер П. Зблизька в містера П є прізвище, і всі його знають. Він дивиться на вас так, ніби це ви запізнилися на нараду.`,
          `A bunker under the Senate Palace, third door. Guba kicks it open and freezes. Mr. P is sitting at the desk. Up close, Mr. P has a surname, and everyone knows it. He looks at you like you're the one late for the meeting.`),
   ch:[
    {t:M(`Под арест. Без камер`, `Під арешт. Без камер`, `Arrest him. No cameras`), h:M(`Тихо и надёжно. Страна узнает позже`, `Тихо й надійно. Країна дізнається пізніше`, `Quiet and solid. The country finds out later`), end:'msk_caught'},
    {t:M(`Пусть подпишет отречение на камеру`, `Хай підпише зречення на камеру`, `Make him sign an abdication on camera`), need:S=>S.msk && S.msk.held.tv, h:M(`Останкино наше: эфир через пять минут`, `Останкіно наше: ефір за п'ять хвилин`, `Ostankino is ours: on air in five minutes`), end:'msk_abdic'},
    {t:M(`Отдать Батьке. Пусть забирает`, `Віддати Батьці. Хай забирає`, `Hand him to Lukashenko`), need:S=>S.luka>=20, h:M(`Минск давно предлагал. Без суда, зато быстро`, `Мінськ давно пропонував. Без суду, зате швидко`, `Minsk offered long ago. No trial, but quick`), end:'msk_minsk'},
   ]},
  {id:'x_msk_talks', pic:'luka', scene:'hq', title:M(`ПЕРЕГОВОРЫ ПОД ОГНЁМ`, `ПЕРЕГОВОРИ ПІД ВОГНЕМ`, `TALKS UNDER FIRE`),
   text:M(`Связь с Кремлём есть, но говорить хотят только через Минск. На линии Батька, Песков и тишина.`,
          `Зв'язок із Кремлем є, але говорити хочуть тільки через Мінськ. На лінії Батька, Пєсков і тиша.`,
          `There's a line to the Kremlin, but they'll only talk through Minsk. On the call: Lukashenko, Peskov and silence.`),
   ch:[
    {t:M(`Сделка, Батька, нотариус`, `Угода, Батька, нотаріус`, `A deal, Lukashenko notarizes`), need:S=>S.luka>=40, h:M(`Сработает, если держим хоть один объект. Иначе откажут, и злость вырастет`, `Спрацює, якщо тримаємо хоч один об'єкт. Інакше відмовлять, і злість зросте`, `Works if we hold at least one site. Otherwise refused, and fury rises`),
     run:()=>{ if(heldN() >= 1 && S.rage < 100){ finish('msk_notary'); return ''; } apply({luka:-20, rage:10});
       return T(M(`«С чем ты торгуешься, Женя? У тебя Москва вокруг, а не в руках». Отказ.`, `«З чим ти торгуєшся, Женю? У тебе Москва навколо, а не в руках». Відмова.`, `"What are you bargaining with, Zhenya? Moscow's around you, not in your hands." Refused.`)); }},
    {t:M(`Требовать отставки Шойгу и Герасимова`, `Вимагати відставки Шойгу й Герасимова`, `Demand Shoigu and Gerasimov resign`), h:M(`Получится, если Минобороны или Генштаб у нас. Иначе бойцы приуныют`, `Вийде, якщо Міноборони чи Генштаб у нас. Інакше бійці занепадуть`, `Works if we hold the Ministry or the General Staff. Otherwise morale drops`),
     run:()=>{ if(S.msk.held.mod || S.msk.held.genstab){ finish('justice'); return ''; } apply({morale:-8, rage:8});
       return T(M(`Песков: «Кадровые вопросы, прерогатива президента». Президент, по словам Пескова, в Кремле.`, `Пєсков: «Кадрові питання, прерогатива президента». Президент, за словами Пєскова, у Кремлі.`, `Peskov: "Personnel matters are the President's prerogative." The President, per Peskov, is in the Kremlin.`)); }},
    {t:M(`Предложить всем разойтись`, `Запропонувати всім розійтися`, `Propose everyone goes home`), h:M(`Если армия не воюет против нас, все по домам. Иначе: Беларусь`, `Якщо армія не воює проти нас, усі по домівках. Інакше: Білорусь`, `If the army isn't fighting us, everyone goes home. Otherwise, Belarus`),
     run:()=>{ finish(unitsWith('here')===0 && S.msk.def.akhmat.st!=='here' ? 'msk_gohome' : 'belarus'); return ''; }},
    {t:M(`Бросить трубку`, `Кинути слухавку`, `Hang up`), h:M(`Продолжаем штурм. Батька обидится`, `Продовжуємо штурм. Батька образиться`, `The assault continues. Lukashenko sulks`),
     fx:{luka:-10, morale:5}, res:M(`Уткин впервые за день улыбается.`, `Уткін уперше за день усміхається.`, `Utkin smiles for the first time all day.`)},
   ]},
  {id:'x_msk_air', pic:'prig@tv', scene:'hq', title:M(`ПРЯМОЙ ЭФИР`, `ПРЯМИЙ ЕФІР`, `LIVE`),
   text:M(`Камера, свет, суфлёр пустой. Страна смотрит. Губа: «Мы в эфире. Шеф, только без мата». Губа сам в это не верит.`,
          `Камера, світло, суфлер порожній. Країна дивиться. Губа: «Ми в ефірі. Шефе, тільки без мату». Губа сам у це не вірить.`,
          `Camera, lights, empty teleprompter. The country is watching. Guba: "We're live. Boss, no swearing." Even Guba doesn't believe it.`),
   ch:[
    {t:M(`Не выходить из эфира`, `Не виходити з ефіру`, `Never go off air`), h:M(`Если народ за вас (от 45%), вы станете телевизором. Если нет, включат балет`, `Якщо народ за вас (від 45%), ви станете телевізором. Якщо ні, увімкнуть балет`, `If the people back you (45%+), you become the TV. If not, they switch to ballet`),
     run:()=>{ finish(S.love >= 45 ? 'msk_tv' : 'swan'); return ''; }},
    {t:M(`Призвать армию не стрелять ни в кого`, `Закликати армію не стріляти ні в кого`, `Urge the army not to shoot anyone`), h:M(`Если дивизии уже не против нас и крови мало, все разойдутся. Иначе поможет агитации`, `Якщо дивізії вже не проти нас і крові мало, усі розійдуться. Інакше допоможе агітації`, `If the divisions aren't against us and little blood was shed, everyone goes home. Otherwise it helps win them over`),
     run:()=>{ if(unitsWith('here')===0 && S.msk.civUs < 600){ finish('msk_gohome'); return ''; } S.msk.agit += 2; apply({love:6, hype:8});
       return T(M(`Обращение крутят по кругу. В казармах его смотрят молча.`, `Звернення крутять по колу. У казармах його дивляться мовчки.`, `The address runs on loop. In the barracks they watch in silence.`)); }},
    {t:M(`Обратиться к регионам`, `Звернутися до регіонів`, `Speak to the regions`), h:M(`Регионы «задумаются». Кремль взбесится`, `Регіони «замисляться». Кремль сказиться`, `The regions "start wondering". The Kremlin goes ballistic`),
     fx:{hype:8, rage:10}, run:()=>{ S.msk.reg += 2; return ''; }, res:M(`К вечеру три региона «формируют рабочие группы». Это тоже ответ.`, `До вечора три регіони «формують робочі групи». Це теж відповідь.`, `By evening three regions are "forming working groups". That's an answer too.`)},
   ]},
);

// ---------- x_mkad: entering Moscow starts the chapter ----------
const MK = EVENTS.find(e=>e.id==='x_mkad');
if(MK){ const enter = MK.ch.find(c => c.t && /^Входить в город/.test(c.t.ru||'')) || MK.ch.find(c => c.t && /^Enter the city/.test(c.t.en||''));
  if(enter){
  enter.h = dynH();
  function dynH(){ const st = (ru,uk,en) => ({ru,uk,en});
    const mk = L => () => { const need = S && S.morale>=70 ? 8500 : 10000, f = S ? S.fighters : 0, m = S ? S.morale : 0;
      const ok = f >= need && m >= 40;
      const base = {ru:`Нужно 10 000 бойцов и боевой дух от 40%. При духе от 70% хватит 8 500. Сейчас: ${fmt(f)}, дух ${m}%`,
        uk:`Потрібно 10 000 бійців і бойовий дух від 40%. При дусі від 70% вистачить 8 500. Зараз: ${fmt(f)}, дух ${m}%`,
        en:`Needs 10,000 fighters and morale of 40%+. At 70%+ morale, 8,500 will do. Now: ${fmt(f)}, morale ${m}%`}[L];
      return base + (ok ? {ru:'. Хватает', uk:'. Вистачає', en:'. Enough'}[L] : {ru:'. Не хватает: будет разгром', uk:'. Не вистачає: буде розгром', en:'. Not enough: it will be a rout'}[L]); };
    const o = {}; Object.defineProperty(o,'ru',{get:mk('ru'),enumerable:true}); Object.defineProperty(o,'uk',{get:mk('uk'),enumerable:true}); Object.defineProperty(o,'en',{get:mk('en'),enumerable:true}); return o; }
  enter.run = () => { if(S.fighters >= (S.morale>=70 ? 8500 : 10000) && S.morale >= 40){ startMoscowStorm(); return ''; } finish('stormed'); return ''; }; } }

function startMoscowStorm(){
  S.queue = []; S.stop = null; S.ch2 = null; S.dir = 1;
  S.fighters = Math.max(0, S.fighters - 1000);
  S.msk = {stage:0, hour0:S.hour, t:0, mode:'fast', civ:0, civUs:0, held:{}, arm:0, agit:0, reg:0, mrp:'kremlin', law:0, bomb:0,
    def:{omon:{st:'here', p:1500}, rg:{st:'here', p:4000}, kant:{st:'way', p:6500, eta:2}, taman:{st:'way', p:7000, eta:3}, akhmat:{st:'film', p:3500}},
    promise:{}, ask:{}, threat:{}, opts:[], used:[], left:2, done:{}};
  Object.assign(S.flags, {skyQuiet:S.hour+999, warSeen:1, surround:1, evac:1, mskIn:1});
  mskTurn(); log('▶ ' + T(UI.mskT), 'good');
  report('prig@map', UI.mskT, T(UI.mskIntro), 0, 'tanks');
}

// ---------- rendering ----------
const UTK_MSK = [
  [C=>C.stage===0, M(`Бутово проходим с ходу. Каждый час, ещё одна дивизия у них.`, `Бутово проходимо з ходу. Кожна година, ще одна дивізія в них.`, `Through Butovo without stopping. Every hour is another division for them.`)],
  [C=>C.mode==='care', M(`Аккуратно воюют на парадах. Но ладно. Люди не виноваты.`, `Акуратно воюють на парадах. Але гаразд. Люди не винні.`, `Careful is for parades. Fine. The people aren't to blame.`)],
  [C=>C.bomb, M(`По своим бьют. Значит, своих у них нет.`, `По своїх б'ють. Значить, своїх у них немає.`, `They're bombing their own. So they don't have any.`)],
  [C=>C.stage>=2 && heldNoK()>=KREM_NEED && !C.held.kremlin, M(`Всё, что вокруг, наше. Теперь Кремль.`, `Усе довкола наше. Тепер Кремль.`, `Everything around it is ours. Now the Kremlin.`)],
  [C=>C.held.mod && !C.held.kremlin, M(`Шойгу нет. Ищем дальше.`, `Шойгу немає. Шукаємо далі.`, `No Shoigu. Keep looking.`)],
  [C=>C.stage>=2, M(`Кремль последним. Сначала заберём у них глаза и уши.`, `Кремль останнім. Спершу заберемо в них очі й вуха.`, `The Kremlin goes last. First we take their eyes and ears.`)],
  [C=>true, M(`Стоять нельзя. В городе стоять, смерть.`, `Стояти не можна. У місті стояти, смерть.`, `We can't stand still. Standing still in a city gets you killed.`)],
];
function unitLine(k){ const C = C_(), U = C.def[k], st = U.st;
  const w = st==='way' ? T(UI.stWay).replace('{n}', Math.max(1, U.eta - C.t)) : T(UI[{here:'stHere', neutral:'stNeu', ours:'stOurs', film:'stFilm', gone:'stGone'}[st]]);
  return `${T(MSK_U[k])}${st==='here'||st==='ours' ? ' '+fmt(U.p) : ''}: <b class="${st==='here'?'dn':st==='ours'||st==='neutral'||st==='gone'?'up':''}">${w}</b>`; }
function renderMoscow(){ const C = C_(), A = $('actions'); if(!A) return;
  const stName = T(MSK_ST[C.stage].nm).toUpperCase();
  const held = Object.keys(C.held).map(k=>T(MSK_TG[k].nm)).join(', ') || T(UI.mskNone);
  const mrp = (C.mrp==='fled' ? T(UI.mskMrpF) : T(UI.mskMrpK)) + (C.law ? ' · '+T(UI.mskLaw) : '') + (C.bomb ? ' · <b class="dn">'+T(UI.mskBomb)+'</b>' : '');
  A.innerHTML = `<div class="hdr">${sub(T(UI.mskHdr), {s:stName, t:C.t+1, n:MAX_T})}</div>
    <div class="adv"><b>${T(UI.shtil)}:</b> ${sub(T(UI.mskStat), {e:fmt(mHere()), o:fmt(mOurs()), c:fmt(C.civ), u:fmt(C.civUs)})}<br>
      ${['omon','rg','kant','taman','akhmat'].map(unitLine).join(' · ')}<br>${mrp}<br>${T(UI.mskHeld).replace('{k}', held)} · ${T(UI.mskReg).replace('{g}', C.reg)}</div>`;
  const u = UTK_MSK.find(x=>x[0](C)); if(u){ const d = document.createElement('div'); d.className = 'adv utk'; d.innerHTML = `<b>${T(UI.utkin)}:</b> «${T(u[1])}»`; A.appendChild(d); }
  const sb = document.createElement('div'); sb.className = 'sub'; sb.textContent = C.left>0 ? T(UI.picks).replace('{n}', C.left) : T(UI.picks0); A.appendChild(sb);
  for(const id of C.opts){ const o = mOpt(id); if(!o) continue; const used = C.used.includes(id), locked = o.need && !o.need(S), b = document.createElement('button');
    b.className = 'opt' + (used?' used':'') + (o.free?' free':'');
    b.innerHTML = `${used?'✓ ':''}${T(o.t)}${o.free?` <small>${T(UI.freeT)}</small>`:''}<span class="hint">${T(o.h)}</span><span class="arr">${locked ? `<b class="dn">${T(o.why).replace('{n}', o.wn||'')}</b>` : [o.chance?`<b class="dn">${T(UI.risk)}</b>`:'', fxWords(o.fx)].filter(Boolean).join(' · ')}</span>`;
    b.disabled = used || locked || (!o.free && C.left<1); b.onclick = () => doMOpt(o); A.appendChild(b); }
  const hd = document.createElement('div'); hd.className = 'hdr'; hd.textContent = T(UI.leave); A.appendChild(hd);
  const add = (html, fn, cls, dis) => { const b = document.createElement('button'); if(cls) b.className = cls; b.innerHTML = html; b.disabled = !!dis; b.onclick = fn; A.appendChild(b); return b; };
  add(`${T(C.mode==='care'?UI.mCare:UI.mFast)} <small>${T(UI.freeT)}</small><span class="hint">${T(C.mode==='care'?UI.mCareH:UI.mFastH)}</span>`, mskMode, 'opt free');
  if(C.stage < 2){ const L = MSK_ST[C.stage+1];
    add(`${T(UI.mAdv).replace('{n}', T(L.nm))}<span class="fx">${sub(T(UI.mVs), {e:fmt(mEnemy(null)), o:fmt(mOurs())})}</span>`, () => mskStrike(null), 'big'); }
  else for(const k of ['tv','genstab','mod','kremlin']){ if(C.held[k]) continue; const ok = mAvail(k);
    add(`${T(UI.mStorm).replace('{n}', T(MSK_TG[k].nm))}<span class="fx">${ok ? sub(T(UI.mVs), {e:fmt(mEnemy(k)), o:fmt(mOursVs(k))}) : `<b class="dn">${T(mLockWhy(k))}</b>`}</span>`, () => mskStrike(k), 'big', !ok); }
  add(`${T(UI.mHold)}<span class="fx">${T(UI.mHoldH)}</span>`, mskHold);
  add(`${T(UI.mTalk)}<span class="fx">${S.luka>0 ? T(UI.mTalkH) : T(UI.mTalkNo)}</span>`, mskTalk, '', S.luka<=0);
  if(C.held.tv) add(`${T(UI.mAir)}<span class="fx">${T(UI.mAirH)}</span>`, mskAir);
  if(UNDO.length) add(`↶ ${T(UI.undo)}<span class="fx">${T(UI.undoFx)}</span>`, undo);
  if($('node-info')) $('node-info').innerHTML = `<b>${T(UI.here)}:</b> ${T(ROUTE[S.pos].nm)} · ${T(MSK_ST[C.stage].nm)}`;
  if($('log')) $('log').innerHTML = S.log.map(l=>`<div class="${l.cls}">[${clock(l.h).hh}] ${l.text}</div>`).join('');
}

// ---------- engine hooks ----------
const _render = render;
render = function(){ if(!S || !S.msk || S.end) return _render.apply(this, arguments); if(window.__autoplay) return;
  const shim = !S.ch2; if(shim) S.ch2 = {msk:1, kind:'msk', turn:0, def:0, waves:[]};
  try { return _render.apply(this, arguments); } finally { if(shim && S.ch2 && S.ch2.msk) S.ch2 = null; } };
const _renderRostov = renderRostov;
renderRostov = function(){ if(S && S.msk && !S.end) return renderMoscow(); return _renderRostov.apply(this, arguments); };
const _checkLose = checkLose;
checkLose = function(){ if(!S || !S.msk || S.end) return _checkLose.apply(this, arguments);
  if(S.fighters < 1500){ finish('msk_crushed'); return true; }
  if(S.msk.civUs >= 650){ finish('msk_butcher'); return true; }
  if(S.morale <= 0){ finish('turned'); return true; }
  return false; };
// game.js autoplay: once the chapter starts, finish it with the chapter bot.
const _checkStuck = checkStuck;
checkStuck = function(){ if(S && S.msk && window.__autoplay){ let g = 0; while(!S.end && g++ < 300) mskBotStep(); if(!S.end) finish('msk_civilwar'); return true; }
  return _checkStuck.apply(this, arguments); };
const _fillWhy = fillWhy;
fillWhy = function(w){ let s = _fillWhy.apply(this, arguments); if(!S || !S.msk) return s; const C = S.msk;
  const m = {c:fmt(C.civ), u:fmt(C.civUs), t:mT(), d:unitsWith('ours'), z:unitsWith('neutral'), k:heldNoK(), g:C.reg, b:S.luka};
  return s.replace(/\{(\w)\}/g, (x,k) => m[k]!=null ? m[k] : x); };

// ---------- bot: one reasonable decision ----------
function mskBotStep(){ if(!S || S.end || !S.msk) return; const C = C_();
  if(S.queue.length){ const e = EVENTS.find(x=>x.id===S.queue[0]); if(!e){ S.queue.shift(); return; }
    const chs = e.ch.filter(c=>!c.need || c.need(S)); const c = chs[(RNG()*chs.length)|0];
    if(!window.__autoplay) return choose(e, c);
    S.queue.shift(); S.fired[e.id] = 1; apply(c.fx); if(c.flag) S.flags[c.flag] = 1;
    if(c.end){ finish(c.end); return; } if(c.run){ c.run(); if(S.end) return; } checkLose(); return; }
  if(C.left > 0){ const av = C.opts.filter(id=>{ const o = mOpt(id); return o && !o.free && !C.used.includes(id) && (!o.need || o.need(S)); });
    if(av.length){ const pref = av.find(id => (id==='m_corr' && C.civUs > 300) || (id==='m_feed' && S.morale < 35));
      return doMOpt(mOpt(pref || av[(RNG()*av.length)|0])); } C.left = 0; }
  if(RNG() < 0.25) C.mode = (C.civUs > 400 && RNG() < 0.5) || RNG() < 0.3 ? 'care' : 'fast';
  if(C.held.tv && RNG() < 0.25) return mskAir();
  if(S.luka > 0 && RNG() < 0.07) return mskTalk();
  if(RNG() < 0.1) return mskHold();
  if(C.stage < 2) return mskStrike(null);
  if(!C.first) C.first = ['tv','genstab','mod'][(RNG()*3)|0];
  const ks = ['kremlin','mod','genstab','tv'].filter(k=>mAvail(k)); if(!ks.length) return mskHold();
  const _ks = ks, w = {kremlin:0.35, mod:0.25, genstab:0.2, tv:0.2};
  let r = RNG()*ks.reduce((a,k)=>a+w[k],0); const k = ks.find(k=>(r-=w[k])<0) || ks[0];
  return mskStrike(k); }

window.startMoscowStorm = startMoscowStorm; window.renderMoscow = renderMoscow; window.mskBotStep = mskBotStep;
})();
