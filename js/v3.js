// ===================== v0.3: stops, branches, finale =====================
Object.assign(UI, {
  undo:     {ru:`Ход назад`, uk:`Хід назад`, en:`Step back`},
  undoFx:   {ru:`вернуться к прошлому решению`, uk:`повернутися до попереднього рішення`, en:`return to your last decision`},
  undone:   {ru:`Откат на ход назад`, uk:`Відкат на хід назад`, en:`Stepped back`},
  shtil:    {ru:`Лёша «Губа»`, uk:`Льоша «Губа»`, en:`Lyosha "Guba"`},
  thinks:   {ru:`Вы думаете`, uk:`Ви думаєте`, en:`You think`},
  freeT:    {ru:`· без потери времени`, uk:`· без втрати часу`, en:`· takes no time`},
  risk:     {ru:`риск`, uk:`ризик`, en:`risky`},
  stopHdr:  {ru:`ОСТАНОВКА`, uk:`ЗУПИНКА`, en:`STOP`},
  picks:    {ru:`Успеете сделать: {n}`, uk:`Встигнете зробити: {n}`, en:`Time for: {n}`},
  picks0:   {ru:`Колонна ждёт приказа`, uk:`Колона чекає наказу`, en:`The column awaits orders`},
  leave:    {ru:`ДАЛЬШЕ`, uk:`ДАЛІ`, en:`MOVE ON`},
  goFwd:    {ru:`▶ На {n}`, uk:`▶ На {n}`, en:`▶ To {n}`},
  goBack:   {ru:`◀ Назад на {n}`, uk:`◀ Назад на {n}`, en:`◀ Back to {n}`},
  legFx:    {ru:`{h} ч в пути · топливо −{f}`, uk:`{h} год у дорозі · пальне −{f}`, en:`{h}h on the road · fuel −{f}`},
  digIn:    {ru:`⛺ Окопаться здесь`, uk:`⛺ Окопатися тут`, en:`⛺ Dig in here`},
  digInFx:  {ru:`1 час · новые варианты · Кремль стягивает силы ({w}/3)`, uk:`1 година · нові варіанти · Кремль стягує сили ({w}/3)`, en:`1 hour · new options · the Kremlin closes in ({w}/3)`},
  retreat:  {ru:`↩ Повернуть на Ростов`, uk:`↩ Повернути на Ростов`, en:`↩ Turn back to Rostov`},
  retreatFx:{ru:`заслонов на пути: {r} · без них дорога опасна`, uk:`заслонів на шляху: {r} · без них дорога небезпечна`, en:`rear guards: {r} · without them the road is deadly`},
  toMkad:   {ru:`▶ К МКАД: решать`, uk:`▶ До МКАДу: вирішувати`, en:`▶ To the ring road: decide`},
  dealB:    {ru:`☎ Переговоры`, uk:`☎ Переговори`, en:`☎ Negotiate`},
  noFuelLeg:{ru:`не хватит топлива`, uk:`не вистачить пального`, en:`not enough fuel`},
  rearHere: {ru:`здесь стоит ваш заслон`, uk:`тут стоїть ваш заслін`, en:`your rear guard holds here`},
  gar:      {ru:`гарнизон`, uk:`гарнізон`, en:`garrison`},
  nogar:    {ru:`без гарнизона`, uk:`без гарнізону`, en:`no garrison`},
  dirBack:  {ru:`отступление`, uk:`відступ`, en:`retreating`},
  ambushT:  {ru:`ЗАСАДА`, uk:`ЗАСІДКА`, en:`AMBUSH`},
  ambush:   {ru:`На подъезде к {n} колонну ждали. Заслона здесь не было. Потери: {lost} бойцов.`, uk:`На під'їзді до {n} колону чекали. Заслону тут не було. Втрати: {lost} бійців.`, en:`They were waiting outside {n}. No rear guard here. Losses: {lost} fighters.`},
  safeBack: {ru:`Заслон у {n} держит дорогу. Колонна проходит без потерь.`, uk:`Заслін біля {n} тримає дорогу. Колона проходить без втрат.`, en:`The rear guard at {n} holds the road. The column passes without losses.`},
  help:     {ru:`Цель, дойти до Москвы или выторговать сделку до полуночи 24 июня.\n\n• В каждом городе начштаба Губа докладывает обстановку. Успеете сделать 3 дела, мелочи «без потери времени», бесплатно. Потом решайте: дальше, окопаться, назад или переговоры.\n• Где есть гарнизон, можно договариваться с военными. Где нет, оставить заслон: он прикроет вас, если придётся отступать.\n• Бойцы, меньше 2 500, и колонне конец. Топливо, без него никуда.\n• Решимость и поддержка народа решают, пустят ли вас дальше.\n• Движуха, злость Кремля. На максимуме прилетает авиация.\n• В Москве с маленькой колонной делать нечего.\n• Ошиблись: «Ход назад», даже после поражения.`,
             uk:`Мета, дійти до Москви або виторгувати угоду до півночі 24 червня.\n\n• У кожному місті начштабу Губа доповідає обстановку. Встигнете зробити 3 справи, дрібниці «без втрати часу», безкоштовно. Потім вирішуйте: далі, окопатися, назад чи переговори.\n• Де є гарнізон, можна домовлятися з військовими. Де немає, залишити заслін: він прикриє, якщо доведеться відступати.\n• Бійці, менше 2 500, і колоні кінець. Пальне, без нього нікуди.\n• Рішучість і підтримка народу вирішують, чи пропустять вас далі.\n• Двіж, злість Кремля. На максимумі прилітає авіація.\n• У Москві з маленькою колоною робити нічого.\n• Помилилися: «Хід назад», навіть після поразки.`,
             en:`Goal: reach Moscow or cut a deal before midnight, June 24.\n\n• At each stop your chief of staff, Guba, briefs you. You have time for 3 things; small stuff that "takes no time" is free. Then decide: move on, dig in, turn back or negotiate.\n• Garrison towns: talk to the military. No garrison: leave a rear guard; it covers you if you have to retreat.\n• Fighters: below 2,500 and the column is done. Fuel: no fuel, no road.\n• Morale and public support decide whether they let you through.\n• Commotion is the Kremlin's fury. At max, the air force shows up.\n• Don't show up in Moscow with a small column.\n• Made a mistake? "Step back" works even after defeat.`},
});

// Base stop options (always offered where they apply). The pool is extended by STOPS (js/stops.js).
const BASE_STOPS = [
  {id:'refuel', need:'fuel', always:1, t:{ru:`Заправиться`, uk:`Заправитися`, en:`Refuel`},
   d:{ru:`заправка «за счёт Минобороны»`, uk:`заправка «за рахунок Міноборони»`, en:`"on the Ministry of Defense's tab"`},
   fx:{fuel:25}, res:{ru:`Колонна заправлена. Чек выписали на Минобороны. Его никто не оплатит.`, uk:`Колону заправлено. Чек виписали на Міноборони. Його ніхто не оплатить.`, en:`Tanks full. The receipt is made out to the Ministry of Defense. Nobody will ever pay it.`}},
  {id:'siphon', need:'nofuel', always:1, t:{ru:`Слить солярку у местных`, uk:`Злити солярку в місцевих`, en:`Siphon diesel off locals`},
   d:{ru:`трактора, грузовики, «Нива» председателя`, uk:`трактори, вантажівки, «Нива» голови`, en:`tractors, trucks, the chairman's Lada`},
   fx:{fuel:15, love:-4}, res:{ru:`Солярку слили. Председатель записал номер колонны. Записал на всякий случай.`, uk:`Солярку злили. Голова записав номер колони. На всяк випадок.`, en:`Diesel acquired. The chairman wrote down your plate numbers. Just in case.`}},
];

const tx = (ru, uk, en) => ({ru, uk, en});
// Story branches that the engine queues explicitly (no w/cond/at: never drawn at random).
EVENTS.push(
  {id:'x_block', pic:'army',
   title:tx(`БЛОКПОСТ`, `БЛОКПОСТ`, `CHECKPOINT`),
   text:tx(`На въезде грузовики с песком, бетонные блоки и рота срочников. Старший лейтенант просит «не создавать ситуацию». Ему 23 года, и ситуацию создавать он тоже не хочет.`,
           `На в'їзді вантажівки з піском, бетонні блоки й рота строковиків. Старший лейтенант просить «не створювати ситуацію». Йому 23, і ситуацію він теж створювати не хоче.`,
           `Sand trucks, concrete blocks and a company of conscripts. A 23-year-old lieutenant asks you to "not create a situation". He doesn't want one either.`),
   ch:[
    {t:tx(`Прорываться`, `Проривати`, `Break through`), h:tx(`Быстро, потери небольшие, при решимости от 60%, вдвое меньше. Кремль взбесится`, `Швидко, втрати невеликі, при рішучості від 60%, удвічі менші. Кремль сказиться`, `Fast, light losses (halved at 60%+ morale). The Kremlin sees red`), run:()=>{ const l = Math.round((60 + RNG()*120) * (S.morale>=60 ? 0.5 : 1)); S.fighters -= l; S.rage = clamp(S.rage+10,0,100); S.love = clamp(S.love-6,0,100); S.flags.shots = (S.flags.shots||0)+1;
      return T(tx(`Прорвались. Потери: ${fmt(l)}. Видео с блокпоста уже на всех каналах.`, `Прорвалися. Втрати: ${fmt(l)}. Відео з блокпоста вже на всіх каналах.`, `Through. Losses: ${fmt(l)}. The checkpoint footage is already everywhere.`)); }},
    {t:tx(`Договориться с лейтенантом`, `Домовитися з лейтенантом`, `Talk to the lieutenant`), h:tx(`Шанс зависит от поддержки народа. Откажут, откроют огонь`, `Шанс залежить від підтримки народу. Відмовлять, відкриють вогонь`, `Odds depend on public support. If he says no, they shoot`), run:()=>{ const p = 0.2 + S.love/250 + S.hype/400 + S.morale/500;
      if(RNG() < p){ const j = RNG()<0.5 ? 120 : 0; S.fighters += j; S.morale = clamp(S.morale+4,0,100);
        return T(j ? tx(`Лейтенант подумал и поехал с вами. Вместе с ротой: +120 бойцов и два БТР.`, `Лейтенант подумав і поїхав з вами. Разом із ротою: +120 бійців і два БТР.`, `The lieutenant thought it over and joined you. With his company: +120 fighters and two APCs.`)
                   : tx(`Блоки отодвинули. Лейтенант доложил, что колонна «не обнаружена».`, `Блоки відсунули. Лейтенант доповів, що колону «не виявлено».`, `The blocks move aside. The lieutenant reports the column "not found".`)); }
      S.fighters -= 80; S.morale = clamp(S.morale-6,0,100); S.flags.shots = (S.flags.shots||0)+1;
      return T(tx(`Пока говорили, по колонне открыли огонь с фланга. −80 бойцов, два «Урала» в кювете.`, `Поки говорили, по колоні відкрили вогонь із флангу. −80 бійців, два «Урали» в кюветі.`, `While you talked, someone opened fire from the flank. −80 fighters, two trucks in the ditch.`)); }},
    {t:tx(`Горожане открывают проезд`, `Містяни відкривають проїзд`, `Locals open the road`), need:S=>S.love>=50,
     h:tx(`Народ за нас: люди сами растащат блоки. Без крови, но поддержка потратится`, `Народ за нас: люди самі розтягнуть блоки. Без крові, але підтримка витратиться`, `The people are with us: they'll move the blocks. No blood, costs support`),
     fx:{love:-15, hype:6}, res:tx(`Местные выходят к блокпосту с детьми и пакетами. Срочники отодвигают блоки сами. Лейтенант снимает это на телефон для отчёта.`,
       `Місцеві виходять до блокпоста з дітьми й пакетами. Строковики відсувають блоки самі. Лейтенант знімає це на телефон для звіту.`,
       `Locals walk up to the checkpoint with kids and grocery bags. The conscripts move the blocks themselves. The lieutenant films it for his report.`)},
    {t:tx(`Объехать просёлками`, `Об'їхати путівцями`, `Detour on dirt roads`), h:tx(`Сбережём людей, но потеряем час и 12 топлива`, `Збережемо людей, але втратимо годину і 12 пального`, `Saves lives, costs an hour and 12 fuel`), run:()=>{ S.fuel = Math.max(0,S.fuel-12); S.morale = clamp(S.morale-4,0,100); if(hourTick()) return '';
      return T(tx(`Час по просёлкам. Топливо −12. Колонна узнала, как выглядят дороги в 300 км от Москвы.`, `Година путівцями. Пальне −12. Колона дізналася, який вигляд мають дороги за 300 км від Москви.`, `An hour of dirt roads. Fuel −12. The column learned what roads look like 300 km from Moscow.`)); }},
   ]},
  {id:'x_mkad', pic:'sobyanin',
   title:tx(`МКАД`, `МКАД`, `THE RING ROAD`),
   text:tx(`Колонна у МКАД. Впереди Росгвардия, ОМОН и экскаваторы, перекопавшие въезды. Собянин объявил понедельник выходным. Ответа из Кремля нет. Пора решать.`,
           `Колона біля МКАДу. Попереду Росгвардія, ОМОН і екскаватори, що перекопали в'їзди. Собянін оголосив понеділок вихідним. Відповіді з Кремля немає. Час вирішувати.`,
           `The column reaches the Moscow ring road. Ahead: Rosgvardia, riot police and excavators that dug up the on-ramps. The mayor declared Monday a day off. No word from the Kremlin. Time to decide.`),
   ch:[
    {t:tx(`Входить в город`, `Входити в місто`, `Enter the city`), h:tx(`Нужно 10 000 бойцов, при решимости от 70% хватит 8 500. Меньше, разгром`, `Потрібно 10 000 бійців, при рішучості від 70% вистачить 8 500. Менше, розгром`, `Needs 10,000 fighters, or 8,500 with 70%+ morale. Fewer means a rout`), run:()=>{ if(S.fighters >= (S.morale>=70 ? 8500 : 10000) && S.morale >= 40){ S.fighters -= 1500; S.queue.unshift('x_kremlin'); return ''; } finish('stormed'); return ''; }},
    {t:tx(`Ультиматум Кремлю`, `Ультиматум Кремлю`, `Ultimatum to the Kremlin`), h:tx(`Торг с позиции силы: рычаг выше. Откажут: Кремль взбесится`, `Торг з позиції сили: важіль вищий. Відмовлять: Кремль сказиться`, `Bargain from strength. A refusal enrages the Kremlin`), run:()=>{ S.flags.mkad = 1; return ''; }, go:'deal', need:S=>!S.flags.mkadTried},
    {t:tx(`Встать у МКАД и ждать ответа`, `Стати біля МКАДу й чекати відповіді`, `Stand at the ring road and wait`), h:tx(`Без крови. Но и без результата`, `Без крові. Але й без результату`, `No blood. No result either`), end:'dayoff'},
    {t:tx(`Разворачивать колонну`, `Розвертати колону`, `Turn the column around`), h:tx(`Назад в Ростов. Без заслонов дорога опасна`, `Назад у Ростов. Без заслонів дорога небезпечна`, `Back to Rostov. Without rear guards it's dangerous`), run:()=>{ S.dir = -1; S.stop = null; return ''; }},
   ]},
  {id:'x_kremlin', pic:'prig',
   title:tx(`КРАСНАЯ ПЛОЩАДЬ`, `ЧЕРВОНА ПЛОЩА`, `RED SQUARE`),
   text:tx(`Колонна на Красной площади. Кремль пуст: некий мистер П вылетел в ████████. В приёмной Минобороны горит свет, на столе остывший чай. Останкино в пятнадцати минутах.`,
           `Колона на Червоній площі. Кремль порожній: якийсь містер П вилетів у ████████. У приймальні Міноборони світиться, на столі холодний чай. Останкіно за п'ятнадцять хвилин.`,
           `The column is on Red Square. The Kremlin is empty: a certain Mr. P has flown to ████████. A light is on at the Defense Ministry, a cup of tea going cold. Ostankino TV tower is fifteen minutes away.`),
   ch:[
    {t:tx(`Обратиться к стране из Останкино`, `Звернутися до країни з Останкіно`, `Address the nation from Ostankino`), h:tx(`Сработает, если народ за вас: поддержка от 55%`, `Спрацює, якщо народ за вас: підтримка від 55%`, `Works if the people back you: 55%+ support`), run:()=>{ finish(S.love >= 55 ? 'people' : 'swan'); return ''; }},
    {t:tx(`Искать Шойгу`, `Шукати Шойгу`, `Go find Shoigu`), h:tx(`Личные счёты важнее страны?`, `Особисті рахунки важливіші за країну?`, `Personal grudges over the nation?`), end:'coup'},
    {t:tx(`Позвонить мистеру П`, `Подзвонити містеру П`, `Call Mr. P`), h:tx(`Торговаться, стоя в Кремле. Сильная позиция`, `Торгуватися, стоячи в Кремлі. Сильна позиція`, `Negotiate while standing in the Kremlin`), end:'justice'},
   ]},
  {id:'x_surround', pic:'heli',
   title:tx(`КОЛЬЦО`, `КІЛЬЦЕ`, `ENCIRCLED`),
   text:tx(`Разведка докладывает: дорога впереди и позади перекрыта, в небе вертолёты. Бойцов всё меньше, по рации предлагают «сохранить жизни личному составу».`,
           `Розвідка доповідає: дорогу попереду й позаду перекрито, в небі гелікоптери. Бійців дедалі менше, по рації пропонують «зберегти життя особовому складу».`,
           `Recon reports: road blocked ahead and behind, helicopters overhead. Fewer fighters every hour. The radio offers to "preserve the lives of personnel".`),
   ch:[
    {t:tx(`Прорываться`, `Проривати кільце`, `Break out`), h:tx(`Потеряем 400 человек, но вырвемся`, `Втратимо 400 людей, але вирвемося`, `We lose 400 men but get out`), fx:{fighters:-400, morale:-8, rage:-25}, res:tx(`Кольцо прорвали. Цена: 400 человек и шесть машин.`, `Кільце прорвали. Ціна: 400 людей і шість машин.`, `You broke out. It cost 400 men and six vehicles.`)},
    {t:tx(`Звонить Батьке`, `Дзвонити Батьку`, `Call Lukashenko`), h:tx(`Переговоры из окружения: рычаг слабый`, `Переговори з оточення: важіль слабкий`, `Negotiating while surrounded: weak hand`), go:'deal', need:S=>S.luka>0},
    {t:tx(`Сдаться`, `Здатися`, `Surrender`), h:tx(`Конец марша. Зато все живы`, `Кінець маршу. Зате всі живі`, `The march ends. Everyone lives`), end:'surrender'},
   ]},
);
