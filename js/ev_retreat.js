// ===================== Retreat, rear guards, defense, helicopters, ambushes + last-chance branches =====================
// Load after game.js / v6.js / mech_*.js. Everything lives in an IIFE: no new top-level names except via EVENTS.
// 1) x_last_* : when a loss is near (or about to fire), offer branches to other endings / a weakened continuation.
//    Each offer once per game (S.flags.lastK_<kind>). Declining lets the original loss happen (S.flags.lastLoss).
// 2) ~35 weighted events: retreat (rt_), rear guards (rg_), defense (v6_ch2_r_, picked by stand.js), helicopters (hl_), ambushes (am_).
(function(){
if(typeof EVENTS === 'undefined' || typeof checkLose !== 'function') return;

const R = (ru, uk, en) => T(tx(ru, uk, en));
const D = d => { if(S.ch2) S.ch2.def = clamp(S.ch2.def + d, 0, 100); };
const nRear = () => Object.keys(S.rear || {}).length;
const dropRear = () => { const all = Object.keys(S.rear || {}), ks = all.filter(k => k !== '1'); const k = (ks.length ? ks : all).pop(); if(k != null) delete S.rear[k]; };
const quiet = h => { S.flags.skyQuiet = Math.max(S.flags.skyQuiet || 0, S.hour + h); };

// ---------------------------------------------------------------- 1. LAST-CHANCE OFFERS
const LAST = 'x_last_', LR = {hits:0, depth:0};
const used = k => !!S.flags['lastK_' + k];
const hasOffer = () => S.queue.some(q => typeof q === 'string' && q.startsWith(LAST));
function offer(k){ const id = LAST + k; S.flags['lastK_' + k] = 1; S.flags.lastOfferH = S.hour; S.fired[id] = 0;
  S.queue = S.queue.filter(q => q !== id); S.queue.unshift(id); }
function lossKind(id){
  if(S.ch2) return id === 'turned' ? 'morale' : ['rostovfall','siege','akhmatlost'].includes(id) ? 'city' : null;
  if(id === 'turned') return 'morale';
  if(id === 'stuck') return 'fuel';
  if(id === 'burned' || id === 'siege' || id === 'ambush') return S.dir < 0 && !used('back') ? 'back' : 'men';
  return null; }
// called instead of finish() while a guarded engine function runs
function tryIntercept(id){
  if(!S || S.end || S.flags.lastPass || window.__rtOff) return false;
  const E = ENDINGS[id]; if(!E || E.tier !== 'lose') return false;
  if(hasOffer()){ if(!S.flags.lastLoss) S.flags.lastLoss = id; LR.hits++; return true; }   // an offer is already waiting: it decides
  const k = lossKind(id); if(!k || used(k)) return false;
  offer(k); S.flags.lastLoss = id; LR.hits++; return true; }
// run fn with finish() temporarily routed through tryIntercept (chain-safe: restores whatever finish was)
function guard(fn, self, args){
  const real = finish;
  if(LR.depth++ === 0) finish = function(id){ if(tryIntercept(id)) return; return real.apply(this, arguments); };
  try { return fn.apply(self, args); } finally { if(--LR.depth === 0) finish = real; } }
function kick(){ if(window.__autoplay) return;
  setTimeout(() => { if(S && !S.end && S.queue.length && String(S.queue[0]).startsWith(LAST)) nextEvent(); }, 60); }
// near-loss warnings (before anything is lost)
function preempt(){
  if(!S || S.end || hasOffer() || window.__rtOff) return;
  if(S.flags.lastOfferH != null && S.hour - S.flags.lastOfferH < 2) return;
  if(S.ch2){ if(!used('city') && (S.fighters < 1300 || S.ch2.def <= 8)) return offer('city');
    if(!used('morale') && S.morale <= 10) return offer('morale'); return; }
  if(S.pos >= ROUTE.length - 1) return;
  if(!used('morale') && S.morale <= 10) return offer('morale');
  if(!used('ring') && S.rage >= 100 && S.fired.x_surround && S.fighters < 6000) return offer('ring');
  if(!used('back') && S.dir < 0 && S.pos >= 2 && S.fighters < 3600 && !S.rear[S.pos - 1]) return offer('back');
  if(!used('men') && S.dir > 0 && S.pos >= 2 && S.fighters < 3300 && S.fighters >= 2500) return offer('men'); }

const _rtCheckLose = checkLose;
checkLose = function(){
  if(!S || S.end) return _rtCheckLose.apply(this, arguments);
  if(S.flags.lastLoss && hasOffer()) return false;            // the player hasn't answered yet
  const h0 = LR.hits, r = guard(_rtCheckLose, this, arguments);
  if(LR.hits > h0) return false;
  if(!r) preempt(); return r; };
const _rtHourTick = hourTick;
hourTick = function(){ const r = _rtHourTick.apply(this, arguments); if(!r && S && !S.end) preempt(); return r; };
const _rtCheckStuck = checkStuck;
checkStuck = function(){
  if(!S || S.end || S.ch2) return _rtCheckStuck.apply(this, arguments);
  if(S.flags.lastLoss && hasOffer()) return false;
  const h0 = LR.hits, r = guard(_rtCheckStuck, this, arguments);
  if(LR.hits > h0){ kick(); return false; }
  if(!r && !used('fuel') && !hasOffer() && S.pos < ROUTE.length - 1 && S.fuel < legFuel() && !fuelLeftHere() && (S.wait[S.pos] || 0) >= 1){ offer('fuel'); kick(); }
  return r; };
// engine paths that call finish() for a loss directly
const wrapG = f => function(){ const h0 = LR.hits, r = guard(f, this, arguments); if(LR.hits > h0) kick(); return r; };
arriveBack = wrapG(arriveBack);
digIn = wrapG(digIn);
if(typeof rHold === 'function') rHold = wrapG(rHold);
if(typeof doROpt === 'function') doROpt = wrapG(doROpt);

// choice helpers
const DECL = (t, h) => ({t, h, decline:1, run:() => { const id = S.flags.lastLoss; S.flags.lastLoss = 0; if(id){ S.flags.lastPass = 1; finish(id); } return ''; }});
const okLuka = S => S.luka >= 10 && S.rage < 100;
const C_LUKA = {t:tx(`Звонить Батьке`, `Дзвонити Батьку`, `Call Lukashenko`), need:okLuka, end:'belarus',
  h:tx(`Гарантии из Минска. Марш закончится, люди уцелеют`, `Гарантії з Мінська. Марш скінчиться, люди вціліють`, `Guarantees from Minsk. The march ends, the men live`)};
const C_AFRICA = {t:tx(`Двойник, парики, Африка`, `Двійник, перуки, Африка`, `Body double, wigs, Africa`), need:S => S.wigs >= 3, end:'africa',
  h:tx(`Официально вы уедете в Беларусь. Неофициально, нет`, `Офіційно ви поїдете до Білорусі. Неофіційно, ні`, `Officially you're off to Belarus. Unofficially, not even close`)};
const C_STAND = {t:tx(`Занять оборону в городе`, `Зайняти оборону в місті`, `Hold this town`),
  need:S => !S.ch2 && S.pos >= 1 && S.pos < ROUTE.length - 1 && S.fighters >= 1500, run:() => { startStand('siege'); return ''; },
  h:tx(`Три атаки на город. Отобьётесь, с вами заговорят`, `Три атаки на місто. Відіб'єтеся, з вами заговорять`, `Three assaults on the town. Survive them and they'll talk`)};
const C_SURR = need => ({t:tx(`Сдаться на условиях`, `Здатися на умовах`, `Surrender on terms`), need, end:'surrender',
  h:tx(`Конец марша. Зато все живы`, `Кінець маршу. Зате всі живі`, `The march ends. Everyone lives`)});

const LAST_EVENTS = [
  {id:'x_last_men', pic:'prig@map', scene:'hq',
   title:tx(`КОЛОННА ТАЕТ`, `КОЛОНА ТАНЕ`, `THE COLUMN IS MELTING`),
   text:tx(`Губа кладёт на капот список личного состава. Он короче меню ростовской шаурмичной. «Шеф, ещё один такой час, и колонны, нахуй, не будет».`,
           `Губа кладе на капот список особового складу, коротший за меню ростовської шаурмичної. «Шефе, ще одна така година, і від "другої армії світу" лишиться приватна охорона».`,
           `Guba drops the roster on the hood. It's shorter than a Rostov shawarma menu. "Boss, one more hour like this and there's no fucking column."`),
   ch:[ C_LUKA, C_STAND, C_AFRICA,
    {t:tx(`Клич в Telegram`, `Клич у Telegram`, `Rally call on Telegram`), need:S => S.hype >= 30 && S.fighters >= 1600,
     h:tx(`Тысяча добровольцев из комментариев. Кремль злее`, `Тисяча добровольців із коментарів. Кремль лютіший`, `A thousand volunteers from the comments. The Kremlin gets angrier`),
     fx:{fighters:1000, hype:-30, rage:10},
     res:tx(`К утру приезжает тысяча человек. Половина спрашивает, где снаряды. Вторая половина привезла свои.`,
            `До ранку приїздить тисяча людей. Половина питає, де снаряди. Друга половина привезла свої, так у Росії й працює постачання.`,
            `A thousand people show up by morning. Half ask where the ammo is. The other half brought their own.`)},
    C_SURR(S => !okLuka(S)),
    DECL(tx(`Ехать как есть`, `Їхати як є`, `Drive on as is`), tx(`Ничего не менять. Не хватит людей это конец`, `Нічого не міняти. Не вистачить людей це кінець`, `Change nothing. Run out of men and it's over`)),
   ]},
  {id:'x_last_back', pic:'prig@road', scene:'road',
   title:tx(`ДОРОГА БЕЗ ЗАСЛОНОВ`, `ДОРОГА БЕЗ ЗАСЛОНІВ`, `NO ONE HOLDS THE ROAD`),
   text:tx(`Впереди города без заслонов. В каждой лесополосе может кто-то ждать, и это уже не горожане с шаурмой. Губа: «Я бы тут не ехал. Но кто меня, блядь, спрашивает».`,
           `Попереду міста без заслонів. У кожній лісосмузі хтось може чекати, і це вже не містяни з шаурмою. Губа: «Я б тут не їхав. Але кому в Росії коли заважало "я б не їхав"».`,
           `No rear guards on the road ahead. Anyone could be waiting in the treelines, and it's not locals with shawarma anymore. Guba: "I wouldn't drive here. But who the fuck asks me."`),
   ch:[
    {t:tx(`Вертолёт до Ростова`, `Гелікоптер до Ростова`, `Chopper to Rostov`), need:S => S.pos >= 3, run:() => { startRostov('heli'); return ''; },
     h:tx(`Колонну поведёт Губа. Вы, держать Ростов`, `Колону поведе Губа. Ви, тримати Ростов`, `Guba takes the column. You go hold Rostov`)},
    {t:tx(`Просёлками в объезд`, `Путівцями в об'їзд`, `Back roads`), need:S => S.fighters >= 2500 && S.fuel >= 15,
     h:tx(`Час и 15 топлива. Следующий город пройдём без засады`, `Година і 15 пального. Наступне місто пройдемо без засідки`, `An hour and 15 fuel. The next town passes without an ambush`),
     fx:{fuel:-15, morale:-5}, run:() => { if(S.pos - 1 >= 1) S.rear[S.pos - 1] = 1; if(hourTick()) return '';
       return R(`Колонна ползёт по грунтовке мимо коровников. Засада ждёт на трассе и к вечеру уезжает ни с чем.`,
                `Колона повзе ґрунтовкою повз корівники. Засідка чекає на трасі й надвечір їде ні з чим. Корівники, на відміну від доріг, у доброму стані.`,
                `The column crawls down a dirt track past cowsheds. The ambush waits on the highway and goes home empty-handed.`); }},
    C_LUKA,
    {t:tx(`Торговаться из отступления`, `Торгуватися з відступу`, `Bargain on the way out`), need:S => S.luka > 0 && S.rage < 100 && !S.flags.lastLoss, go:'deal',
     h:tx(`Рычаг слабый, но вдруг`, `Важіль слабкий, але раптом`, `Weak hand, but who knows`)},
    C_SURR(S => S.luka < 10),
    DECL(tx(`Гнать до Ростова`, `Гнати до Ростова`, `Floor it to Rostov`), tx(`Ничего не менять. Засада, значит, засада`, `Нічого не міняти. Засідка, то засідка`, `Change nothing. If there's an ambush, there's an ambush`)),
   ]},
  {id:'x_last_morale', pic:'army', scene:'road',
   title:tx(`БОЙЦЫ ШЕПЧУТСЯ`, `БІЙЦІ ШЕПОЧУТЬСЯ`, `THE MEN ARE MUTTERING`),
   text:tx(`Один взвод «отъехал на заправку» и не вернулся. Второй уже включил поворотник. Губа: «Это не дезертирство. Это ранавэй».`,
           `Один взвод «від'їхав на заправку» й не повернувся. Другий уже ввімкнув поворотник. Губа: «Це не дезертирство. Це ранавей».`,
           `One platoon "went to refuel" and never came back. Another has its turn signal on. Guba: "It's not desertion. It's a runaway."`),
   ch:[
    {t:tx(`Записать обращение из кабины`, `Записати звернення з кабіни`, `Record a video from the cab`),
     h:tx(`Бойцы снова поверят. Кремль тоже посмотрит`, `Бійці знову повірять. Кремль теж подивиться`, `The men believe again. The Kremlin watches too, angrily`),
     fx:{morale:30, hype:15, rage:12},
     res:tx(`Двенадцать минут без монтажа на фоне бензовоза. К ночи у видео больше просмотров, чем у обращения мистера П.`,
            `Дванадцять хвилин без монтажу на тлі бензовоза. До ночі в нього більше переглядів, ніж у звернення містера П. Мабуть, через бензовоз, він хоч щось робить.`,
            `Twelve minutes, no edits, a fuel truck in the background. By nightfall it outdraws Mr. P's address.`)},
    {t:tx(`Пообещать премии`, `Пообіцяти премії`, `Promise bonuses`),
     h:tx(`Решимость вернётся. Деньги, правда, в Петербурге`, `Рішучість повернеться. Гроші, щоправда, у Петербурзі`, `Morale comes back. The cash, however, is in St Petersburg`),
     fx:{morale:20, love:-8},
     res:tx(`Бойцы кивают. Через час в новостях «Газель» с коробками наличных у офиса в Петербурге. Полиция нашла её первой.`,
            `Бійці кивають. За годину в новинах «Газель» із коробками готівки біля офісу в Петербурзі. Поліція знайшла її першою, вперше за день хоч щось знайшли вчасно.`,
            `The men nod. An hour later the news shows a van full of cash boxes outside your St Petersburg office. The police found it first.`)},
    Object.assign({}, C_LUKA, {t:tx(`Звонить Батьке, пока есть кому`, `Дзвонити Батьку, поки є кому`, `Call Lukashenko while it's still your column`)}),
    DECL(tx(`Пусть едут, кто хочет`, `Хай їдуть, хто хоче`, `Let them go if they want`), tx(`Ничего не делать. Уедут все это конец`, `Нічого не робити. Поїдуть усі це кінець`, `Do nothing. If everyone leaves, it's over`)),
   ]},
  {id:'x_last_fuel', pic:'army', scene:'road',
   title:tx(`БАКИ ПУСТЫЕ`, `БАКИ ПОРОЖНІ`, `RUNNING ON FUMES`),
   text:tx(`Последний бензовоз пуст, на заправке табличка «Дизеля нет», скотч свежий. Губа: «Ещё час, и мы, блядь, пешеходы».`,
           `Останній бензовоз порожній, на заправці табличка «Дизеля немає», скотч свіжий. Губа: «Ще година, і друга армія світу стане піхотою. Буквально».`,
           `The last fuel truck is dry. The gas station has a "No diesel" sign, tape still fresh. Guba: "One more hour and we're fucking pedestrians."`),
   ch:[
    {t:tx(`Слить солярку у агрохолдинга`, `Злити солярку в агрохолдингу`, `Drain an agribusiness`),
     h:tx(`Топливо будет. Фермеры запомнят`, `Пальне буде. Фермери запам'ятають`, `Fuel secured. The farmers won't forget`), fx:{fuel:35, love:-12, rage:8},
     res:tx(`Агрохолдинг отдаёт солярку и выставляет счёт Минобороны. Говорят, там такие счета оплачивают давно.`,
            `Агрохолдинг віддає солярку й виставляє рахунок Міноборони. Кажуть, там такі рахунки оплачують давно, разом зі снарядами, яких немає.`,
            `The agribusiness hands over the diesel and invoices the Defense Ministry. Apparently they've paid invoices like that for years.`)},
    {t:tx(`Пересесть на гражданские`, `Пересісти на цивільні`, `Switch to civilian cars`),
     h:tx(`Танки останутся, треть людей тоже. Зато вертолётам искать нечего`, `Танки лишаться, третина людей теж. Зате гелікоптерам шукати нічого`, `The tanks stay behind, so does a third of the men. Nothing left for helicopters to find`),
     fx:{fuel:25, rage:-20, love:-6}, run:() => { S.fighters = Math.round(S.fighters * 0.7);
       return R(`Колонна превращается в пробку из «Лад» и «Газелей». С воздуха это выглядит как обычная пятница на трассе.`,
                `Колона перетворюється на корок із «Лад» і «Газелей». З повітря це схоже на звичайну п'ятницю на російській трасі: повільно, брудно, і ніхто не знає, куди їде.`,
                `The column becomes a traffic jam of Ladas and vans. From the air it looks like a regular Friday on the M4.`); }},
    C_STAND, C_LUKA, C_AFRICA,
    DECL(tx(`Ждать бензовоз`, `Чекати бензовоз`, `Wait for a tanker`), tx(`Вдруг приедет. Не приедет это конец`, `Раптом приїде. Не приїде це кінець`, `Maybe one shows up. If not, it's over`)),
   ]},
  {id:'x_last_ring', pic:'peskov', scene:'road',
   title:tx(`ТОТАЛЬНАЯ ВОЙНА`, `ТОТАЛЬНА ВІЙНА`, `TOTAL WAR`),
   text:tx(`Кремль больше не звонит, только вертолёты. Песков сообщает, что президент «в курсе». Кольцо сжимается с каждой сводкой.`,
           `Кремль більше не дзвонить, тільки гелікоптери. Пєсков повідомляє, що президент «у курсі». Кільце стискається з кожним зведенням, а Губа перестав жартувати це найгірший знак.`,
           `The Kremlin stopped calling. Only the helicopters do. Peskov says the president "has been informed". The ring tightens with every update.`),
   ch:[
    {t:tx(`Позвонить Кадырову`, `Подзвонити Кадирову`, `Call Kadyrov`),
     h:tx(`Он запишет видео. Может, и вертолёты отзовут, ради хорошего кадра`, `Він запише відео. Може, й гелікоптери відкличуть, заради гарного кадру`, `He'll record a video. Maybe the choppers back off for a better shot`),
     run:() => { if(RNG() < 0.5){ apply({rage:-30, hype:10}); quiet(2);
         return R(`Кадыров записывает видео «Ахмат уже в пути» и предлагает себя посредником. Вертолёты уходят, чтобы не портить ему кадр.`,
                  `Кадиров записує відео «Ахмат уже в дорозі» й пропонує себе посередником. Гелікоптери відлітають, щоб не псувати йому кадр.`,
                  `Kadyrov records an "Akhmat is on the way" video and offers to mediate. The helicopters leave so they don't ruin his shot.`); }
       apply({hype:6});
       return R(`Кадыров записывает видео «Ахмат уже в пути». Больше ничего не происходит. «Ахмат» в пути тоже не замечен.`,
                `Кадиров записує відео «Ахмат уже в дорозі». Більше нічого не відбувається. «Ахмат» у дорозі теж не помічений, він ще шукає світло.`,
                `Kadyrov records an "Akhmat is on the way" video. Nothing else happens. Akhmat is not spotted on any way.`); }},
    {t:tx(`Батька`, `Батька`, `Lukashenko`), need:S => S.luka > 0, end:'belarus',
     h:tx(`Единственный, кто ещё берёт трубку`, `Єдиний, хто ще бере слухавку`, `The only one still picking up`)},
    {t:tx(`Рассыпать колонну по посадкам`, `Розсипати колону по посадках`, `Scatter into the tree belts`),
     h:tx(`Треть людей потеряется. Зато вертолётам не по кому работать`, `Третина людей загубиться. Зате гелікоптерам нема по кому працювати`, `A third of the men get lost. But the helicopters have no targets`),
     fx:{morale:-10}, run:() => { S.fighters = Math.round(S.fighters * 0.65); S.rage = 70; quiet(3);
       return R(`Колонна исчезает мелкими группами. В сводке Минобороны её уничтожили. Дважды.`,
                `Колона зникає дрібними групами. У зведенні Міноборони її знищили. Двічі. Втретє знищать завтра.`,
                `The column vanishes in small groups. The Defense Ministry reports it destroyed. Twice.`); }},
    C_SURR(S => S.luka <= 0),
    DECL(tx(`Ехать дальше`, `Їхати далі`, `Keep driving`), tx(`Ничего не менять. Под вертолётами`, `Нічого не міняти. Під гелікоптерами`, `Change nothing. Under the helicopters`)),
   ]},
  {id:'x_last_city', pic:'prig@map', scene:'hq',
   title:tx(`ГОРОД НЕ УДЕРЖАТЬ`, `МІСТА НЕ ВТРИМАТИ`, `THE TOWN WON'T HOLD`),
   text:tx(`Патронов на час, людей на полчаса, гарнизон тает по подвалам. Губа: «Город мы не удержим. Себя, ещё можем».`,
           `Набоїв на годину, людей на пів години, гарнізон тане по підвалах. Губа: «Місто ми не втримаємо. Себе, ще можемо».`,
           `Ammo for an hour, men for half that, the garrison melting into cellars. Guba: "We can't hold the town. We can still hold onto ourselves."`),
   ch:[
    {t:tx(`Улететь с Платова`, `Полетіти з Платова`, `Fly out of Platov`), need:S => S.ch2 && S.ch2.airport && stCity() === 1,
     h:tx(`Один борт, ночью. Бойцы узнают из Telegram`, `Один борт, уночі. Бійці дізнаються з Telegram`, `One plane, at night. The men find out on Telegram`),
     run:() => { S.flags.lastLoss = 0; finish(S.wigs >= 3 ? 'africa' : 'escape'); return ''; }},
    C_LUKA,
    {t:tx(`Ночная вылазка`, `Нічна вилазка`, `Night sortie`), need:S => S.ch2 && S.fighters >= 900,
     h:tx(`Оборона окрепнет, следующая атака будет слабее. Потеряем людей`, `Оборона зміцніє, наступна атака буде слабша. Втратимо людей`, `Defenses up, their next attack weaker. We lose men`),
     fx:{fighters:-80, morale:10, rage:6}, run:() => { D(30); S.ch2.ambush = 1;
       return R(`Ночью вы выбиваете их с перекрёстка и уносите всё, что не прикручено. Утром они штурмуют пустые мешки с песком.`,
                `Уночі ви вибиваєте їх з перехрестя й забираєте все, що не прикручено. Зранку вони штурмують порожні мішки з піском і звітують про успіх.`,
                `At night you knock them off the crossroads and take everything not bolted down. In the morning they storm empty sandbags.`); }},
    C_SURR(S => S.luka < 10 && !(S.ch2 && S.ch2.airport)),
    DECL(tx(`Держаться до конца`, `Триматися до кінця`, `Hold to the end`), tx(`Ничего не менять. Падёт оборона, падёт город`, `Нічого не міняти. Впаде оборона, впаде місто`, `Change nothing. When the line breaks, the town falls`)),
   ]},
];
// any real choice clears the pending loss; the original loss can still fire if the problem stays unsolved
LAST_EVENTS.forEach(e => e.ch.forEach(c => { if(c.decline || c.end) return; const r0 = c.run; c.run = () => { S.flags.lastLoss = 0; return r0 ? r0() : ''; }; }));
EVENTS.push(...LAST_EVENTS);

// ---------------------------------------------------------------- 2. EVENTS
const BACK = S => S.dir === -1 && !S.ch2 && S.pos >= 2;
const REAR = S => !S.ch2 && nRear() > 0 && S.pos >= 2;
const CH2  = S => !!S.ch2;
const SKY  = S => !S.ch2 && S.pos >= 2 && S.rage >= 55;
const AMB  = S => !S.ch2 && S.pos >= 2 && (S.dir === -1 || S.rage >= 45);

EVENTS.push(
  // ---------- RETREAT ----------
  {id:'rt_handshake', w:3, cond:S => BACK(S) && S.pos <= 4, pic:'prig@road', scene:'avenue',
   title:tx(`ПРОВОДЫ`, `ПРОВОДИ`, `THE SEND-OFF`),
   text:tx(`Местные вышли провожать колонну: кричат «Вагнер!» и тянутся пожать руку через окно. Из этой же толпы полчаса назад звонили в полицию.`,
           `Місцеві вийшли проводжати колону: кричать «Вагнер!» і тягнуться потиснути руку через вікно. З цього ж натовпу пів години тому дзвонили в поліцію, у Росії це називається «активна громадянська позиція».`,
           `Locals line the road chanting "Wagner!" and reaching through the window for a handshake. Half an hour ago someone in this crowd called the cops on you.`),
   ch:[
    {t:tx(`Опустить стекло`, `Опустити скло`, `Roll the window down`), h:tx(`Народ и сеть за нас. Потеряем час`, `Народ і мережа за нас. Втратимо годину`, `The crowd and the internet love it. Costs an hour`),
     fx:{love:10, hype:8}, run:() => { if(hourTick()) return '';
       return R(`Вы жмёте руки целый час. Видео из окна «Тигра» расходится быстрее колонны.`, `Ви тиснете руки цілу годину. Відео з вікна «Тигра» розходиться швидше за колону.`, `An hour of handshakes. The clip from the Tigr window travels faster than the column.`); }},
    {t:tx(`Тонировка и газ`, `Тонування і газ`, `Tinted glass, foot down`), h:tx(`Без задержек. Люди обидятся`, `Без затримок. Люди образяться`, `No delay. People will be hurt`),
     fx:{love:-6, morale:3}, res:tx(`Толпа машет тонированным стёклам.`, `Натовп махає тонованому склу. Скло не відповідає.`, `The crowd waves at tinted glass. The glass does not wave back.`)},
   ]},
  {id:'rt_audio', w:3, cond:BACK, pic:'prig@phone', scene:'road',
   title:tx(`АУДИО В TELEGRAM`, `АУДІО В TELEGRAM`, `THE VOICE NOTE`),
   text:tx(`Каналы требуют объяснить, почему колонна едет обратно. Губа держит телефон с включённым диктофоном: «Говори, шеф. Только попробуй в этот раз без мата».`,
           `Канали вимагають пояснити, чому колона їде назад. Губа тримає телефон з увімкненим диктофоном: «Кажи, шефе. Канали вже вигадали п'ять версій, і в усіх Кремль перемагає».`,
           `The channels demand to know why the column is driving backwards. Guba holds out a phone, recorder on: "Go on, boss. Try it without swearing this time."`),
   ch:[
    {t:tx(`«Чтобы не пролилась кровь»`, `«Щоб не пролилася кров»`, `"To avoid bloodshed"`), flag:'rtAudio',
     h:tx(`Кремль остынет, бойцы поворчат`, `Кремль охолоне, бійці побурчать`, `The Kremlin cools off, the men grumble`), fx:{rage:-12, morale:-6, hype:6},
     res:tx(`Двенадцать секунд аудио. Каналы разбирают каждое слово, Песков, ни одного.`, `Дванадцять секунд аудіо. Канали розбирають кожне слово, Пєсков, жодного: йому ще не сказали, що думати.`, `Twelve seconds of audio. The channels parse every word. Peskov parses none.`)},
    {t:tx(`«Это был манёвр»`, `«Це був маневр»`, `"It was a maneuver"`),
     h:tx(`Бойцы приободрятся, народ не поверит`, `Бійці підбадьоряться, народ не повірить`, `Morale up, nobody else buys it`), fx:{morale:8, love:-6},
     res:tx(`Бойцы кивают: манёвр. Комментаторы считают: манёвр длиной в восемьсот километров.`, `Бійці кивають: маневр. Коментатори рахують: маневр завдовжки вісімсот кілометрів. У Міноборони РФ «перегрупування» зазвичай коротші.`, `The men nod: a maneuver. Commenters do the math: an eight-hundred-kilometer maneuver.`)},
    {t:tx(`Промолчать`, `Змовчати`, `Say nothing`), h:tx(`Ничего не потратим. Каналы сочинят сами`, `Нічого не витратимо. Канали вигадають самі`, `Costs nothing. The channels will write their own version`),
     fx:{hype:-8}, res:tx(`Каналы пишут, что вы арестованы, сбежали и ведёте переговоры. Одновременно.`, `Канали пишуть, що вас заарештовано, що ви втекли і що ведете переговори. Одночасно. Російська журналістика у найкращій формі.`, `The channels report you arrested, fled and negotiating. Simultaneously.`)},
   ]},
  {id:'rt_gas', w:3, cond:BACK, pic:'prig@road', scene:'road',
   title:tx(`ТА ЖЕ ЗАПРАВКА`, `ТА САМА ЗАПРАВКА`, `SAME GAS STATION`),
   text:tx(`Та же заправка, что и утром. Кассирша узнаёт колонну и спрашивает, будете ли вы платить в этот раз.`,
           `Та сама заправка, що й зранку. Касирка впізнає колону й питає, чи платитимете цього разу. Вона єдина в Росії, хто сьогодні ставить незручні питання.`,
           `Same gas station as this morning. The cashier recognizes the column and asks if you're paying this time.`),
   ch:[
    {t:tx(`Заплатить`, `Заплатити`, `Pay up`), h:tx(`Немного топлива и уважение местных`, `Трохи пального й повага місцевих`, `Some fuel and the locals' respect`), fx:{fuel:10, love:6},
     res:tx(`Вы платите наличными. Кассирша пересчитывает дважды и просит расписаться на чеке.`, `Ви платите готівкою. Касирка перераховує двічі й просить розписатися на чеку. Для податкової.`, `You pay cash. She counts it twice and asks you to sign the receipt.`)},
    {t:tx(`Заправиться «в долг»`, `Заправитися «в борг»`, `Fill up "on credit"`), h:tx(`Топлива больше. Местные запомнят`, `Пального більше. Місцеві запам'ятають`, `More fuel. The locals will remember`), fx:{fuel:18, love:-8},
     res:tx(`Долг записан в тетрадь. Тетрадь уже толще бюджета района.`, `Борг записано в зошит. Зошит уже товщий за бюджет району.`, `The debt goes in a notebook. The notebook is already thicker than the district budget.`)},
    {t:tx(`Шаурму на всех`, `Шаурму на всіх`, `Shawarma for everyone`), h:tx(`Решимость вверх, топливо подождёт`, `Рішучість угору, пальне почекає`, `Morale up, fuel can wait`), fx:{morale:10},
     res:tx(`Шаурма та же, что утром. Бойцы едят молча: по дороге на Москву она была вкуснее.`, `Шаурма та сама, що зранку. Бійці їдять мовчки: дорогою на Москву вона була смачніша.`, `Same shawarma as this morning. The men eat in silence. It tasted better on the way to Moscow.`)},
   ]},
  {id:'rt_flowers', w:2, cond:BACK, pic:'army', scene:'tankflowers',
   title:tx(`ВЕРНИТЕ ЦВЕТЫ`, `ПОВЕРНІТЬ КВІТИ`, `FLOWER REFUND`),
   text:tx(`Женщина догоняет танк и просит вернуть цветы, которые утром положила на броню. «Вы же не доехали».`,
           `Жінка наздоганяє танк і просить повернути квіти, які зранку поклала на броню. «Ви ж не доїхали». Логіка залізніша за броню.`,
           `A woman chases a tank and asks for the flowers she put on its armor this morning. "Well, you didn't make it."`),
   ch:[
    {t:tx(`Вернуть цветы`, `Повернути квіти`, `Hand them back`), h:tx(`Народ оценит. Бойцы почувствуют себя глупо`, `Народ оцінить. Бійці почуватимуться дурнями`, `People appreciate it. The men feel silly`), fx:{love:6, morale:-4},
     res:tx(`Танкист отдаёт букет с поклоном. Букет слегка пахнет соляркой.`, `Танкіст віддає букет з уклоном. Букет пахне соляркою, як і вся російська романтика.`, `The tank driver hands back the bouquet with a bow. It smells faintly of diesel.`)},
    {t:tx(`Оставить себе`, `Залишити собі`, `Keep them`), h:tx(`Бойцы приободрятся. Видео разойдётся`, `Бійці підбадьоряться. Відео розійдеться`, `Morale up. The clip will spread`), fx:{morale:5, hype:5, love:-3},
     res:tx(`Букет едет дальше на броне. Видео с женщиной, бегущей за танком, набирает миллион.`, `Букет їде далі на броні. Відео з жінкою, що біжить за танком, набирає мільйон. Перша погоня за російським танком, де він утік.`, `The bouquet rides on. The clip of a woman chasing a tank hits a million views.`)},
   ]},
  {id:'rt_excavator', w:2, cond:BACK, pic:'army', scene:'road',
   title:tx(`ТЕ ЖЕ ЭКСКАВАТОРЫ`, `ТІ САМІ ЕКСКАВАТОРИ`, `THE SAME EXCAVATORS`),
   text:tx(`Экскаваторы, утром перекопавшие М4 перед вами, теперь перекапывают её за вами. Бригадир уверяет, что это один и тот же заказ.`,
           `Екскаватори, які зранку перекопали М4 перед вами, тепер перекопують її за вами. Бригадир каже, що це той самий підряд і він його вже двічі закрив.`,
           `The excavators that dug up the M4 ahead of you this morning are now digging it up behind you. The foreman says it's the same contract.`),
   ch:[
    {t:tx(`Объехать полем`, `Об'їхати полем`, `Go around through the field`), h:tx(`Минус 12 топлива и немного решимости`, `Мінус 12 пального й трохи рішучості`, `Costs 12 fuel and a bit of morale`), fx:{fuel:-12, morale:-4},
     res:tx(`Колонна идёт через подсолнухи. Хозяин поля снимает и уже считает компенсацию.`, `Колона йде через соняшники. Власник поля знімає й уже рахує компенсацію. Від Міноборони. Тобто ніколи.`, `The column plows through sunflowers. The farmer films it, already pricing the compensation.`)},
    {t:tx(`Заплатить бригадиру`, `Заплатити бригадиру`, `Pay the foreman`), h:tx(`Яму закопают. Кремль узнает, кто платит лучше`, `Яму закопають. Кремль дізнається, хто платить краще`, `The hole gets filled. The Kremlin learns who pays better`), fx:{rage:6, hype:4},
     res:tx(`Через двадцать минут яма засыпана. Бригадир спрашивает, выкопать ли её обратно, когда вы проедете.`, `За двадцять хвилин яму засипано. Бригадир питає, чи викопати її назад, коли ви проїдете, щоб звітувати обом замовникам.`, `Twenty minutes later the hole is filled. The foreman asks if you'd like it dug back up after you pass.`)},
    {t:tx(`Пусть танки засыплют`, `Хай танки засиплють`, `Let the tanks fill it`), h:tx(`Бесплатно, но потеряем час`, `Безкоштовно, але втратимо годину`, `Free, but costs an hour`),
     run:() => { if(hourTick()) return ''; return R(`Танк с бульдозерным ножом за час делает то, чего дорожная служба не делала десять лет.`, `Танк із бульдозерним ножем за годину робить те, чого російська дорожня служба не робила десять років. Нарешті хоч якась користь від російського танка.`, `A dozer-blade tank does in an hour what road services haven't done in a decade.`); }},
   ]},
  {id:'rt_peskov', w:2, cond:S => BACK(S) && S.hour >= 5, pic:'peskov', scene:'hq',
   title:tx(`ПЕСКОВ КОММЕНТИРУЕТ`, `ПЄСКОВ КОМЕНТУЄ`, `PESKOV COMMENTS`),
   text:tx(`Песков: «Президент проинформирован о движении колонны в обратном направлении. Подробностей у меня нет». Подробностей нет ни у кого.`,
           `Пєсков: «Президента поінформовано про рух колони у зворотному напрямку. Подробиць у мене немає». Подробиць у Пєскова немає з двохтисячного року.`,
           `Peskov: "The president has been informed of the column's movement in the opposite direction. I have no details." Nobody has details.`),
   ch:[
    {t:tx(`Ответить в Telegram`, `Відповісти в Telegram`, `Clap back on Telegram`), h:tx(`Хайп вверх. Кремль злее`, `Хайп угору. Кремль лютіший`, `Hype up. The Kremlin gets angrier`), fx:{hype:12, rage:8},
     res:tx(`«Подробности есть у меня», пишете вы. Пост набирает больше просмотров, чем брифинг.`, `«Подробиці є в мене», пишете ви. Пост набирає більше переглядів, ніж брифінг, який дивилися тільки ті, кому за це платять.`, `"I have details," you post. It outdraws the briefing.`)},
    {t:tx(`Попросить Батьку передать привет`, `Попросити Батьку передати привіт`, `Have Lukashenko pass a message`), flag:'rtLukaMsg',
     h:tx(`Батька станет ближе. Хайп упадёт`, `Батька стане ближчим. Хайп упаде`, `Lukashenko warms up. Hype drops`), fx:{luka:12, hype:-5},
     res:tx(`Батька передаёт. Добавляет от себя минут двадцать.`, `Батька передає. Додає від себе хвилин двадцять про картоплю.`, `Lukashenko passes it on. Adds twenty minutes of his own.`)},
   ]},
  {id:'rt_home', w:2, cond:S => BACK(S) && S.fighters >= 4000 && S.pos >= 3 && S.pos <= 6, pic:'army', scene:'road',
   title:tx(`ПОДБРОСЬТЕ ДО ДОМА`, `ПІДКИНЬТЕ ДОДОМУ`, `DROP US OFF`),
   text:tx(`Половина второй роты из этих мест. Просят высадить у развязки: «Мы тут рядом, нас мама ждёт».`,
           `Половина другої роти з цих місць. Просять висадити біля розв'язки: «Ми тут поруч, нас мама чекає». Мама, мабуть, чекала ще з Бахмута.`,
           `Half of 2nd company is from around here. They ask to be dropped at the junction: "We live close, mom's waiting."`),
   ch:[
    {t:tx(`Отпустить`, `Відпустити`, `Let them go`), h:tx(`Минус 400 бойцов. Остальные оценят`, `Мінус 400 бійців. Решта оцінить`, `Lose 400 men. The rest appreciate it`), fx:{fighters:-400, morale:8, love:4},
     res:tx(`Рота выходит у развязки. Через час присылают фото: пирожки, мама, никакой политики.`, `Рота виходить біля розв'язки. За годину надсилають фото: пиріжки, мама, жодної політики. «Жодної політики», взагалі національна російська ідея.`, `The company hops off at the junction. An hour later they send a photo: pies, mom, zero politics.`)},
    {t:tx(`«До Ростова, все вместе»`, `«До Ростова, усі разом»`, `"Rostov first, all of us"`), h:tx(`Люди останутся, решимость упадёт`, `Люди лишаться, рішучість упаде`, `The men stay, morale drops`), fx:{morale:-10},
     res:tx(`Рота едет дальше и молчит. Мама звонит каждые десять минут.`, `Рота їде далі й мовчить. Мама дзвонить кожні десять хвилин і вже питає Губу, чи він тут головний.`, `The company rides on in silence. Mom calls every ten minutes.`)},
   ]},
  {id:'rt_told', w:2, cond:S => BACK(S) && S.luka >= 20, pic:'luka', scene:'hq',
   title:tx(`«Я ЖЕ ГОВОРИЛ»`, `«Я Ж КАЗАВ»`, `"TOLD YOU SO"`),
   text:tx(`Звонит Батька. Сорок минут рассказывает, как вас раздавили бы «как клопа» и как он лично всех спас. Пока ещё никто не спасён.`,
           `Дзвонить Батька. Сорок хвилин розповідає, як вас розчавили б «як клопа» і як він особисто всіх урятував. Поки що ніхто не врятований, але Батька вже вписав це в біографію.`,
           `Lukashenko calls. Forty minutes on how you'd have been "squashed like a bug" and how he personally saved everyone. Nobody has been saved yet.`),
   ch:[
    {t:tx(`Слушать и соглашаться`, `Слухати й погоджуватися`, `Listen and agree`), flag:'rtLukaFriend',
     h:tx(`Батька станет ближе, Кремль остынет. Потеряем час`, `Батька стане ближчим, Кремль охолоне. Втратимо годину`, `Lukashenko warms up, the Kremlin cools. Costs an hour`), fx:{luka:20, rage:-8},
     run:() => { if(hourTick()) return ''; return R(`К концу звонка вы знаете всё про картошку, хоккей и клопов. Батька доволен.`, `До кінця дзвінка ви знаєте все про картоплю, хокей і клопів. Батька задоволений. Ви поінформовані, як Пєсков.`, `By the end you know all about potatoes, hockey and bugs. Lukashenko is pleased.`); }},
    {t:tx(`Положить трубку`, `Покласти слухавку`, `Hang up`), h:tx(`Время сбережём. Батька обидится`, `Час збережемо. Батька образиться`, `Saves time. Lukashenko sulks`), fx:{luka:-15, morale:3},
     res:tx(`Через минуту Батька перезванивает. Он не закончил про клопов.`, `За хвилину Батька передзвонює. Він не закінчив про клопів.`, `A minute later he calls back. He wasn't done about the bugs.`)},
   ]},
  {id:'rt_yevkurov', w:3, cond:S => BACK(S) && S.pos <= 4 && !S.rear[1], pic:'yevkurov', scene:'hq',
   title:tx(`ЕВКУРОВ НА СВЯЗИ`, `ЄВКУРОВ НА ЗВ'ЯЗКУ`, `YEVKUROV ON THE LINE`),
   text:tx(`Евкуров звонит из штаба округа: «Чайник поставил. Шойгу так и не нашли. Вы скоро?»`,
           `Євкуров дзвонить зі штабу округу: «Чайник поставив. Шойгу так і не знайшли. Ви скоро?» У Міноборони взагалі нічого не знаходять, навіть снаряди.`,
           `Yevkurov calls from district HQ: "Kettle's on. Still no sign of Shoigu. You close?"`),
   ch:[
    {t:tx(`«Держите штаб за нами»`, `«Тримайте штаб за нами»`, `"Hold the HQ for us"`), h:tx(`В Ростове будет гарнизон. Кремль злее, народ насторожится`, `У Ростові буде гарнізон. Кремль лютіший, народ насторожиться`, `A garrison waits in Rostov. The Kremlin's angrier, people get wary`),
     fx:{rage:8, love:-4}, run:() => { S.rear[1] = 1; return R(`Евкуров вздыхает и обещает «не создавать ситуацию». В Ростове вас ждёт заслон.`, `Євкуров зітхає й обіцяє «не створювати ситуацію». У Ростові на вас чекає заслін. І чай.`, `Yevkurov sighs and promises "no situations". A rear guard will be waiting in Rostov.`); }},
    {t:tx(`«Ставьте второй чайник»`, `«Ставте другий чайник»`, `"Put on another kettle"`), h:tx(`Решимость вверх. Ростов никто не прикроет`, `Рішучість угору. Ростов ніхто не прикриє`, `Morale up. Nobody covers Rostov`), fx:{morale:6, love:3},
     res:tx(`Евкуров ставит второй чайник. Алексеев достаёт печенье. Шойгу не появляется.`, `Євкуров ставить другий чайник. Алексєєв дістає печиво. Шойгу не з'являється, він з'являється тільки на парадах.`, `Yevkurov puts on a second kettle. Alekseyev finds the cookies. Shoigu does not appear.`)},
   ]},
  {id:'rt_smoke', w:2, cond:S => BACK(S) && S.pos >= 4 && S.pos <= 6, pic:'army', scene:'road',
   title:tx(`ДЫМ НАД ВОРОНЕЖЕМ`, `ДИМ НАД ВОРОНЕЖЕМ`, `SMOKE OVER VORONEZH`),
   text:tx(`Нефтебаза под Воронежем всё ещё горит. Губа: «Официально это пожар. Неофициально, тоже пиздец какой пожар».`,
           `Нафтобаза під Воронежем досі горить. Губа: «Офіційно це пожежа. Неофіційно, теж пожежа. Хоч щось у Росії чесно».`,
           `The Voronezh oil depot is still burning. Guba: "Officially it's a fire. Unofficially, also a fucking fire."`),
   ch:[
    {t:tx(`Пройти под дымом`, `Пройти під димом`, `Drive under the smoke`), h:tx(`Вертолёты нас не увидят. Решимость упадёт`, `Гелікоптери нас не побачать. Рішучість упаде`, `Helicopters can't see us. Morale drops`), fx:{morale:-6, rage:-10},
     res:tx(`Колонна идёт в чёрном дыму. С воздуха видно только дым, а его и так все уже сняли.`, `Колона йде в чорному диму. З повітря видно тільки дим, а його й так усі вже зняли на телефон.`, `The column drives through black smoke. From the air there's only smoke, and everyone's filmed that already.`)},
    {t:tx(`Объехать стороной`, `Об'їхати стороною`, `Go around`), h:tx(`Чисто, но минус 10 топлива`, `Чисто, але мінус 10 пального`, `Clean air, minus 10 fuel`), fx:{fuel:-10, morale:2},
     res:tx(`Объезд через три деревни. В каждой спрашивают, вы тушить или поджигать.`, `Об'їзд через три села. У кожному питають, ви гасити чи підпалювати. Під Воронежем різниця невелика.`, `A detour through three villages. Each asks whether you're here to put it out or start another.`)},
   ]},

  // ---------- REAR GUARDS ----------
  {id:'rg_shawarma', w:3, cond:REAR, pic:'army', scene:'avenue2',
   title:tx(`ЗАСЛОН ПРИЖИЛСЯ`, `ЗАСЛІН ПРИЖИВСЯ`, `THE REAR GUARD HAS SETTLED IN`),
   text:tx(`Заслон докладывает: местные кормят их шаурмой три раза в день, а одному уже предложили работу в автосервисе.`,
           `Заслін доповідає: місцеві годують їх шаурмою тричі на день, а одному вже запропонували роботу в автосервісі. Найкраща пропозиція, яку росіянин отримав за рік.`,
           `A rear guard reports in: locals feed them shawarma three times a day, and one guy already has a job offer at a car shop.`),
   ch:[
    {t:tx(`Пусть стоят`, `Хай стоять`, `They stay`), h:tx(`Заслон надёжен, народ доволен`, `Заслін надійний, народ задоволений`, `The guard holds, the locals are happy`), fx:{love:5, morale:-2},
     res:tx(`Заслон стоит. Шаурма приходит по расписанию, чего не скажешь о снарядах.`, `Заслін стоїть. Шаурма приходить за розкладом, чого не скажеш про снаряди.`, `The guard holds. The shawarma arrives on schedule, unlike the ammo.`)},
    {t:tx(`Вернуть их в колонну`, `Повернути їх у колону`, `Recall them to the column`), h:tx(`Плюс 200 бойцов, минус один заслон`, `Плюс 200 бійців, мінус один заслін`, `+200 men, one rear guard fewer`),
     run:() => { dropRear(); S.fighters += 200; return R(`Заслон догоняет колонну с пакетами еды. Автосервис остался без мастера.`, `Заслін наздоганяє колону з пакетами їжі. Автосервіс лишився без майстра, місто, без єдиного тверезого водія.`, `The guard catches up carrying takeout. The car shop just lost its new mechanic.`); }},
   ]},
  {id:'rg_police', w:2, cond:REAR, pic:'army', scene:'police',
   title:tx(`ДОГОВОР С ДПС`, `ДОГОВІР ІЗ ДАІ`, `A DEAL WITH TRAFFIC COPS`),
   text:tx(`Местные гаишники предлагают заслону договор: вы не трогаете их пост, они не замечают вас. Как обычно, только письменно.`,
           `Місцеві даїшники пропонують заслону договір: ви не чіпаєте їхній пост, вони вас не помічають. Як завжди в Росії, тільки цього разу письмово.`,
           `Local traffic cops offer the rear guard a deal: you don't touch their post, they don't notice you. Same as always, just in writing.`),
   ch:[
    {t:tx(`Подписать`, `Підписати`, `Sign it`), flag:'rgPact', h:tx(`Заслон в безопасности. Кремль узнает`, `Заслін у безпеці. Кремль дізнається`, `The guard is safe. The Kremlin will hear of it`), fx:{rage:4, morale:3},
     res:tx(`Договор подписан на капоте. Гаишники фотографируют его: раз для отчёта, раз для себя.`, `Договір підписано на капоті. Даїшники фотографують його: раз для звіту, раз для онуків.`, `Signed on the hood. The cops photograph it: once for the report, once for themselves.`)},
    {t:tx(`Забрать у них пост`, `Забрати в них пост`, `Take their post`), h:tx(`Народ одобрит. Может дойти до стрельбы`, `Народ схвалить. Може дійти до стрілянини`, `The locals approve. Might come to shooting`),
     run:() => { if(RNG() < 0.6){ apply({love:6, hype:5}); return R(`Гаишники сдают пост и уходят пешком. Радар оставили: он всё равно не работал.`, `Даїшники здають пост і йдуть пішки. Радар лишили: він однаково не працював, як і все на цьому посту.`, `The cops hand over the post and walk off. They leave the radar gun. It never worked anyway.`); }
       S.fighters = Math.max(0, S.fighters - 60); apply({rage:6}); return R(`Один гаишник оказался принципиальным. −60 бойцов и сгоревший «Патриот».`, `Один даїшник виявився принциповим. −60 бійців і згорілий «Патріот». Рідкісний вид.`, `One cop turned out to have principles. −60 men and a burned-out SUV.`); }},
   ]},
  {id:'rg_tiktok', w:2, cond:REAR, pic:'kadyrov', scene:'road',
   title:tx(`ЗАСЛОН СНЯЛ ЛУЧШЕ`, `ЗАСЛІН ЗНЯВ КРАЩЕ`, `THE REAR GUARD OUT-FILMED THEM`),
   text:tx(`Боец из заслона выложил видео: блокпост, флаг, рассвет. У «Ахмата» на похожем видео зелёный фон, и это заметили все.`,
           `Боєць із заслону виклав відео: блокпост, прапор, світанок. В «Ахмата» на схожому відео зелений фон, і це помітили всі, крім Кадирова.`,
           `A guy from the rear guard posts a video: checkpoint, flag, sunrise. Akhmat's similar video has a green screen, and everyone noticed.`),
   ch:[
    {t:tx(`Репостнуть`, `Репостнути`, `Repost it`), flag:'rgTik', h:tx(`Хайп вверх. Кадыров обидится, Кремль злее`, `Хайп угору. Кадиров образиться, Кремль лютіший`, `Hype up. Kadyrov sulks, the Kremlin gets angrier`), fx:{hype:14, rage:8},
     res:tx(`Видео набирает три миллиона. Кадыров отвечает новым видео, уже с настоящим рассветом, снятым в Грозном.`, `Відео набирає три мільйони. Кадиров відповідає новим відео, вже зі справжнім світанком, знятим у Грозному. Логістика в «Ахмата» працює: світанок доставили.`, `Three million views. Kadyrov replies with a new video featuring a real sunrise, shot in Grozny.`)},
    {t:tx(`Удалить, пока не поздно`, `Видалити, поки не пізно`, `Delete it while you can`), h:tx(`Кремль не заметит. Бойцы обидятся`, `Кремль не помітить. Бійці образяться`, `The Kremlin won't notice. The men will sulk`), fx:{morale:-5, rage:-4},
     res:tx(`Видео удалено. Три канала уже публикуют его копию с подписью «удалённое видео».`, `Відео видалено. Три канали вже публікують його копію з підписом «видалене відео».`, `Deleted. Three channels have already reposted it as "the deleted video".`)},
   ]},
  {id:'rg_smokes', w:2, cond:S => REAR(S) && S.hour >= 8, pic:'army', scene:'road',
   title:tx(`ЗАСЛОН ТАЕТ`, `ЗАСЛІН ТАНЕ`, `THE GUARD IS THINNING`),
   text:tx(`В одном заслоне осталась половина: остальные «пошли за сигаретами» в соседний райцентр. Губа: «Где в райцентре столько сигарет, блядь?»`,
           `В одному заслоні лишилася половина: решта «пішли по цигарки» в сусідній райцентр. Губа: «Де в райцентрі стільки цигарок?»`,
           `One rear guard is down to half: the rest "went for cigarettes" in the next town. Guba: "How many fucking cigarettes can one town have?"`),
   ch:[
    {t:tx(`Послать подкрепление`, `Послати підкріплення`, `Send reinforcements`), h:tx(`Минус 150 бойцов из колонны, заслон устоит`, `Мінус 150 бійців із колони, заслін встоїть`, `150 men leave the column, the guard holds`), fx:{fighters:-150},
     res:tx(`Подкрепление приходит со своими сигаретами. Больше никто никуда не ходит.`, `Підкріплення приходить зі своїми цигарками. Більше ніхто нікуди не ходить.`, `The reinforcements bring their own cigarettes. Nobody goes anywhere anymore.`)},
    {t:tx(`Снять заслон`, `Зняти заслін`, `Pull the guard`), h:tx(`Остатки вернутся. Дорога назад станет опаснее`, `Рештки повернуться. Дорога назад стане небезпечнішою`, `The rest come back. The road home gets riskier`),
     run:() => { dropRear(); S.fighters += 80; return R(`Остатки заслона догоняют колонну. С сигаретами.`, `Рештки заслону наздоганяють колону. З цигарками.`, `What's left of the guard catches up. With cigarettes.`); }},
    {t:tx(`Оставить как есть`, `Залишити як є`, `Leave it`), h:tx(`Ничего не тратим. Половина заслона, тоже заслон. Наверное`, `Нічого не витрачаємо. Пів заслону, теж заслін. Мабуть`, `Costs nothing. Half a guard is still a guard. Probably`),
     run:() => { if(RNG() < 0.4){ dropRear(); return R(`К утру за сигаретами ушли все.`, `До ранку по цигарки пішли всі.`, `By morning they'd all gone for cigarettes.`); }
       return R(`Половина заслона держится. Вторая половина пишет, что сигарет нет и в соседнем районе.`, `Пів заслону тримається. Друга половина пише, що цигарок немає й у сусідньому районі.`, `Half the guard holds. The other half reports no cigarettes in the next district either.`); }},
   ]},
  {id:'rg_relief', w:4, cond:S => S.dir === -1 && !S.ch2 && S.pos >= 2 && !!S.rear[S.pos], pic:'army', scene:'avenue2',
   title:tx(`СВОИ НА ПОСТУ`, `СВОЇ НА ПОСТУ`, `FRIENDLIES AT THE POST`),
   text:tx(`Заслон встречает колонну у въезда: живы, сыты, обросли знакомствами. Командир спрашивает, ехать с вами или держать дорогу дальше.`,
           `Заслін зустрічає колону на в'їзді: живі, ситі, обросли знайомствами. Командир питає, їхати з вами чи тримати дорогу далі. Або й назавжди, місцеві вже пропонували.`,
           `The rear guard meets the column at the town entrance: alive, fed and well-connected. Their commander asks: ride with you, or keep holding the road?`),
   ch:[
    {t:tx(`С нами`, `З нами`, `With us`), h:tx(`Плюс 250 бойцов. Позади никого`, `Плюс 250 бійців. Позаду нікого`, `+250 men. Nobody left behind you`),
     run:() => { delete S.rear[S.pos]; S.fighters += 250; return R(`Заслон грузится в колонну. Местные машут вслед, кто-то плачет, кто-то считает долги.`, `Заслін вантажиться в колону. Місцеві махають услід: хтось плаче, хтось рахує борги.`, `The guard climbs aboard. Locals wave goodbye: some crying, some tallying unpaid tabs.`); }},
    {t:tx(`Держать дорогу дальше`, `Тримати дорогу далі`, `Keep holding the road`), h:tx(`Тыл прикрыт, бойцы оценят. Людей не прибавится`, `Тил прикрито, бійці оцінять. Людей не побільшає`, `Rear covered, the men respect it. No extra hands`), fx:{morale:4, love:3},
     res:tx(`Заслон остаётся. Командир просит передать в Ростов, что шаурма здесь лучше.`, `Заслін лишається. Командир просить переказати в Ростов, що шаурма тут краща.`, `The guard stays. Their commander asks you to tell Rostov the shawarma here is better.`)},
   ]},
  {id:'rg_loudspeaker', w:2, cond:S => REAR(S) && S.rage >= 40, pic:'army', scene:'police',
   title:tx(`ПРЕДЛОЖЕНИЕ ЗАСЛОНУ`, `ПРОПОЗИЦІЯ ЗАСЛОНУ`, `AN OFFER FOR THE GUARD`),
   text:tx(`Росгвардия по громкоговорителю предлагает заслону амнистию, горячий обед и «не создавать ситуацию». Обед, говорят, из той же шаурмичной.`,
           `Росгвардія через гучномовець пропонує заслону амністію, гарячий обід і «не створювати ситуацію». Обід, кажуть, із тієї ж шаурмичної, тільки дорожчий, бо державний.`,
           `Rosgvardia offers the rear guard, by loudspeaker: amnesty, a hot lunch and "let's not create a situation". Lunch is from the same shawarma place.`),
   ch:[
    {t:tx(`Ответить из пулемёта в небо`, `Відповісти з кулемета в небо`, `Answer with a burst into the sky`), h:tx(`Заслон устоит. Кремль взбесится`, `Заслін встоїть. Кремль сказиться`, `The guard holds. The Kremlin goes ballistic`), fx:{rage:12, morale:5},
     res:tx(`Громкоговоритель замолкает. Через минуту включается снова, уже с музыкой.`, `Гучномовець замовкає. За хвилину вмикається знову, вже з музикою: Шаман, звісно.`, `The loudspeaker goes quiet. A minute later it's back, now playing music.`)},
    {t:tx(`Пусть пообедают вместе`, `Хай пообідають разом`, `Let them eat together`), h:tx(`Без крови, Кремль остынет. Заслон может не вернуться`, `Без крові, Кремль охолоне. Заслін може не повернутися`, `No blood, the Kremlin cools. The guard might not come back`), fx:{rage:-8, love:4},
     run:() => { if(RNG() < 0.5){ dropRear(); return R(`После обеда половина заслона уезжает с росгвардейцами. Обед и правда был хороший.`, `Після обіду половина заслону їде з росгвардійцями. Обід справді був добрий, а амністія, безкоштовна.`, `After lunch half the guard leaves with Rosgvardia. It really was a good lunch.`); }
       return R(`Обедают вместе и расходятся по позициям. Каждый остался при своём, включая соус.`, `Обідають разом і розходяться по позиціях. Кожен лишився при своєму, включно із соусом.`, `They eat together and return to their positions. Everyone keeps their own side, and sauce.`); }},
   ]},

  // ---------- DEFENSE (picked by stand.js during S.ch2) ----------
  {id:'v6_ch2_r_selfie', w:2, cond:CH2, pic:'army', scene:'tankflowers',
   title:tx(`ФОТОЗОНА`, `ФОТОЗОНА`, `PHOTO OP`),
   text:tx(`У баррикады очередь из горожан: все хотят селфи с танком. Губа: «У нас оборона или, нахуй, фотозона?»`,
           `Біля барикади черга містян: усі хочуть селфі з танком. Губа: «У нас оборона чи фотозона?» У росії це одне й те саме.`,
           `There's a line of townspeople at the barricade, all after a tank selfie. Guba: "Is this a defense or a fucking photo booth?"`),
   ch:[
    {t:tx(`Пустить`, `Пустити`, `Let them in`), h:tx(`Народ и сеть за нас. Оборона слабее`, `Народ і мережа за нас. Оборона слабша`, `The town and the internet love it. Defenses weaken`), fx:{love:8, hype:8},
     run:() => { D(-6); return R(`Селфи с танком, селфи с бойцом, селфи с бойцом на танке. Мешки с песком сдвинули для ракурса.`, `Селфі з танком, селфі з бійцем, селфі з бійцем на танку. Мішки з піском посунули для ракурсу й назад не повернули.`, `Tank selfies, fighter selfies, fighter-on-tank selfies. The sandbags got moved for a better angle.`); }},
    {t:tx(`Пусть таскают мешки`, `Хай тягають мішки`, `Put them on sandbag duty`), h:tx(`Оборона крепче. Народ обидится`, `Оборона міцніша. Народ образиться`, `Stronger defenses. The town is offended`), fx:{love:-5},
     run:() => { D(8); return R(`Горожане таскают мешки, бойцы их фотографируют. Справедливость восстановлена.`, `Містяни тягають мішки, бійці їх фотографують. Справедливість відновлено по-російськи.`, `The townspeople haul sandbags, the fighters take the photos. Justice served.`); }},
   ]},
  {id:'v6_ch2_r_police', w:2, cond:S => !!S.ch2 && S.ch2.turn >= 1, pic:'army', scene:'police',
   title:tx(`ПОЛИЦИЯ ВЕРНУЛАСЬ`, `ПОЛІЦІЯ ПОВЕРНУЛАСЯ`, `THE POLICE ARE BACK`),
   text:tx(`Местная полиция, утром ушедшая «на обед», возвращается в отдел и вежливо спрашивает, можно ли им работать.`,
           `Місцева поліція, що зранку пішла «на обід», повертається до відділку й чемно питає, чи можна їм працювати. Обід тривав дев'ять годин, звичайний російський обід.`,
           `The local police, who left "for lunch" this morning, return to the station and politely ask if they can get back to work.`),
   ch:[
    {t:tx(`Пусть работают`, `Хай працюють`, `Let them work`), flag:'chPolice', h:tx(`Порядок в городе, народ доволен. Кремль узнает всё`, `Порядок у місті, народ задоволений. Кремль дізнається все`, `Order in town, people happy. The Kremlin learns everything`), fx:{love:6, rage:6},
     res:tx(`Полиция ловит мародёров и пишет рапорты. Копии рапортов уходят в Москву быстрее мародёров.`, `Поліція ловить мародерів і пише рапорти. Копії рапортів їдуть до Москви швидше за мародерів.`, `The police catch looters and file reports. The copies reach Moscow faster than the looters run.`)},
    {t:tx(`Забрать оружейку`, `Забрати збройову кімнату`, `Seize their armory`), h:tx(`Оборона крепче. Город насторожится`, `Оборона міцніша. Місто насторожиться`, `Stronger defenses. The town grows wary`), fx:{love:-6},
     run:() => { D(10); return R(`В оружейке двенадцать автоматов и коробка бланков протоколов. Бланки идут на растопку.`, `У збройовій дванадцять автоматів і коробка бланків протоколів. Бланки йдуть на розпал, нарешті хоч якась користь.`, `The armory holds twelve rifles and a box of blank citations. The citations make good kindling.`); }},
   ]},
  {id:'v6_ch2_r_stream', w:2, cond:CH2, pic:'kadyrov', scene:'road',
   title:tx(`ПРЯМОЙ ЭФИР «АХМАТА»`, `ПРЯМИЙ ЕФІР «АХМАТА»`, `AKHMAT GOES LIVE`),
   text:tx(`«Ахмат» ведёт прямой эфир «с передовой». По геометке передовая в сорока километрах отсюда, у заправки.`,
           `«Ахмат» веде прямий ефір «з передової». За геоміткою передова за сорок кілометрів звідси, біля заправки. ТікТок-війська ніколи не відступають: вони не наступають.`,
           `Akhmat is streaming live "from the front line". Per the geotag, the front line is forty kilometers away, at a gas station.`),
   ch:[
    {t:tx(`Выложить их геометку`, `Викласти їхню геомітку`, `Post their geotag`), h:tx(`Хайп вверх, Кремль злее`, `Хайп угору, Кремль лютіший`, `Hype up, the Kremlin gets angrier`), fx:{hype:12, rage:8},
     res:tx(`Скриншот геометки расходится по каналам. Эфир прерывается «по техническим причинам».`, `Скриншот геомітки розходиться каналами. Ефір переривається «з технічних причин», світло погане.`, `The geotag screenshot spreads everywhere. The stream drops "for technical reasons".`)},
    {t:tx(`Не мешать`, `Не заважати`, `Let them stream`), flag:'akhmatSlow', h:tx(`Пусть снимают подольше: их атака задержится. Хайп упадёт`, `Хай знімають довше: їхня атака затримається. Хайп упаде`, `Let them film longer: their assault gets delayed. Hype drops`), fx:{hype:-4},
     res:tx(`Эфир идёт третий час. Судя по комментариям, задача выполняется.`, `Ефір іде третю годину. Судячи з коментарів, завдання виконується.`, `Hour three of the stream. Judging by the comments, the mission is going great.`)},
   ]},
  {id:'v6_ch2_r_mayor', w:2, cond:CH2, pic:'prig@think', scene:'hq',
   title:tx(`МЭР И КЛУМБА`, `МЕР І КЛУМБА`, `THE MAYOR AND THE FLOWERBED`),
   text:tx(`Мэр просит отогнать танк с клумбы у администрации: «Завтра комиссия, а у нас петуньи».`,
           `Мер просить відігнати танк із клумби біля адміністрації: «Завтра комісія, а в нас петунії». Пріоритети російської влади: петунії, комісія, а потім, може, місто.`,
           `The mayor asks you to move the tank off the City Hall flowerbed: "There's an inspection tomorrow, and the petunias..."`),
   ch:[
    {t:tx(`Отогнать`, `Відігнати`, `Move it`), h:tx(`Город оценит. Перекрёсток останется без прикрытия`, `Місто оцінить. Перехрестя лишиться без прикриття`, `The town appreciates it. The crossroads goes uncovered`), fx:{love:6},
     run:() => { D(-5); return R(`Танк переезжает на газон. Мэр не возражает: газон в отчёт не входит.`, `Танк переїжджає на газон. Мер не заперечує: газону немає у звіті.`, `The tank moves onto the lawn. The mayor doesn't mind: the lawn isn't in the report.`); }},
    {t:tx(`«Танк остаётся»`, `«Танк лишається»`, `"The tank stays"`), h:tx(`Оборона на месте. Мэр нажалуется в Москву`, `Оборона на місці. Мер поскаржиться в Москву`, `The line holds. The mayor complains to Moscow`), fx:{rage:5, morale:3},
     res:tx(`Мэр фотографирует танк на петуньях и отправляет в Москву. Это первая его жалоба, которую там прочитают.`, `Мер фотографує танк на петуніях і надсилає в Москву. Це перша його скарга, яку там прочитають.`, `The mayor photographs the tank on the petunias and sends it to Moscow. It's the first complaint of his they'll ever read.`)},
   ]},
  {id:'v6_ch2_r_trench', w:2, cond:CH2, pic:'army', scene:'road',
   title:tx(`ПЛАН ПО КАНАВАМ`, `ПЛАН ІЗ КАНАВ`, `THE TRENCH QUOTA`),
   text:tx(`Городской экскаватор роет вам окопы бесплатно: у водоканала план по раскопкам до конца квартала.`,
           `Міський екскаватор безкоштовно копає вам окопи: у водоканалу план із розкопок до кінця кварталу. Єдина російська установа, що цього року виконає план.`,
           `A city utility excavator digs your trenches for free: the water company has a digging quota to hit by quarter-end.`),
   ch:[
    {t:tx(`Копать у въездов`, `Копати біля в'їздів`, `Dig at the entrances`), h:tx(`Оборона заметно крепче. Город останется без воды`, `Оборона помітно міцніша. Місто лишиться без води`, `Much stronger defenses. The town loses its water`), fx:{love:-6},
     run:() => { D(15); return R(`К вечеру въезды перекопаны. Заодно перебили водопровод: план перевыполнен.`, `До вечора в'їзди перекопано. Заразом перебили водогін: план перевиконано.`, `By evening the entrances are trenched. They also cut the water main: quota exceeded.`); }},
    {t:tx(`Копать у штаба`, `Копати біля штабу`, `Dig around the HQ`), h:tx(`Оборона чуть крепче, бойцы спокойнее`, `Оборона трохи міцніша, бійці спокійніші`, `Slightly stronger defenses, calmer men`), fx:{morale:6},
     run:() => { D(6); return R(`Вокруг штаба аккуратный ров. Экскаваторщик просит расписаться в акте выполненных работ.`, `Навколо штабу акуратний рів. Екскаваторник просить розписатися в акті виконаних робіт.`, `A neat moat surrounds the HQ. The operator asks you to sign off on the work order.`); }},
   ]},
  {id:'v6_ch2_r_heli', w:2, cond:S => !!S.ch2 && S.rage >= 60, pic:'heli', scene:'avenue',
   title:tx(`ВЕРТОЛЁТ НАД ГОРОДОМ`, `ГЕЛІКОПТЕР НАД МІСТОМ`, `A HELICOPTER OVER TOWN`),
   text:tx(`Над крышами кружит Ка-52. Не стреляет: внизу горожане с телефонами, и все снимают его, а не вас.`,
           `Над дахами кружляє Ка-52. Не стріляє: внизу містяни з телефонами, і всі знімають його, а не вас. Пілот, схоже, вперше в житті позує.`,
           `A Ka-52 circles over the rooftops. It holds fire: the street below is full of people filming it instead of you.`),
   ch:[
    {t:tx(`Сбить`, `Збити`, `Shoot it down`), need:S => S.aa > 0, h:tx(`Ракета ПВО на вертолёт. Народ ликует, Кремль взбесится`, `Ракета ППО на гелікоптер. Народ радіє, Кремль сказиться`, `An AA missile. The crowd cheers, the Kremlin explodes`),
     fx:{aa:-1, hype:10, rage:12}, run:() => { S.flags.helis = (S.flags.helis || 0) + 1; return R(`Вертолёт уходит за город, дымя. Горожане спорят, кто снял лучше.`, `Гелікоптер іде за місто, димлячи. Містяни сперечаються, хто зняв краще.`, `The helicopter limps off past the city limits, smoking. The townspeople argue over who got the best shot.`); }},
    {t:tx(`Помахать`, `Помахати`, `Wave`), h:tx(`Ничего не тратим. Пилот может навести артиллерию`, `Нічого не витрачаємо. Пілот може навести артилерію`, `Costs nothing. The pilot might call in artillery`), fx:{hype:4},
     run:() => { if(RNG() < 0.4){ D(-8); return R(`Пилот делает ещё круг, а через десять минут по баррикаде прилетает. Помахали.`, `Пілот робить ще коло, а за десять хвилин по барикаді прилітає. Помахали.`, `The pilot makes another lap. Ten minutes later shells hit the barricade. So much for waving.`); }
       return R(`Пилот покачивает бортом и уходит на дозаправку. Наверное, это значит «привет».`, `Пілот похитує бортом і йде на дозаправку. Мабуть, це означає «привіт».`, `The pilot waggles the rotor and heads off to refuel. Probably means "hi".`); }},
    {t:tx(`Загнать людей в подвалы`, `Загнати людей у підвали`, `Get people into basements`), h:tx(`Горожане целы и благодарны. Бойцы нервничают`, `Містяни цілі й вдячні. Бійці нервують`, `The townspeople are safe and grateful. The men get jumpy`), fx:{love:6, morale:-4},
     res:tx(`Улицы пустеют. Вертолёт кружит над пустым городом и улетает: без зрителей неинтересно.`, `Вулиці порожніють. Гелікоптер кружляє над порожнім містом і відлітає: без глядачів нецікаво.`, `The streets empty. The helicopter circles a deserted town and leaves. No audience, no fun.`)},
   ]},
  {id:'v6_ch2_r_taxi', w:2, cond:CH2, pic:'prig@phone', scene:'avenue2',
   title:tx(`ТАКСИСТЫ`, `ТАКСИСТИ`, `THE CABBIES`),
   text:tx(`Местные таксисты предлагают возить патроны между позициями. По двойному тарифу: «повышенный спрос».`,
           `Місцеві таксисти пропонують возити набої між позиціями. За подвійним тарифом: «підвищений попит». Ринкова економіка в Росії прокидається тільки під час заколоту.`,
           `Local cabbies offer to run ammo between positions. Surge pricing: "high demand in your area".`),
   ch:[
    {t:tx(`Нанять`, `Найняти`, `Hire them`), h:tx(`Оборона крепче. Платим рекламой в своём канале`, `Оборона міцніша. Платимо рекламою у своєму каналі`, `Stronger defenses. Paid in ads on your channel`), fx:{hype:-8},
     run:() => { D(10); return R(`Таксисты возят патроны с рейтингом 4.9. Один снимает звезду за то, что в него стреляли.`, `Таксисти возять набої з рейтингом 4.9. Один знімає зірку за те, що в нього стріляли.`, `The cabbies run ammo at a 4.9 rating. One knocks off a star because someone shot at him.`); }},
    {t:tx(`Отказать`, `Відмовити`, `Turn them down`), h:tx(`Ничего не тратим. Бойцы набегаются`, `Нічого не витрачаємо. Бійці набігаються`, `Costs nothing. The men do the running`), fx:{morale:-5},
     res:tx(`Бойцы бегают с ящиками сами. Таксисты смотрят и на всякий случай включают счётчик.`, `Бійці бігають зі скринями самі. Таксисти дивляться й про всяк випадок вмикають лічильник.`, `The men haul the crates themselves. The cabbies watch with the meter running, just in case.`)},
   ]},
  {id:'v6_ch2_r_peskov', w:2, cond:S => !!S.ch2 && S.ch2.turn >= 1, pic:'peskov', scene:'hq',
   title:tx(`«В ГОРОДЕ СПОКОЙНО»`, `«У МІСТІ СПОКІЙНО»`, `"ALL QUIET IN TOWN"`),
   text:tx(`Песков: «Ситуация в городе под контролем, жители ведут обычную жизнь». Жители как раз несут бойцам пирожки.`,
           `Пєсков: «Ситуація в місті під контролем, жителі ведуть звичайне життя». Жителі саме несуть бійцям пиріжки це в них і є звичайне життя.`,
           `Peskov: "The situation in town is under control, residents are going about their normal lives." Residents are currently bringing your men pies.`),
   ch:[
    {t:tx(`Пригласить Пескова на пирожки`, `Запросити Пєскова на пиріжки`, `Invite Peskov for pies`), h:tx(`Хайп вверх. Кремль злее`, `Хайп угору. Кремль лютіший`, `Hype up. The Kremlin gets angrier`), fx:{hype:10, rage:6},
     res:tx(`«Приезжайте, Дмитрий Сергеевич, пирожков хватит». Песков отвечает, что информацией о пирожках не располагает.`, `«Приїжджайте, Дмитре Сергійовичу, пиріжків вистачить». Пєсков відповідає, що інформацією про пиріжки не володіє.`, `"Come on over, Dmitry Sergeyevich, there's plenty of pies." Peskov says he has no information about pies.`)},
    {t:tx(`Использовать паузу`, `Використати паузу`, `Use the lull`), h:tx(`Раз всё спокойно, укрепимся. Хайп упадёт`, `Раз усе спокійно, укріпимося. Хайп упаде`, `If it's all quiet, we dig in. Hype drops`), fx:{hype:-5},
     run:() => { D(8); return R(`Пока Кремль уверяет, что всё спокойно, вы спокойно ставите ещё два пулемёта.`, `Поки Кремль запевняє, що все спокійно, ви спокійно ставите ще два кулемети.`, `While the Kremlin insists everything's calm, you calmly set up two more machine guns.`); }},
   ]},
  {id:'v6_ch2_r_luka', w:2, cond:S => !!S.ch2 && S.luka >= 10 && S.rage < 100, pic:'luka', scene:'hq',
   title:tx(`КОРИДОР ИЗ МИНСКА`, `КОРИДОР ІЗ МІНСЬКА`, `A CORRIDOR FROM MINSK`),
   text:tx(`Батька звонит в разгар обороны: «Женя, бросай этот город. Коридор дам, место найду. Город этот тебе зачем? Картошку тут даже не сажают».`,
           `Батька дзвонить у розпал оборони: «Женю, кидай це місто. Коридор дам, місце знайду. Навіщо тобі це місто? Картоплю тут навіть не саджають».`,
           `Lukashenko calls mid-siege: "Zhenya, drop this town. I'll give you a corridor, find you a place. What do you need this town for? They don't even grow potatoes here."`),
   ch:[
    {t:tx(`Принять`, `Прийняти`, `Accept`), end:'belarus', h:tx(`Марш закончится. В Минске ждут`, `Марш скінчиться. У Мінську чекають`, `The march ends. Minsk awaits`)},
    {t:tx(`«Ещё час продержимся»`, `«Ще годину протримаємося»`, `"Give us one more hour"`), h:tx(`Бойцы приободрятся. Батька остынет`, `Бійці підбадьоряться. Батька охолоне`, `Morale up. Lukashenko cools off`), fx:{luka:-10, morale:8},
     res:tx(`«Час, Женя. Потом не звони». Через сорок минут звонит сам.`, `«Година, Женю. Потім не дзвони». За сорок хвилин дзвонить сам.`, `"One hour, Zhenya. Then don't call me." Forty minutes later he calls you.`)},
   ]},

  // ---------- HELICOPTERS ----------
  {id:'hl_camera', w:2, cond:SKY, pic:'heli', scene:'road',
   title:tx(`ВЕРТОЛЁТ С КАМЕРОЙ`, `ГЕЛІКОПТЕР ІЗ КАМЕРОЮ`, `CHOPPER WITH A CAMERA`),
   text:tx(`Над колонной висит Ми-8 и не стреляет. Губа в бинокль: «Снимает нас. Для отчёта, что видел».`,
           `Над колоною висить Мі-8 і не стріляє. Губа в бінокль: «Знімає нас. Для звіту, що бачив. Звіти в них завжди кращі за результати».`,
           `A Mi-8 hovers over the column, not firing. Guba, through binoculars: "He's filming us. For the report, proof he saw us."`),
   ch:[
    {t:tx(`Помахать флагом`, `Помахати прапором`, `Wave a flag`), h:tx(`Хайп вверх. Видео дойдёт до Кремля`, `Хайп угору. Відео дійде до Кремля`, `Hype up. The clip reaches the Kremlin`), fx:{hype:8, rage:4},
     res:tx(`Видео с вертолёта утекает в каналы раньше, чем доходит до штаба.`, `Відео з гелікоптера витікає в канали раніше, ніж доходить до штабу. Як і все в російській армії.`, `The helicopter footage leaks to the channels before it reaches HQ.`)},
    {t:tx(`Накрыть технику сетками`, `Накрити техніку сітками`, `Throw nets over the vehicles`), h:tx(`Кремль остынет. Потеряем час`, `Кремль охолоне. Втратимо годину`, `The Kremlin cools off. Costs an hour`), fx:{rage:-8},
     run:() => { if(hourTick()) return ''; return R(`В отчёте пилота: «Колонна не обнаружена, обнаружены сетки».`, `У звіті пілота: «Колону не виявлено, виявлено сітки».`, `The pilot's report: "Column not found. Nets found."`); }},
    {t:tx(`Показать ему ПЗРК`, `Показати йому ПЗРК`, `Show him a MANPADS`), need:S => S.aa > 0, h:tx(`Он уйдёт, ракета останется. Кремль запомнит`, `Він піде, ракета лишиться. Кремль запам'ятає`, `He leaves, we keep the missile. The Kremlin remembers`), fx:{rage:6, morale:4},
     run:() => { quiet(1); return R(`Боец поднимает трубу. Вертолёт вспоминает про срочные дела на базе.`, `Боєць підіймає трубу. Гелікоптер згадує про термінові справи на базі.`, `A fighter raises the tube. The helicopter remembers urgent business back at base.`); }},
   ]},
  {id:'hl_pilot', w:2, cond:SKY, pic:'heli', scene:'road',
   title:tx(`ОТКРЫТАЯ ЧАСТОТА`, `ВІДКРИТА ЧАСТОТА`, `OPEN FREQUENCY`),
   text:tx(`Пилот на открытой частоте: «Мужики, вы вообще кто? Мне сказали, диверсанты, а у вас флаги и шаурма».`,
           `Пілот на відкритій частоті: «Мужики, ви взагалі хто? Мені сказали, диверсанти, а у вас прапори й шаурма». Типовий російський брифінг: навпаки й неточно.`,
           `A pilot on the open frequency: "Guys, who even are you? They told me saboteurs, but you've got flags and shawarma."`),
   ch:[
    {t:tx(`Поговорить по душам`, `Поговорити по душах`, `Have a heart-to-heart`), h:tx(`Шанс от поддержки народа: небо затихнет на 3 часа. Иначе запись уйдёт в сеть`, `Шанс від підтримки народу: небо затихне на 3 години. Інакше запис піде в мережу`, `Odds depend on support: 3 quiet hours. Otherwise the recording leaks`),
     run:() => { if(RNG() < 0.3 + S.love/200){ quiet(3); S.flags.pilotFriend = 1; apply({rage:-6});
         return R(`Пилот долго молчит, потом говорит: «У меня топливо кончается. Часа на три». Небо пустеет.`, `Пілот довго мовчить, потім каже: «У мене пальне закінчується. Години на три». Небо порожніє.`, `A long pause. Then: "I'm running low on fuel. For about three hours." The sky empties.`); }
       apply({rage:10, hype:5}); return R(`Через час запись разговора в каналах. Пилота отстраняют, его сменщик разговаривать не будет.`, `За годину запис розмови в каналах. Пілота відсторонюють, його змінник розмовляти не буде.`, `An hour later the recording is everywhere. The pilot is grounded; his replacement won't be chatting.`); }},
    {t:tx(`Сменить частоту`, `Змінити частоту`, `Switch channels`), h:tx(`Без риска. Бойцы слышали и нервничают`, `Без ризику. Бійці чули й нервують`, `No risk. The men heard it and get jumpy`), fx:{morale:-3},
     res:tx(`На другой частоте играет «Ласковый май». Губа: «Какой мудак это включил?»`, `На іншій частоті грає «Ласковий май». Губа: «Який бовдур це ввімкнув?»`, `The other channel is playing 90s Russian pop. Guba: "What asshole put that on?"`)},
   ]},
  {id:'hl_tankers', w:2, cond:S => SKY(S) && S.fuel >= 20, pic:'heli', scene:'road',
   title:tx(`ОХОТА НА БЕНЗОВОЗЫ`, `ПОЛЮВАННЯ НА БЕНЗОВОЗИ`, `HUNTING FUEL TRUCKS`),
   text:tx(`Губа: «Вертолёты идут вдоль трассы и считают бензовозы. У нас их двенадцать, и все, блядь, оранжевые».`,
           `Губа: «Гелікоптери йдуть уздовж траси й рахують бензовози. У нас їх дванадцять, і всі помаранчеві». Маскування по-російськи: яскраво, зате від душі.`,
           `Guba: "The helicopters are flying the highway counting fuel trucks. We have twelve and they're all fucking orange."`),
   ch:[
    {t:tx(`Растащить бензовозы по колонне`, `Розтягнути бензовози по колоні`, `Spread the trucks through the column`), h:tx(`Топливо уцелеет. Потеряем час`, `Пальне вціліє. Втратимо годину`, `Fuel survives. Costs an hour`), fx:{morale:-3},
     run:() => { if(hourTick()) return ''; return R(`Бензовозы теряются среди «Уралов». Вертолёт насчитывает ноль и улетает.`, `Бензовози губляться серед «Уралів». Гелікоптер нараховує нуль і відлітає.`, `The tankers vanish among the trucks. The helicopter counts zero and leaves.`); }},
    {t:tx(`Слить в баки и бросить`, `Злити в баки й кинути`, `Fill the tanks, ditch the trucks`), h:tx(`Часть солярки прольём, зато охотиться будет не на что`, `Частину солярки проллємо, зате полювати не буде на що`, `We spill some diesel, but there's nothing left to hunt`), fx:{fuel:-10, rage:-10},
     res:tx(`Двенадцать пустых бензовозов стоят на обочине. Вертолёты расстреливают их и докладывают об уничтожении колонны.`, `Дванадцять порожніх бензовозів стоять на узбіччі. Гелікоптери розстрілюють їх і доповідають про знищення колони. Звіт гарний.`, `Twelve empty tankers sit on the shoulder. The helicopters shred them and report the column destroyed.`)},
    {t:tx(`Ехать как ехали`, `Їхати, як їхали`, `Carry on`), h:tx(`Без задержек. Можем лишиться бензовозов`, `Без затримок. Можемо лишитися без бензовозів`, `No delay. We might lose the tankers`),
     run:() => { if(RNG() < 0.5){ S.fuel = Math.max(0, S.fuel - 20); S.flags.strikes = (S.flags.strikes || 0) + 1;
         return R(`Ракета находит оранжевое. Топливо −20, два бензовоза горят.`, `Ракета знаходить помаранчеве. Пальне −20, два бензовози горять.`, `A missile finds the orange. Fuel −20, two tankers burning.`); }
       return R(`Вертолёты сбиваются со счёта и уходят. Видимо, у них тоже план, и он выполнен.`, `Гелікоптери збиваються з рахунку й відлітають. Мабуть, у них теж план, і його виконано.`, `The helicopters lose count and leave. Quota met, apparently.`); }},
   ]},
  {id:'hl_relay', w:2, cond:S => SKY(S) && S.hour >= 8, pic:'heli', scene:'road',
   title:tx(`САМОЛЁТ-РЕТРАНСЛЯТОР`, `ЛІТАК-РЕТРАНСЛЯТОР`, `THE RELAY PLANE`),
   text:tx(`Высоко кружит Ил-22, летающий пункт связи. Губа: «Всё, что мы скажем по рации, сейчас слушают в Москве».`,
           `Високо кружляє Іл-22, літаючий пункт зв'язку. Губа: «Усе, що ми скажемо по рації, зараз слухають у Москві. Чат, це єдині, хто там сьогодні працює».`,
           `An Il-22 circles high above, a flying comms post. Guba: "Anything we say on the radio, Moscow hears right now."`),
   ch:[
    {t:tx(`Радиомолчание`, `Радіомовчання`, `Radio silence`), h:tx(`Кремль потеряет нас. Колонна потеряет порядок`, `Кремль загубить нас. Колона загубить порядок`, `The Kremlin loses track of us. The column loses order`), fx:{rage:-10, morale:-6},
     res:tx(`Колонна общается жестами и фарами. Москва слушает тишину и нервничает.`, `Колона спілкується жестами й фарами. Москва слухає тишу й нервує.`, `The column talks in hand signals and headlights. Moscow listens to silence and sweats.`)},
    {t:tx(`Наговорить в эфир нужное`, `Наговорити в ефір потрібне`, `Feed them a story`), h:tx(`Шанс от хайпа: Кремль поверит, что вы идёте другой дорогой`, `Шанс від хайпу: Кремль повірить, що ви йдете іншою дорогою`, `Odds depend on hype: the Kremlin thinks you took another road`),
     run:() => { if(RNG() < 0.3 + S.hype/200){ apply({rage:-15, hype:5}); return R(`По рации обсуждают «поворот на Калугу». Через час туда стягивают Росгвардию.`, `По рації обговорюють «поворот на Калугу». За годину туди стягують Росгвардію.`, `You chat on air about "the Kaluga turnoff". An hour later Rosgvardia is massing there.`); }
       apply({rage:8}); return R(`В Москве не поверили. Хуже того, узнали голос.`, `У Москві не повірили. Гірше того, впізнали голос.`, `Moscow didn't buy it. Worse, they recognized the voice.`); }},
   ]},
  {id:'hl_field', w:2, cond:SKY, pic:'heli', scene:'road',
   title:tx(`ВЕРТОЛЁТ В ПОЛЕ`, `ГЕЛІКОПТЕР У ПОЛІ`, `A HELICOPTER IN A FIELD`),
   text:tx(`Ми-8 садится в поле у трассы: кончилось топливо. Экипаж выходит, видит колонну и делает вид, что так и планировал.`,
           `Мі-8 сідає в полі біля траси: скінчилося пальне. Екіпаж виходить, бачить колону й робить вигляд, що так і планував. Робити вигляд, головна дисципліна російської армії.`,
           `A Mi-8 sets down in a field by the highway: out of fuel. The crew climbs out, sees the column and acts like this was the plan.`),
   ch:[
    {t:tx(`Поделиться соляркой`, `Поділитися соляркою`, `Share some fuel`), h:tx(`Минус 10 топлива. Пилоты запомнят добро, небо станет тише`, `Мінус 10 пального. Пілоти запам'ятають добро, небо стане тихішим`, `Minus 10 fuel. The pilots remember, quieter skies`), fx:{fuel:-10, rage:-8},
     run:() => { quiet(2); return R(`Экипаж заправляется, жмёт руки и улетает. Следующие два часа их полк почему-то летает в другую сторону.`, `Екіпаж заправляється, тисне руки й відлітає. Наступні дві години їхній полк чомусь літає в інший бік.`, `The crew fuels up, shakes hands and flies off. For the next two hours their whole regiment flies the other way.`); }},
    {t:tx(`Забрать вертолёт`, `Забрати гелікоптер`, `Take the helicopter`), flag:'rtHeli', h:tx(`Хайп и трофей. Кремль взбесится`, `Хайп і трофей. Кремль сказиться`, `Hype and a trophy. The Kremlin goes ballistic`), fx:{hype:14, rage:12},
     res:tx(`Вертолёт без топлива, очень дорогой сарай. Но фото на его фоне собирает два миллиона.`, `Гелікоптер без пального, дуже дорогий сарай. Але фото на його тлі збирає два мільйони.`, `A helicopter with no fuel is a very expensive shed. The photo in front of it gets two million views.`)},
   ]},

  // ---------- AMBUSHES ----------
  {id:'am_spikes', w:2, cond:AMB, pic:'army', scene:'police',
   title:tx(`ШИПЫ НА ДОРОГЕ`, `ШИПИ НА ДОРОЗІ`, `SPIKE STRIP`),
   text:tx(`ДПС раскатала поперёк трассы ленту с шипами. Против танков. Губа: «Ихи-хяхя. Против танков, блядь».`,
           `ДАІ розкотила поперек траси стрічку з шипами. Проти танків. Губа: «Іхі-хяхя. Проти танків». Найсміливіша спецоперація російської поліції за рік.`,
           `Traffic police have rolled a spike strip across the highway. Against tanks. Guba: "Ihi-hyahya. Against tanks."`),
   ch:[
    {t:tx(`Ехать по шипам`, `Їхати по шипах`, `Roll over it`), h:tx(`Танкам всё равно, «Уралам» нет: топливо на запаски. Хайп вверх`, `Танкам байдуже, «Уралам» ні: пальне на запаски. Хайп угору`, `Tanks don't care, trucks do: some fuel on spares. Hype up`), fx:{fuel:-6, hype:6},
     res:tx(`Танки проезжают, не заметив. Два «Урала» встают с пробитыми колёсами. ДПС записывает это как успех.`, `Танки проїжджають, не помітивши. Два «Урали» стають із пробитими колесами. ДАІ записує це як успіх.`, `The tanks roll over without noticing. Two trucks get flats. The traffic police log it as a win.`)},
    {t:tx(`Попросить убрать`, `Попросити прибрати`, `Ask them to move it`), h:tx(`Шанс от поддержки: уберут сами. Иначе потеряем час`, `Шанс від підтримки: приберуть самі. Інакше втратимо годину`, `Odds depend on support: they move it. Otherwise we lose an hour`),
     run:() => { if(RNG() < 0.4 + S.love/200){ apply({love:3}); return R(`Сержант сворачивает ленту и просит не рассказывать начальству. Начальство уже знает из Telegram.`, `Сержант згортає стрічку й просить не розповідати начальству. Начальство вже знає з Telegram.`, `The sergeant rolls up the strip and asks you not to tell his boss. His boss already saw it on Telegram.`); }
       if(hourTick()) return ''; return R(`Сержант ждёт указаний час. Указаний нет. Ленту убирают сами бойцы.`, `Сержант годину чекає вказівок. Вказівок немає. Стрічку прибирають самі бійці.`, `The sergeant waits an hour for instructions. None come. Your men move the strip themselves.`); }},
   ]},
  {id:'am_treeline', w:2, cond:S => AMB(S) && (S.dir === -1 || S.rage >= 60 || S.flags.rtSpotted), pic:'army', scene:'road',
   title:tx(`ОГОНЬ ИЗ ПОСАДКИ`, `ВОГОНЬ ІЗ ПОСАДКИ`, `FIRE FROM THE TREELINE`),
   text:tx(`Из лесополосы бьёт пулемёт. Кто стреляет, непонятно: армия, Росгвардия или те, кто сами не знают.`,
           `З лісосмуги б'є кулемет. Хто стріляє, незрозуміло: армія, Росгвардія чи ті, хто й самі не знають. Для Росії нормальний стан речей.`,
           `A machine gun opens up from the treeline. Who's shooting is unclear: army, Rosgvardia, or a unit that doesn't know either.`),
   ch:[
    {t:tx(`Подавить`, `Придушити`, `Suppress it`), h:tx(`Минус 120 бойцов, решимость вверх. Кремль злее`, `Мінус 120 бійців, рішучість угору. Кремль лютіший`, `Lose 120 men, morale up. The Kremlin gets angrier`), fx:{fighters:-120, morale:8, rage:6},
     res:tx(`Пулемёт замолкает. В посадке находят пустые гильзы и пачку чипсов.`, `Кулемет замовкає. У посадці знаходять порожні гільзи й пачку чипсів.`, `The gun goes quiet. In the trees: spent casings and a bag of chips.`)},
    {t:tx(`Дым и газ`, `Дим і газ`, `Smoke and floor it`), h:tx(`Проскочим. Минус 10 топлива и пара машин`, `Проскочимо. Мінус 10 пального й пара машин`, `We get through. Minus 10 fuel and a couple of trucks`), fx:{fuel:-10, fighters:-40},
     res:tx(`Колонна проскакивает в дыму. Пара «Уралов» остаётся в кювете.`, `Колона проскакує в диму. Пара «Уралів» лишається в кюветі.`, `The column punches through the smoke. A couple of trucks stay in the ditch.`)},
    {t:tx(`Выйти на связь`, `Вийти на зв'язок`, `Get on the radio`), need:S => S.flags.rgPact || S.love >= 50, h:tx(`Если это местные, договоримся. Если нет, потери`, `Якщо це місцеві, домовимося. Якщо ні, втрати`, `If they're locals, we talk. If not, casualties`),
     run:() => { if(RNG() < 0.35 + S.love/250 + (S.flags.rgPact ? 0.2 : 0)){ apply({morale:4});
         return R(`Это местный ОМОН. Им сказали, что едут учения. Извиняются и просят селфи.`, `Це місцевий ОМОН. Їм сказали, що їдуть навчання. Перепрошують і просять селфі.`, `It's the local riot police. They were told it was an exercise. They apologize and ask for a selfie.`); }
       S.fighters = Math.max(0, S.fighters - 150); return R(`Пока вы искали частоту, пулемёт нашёл вас. −150 бойцов.`, `Поки ви шукали частоту, кулемет знайшов вас. −150 бійців.`, `While you were finding the frequency, the gun found you. −150 men.`); }},
   ]},
  {id:'am_buses', w:2, cond:AMB, pic:'army', scene:'police',
   title:tx(`АВТОБУСЫ РОСГВАРДИИ`, `АВТОБУСИ РОСГВАРДІЇ`, `ROSGVARDIA BUSES`),
   text:tx(`Поперёк дороги три автобуса Росгвардии. Внутри бойцы, которые ждут приказа. Приказа нет с утра.`,
           `Поперек дороги три автобуси Росгвардії. Усередині бійці, які чекають наказу. Наказу немає з ранку, у Москві всі шукають Шойгу.`,
           `Three Rosgvardia buses block the road. Inside: troops waiting for orders. There have been no orders since morning.`),
   ch:[
    {t:tx(`Объехать по обочине`, `Об'їхати узбіччям`, `Go around on the shoulder`), h:tx(`Минус 8 топлива. Без шума`, `Мінус 8 пального. Без галасу`, `Minus 8 fuel. No fuss`), fx:{fuel:-8},
     res:tx(`Колонна объезжает автобусы. Росгвардейцы провожают её взглядом и продолжают ждать приказа.`, `Колона об'їжджає автобуси. Росгвардійці проводжають її поглядом і далі чекають наказу.`, `The column rolls around the buses. The troops watch it go and keep waiting for orders.`)},
    {t:tx(`Предложить шаурму`, `Запропонувати шаурму`, `Offer them shawarma`), h:tx(`Шанс от решимости: часть уйдёт с вами. Иначе перестрелка`, `Шанс від рішучості: частина піде з вами. Інакше перестрілка`, `Odds depend on morale: some join you. Otherwise a firefight`),
     run:() => { if(RNG() < 0.3 + S.morale/250){ S.fighters += 150; apply({love:4});
         return R(`Один автобус целиком переходит к вам вместе с водителем. Водитель спрашивает только про суточные.`, `Один автобус повністю переходить до вас разом із водієм. Водій питає тільки про добові.`, `One whole bus switches sides, driver included. The driver only asks about per diem.`); }
       S.fighters = Math.max(0, S.fighters - 100); apply({rage:6}); return R(`Шаурму взяли, а потом открыли огонь. −100 бойцов.`, `Шаурму взяли, а потім відкрили вогонь. −100 бійців. Типова російська вдячність.`, `They took the shawarma, then opened fire. −100 men.`); }},
    {t:tx(`Показать договор с ДПС`, `Показати договір із ДАІ`, `Show the traffic police deal`), need:S => !!S.flags.rgPact, h:tx(`Бумага с печатью сильнее автобусов`, `Папір із печаткою сильніший за автобуси`, `A stamped document beats buses`), fx:{morale:4},
     res:tx(`Росгвардейцы читают договор, звонят в ДПС, ДПС подтверждает. Автобусы отъезжают.`, `Росгвардійці читають договір, дзвонять у ДАІ, ДАІ підтверджує. Автобуси від'їжджають.`, `The troops read the deal, call the traffic police, who confirm. The buses pull away.`)},
   ]},
  {id:'am_drone', w:2, cond:AMB, pic:'prig@phone', scene:'road',
   title:tx(`ДРОН НАД КОЛОННОЙ`, `ДРОН НАД КОЛОНОЮ`, `A DRONE OVERHEAD`),
   text:tx(`Над колонной жужжит китайский квадрокоптер. Через минуту видео в каналах: «Колонна идёт на ████». Каналы спорят, куда.`,
           `Над колоною дзижчить китайський квадрокоптер. За хвилину відео в каналах: «Колона йде на ████». Канали сперечаються куди. Ясно одне: квадрокоптер у Росії теж китайський.`,
           `A Chinese quadcopter buzzes over the column. A minute later it's on every channel: "The column is heading to ████". The channels argue where.`),
   ch:[
    {t:tx(`Сбить из автомата`, `Збити з автомата`, `Shoot it down`), h:tx(`Колонна скроется. Народ решит, что вы нервничаете`, `Колона сховається. Народ вирішить, що ви нервуєте`, `The column stays hidden. People think you're rattled`), fx:{love:-4, rage:-6},
     res:tx(`Дрон падает в огород. Хозяйка огорода выносит его и требует компенсацию за укроп.`, `Дрон падає на город. Господиня виносить його й вимагає компенсацію за кріп.`, `The drone drops into a vegetable patch. The owner brings it over and demands compensation for her dill.`)},
    {t:tx(`Пусть снимает`, `Хай знімає`, `Let it film`), flag:'rtSpotted', h:tx(`Хайп вверх. Засада будет знать, где мы`, `Хайп угору. Засідка знатиме, де ми`, `Hype up. Ambushers will know where we are`), fx:{hype:10},
     res:tx(`Видео набирает миллион. Среди зрителей, очевидно, есть те, кто ждёт в посадках.`, `Відео набирає мільйон. Серед глядачів, вочевидь, є ті, хто чекає в посадках.`, `A million views. Some of the viewers, clearly, are waiting in the treelines.`)},
   ]},
  {id:'am_bridge', w:2, cond:AMB, pic:'army', scene:'road',
   title:tx(`МОСТ НА РЕМОНТЕ`, `МІСТ НА РЕМОНТІ`, `BRIDGE CLOSED FOR REPAIRS`),
   text:tx(`Мост через реку закрыт «на плановый ремонт», начатый сорок минут назад. На мосту один рабочий и три БТР.`,
           `Міст через річку закрито «на плановий ремонт», розпочатий сорок хвилин тому. На мосту один робітник і три БТР. Найшвидший ремонт в історії Росії, бо його ніхто не робить.`,
           `The river bridge is closed for "scheduled repairs" that started forty minutes ago. On the bridge: one worker and three APCs.`),
   ch:[
    {t:tx(`Прорваться`, `Прорватися`, `Force it`), h:tx(`Минус 150 бойцов. Кремль взбесится`, `Мінус 150 бійців. Кремль сказиться`, `Lose 150 men. The Kremlin goes ballistic`), fx:{fighters:-150, rage:10, hype:6},
     res:tx(`БТР отходят после первой очереди. Рабочий продолжает ремонт.`, `БТР відходять після першої черги. Робітник продовжує ремонт.`, `The APCs back off after the first burst. The worker carries on with the repairs.`)},
    {t:tx(`Вброд`, `Убрід`, `Ford the river`), h:tx(`Потеряем час и 10 топлива`, `Втратимо годину й 10 пального`, `Costs an hour and 10 fuel`), fx:{fuel:-10},
     run:() => { if(hourTick()) return ''; return R(`Танки проходят вброд, один «Урал» садится посреди реки. Рабочий на мосту фотографирует: впервые его ремонт кому-то помешал.`, `Танки проходять убрід, один «Урал» сідає посеред річки. Робітник на мосту фотографує: вперше його ремонт комусь завадив.`, `The tanks ford the river; one truck gets stuck midstream. The worker takes a photo: first time his repairs ever stopped anyone.`); }},
    {t:tx(`Подождать конца ремонта`, `Почекати кінця ремонту`, `Wait for the repairs to finish`), h:tx(`Час потеряем. Без крови, Кремль остынет`, `Годину втратимо. Без крові, Кремль охолоне`, `Costs an hour. No blood, the Kremlin cools`), fx:{rage:-8},
     run:() => { if(hourTick()) return ''; return R(`Через час рабочий уходит на обед. БТР уходят за ним: без него им скучно.`, `За годину робітник іде на обід. БТР ідуть за ним: без нього їм нудно.`, `An hour later the worker goes to lunch. The APCs follow him. Without him they're bored.`); }},
   ]},
);
// ---------------------------------------------------------------- 3. «ФОРПОСТ РОСТОВ» (retreat storyline, Rostov chapter)
// Queued by rostovTurn() for the plain Rostov chapter (startRostov): turn 0 fp_open, 1 fp_surov, 2 fp_cmd, 3 fp_opp, 4 fp_verdict.
// Flags: fpSkip, fpBonusS/C/O (focus), fpSurov (1 found, -1 lost, 2 asked publicly, 3 found and let go), fpCmd (0-3), fpOpp (0-3), fpChecked, fpLev (leverage bonus).
const FP = S => !!S.ch2 && !S.ch2.kind && S.ch2.city == null && !S.ch2.msk;
const fpF = k => (S.flags[k] || 0);
const fpAlly = () => fpF('fpCmd') + fpF('fpOpp') > 0 || fpF('fpSurov') === 1 || fpF('fpSurov') === 3;
const fpStrength = () => (fpF('fpCmd') > 0 ? 1 : 0) + (fpF('fpOpp') > 0 ? 1 : 0) + (fpF('fpSurov') === 1 || fpF('fpSurov') === 3 ? 1 : 0);
const fpRisk = () => { const n = fpF('fpCmd'); if(!n) return 0;
  return clamp(0.12*n + (S.rage >= 70 ? 0.12 : 0) + (S.love < 40 ? 0.08 : 0) - (fpF('fpChecked') ? 0.25 : 0) - (fpF('fpSurov') === 1 ? 0.08 : 0) - (fpF('fpBonusC') ? 0.05 : 0), 0.05, 0.7); };
const fpLev = n => { S.flags.fpLev = (S.flags.fpLev || 0) + n; };
const fpAdd = (k, n) => { S.flags[k] = (S.flags[k] || 0) + (n == null ? 1 : n); };
const FP_SEQ = ['fp_open', 'fp_surov', 'fp_cmd', 'fp_opp', 'fp_verdict'];
function fpSchedule(){
  if(!S || S.end || !FP(S)) return;
  const id = FP_SEQ[S.ch2.turn]; if(!id) return;
  if(S.flags.fpSkip && id !== 'fp_open') return;
  if(id === 'fp_verdict' && !fpAlly()) return;
  if(S.fired[id] || S.queue.includes(id)) return;
  S.queue.push(id); }
if(typeof rostovTurn === 'function'){ const _fpTurn = rostovTurn; rostovTurn = function(){ const r = _fpTurn.apply(this, arguments); fpSchedule(); return r; }; }

Object.assign(ENDINGS, {
  fp_republic:{tier:'neu', pic:'army', ch3:'city',
    title:tx(`РОСТОВ КАК ТРЕТЬЯ СТОРОНА`, `РОСТОВ ЯК ТРЕТЯ СТОРОНА`, `ROSTOV, THE THIRD PARTY`),
    text:tx(`Утром в штаб приезжают двое: от Кремля и от Минска. Вы сажаете их в разные углы одного зала. Полковник охраняет дверь, бывший губернатор подписывает приглашения, а гарнизон впервые чувствует себя государством. Москва говорит с городом, а не с вами. Вы объясняете, что это одно и то же. Проверять никто не берётся.`,
            `Зранку до штабу приїжджають двоє: від Кремля й від Мінська. Ви садите їх у різні кутки одного залу. Полковник стереже двері, колишній губернатор підписує запрошення, а гарнізон уперше почувається державою. Москва говорить із містом, а не з вами. Ви пояснюєте, що це одне й те саме. Перевіряти ніхто не береться, у росії ніколи не перевіряють.`,
            `In the morning two envoys arrive at the HQ, one from the Kremlin, one from Minsk. You seat them in opposite corners of the same hall. A colonel guards the door, a disgraced governor signs the invitations, and the garrison feels like a state for the first time. Moscow talks to the city, not to you. You explain that's the same thing. Nobody checks.`),
    why:tx(`Почему: у вас было {g} бойцов гарнизона, союзники в штабе и никто, кто мог бы вас продать. Ростов стал удобной третьей стороной.`,
           `Чому: у вас було {g} бійців гарнізону, союзники в штабі й ніхто, хто міг би вас продати. Ростов став зручною третьою стороною.`,
           `Why: you had {g} garrison men, allies in the HQ and nobody left to sell you out. Rostov made a convenient third party.`),
    epi:tx(`В реальности так не было: мятеж закончился 24 июня 2023 года.`, `У реальності так не було: заколот закінчився 24 червня 2023 року.`, `In reality none of this happened: the mutiny ended on June 24, 2023.`)},
  fp_betrayal:{tier:'lose', pic:'army',
    title:tx(`ПРОДАЛИ ЗА ЗАВТРАК`, `ПРОДАЛИ ЗА СНІДАНОК`, `SOLD OUT BY BREAKFAST`),
    text:tx(`Ночью командиры, которых вы позвали в штаб, считают шансы. К утру штаб окружён теми, кто вчера клялся в верности и держал ключи от ворот. Полковник смущён. Начальник Росгвардии вежлив. Батальон просит «не создавать ситуацию». Всё по-деловому: позвонили, договорились, получили должности. Ваш портрет в сводке уже висит.`,
            `Уночі командири, яких ви покликали до штабу, рахують шанси. До ранку штаб оточений тими, хто вчора клявся у вірності й тримав ключі від воріт. Полковник ніяковіє. Начальник Росгвардії чемний. Батальйон просить «не створювати ситуацію». Усе по-діловому: подзвонили, домовилися, отримали посади. Ваш портрет у зведенні вже висить.`,
            `Overnight the commanders you invited into the HQ run the odds. By morning the HQ is surrounded by the same people who swore loyalty yesterday and held the gate keys. The colonel looks embarrassed. The Rosgvardia chief is polite. The battalion asks you not to "create a situation". Very businesslike: they called, they agreed, they got their promotions. Your portrait is already on the bulletin.`),
    why:tx(`Почему: вы принимали командиров быстрее, чем проверяли. Кремль предложил им больше, чем вы.`,
           `Чому: ви приймали командирів швидше, ніж перевіряли. Кремль запропонував їм більше, ніж ви.`,
           `Why: you took commanders in faster than you vetted them. The Kremlin offered them more than you did.`)},
});
if(typeof ACHIEVEMENTS !== 'undefined' && Array.isArray(ACHIEVEMENTS)) ACHIEVEMENTS.push(
  {id:'a_fp_rep', ico:'🪑', t:tx(`Третья сторона`, `Третя сторона`, `Seat at the Table`), d:tx(`Сделайте Ростов отдельной стороной переговоров`, `Зробіть Ростов окремою стороною переговорів`, `Make Rostov a separate party at the talks`), test:(S,end)=>end==='fp_republic'},
  {id:'a_fp_sold', ico:'💼', t:tx(`Кадровая политика`, `Кадрова політика`, `HR Problem`), d:tx(`Дайте новым командирам продать вас`, `Дайте новим командирам продати вас`, `Let your new commanders sell you out`), test:(S,end)=>end==='fp_betrayal'});

EVENTS.push(
  {id:'fp_open', cond:S => FP(S), pic:'guba', scene:'hq',
   title:tx(`ФОРПОСТ РОСТОВ`, `ФОРПОСТ РОСТОВ`, `OUTPOST ROSTOV`),
   text:tx(`Колонна дома. Ростов теперь не город, а плацдарм. Губа раскладывает на столе три листа. «Первый: пропавшие. Суровикин молчит с вечера, генералы шепчутся, что он знал. Второй: командиры, которых можно переманить. Третий: люди, которым Кремль давно не нравится. До утра успеем два».`,
           `Колона вдома. Ростов тепер не місто, а плацдарм. Губа розкладає на столі три аркуші. «Перший: зниклі. Суровікін мовчить із вечора, генерали шепочуться, що він знав. Другий: командири, яких можна переманити. Третій: люди, яким Кремль давно не подобається. До ранку встигнемо два». Три аркуші, два варіанти. Звичайна російська арифметика.`,
           `The column is home. Rostov is no longer a city, it's a beachhead. Guba lays three sheets on the table. "One: the missing. Surovikin has been silent since last night, and the generals whisper he knew. Two: commanders who can be turned. Three: people who never liked the Kremlin. We'll manage two by morning."`),
   ch:[
    {t:tx(`Начать с Суровикина`, `Почати з Суровікіна`, `Start with Surovikin`), h:tx(`Поиск пойдёт увереннее. Кремль услышит`, `Пошук піде впевненіше. Кремль почує`, `The search goes better. The Kremlin will hear`), fx:{rage:3}, flag:'fpBonusS',
     res:tx(`Губа обводит первый лист дважды. Второй лист обводит один раз, из вежливости.`, `Губа обводить перший аркуш двічі. Другий обводить один раз, з ввічливості.`, `Guba circles sheet one twice. Sheet two gets one polite circle.`)},
    {t:tx(`Начать с командиров`, `Почати з командирів`, `Start with the commanders`), h:tx(`Людей придёт больше, проверять их проще`, `Людей прийде більше, перевіряти їх простіше`, `More men show up, easier to vet`), fx:{morale:3}, flag:'fpBonusC',
     res:tx(`Уткин молча кладёт на стол список фамилий. Кто его составлял, никто не спрашивает.`, `Уткін мовчки кладе на стіл список прізвищ. Хто його складав, ніхто не питає.`, `Utkin silently puts a list of names on the table. Nobody asks who wrote it.`)},
    {t:tx(`Начать с оппозиции`, `Почати з опозиції`, `Start with the opposition`), h:tx(`Народ и сеть охотнее подключатся`, `Народ і мережа охочіше підключаться`, `The town and the net join in more readily`), fx:{love:5, hype:4}, flag:'fpBonusO',
     res:tx(`Губа пишет в чат штаба «всем недовольным». Через десять минут в чате триста человек и спор о шрифте.`, `Губа пише в чат штабу «всім незадоволеним». За десять хвилин у чаті триста людей і суперечка про шрифт.`, `Guba posts "to everyone who's unhappy" in the HQ chat. Ten minutes later: three hundred people and an argument about fonts.`)},
    {t:tx(`Просто держать город`, `Просто тримати місто`, `Just hold the city`), h:tx(`Никаких союзников, никаких сюрпризов`, `Жодних союзників, жодних сюрпризів`, `No allies, no surprises`), fx:{morale:2}, flag:'fpSkip',
     res:tx(`Губа сворачивает листы в трубочку. «Тоже план», говорит он, и никто не спорит.`, `Губа згортає аркуші в трубочку. «Теж план», каже він, і ніхто не сперечається.`, `Guba rolls the sheets into a tube. "Also a plan," he says, and nobody argues.`)},
   ]},

  {id:'fp_surov', cond:S => FP(S) && !S.flags.fpSkip, pic:'guba', scene:'hq',
   title:tx(`ГЕНЕРАЛ БЕЗ СВЯЗИ`, `ГЕНЕРАЛ БЕЗ ЗВ'ЯЗКУ`, `THE GENERAL IS OFFLINE`),
   text:tx(`Связист штаба докладывает: генерал Суровикин, «Армагеддон», пропал со связи. Телефон вне зоны, охрана «уехала на обед». В коридорах шепчут, что он знал о марше заранее. Для Кремля этого достаточно. Губа: «Если его найдут они, спросят с него. Если мы, спросят с нас обоих».`,
           `Зв'язківець штабу доповідає: генерал Суровікін, «Армагедон», зник зі зв'язку. Телефон поза зоною, охорона «поїхала на обід». У коридорах шепочуть, що він знав про марш заздалегідь. Для Кремля цього досить. Губа: «Якщо його знайдуть вони, спитають із нього. Якщо ми, спитають із нас обох». Обід у цій країні завжди надовго.`,
           `The HQ signalman reports General Surovikin, "Armageddon", has gone off the radar. His phone is out of range and his guards "went to lunch". The corridors whisper he knew about the march in advance. For the Kremlin that's enough. Guba: "If they find him first, he answers. If we do, we both answer."`),
   ch:[
    {t:tx(`Послать людей на поиски`, `Послати людей на пошуки`, `Send men to look for him`), h:tx(`Шанс найти и спасти. Потеряем людей, Кремль узнает`, `Шанс знайти й урятувати. Втратимо людей, Кремль дізнається`, `A chance to find and rescue him. Costs men, the Kremlin will notice`), fx:{fighters:-150},
     run:() => { const p = 0.4 + (fpF('fpBonusS') ? 0.25 : 0) + S.love/400;
       if(RNG() < p){ S.flags.fpSurov = 1; fpLev(10); apply({morale:6, rage:8}); S.fired.fp_surov2 = 0; S.queue.unshift('fp_surov2');
         return R(`Генерала находят на служебной даче под Ростовом: в сапогах, с чаем, без охраны. Он здоровается и ничего не объясняет. Это второй по ценности ответ в штабе.`,
                  `Генерала знаходять на службовій дачі під Ростовом: у чоботях, із чаєм, без охорони. Він вітається й нічого не пояснює. Це другий за цінністю відповідь у штабі.`,
                  `They find the general at an official dacha outside Rostov: boots on, tea in hand, no guards. He says hello and explains nothing. The second most valuable answer in the HQ.`); }
       S.flags.fpSurov = -1; apply({fighters:-200, rage:4});
       return R(`Дача пустая. На столе три сотовых в тазу с водой и записка «Не ищите». Двое ваших возвращаются с разбитыми фарами, не от врагов, а от шлагбаума.`,
                `Дача порожня. На столі три мобільні в тазку з водою й записка «Не шукайте». Двоє ваших повертаються з розбитими фарами, не від ворогів, а від шлагбаума.`,
                `The dacha is empty. Three phones in a basin of water and a note: "Don't look." Two of your men come back with smashed headlights, not from enemies, from a barrier arm.`); }},
    {t:tx(`Спросить публично: где генерал?`, `Спитати публічно: де генерал?`, `Ask in public: where is the general?`), h:tx(`Хайп и симпатии вверх. Кремль злее, генерал так и не найден`, `Хайп і симпатії вгору. Кремль лютіший, генерал так і не знайдений`, `Hype and goodwill up. The Kremlin angrier, general still missing`), fx:{hype:10, love:3, rage:8},
     run:() => { S.flags.fpSurov = 2; fpLev(4);
       return R(`Пост набирает два миллиона просмотров. Минобороны отвечает «без комментариев», и это хуже любого комментария.`,
                `Пост набирає два мільйони переглядів. Міноборони відповідає «без коментарів», і це гірше за будь-який коментар.`,
                `The post hits two million views. The Defense Ministry replies "no comment", which is worse than any comment.`); }},
    {t:tx(`Не лезть`, `Не лізти`, `Stay out of it`), h:tx(`Чужие генералы пусть сами. Решимость слегка падает`, `Чужі генерали хай самі. Рішучість трохи падає`, `Other people's generals can fend for themselves. Morale dips`), fx:{morale:-2},
     res:tx(`Губа кивает и вычёркивает строчку. Ручкой, чтобы не стирать.`, `Губа киває й викреслює рядок. Ручкою, щоб не стирати.`, `Guba nods and crosses out the line. In pen, so it can't be erased.`)},
   ]},
  {id:'fp_surov2', cond:S => FP(S) && fpF('fpSurov') === 1, pic:'surovikin', scene:'hq',
   title:tx(`ЧАЙ С АРМАГЕДДОНОМ`, `ЧАЙ ІЗ АРМАГЕДОНОМ`, `TEA WITH ARMAGEDDON`),
   text:tx(`Генерал сидит в кабинете начальника штаба и пьёт чай. Уткин сидит напротив и тоже молчит. Через двадцать минут оба кивают. Губа шепчет: «Они, кажется, договорились. О чём, не знаю».`,
           `Генерал сидить у кабінеті начальника штабу й п'є чай. Уткін сидить навпроти й теж мовчить. За двадцять хвилин обидва кивають. Губа шепоче: «Вони, здається, домовилися. Про що, не знаю».`,
           `The general sits in the chief of staff's office drinking tea. Utkin sits across from him, also silent. Twenty minutes later both nod. Guba whispers: "I think they agreed on something. Don't ask me what."`),
   ch:[
    {t:tx(`Спросить, как держать город`, `Спитати, як тримати місто`, `Ask how to hold the city`), h:tx(`Оборона заметно крепче. Решимость вверх`, `Оборона помітно міцніша. Рішучість угору`, `Defenses much stronger. Morale up`), fx:{morale:8},
     run:() => { D(15); return R(`Генерал рисует схему на салфетке. Салфетка короче схемы, но Уткин забирает и её.`, `Генерал малює схему на серветці. Серветка коротша за схему, але Уткін забирає й її.`, `The general sketches a plan on a napkin. The napkin is smaller than the plan. Utkin takes it anyway.`); }},
    {t:tx(`Попросить сделать пару звонков`, `Попросити зробити кілька дзвінків`, `Ask him to make a few calls`), h:tx(`Следующая атака слабее. Кремль злее`, `Наступна атака слабша. Кремль лютіший`, `Their next attack is weaker. The Kremlin gets angrier`), fx:{rage:6},
     run:() => { if(S.ch2) S.ch2.ambush = 1; fpLev(6); return R(`Он звонит четырём людям и говорит три слова. Колонны в области вдруг «заблудились».`, `Він дзвонить чотирьом людям і каже три слова. Колони в області раптом «заблукали».`, `He phones four people and says three words. Columns across the region suddenly "get lost".`); }},
    {t:tx(`Дать охрану и отпустить`, `Дати охорону й відпустити`, `Give him an escort and let him go`), h:tx(`Кремль остынет, народ оценит. Генерал вам должен`, `Кремль охолоне, народ оцінить. Генерал вам винен`, `The Kremlin cools, people approve. He owes you one`), fx:{rage:-6, love:4},
     run:() => { S.flags.fpSurov = 3; fpLev(8); return R(`Он жмёт руку Уткину, потом Губе, потом, чуть дольше, вам. Уезжает без мигалки, как человек, которого нет.`, `Він тисне руку Уткіну, потім Губі, потім, трохи довше, вам. Їде без мигалки, як людина, якої немає.`, `He shakes Utkin's hand, then Guba's, then, a bit longer, yours. He drives off without a siren, like a man who isn't there.`); }},
   ]},

  {id:'fp_cmd', cond:S => FP(S) && !S.flags.fpSkip, pic:'army', scene:'hq',
   title:tx(`ТРИ МАШИНЫ У ШЛАГБАУМА`, `ТРИ МАШИНИ БІЛЯ ШЛАГБАУМА`, `THREE CARS AT THE GATE`),
   text:tx(`К штабу подъезжают три машины. Полковник десантуры, начальник областной Росгвардии и командир чеченского батальона, который устал от ТикТок-войны. Каждый просит встречу наедине и каждый просит, чтобы остальные не узнали.`,
           `До штабу під'їжджають три машини. Полковник десанту, начальник обласної Росгвардії й командир чеченського батальйону, який втомився від ТікТок-війни. Кожен просить зустріч наодинці й кожен просить, щоб решта не дізналася. Усі вже знають, у них спільний чат.`,
           `Three cars pull up at the HQ gate: a paratrooper colonel, the regional Rosgvardia chief, and a Chechen battalion commander who's tired of the TikTok war. Each asks for a private meeting and each asks that the others don't find out.`),
   ch:[
    {t:tx(`Полковник десантуры`, `Полковник десанту`, `The paratrooper colonel`), h:tx(`+700 бойцов, самый надёжный из трёх. Кремль злее`, `+700 бійців, найнадійніший із трьох. Кремль лютіший`, `+700 men, the most reliable of the three. The Kremlin angrier`), fx:{fighters:700, morale:5, rage:6},
     run:() => { fpAdd('fpCmd'); S.flags.fpPara = 1; if(fpF('fpBonusC')) S.fighters += 300;
       return R(`Полковник приводит батальон и три вопроса к Минобороны. Вопросов в батальоне больше, чем людей. Бойцы довольны: наконец кто-то их записывает.`, `Полковник приводить батальйон і три питання до Міноборони. Питань у батальйоні більше, ніж людей. Бійці задоволені: нарешті хтось їх записує.`, `The colonel brings a battalion and three questions for the Defense Ministry. The battalion has more questions than men. The troops are pleased: someone is finally writing them down.`); }},
    {t:tx(`Начальник Росгвардии`, `Начальник Росгвардії`, `The Rosgvardia chief`), h:tx(`+1200 бойцов, но он сам решает, с кем дружить. Кремль злее, Батька тише`, `+1200 бійців, але він сам вирішує, з ким дружити. Кремль лютіший, Батька тихіший`, `+1200 men, but he picks his own friends. The Kremlin angrier, Lukashenko quieter`), fx:{fighters:1200, rage:10, luka:-6},
     run:() => { fpAdd('fpCmd'); S.flags.fpRG = 1; if(fpF('fpBonusC')) S.fighters += 300;
       return R(`Начальник приезжает с мигалкой. На въезде его просят выключить, он выключает и обижается. Росгвардейцы встают у ворот рядом с вашими. Рядом, не вместе.`, `Начальник приїжджає з мигалкою. На в'їзді його просять вимкнути, він вимикає й ображається. Росгвардійці стають біля воріт поруч із вашими. Поруч, не разом.`, `The chief arrives with his siren on. At the gate he's asked to switch it off, does, and sulks. His Rosgvardia men take posts next to yours. Next to, not with.`); }},
    {t:tx(`Командир чеченского батальона`, `Командир чеченського батальйону`, `The Chechen battalion commander`), h:tx(`+600 бойцов, «Ахмат» будет медленнее. Хайп упадёт`, `+600 бійців, «Ахмат» буде повільніший. Хайп впаде`, `+600 men, and Akhmat moves slower. Hype dips`), fx:{fighters:600, hype:-3, rage:4},
     run:() => { fpAdd('fpCmd'); S.flags.fpChe = 1; S.flags.akhmatSlow = 1; if(fpF('fpBonusC')) S.fighters += 300;
       return R(`Командир говорит, что хочет воевать без телефона. Его бойцы сдают телефоны в пакет. К вечеру пакет звонит.`, `Командир каже, що хоче воювати без телефона. Його бійці здають телефони в пакет. До вечора пакет дзвонить.`, `The commander says he wants a war without a phone. His men hand their phones in, in a bag. By evening the bag is ringing.`); }},
    {t:tx(`Принять всех троих`, `Прийняти всіх трьох`, `Take all three`), h:tx(`+2300 бойцов, но проверить всех некогда. Кремль в ярости`, `+2300 бійців, але перевірити всіх нема коли. Кремль у люті`, `+2300 men, no time to vet any. The Kremlin is furious`), fx:{fighters:2300, morale:4, rage:18, love:-4},
     run:() => { S.flags.fpCmd = 3; S.flags.fpPara = S.flags.fpRG = S.flags.fpChe = 1; S.flags.akhmatSlow = 1;
       return R(`Три колонны въезжают в один двор. Водители ругаются за парковку. Штаб впервые за ночь выглядит как штаб.`, `Три колони в'їжджають в один двір. Водії лаються за парковку. Штаб уперше за ніч схожий на штаб.`, `Three columns pile into one courtyard. The drivers argue over parking. The HQ looks like an HQ for the first time tonight.`); }},
    {t:tx(`Отказать всем`, `Відмовити всім`, `Turn them all away`), h:tx(`Никто не продаст. Решимость вверх`, `Ніхто не продасть. Рішучість угору`, `Nobody can sell you out. Morale up`), fx:{morale:3},
     res:tx(`Три машины разворачиваются. Все трое оставляют визитки. На визитках один и тот же номер приёмной.`, `Три машини розвертаються. Усі троє лишають візитки. На візитках той самий номер приймальні.`, `Three cars turn around. All three leave business cards. Same reception number on each.`)},
   ]},

  {id:'fp_opp', cond:S => FP(S) && !S.flags.fpSkip, pic:'prig@think', scene:'hq',
   title:tx(`ЛЮДИ С ДРУГОЙ СТОРОНЫ`, `ЛЮДИ З ІНШОГО БОКУ`, `PEOPLE FROM THE OTHER SIDE`),
   text:tx(`Вечером в штаб пробираются те, кому Кремль давно не нравится. Бывший губернатор, которого сняли «по собственному» за жалобу на мост. Полковник-блогер из запаса, у него канал о том, как всё развалили. И предприниматель с частной охранной фирмой. Все хотят быть рядом, когда начнут фотографировать.`,
           `Ввечері до штабу пробираються ті, кому Кремль давно не подобається. Колишній губернатор, якого зняли «за власним бажанням» за скаргу на міст. Полковник-блогер із запасу, у нього канал про те, як усе розвалили. І підприємець із приватною охоронною фірмою. Усі хочуть бути поруч, коли почнуть фотографувати. Опозиція в росії теж любить фотографуватися.`,
           `In the evening the people the Kremlin has long irritated slip into the HQ. A former governor, removed "voluntarily" over a complaint about a bridge. A retired colonel-blogger whose channel is about how everything got ruined. And a businessman with a private security firm. All want to be near when the photographing starts.`),
   ch:[
    {t:tx(`Бывший губернатор`, `Колишній губернатор`, `The former governor`), h:tx(`Законность и симпатии, рычаг для сделки. Кремль злее`, `Законність і симпатії, важіль для угоди. Кремль лютіший`, `Legitimacy and goodwill, leverage for a deal. The Kremlin angrier`), fx:{love:10, hype:4, rage:6},
     run:() => { fpAdd('fpOpp'); S.flags.fpGov = 1; fpLev(8); if(fpF('fpBonusO')) apply({love:5});
       return R(`Губернатор готов подписать любую бумагу, особенно задним числом. Мост, из-за которого его сняли, так и не починили. Он рассказывает об этом сорок минут.`, `Губернатор готовий підписати будь-який папір, особливо заднім числом. Міст, через який його зняли, так і не полагодили. Він розповідає про це сорок хвилин.`, `The governor will sign any document, especially backdated. The bridge that got him fired still isn't repaired. He talks about it for forty minutes.`); }},
    {t:tx(`Полковник-блогер`, `Полковник-блогер`, `The colonel-blogger`), h:tx(`Хайп и 300 ветеранов-подписчиков. Кремль злее, любовь шатается`, `Хайп і 300 ветеранів-підписників. Кремль лютіший, любов хитається`, `Hype and 300 veteran followers. The Kremlin angrier, goodwill wobbles`), fx:{hype:14, fighters:300, rage:8, love:-3},
     run:() => { fpAdd('fpOpp'); S.flags.fpBlog = 1; if(fpF('fpBonusO')) apply({hype:6});
       return R(`Блогер снимает штаб с трёх ракурсов. «Патриот в гневе» набирает больше всех. Название канала меняется дважды за вечер.`, `Блогер знімає штаб із трьох ракурсів. «Патріот у гніві» набирає більше за всіх. Назва каналу змінюється двічі за вечір.`, `The blogger films the HQ from three angles. "Patriot in Rage" gets the most views. The channel name changes twice in one evening.`); }},
    {t:tx(`Предприниматель с ЧОПом`, `Підприємець із ПМК`, `The security-firm businessman`), h:tx(`+500 охранников и 20 топлива. Любовь вниз, придёт счёт`, `+500 охоронців і 20 пального. Любов вниз, прийде рахунок`, `+500 guards and 20 fuel. Goodwill down, a bill is coming`), fx:{fighters:500, fuel:20, love:-4},
     run:() => { fpAdd('fpOpp'); S.flags.fpBiz = 1; fpLev(4);
       return R(`Предприниматель привозит пятьсот охранников в одинаковых куртках. К куртке прилагается счёт за куртки.`, `Підприємець привозить п'ятсот охоронців в однакових куртках. До куртки додається рахунок за куртки.`, `The businessman brings five hundred guards in matching jackets. The jackets come with an invoice for the jackets.`); }},
    {t:tx(`Принять всех`, `Прийняти всіх`, `Welcome them all`), h:tx(`+800 бойцов, хайп и симпатии. Кремль в ярости`, `+800 бійців, хайп і симпатії. Кремль у люті`, `+800 men, hype and goodwill. The Kremlin is furious`), fx:{fighters:800, hype:10, love:6, rage:12},
     run:() => { S.flags.fpOpp = 3; S.flags.fpGov = S.flags.fpBlog = S.flags.fpBiz = 1; fpLev(12);
       return R(`В штабе тесно. Губернатор спорит с блогером о шрифте, предприниматель считает стулья. Уткин смотрит на всех и молчит, и все начинают говорить тише.`, `У штабі тісно. Губернатор сперечається з блогером про шрифт, підприємець рахує стільці. Уткін дивиться на всіх і мовчить, і всі починають говорити тихіше.`, `The HQ is packed. The governor argues with the blogger over fonts, the businessman counts chairs. Utkin looks at everyone and says nothing, and everyone starts speaking more quietly.`); }},
    {t:tx(`Не вмешиваться`, `Не втручатися`, `Stay out of it`), h:tx(`Меньше шума, меньше помощи`, `Менше галасу, менше допомоги`, `Less noise, less help`), fx:{rage:-3},
     res:tx(`Все трое уходят расстроенными и сразу пишут об этом в канале.`, `Усі троє йдуть засмученими й одразу пишуть про це в каналі.`, `All three leave upset and immediately post about it.`)},
   ]},

  {id:'fp_verdict', cond:S => FP(S) && !S.flags.fpSkip, pic:'utkin', scene:'hq',
   title:tx(`КТО ОСТАНЕТСЯ УТРОМ`, `ХТО ЛИШИТЬСЯ РАНКОМ`, `WHO STAYS IN THE MORNING`),
   text:tx(`Штаб набит людьми, и у каждого своя причина быть здесь. Губа считает, кто останется, когда позвонят из Москвы. Уткин смотрит на всех по очереди и молчит. Это хуже допроса.`,
           `Штаб набитий людьми, і в кожного своя причина бути тут. Губа рахує, хто лишиться, коли подзвонять із Москви. Уткін дивиться на всіх по черзі й мовчить. Це гірше за допит.`,
           `The HQ is packed, and everyone has their own reason to be here. Guba counts who will stay when Moscow calls. Utkin looks at them one by one and says nothing. It's worse than an interrogation.`),
   ch:[
    {t:tx(`Пусть Уткин поговорит с командирами`, `Нехай Уткін поговорить із командирами`, `Let Utkin talk to the commanders`), need:S => fpF('fpCmd') > 0 && !fpF('fpChecked'),
     h:tx(`Риск предательства резко падает. Один из них уйдёт`, `Ризик зради різко падає. Один із них піде`, `Betrayal risk drops sharply. One of them walks out`), fx:{morale:-3, fighters:-300},
     run:() => { S.flags.fpChecked = 1; S.fired.fp_verdict = 0; S.queue.unshift('fp_verdict');
       return R(`Уткин беседует с каждым по десять минут. Один выходит бледным и больше в штабе не появляется. Остальные внезапно очень предупредительны.`, `Уткін розмовляє з кожним по десять хвилин. Один виходить блідим і більше в штабі не з'являється. Решта раптом дуже запобігливі.`, `Utkin talks to each of them for ten minutes. One comes out pale and never shows up again. The others are suddenly very attentive.`); }},
    {t:tx(`Объявить Ростов отдельной стороной переговоров`, `Оголосити Ростов окремою стороною переговорів`, `Declare Rostov a separate party to the talks`), need:S => fpStrength() >= 2,
     h:tx(`Нужны два союза из трёх. Новая концовка, но командиры могут продать`, `Потрібні два союзи з трьох. Нова кінцівка, але командири можуть продати`, `Needs two of three alliances. A new ending, but commanders may sell you`),
     run:() => { if(RNG() < fpRisk()){ finish('fp_betrayal'); return ''; } finish('fp_republic'); return ''; }},
    {t:tx(`Держать город вместе с союзниками`, `Тримати місто разом із союзниками`, `Hold the city together with your allies`), need:S => fpAlly(),
     h:tx(`Оборона +10 и ещё люди. Командиры могут продать`, `Оборона +10 і ще люди. Командири можуть продати`, `Defenses +10 and more men. The commanders may sell you`), fx:{morale:4},
     run:() => { if(fpF('fpCmd') && RNG() < fpRisk()*0.6){ finish('fp_betrayal'); return ''; } D(10); S.fighters += fpF('fpCmd')*300;
       return R(`Каждый получает свой участок, свой кабинет и свой чайник. К утру в штабе четыре чайника и ни одного вопроса о том, кто главный.`, `Кожен отримує свою ділянку, свій кабінет і свій чайник. До ранку в штабі чотири чайники й жодного питання про те, хто головний.`, `Everyone gets a sector, an office and a kettle. By morning the HQ has four kettles and no questions about who's in charge.`); }},
    {t:tx(`Звонить в Москву с этими людьми за спиной`, `Дзвонити до Москви з цими людьми за спиною`, `Call Moscow with these people at your back`), need:S => fpAlly() && S.luka > 0 && S.rage < 100, go:'deal',
     h:tx(`Рычаг сильнее: союзники считаются. Торг начнётся сразу`, `Важіль сильніший: союзники враховуються. Торг почнеться одразу`, `A stronger hand: your allies count. Talks begin at once`), fx:{rage:-4},
     res:tx(`Трубку берёт Песков. Он слышит голоса за вашей спиной и впервые не перебивает.`, `Слухавку бере Пєсков. Він чує голоси за вашою спиною й уперше не перебиває.`, `Peskov picks up. He hears the voices behind you and for once doesn't interrupt.`)},
    {t:tx(`Ничего не менять`, `Нічого не міняти`, `Change nothing`), h:tx(`Держать оборону как есть`, `Тримати оборону як є`, `Hold the line as it is`),
     res:tx(`Губа складывает листы в папку и пишет на ней «Ростов». Папка тонкая.`, `Губа складає аркуші в папку й пише на ній «Ростов». Папка тонка.`, `Guba files the sheets in a folder labeled "Rostov". The folder is thin.`)},
   ]},
);
})();
