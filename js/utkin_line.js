// ===================== Utkin's storyline: trust, «Совет Уткина», his own way =====================
// Trust meters: S.utk (Utkin, field commander) and S.guba (Лёша «Губа», chief of staff), 0..100, start 50/50.
// Hooks wrapped: newState, specials (adds «Совет Уткина»), march (night run / strike group), turnBack,
//   queueEvents (queues key ut_* events), rHold (Utkin's counterattack / return during a defense),
//   leverage (+ hostages / Guba's line), render (trust meter appended to .adv.utk), utkinLine (trust-aware lines).
// Flags set: utNight, utGrp, utHostage, utIl22, utPlan, utRift, utGone, utGoneH, utGoneN, utArrest, utAlly,
//   utDisown, utBack, utGubaLine, utBothLow. Endings: utnight (win), gubadeal (neu), utmutiny (lose).
// x_ut_* = Utkin's plans, queued only from the «Совет Уткина» special. ut_* = story events.
(function(){
if(typeof EVENTS === 'undefined' || typeof ROUTE === 'undefined') return;

Object.assign(UI, {
  utlAdvT: tx(`Выслушать штаб`, `Вислухати штаб`, `Hear out the staff`),
  utlGone: tx(`Уткин ушёл со своими`, `Уткін пішов зі своїми`, `Utkin walked off with his men`),
  utlMute: tx(`Уткин молчит: не верит вам`, `Уткін мовчить: не вірить вам`, `Utkin's not talking: he doesn't trust you`),
  utlTr:   tx(`доверие`, `довіра`, `trust`),
});
const utlPic = () => (typeof hasPic === 'function' && hasPic('utkin')) ? 'utkin' : 'army';
const utlInit = s => { s = s || S; if(!s) return; if(s.utk == null) s.utk = 50; if(s.guba == null) s.guba = 50; };
const utlT = (du, ds) => { utlInit(); S.utk = clamp(S.utk + (du||0), 0, 100); S.guba = clamp(S.guba + (ds||0), 0, 100); };
const utlNight = () => { const hh = (START_HOUR + S.hour) % 24; return hh >= 22 || hh < 5; };
const fwd = S => S.dir > 0 && !S.ch2;
const bal = S => S.utk >= 30 && S.utk <= 70 && S.guba >= 30 && S.guba <= 70;
const here = S => !S.flags.utGone;
const quiet = h => { S.flags.skyQuiet = Math.max(S.flags.skyQuiet||0, S.hour + h); };
const nxt = () => S.pos + (S.dir||1);
const nmAt = (i, l) => { const R = ROUTE[i]; return R ? (R.nm[l] || R.nm.ru) : ''; };
// {x} = next stop, {n} = Utkin's loyalists
const loyal = () => S.flags.utGoneN || Math.round(clamp(S.fighters*0.18, 600, 2000)/50)*50;
const dy = (ru, uk, en) => { const r = (s, l) => s.replace(/\{x\}/g, () => S ? nmAt(nxt(), l) : '').replace(/\{n\}/g, () => S ? fmt(loyal()) : '');
  return {get ru(){ return r(ru,'ru'); }, get uk(){ return r(uk,'uk'); }, get en(){ return r(en,'en'); }}; };
const W = {up:tx(`Уткин оценит`,`Уткін оцінить`,`Utkin approves`), dn:tx(`Уткин запомнит`,`Уткін запам'ятає`,`Utkin won't forget`),
  gup:tx(`Губа одобрит`,`Губа схвалить`,`Guba approves`), gdn:tx(`Губа будет против`,`Губа буде проти`,`Guba objects`)};
// choice wrapper: trust change + words about it appended to the hint
function C(c, du, ds){ const tags = []; if(du >= 5) tags.push(W.up); else if(du <= -5) tags.push(W.dn); if(ds >= 5) tags.push(W.gup); else if(ds <= -5) tags.push(W.gdn);
  const h0 = c.h, j = L => [h0 ? (h0[L] || h0.ru) : ''].concat(tags.map(t=>t[L])).filter(Boolean).join('. ');
  const r0 = c.run; return Object.assign({}, c, {h:{get ru(){ return j('ru'); }, get uk(){ return j('uk'); }, get en(){ return j('en'); }},
    run:()=>{ utlT(du, ds); return r0 ? r0() : ''; }}); }
const chance = (p, ok, bad) => RNG() < p ? ok() : bad();
const E = o => { if(o.pic === 'UT'){ delete o.pic; Object.defineProperty(o, 'pic', {get:utlPic, enumerable:true}); if(!o.scene) o.scene = 'tanks'; } return o; };
const t3 = (ru, uk, en) => T(tx(ru, uk, en));

// ===================== Utkin's plans (x_ut_*) =====================
const PLANS = [
 E({id:'x_ut_generals', once:1, pic:'UT', scene:'hq', adv:tx(`Забрать генералов с собой`, `Забрати генералів із собою`, `Bring the generals along`),
  title:tx(`СОВЕТ УТКИНА: ГЕНЕРАЛЫ`, `ПОРАДА УТКІНА: ГЕНЕРАЛИ`, `UTKIN'S ADVICE: THE GENERALS`),
  text:tx(`Евкуров и Алексеев сидят в штабе округа. Уткин: «Генералов, в машину и с собой. По колонне с генералами никто стрелять не станет». Губа: «Охуел? С генералами в багажнике с нами и разговаривать не станут».`,
          `Євкуров і Алексєєв сидять у штабі округу. Уткін: «Генералів, у машину і з собою. По колоні з генералами ніхто не стрілятиме». Губа: «Здурів? З генералами в багажнику з нами й говорити не будуть».`,
          `Yevkurov and Alekseyev are sitting in the district HQ. Utkin: "Generals go in a car and come with us. Nobody shoots at a column full of brass." Guba: "Are you fucking nuts? Nobody negotiates with a trunk full of generals either."`),
  ch:[
   C({t:tx(`Забрать генералов`, `Забрати генералів`, `Take the generals`), fx:{rage:15, hype:10},
    h:tx(`На переговорах будет чем давить. Кремль взбесится. Охрана штаба может упереться, примерно в трети случаев потеряем людей`,
         `На переговорах буде чим тиснути. Кремль сказиться. Охорона штабу може впертися, приблизно в третині випадків утратимо людей`,
         `Leverage at the table. The Kremlin goes ballistic. HQ security may resist, about one time in three we lose men`),
    run:()=>{ S.flags.utHostage = 1; return chance(0.67,
      ()=>t3(`Генералы садятся в «Тигр» без возражений. Евкуров спрашивает, можно ли взять с собой чай. Можно.`, `Генерали сідають у «Тигр» без заперечень. Євкуров питає, чи можна взяти з собою чай. Можна. Чай у них, найбоєздатніша частина.`, `The generals climb into the Tigr without a fuss. Yevkurov asks if he can bring his tea. He can.`),
      ()=>{ apply({fighters:-120}); return t3(`Охрана штаба не сразу поняла, кто теперь главный. Поняла через час. Потери: 120 человек.`, `Охорона штабу не одразу зрозуміла, хто тепер головний. Зрозуміла за годину і 120 людей.`, `HQ security took a while to work out who's in charge now. About an hour and 120 men.`); }); }}, 12, -8),
   C({t:tx(`Пусть пьют чай`, `Хай п'ють чай`, `Let them finish their tea`), fx:{rage:-6, luka:6},
    h:tx(`Кремль остынет, Батька ближе`, `Кремль охолоне, Батько ближче`, `The Kremlin cools, Lukashenko warms up`),
    res:tx(`Генералы остаются в штабе. Губа оставляет им свой номер. Уткин, нет.`, `Генерали лишаються в штабі. Через годину записують відео, що ситуація під контролем. Під чиїм, не уточнюють.`, `The generals stay put. An hour later they record a video saying the situation is under control. Whose control, they don't specify.`)}, -10, 10),
  ]}),
 E({id:'x_ut_night', pic:'UT', scene:'road', adv:tx(`Ночной бросок без фар`, `Нічний кидок без фар`, `Night run, lights off`),
  title:tx(`СОВЕТ УТКИНА: НОЧНОЙ БРОСОК`, `ПОРАДА УТКІНА: НІЧНИЙ КИДОК`, `UTKIN'S ADVICE: NIGHT RUN`),
  text:tx(`Уткин: «Ночью вертушки летают плохо, а генералы спят хорошо. Идём без фар и без остановок». Губа: «Ага. Без фар наши «Уралы» найдут каждый кювет до Москвы».`,
          `Уткін: «Уночі гелікоптери літають погано, а генерали сплять добре. Ідемо без фар і без зупинок». Губа: «Ага. Без фар наші «Урали» знайдуть кожен кювет до Москви. Дороги тут для цього й будували».`,
          `Utkin: "At night the choppers fly badly and the generals sleep well. No headlights, no stops." Guba: "Sure. With no headlights our trucks will find every ditch from here to Moscow."`),
  ch:[
   C({t:tx(`Идти ночью без остановок`, `Іти вночі без зупинок`, `Drive through the night`),
    h:tx(`Следующий переход на час быстрее и без усталости, вертолёты пару часов нас не найдут. Примерно в трети случаев, машины в кювете`,
         `Наступний перехід на годину швидший і без утоми, гелікоптери кілька годин нас не знайдуть. Приблизно в третині випадків, машини в кюветі`,
         `Next leg an hour faster with no fatigue, choppers lose us for a couple of hours. About one time in three, trucks end up in a ditch`),
    run:()=>{ S.flags.utNight = 1; quiet(2); return t3(`Колонна гасит фары. Уткин садится в головную машину.`, `Колона гасить фари. Уткін сідає в головну машину.`, `The column kills its lights. Utkin climbs into the lead truck.`); }}, 10, -6),
   C({t:tx(`Встать до рассвета`, `Стати до світанку`, `Halt till dawn`), fx:{morale:10},
    h:tx(`Бойцы отдохнут. Потеряем час`, `Бійці відпочинуть. Утратимо годину`, `The men rest. We lose an hour`),
    run:()=>{ if(hourTick()) return ''; return t3(`Колонна спит у обочины. Губа храпит в кабине. Уткин не спит и всем это показывает.`, `Колона спить при узбіччі. Губа хропе в кабіні. Уткін не спить і всім це показує.`, `The column sleeps on the shoulder. Guba snores in the cab. Utkin stays up and makes sure everyone sees it.`); }}, -8, 8),
  ]}),
 E({id:'x_ut_strike', pic:'UT', scene:'road', adv:dy(`Ударная группа вперёд, в {x}`, `Ударна група вперед, на {x}`, `Strike group ahead to {x}`),
  title:tx(`СОВЕТ УТКИНА: УДАРНАЯ ГРУППА`, `ПОРАДА УТКІНА: УДАРНА ГРУПА`, `UTKIN'S ADVICE: STRIKE GROUP`),
  text:dy(`Уткин: «Дай триста человек вперёд. Пока колонна ползёт, мы уже будем в {x} и узнаем, кто нас там ждёт». Губа: «Или там узнают нас первыми».`,
          `Уткін: «Дай триста людей уперед. Поки колона повзе, ми вже будемо в {x} і дізнаємося, хто нас там чекає». Губа: «Або там першими дізнаються про нас».`,
          `Utkin: "Give me three hundred men up front. While the column crawls, we'll already be in {x} finding out who's waiting." Guba: "Or they find out about us first."`),
  ch:[
   C({t:tx(`Отправить группу`, `Відправити групу`, `Send the group`), fx:{fighters:-300},
    h:dy(`Разведаем две остановки. Если в {x} застава, шанс её снять. Группа догонит на следующей остановке, но может попасть под огонь`,
         `Розвідаємо дві зупинки. Якщо в {x} застава, шанс її зняти. Група наздожене на наступній зупинці, але може потрапити під вогонь`,
         `Scouts two stops ahead. If {x} has a checkpoint, a chance to clear it. The group rejoins at the next stop, but may take fire`),
    run:()=>{ const to = nxt(); S.flags.utGrp = {n:300};
      for(let k=1;k<=2;k++){ const i = S.pos + k*(S.dir||1); if(i>=0 && i<ROUTE.length){ ensureStance(i); S.known[i] = 1; } } S.flags.intelHour = S.hour;
      if(to < 0 || to >= ROUTE.length) return '';
      const st = S.stance[to];
      if(st !== 'block' && st !== 'shoot') return t3(`Группа уходит вперёд и докладывает: в ${nmAt(to,'ru')} тихо. Уткин недоволен, что тихо.`, `Група йде вперед і доповідає: у ${nmAt(to,'uk')} тихо. Уткін незадоволений, що тихо.`, `The group goes ahead and reports: ${nmAt(to,'en')} is quiet. Utkin is annoyed that it's quiet.`);
      return chance(0.6, ()=>{ S.stance[to] = 'pass'; return t3(`Группа Уткина снимает заставу у въезда в ${nmAt(to,'ru')} до того, как там успевают позвонить начальству.`, `Група Уткіна знімає заставу на в'їзді в ${nmAt(to,'uk')} раніше, ніж там встигають подзвонити начальству.`, `Utkin's group clears the checkpoint outside ${nmAt(to,'en')} before anyone there can call their boss.`); },
        ()=>{ S.flags.utGrp.n = 150; return t3(`У ${nmAt(to,'ru')} группу встретили огнём. Вернутся только 150 из 300.`, `Біля ${nmAt(to,'uk')} групу зустріли вогнем. Повернуться тільки 150 із 300.`, `The group meets fire outside ${nmAt(to,'en')}. Only 150 of 300 will make it back.`); }); }}, 10, -6),
   C({t:tx(`Разведка по телефону`, `Розвідка телефоном`, `Recon by phone`),
    h:tx(`Узнаем, что на следующей остановке. Без риска`, `Дізнаємося, що на наступній зупинці. Без ризику`, `We learn what's at the next stop. No risk`),
    run:()=>{ const i = nxt(); if(i>=0 && i<ROUTE.length){ ensureStance(i); S.known[i] = 1; S.flags.intelHour = S.hour; }
      return t3(`Губа обзванивает знакомых в ${nmAt(i,'ru')}. Узнаёт всё, включая цены на дизель.`, `Губа обдзвонює знайомих у ${nmAt(i,'uk')}. Дізнається все, включно з цінами на дизель.`, `Guba phones his contacts in ${nmAt(i,'en')}. Learns everything, including diesel prices.`); }}, -8, 8),
  ]}),
 E({id:'x_ut_millerovo', once:1, pic:'UT', adv:tx(`Взять аэродром Миллерово`, `Взяти аеродром Міллерово`, `Seize Millerovo airbase`),
  title:tx(`СОВЕТ УТКИНА: МИЛЛЕРОВО`, `ПОРАДА УТКІНА: МІЛЛЕРОВО`, `UTKIN'S ADVICE: MILLEROVO`),
  text:tx(`Уткин: «Аэродром Миллерово в сорока минутах. Оттуда по нам и полетят. Возьмём, небо наше до вечера». Губа: «Возьмём аэродром, и марш станет войной с ВВС. Нахуя нам ВВС?»`,
          `Уткін: «Аеродром Міллерово за сорок хвилин. Звідти по нас і полетять. Візьмемо, небо наше до вечора». Губа: «Міллерово вже раз відвідували без запрошення. Господарі досі нервові».`,
          `Utkin: "Millerovo airbase is forty minutes out. That's where they'll launch at us from. Take it and the sky's ours till evening." Guba: "Take an airbase and this stops being a march. It's a war with the air force."`),
  ch:[
   C({t:tx(`Брать аэродром`, `Брати аеродром`, `Take the airbase`),
    h:tx(`Примерно 6 из 10, что выйдет: вертолёты не взлетят часов пять, плюс ракета ПВО. Не выйдет, потеряем до 450 человек. Кремль взбесится`,
         `Приблизно 6 з 10, що вийде: гелікоптери не злетять годин п'ять, плюс ракета ППО. Не вийде, втратимо до 450 людей. Кремль сказиться`,
         `About 6 in 10 it works: no choppers for five hours, plus a MANPADS. If not, up to 450 men lost. The Kremlin goes ballistic`),
    run:()=>chance(0.6, ()=>{ apply({fighters:-150, aa:1, rage:12, morale:6}); quiet(5);
      return t3(`К утру над Миллерово тихо. Дежурный сдаёт ключи от ангаров и просит не трогать столовую.`, `До ранку над Міллеровом тихо. Черговий здає ключі від ангарів і просить не чіпати їдальню. Їдальня в них, головний стратегічний об'єкт.`, `By morning Millerovo is quiet. The duty officer hands over the hangar keys and asks you not to touch the mess hall.`); },
      ()=>{ apply({fighters:-450, morale:-10, rage:10}); return t3(`Аэродром успели прикрыть. Уткин отводит людей. 450 человек не вернулись.`, `Аеродром встигли прикрити. Уткін відводить людей. 450 не повернулися.`, `They got the airbase covered in time. Utkin pulls back. 450 men didn't make it back.`); })}, 12, -8),
   C({t:tx(`Договориться с командиром базы`, `Домовитися з командиром бази`, `Talk to the base commander`), fx:{rage:-5},
    h:tx(`Кремль чуть остынет. Если повезёт, база пару часов «не заметит» колонну`, `Кремль трохи охолоне. Якщо пощастить, база кілька годин «не помітить» колону`, `The Kremlin cools a bit. With luck, the base "doesn't notice" us for a couple of hours`),
    run:()=>chance(0.5, ()=>{ quiet(2); return t3(`Командир базы объявляет плановое техобслуживание всех вертолётов. Внезапное.`, `Командир бази оголошує планове техобслуговування всіх гелікоптерів. Раптове.`, `The base commander announces scheduled maintenance on every helicopter. Unscheduled.`); },
      ()=>t3(`Командир благодарит за звонок и сразу докладывает о нём наверх.`, `Командир дякує за дзвінок і одразу доповідає про нього нагору.`, `The commander thanks you for calling and immediately reports the call upstairs.`))}, -10, 10),
  ]}),
 E({id:'x_ut_baltimor', once:1, pic:'UT', adv:tx(`Взять аэродром «Балтимор»`, `Взяти аеродром «Балтимор»`, `Take Baltimor airbase`),
  title:tx(`СОВЕТ УТКИНА: «БАЛТИМОР»`, `ПОРАДА УТКІНА: «БАЛТИМОР»`, `UTKIN'S ADVICE: BALTIMOR`),
  text:tx(`Уткин: «Аэродром «Балтимор» прямо в городе. Там вертолёты, которые нас ищут. Найдём их первыми». Губа: «Это бой в городе-миллионнике. Ты охуел, Дмитрий Валерьевич?»`,
          `Уткін: «Аеродром «Балтимор» просто в місті. Там гелікоптери, які нас шукають. Знайдемо їх першими». Губа: «Бій у місті-мільйоннику. Воронежці ще не вирішили, за кого вони, і це їм допоможе вирішити».`,
          `Utkin: "Baltimor airbase is right in the city. The helicopters hunting us are parked there. We find them first." Guba: "That's a fight in a city of a million. Have you lost your fucking mind?"`),
  ch:[
   C({t:tx(`Брать «Балтимор»`, `Брати «Балтимор»`, `Take Baltimor`),
    h:tx(`Половина на половину. Выйдет, вертолёты замолчат часа на четыре и две ракеты ПВО. Не выйдет, потеряем до 500 человек. В любом случае народ отвернётся`,
         `Половина на половину. Вийде, гелікоптери замовкнуть години на чотири й дві ракети ППО. Не вийде, втратимо до 500 людей. У будь-якому разі народ відвернеться`,
         `Coin flip. If it works, four quiet hours and two MANPADS. If not, up to 500 men lost. Either way, people turn away`),
    run:()=>chance(0.5, ()=>{ apply({fighters:-200, aa:2, rage:15, love:-6}); quiet(4);
      return t3(`Вертолёты на «Балтиморе» остаются на земле. Экипажи, в столовой, под охраной, с компотом.`, `Гелікоптери на «Балтиморі» лишаються на землі. Екіпажі, в їдальні, під охороною, з компотом.`, `The Baltimor choppers stay on the ground. The crews are in the mess hall, under guard, with fruit compote.`); },
      ()=>{ apply({fighters:-500, morale:-10, rage:12, love:-6}); return t3(`На «Балтиморе» ждали. Уткин выводит людей через гаражи. Потери: 500 человек.`, `На «Балтиморі» чекали. Уткін виводить людей через гаражі. Втрати: 500 людей.`, `Baltimor was ready for them. Utkin gets his men out through the garages. 500 lost.`); })}, 12, -8),
   C({t:tx(`Обойти город`, `Обійти місто`, `Bypass the city`), fx:{love:6, rage:-5},
    h:tx(`Без боя в городе. Народ оценит, Кремль чуть остынет`, `Без бою в місті. Народ оцінить, Кремль трохи охолоне`, `No street fighting. People appreciate it, the Kremlin cools a bit`),
    res:tx(`Колонна идёт по объездной. Воронежцы машут с балконов. Некоторые, даже вам.`, `Колона йде об'їзною. Воронежці махають із балконів. Деякі, навіть вам.`, `The column takes the bypass. Voronezh waves from the balconies. Some of them even at you.`)}, -10, 10),
  ]}),
 E({id:'x_ut_oil', once:1, pic:'UT', adv:tx(`Потушить нефтебазу и заправиться`, `Загасити нафтобазу й заправитися`, `Put out the depot fire and refuel`),
  title:tx(`СОВЕТ УТКИНА: НЕФТЕБАЗА`, `ПОРАДА УТКІНА: НАФТОБАЗА`, `UTKIN'S ADVICE: THE OIL DEPOT`),
  text:tx(`Нефтебаза горит после удара с вертолёта. Уткин: «Потушим сами и заправимся тем, что не сгорело». Губа: «Лезть в горящую нефтебазу это не план. Это новость».`,
          `Нафтобаза горить після удару з гелікоптера, свої постаралися. Уткін: «Загасимо самі й заправимося тим, що вціліло». Губа: «Лізти в палаючу нафтобазу це не план. Це сюжет для новин».`,
          `The oil depot is burning after a helicopter strike. Utkin: "We put it out ourselves and fill up from whatever's left." Guba: "Walking into a burning fuel depot isn't a plan. It's a headline."`),
  ch:[
   C({t:tx(`Тушить и заправляться`, `Гасити й заправлятися`, `Fight the fire, refuel`),
    h:tx(`Половина на половину. Выйдет, здесь снова можно заправиться, народ оценит. Не выйдет, потеряем людей`, `Половина на половину. Вийде, тут знову можна заправитися, народ оцінить. Не вийде, втратимо людей`, `Coin flip. If it works, refuelling here is back on and people love it. If not, we lose men`),
    run:()=>chance(0.5, ()=>{ S.burnt[S.pos] = 0; apply({fuel:15, love:8, hype:6});
      return t3(`Бойцы сбивают пламя песком и огнетушителями из «Уралов». Пожарные приезжают к концу и фотографируются на фоне.`, `Бійці збивають полум'я піском і вогнегасниками з «Уралів». Пожежники приїжджають під кінець і фотографуються на тлі.`, `The men smother the flames with sand and truck extinguishers. The fire brigade shows up at the end for a photo op.`); },
      ()=>{ apply({fighters:-200, morale:-8}); return t3(`Огонь перекидывается на соседний резервуар. Уткин уводит людей. Потери: 200 человек, топлива, ноль.`, `Вогонь перекидається на сусідній резервуар. Уткін виводить людей. Втрати: 200 людей, пального, нуль.`, `The fire jumps to the next tank. Utkin pulls his men out. 200 lost, zero fuel gained.`); })}, 12, -8),
   C({t:tx(`Не трогать`, `Не чіпати`, `Leave it`), fx:{rage:-3},
    h:tx(`Ничего не потеряем. Кремль чуть остынет`, `Нічого не втратимо. Кремль трохи охолоне`, `Nothing lost. The Kremlin cools a bit`),
    res:tx(`Колонна идёт мимо. Дым видно до Липецка. Губернатор сообщает, что ситуация под контролем.`, `Колона йде повз. Дим видно до Липецька. Губернатор повідомляє, що ситуація під контролем. Чиїм, не каже.`, `The column drives past. The smoke is visible from Lipetsk. The governor says the situation is under control.`)}, -10, 10),
  ]}),
 E({id:'x_ut_ram', pic:'UT', scene:'road', adv:tx(`Таранить блокпосты, не останавливаясь`, `Таранити блокпости, не зупиняючись`, `Ram the checkpoints, don't stop`),
  title:tx(`СОВЕТ УТКИНА: НАПРОЛОМ`, `ПОРАДА УТКІНА: НАПРОЛОМ`, `UTKIN'S ADVICE: STRAIGHT THROUGH`),
  text:tx(`Экскаваторы копают трассу, на развязках блокпосты. Уткин: «Блокпост это бетонный блок и срочник. Блок подвинем, срочник уйдёт сам». Губа: «Объедем просёлками. Медленно, зато без видео с места событий».`,
          `Екскаватори копають трасу, найпродуктивніший день дорожників за десять років. На розв'язках блокпости. Уткін: «Блокпост це бетонний блок і строковик. Блок посунемо, строковик піде сам». Губа: «Путівцями. Повільно, зате без відео».`,
          `Excavators are tearing up the highway, checkpoints at every interchange. Utkin: "A checkpoint is a concrete block and a conscript. We move the block, the conscript moves himself." Guba: "Back roads. Slower, but nobody films it."`),
  ch:[
   C({t:tx(`Таранить`, `Таранити`, `Ram through`), fx:{fighters:-120, rage:12, love:-5},
    h:tx(`Две следующие остановки нас пропустят. Потеряем немного людей, в трети случаев, заметно больше. Народ и Кремль это увидят`,
         `Дві наступні зупинки нас пропустять. Втратимо трохи людей, у третині випадків, помітно більше. Народ і Кремль це побачать`,
         `The next two stops let us through. A few men lost, and one time in three a lot more. People and the Kremlin will see it`),
    run:()=>{ for(let k=1;k<=2;k++){ const i = S.pos + k*(S.dir||1); if(i>=0 && i<ROUTE.length){ ensureStance(i); S.known[i] = 1; if(S.stance[i]==='block' || S.stance[i]==='shoot') S.stance[i] = 'pass'; } }
      return chance(0.65, ()=>t3(`Колонна проходит развязки, не сбавляя скорости. Срочники машут вслед. Возможно, приветственно.`, `Колона проходить розв'язки, не скидаючи швидкості. Строковики махають услід. Можливо, вітально.`, `The column blows through the interchanges at full speed. Conscripts wave after it. Possibly in greeting.`),
        ()=>{ apply({fighters:-300}); return t3(`На третьем блокпосту был не срочник, а пулемёт. Ещё 300 человек.`, `На третьому блокпосту був не строковик, а кулемет. Ще 300 людей.`, `The third checkpoint had a machine gun instead of a conscript. Another 300 men.`); }); }}, 10, -6),
   C({t:tx(`Объехать просёлками`, `Об'їхати путівцями`, `Take the back roads`), fx:{fuel:-10},
    h:tx(`Без крови. Потеряем час и 10 топлива, следующая остановка разведана`, `Без крові. Втратимо годину й 10 пального, наступна зупинка розвідана`, `No blood. Costs an hour and 10 fuel, next stop scouted`),
    run:()=>{ const i = nxt(); if(i>=0 && i<ROUTE.length){ ensureStance(i); S.known[i] = 1; } if(hourTick()) return '';
      return t3(`Час по просёлкам. Губа матерится на каждой кочке, Уткин, на каждой второй.`, `Година путівцями. Колона знайомиться зі справжньою росією. Справжня росія виходить подивитися й нічого не розуміє.`, `An hour of dirt roads. Guba swears at every pothole. Utkin at every other one.`); }}, -8, 8),
  ]}),
 E({id:'x_ut_il22', once:1, pic:'UT', ok:S=>S.aa>=1, adv:tx(`Сбить Ил-22 над колонной`, `Збити Іл-22 над колоною`, `Shoot down the Il-22`),
  title:tx(`СОВЕТ УТКИНА: ИЛ-22`, `ПОРАДА УТКІНА: ІЛ-22`, `UTKIN'S ADVICE: THE IL-22`),
  text:tx(`Над колонной кружит Ил-22, воздушный пункт управления. Уткин: «Это их глаза. Пока он висит, вертушки знают, где мы». Губа: «Собьём, назад дороги не будет ни у кого».`,
          `Над колоною кружляє Іл-22, повітряний пункт управління. Уткін: «Це їхні очі. Поки він висить, гелікоптери знають, де ми». Губа: «Зіб'ємо, і назад дороги не буде ні в кого».`,
          `An Il-22 airborne command post is circling the column. Utkin: "That's their eyes. While it's up there, the choppers know where we are." Guba: "Shoot it down and nobody gets to walk this back."`),
  ch:[
   C({t:tx(`Сбить`, `Збити`, `Shoot it down`), need:S=>S.aa>=1, fx:{aa:-1},
    h:tx(`Уйдёт ракета ПВО. Скорее всего попадём, тогда вертолёты надолго ослепнут. Кремль взбесится, народ отшатнётся`, `Піде ракета ППО. Найімовірніше влучимо, тоді гелікоптери надовго осліпнуть. Кремль сказиться, народ відсахнеться`, `Spends a MANPADS. Most likely a hit, then the choppers go blind for a long while. The Kremlin explodes, people recoil`),
    run:()=>{ S.flags.utIl22 = 1; return chance(0.7, ()=>{ quiet(5); S.flags.shotDown = 1; apply({rage:20, love:-8, morale:4});
      return t3(`Ил-22 падает в поле. Экипаж не выжил. В колонне никто не радуется. Небо надолго затихает.`, `Іл-22 падає в поле. Екіпаж не вижив. У колоні ніхто не радіє. Небо надовго стихає.`, `The Il-22 comes down in a field. The crew didn't survive. Nobody in the column cheers. The sky goes quiet for a long time.`); },
      ()=>{ apply({rage:10}); return t3(`Ракета уходит мимо. Ил-22 поднимается выше и теперь смотрит внимательнее.`, `Ракета йде повз. Іл-22 піднімається вище й тепер дивиться уважніше.`, `The missile misses. The Il-22 climbs higher and now watches more closely.`); }); }}, 12, -10),
   C({t:tx(`Не стрелять`, `Не стріляти`, `Hold fire`), fx:{rage:-6, luka:5},
    h:tx(`Кремль остынет, Батька ближе. Самолёт и дальше будет наводить вертолёты`, `Кремль охолоне, Батько ближче. Літак і далі наводитиме гелікоптери`, `The Kremlin cools, Lukashenko warms up. The plane keeps guiding the choppers`),
    run:()=>{ S.flags.utIl22 = 1; return t3(`Ил-22 кружит до вечера. Губа кладёт на стол бумагу: «Не стреляли». Пригодится на переговорах.`, `Іл-22 кружляє до вечора. Губа кладе на стіл папірець: «Не стріляли». Знадобиться на переговорах.`, `The Il-22 circles till evening. Guba puts a note on the table: "We didn't shoot." Useful at the negotiating table.`); }}, -10, 10),
  ]}),
 E({id:'x_ut_tula', once:1, pic:'UT', adv:tx(`Забрать склад десантной дивизии`, `Забрати склад десантної дивізії`, `Raid the airborne division's depot`),
  title:tx(`СОВЕТ УТКИНА: СКЛАД ВДВ`, `ПОРАДА УТКІНА: СКЛАД ВДВ`, `UTKIN'S ADVICE: THE AIRBORNE DEPOT`),
  text:tx(`В Туле стоит 106-я десантная дивизия. Уткин: «Десант на фронте, на складах прапорщики. Заберём ПЗРК, пока не вернулись». Губа: «Если десант не на фронте, мы узнаем об этом очень быстро».`,
          `У Тулі стоїть 106-та десантна дивізія. Точніше, її склади: сама дивізія в Україні, де їй не дуже раді. Уткін: «На складах прапорщики. Заберемо ПЗРК». Губа: «Якщо десант не весь в Україні, дізнаємося дуже швидко».`,
          `Tula is home to the 106th Airborne Division. Utkin: "The paratroopers are at the front, the depots are guarded by supply sergeants. We grab the MANPADS." Guba: "If they're not all at the front, we'll find out real fast."`),
  ch:[
   C({t:tx(`Брать склад`, `Брати склад`, `Raid the depot`),
    h:tx(`Чуть больше половины, что выйдет: две ракеты ПВО, бойцы воспрянут. Не выйдет, потеряем до 400 человек. Кремль взбесится`, `Трохи більше половини, що вийде: дві ракети ППО, бійці збадьоряться. Не вийде, втратимо до 400 людей. Кремль сказиться`, `A bit better than even: two MANPADS and a morale boost. If not, up to 400 men lost. The Kremlin goes ballistic`),
    run:()=>chance(0.55, ()=>{ apply({aa:2, morale:8, rage:12, fighters:-60});
      return t3(`ПЗРК на полках 1989 года выпуска. Работают два из пяти. Уткин говорит, что для Минобороны это хороший процент.`, `ПЗРК на полицях 1989 року випуску. Працюють два з п'яти. Для російської армії це рекорд.`, `The MANPADS on the shelves date from 1989. Two of five work. Utkin says that's a strong showing for the Defense Ministry.`); },
      ()=>{ apply({fighters:-400, morale:-8, rage:15}); return t3(`Десант оказался не весь на фронте. Уткин отходит с боем, оставив 400 человек.`, `Десант виявився не весь на фронті. Уткін відходить із боєм, залишивши 400 людей.`, `Not all the paratroopers were at the front. Utkin fights his way out, leaving 400 men behind.`); })}, 12, -8),
   C({t:tx(`Позвонить комдиву`, `Подзвонити комдиву`, `Call the division commander`), fx:{rage:-5},
    h:tx(`Кремль чуть остынет. Есть шанс, что дальше нас просто пропустят`, `Кремль трохи охолоне. Є шанс, що далі нас просто пропустять`, `The Kremlin cools a bit. Some chance the next stop just lets us through`),
    run:()=>chance(0.5, ()=>{ const i = nxt(); if(i>=0 && i<ROUTE.length){ ensureStance(i); if(S.stance[i]!=='join') S.stance[i] = 'pass'; S.known[i] = 1; }
      return t3(`Комдив говорит, что дивизия на учениях. Где, военная тайна. Дорога свободна.`, `Комдив каже, що дивізія на навчаннях. Де, військова таємниця. Дорога вільна.`, `The commander says the division is on exercises. Where is classified. The road is clear.`); },
      ()=>t3(`Комдив вежливо слушает и кладёт трубку. По слухам, через минуту ему перезванивает Шойгу. Первый звонок Шойгу за день.`, `Комдив чемно слухає й кладе слухавку. Кажуть, за хвилину йому передзвонює Шойгу. Перший дзвінок Шойгу за день. Не вам.`, `The commander listens politely and hangs up. Rumor has it Shoigu calls him a minute later. Shoigu's first call all day.`))}, -10, 10),
  ]}),
 E({id:'x_ut_cover', pic:'UT', scene:'road', ok:S=>S.dir<0 && !S.rear[nxt()], adv:tx(`Оставить заслон позади`, `Залишити заслін позаду`, `Leave a rear guard`),
  title:tx(`СОВЕТ УТКИНА: ЗАСЛОН`, `ПОРАДА УТКІНА: ЗАСЛІН`, `UTKIN'S ADVICE: REAR GUARD`),
  text:tx(`Колонна идёт назад. Уткин: «Без хвоста нас перещёлкают на каждой остановке. Оставлю своих». Губа: «Сейчас каждый человек нужен в колонне. Едем быстро и тихо».`,
          `Колона йде назад. Уткін: «Без заслону нас переклацають на кожній зупинці. Залишу своїх». Губа: «Зараз кожна людина потрібна в колоні. Їдемо швидко й тихо».`,
          `The column's heading back. Utkin: "No rear guard and they'll pick us off at every stop. I'll leave my men." Guba: "We need every man in the column. Fast and quiet."`),
  ch:[
   C({t:tx(`Оставить заслон Уткина`, `Залишити заслін Уткіна`, `Leave Utkin's rear guard`), fx:{fighters:-200},
    h:tx(`Следующая остановка будет безопасной. 200 человек останутся позади`, `Наступна зупинка буде безпечною. 200 людей залишаться позаду`, `The next stop will be safe. 200 men stay behind`),
    run:()=>{ const i = nxt(); if(i>=0) S.rear[i] = 1; return t3(`Люди Уткина занимают развилку. Им оставляют воду и шаурму из Ростова.`, `Люди Уткіна займають розвилку. Їм лишають воду й ростовську шаурму.`, `Utkin's men dig in at the fork. They get water and leftover Rostov shawarma.`); }}, 10, -6),
   C({t:tx(`Ехать быстро`, `Їхати швидко`, `Drive fast`), fx:{rage:-4},
    h:tx(`Людей сохраним, Кремль чуть остынет. Следующая остановка без прикрытия`, `Людей збережемо, Кремль трохи охолоне. Наступна зупинка без прикриття`, `We keep the men, the Kremlin cools a bit. The next stop is unguarded`),
    res:tx(`Колонна гонит без остановок. Губа считает километры, Уткин, тех, кого не оставили позади.`, `Колона жене без зупинок. Губа рахує кілометри, Уткін, тих, кого не залишили позаду.`, `The column floors it. Guba counts kilometres; Utkin counts the men nobody left behind.`)}, -8, 8),
  ]}),
];
// which plan Utkin offers here
function planFor(){ const id = ROUTE[S.pos].id, n = utlNight();
  const L = S.dir < 0 ? ['x_ut_cover'] : ({rostov:['x_ut_generals'], shakhty:[n?'x_ut_night':'x_ut_strike'], kamensk:['x_ut_millerovo','x_ut_strike'], boguchar:['x_ut_strike'],
    voronezh:[S.burnt[S.pos]?'x_ut_oil':'x_ut_baltimor','x_ut_il22'], lipetsk:['x_ut_ram','x_ut_il22'], elets:['x_ut_il22', n?'x_ut_night':'x_ut_strike'],
    tula:['x_ut_tula','x_ut_il22'], km200:[n?'x_ut_night':'x_ut_ram','x_ut_il22']}[id] || []);
  return L.find(k => { const e = PLANS.find(p=>p.id===k); return e && !(e.once && S.fired[k]) && (!e.ok || e.ok(S)); }) || null; }

// ===================== story events (ut_*) =====================
const EV = [
 // ---- balanced: the two advisors argue ----
 E({id:'ut_arg_fuel', w:4, cond:S=>fwd(S) && bal(S) && here(S) && S.pos>=2 && S.pos<=8 && S.fuel<55, pic:'UT',
  title:tx(`СПОР О СОЛЯРКЕ`, `СУПЕРЕЧКА ПРО СОЛЯРКУ`, `THE DIESEL DEBATE`),
  text:tx(`Топливо на исходе. Уткин предлагает забрать солярку на армейском складе. Губа, купить на заправке за наличные, как приличные мятежники.`,
          `Пальне закінчується. Уткін пропонує забрати солярку на армійському складі. Губа, купити на заправці за готівку, як порядні заколотники.`,
          `Fuel's running low. Utkin wants to take diesel from an army depot. Guba wants to buy it at a gas station with cash, like respectable mutineers.`),
  ch:[
   C({t:tx(`Склад, по-уткински`, `Склад, по-уткінськи`, `The depot, Utkin-style`), fx:{fuel:25, rage:8},
    h:tx(`Много топлива сразу. Кремль разозлится`, `Багато пального одразу. Кремль розлютиться`, `Lots of fuel fast. The Kremlin gets angrier`),
    res:tx(`Начальник склада спрашивает, можно ли заодно списать на вас то, чего на складе нет с прошлого года.`, `Начальник складу питає, чи можна заодно списати на вас те, що він продав ще торік.`, `The depot chief asks if he can also write off the stuff he sold last year. On your account.`)}, 8, -6),
   C({t:tx(`Заправка, по-губски`, `Заправка, по-губівськи`, `The gas station, Guba-style`), fx:{fuel:15, love:5},
    h:tx(`Меньше топлива, зато народ оценит. Уйдёт час`, `Менше пального, зате народ оцінить. Піде година`, `Less fuel, but people like it. Costs an hour`),
    run:()=>{ if(hourTick()) return ''; return t3(`Колонна стоит в очереди на АЗС. Кассирша пробивает сорок тонн дизеля и спрашивает про карту лояльности.`, `Колона стоїть у черзі на АЗС. Касирка пробиває сорок тонн дизеля і питає, чи потрібен пакет.`, `The column queues at the pump. The cashier rings up forty tons of diesel and asks if you have a rewards card.`); }}, -6, 8),
  ]}),
 E({id:'ut_arg_video', w:4, cond:S=>!S.ch2 && bal(S) && here(S) && S.pos>=1 && S.hour>=4, pic:'prig@phone', scene:'hq',
  title:tx(`ВИДЕО ИЛИ МАРШ`, `ВІДЕО ЧИ МАРШ`, `CONTENT OR CONVOY`),
  text:tx(`Губа просит записать спокойное обращение: без мата, на фоне флага, «люди оценят». Уткин считает, что каждый час у камеры, час, когда колонна стоит.`,
          `Губа просить записати спокійне звернення: без мату, на тлі прапора, «люди оцінять». Уткін вважає, що мат це і є звернення.`,
          `Guba wants a calm video address: no swearing, flag in the background, "people will love it." Utkin thinks every hour on camera is an hour the column isn't moving.`),
  ch:[
   C({t:tx(`Записать обращение`, `Записати звернення`, `Record the address`), fx:{hype:12, love:5, rage:4, morale:-4},
    h:tx(`Шум в сети, народ поверит. Кремль разозлится, бойцы заскучают`, `Галас у мережі, народ повірить. Кремль розлютиться, бійцям нудно`, `Buzz online, people believe. The Kremlin gets angrier, the men get bored`),
    res:tx(`Седьмой дубль выходит без мата. Канал набирает полмиллиона подписчиков, бойцы, раздражение.`, `Сьомий дубль виходить без мату. Канал набирає пів мільйона підписників, бійці, роздратування.`, `Take seven is finally swear-free. The channel gains half a million subscribers; the men gain irritation.`)}, -5, 7),
   C({t:tx(`Ехать молча`, `Їхати мовчки`, `Drive in silence`), fx:{morale:8, hype:-6},
    h:tx(`Бойцы воспрянут. О нас забудут`, `Бійці збадьоряться. Про нас забудуть`, `Morale up. We fade from the news`),
    res:tx(`Колонна идёт молча. В сети пишут, что вас уже взяли. Уткин считает это лучшей маскировкой.`, `Колона йде мовчки. У мережі пишуть, що вас уже взяли. Уткін вважає це найкращим маскуванням.`, `The column rolls in silence. Online they say you've already been arrested. Utkin calls it the best camouflage there is.`)}, 7, -5),
  ]}),
 E({id:'ut_arg_heli', w:3, cond:S=>fwd(S) && bal(S) && here(S) && S.pos>=3 && S.rage>=45, pic:'heli', scene:'road',
  title:tx(`ВЕРТОЛЁТЫ НА ПОДХОДЕ`, `ГЕЛІКОПТЕРИ НА ПІДХОДІ`, `CHOPPERS INBOUND`),
  text:tx(`Наблюдатели докладывают: вертушки на подходе. Уткин хочет встретить их «Иглами» у трассы. Губа, рассредоточить колонну по дворам и переждать.`,
          `Спостерігачі доповідають: гелікоптери на підході. Уткін хоче зустріти їх «Голками» біля траси. Губа, розосередити колону по дворах і перечекати.`,
          `Spotters report helicopters inbound. Utkin wants to meet them with MANPADS by the road. Guba wants to scatter the column into backyards and wait it out.`),
  ch:[
   C({t:tx(`Засада с «Иглами»`, `Засідка з «Голками»`, `MANPADS ambush`), need:S=>S.aa>=1, fx:{aa:-1, rage:8, morale:5},
    h:tx(`Уйдёт ракета ПВО. Вертолёты отстанут часа на три. Кремль разозлится`, `Піде ракета ППО. Гелікоптери відчепляться години на три. Кремль розлютиться`, `Spends a MANPADS. The choppers back off for about three hours. The Kremlin gets angrier`),
    run:()=>{ quiet(3); return t3(`Первая вертушка разворачивается, не дойдя до трассы. Вторая, не долетев до первой.`, `Перший гелікоптер розвертається, не долетівши до траси. Другий, не долетівши до першого.`, `The first chopper turns back before it reaches the road. The second turns back before reaching the first.`); }}, 8, -5),
   C({t:tx(`Рассредоточиться`, `Розосередитися`, `Scatter and wait`), fx:{morale:-4},
    h:tx(`Переждём без потерь. Уйдёт час, бойцы приуныют`, `Перечекаємо без втрат. Піде година, бійці занепадуть духом`, `Wait it out with no losses. Costs an hour, morale dips`),
    run:()=>{ quiet(2); if(hourTick()) return ''; return t3(`Колонна прячется по дворам. Хозяева выносят чай и спрашивают, надолго ли. Губа честно отвечает: «Хер его знает, мать».`, `Колона ховається по дворах. Господарі виносять чай і питають, чи надовго. Губа чесно відповідає: «А біс його знає, мамо».`, `The column hides in backyards. Locals bring tea and ask how long you're staying. Guba, honestly: "Fuck knows, ma'am."`); }}, -5, 8),
   {t:tx(`Ехать как ехали`, `Їхати, як їхали`, `Keep driving`),
    h:tx(`Ничего не тратим. Вертолёты могут догнать`, `Нічого не витрачаємо. Гелікоптери можуть наздогнати`, `Spend nothing. The choppers may catch us`),
    run:()=>chance(0.6, ()=>t3(`Вертушки проходят стороной. Сегодня им показали другую колонну.`, `Гелікоптери проходять стороною. Сьогодні їм показали іншу колону.`, `The choppers pass by. Someone pointed them at a different column today.`),
      ()=>{ apply({fighters:-200}); S.flags.strikes = (S.flags.strikes||0)+1; return t3(`Вертушки догоняют хвост колонны. Минус 200 человек и три машины.`, `Гелікоптери наздоганяють хвіст колони. Мінус 200 людей і три машини.`, `The choppers catch the tail of the column. 200 men and three trucks gone.`); })},
  ]}),
 E({id:'ut_arg_map', w:3, cond:S=>fwd(S) && bal(S) && here(S) && S.pos>=3 && S.pos<=8, pic:'prig@map', scene:'hq',
  title:tx(`ДВЕ КАРТЫ`, `ДВІ МАПИ`, `TWO MAPS`),
  text:tx(`Уткин и Губа разложили на капоте две карты. У Уткина, прямая по М-4. У Губы, объезд через три области и знакомого губернатора.`,
          `Уткін і Губа розклали на капоті дві мапи. В Уткіна, пряма по М-4. У Губи, об'їзд через три області й знайомого губернатора.`,
          `Utkin and Guba have two maps on the hood. Utkin's: straight up the M-4. Guba's: a detour through three regions and a governor he knows.`),
  ch:[
   C({t:tx(`По М-4`, `По М-4`, `Up the M-4`), fx:{rage:6, hype:6, morale:4},
    h:tx(`Быстро и на виду. Кремль разозлится, шум в сети`, `Швидко й на виду. Кремль розлютиться, галас у мережі`, `Fast and in plain sight. The Kremlin gets angrier, buzz online`),
    res:tx(`Дальнобойщики уступают полосу и сигналят. Видео с обгоном набирает больше, чем ваше обращение.`, `Далекобійники поступаються смугою й сигналять. Відео з обгоном набирає більше, ніж ваше звернення.`, `Truckers pull over and honk. The overtaking clip outperforms your address.`)}, 6, -4),
   C({t:tx(`Объезд`, `Об'їзд`, `The detour`), fx:{fuel:-10, rage:-6},
    h:tx(`Тише и безопаснее. Уйдёт 10 топлива, Кремль чуть остынет`, `Тихіше й безпечніше. Піде 10 пального, Кремль трохи охолоне`, `Quieter and safer. Costs 10 fuel, the Kremlin cools a bit`),
    run:()=>{ quiet(1); return t3(`Знакомый губернатор просит не упоминать его в Telegram и на всякий случай уходит на больничный.`, `Знайомий губернатор просить не згадувати його в Telegram і про всяк випадок іде на лікарняний.`, `Guba's governor asks to be left out of Telegram and, just in case, calls in sick.`); }}, -4, 6),
  ]}),
 // ---- high Utkin trust ----
 E({id:'ut_hi_vanguard', w:5, cond:S=>fwd(S) && here(S) && S.utk>=70 && S.pos>=2 && S.pos<=8, pic:'UT',
  title:tx(`ЛЮДИ УТКИНА`, `ЛЮДИ УТКІНА`, `UTKIN'S MEN`),
  text:tx(`Ветераны, которые ходят с Уткиным ещё с Сирии, просятся в головной дозор. «Командир вам верит, значит, и мы».`,
          `Ветерани, що ходять з Уткіним ще з Сирії, просяться в головний дозор. «Командир вам вірить, значить, і ми».`,
          `Veterans who've followed Utkin since Syria ask to ride point. "The boss trusts you, so we do too."`),
  ch:[
   C({t:tx(`В голову колонны`, `У голову колони`, `Put them on point`), fx:{morale:6},
    h:tx(`Разведаем две остановки вперёд, бойцы воспрянут. Небольшой риск нарваться на огонь первыми`, `Розвідаємо дві зупинки вперед, бійці збадьоряться. Невеликий ризик першими потрапити під вогонь`, `Scouts two stops ahead, morale up. Small risk of taking fire first`),
    run:()=>{ for(let k=1;k<=2;k++){ const i = S.pos+k; if(i<ROUTE.length){ ensureStance(i); S.known[i] = 1; } } S.flags.intelHour = S.hour;
      return chance(0.75, ()=>t3(`Дозор уходит вперёд и молчит. У людей Уткина молчание это доклад «чисто».`, `Дозор іде вперед і мовчить. У людей Уткіна мовчання це доповідь «чисто».`, `The point team heads out and goes silent. With Utkin's men, silence means "all clear".`),
        ()=>{ apply({fighters:-100}); return t3(`Дозор нарывается на засаду и отходит. Сто человек, зато колонна знает, что впереди.`, `Дозор натрапляє на засідку й відходить. Сто людей, зате колона знає, що попереду.`, `The point team hits an ambush and falls back. A hundred men, but now the column knows what's ahead.`); }); }}, 4, 0),
   C({t:tx(`Оставить их в заслоне`, `Залишити їх у заслоні`, `Leave them as a rear guard`), fx:{fighters:-300},
    h:tx(`Тыл здесь будет прикрыт. 300 человек останутся позади`, `Тил тут буде прикрито. 300 людей залишаться позаду`, `This stop's rear is covered. 300 men stay behind`),
    run:()=>{ S.rear[S.pos] = 1; return t3(`Ветераны занимают развязку. Уткин оставляет им свою флягу. Это у него вместо приказа.`, `Ветерани займають розв'язку. Уткін лишає їм свою флягу. Це в нього замість наказу.`, `The veterans take the interchange. Utkin leaves them his flask. That's his version of an order.`); }}, 3, 3),
  ]}),
 E({id:'ut_hi_speech', w:4, cond:S=>!S.ch2 && here(S) && S.utk>=70 && S.hour>=6 && S.morale<75, pic:'UT',
  title:tx(`УТКИН ГОВОРИТ С КОЛОННОЙ`, `УТКІН ГОВОРИТЬ ІЗ КОЛОНОЮ`, `UTKIN ADDRESSES THE MEN`),
  text:tx(`Уткин просит пять минут перед строем. Говорить он не любит, поэтому пять минут это серьёзно. Губа просит, чтобы никто не снимал.`,
          `Уткін просить п'ять хвилин перед строєм. Говорити він не любить, тож п'ять хвилин це серйозно. Губа просить, щоб ніхто не знімав.`,
          `Utkin asks for five minutes in front of the men. He hates talking, so five minutes is a big deal. Guba asks that nobody film it.`),
  ch:[
   C({t:tx(`Дать слово Уткину`, `Дати слово Уткіну`, `Let Utkin speak`), fx:{morale:15, rage:6},
    h:tx(`Бойцы сильно воспрянут. Кто-нибудь всё равно снимет: Кремль разозлится`, `Бійці дуже збадьоряться. Хтось однаково зніме: Кремль розлютиться`, `Big morale boost. Someone films it anyway, the Kremlin gets angrier`),
    res:tx(`Уткин говорит ровно две минуты. Остальные три стоит молча. Колонна заводится без команды.`, `Уткін говорить рівно дві хвилини. Решту три стоїть мовчки. Колона заводиться без команди.`, `Utkin talks for exactly two minutes, then stands there in silence for three. The column starts its engines without an order.`)}, 5, -3),
   C({t:tx(`Пусть скажет Губа`, `Хай скаже Губа`, `Let Guba speak`), fx:{morale:5},
    h:tx(`Бойцы немного воспрянут, Кремль ничего не узнает`, `Бійці трохи збадьоряться, Кремль нічого не дізнається`, `Small morale boost, the Kremlin hears nothing`),
    res:tx(`Губа читает сводку тоном стримера: «Так, донат от Ростова: шаурма, двести штук». Бойцы смеются. Уткин курит в стороне.`, `Губа читає зведення тоном стримера: «Так, донат від Ростова: шаурма, двісті штук». Бійці сміються. Уткін курить осторонь.`, `Guba reads the sitrep like a streamer: "Okay, donation from Rostov: two hundred shawarmas." The men laugh. Utkin smokes off to the side.`)}, -4, 5),
  ]}),
 E({id:'ut_hi_plan', cond:S=>fwd(S) && here(S) && S.utk>=70 && S.pos>=7 && !S.flags.utPlan, pic:'UT', scene:'hq',
  title:tx(`ПЛАН УТКИНА`, `ПЛАН УТКІНА`, `UTKIN'S PLAN`),
  text:tx(`Уткин раскладывает карту Москвы, исчерченную карандашом. «Входим ночью, тремя колоннами: Каширка, Варшавка, Симферополька. К рассвету: Садовое. Город спит, Росгвардия тоже».`,
          `Уткін розкладає мапу Москви, покреслену олівцем. «Заходимо вночі, трьома колонами: Каширка, Варшавка, Сімферополька. До світанку: Садове. Місто спить, Росгвардія теж». Губа мовчить так голосно, що чути.`,
          `Utkin spreads a pencil-marked map of Moscow. "We go in at night, three columns: Kashirka, Varshavka, Simferopolka. Garden Ring by dawn. The city's asleep. So is Rosgvardia."`),
  ch:[
   C({t:tx(`Утвердить план`, `Затвердити план`, `Approve the plan`), flag:'utPlan', fx:{morale:8},
    h:tx(`У МКАД появится ночной штурм по плану Уткина. Бойцы воспрянут`, `Біля МКАДу з'явиться нічний штурм за планом Уткіна. Бійці збадьоряться`, `Unlocks Utkin's night assault at the ring road. Morale up`),
    res:tx(`Уткин складывает карту вчетверо и убирает в нагрудный карман. Губа убирает блокнот в портфель. Каждый при своём.`, `Уткін складає мапу вчетверо й ховає в нагрудну кишеню. Губа ховає блокнот у портфель. Кожен при своєму.`, `Utkin folds the map in four and tucks it in his breast pocket. Guba puts his notebook in his briefcase. Each keeps his own.`)}, 8, -10),
   C({t:tx(`Оставить как запасной`, `Залишити як запасний`, `Keep it as a backup`), flag:'utPlan',
    h:tx(`Штурм у МКАД останется возможен, но Уткин обидится`, `Штурм біля МКАДу лишиться можливим, але Уткін образиться`, `The night assault stays on the table, but Utkin takes offence`),
    res:tx(`«Запасной так запасной», говорит Уткин. По голосу ясно, кого он считает запасным.`, `«Запасний то й запасний», каже Уткін. З голосу ясно, кого він вважає запасним.`, `"Backup it is," says Utkin. His tone makes it clear who he thinks the backup is.`)}, -6, 4),
  ]}),
 E({id:'ut_counter', cond:S=>!!S.ch2 && here(S) && S.utk>=60 && S.fighters>=1500, pic:'UT',
  title:tx(`УТКИН ВЕДЁТ КОНТРАТАКУ`, `УТКІН ВЕДЕ КОНТРАТАКУ`, `UTKIN LEADS THE COUNTERATTACK`),
  text:tx(`Уткин собрал своих у выезда из города. «Они ещё разворачиваются. Ударим сейчас, следующей атаки не будет. Через час будет поздно».`,
          `Уткін зібрав своїх біля виїзду з міста. «Вони ще розгортаються. Вдаримо зараз, наступної атаки не буде. За годину буде пізно».`,
          `Utkin has gathered his men at the edge of town. "They're still deploying. Hit them now and there's no next assault. In an hour it's too late."`),
  ch:[
   C({t:tx(`Пусть ведёт`, `Хай веде`, `Let him lead`),
    h:tx(`Примерно 2 из 3: волна сорвётся, бойцы воспрянут. Не выйдет, потеряем до 500 человек`, `Приблизно 2 з 3: хвиля зірветься, бійці збадьоряться. Не вийде, втратимо до 500 людей`, `About 2 in 3: the wave is broken, morale up. If not, up to 500 men lost`),
    run:()=>{ const K = S.ch2; if(!K) return ''; return chance(0.6 + (S.utk-60)/100, ()=>{ const l = Math.round((typeof rEnemy==='function' ? rEnemy() : 6000)*0.04);
        S.fighters = Math.max(0, S.fighters - l); apply({morale:10, hype:6}); K.ambush = 0; K.agit = 0; K.turn++;
        const tot = typeof stTotal==='function' ? stTotal() : 5;
        if(K.turn >= tot){ finish(typeof stWin==='function' ? stWin() : 'fortress'); return ''; } rostovTurn();
        return t3(`Люди Уткина бьют во фланг на марше. Атака срывается, не начавшись. Потери: ${fmt(l)}. Уткин возвращается и спрашивает, где следующие.`, `Люди Уткіна б'ють у фланг на марші. Атака зривається, не почавшись. Втрати: ${fmt(l)}. Уткін повертається й питає, де наступні.`, `Utkin's men hit the flank on the move. The assault collapses before it starts. Losses: ${fmt(l)}. Utkin comes back asking where the next lot is.`); },
      ()=>{ apply({fighters:-500, morale:-10}); return t3(`Контратаку ждали. Уткин выводит людей обратно в город. Минус 500 человек.`, `Контратаку чекали. Уткін виводить людей назад у місто. Мінус 500 людей.`, `They were ready for it. Utkin leads the men back into town. 500 lost.`); }); }}, 6, -4),
   C({t:tx(`Держать оборону`, `Тримати оборону`, `Hold the line`),
    h:tx(`Оборона станет крепче. Уткин недоволен`, `Оборона стане міцнішою. Уткін незадоволений`, `Defenses get stronger. Utkin's unhappy`),
    run:()=>{ if(S.ch2) S.ch2.def = clamp(S.ch2.def+10, 0, 100); return t3(`Бойцы таскают мешки. Губа таскает и матерится. Уткин молча таскает больше всех.`, `Бійці тягають мішки. Губа тягає й лається. Уткін мовчки тягає найбільше.`, `The men haul sandbags. Guba hauls and swears. Utkin silently hauls the most.`); }}, -6, 5),
  ]}),
 // ---- high Guba trust ----
 E({id:'ut_g_line', w:4, cond:S=>!S.ch2 && S.guba>=70 && S.luka>0 && S.pos>=3 && !S.flags.dealDone && !S.flags.utGubaLine, pic:'prig@phone', scene:'hq',
  title:tx(`ТЕЛЕФОН ГУБЫ`, `ТЕЛЕФОН ГУБИ`, `GUBA'S PHONE`),
  text:tx(`Губа весь день обзванивал старых знакомых в Администрации. Один согласился передать наверх ваши условия. Без телевизора и без Уткина.`,
          `Губа увесь день обдзвонював старих знайомих в Адміністрації. Один погодився передати нагору ваші умови. Решта погодилися, що вас не знають.`,
          `Guba has been working the phones all day. One old contact in the Presidential Administration agreed to pass your terms upstairs. No TV, no Utkin.`),
  ch:[
   C({t:tx(`Передать условия`, `Передати умови`, `Pass on the terms`), flag:'utGubaLine', fx:{rage:-10, luka:8},
    h:tx(`Кремль остынет, на переговорах будет легче`, `Кремль охолоне, на переговорах буде легше`, `The Kremlin cools, talks get easier`),
    res:tx(`Знакомый перезванивает через час: «Передал. Сказали, подумают». В Кремле это почти «да».`, `Знайомий передзвонює за годину: «Передав. Сказали, подумають». У Кремлі це майже «так». Майже.`, `The contact calls back an hour later: "Passed it on. They'll think about it." In Kremlin, that's practically a yes.`)}, -8, 6),
   C({t:tx(`Мы не просить приехали`, `Ми не просити приїхали`, `We didn't come to beg`), flag:'utGubaLine', fx:{morale:8, luka:-6},
    h:tx(`Бойцы оценят. Батька подождёт, но недолго`, `Бійці оцінять. Батько почекає, але недовго`, `The men approve. Lukashenko waits, but not long`),
    res:tx(`Губа убирает телефон в карман. «Ну наконец-то, блядь, одно разумное решение».`, `Губа ховає телефон у кишеню. «Ну нарешті одне розумне рішення».`, `Guba pockets the phone. "Finally, one fucking sensible decision."`)}, 6, -8),
  ]}),
 E({id:'ut_g_deal', cond:S=>fwd(S) && S.guba>=75 && S.luka>0 && S.pos>=6 && !S.flags.dealDone && S.rage<100, pic:'prig@phone', scene:'hq',
  title:tx(`ОСТОРОЖНАЯ СДЕЛКА`, `ОБЕРЕЖНА УГОДА`, `THE CAREFUL DEAL`),
  text:tx(`Губа кладёт перед вами лист: амнистия бойцам, «Вагнер» сохраняется, вы, в Беларусь. Ни Шойгу, ни Герасимова. «Это всё, что дают. Через час не дадут и этого».`,
          `Губа кладе перед вами аркуш: амністія бійцям, «Вагнер» зберігається, ви, до Білорусі. Ні Шойгу, ні Герасимова. «Це все, що дають. За годину не дадуть і цього».`,
          `Guba slides a sheet across: amnesty for the men, Wagner stays intact, you go to Belarus. No Shoigu, no Gerasimov. "That's all they're offering. In an hour they won't offer even that."`),
  ch:[
   {t:tx(`Подписать`, `Підписати`, `Sign it`), end:'gubadeal',
    h:tx(`Конец марша без крови. Шойгу остаётся на месте`, `Кінець маршу без крові. Шойгу лишається на місці`, `The march ends without bloodshed. Shoigu keeps his job`)},
   C({t:tx(`Порвать`, `Порвати`, `Tear it up`), fx:{luka:-10, morale:6},
    h:tx(`Марш продолжается. Бойцы воспрянут, Батька разочаруется`, `Марш триває. Бійці збадьоряться, Батько розчарується`, `The march goes on. Morale up, Lukashenko is disappointed`),
    res:tx(`Губа собирает обрывки и складывает в папку. «На случай, если передумаете».`, `Губа збирає клаптики й складає в папку. «На випадок, якщо передумаєте».`, `Guba gathers the scraps into a folder. "In case you change your mind."`)}, 8, -12),
  ]}),
 E({id:'ut_g_rest', w:3, cond:S=>fwd(S) && S.guba>=70 && S.pos>=2 && S.morale<60, pic:'prig@think', scene:'road',
  title:tx(`ГУБА ТРЕБУЕТ ПРИВАЛ`, `ГУБА ВИМАГАЄ ПРИВАЛУ`, `GUBA CALLS A BREAK`),
  text:tx(`Губа: «Водители сутки за рулём. Ты видел, как они едут? Как в жопу пьяные. Два часа сна, или мы сами себя победим». Уткин считает, что спать будут потом.`,
          `Губа: «Водії добу за кермом. Ти бачив, як вони їдуть? Дві години сну, або ми переможемо самі себе». Уткін вважає, що спатимуть потім.`,
          `Guba: "The drivers have been at the wheel for a day. Have you seen them drive? Like they're shitfaced. Two hours of sleep, or we defeat ourselves." Utkin says sleep can wait.`),
  ch:[
   C({t:tx(`Привал`, `Привал`, `Take the break`), fx:{morale:12},
    h:tx(`Бойцы отдохнут. Потеряем час`, `Бійці відпочинуть. Утратимо годину`, `The men rest. We lose an hour`),
    run:()=>{ if(hourTick()) return ''; return t3(`Колонна спит прямо на трассе. Губа выключает телефон, впервые за день.`, `Колона спить просто на трасі. Губа вимикає телефон, уперше за день.`, `The column sleeps right on the highway. Guba turns his phone off for the first time all day.`); }}, -5, 6),
   C({t:tx(`Ехать дальше`, `Їхати далі`, `Keep going`), fx:{morale:-4},
    h:tx(`Время сохраним. Есть риск, что кто-то уснёт за рулём`, `Час збережемо. Є ризик, що хтось засне за кермом`, `Saves time. Someone may fall asleep at the wheel`),
    run:()=>chance(0.65, ()=>t3(`Водители пьют энергетики литрами. Уткин едет в первой машине и не моргает.`, `Водії п'ють енергетики літрами. Уткін їде в першій машині й не кліпає.`, `The drivers chug energy drinks by the litre. Utkin rides up front and doesn't blink.`),
      ()=>{ apply({fighters:-80}); return t3(`Наливник уходит в кювет. Восемьдесят человек выбыли до утра.`, `Бензовоз іде в кювет. Вісімдесят людей вибули до ранку.`, `A fuel truck rolls into a ditch. Eighty men are out till morning.`); })}, 5, -5),
  ]}),
 // ---- low Utkin trust: the split ----
 E({id:'ut_lo_rift', cond:S=>!S.ch2 && here(S) && S.utk<=30 && S.pos>=2 && !S.flags.utRift, pic:'UT',
  title:tx(`УТКИН ОТДЕЛЬНО`, `УТКІН ОКРЕМО`, `UTKIN KEEPS HIS DISTANCE`),
  text:tx(`Люди Уткина встали отдельно от колонны и греют свой котелок. На доклады Уткин отвечает одним словом: «Есть».`,
          `Люди Уткіна стали окремо від колони й гріють свій казанок. На доповіді Уткін відповідає одним словом: «Є».`,
          `Utkin's men have parked apart from the column and are cooking their own pot. Utkin answers every report with one word: "Copy."`),
  ch:[
   C({t:tx(`Поговорить с ним`, `Поговорити з ним`, `Talk to him`), flag:'utRift',
    h:tx(`Уткин оттает. Уйдёт час`, `Уткін відтане. Піде година`, `Utkin thaws. Costs an hour`),
    run:()=>{ if(hourTick()) return ''; return t3(`Вы час стоите у его машины. Говорит в основном Уткин, что само по себе событие. Следующий план, его.`, `Ви годину стоїте біля його машини. Говорить переважно Уткін, що саме по собі подія. Наступний план, його.`, `You spend an hour by his truck. Utkin does most of the talking, which is an event in itself. The next plan is his.`); }}, 15, -3),
   C({t:tx(`Оставить как есть`, `Залишити як є`, `Leave it`), flag:'utRift',
    h:tx(`Время сохраним. Уткин отдалится ещё больше`, `Час збережемо. Уткін віддалиться ще більше`, `Saves time. Utkin drifts further`),
    res:tx(`Губа говорит, что всё нормально. «На чиле». Он так говорит с утра.`, `Губа каже, що все нормально. «На чілі». Він так каже з ранку.`, `Guba says everything's fine. "Chill." He's been saying that since morning.`)}, -6, 4),
  ]}),
 E({id:'ut_lo_split', cond:S=>here(S) && S.utk<=15 && S.pos>=2 && S.fighters>=3000, pic:'UT',
  title:tx(`УТКИН УХОДИТ`, `УТКІН ІДЕ`, `UTKIN WALKS`),
  text:dy(`Уткин выстраивает своих у машин. «Ты слушаешь штабных. Я, нет. Пойдём своей дорогой». С ним около {n} человек.`,
          `Уткін шикує своїх біля машин. «Ти слухаєш штабних. Я, ні. Підемо своєю дорогою». З ним приблизно {n} людей.`,
          `Utkin lines his men up by the trucks. "You listen to staffers. I don't. We go our own way." About {n} men stand with him.`),
  ch:[
   {t:tx(`Отпустить`, `Відпустити`, `Let him go`),
    h:dy(`Потеряем {n} бойцов, остальные приуныют. Уткин может вернуться`, `Утратимо {n} бійців, решта занепаде духом. Уткін може повернутися`, `We lose {n} men and morale dips. Utkin may come back`),
    run:()=>{ goAway(); return t3(`Колонна Уткина сворачивает на просёлок. Никто не машет. Губа впервые за день молчит.`, `Колона Уткіна звертає на путівець. Ніхто не махає. Губа вперше за день мовчить.`, `Utkin's column turns off onto a dirt road. Nobody waves. Guba is silent for the first time all day.`); }},
   {t:tx(`Уговорить остаться`, `Умовити залишитися`, `Talk him into staying`),
    h:tx(`Шанс тем выше, чем решительнее бойцы. Не выйдет, уйдёт всё равно`, `Шанс тим вищий, чим рішучіші бійці. Не вийде, піде однаково`, `The higher the morale, the better the odds. If it fails, he leaves anyway`),
    run:()=>chance(0.25 + S.morale/200, ()=>{ S.utk = 35; return t3(`Уткин долго молчит, потом садится обратно в машину. «Последний раз».`, `Уткін довго мовчить, потім сідає назад у машину. «Останній раз».`, `Utkin is silent for a long time, then gets back in the truck. "Last time."`); },
      ()=>{ goAway(); return t3(`Уткин выслушивает и отдаёт честь. Не вам, колонне. И уводит своих.`, `Уткін вислуховує й віддає честь. Не вам, колоні. І веде своїх.`, `Utkin hears you out and salutes. Not you, the column. Then he leads his men away.`); })},
   {t:tx(`Арестовать, как советует Губа`, `Заарештувати, як радить Губа`, `Arrest him, as Guba advises`),
    h:tx(`Если получится, его люди останутся с нами, но бойцы приуныют. Если нет, бой внутри колонны`, `Якщо вийде, його люди залишаться з нами, але бійці занепадуть духом. Якщо ні, бій усередині колони`, `If it works, his men stay but morale drops. If not, a fight inside the column`),
    run:()=>chance(0.4, ()=>{ S.flags.utGone = 1; S.flags.utArrest = 1; S.flags.utGoneH = S.hour; apply({morale:-15}); utlT(0, 10);
      return t3(`Уткина разоружают у его же машины. Его люди остаются в колонне и смотрят на вас так, что Губа просит охрану.`, `Уткіна роззброюють біля його ж машини. Його люди лишаються в колоні й дивляться на вас так, що Губа просить охорону.`, `Utkin is disarmed by his own truck. His men stay in the column and look at you in a way that makes Guba ask for bodyguards.`); },
      ()=>{ finish('utmutiny'); return ''; })},
  ]}),
 E({id:'ut_gone_news', cond:S=>!S.ch2 && S.flags.utGone && !S.flags.utArrest && !S.flags.utBack && !S.flags.utAlly && !S.flags.utDisown && S.hour>=(S.flags.utGoneH||0)+2, pic:'phone', scene:'hq',
  title:tx(`ГДЕ УТКИН`, `ДЕ УТКІН`, `WHERE'S UTKIN`),
  text:tx(`Telegram-каналы пишут: группа Уткина параллельной дорогой вышла к военному аэродрому и заняла его без единого выстрела. Кремль не понимает, сколько у вас колонн.`,
          `Telegram-канали пишуть: група Уткіна паралельною дорогою вийшла до військового аеродрому й зайняла його без жодного пострілу. Кремль не розуміє, скільки у вас колон. Ви теж.`,
          `Telegram channels report Utkin's group took a military airfield via a side road without firing a shot. The Kremlin can't work out how many columns you have.`),
  ch:[
   C({t:tx(`Связаться по рации`, `Зв'язатися по рації`, `Raise him on the radio`), flag:'utAlly', fx:{rage:8},
    h:tx(`Действуем заодно: вертолётам станет не до нас, Кремль разозлится. Уткин может вернуться`, `Діємо разом: гелікоптерам стане не до нас, Кремль розлютиться. Уткін може повернутися`, `Act in concert: the choppers get busy elsewhere, the Kremlin gets angrier. Utkin may come back`),
    run:()=>{ quiet(3); return t3(`Уткин отвечает с третьего вызова: «Слышу». Больше ничего, но вертушки уходят к нему.`, `Уткін відповідає з третього виклику: «Чую». Більше нічого, але гелікоптери йдуть до нього.`, `Utkin answers on the third call: "Copy." Nothing else, but the choppers peel off toward him.`); }}, 10, -5),
   C({t:tx(`Публично откреститься`, `Публічно відхреститися`, `Disown him publicly`), flag:'utDisown', fx:{rage:-10, morale:-6},
    h:tx(`Кремль остынет. Бойцы приуныют, Уткин не вернётся`, `Кремль охолоне. Бійці занепадуть духом, Уткін не повернеться`, `The Kremlin cools. Morale dips, Utkin won't be back`),
    res:tx(`Вы пишете в канал: «Группа Уткина действует самостоятельно». Бойцы читают. Молча.`, `Ви пишете в канал: «Група Уткіна діє самостійно». Бійці читають. Мовчки.`, `You post: "Utkin's group is acting independently." The men read it. In silence.`)}, -10, 6),
  ]}),
 E({id:'ut_gone_help', cond:S=>!S.ch2 && S.flags.utGone && !S.flags.utArrest && !S.flags.utBack && S.hour>=(S.flags.utGoneH||0)+4, pic:'prig@phone', scene:'road',
  title:tx(`УТКИН ПРОСИТ ПОМОЩИ`, `УТКІН ПРОСИТЬ ДОПОМОГИ`, `UTKIN NEEDS HELP`),
  text:tx(`По рации голос Уткина, и впервые за всё время это просьба. Его группу зажали у переезда, вертолёты над головой. «Двести человек. Больше не прошу».`,
          `По рації голос Уткіна, і вперше за весь час це прохання. Його групу затиснули біля переїзду, над головою гелікоптери. «Двісті людей. Більше не прошу».`,
          `Utkin on the radio, and for the first time ever it's a request. His group's pinned at a rail crossing, helicopters overhead. "Two hundred men. That's all I'm asking."`),
  ch:[
   C({t:tx(`Послать двести`, `Послати двісті`, `Send two hundred`), fx:{fighters:-200},
    h:tx(`Потеряем 200 человек сейчас. Скорее всего, Уткин вернётся к вам`, `Утратимо 200 людей зараз. Найімовірніше, Уткін повернеться до вас`, `Lose 200 men now. Utkin will most likely come back to you`),
    run:()=>{ S.flags.utAlly = 1; S.flags.utDisown = 0; return t3(`Двести уходят к переезду. По рации слышно, как Уткин говорит кому-то: «Я же говорил».`, `Двісті йдуть до переїзду. По рації чути, як Уткін каже комусь: «Я ж казав».`, `Two hundred head for the crossing. Over the radio you hear Utkin tell someone: "Told you."`); }}, 12, -6),
   C({t:tx(`Не посылать`, `Не посилати`, `Send no one`), fx:{morale:-10},
    h:tx(`Людей сохраним. Бойцы это запомнят, Уткин не вернётся`, `Людей збережемо. Бійці це запам'ятають, Уткін не повернеться`, `We keep the men. The column remembers, and Utkin won't be back`),
    run:()=>{ S.flags.utBack = 1; return t3(`Через час Уткин выходит на связь: прорвались сами. Разговаривать с вами он больше не будет.`, `За годину Уткін виходить на зв'язок: прорвалися самі. Розмовляти з вами він більше не буде.`, `An hour later Utkin comes back on the radio: they broke out on their own. He's done talking to you.`); }}, -10, 5),
  ]}),
 E({id:'ut_gone_back', cond:S=>S.flags.utGone && !S.flags.utArrest && !S.flags.utBack && !S.flags.utDisown && S.hour>=(S.flags.utGoneH||0)+2 && (!!S.ch2 || (S.dir>0 && S.pos>=8) || S.fighters<5000 || S.flags.utAlly), pic:'UT',
  title:tx(`УТКИН ВЕРНУЛСЯ`, `УТКІН ПОВЕРНУВСЯ`, `UTKIN IS BACK`),
  text:tx(`На горизонте пыль. Это колонна Уткина, злее и меньше, чем ушла. Уткин выходит из машины: «Я не к тебе. Я к своим».`,
          `На обрії пил. Це колона Уткіна, зліша й менша, ніж пішла. Уткін виходить із машини: «Я не до тебе. Я до своїх».`,
          `Dust on the horizon. It's Utkin's column, angrier and smaller than when it left. He climbs out: "I'm not here for you. I'm here for my men."`),
  ch:[
   {t:tx(`Принять обратно`, `Прийняти назад`, `Take him back`),
    h:tx(`Вернётся часть его людей, бойцы воспрянут. Губа будет против`, `Повернеться частина його людей, бійці збадьоряться. Губа буде проти`, `Some of his men return, morale up. Guba objects`),
    run:()=>{ const n = Math.round((S.flags.utGoneN||800) * (S.flags.utAlly ? 0.85 : 0.6)); S.fighters += n; apply({morale:10});
      S.flags.utGone = 0; S.flags.utBack = 1; S.utk = 45; utlT(0, -10); if(S.ch2) S.ch2.def = clamp(S.ch2.def+5, 0, 100);
      return t3(`Вернулось ${fmt(n)} человек. Уткин встаёт на своё место, будто и не уходил. Губа: «Ну охуеть, вернулся»`, `Повернулося ${fmt(n)} людей. Уткін стає на своє місце, ніби й не йшов. Губа: «Ну ні фіга собі, повернувся»`, `${fmt(n)} men return. Utkin takes his old place like he never left. Guba: "Well fuck me, he's back."`); }},
   {t:tx(`Отказать`, `Відмовити`, `Turn him away`), fx:{morale:-8},
    h:tx(`Губа одобрит. Люди Уткина уйдут насовсем, бойцы приуныют`, `Губа схвалить. Люди Уткіна підуть назовсім, бійці занепадуть духом`, `Guba approves. Utkin's men leave for good, morale dips`),
    run:()=>{ S.flags.utBack = 1; utlT(0, 10); return t3(`Уткин разворачивает машины. Раньше вы не видели, чтобы он уходил первым.`, `Уткін розвертає машини. Раніше ви не бачили, щоб він ішов першим.`, `Utkin turns his trucks around. You'd never seen him be the first to leave before.`); }},
  ]}),
 // ---- both advisors lost ----
 E({id:'ut_both_low', cond:S=>!S.ch2 && here(S) && S.utk<35 && S.guba<35 && S.pos>=2 && !S.flags.utBothLow, pic:'prig@think', scene:'hq',
  title:tx(`НИКТО НЕ СОВЕТУЕТ`, `НІХТО НЕ РАДИТЬ`, `NOBODY'S ADVISING`),
  text:tx(`Уткин отвечает «есть», Губа: «да похуй уже». Оба смотрят в телефоны. Штаб колонны впервые совпал во мнении: решайте сами.`,
          `Уткін відповідає «є», Губа: «та вже однаково». Обидва дивляться в телефони. Штаб колони вперше дійшов згоди: вирішуйте самі.`,
          `Utkin says "copy", Guba says "whatever, fuck it". Both stare at their phones. For once the column's staff agrees on something: you decide.`),
  ch:[
   C({t:tx(`Собрать совещание`, `Зібрати нараду`, `Call a staff meeting`), flag:'utBothLow',
    h:tx(`Оба немного оттают. Уйдёт час`, `Обидва трохи відтануть. Піде година`, `Both thaw a little. Costs an hour`),
    run:()=>{ if(hourTick()) return ''; return t3(`Час совещания. Уткин и Губа ни о чём не договариваются, но хотя бы снова спорят. Это прогресс.`, `Година наради. Уткін і Губа ні про що не домовляються, але хоча б знову сперечаються. Це прогрес.`, `An hour of meeting. Utkin and Guba agree on nothing, but at least they're arguing again. That's progress.`); }}, 10, 10),
   C({t:tx(`Решать одному`, `Вирішувати самому`, `Go it alone`), flag:'utBothLow', fx:{hype:8, morale:-5},
    h:tx(`Шум в сети. Бойцы приуныют`, `Галас у мережі. Бійці занепадуть духом`, `Buzz online. Morale dips`),
    res:tx(`Telegram пишет, что вы ведёте колонну в одиночку. Это правда, и это хуже, чем звучит.`, `Telegram пише, що ви ведете колону самотужки. Це правда, і це гірше, ніж звучить.`, `Telegram says you're running the column solo. True, and worse than it sounds.`)}, -3, -3),
  ]}),
];
function goAway(){ const n = loyal(); S.flags.utGoneN = n; S.flags.utGone = 1; S.flags.utGoneH = S.hour; S.fighters = Math.max(0, S.fighters - n); apply({morale:-8}); log(T(UI.utlGone) + ' −' + fmt(n), 'bad'); }
EVENTS.push(...PLANS, ...EV);

// ===================== endings =====================
Object.assign(ENDINGS, {
  utnight:{tier:'win', pic:'army',
    title:tx(`НОЧНОЙ ШТУРМ`, `НІЧНИЙ ШТУРМ`, `NIGHT ASSAULT`),
    text:tx(`Три колонны входят в Москву среди ночи, по Каширке, Варшавке и Симферопольке. Росгвардия на постах спит, экскаваторы стоят без водителей. К рассвету вы у Садового кольца, и первое, что видят проснувшиеся москвичи, танк у кофейни. Песков на брифинге говорит, что президент в курсе. Уткин говорит: «Я же говорил». Альтернативная история, конечно.`,
            `Три колони заходять у Москву серед ночі: Каширкою, Варшавкою і Сімферополькою. Росгвардія на постах спить, екскаватори стоять без водіїв. До світанку ви на Садовому, і перше, що бачать москвичі, які прокинулися, танк біля кав'ярні. Москвичі з ним фотографуються: Ростов їх навчив. Пєсков каже, що президент у курсі. Уткін каже: «Я ж казав».`,
            `Three columns roll into Moscow in the dead of night down Kashirka, Varshavka and Simferopolka. Rosgvardia is asleep at the posts; the excavators have no drivers. By dawn you're at the Garden Ring, and the first thing waking Muscovites see is a tank outside a coffee chain. Peskov tells the briefing the president is aware. Utkin says: "Told you." Alternate history, obviously.`),
    why:tx(`Почему: вы слушали Уткина до самой Москвы и вошли в город ночью с {f} бойцами и {m}% решимости, пока столица спала.`,
           `Чому: ви слухали Уткіна до самої Москви й зайшли в місто вночі з {f} бійцями і {m}% рішучості, поки столиця спала, як і весь цей день.`,
           `Why: you listened to Utkin all the way to Moscow and went in at night with {f} fighters and {m}% morale, while the capital slept.`)},
  gubadeal:{tier:'neu', pic:'prig@phone',
    title:tx(`ОСТОРОЖНАЯ СДЕЛКА`, `ОБЕРЕЖНА УГОДА`, `THE CAREFUL DEAL`),
    text:tx(`Губа подписывает бумагу, которую никто никогда не опубликует. Колонна разворачивается без единого выстрела: бойцам амнистия, «Вагнеру», сохранение, вам: Беларусь. Шойгу на своём месте, Герасимов на своём. Уткин молча едет в последней машине. Губа: «Скучно, зато все живые». Для него это высшая оценка.`,
            `Губа підписує папір, який ніхто ніколи не опублікує. Колона розвертається без жодного пострілу: бійцям амністія, «Вагнеру», збереження, вам: Білорусь. Шойгу на своєму місці, Герасимов на своєму, снарядів як не було, так і нема. Уткін мовчки їде в останній машині. Губа: «Нудно, зате всі живі».`,
            `Guba signs a paper nobody will ever publish. The column turns around without firing a shot: amnesty for the men, Wagner stays intact, Belarus for you. Shoigu keeps his job, so does Gerasimov. Utkin rides in the last truck and says nothing. Guba: "Boring, but everyone's alive." From him, that's the highest praise.`),
    why:tx(`Почему: вы слушали Губу, и к {n} он подготовил сделку, которую Кремль мог подписать, не теряя лица. Лицо, главное, что у них осталось.`,
           `Чому: ви слухали Губу, і до {n} він підготував угоду, яку Кремль міг підписати, не втрачаючи обличчя. Обличчя це все, що в них лишилося після цього дня.`,
           `Why: you listened to Guba, and by {n} he had a deal the Kremlin could sign without losing face. Face is the one thing they had left.`)},
  utmutiny:{tier:'lose', pic:'army',
    title:tx(`МЯТЕЖ В МЯТЕЖЕ`, `ЗАКОЛОТ У ЗАКОЛОТІ`, `A MUTINY WITHIN THE MUTINY`),
    text:tx(`Попытка арестовать Уткина заканчивается тем, что его люди арестовывают охрану Губы. Полколонны стоит напротив другой половины, и никто уже не понимает, кто здесь мятежник. Кремлю ничего не нужно делать: вертолёты просто кружат и снимают. Губа: «Ну всё, пиздец». К вечеру колонна расходится в две стороны.`,
            `Спроба заарештувати Уткіна закінчується тим, що його люди заарештовують охорону Губи. Пів колони стоїть навпроти другої половини, і ніхто вже не розуміє, хто тут заколотник. Кремлю нічого не треба робити, він займається улюбленою справою: чекає. Губа: «Ну все, капець». До вечора колона розходиться у два боки.`,
            `The attempt to arrest Utkin ends with his men arresting Guba's bodyguards. Half the column faces the other half, and nobody can tell who the mutineer is anymore. The Kremlin doesn't lift a finger; the helicopters just circle and film. Guba: "Well, we're fucked." By evening the column has split in two directions.`),
    why:tx(`Почему: вы перестали слушать Уткина, а потом попытались его арестовать. В колонне из {f} человек, которые верят полевым командирам больше, чем штабу, это была плохая идея.`,
           `Чому: ви перестали слухати Уткіна, а потім спробували його заарештувати. У колоні з {f} людей, які вірять польовим командирам більше, ніж штабу, це була погана ідея.`,
           `Why: you stopped listening to Utkin, then tried to arrest him. In a column of {f} men who trust field commanders over staff, that was a bad idea.`)},
});
Object.defineProperty(ENDINGS.utnight, 'pic', {get:()=> utlPic(), enumerable:true});

// ===================== MKAD: Utkin's night assault / Guba's deal =====================
{ const m = EVENTS.find(e=>e.id==='x_mkad');
  if(m){ const i = m.ch.findIndex(c=>c.end==='dayoff');
    m.ch.splice(i < 0 ? m.ch.length : i, 0,
      {t:tx(`Ночной штурм по плану Уткина`, `Нічний штурм за планом Уткіна`, `Utkin's night assault`), need:S=>here(S) && S.flags.utPlan && S.utk>=60,
       h:tx(`Хватит 7 000 бойцов и решимости от 50%. Чем больше доверия Уткину, тем вернее. Не выйдет, разгром`, `Вистачить 7 000 бійців і рішучості від 50%. Що більше довіри Уткіну, то вірніше. Не вийде, розгром`, `Needs 7,000 fighters and 50%+ morale. The more you trust Utkin, the better the odds. If it fails, a rout`),
       run:()=>{ const ok = S.fighters >= 7000 && S.morale >= 50 && RNG() < 0.55 + (S.utk-60)/80; finish(ok ? 'utnight' : 'stormed'); return ''; }},
      {t:tx(`Сделка, которую готовил Губа`, `Угода, яку готував Губа`, `Guba's prepared deal`), need:S=>S.guba>=70 && S.luka>0 && !S.flags.dealDone,
       h:tx(`Без крови: амнистия и Беларусь, без отставок`, `Без крові: амністія й Білорусь, без відставок`, `No bloodshed: amnesty and Belarus, no resignations`), end:'gubadeal'}); } }

// ===================== engine hooks =====================
const _ns = newState;
newState = function(){ const s = _ns.apply(this, arguments); s.utk = 50; s.guba = 50; return s; };

// v6 chain «Уткин против Штиля» feeds the meters once
function sync(){ if(!S) return; utlInit(); const f = S.flags;
  if(f.sideUtkin && !f.utSyncU){ f.utSyncU = 1; utlT(12, -8); }
  if(f.sideShtil && !f.utSyncS){ f.utSyncS = 1; utlT(-10, 12); } }

const _sp = specials;
specials = function(){ const out = _sp.apply(this, arguments);
  try { if(!S || S.ch2 || S.pos < 1 || (S.dir > 0 && S.pos >= ROUTE.length-1)) return out; utlInit();
    const sfx = S.pos + (S.dir < 0 ? 'b' : ''), key = 'utk' + sfx, vkey = 'utkv' + sfx;
    if(!S.sp[vkey]){ const p = planFor(); if(p) S.sp[vkey] = p; }
    const id = S.sp[vkey]; if(!id) return out; const ev = PLANS.find(p=>p.id===id);
    const used = !!S.sp[key], gone = !!S.flags.utGone, mute = S.utk < 20;
    out.push({t:UI.utlAdvT, h:ev.adv, fx:{}, ok: !used && !gone && !mute, why: gone ? T(UI.utlGone) : used ? T(UI.once) : T(UI.utlMute),
      fn:()=>{ snap(); S.sp[key] = 1; S.fired[id] = 0; if(!S.queue.includes(id)) S.queue.unshift(id); save(); nextEvent(); }});
  } catch(e){ console.warn(e); }
  return out; };

const _march = march;
march = function(){ if(!S) return _march.apply(this, arguments); utlInit();
  const pos0 = S.pos; let night = false;
  if(S.flags.utNight && !S.ch2 && legHours() && S.fuel >= legFuel()){ S.flags.utNight = 0; night = true; S.forced = 1;
    if(RNG() < 0.33){ const l = 150; S.fighters = Math.max(0, S.fighters - l); log(t3(`Ночью без фар: «Уралы» в кювете`, `Уночі без фар: «Урали» в кюветі`, `Lights off at night: trucks in the ditch`) + ' −' + l, 'bad');
      report(utlPic(), tx(`НОЧЬ БЕЗ ФАР`, `НІЧ БЕЗ ФАР`, `LIGHTS OFF`), t3(`Три «Урала» нашли кювет раньше, чем колонна нашла дорогу. Минус 150 человек до утра.`, `Три «Урали» знайшли кювет раніше, ніж колона знайшла дорогу. Мінус 150 людей до ранку.`, `Three trucks found the ditch before the column found the road. 150 men out till morning.`), 1, 'road'); } }
  const r = _march.apply(this, arguments);
  if(night) S.morale = clamp(S.morale + 15, 0, 100);
  if(S.pos !== pos0 && S.flags.utGrp && !S.end){ const n = S.flags.utGrp.n; S.fighters += n; S.flags.utGrp = null; log(t3(`Группа Уткина догнала колонну`, `Група Уткіна наздогнала колону`, `Utkin's strike group rejoins`) + ' +' + n, 'good'); }
  return r; };

const _tb = turnBack;
turnBack = function(){ if(S){ utlInit(); utlT(-8, 3); } return _tb.apply(this, arguments); };

const KEY = ['ut_lo_split','ut_gone_back','ut_hi_plan','ut_g_deal','ut_lo_rift','ut_gone_news','ut_gone_help','ut_both_low'];
const pushKey = (ids) => { for(const id of ids){ const e = EVENTS.find(x=>x.id===id); if(!e || S.fired[id] || S.queue.includes(id)) continue;
  let ok = false; try { ok = e.cond(S); } catch(err){} if(ok){ S.queue.push(id); return; } } };
const _qe = queueEvents;
queueEvents = function(){ const r = _qe.apply(this, arguments); try { if(S && !S.end){ sync(); pushKey(KEY); } } catch(e){ console.warn(e); } return r; };

const _rh = rHold;
rHold = function(){ try { if(S && S.ch2 && !S.end){ sync(); pushKey(['ut_counter','ut_gone_back','ut_lo_split']); } } catch(e){ console.warn(e); }
  return _rh.apply(this, arguments); };

const _lev = leverage;
leverage = function(){ return _lev.apply(this, arguments) + (S && S.flags.utHostage ? 8 : 0) + (S && S.flags.utGubaLine ? 6 : 0); };

// Utkin's advisor line knows how much he trusts you
if(typeof utkinLine === 'function'){ const _ul = utkinLine;
  const LO = [tx(`Есть.`, `Є.`, `Copy.`), tx(`Как скажете. Губа же скажет.`, `Як скажете. Губа ж скаже.`, `Whatever you say. Or whatever Guba says.`), tx(`Я своё сказал.`, `Я своє сказав.`, `I've said my piece.`)];
  const HI = [tx(`Есть план. Спрашивай.`, `Є план. Питай.`, `Got a plan. Ask.`), tx(`Ты слушаешь, я веду. Так и дойдём.`, `Ти слухаєш, я веду. Так і дійдемо.`, `You listen, I lead. That's how we get there.`)];
  utkinLine = function(){ if(!S) return _ul.apply(this, arguments); const f = S.flags, k = (S.pos*5 + S.hour) ;
    if(f.utGone && f.utArrest) return tx(`Я под арестом, а колонна всё равно едет медленнее, чем при мне.`, `Я під арештом, а колона однаково їде повільніше, ніж за мене.`, `I'm under arrest, and the column's still slower than when I ran it.`);
    if(f.utGone) return f.utAlly ? tx(`На связи. Иду параллельно.`, `На зв'язку. Іду паралельно.`, `On the net. Moving parallel.`) : tx(`Иду своей дорогой. Не ищи.`, `Іду своєю дорогою. Не шукай.`, `Going my own way. Don't look for me.`);
    if(S.utk != null && S.utk < 30) return LO[k % LO.length];
    if(S.utk >= 75 && k % 3 === 0) return HI[k % HI.length];
    return _ul.apply(this, arguments); }; }

// trust meter, appended to Utkin's line
const _render = render;
render = function(){ const r = _render.apply(this, arguments);
  try { if(window.__autoplay || !S || S.end) return r; utlInit(); sync(); const A = $('actions'); if(!A || A.querySelector('.utl-tr')) return r;
    const s = document.createElement('span'); s.className = 'utl-tr'; s.style.cssText = 'opacity:.65;font-size:12px;white-space:nowrap';
    s.textContent = ` · ${T(UI.utlTr)}: ${T(UI.utkin)} ${Math.round(S.utk)} / ${T(tx('Губа','Губа','Guba'))} ${Math.round(S.guba)}`;
    const u = A.querySelector('.adv.utk'); if(u) u.appendChild(s);
    else { const d = document.createElement('div'); d.className = 'adv utk'; d.appendChild(s); const first = A.querySelector('.adv'); if(first) first.after(d); else A.prepend(d); }
  } catch(e){ console.warn(e); }
  return r; };

window.UTL = {plans:PLANS.map(p=>p.id), events:EV.map(e=>e.id)};
})();
