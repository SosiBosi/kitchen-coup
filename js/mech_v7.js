// ===================== v0.7 mechanics: advance party, fake column, governor bargain, excavators on the M4, Telegram leak =====================
// Load after game.js / v6.js. Edits nothing: wraps newState, snap, hourTick, march, arriveBack, specials, render.
// State (other files may read these exact names):
//   S.detach   = {men, target:pos, eta:hour, task:'city'|'depot', done, ok, amb}   advance party on a parallel road
//   S.decoy    = {until:hour, expAt:hour|null, via:'tg'|'akhmat'}                  fake "column turned to Kursk"
//   S.dug      = {legIndex:true}   leg i = road from pos i to pos i+1 (dug up by excavators)
//   S.leakNext = pos               next city whose odds were inverted by the leak (once per game: S.flags.m7leak)
// Flags: m7corr (pos with a green corridor), m7cut (refused governor's pos → ambush on retreat), m7digs, m7lip,
//        m7excav (excavator bribed, no new digs), m7detWin, m7refused, m7decoyH, m7decoyHit.
(function(){
if(typeof hourTick !== 'function' || typeof EVENTS === 'undefined') return;

const M7 = window.M7 = {noSnap:0, marchLeg:-1, stats:{detach:0, decoy:0, gov:0, govRefuse:0, sappers:0, detour:0, leak:0, digs:0, dugMarch:0, diverted:0, ambush:0}};
const st = k => { M7.stats[k] = (M7.stats[k]||0) + 1; };
const nmAt = (i, l) => { const R = ROUTE[i]; return R ? (R.nm[l] || R.nm.ru) : ''; };
const nextPos = () => S.pos + (S.dir||1);
// {c} = current stop, {n} = next stop, read at display time
const sub = (ru, uk, en) => { const r = (s, l) => s.replace(/\{c\}/g, () => S ? nmAt(S.pos, l) : '').replace(/\{n\}/g, () => S ? nmAt(nextPos(), l) : '');
  return {get ru(){ return r(ru,'ru'); }, get uk(){ return r(uk,'uk'); }, get en(){ return r(en,'en'); }}; };
const dyn = (fr, fu, fe) => ({get ru(){ return fr(); }, get uk(){ return fu(); }, get en(){ return fe(); }});
const fill = (o, m) => T(o).replace(/\{(\w)\}/g, (x,k) => m[k]!=null ? m[k] : x);
const fwd = () => S.dir>0 && !S.ch2;
const pct = p => Math.round(clamp(p,0,1)*100);
const INVERT = {join:'shoot', pass:'block', block:'pass', shoot:'join'};
const GOV = {voronezh:1, lipetsk:1, tula:1};
const legIdx = () => S.dir>0 ? S.pos : S.pos-1;
const dug = () => S.dug || (S.dug = {});

// ---------- odds (shown in hints) ----------
function pCity(men){ const R = ROUTE[S.pos+1] || ROUTE[S.pos]; return clamp(0.15 + men/4000 + S.love/250 - S.rage/300 + ((R.b||40)-40)/200, 0.1, 0.85); }
function pDepot(men){ return clamp(0.45 + men/5000 - S.rage/500, 0.2, 0.9); }
function pAmbush(men){ return clamp(0.12 + S.rage/500 - men/20000, 0.05, 0.4); }

// ---------- texts ----------
const U = {
  detT:   tx(`Отряд вперёд`, `Загін уперед`, `Send an advance party`),
  detH:   sub(`Часть колонны пойдёт параллельной дорогой и попробует взять {n} до нашего прихода. Пока отряд в пути, колонна меньше`,
              `Частина колони піде паралельною дорогою й спробує взяти {n} до нашого приходу. Поки загін у дорозі, колона менша`,
              `Part of the column takes a side road to grab {n} before we get there. The column is smaller until they rejoin`),
  detBusy:tx(`отряд уже в пути`, `загін уже в дорозі`, `a party is already out`),
  detMen: tx(`нужно от 5 000 бойцов`, `потрібно від 5 000 бійців`, `needs 5,000+ fighters`),
  detEnd: tx(`дальше, только Москва`, `далі, тільки Москва`, `only Moscow ahead`),
  decT:   tx(`Ложная колонна`, `Фальшива колона`, `Fake column`),
  decH:   tx(`Пустим слух, что колонна свернула на Курск. Следующие вертолёты полетят не туда. Фейк могут разоблачить`,
             `Пустимо чутку, що колона звернула на Курськ. Наступні гелікоптери полетять не туди. Фейк можуть викрити`,
             `Spread word the column turned off to Kursk. The next helicopters fly the wrong way. Could get debunked`),
  decOn:  tx(`слух ещё гуляет`, `чутка ще гуляє`, `the rumor is still out there`),
  decCd:  tx(`второй раз так быстро не поверят`, `вдруге так швидко не повірять`, `nobody buys it twice this fast`),
  govT:   tx(`Торг с губернатором`, `Торг із губернатором`, `Bargain with the governor`),
  govH:   tx(`Заплатить за «зелёный коридор», до следующей точки без блокпостов. Откажем, его ОМОН встанет у нас за спиной`,
             `Заплатити за «зелений коридор», до наступної точки без блокпостів. Відмовимо, його ОМОН стане в нас за спиною`,
             `Pay for a "green corridor": no checkpoints to the next stop. Say no and his riot police set up behind us`),
  govWar: tx(`при полной войне губернаторы не торгуются`, `під час повної війни губернатори не торгуються`, `no governor deals during total war`),
  sapT:   tx(`Сапёры: засыпать ров`, `Сапери: засипати рів`, `Sappers: fill the trench`),
  sapH:   sub(`Дорога до {n} перекопана. Засыплем до выезда: уйдёт одно дело на стоянке и люди на охрану засыпанного`,
              `Дорогу до {n} перекопано. Засиплемо до виїзду: піде одна справа на стоянці й люди на охорону засипаного`,
              `The road to {n} is dug up. Fill it before we leave: costs one action here and men to guard the fill`),
  sapNo:  tx(`на стоянке больше нет времени`, `на стоянці більше немає часу`, `no time left at this stop`),
  dtrT:   tx(`Объезд перекопа`, `Об'їзд перекопу`, `Detour around the trench`),
  dtrH:   tx(`Час не потеряем, но топлива уйдёт больше обычного, бойцы вымотаются`, `Годину не втратимо, але пального піде більше, ніж зазвичай, бійці виснажаться`, `No hour lost, but it burns extra fuel and wears the men out`),
  dtrNo:  tx(`не хватит топлива на объезд и марш`, `не вистачить пального на об'їзд і марш`, `not enough fuel for detour plus march`),
  leakT:  tx(`Слив в Telegram`, `Злив у Telegram`, `Leak to Telegram`),
  leakH:  tx(`Один раз за игру. Огромный шум, но народ испугается. Следующий город поведёт себя наоборот: кто ждал с хлебом, закроется, кто ждал с пулемётом, сдастся`,
             `Один раз за гру. Величезний галас, але народ злякається. Наступне місто поведеться навпаки: хто чекав із хлібом, зачиниться, хто чекав із кулеметом, здасться`,
             `Once per game. Massive buzz, but people get scared. The next town flips: the friendly ones lock up, the hostile ones fold`),
  leakUsed: tx(`слив уже был`, `злив уже був`, `already leaked`),
  // stop panel lines
  dugHere:dyn(()=>`Дорога до ${nmAt(nextPos(),'ru')} перекопана: марш ${dugCost().h===1?'+1 ч и +8 топлива':'+2 ч, топлива на объезд рва нет'}. Сапёры или объезд, в особых решениях.`,
              ()=>`Дорогу до ${nmAt(nextPos(),'uk')} перекопано: марш ${dugCost().h===1?'+1 год і +8 пального':'+2 год, пального на об\'їзд рову немає'}. Сапери або об'їзд, в особливих рішеннях.`,
              ()=>`The road to ${nmAt(nextPos(),'en')} is dug up: the march takes ${dugCost().h===1?'+1h and +8 fuel':'+2h, no fuel to drive around'}. Sappers or a detour are under special moves.`),
  dugAhead:tx(`Перекопано дальше по трассе: {l}.`, `Перекопано далі по трасі: {l}.`, `Dug up further down the road: {l}.`),
  detLine:tx(`Отряд ({m}) идёт к {n}, будет там к {t}.`, `Загін ({m}) іде до {n}, буде там до {t}.`, `Advance party ({m}) heading to {n}, ETA {t}.`),
  detWait:tx(`Отряд ({m}) ждёт колонну в {n}.`, `Загін ({m}) чекає колону в {n}.`, `Advance party ({m}) waiting for the column in {n}.`),
  decLine:tx(`Ложная колонна: вертолёты ищут вас на Курской трассе до {t}.`, `Фальшива колона: гелікоптери шукають вас на Курській трасі до {t}.`, `Fake column: helicopters are combing the Kursk highway until {t}.`),
  corrLine:tx(`Зелёный коридор до {n}: блокпостов не будет.`, `Зелений коридор до {n}: блокпостів не буде.`, `Green corridor to {n}: no checkpoints.`),
  leakLine:tx(`После слива {n} поведёт себя наоборот.`, `Після зливу {n} поведеться навпаки.`, `After the leak, {n} will flip.`),
  // reports
  detJoinT:tx(`ОТРЯД ВЗЯЛ ГОРОД`, `ЗАГІН УЗЯВ МІСТО`, `THE ADVANCE PARTY TOOK THE TOWN`),
  detJoin:tx(`{n}: отряд вошёл первым. Гарнизон пересчитал гостей и вспомнил, что всегда был за справедливость. Город с нами.`,
             `{n}: загін зайшов першим. Гарнізон перерахував гостей і згадав, що завжди був за справедливість. Особливо коли гостей більше.`,
             `{n}: the advance party rolled in first. The garrison counted heads and discovered a lifelong passion for justice.`),
  detPassT:tx(`ОТРЯД НА МЕСТЕ`, `ЗАГІН НА МІСЦІ`, `THE ADVANCE PARTY IS IN`),
  detPass:tx(`{n}: начальство заперлось в кабинетах, полиция уехала «на учения». Отряд стоит на площади, никто не мешает.`,
             `{n}: начальство замкнулося в кабінетах, поліція поїхала «на навчання». Відважно, як завжди.`,
             `{n}: officials locked themselves in their offices, police left for "an exercise". Nobody's stopping anyone.`),
  detFailT:tx(`ОТРЯД НЕ ПРОШЁЛ`, `ЗАГІН НЕ ПРОЙШОВ`, `THE ADVANCE PARTY GOT STOPPED`),
  detFail:tx(`{n}: отряд встретили бетонными блоками и пулемётом. Потери: {l}. Остальные ждут колонну в посадке.`,
             `{n}: загін зустріли бетонними блоками й кулеметом. Втрати: {l}. Решта чекає колону в посадці.`,
             `{n}: concrete blocks and a machine gun. Losses: {l}. The rest are waiting for the column in a tree belt.`),
  detFuelT:tx(`НЕФТЕБАЗА НАША`, `НАФТОБАЗА НАША`, `THE DEPOT IS OURS`),
  detFuel:tx(`{n}: отряд занял нефтебазу до прихода колонны. Охранник сказал, что смена у него до восьми и ему за это не доплачивают. Топливо ждёт.`,
             `{n}: загін зайняв нафтобазу до приходу колони. Охоронець сказав, що зміна в нього до восьмої і йому за це не доплачують. Як і за все інше.`,
             `{n}: the party took the fuel depot ahead of the column. The guard says his shift ends at eight and he's not paid enough for this.`),
  detAAT: tx(`СКЛАД ПВО НАШ`, `СКЛАД ППО НАШ`, `THE AIR-DEFENSE DEPOT IS OURS`),
  detAA:  tx(`{n}: отряд вскрыл склад раньше, чем ящики успели вывезти. Две ракеты ПВО ждут колонну.`,
             `{n}: загін розкрив склад раніше, ніж ящики встигли вивезти. Хоча вивозити їх, судячи з обліку, почали ще торік.`,
             `{n}: the party cracked the depot before anyone could truck the crates out. Two MANPADS waiting for the column.`),
  detDepFail:tx(`{n}: на складе уже ждали. Отряд отошёл. Потери: {l}.`, `{n}: на складі вже чекали. Загін відійшов. Втрати: {l}.`, `{n}: they were expecting us at the depot. The party pulled back. Losses: {l}.`),
  detBack:tx(`Отряд вернулся в колонну: {m} бойцов.`, `Загін повернувся до колони: {m} бійців.`, `The advance party is back: {m} fighters.`),
  detRecall:tx(`Колонна развернулась, отряд пробивается назад. Вернулось {m}.`, `Колона розвернулася, загін пробивається назад. Повернулося {m}.`, `The column turned around; the party fights its way back. {m} made it.`),
  divT:   tx(`ВЕРТОЛЁТЫ УШЛИ НА КУРСК`, `ГЕЛІКОПТЕРИ ПІШЛИ НА КУРСЬК`, `THE HELICOPTERS WENT TO KURSK`),
  divLate:tx(`Ми-8 прошли далеко западнее, к Курской трассе. Нашли там пустое шоссе и двух дальнобойщиков. Вернутся, когда разберутся, часа через два.`,
             `Мі-8 пройшли далеко західніше, до Курської траси. Знайшли там порожнє шосе й двох далекобійників. Повернуться, коли розберуться, години за дві. Якщо розберуться.`,
             `The Mi-8s flew way west to the Kursk highway. Found an empty road and two truckers. They'll be back once someone figures it out. Two hours, tops.`),
  divMiss:tx(`Ми-8 отработали по Курской трассе и доложили об успехе. Повторно лететь некуда: по документам колонна уничтожена.`,
             `Мі-8 відпрацювали по Курській трасі й доповіли про успіх. Удруге летіти нікуди: за документами колону знищено.`,
             `The Mi-8s hit the Kursk highway and reported success. No need for a second sortie: on paper, the column is destroyed.`),
  dugT:   tx(`ТРАССУ ПЕРЕКОПАЛИ`, `ТРАСУ ПЕРЕКОПАНО`, `THE HIGHWAY IS DUG UP`),
  dug:    tx(`Губа: «{a}: {b}: поперёк М-4 ров. Техника областная, приказ устный, подрядчик уже отчитался». Перекоп это лишний час и топливо, если не отправить сапёров или не уйти в объезд.`,
             `Губа: «{a}: {b}: поперек М-4 рів. Уперше за двадцять років на цій дорозі хтось щось робить оперативно». Перекоп це зайва година й пальне, якщо не відправити саперів або не піти в об'їзд.`,
             `Guba: "{a} to {b}: a trench across the M4. Regional machinery, verbal orders, the contractor already filed his report." A dug leg costs an extra hour and fuel unless we send sappers or detour.`),
  dugLog: tx(`Перекопали: {a}: {b}`, `Перекопали: {a}: {b}`, `Dug up: {a} to {b}`),
  dugPass:tx(`Перекоп: +{h} ч`, `Перекоп: +{h} год`, `Trench: +{h}h`),
  sapRes: tx(`Сапёры засыпают ров за сорок минут. Сто человек остаются охранять засыпанное: иначе к утру выкопают снова.`,
             `Сапери засипають рів за сорок хвилин. Сто людей лишаються охороняти засипане: інакше до ранку викопають знову. Єдиний дорожній ремонт у регіоні під охороною.`,
             `Sappers fill the trench in forty minutes. A hundred men stay to guard it, or it'll be dug again by morning. The only road repair in the region with an armed guard.`),
  dtrRes: tx(`Колонна уходит с трассы на грунтовку через три деревни. В одной из них впервые видят асфальтоукладчик, ваш.`,
             `Колона з'їжджає з траси на ґрунтовку через три села. В одному з них уперше бачать асфальтоукладач, ваш. До цього асфальт тут бачили тільки по телевізору.`,
             `The column drops off the highway onto a dirt road through three villages. One of them has never seen a paver before. It's yours.`),
  cutT:   tx(`ЗАСЛОН ГУБЕРНАТОРА`, `ЗАСЛІН ГУБЕРНАТОРА`, `THE GOVERNOR'S ROADBLOCK`),
  cut:    tx(`{n}: областной ОМОН, которого губернатор обещал «не применять», ждал колонну на обратной дороге. Потери: {l}.`,
             `{n}: обласний ОМОН, якого губернатор обіцяв «не застосовувати», чекав колону на зворотній дорозі. Втрати: {l}. Обіцянки губернатора діють в один бік.`,
             `{n}: the regional riot police the governor promised "not to deploy" were waiting on the way back. Losses: {l}.`),
  overrun:tx(`{n}: ОМОН губернатора снял наш заслон. Отступать через эту точку теперь опаснее.`, `{n}: ОМОН губернатора зняв наш заслін. Відступати через цю точку тепер небезпечніше.`, `{n}: the governor's riot police knocked out our rear guard. Retreating through there just got riskier.`),
};

// ---------- 1. advance party ----------
function launchDetach(men, task){ const to = S.pos + 1;
  S.fighters = Math.max(0, S.fighters - men); apply({fuel:-6});
  S.detach = {men, target:to, eta:S.hour + Math.max(1, legHours() - 1), task, done:0, ok:0, amb:0}; st('detach');
  log('➜ ' + T(U.detT) + ': ' + fmt(men) + ' → ' + T(ROUTE[to].nm)); }
function resolveDetach(){ const D = S.detach; if(!D || D.done) return; D.done = 1; const n = T(ROUTE[D.target].nm), R = ROUTE[D.target];
  if(RNG() < pAmbush(D.men)){ D.amb = 1; st('ambush'); S.fired.x_m7_ambush = 0; if(!S.queue.includes('x_m7_ambush')) S.queue.unshift('x_m7_ambush'); return; }
  if(D.task === 'depot'){
    if(RNG() < pDepot(D.men)){ D.ok = 1; S.known[D.target] = 1;
      if(R.fuel && !S.burnt[D.target]){ D.loot = 'fuel'; report('army', U.detFuelT, fill(U.detFuel, {n})); }
      else { D.loot = 'aa'; report('army', U.detAAT, fill(U.detAA, {n})); }
      log(T(D.loot==='fuel' ? U.detFuelT : U.detAAT), 'good'); return; }
    const l = Math.round(D.men * (0.2 + RNG()*0.15)); D.men -= l; report('army', U.detFailT, fill(U.detDepFail, {n, l:fmt(l)}), 1); log(T(U.detFailT) + ' −' + l, 'bad'); return; }
  ensureStance(D.target); S.known[D.target] = 1; const p = pCity(D.men), r = RNG();
  if(r < p){ S.stance[D.target] = S.rage >= 100 ? 'pass' : 'join'; D.ok = 1; S.flags.m7detWin = 1; report('army', U.detJoinT, fill(U.detJoin, {n})); log(T(U.detJoinT), 'good'); return; }
  if(r < p + 0.3){ if(S.stance[D.target] !== 'join') S.stance[D.target] = 'pass'; D.ok = 1; report('army', U.detPassT, fill(U.detPass, {n})); log(T(U.detPassT), 'good'); return; }
  const l = Math.round(D.men * (0.2 + RNG()*0.15)); D.men -= l; S.flags.shots = (S.flags.shots||0)+1;
  if(S.stance[D.target] === 'join' || S.stance[D.target] === 'pass') S.stance[D.target] = 'block';
  report('army', U.detFailT, fill(U.detFail, {n, l:fmt(l)}), 1); log(T(U.detFailT) + ' −' + l, 'bad'); }
function rejoinDetach(lossK, txt){ const D = S.detach; if(!D) return; const m = Math.max(0, Math.round(D.men * (1 - (lossK||0))));
  S.fighters += m; if(D.ok && D.loot === 'fuel') apply({fuel:20}); if(D.ok && D.loot === 'aa') apply({aa:2});
  log(fill(txt || U.detBack, {m:fmt(m)}), 'good'); S.detach = null; }

// ---------- 2. fake column ----------
function postDecoy(via, pExp){ S.decoy = {until:S.hour + 4, expAt: RNG() < pExp ? S.hour + 1 + ((RNG()*2)|0) : null, via}; S.flags.m7decoyH = S.hour; st('decoy'); }

// ---------- 3. governor ----------
const govK = () => S.flags['call_gov' + S.pos] ? 0.6 : 1;
function grantCorridor(){ const to = S.pos + 1; if(to >= ROUTE.length) return; ensureStance(to);
  if(S.stance[to] !== 'join') S.stance[to] = 'pass'; S.known[to] = 1; delete dug()[S.pos]; S.flags.m7corr = to; st('gov'); }
function refuseGov(){ st('govRefuse'); S.flags.m7refused = 1; let k = -1; for(let i=S.pos-1;i>=1;i--) if(S.rear[i]){ k = i; break; }
  if(k >= 0){ delete S.rear[k]; return fill(U.overrun, {n:T(ROUTE[k].nm)}); } S.flags.m7cut = S.pos; return ''; }

// ---------- 4. excavators ----------
function digLeg(L){ if(L < 6 || L > ROUTE.length-2 || dug()[L]) return false;
  dug()[L] = true; S.flags.m7digs = (S.flags.m7digs||0) + 1; st('digs');
  const m = {a:T(ROUTE[L].nm), b:T(ROUTE[L+1].nm)}; log('⛏ ' + fill(U.dugLog, m), 'bad');
  if(!S.flags.m7digSeen){ S.flags.m7digSeen = 1; report('prig@road', U.dugT, fill(U.dug, m), 1); }
  return true; }
function tryDig(){ if(!fwd() || S.pos < 5 || S.flags.m7excav || (S.flags.m7digs||0) >= 3) return;
  if(RNG() >= 0.2 + S.rage/400) return;
  const opts = []; for(let L=Math.max(6, S.pos); L<=ROUTE.length-2; L++) if(!dug()[L] && L !== M7.marchLeg && !(S.flags.m7corr && L === S.flags.m7corr-1)) opts.push(L);
  if(opts.length) digLeg(opts[(RNG()*opts.length)|0]); }
function dugCost(){ return S.fuel >= legFuel() + 8 ? {h:1, fuel:8} : {h:2, fuel:0}; }

// ---------- 5. leak ----------
function doLeak(){ const to = S.pos + 1; ensureStance(to); S.stance[to] = INVERT[S.stance[to]] || S.stance[to]; S.leakNext = to; S.flags.m7leak = 1; st('leak'); }

// ===================== wrappers =====================
const _newState7 = newState;
newState = function(){ const s = _newState7.apply(this, arguments); s.detach = null; s.decoy = null; s.dug = {}; s.leakNext = null; return s; };

const _snap7 = snap;
snap = function(){ if(M7.noSnap) return; return _snap7.apply(this, arguments); };

const _hourTick7 = hourTick;
hourTick = function(){
  if(!S || S.end) return _hourTick7.apply(this, arguments);
  const w0 = S.waves, hadHeli = S.queue.includes('x_heli');
  const r = _hourTick7.apply(this, arguments);
  if(r || S.end) return r;
  if(S.ch2){ S.detach = null; S.decoy = null; return r; }
  try {
    // fake column: the wave that just got queued flies to Kursk instead
    if(S.decoy && S.hour <= S.decoy.until && S.waves > w0 && !hadHeli && S.queue.includes('x_heli')){
      S.queue = S.queue.filter(id => id !== 'x_heli'); S.flags.m7decoyHit = 1; st('diverted');
      const late = RNG() < 0.5; if(late){ S.waves = Math.max(0, S.waves-1); S.flags.skyQuiet = Math.max(S.flags.skyQuiet||0, S.hour+2); }
      S.decoy = null; log('🚁 ' + T(U.divT), 'good'); report('heli', U.divT, T(late ? U.divLate : U.divMiss)); }
    if(S.decoy && S.decoy.expAt != null && S.hour >= S.decoy.expAt){ S.fired.x_m7_exposed = 0; S.flags.m7decoyVia = S.decoy.via; S.decoy = null; if(!S.queue.includes('x_m7_exposed')) S.queue.unshift('x_m7_exposed'); }
    if(S.decoy && S.hour > S.decoy.until) S.decoy = null;
    // advance party
    if(S.detach){ if(S.dir < 0 && !S.detach.amb) rejoinDetach(0.3, U.detRecall); else if(!S.detach.done && S.hour >= S.detach.eta) resolveDetach(); }
    // excavators
    tryDig();
  } catch(e){ console.warn('mech_v7 tick', e); }
  return r; };

const _march7 = march;
march = function(){
  if(!S || S.ch2) return _march7.apply(this, arguments);
  const from = S.pos, to = legTo(), leg = legIdx();
  if(to < 0 || to >= ROUTE.length || !legHours() || S.fuel < legFuel()) return _march7.apply(this, arguments);
  snap(); M7.noSnap = 1; M7.marchLeg = leg; let guard = false;
  try {
    if(S.detach && !S.detach.done && S.detach.target === to && S.dir > 0) resolveDetach();
    if(S.detach && S.detach.ok && S.detach.loot === 'fuel' && S.detach.target === to && !S.burnt[to]){ S.burnt[to] = 'm7'; guard = true; }
    if(dug()[leg]){ const c = dugCost(); S.fuel -= c.fuel; delete dug()[leg]; st('dugMarch'); log('⛏ ' + fill(U.dugPass, {h:c.h}), 'bad');
      for(let k=0;k<c.h;k++) if(hourTick()){ S.forced = 0; return; } }
    _march7.apply(this, arguments);
  } finally { M7.noSnap = 0; M7.marchLeg = -1; if(guard && S.burnt[to] === 'm7') delete S.burnt[to]; }
  if(S.end || S.ch2 || S.pos !== to) return;
  delete dug()[leg];
  if(S.leakNext === to) S.leakNext = null;
  if(S.flags.m7corr === to) S.flags.m7corr = 0;
  if(S.detach && S.detach.target === to && S.detach.done && !S.detach.amb) rejoinDetach(0);
  if(S.dir > 0 && to === 6 && !S.flags.m7lip){ S.flags.m7lip = 1; if(!S.flags.m7excav && S.flags.m7corr !== 7) digLeg(6); }
};

const _arriveBack7 = arriveBack;
arriveBack = function(stc, nm){
  if(S.flags.m7cut && S.pos < S.flags.m7cut && !S.rear[S.pos]){ const l = 200 + Math.round(RNG()*250); S.fighters = Math.max(0, S.fighters - l); S.morale = clamp(S.morale-5,0,100);
    S.flags.shots = (S.flags.shots||0)+1; report('army', U.cutT, fill(U.cut, {n:nm, l:fmt(l)}), 1); log(T(U.cutT) + ' −' + l, 'bad'); S.flags.m7cut = 0; }
  return _arriveBack7.apply(this, arguments); };

const _specials7 = specials;
specials = function(){ const out = _specials7.apply(this, arguments); if(!S || S.ch2) return out;
  try {
    const R = ROUTE[S.pos], to = S.pos + 1, last = to >= ROUTE.length - 1;
    // advance party
    if(fwd() && S.pos >= 1 && to < ROUTE.length){ const busy = !!S.detach, ok = !busy && !last && S.fighters >= 5000;
      out.push({t:U.detT, h:U.detH, fx:{fuel:-6}, ok, why: busy ? T(U.detBusy) : last ? T(U.detEnd) : T(U.detMen),
        fn:()=>{ snap(); S.fired.x_m7_detach = 0; S.queue.unshift('x_m7_detach'); save(); nextEvent(); }}); }
    // fake column
    if(S.pos >= 1){ const cd = S.flags.m7decoyH != null && S.hour - S.flags.m7decoyH < 5, ok = !S.decoy && !cd && S.hype >= 15;
      out.push({t:U.decT, h:U.decH, fx:{hype:-15}, ok, why: S.decoy ? T(U.decOn) : cd ? T(U.decCd) : T(UI.needHype).replace('{n}',15),
        fn:()=>{ snap(); S.fired.x_m7_decoy = 0; S.queue.unshift('x_m7_decoy'); save(); nextEvent(); }}); }
    // governor
    if(fwd() && GOV[R.id] && !S.sp['m7gov'+S.pos]){ const ok = S.rage < 100;
      out.push({t:U.govT, h:U.govH, fx:{}, ok, why:T(U.govWar),
        fn:()=>{ snap(); S.sp['m7gov'+S.pos] = 1; S.fired.x_m7_gov = 0; S.queue.unshift('x_m7_gov'); save(); nextEvent(); }}); }
    // dug leg ahead: sappers / detour
    const leg = legIdx();
    if(S.pos >= 1 && dug()[leg] && legTo() >= 0 && legTo() < ROUTE.length){
      ensureStop(); const okS = S.stop.left >= 1;
      out.push({t:U.sapT, h:U.sapH, fx:{fighters:-100}, ok:okS, why:T(U.sapNo),
        fn:()=>{ snap(); ensureStop(); S.stop.left = Math.max(0, S.stop.left-1); apply({fighters:-100}); delete dug()[leg]; st('sappers');
          log(T(U.sapT), 'good'); report('army', U.sapT, T(U.sapRes)); if(checkLose()) return; save(); nextEvent(); }});
      const okD = S.fuel >= legFuel() + 14;
      out.push({t:U.dtrT, h:U.dtrH, fx:{fuel:-14, morale:-4}, ok:okD, why:T(U.dtrNo),
        fn:()=>{ snap(); apply({fuel:-14, morale:-4}); delete dug()[leg]; st('detour'); log(T(U.dtrT));
          report('prig@road', U.dtrT, T(U.dtrRes)); if(checkLose()) return; save(); nextEvent(); }}); }
    // leak
    if(fwd() && S.pos >= 1 && !last){ const ok = !S.flags.m7leak;
      out.push({t:U.leakT, h:U.leakH, fx:{hype:30, love:-20}, ok, why:T(U.leakUsed),
        fn:()=>{ snap(); S.fired.x_m7_leak = 0; S.queue.unshift('x_m7_leak'); save(); nextEvent(); }}); }
  } catch(e){ console.warn('mech_v7 specials', e); }
  return out; };

// Stop panel: status lines for the trench, the party, the fake column, the corridor and the leak.
const _render7 = render;
render = function(){ const r = _render7.apply(this, arguments);
  try { if(window.__autoplay || !S || S.ch2 || S.end) return r; const A = $('actions'); if(!A || A.querySelector('.m7')) return r;
    const lines = [], hh = h => clock(h).hh;
    if(dug()[legIdx()] && legTo() >= 0 && legTo() < ROUTE.length) lines.push(T(U.dugHere));
    const ahead = Object.keys(dug()).map(Number).filter(L => L !== legIdx() && L >= S.pos).sort((a,b)=>a-b).map(L => T(ROUTE[L].nm) + '-' + T(ROUTE[L+1].nm));
    if(ahead.length) lines.push(fill(U.dugAhead, {l:ahead.join(', ')}));
    if(S.detach && !S.detach.amb){ const m = {m:fmt(S.detach.men), n:T(ROUTE[S.detach.target].nm), t:hh(S.detach.eta)}; lines.push(fill(S.detach.done ? U.detWait : U.detLine, m)); }
    if(S.decoy) lines.push(fill(U.decLine, {t:hh(S.decoy.until)}));
    if(S.flags.m7corr && S.flags.m7corr === S.pos+1) lines.push(fill(U.corrLine, {n:T(ROUTE[S.flags.m7corr].nm)}));
    if(S.leakNext != null && ROUTE[S.leakNext]) lines.push(fill(U.leakLine, {n:T(ROUTE[S.leakNext].nm)}));
    if(lines.length){ const d = document.createElement('div'); d.className = 'adv warn m7'; d.innerHTML = lines.map(l=>`<div>${l}</div>`).join('');
      const sub = A.querySelector('.sub'); if(sub && sub.before) sub.before(d); else A.prepend(d); }
  } catch(e){ console.warn('mech_v7 render', e); }
  return r; };

// ===================== events =====================
const nearestDug = () => { const ks = Object.keys(dug()).map(Number).filter(L => L >= S.pos).sort((a,b)=>a-b); return ks.length ? ks[0] : null; };
const detHint = (men, ru, uk, en) => dyn(()=>ru.replace('{p}', pct(pCity(men))), ()=>uk.replace('{p}', pct(pCity(men))), ()=>en.replace('{p}', pct(pCity(men))));
const nextDepot = () => { const R = ROUTE[S.pos+1]; return !!R && ((R.fuel && !S.burnt[S.pos+1]) || R.gar); };

EVENTS.push(
  // ---- 1. advance party ----
  {id:'x_m7_detach', pic:'army', scene:'hq',
   title:tx(`ОТРЯД ВПЕРЁД`, `ЗАГІН УПЕРЕД`, `ADVANCE PARTY`),
   text:sub(`Уткин разворачивает карту: «До {n} есть просёлок вдоль трассы. Дай людей, будем там раньше всех».`,
            `Уткін розгортає карту: «До {n} є путівець уздовж траси. Дай людей, будемо там раніше за всіх». Путівець позначений тільки на карті 1985 року, зате правильно.`,
            `Utkin unrolls a map: "There's a dirt track along the highway to {n}. Give me men and we get there first. Speedrun strat."`),
   ch:[
    {t:tx(`Тысяча бойцов, взять город`, `Тисяча бійців, узяти місто`, `A thousand men: take the town`),
     h:detHint(1000, `Быстро и тихо. Шанс, что город перейдёт к нам, ~{p}%, иначе хотя бы не помешает. Могут попасть в засаду`,
                     `Швидко й тихо. Шанс, що місто перейде до нас, ~{p}%, інакше хоча б не заважатиме. Можуть потрапити в засідку`,
                     `Quick and quiet. ~{p}% the town joins us, otherwise it probably stays out of the way. Ambush possible`),
     run:()=>{ launchDetach(1000, 'city'); return ''; }},
    {t:tx(`Две тысячи, взять город`, `Дві тисячі, узяти місто`, `Two thousand: take the town`), need:S=>S.fighters >= 6500,
     h:detHint(2000, `Шанс выше, ~{p}%. Но на марше колонна заметно ослабнет`,
                     `Шанс вищий, ~{p}%. Але на марші колона помітно ослабне`,
                     `Better odds, ~{p}%. But the column on the move gets noticeably thinner`),
     run:()=>{ launchDetach(2000, 'city'); return ''; }},
    {t:tx(`Полторы тысячи, к складу`, `Півтори тисячі, до складу`, `Fifteen hundred: grab the depot`), need:()=>nextDepot(),
     h:dyn(()=>`Займут склад до нашего прихода: на нефтебазе: +20 топлива и её не подожгут, на складе гарнизона: 2 ракеты ПВО. Шанс ~${pct(pDepot(1500))}%`,
           ()=>`Займуть склад до нашого приходу: на нафтобазі: +20 пального і її не підпалять, на складі гарнізону: 2 ракети ППО. Шанс ~${pct(pDepot(1500))}%`,
           ()=>`They grab the depot before we arrive: fuel depot means +20 fuel and nobody torches it, garrison depot means 2 MANPADS. ~${pct(pDepot(1500))}% odds`),
     run:()=>{ launchDetach(1500, 'depot'); return ''; }},
    {t:tx(`Передумать`, `Передумати`, `Never mind`), h:tx(`Ничего не теряем`, `Нічого не втрачаємо`, `Nothing lost`)},
   ]},
  {id:'x_m7_ambush', pic:'army', scene:'road',
   title:tx(`ЗАСАДА НА ПРОСЁЛКЕ`, `ЗАСІДКА НА ПУТІВЦІ`, `AMBUSH ON THE BACK ROAD`),
   text:tx(`Отряд на параллельной дороге попал под огонь: Росгвардия ждала у моста. Командир на связи, сзади стреляют.`,
           `Загін на паралельній дорозі потрапив під вогонь: Росгвардія чекала біля мосту. Єдиного на цій дорозі, який вони колись відремонтували.`,
           `The advance party took fire on the side road. Rosgvardia was camping the bridge. The commander's on the radio, gunfire behind him.`),
   ch:[
    {t:tx(`Прорываться к колонне`, `Прориватися до колони`, `Fight through to the column`),
     h:tx(`Отряд вернётся, но потеряет около трети людей`, `Загін повернеться, але втратить близько третини людей`, `They make it back, minus about a third`),
     run:()=>{ const k = 0.28 + RNG()*0.12; S.flags.shots = (S.flags.shots||0)+1; rejoinDetach(k);
       return T(tx(`Отряд вышел к трассе с ранеными на броне. Мост теперь тоже требует ремонта.`, `Загін вийшов до траси з пораненими на броні. Міст тепер теж потребує ремонту. Тобто стоятиме так ще років двадцять.`, `The party reaches the highway with wounded on the armor. The bridge now needs repairs too.`)); }},
    {t:tx(`Бросить технику и уйти лесом`, `Кинути техніку й піти лісом`, `Ditch the trucks, go through the woods`),
     h:tx(`Людей сбережём почти всех. Потеряем грузовики с топливом, бойцы приуныют`, `Людей збережемо майже всіх. Втратимо вантажівки з пальним, бійці занепадуть духом`, `Saves nearly everyone. We lose the fuel trucks and some morale`),
     fx:{fuel:-10, morale:-6}, run:()=>{ rejoinDetach(0.05);
       return T(tx(`Росгвардия рапортует о захвате колонны мятежников. Колонна это четыре «Урала» без солярки.`, `Росгвардія рапортує про захоплення колони заколотників. Колона це чотири «Урали» без солярки. Нагороди вже виписують.`, `Rosgvardia reports capturing a rebel column. The column is four empty trucks. Medals are already being handed out.`)); }},
    {t:tx(`Попросить местных спрятать`, `Попросити місцевих сховати`, `Ask locals to hide them`), need:S=>S.love >= 45,
     h:tx(`Народ за нас, разведут по дворам. Поддержка потратится`, `Народ за нас, розведуть по дворах. Підтримка витратиться`, `The people are with us: they'll hide the guys in their yards. Spends support`),
     fx:{love:-12}, run:()=>{ rejoinDetach(0.1);
       return T(tx(`Бойцов разводят по дворам и бане. К утру они возвращаются с соленьями и номерами телефонов.`, `Бійців розводять по дворах і лазнях. До ранку вони повертаються із соліннями й номерами телефонів.`, `The locals stash the men in yards and a sauna. By morning they're back with pickles and phone numbers.`)); }},
   ]},
  // ---- 2. fake column ----
  {id:'x_m7_decoy', pic:'prig@phone', scene:'hq',
   title:tx(`ЛОЖНАЯ КОЛОННА`, `ФАЛЬШИВА КОЛОНА`, `FAKE COLUMN`),
   text:tx(`Губа: «Нужно видео колонны, которая едет на Курск. Колонна не нужна. Нужно видео».`,
           `Губа: «Потрібне відео колони, що їде на Курськ. Колона не потрібна. Потрібне відео». У Москві так і воюють, тож має спрацювати.`,
           `Guba: "We need footage of a column heading to Kursk. We don't need a column. Just footage."`),
   ch:[
    {t:tx(`Разогнать через Telegram-каналы`, `Розігнати через Telegram-канали`, `Push it through Telegram channels`),
     h:tx(`Следующая волна вертолётов уйдёт на Курск или опоздает. Шанс разоблачения ~35%`, `Наступна хвиля гелікоптерів піде на Курськ або запізниться. Шанс викриття ~35%`, `The next helicopter wave goes to Kursk or shows up late. ~35% chance it gets debunked`),
     fx:{hype:-15}, run:()=>{ postDecoy('tg', 0.35);
       return T(tx(`Через час «колонна на Курской трассе» в каждом втором канале. В остальных, что вы уже в Курске и пьёте чай с губернатором.`,
         `За годину «колона на Курській трасі» в кожному другому каналі. В інших, що ви вже в Курську, а губернатор утік. Губернатори в них тікають швидше за новини.`,
         `An hour later "column on the Kursk highway" is in every other channel. The rest say you're already in Kursk having tea with the governor.`)); }},
    {t:tx(`Попросить «Ахмат» снять ролик`, `Попросити «Ахмат» зняти ролик`, `Ask Akhmat to shoot it`),
     h:dyn(()=>`Лучшие операторы в армии: разоблачат реже, ~${S.flags.called_kadyrov?10:15}%. Но хайп уйдёт им`,
           ()=>`Найкращі оператори в армії: викриють рідше, ~${S.flags.called_kadyrov?10:15}%. Але хайп піде їм`,
           ()=>`Best camera crew in the army: lower debunk risk, ~${S.flags.called_kadyrov?10:15}%. But they take the hype`),
     fx:{hype:-25}, run:()=>{ postDecoy('akhmat', S.flags.called_kadyrov ? 0.1 : 0.15);
       return T(tx(`Через сорок минут готов ролик: колонна на закате, флаги, дрон, указатель «Курск». Колонна их, указатель тоже.`,
         `За сорок хвилин готовий ролик: колона на заході сонця, прапори, дрон, вказівник «Курськ». Знімали біля Грозного, у них усе фронтове знімають біля Грозного.`,
         `Forty minutes later: column at sunset, flags, drone shot, a road sign saying "Kursk". Their column. Their sign. Peak cinema.`)); }},
    {t:tx(`Не надо`, `Не треба`, `Skip it`), h:tx(`Ничего не теряем`, `Нічого не втрачаємо`, `Nothing lost`)},
   ]},
  {id:'x_m7_exposed', pic:'tv', scene:'hq',
   title:tx(`ФЕЙК РАЗОБЛАЧЁН`, `ФЕЙК ВИКРИТО`, `FAKE DEBUNKED`),
   text:tx(`Военкоры сверили номера на видео: эти машины в Курск не ехали, они там стоят с прошлого года. Минобороны впервые за сутки чему-то радуется.`,
           `Воєнкори звірили номери на відео: ці машини в Курськ не їхали, вони там стоять із минулого року. Міноборони вперше за добу щось виявило.`,
           `Milbloggers matched the plates: those trucks never drove to Kursk, they've been parked there since last year. The Defense Ministry is happy for the first time today.`),
   ch:[
    {t:tx(`Заявить, что это была проверка Минобороны`, `Заявити, що це була перевірка Міноборони`, `Say it was a test of the Defense Ministry`),
     h:tx(`Шум в сети, народ почти поверит. Кремль разозлится`, `Галас у мережі, народ майже повірить. Кремль розлютиться`, `Buzz, people half-believe it. The Kremlin gets angrier`),
     fx:{hype:8, rage:8, love:-5}, res:tx(`«Проверку Минобороны провалило: на фейк отреагировали за сорок минут, на настоящую колонну, за сутки».`, `«Перевірку Міноборони провалило: на фейк зреагували за сорок хвилин, на справжню колону, за добу».`, `"The ministry failed the test: forty minutes to react to a fake column, a full day for the real one."`)},
    {t:tx(`Промолчать`, `Промовчати`, `Say nothing`),
     h:tx(`Тише, но народ перестанет верить`, `Тихіше, але народ перестане вірити`, `Quieter, but people stop believing`),
     fx:{love:-12, rage:4}, res:tx(`Вы молчите. За вас говорят все остальные.`, `Ви мовчите. За вас говорять усі інші.`, `You stay silent. Everyone else talks for you.`)},
    {t:tx(`Свалить на «Ахмат»`, `Звалити на «Ахмат»`, `Blame Akhmat`), need:S=>S.flags.m7decoyVia === 'akhmat',
     h:tx(`Народ поверит, но Грозный обидится и расскажет Кремлю подробности`, `Народ повірить, але Грозний образиться й розповість Кремлю подробиці`, `People buy it, but Grozny gets offended and tells the Kremlin everything`),
     fx:{love:-3, rage:12}, res:tx(`«Ахмат» выпускает опровержение. Снято на закате, с дрона, под музыку.`, `«Ахмат» випускає спростування. Знято на заході сонця, з дрона, під музику.`, `Akhmat posts a rebuttal. Shot at sunset, drone angle, with music.`)},
   ]},
  // ---- 3. governor ----
  {id:'x_m7_gov', pic:'prig@phone', scene:'hq',
   title:tx(`ЗЕЛЁНЫЙ КОРИДОР`, `ЗЕЛЕНИЙ КОРИДОР`, `GREEN CORRIDOR`),
   text:sub(`{c}: губернатор согласен на встречу в придорожном кафе. Пришёл без охраны, без галстука и без фамилии.`,
            `{c}: губернатор згоден на зустріч у придорожньому кафе. Прийшов без охорони, без краватки й без прізвища. Портрет із кабінету про всяк випадок теж зняв.`,
            `{c}: the governor agrees to meet at a roadside café. No security, no tie, no last name.`),
   ch:[
    {t:tx(`Оставить бойцов «охранять» обладминистрацию`, `Залишити бійців «охороняти» обладміністрацію`, `Leave men to "guard" the governor's office`),
     h:dyn(()=>`У губернатора будет алиби: «захвачен». Потеряем ${fmt(Math.round(500*govK()))} бойцов, дорога до ${nmAt(S.pos+1,'ru')} открыта`,
           ()=>`Губернатор матиме алібі: «захоплений». Втратимо ${fmt(Math.round(500*govK()))} бійців, дорога до ${nmAt(S.pos+1,'uk')} відкрита`,
           ()=>`He gets an alibi: "taken hostage". We lose ${fmt(Math.round(500*govK()))} men, the road to ${nmAt(S.pos+1,'en')} is open`),
     run:()=>{ S.fighters = Math.max(0, S.fighters - Math.round(500*govK())); grantCorridor();
       return T(tx(`Губернатор звонит в Москву из собственного кабинета и докладывает, что захвачен. Ваши бойцы приносят ему чай.`,
         `Губернатор дзвонить у Москву з власного кабінету й доповідає, що його захопили. Голос щиро наляканий. Тренувався.`,
         `The governor calls Moscow from his own office to report he's been taken hostage. Your guys bring him tea.`)); }},
    {t:tx(`Обойти город по окружной`, `Обійти місто окружною`, `Skirt the town on the ring road`),
     h:dyn(()=>`Без танков на площади губернатору не стыдно. Уйдёт ${Math.round(12*govK())} топлива, дорога открыта`,
           ()=>`Без танків на площі губернаторові не соромно. Піде ${Math.round(12*govK())} пального, дорога відкрита`,
           ()=>`No tanks on his main square, no embarrassment. Costs ${Math.round(12*govK())} fuel, road open`),
     run:()=>{ apply({fuel:-Math.round(12*govK())}); grantCorridor();
       return T(tx(`Колонна идёт по окружной. Губернатор в это время перерезает ленточку на новой остановке, в эфире всё спокойно.`,
         `Колона йде окружною. Губернатор тим часом перерізає стрічку на новій зупинці. У них це головна подія року, навіть із колоною.`,
         `The column takes the bypass. Meanwhile the governor cuts a ribbon at a new bus stop. Live on air. Totally normal day.`)); }},
    {t:tx(`Не упоминать его область в Telegram`, `Не згадувати його область у Telegram`, `Keep his region out of your Telegram`),
     h:dyn(()=>`Никаких видео отсюда. Хайп −${Math.round(20*govK())}, дорога открыта`, ()=>`Жодних відео звідси. Хайп −${Math.round(20*govK())}, дорога відкрита`, ()=>`No videos from here. Hype −${Math.round(20*govK())}, road open`),
     run:()=>{ S.hype = clamp(S.hype - Math.round(20*govK()), 0, 100); grantCorridor();
       return T(tx(`В вашем канале, ни слова о его области. В его канале, сенокос и прогноз погоды. Обе стороны держат слово.`,
         `У вашому каналі, ані слова про його область. У його каналі, сінокіс і прогноз погоди. Обидві сторони тримають слово, що для них рідкість.`,
         `Your channel: nothing about his region. His channel: hay harvest and the weather. Both sides keep their word. Wholesome.`)); }},
    {t:tx(`Ничего не давать`, `Нічого не давати`, `Give him nothing`),
     h:tx(`Сэкономим. Но его ОМОН встанет у нас за спиной: отступать станет опаснее, заслон позади могут снять`,
          `Заощадимо. Але його ОМОН стане в нас за спиною: відступати стане небезпечніше, заслін позаду можуть зняти`,
          `We save. But his riot police set up behind us: retreat gets riskier, a rear guard may get knocked out`),
     run:()=>{ const extra = refuseGov();
       return T(tx(`Губернатор допивает кофе и уходит. Через час Губа докладывает: позади колонны областной ОМОН и грузовики с песком.`,
         `Губернатор допиває каву й іде. За годину Губа доповідає: позаду колони обласний ОМОН і вантажівки з піском. Проти колони він сміливий, коли вона вже проїхала.`,
         `The governor finishes his coffee and leaves. An hour later Guba reports regional riot police and sand trucks behind the column.`)) + (extra ? '\n\n' + extra : ''); }},
   ]},
  // ---- 5. leak ----
  {id:'x_m7_leak', pic:'phone', scene:'hq',
   title:tx(`СЛИВ`, `ЗЛИВ`, `THE LEAK`),
   text:tx(`У вас переписка из чата Минобороны: где снаряды, кто их продал и почему в отчёте их больше, чем на складе. Опубликовать?`,
           `У вас листування з чату Міноборони: де снаряди, хто їх продав і чому у звіті їх більше, ніж на складі. У них ці три питання, одне.`,
           `You've got the Defense Ministry group chat: where the shells went, who sold them, and why the report lists more than the warehouse. Post it?`),
   ch:[
    {t:tx(`Выложить всё`, `Викласти все`, `Post everything`),
     h:sub(`Шум до небес, народ испугается. {n} поведёт себя наоборот: дружелюбные закроются, враждебные сдадутся`,
           `Галас до неба, народ злякається. {n} поведеться навпаки: привітні зачиняться, ворожі здадуться`,
           `Buzz through the roof, people get scared. {n} flips: friendly turns hostile, hostile folds`),
     fx:{hype:30, love:-20}, run:()=>{ doLeak();
       return T(tx(`Через десять минут чат читает вся страна. Через пятнадцать из него выходят все участники. Снарядов от этого не прибавилось.`,
         `За десять хвилин чат читає вся країна. За п'ятнадцять із нього виходять усі учасники. Снарядів від цього не побільшало.`,
         `Ten minutes later the whole country has read it. Fifteen minutes later everyone has left the group. Still no shells.`)); }},
    {t:tx(`Придержать на потом`, `Притримати на потім`, `Save it for later`), h:tx(`Ничего не теряем, слив останется в запасе`, `Нічого не втрачаємо, злив лишиться в запасі`, `Nothing lost, the leak stays in your pocket`)},
   ]},

  // ---- random follow-ups ----
  {id:'m7_gov_double', w:4, cond:S=>fwd() && S.flags.m7corr && S.flags.m7corr === S.pos+1, pic:'prig@phone',
   title:tx(`ГУБЕРНАТОР ПЕРЕДУМАЛ`, `ГУБЕРНАТОР ПЕРЕДУМАВ`, `THE GOVERNOR FLIPPED`),
   text:tx(`Губа: «Губернатор отчитался в Москву, что лично перекрыл трассу. На трассе грузовики с песком. Коридор, видимо, был в другую сторону».`,
           `Губа: «Губернатор відзвітував у Москву, що особисто перекрив трасу. На трасі вантажівки з піском. Коридор, мабуть, був в інший бік». Губернатори там двоканальні: один канал для вас, другий для Кремля.`,
           `Guba: "The governor told Moscow he personally sealed the highway. There are sand trucks on it. The corridor apparently runs the other way."`),
   ch:[
    {t:tx(`Позвонить и напомнить про уговор`, `Подзвонити й нагадати про домовленість`, `Call and remind him of the deal`),
     h:dyn(()=>`Шанс, что вспомнит, ~${pct(0.35+S.love/250)}%. Иначе впереди блокпост`, ()=>`Шанс, що згадає, ~${pct(0.35+S.love/250)}%. Інакше попереду блокпост`, ()=>`~${pct(0.35+S.love/250)}% he remembers. Otherwise there's a checkpoint ahead`),
     run:()=>{ if(RNG() < 0.35 + S.love/250) return T(tx(`Губернатор вспоминает. Грузовики с песком уезжают «на плановый ремонт».`, `Губернатор згадує. Вантажівки з піском їдуть «на плановий ремонт».`, `He remembers. The sand trucks leave for "scheduled maintenance".`));
       S.stance[S.pos+1] = 'block'; S.flags.m7corr = 0; return T(tx(`Абонент недоступен. Впереди блокпост.`, `Абонент недоступний. Попереду блокпост.`, `The number is unavailable. Checkpoint ahead.`)); }},
    {t:tx(`Слить его голосовое из кафе`, `Злити його голосове з кафе`, `Leak his voice note from the café`),
     h:tx(`Он сразу всё вспомнит. Кремль узнает, как торгуются губернаторы, и разозлится`, `Він одразу все згадає. Кремль дізнається, як торгуються губернатори, і розлютиться`, `He'll remember instantly. The Kremlin learns how governors bargain and gets angrier`),
     fx:{rage:10, hype:8}, res:tx(`Через пять минут песок убирают. Через десять губернатор объясняет в эфире, что голос сгенерирован.`, `За п'ять хвилин пісок прибирають. За десять губернатор пояснює в ефірі, що голос згенерований.`, `Five minutes later the sand is gone. Ten minutes later he's on air explaining the voice was AI.`)},
    {t:tx(`Махнуть рукой`, `Махнути рукою`, `Let it go`),
     h:tx(`Ни шума, ни злости. Впереди будет блокпост`, `Ні галасу, ні злості. Попереду буде блокпост`, `No buzz, no fury. Checkpoint ahead`),
     run:()=>{ S.stance[S.pos+1] = 'block'; S.flags.m7corr = 0; return ''; }},
   ]},
  {id:'m7_gov_video', w:3, cond:S=>!S.ch2 && S.flags.m7refused, pic:'tv',
   title:tx(`ОБРАЩЕНИЕ ГУБЕРНАТОРА`, `ЗВЕРНЕННЯ ГУБЕРНАТОРА`, `THE GOVERNOR'S ADDRESS`),
   text:tx(`Губернатор, которому вы отказали, записал обращение: «Ситуация под контролем». За его спиной, упакованные коробки.`,
           `Губернатор, якому ви відмовили, записав звернення: «Ситуація під контролем». За його спиною, запаковані коробки. Контроль у них завжди з речами напоготові.`,
           `The governor you stiffed posted an address: "The situation is under control." Behind him: packed moving boxes.`),
   ch:[
    {t:tx(`Разослать с коробками крупным планом`, `Розіслати з коробками великим планом`, `Repost it, zoomed in on the boxes`),
     h:tx(`Посмеются все, кроме Кремля`, `Посміються всі, крім Кремля`, `Everyone laughs except the Kremlin`), fx:{hype:10, rage:5},
     res:tx(`Коробки набирают больше просмотров, чем губернатор за весь срок.`, `Коробки набирають більше переглядів, ніж губернатор за весь термін.`, `The boxes get more views than the governor's entire term.`)},
    {t:tx(`Вернуться к торгу`, `Повернутися до торгу`, `Reopen the bargain`),
     h:tx(`Его ОМОН уйдёт из-за нашей спины. Заплатим топливом`, `Його ОМОН піде з-за нашої спини. Заплатимо пальним`, `His riot police leave our rear. We pay in fuel`), fx:{fuel:-10},
     run:()=>{ S.flags.m7cut = 0; return T(tx(`Губернатор берёт солярку и объявляет, что ОМОН «выполнил задачу». Какую, не уточняет.`, `Губернатор бере солярку й оголошує, що ОМОН «виконав завдання». Яке, не уточнює.`, `He takes the diesel and announces his riot police "completed their mission". Which one, he doesn't say.`)); }},
    {t:tx(`Не отвечать`, `Не відповідати`, `Ignore it`),
     h:tx(`Бойцы оценят выдержку. Заслон останется`, `Бійці оцінять витримку. Заслін лишиться`, `The men like the composure. The roadblock stays`), fx:{morale:4}},
   ]},
  {id:'m7_dig_bribe', w:4, cond:S=>fwd() && nearestDug() != null && !S.flags.m7excav, pic:'phone',
   title:tx(`ЭКСКАВАТОРЩИК НА СВЯЗИ`, `ЕКСКАВАТОРНИК НА ЗВ'ЯЗКУ`, `THE EXCAVATOR GUY CALLS`),
   text:tx(`Звонит экскаваторщик из областного дорожного управления. Готов «сломаться» до утра. Ковш, говорит, импортный, запчастей нет, санкции.`,
           `Дзвонить екскаваторник з обласного дорожнього управління. Готовий «зламатися» до ранку. Ківш, каже, імпортний, запчастин немає, санкції. Ламається він тому легко й правдоподібно.`,
           `An excavator operator from the regional road service calls. He's willing to "break down" till morning. Imported bucket, he says. No spare parts. Sanctions.`),
   ch:[
    {t:tx(`Заплатить соляркой`, `Заплатити соляркою`, `Pay him in diesel`),
     h:tx(`Ближайший перекоп засыплют, новых больше не будет`, `Найближчий перекоп засиплють, нових більше не буде`, `The nearest trench gets filled and no new ones get dug`), fx:{fuel:-8},
     run:()=>{ const L = nearestDug(); if(L != null) delete dug()[L]; S.flags.m7excav = 1;
       return T(tx(`Через полчаса по рации: «Экскаватор сломался. Окончательно. Вместе с соседним».`, `За пів години по рації: «Екскаватор зламався. Остаточно. Разом із сусіднім».`, `Half an hour later on the radio: "Excavator's broken. For good. The one next to it too."`)); }},
    {t:tx(`Позвать в колонну вместе с машиной`, `Покликати до колони разом із машиною`, `Recruit him, machine and all`),
     h:tx(`Сам засыплет один ров, в сети шум. Кремль узнает, что даже дорожники с нами`, `Сам засипле один рів, у мережі галас. Кремль дізнається, що навіть дорожники з нами`, `He fills one trench himself, the internet loves it. The Kremlin learns even road crews are with us`),
     fx:{hype:8, rage:5}, run:()=>{ const L = nearestDug(); if(L != null) delete dug()[L];
       return T(tx(`Экскаватор пристраивается в хвост колонны. Водитель просит записать его как тяжёлую технику.`, `Екскаватор прилаштовується в хвіст колони. Водій просить записати його як важку техніку. Він найважча техніка в області, що працює.`, `The excavator joins the tail of the column. The driver asks to be listed as heavy armor.`)); }},
    {t:tx(`Отказать`, `Відмовити`, `Turn him down`),
     h:tx(`Сэкономим, перекопы останутся`, `Заощадимо, перекопи залишаться`, `Saves resources, the trenches stay`), fx:{morale:2},
     res:tx(`Через час он звонит конкурентам из Минобороны с тем же предложением.`, `За годину він дзвонить конкурентам із Міноборони з тією самою пропозицією.`, `An hour later he calls the Defense Ministry with the same offer.`)},
   ]},
  {id:'m7_dig_tg', w:3, cond:S=>!S.ch2 && (S.flags.m7digs||0) >= 2, pic:'phone',
   title:tx(`М-4: ДО И ПОСЛЕ`, `М-4: ДО І ПІСЛЯ`, `M4: BEFORE AND AFTER`),
   text:tx(`В Telegram сравнивают фото трассы до вашего марша и после. Колонна асфальт не тронула, его разобрали свои.`,
           `У Telegram порівнюють фото траси до вашого маршу й після. Колона асфальт не зачепила, його розібрали свої. Найефективніша оборона Росії, проти власних доріг.`,
           `Telegram is posting before-and-after shots of the M4. The column didn't touch the asphalt. The government did.`),
   ch:[
    {t:tx(`Записать аудио на фоне рва`, `Записати аудіо на тлі рову`, `Record a rant in front of the trench`),
     h:tx(`Шум в сети, Кремль злее`, `Галас у мережі, Кремль лютіший`, `Buzz up, Kremlin angrier`), fx:{hype:10, rage:4},
     res:tx(`«Снарядов нет, зато экскаваторов, на каждом километре». Аудио расходится за час.`, `«Снарядів немає, зате екскаватори, на кожному кілометрі». Аудіо розходиться за годину.`, `"No shells, but an excavator every kilometer." The voice note goes viral within the hour.`)},
    {t:tx(`Пообещать отремонтировать М-4 после победы`, `Пообіцяти відремонтувати М-4 після перемоги`, `Promise to fix the M4 after you win`),
     h:tx(`Народ поверит. Бойцам это не нравится: они не дорожники`, `Народ повірить. Бійцям це не до вподоби: вони не дорожники`, `People believe it. The men don't love it: they're not road crew`), fx:{love:8, morale:-4},
     res:tx(`Комментарии под обещанием, самые добрые за сутки. Половина, от дальнобойщиков.`, `Коментарі під обіцянкою, найдобріші за добу. Половина, від далекобійників.`, `The comments are the nicest all day. Half of them are from truckers.`)},
   ]},
  {id:'m7_leak_peskov', w:4, cond:S=>!S.ch2 && S.flags.m7leak, pic:'peskov',
   title:tx(`ПЕСКОВ О СЛИВЕ`, `ПЄСКОВ ПРО ЗЛИВ`, `PESKOV ON THE LEAK`),
   text:tx(`Песков: «Переписку не видел, комментировать не буду, это фейк, и её участники уже наказаны».`,
           `Пєсков: «Листування не бачив, коментувати не буду, це фейк, і його учасників уже покарано». Усе в одному реченні, профі.`,
           `Peskov: "I haven't seen the chat, I won't comment, it's fake, and the participants have been punished."`),
   ch:[
    {t:tx(`Выложить вторую часть`, `Викласти другу частину`, `Drop part two`),
     h:tx(`Ещё больше шума. Кремль озвереет`, `Ще більше галасу. Кремль озвіріє`, `Even more buzz. The Kremlin goes feral`), fx:{hype:12, rage:10},
     res:tx(`Во второй части, чат, где обсуждают первую часть.`, `У другій частині, чат, де обговорюють першу частину.`, `Part two is the group chat discussing part one.`)},
    {t:tx(`Поблагодарить Пескова за подтверждение`, `Подякувати Пєскову за підтвердження`, `Thank Peskov for confirming it`),
     h:tx(`Народу понравится. Кремлю, меньше`, `Народу сподобається. Кремлю, менше`, `People enjoy it. The Kremlin, less so`), fx:{love:6, hype:5, rage:4},
     res:tx(`«Спасибо, Дмитрий Сергеевич. Участники наказаны, значит, участники были».`, `«Дякую, Дмитре Сергійовичу. Учасників покарано, отже, учасники були».`, `"Thanks, Dmitry. If they've been punished, they existed."`)},
    {t:tx(`Промолчать`, `Промовчати`, `Stay quiet`),
     h:tx(`Кремль чуть остынет, о нас поговорят меньше`, `Кремль трохи охолоне, про нас говоритимуть менше`, `The Kremlin cools a bit, we fade a little`), fx:{rage:-6, hype:-5}},
   ]},
  {id:'m7_det_hero', w:3, cond:S=>!S.ch2 && S.flags.m7detWin, pic:'army',
   title:tx(`КОМАНДИР ОТРЯДА В КАДРЕ`, `КОМАНДИР ЗАГОНУ В КАДРІ`, `THE PARTY LEADER GOES VIRAL`),
   text:tx(`Командир передового отряда записал видео из взятого города. Вас в кадре нет. Просмотров у него больше.`,
           `Командир передового загону записав відео з узятого міста. Вас у кадрі немає. Переглядів у нього більше. Росіяни люблять того, хто приїхав першим.`,
           `The advance party leader posted a video from the town he took. You're not in it. He's got more views than you.`),
   ch:[
    {t:tx(`Наградить перед строем`, `Нагородити перед строєм`, `Decorate him in front of the ranks`),
     h:tx(`Бойцы воспрянут. Слава достанется ему`, `Бійці збадьоряться. Слава дістанеться йому`, `Morale up. He gets the glory`), fx:{morale:10, hype:-6},
     res:tx(`Медаль нашлась в бардачке. Командир плачет на камеру. Уже второе видео.`, `Медаль знайшлася в бардачку. Командир плаче на камеру. Уже друге відео.`, `A medal turns up in the glovebox. He cries on camera. That's video number two.`)},
    {t:tx(`Попросить удалить`, `Попросити видалити`, `Ask him to delete it`),
     h:tx(`Внимание останется за вами, бойцы обидятся`, `Увага лишиться за вами, бійці образяться`, `The spotlight stays yours, the men get sore`), fx:{hype:6, morale:-6},
     res:tx(`Видео удалено. Его копии, нет.`, `Відео видалено. Його копії, ні.`, `The video is deleted. The reposts aren't.`)},
    {t:tx(`Записать совместное обращение`, `Записати спільне звернення`, `Record a joint address`),
     h:tx(`Шум в сети и народ доволен. Кремлю два лица хуже одного`, `Галас у мережі й народ задоволений. Кремлю два обличчя гірше за одне`, `Buzz and public love. The Kremlin hates two faces more than one`), fx:{hype:6, love:4, rage:6},
     res:tx(`Два человека, один флаг, ноль сценария. Получилось лучше, чем у федеральных каналов.`, `Дві людини, один прапор, нуль сценарію. Вийшло краще, ніж у федеральних каналів.`, `Two guys, one flag, zero script. Better production value than state TV.`)},
   ]},
  {id:'m7_decoy_kursk', w:5, cond:S=>!S.ch2 && S.decoy && S.hour <= S.decoy.until, pic:'tv',
   title:tx(`КУРСК ГОТОВИТСЯ`, `КУРСЬК ГОТУЄТЬСЯ`, `KURSK BRACES`),
   text:tx(`Курский губернатор вышел в эфир: колонны в области нет, жителям рекомендовано сохранять спокойствие. Жители выходят к трассе с цветами, на всякий случай.`,
           `Курський губернатор вийшов в ефір: колони в області немає, жителям рекомендовано зберігати спокій. Жителі виходять до траси з квітами, про всяк випадок. Звикли зустрічати будь-кого.`,
           `Kursk's governor goes live: there is no column in the region, stay calm. Residents line the highway with flowers anyway. Just in case.`),
   ch:[
    {t:tx(`Подыграть: «Курск, ждите!»`, `Підіграти: «Курськ, чекайте!»`, `Play along: "Kursk, we're coming!"`),
     h:tx(`Слух проживёт на два часа дольше. Кремль злее`, `Чутка проживе на дві години довше. Кремль лютіший`, `The rumor lasts two more hours. Kremlin angrier`), fx:{hype:6, rage:4},
     run:()=>{ if(S.decoy) S.decoy.until += 2; return ''; },
     res:tx(`Курск закрывает школы на понедельник. Понедельник, воскресенье.`, `Курськ закриває школи на понеділок. Понеділок, неділя.`, `Kursk closes schools for Monday. Monday is a Sunday.`)},
    {t:tx(`Отправить туда пару машин для достоверности`, `Відправити туди кілька машин для достовірності`, `Send a couple of trucks there for realism`),
     h:tx(`Фейк станет почти правдой, разоблачить не смогут. Потеряем людей и топливо`, `Фейк стане майже правдою, викрити не зможуть. Втратимо людей і пальне`, `The fake becomes almost true, nobody can debunk it. Costs men and fuel`), fx:{fuel:-8, fighters:-100},
     run:()=>{ if(S.decoy) S.decoy.expAt = null; return ''; },
     res:tx(`Два «Урала» с флагами проезжают Курскую трассу. Цветы достаются им.`, `Два «Урали» з прапорами проїжджають Курською трасою. Квіти дістаються їм.`, `Two trucks with flags roll down the Kursk highway. They get the flowers.`)},
    {t:tx(`Не вмешиваться`, `Не втручатися`, `Stay out of it`),
     h:tx(`Ничего не меняется, бойцы посмеются`, `Нічого не змінюється, бійці посміються`, `Nothing changes, the men get a laugh`), fx:{morale:3}},
   ]},
  {id:'m7_decoy_mod', w:4, cond:S=>!S.ch2 && S.flags.m7decoyHit, pic:'shoigu',
   title:tx(`УДАР ПО КОЛОННЕ`, `УДАР ПО КОЛОНІ`, `"STRIKE ON THE COLUMN"`),
   text:tx(`Минобороны сообщает об ударе по колонне мятежников на Курской трассе. Колонна мятежников в это время стоит в очереди на заправку.`,
           `Міноборони повідомляє про удар по колоні заколотників на Курській трасі. Колона заколотників тим часом стоїть у черзі на заправку. Звіт про перемогу в них завжди швидший за перемогу.`,
           `The Defense Ministry reports a strike on the rebel column on the Kursk highway. The rebel column is currently in line at a gas station.`),
   ch:[
    {t:tx(`Выложить селфи с заправки`, `Викласти селфі з заправки`, `Post a selfie from the gas station`),
     h:tx(`Шум и народная любовь. Кремль поймёт, что его обманули`, `Галас і народна любов. Кремль зрозуміє, що його обдурили`, `Buzz and love. The Kremlin realizes it got played`), fx:{hype:12, love:4, rage:8},
     res:tx(`Селфи с хот-догом набирает миллион за час. Минобороны удаляет новость.`, `Селфі з хот-догом набирає мільйон за годину. Міноборони видаляє новину.`, `The hot-dog selfie hits a million views in an hour. The ministry deletes its post.`)},
    {t:tx(`Пусть верят`, `Нехай вірять`, `Let them believe it`),
     h:tx(`Кремль решит, что дело сделано, и остынет. Шума не будет`, `Кремль вирішить, що справу зроблено, і охолоне. Галасу не буде`, `The Kremlin thinks the job's done and cools off. No buzz`), fx:{rage:-8, hype:-4},
     res:tx(`Вечером по телевизору показывают, как вас уничтожили. Бойцы смотрят с интересом.`, `Увечері по телевізору показують, як вас знищили. Бійці дивляться з цікавістю.`, `Evening news shows your destruction. The men watch with interest.`)},
   ]},
);
})();
