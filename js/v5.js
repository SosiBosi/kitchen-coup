// ===================== v0.5: air defense, spendable support, the old friend, evacuation =====================
Object.assign(UI, {
  aa:       tx(`ПВО`, `ППО`, `MANPADS`),
  skyShut:  tx(`небо закрыто ещё {h} ч`, `небо закрите ще {h} год`, `sky closed for {h}h`),
  dealOver: tx(`Не хватает {n} рычагов. Сними лишние пункты: амнистия и гарантии тоже стоят денег.`, `Бракує {n} важелів. Зніми зайві пункти: амністія й гарантії теж коштують.`, `{n} leverage short. Untick something: amnesty and guarantees cost too.`),
  dealLow:  tx(`Меньше {n} рычагов: Кремль даже слушать не станет.`, `Менше {n} важелів: Кремль навіть слухати не стане.`, `Under {n} leverage: the Kremlin won't even listen.`),
  heliIn:   tx(`вертолёты через ~{h} ч`, `гелікоптери за ~{h} год`, `helicopters in ~{h}h`),
  warShort: tx(`полная война`, `повна війна`, `total war`),
  warT:     tx(`ПОЛНАЯ ВОЙНА`, `ПОВНА ВІЙНА`, `TOTAL WAR`),
  war:      tx(`Кремль больше не торгуется. Переговоры закрыты, города никто не сдаёт, вертолёты прилетают каждые три часа. Остудить его могут только беспорядки в другом городе или «старый друг».`,
              `Кремль більше не торгується. Переговори закрито, міста ніхто не здає, гелікоптери прилітають щотри години. Охолодити його можуть лише заворушення в іншому місті або «старий друг».`,
              `The Kremlin is done bargaining. Talks are closed, no town opens its gates, helicopters come every three hours. Only unrest elsewhere or an "old friend" can cool it down.`),
  burntT:   tx(`НЕФТЕБАЗА ГОРИТ`, `НАФТОБАЗА ГОРИТЬ`, `THE FUEL DEPOT IS ON FIRE`),
  burnt:    tx(`{n}: заправку, где вас ждали, накрыли с вертолёта. Заправиться здесь не выйдет, только сливать солярку у местных.`,
              `{n}: заправку, де на вас чекали, накрили з гелікоптера. Заправитися тут не вийде, тільки зливати солярку в місцевих.`,
              `{n}: the depot you were counting on got hit from a helicopter. No refuel here, only siphoning from locals.`),
  spHdr:    tx(`ОСОБЫЕ РЕШЕНИЯ`, `ОСОБЛИВІ РІШЕННЯ`, `SPECIAL MOVES`),
  volT:     tx(`Позвать добровольцев`, `Покликати добровольців`, `Call for volunteers`),
  volH:     tx(`Народ верит в нас, люди пойдут с колонной. Поддержка потратится`, `Народ вірить у нас, люди підуть з колоною. Підтримка витратиться`, `The people believe in us. Some will join. Spends support`),
  volRes:   tx(`В {c} к колонне выходят мужики с охотничьими ружьями, бывшие контрактники и один тракторист. Записали {n} человек. Тракториста тоже.`,
              `У {c} до колони виходять чоловіки з мисливськими рушницями, колишні контрактники й один тракторист. Записали {n} людей. Тракториста теж.`,
              `In {c}, men with hunting rifles, ex-contract soldiers and one tractor driver walk up. {n} signed on. The tractor driver too.`),
  allyT:    tx(`☎ Поднять своих в другом городе`, `☎ Підняти своїх в іншому місті`, `☎ Stir up unrest elsewhere`),
  allyH:    tx(`Беспорядки отвлекут Кремль. Хайп потратится. Могут вычислить, кто звонил`, `Заворушення відволічуть Кремль. Хайп витратиться. Можуть вирахувати, хто дзвонив`, `Unrest distracts the Kremlin. Spends hype. They may trace the call`),
  allyRes:  tx(`{c}: ветераны «Вагнера» перекрыли трассу и записали обращение. Кремль срочно перебрасывает туда Росгвардию. На вас смотрят чуть меньше.`,
              `{c}: ветерани «Вагнера» перекрили трасу й записали звернення. Кремль терміново перекидає туди Росгвардію. На вас дивляться трохи менше.`,
              `{c}: Wagner veterans blocked the highway and posted a video. The Kremlin rushes Rosgvardia there. Fewer eyes on you.`),
  allyFail: tx(`Звонок вычислили. Того, кто поднимал людей, взяли через час. По телевизору: «провокация Пригожина».`,
              `Дзвінок вирахували. Того, хто піднімав людей, взяли за годину. По телевізору: «провокація Пригожина».`,
              `The call was traced. The organizer was arrested within the hour. State TV calls it "Prigozhin's provocation".`),
  allyCd:   tx(`недавно звонили, подождите`, `нещодавно дзвонили, зачекайте`, `called recently, wait`),
  friendT:  tx(`☎ Звонок старому другу`, `☎ Дзвінок старому другові`, `☎ Call an old friend`),
  friendH:  tx(`Номер, который лучше не набирать. Может спасти. Может уничтожить`, `Номер, який краще не набирати. Може врятувати. Може знищити`, `A number best left undialled. Could save you. Could end you`),
  forced:   tx(`▶▶ Форсированный марш`, `▶▶ Форсований марш`, `▶▶ Forced march`),
  forcedH:  tx(`На час быстрее. Бойцы вымотаются`, `На годину швидше. Бійці виснажаться`, `One hour faster. Wears the men out`),
  needLove: tx(`нужна поддержка от {n}%`, `потрібна підтримка від {n}%`, `needs {n}% support`),
  needHype: tx(`нужен хайп от {n}`, `потрібен хайп від {n}`, `needs {n} hype`),
  needMorale: tx(`нужна решимость от {n}%`, `потрібна рішучість від {n}%`, `needs {n}% morale`),
  digInT:   tx(`ОКОП`, `ОКОП`, `DUG IN`),
  digRest:  tx(`Бойцы спят по очереди: решимость +8.`, `Бійці сплять по черзі: рішучість +8.`, `The men sleep in shifts: morale +8.`),
  digVol:   tx(`Подтянулись местные: +{n} бойцов.`, `Підтягнулися місцеві: +{n} бійців.`, `Locals came over: +{n} fighters.`),
  digGar:   tx(`Пока стоим, Губа пьёт чай с командиром гарнизона: Кремль не злится сильнее.`, `Поки стоїмо, Губа п'є чай з командиром гарнізону: Кремль не лютує сильніше.`, `While we wait, Guba has tea with the garrison commander, the Kremlin stays put.`),
  digNoGar: tx(`Кремль стягивает силы: движуха +5.`, `Кремль стягує сили: двіж +5.`, `The Kremlin closes in: commotion +5.`),
  digLeft:  tx(`До окружения: {n} ч.`, `До оточення: {n} год.`, `Encirclement in: {n}h.`),
});
const ALLY_CITIES = [tx(`Курск`,`Курськ`,`Kursk`), tx(`Белгород`,`Бєлгород`,`Belgorod`), tx(`Краснодар`,`Краснодар`,`Krasnodar`), tx(`Новосибирск`,`Новосибірськ`,`Novosibirsk`), tx(`Екатеринбург`,`Єкатеринбург`,`Yekaterinburg`), tx(`Санкт-Петербург`,`Санкт-Петербург`,`St Petersburg`)];

// MANPADS come from army depots in garrison towns.
BASE_STOPS.push({id:'armory', need:'gar', always:1, t:tx(`Вскрыть склад ПВО`, `Розкрити склад ППО`, `Open the air-defense depot`),
  d:tx(`«Иглы» и «Вербы» в ящиках с инвентарными номерами`, `«Голки» й «Верби» в ящиках з інвентарними номерами`, `Igla and Verba launchers, inventory numbers and all`),
  h:tx(`Две ракеты против вертолётов. Кремлю это не понравится`, `Дві ракети проти гелікоптерів. Кремлю це не сподобається`, `Two missiles for the helicopters. The Kremlin won't like it`),
  fx:{aa:2, rage:6}, pic:'army', res:tx(`Начальник склада сверил номера и попросил расписаться. Расписались «Вагнер». Он сфотографировал подпись.`,
    `Начальник складу звірив номери й попросив розписатися. Розписалися «Вагнер». Він сфотографував підпис.`,
    `The depot chief checked the serials and asked for a signature. You signed "Wagner". He photographed it.`)});

const shotDown = () => { S.flags.helis = (S.flags.helis||0)+1; };
EVENTS.push(
  {id:'x_heli', pic:'heli', scene:'road',
   title:tx(`ВЕРТОЛЁТЫ`, `ГЕЛІКОПТЕРИ`, `HELICOPTERS`),
   text:tx(`С юга заходит пара Ми-8 и «Аллигатор». Губа: «Будут работать по бензовозам. Решай быстро».`,
           `З півдня заходить пара Мі-8 і «Алігатор». Губа: «Працюватимуть по бензовозах. Вирішуй швидко».`,
           `Two Mi-8s and an Alligator come in from the south. Guba: "They'll go for the fuel trucks. Decide fast."`),
   ch:[
    {t:tx(`Сбить из ПЗРК`, `Збити з ПЗРК`, `Shoot them down`), need:S=>S.aa>0, anim:'heliDown',
     h:tx(`Ракета на вертолёт: потерь нет, народ в восторге. Но вы убили лётчиков: Кремль взбесится`, `Ракета на гелікоптер: втрат немає, народ у захваті. Але ви вбили льотчиків: Кремль сказиться`, `One missile, no losses, the crowd cheers. But you killed pilots, the Kremlin goes ballistic`),
     fx:{aa:-1, hype:12, love:4, rage:12}, run:shotDown,
     res:tx(`Вертолёт уходит в лесополосу с дымом. Остальные разворачиваются. В Telegram уже пишут, что сбили три.`,
            `Гелікоптер іде в лісосмугу з димом. Решта розвертаються. У Telegram вже пишуть, що збили три.`,
            `The helicopter goes down into the treeline, smoking. The rest turn back. Telegram already says three.`)},
    {t:tx(`Люди на дороге`, `Люди на дорозі`, `Civilians on the road`), need:S=>S.love>=55,
     h:tx(`Местные идут рядом с колонной. По толпе стрелять не станут. Поддержка потратится`, `Місцеві йдуть поруч із колоною. По натовпу стріляти не будуть. Підтримка витратиться`, `Locals walk alongside. They won't fire into a crowd. Spends support`),
     fx:{love:-12, hype:5}, res:tx(`Вертолёты делают два круга над людьми с телефонами и уходят. Кто-то машет им рукой.`,
            `Гелікоптери роблять два кола над людьми з телефонами й ідуть. Хтось махає їм рукою.`,
            `The helicopters circle twice over a crowd of phones and leave. Someone waves.`)},
    {t:tx(`Рассредоточиться по лесополосам`, `Розосередитися по лісосмугах`, `Scatter into the treelines`),
     h:tx(`Потерь не будет, но потеряем час`, `Втрат не буде, але втратимо годину`, `No losses, but we lose an hour`),
     fx:{morale:-3}, run:()=>{ hourTick(); return ''; },
     res:tx(`Колонна растекается по посадкам. Вертолёты кружат, ничего не находят и уходят на дозаправку.`,
            `Колона розтікається по посадках. Гелікоптери кружляють, нічого не знаходять і йдуть на дозаправку.`,
            `The column melts into the tree belts. The helicopters circle, find nothing and leave to refuel.`)},
    {t:tx(`Не останавливаться`, `Не зупинятися`, `Keep driving`), anim:'heliHit',
     h:tx(`Не теряем время. Потеряем людей и пару бензовозов`, `Не втрачаємо часу. Втратимо людей і пару бензовозів`, `No time lost. We lose men and a couple of fuel trucks`),
     run:()=>{ const l = 100 + Math.round(RNG()*200); S.fighters -= l; S.fuel = Math.max(0, S.fuel-10); S.flags.strikes = (S.flags.strikes||0)+1;
       return T(tx(`Ракеты по хвосту колонны. −${l} бойцов, два бензовоза горят. Колонна не встала.`, `Ракети по хвосту колони. −${l} бійців, два бензовози горять. Колона не зупинилася.`, `Rockets hit the tail. −${l} fighters, two fuel trucks burning. The column keeps going.`)); }},
   ]},
  {id:'x_friend', pic:'budanov', scene:'hq',
   title:tx(`СТАРЫЙ ДРУГ`, `СТАРИЙ ДРУГ`, `AN OLD FRIEND`),
   text:tx(`Отдельный телефон. Номер без имени. Весной в американских газетах уже писали, что вы кому-то что-то предлагали. Гудки. «Слушаю вас, Евгений Викторович».`,
           `Окремий телефон. Номер без імені. Навесні в американських газетах уже писали, що ви комусь щось пропонували. Гудки. «Слухаю вас, Євгене Вікторовичу».`,
           `A separate phone. A number with no name. This spring American papers already reported you'd offered someone something. Ringing. "Go ahead, Yevgeny Viktorovich."`),
   ch:[
    {t:tx(`Попросить тишины в небе`, `Попросити тиші в небі`, `Ask for quiet skies`),
     h:tx(`Аэродромы займутся своими проблемами: 4 часа без вертолётов. Если сольют, конец`, `Аеродроми матимуть свої проблеми: 4 години без гелікоптерів. Якщо зіллють, кінець`, `Airfields get busy with their own problems: 4 hours of no helicopters. If it leaks, it's over`),
     run:()=> RNG()<0.6 ? (S.flags.skyQuiet = S.hour+4, S.rage = clamp(S.rage-30,0,100),
        T(tx(`Через час в новостях: «атака беспилотников на аэродромы Юга». Вертолёты стоят на земле.`, `За годину в новинах: «атака безпілотників на аеродроми Півдня». Гелікоптери стоять на землі.`, `An hour later the news: "drone attack on southern airfields". The helicopters stay grounded.`))) : leak()},
    {t:tx(`Попросить карту постов`, `Попросити карту постів`, `Ask for the checkpoint map`),
     h:tx(`Узнаем, кто ждёт до самой Москвы. Если сольют, конец`, `Дізнаємося, хто чекає до самої Москви. Якщо зіллють, кінець`, `We learn who's waiting all the way to Moscow. If it leaks, it's over`),
     run:()=>{ if(RNG()<0.7){ for(let i=S.pos+1;i<ROUTE.length;i++){ ensureStance(i); S.known[i]=1; } S.flags.intelHour = S.hour;
        return T(tx(`Через двадцать минут приходит файл. Удивительно подробный. Удивительно точный.`, `За двадцять хвилин приходить файл. Напрочуд докладний. Напрочуд точний.`, `Twenty minutes later a file arrives. Remarkably detailed. Remarkably accurate.`)); } return leak(); }},
    {t:tx(`Положить трубку`, `Покласти слухавку`, `Hang up`),
     h:tx(`Ничего не теряем. Номер больше не понадобится`, `Нічого не втрачаємо. Номер більше не знадобиться`, `Nothing lost. You won't need the number again`),
     res:tx(`Вы молчите десять секунд и кладёте трубку. На том конце, кажется, улыбаются.`, `Ви мовчите десять секунд і кладете слухавку. На тому кінці, здається, усміхаються.`, `You stay silent for ten seconds and hang up. Someone on the other end seems to be smiling.`)},
   ]},
  {id:'x_evac', pic:'prig@map', scene:'hq',
   title:tx(`ВЕРТОЛЁТ ДО РОСТОВА`, `ГЕЛІКОПТЕР ДО РОСТОВА`, `A RIDE TO ROSTOV`),
   text:tx(`Губа: «До Москвы с такими силами не дойдём. Есть вертушка до Ростова. Колонну поведу сам, или развернём всех».`,
           `Губа: «До Москви з такими силами не дійдемо. Є вертушка до Ростова. Колону поведу сам, або розвернемо всіх».`,
           `Guba: "We won't reach Moscow like this. There's a chopper to Rostov. I'll lead the column, or we turn everyone around."`),
   ch:[
    {t:tx(`Лететь в Ростов`, `Летіти до Ростова`, `Fly to Rostov`), run:()=>{ startRostov('heli'); return ''; },
     h:tx(`Колонна останется Губе. В Ростове, свой гарнизон и новый шанс. Бойцы запомнят`, `Колона залишиться Губі. У Ростові, свій гарнізон і новий шанс. Бійці запам'ятають`, `The column stays with Guba. Rostov means a garrison and a new chance. The men will remember`)},
    {t:tx(`Разворачивать колонну`, `Розвертати колону`, `Turn the column around`), run:()=>{ S.dir = -1; S.stop = null; return ''; },
     h:tx(`Все вместе назад в Ростов. Без заслонов дорога опасна`, `Усі разом назад до Ростова. Без заслонів дорога небезпечна`, `Everyone back to Rostov. Without rear guards it's dangerous`)},
    {t:tx(`Идти дальше`, `Іти далі`, `Keep going`),
     h:tx(`Москва или ничего`, `Москва або нічого`, `Moscow or nothing`), fx:{morale:5}},
   ]},
  {id:'x_collapse', pic:'heli', scene:'road',
   title:tx(`КОЛОННА РАЗБИТА`, `КОЛОНУ РОЗБИТО`, `THE COLUMN IS BROKEN`),
   text:tx(`От колонны осталось чуть больше тысячи. Машины горят, связи нет. Над лесом ваш вертолёт, пилот ждёт ответа.`,
           `Від колони лишилося трохи більше тисячі. Машини горять, зв'язку немає. Над лісом ваш гелікоптер, пілот чекає відповіді.`,
           `A little over a thousand men left. Trucks burning, no comms. Your helicopter hovers over the trees. The pilot waits.`),
   ch:[
    {t:tx(`Улететь в Ростов`, `Полетіти до Ростова`, `Fly to Rostov`), run:()=>{ startRostov('heli'); return ''; },
     h:tx(`Бросить остатки колонны и продолжить в Ростове`, `Кинути рештки колони й продовжити в Ростові`, `Leave what's left and carry on in Rostov`)},
    {t:tx(`Остаться с бойцами`, `Залишитися з бійцями`, `Stay with your men`), end:'burned',
     h:tx(`До конца вместе`, `До кінця разом`, `Together to the end`)},
   ]},
);
function leak(){ S.love = clamp(S.love-20,0,100); S.luka = clamp(S.luka-40,0,100); S.rage = 100; S.hype = clamp(S.hype+15,0,100);
  return T(tx(`Через час запись разговора на всех каналах. «Пригожин договорился с ГУР». Ростовчане снимают флаги, Батька не берёт трубку, Кремль больше не разговаривает.`,
    `За годину запис розмови на всіх каналах. «Пригожин домовився з ГУР». Ростовчани знімають прапори, Батька не бере слухавку, Кремль більше не розмовляє.`,
    `An hour later the recording is everywhere. "Prigozhin cut a deal with Ukrainian intelligence." Rostov takes down the flags, Lukashenko won't pick up, the Kremlin stops talking.`)); }

// Elite column vs. a few conscripts: halve combat losses in older content (rear guards and texts with explicit numbers stay as written).
(function(){ const has = o => /\d{3}/.test(JSON.stringify([o.res, o.h, o.text]));
  const cut = (fx, holder) => { if(fx && fx.fighters < 0 && !has(holder)) fx.fighters = Math.round(fx.fighters*0.5/10)*10; };
  EVENTS.forEach(e=>{ if(!e.id.startsWith('x_')) e.ch.forEach(c=>cut(c.fx, c)); });
  if(typeof STOPS!=='undefined') STOPS.forEach(o=>{ if(o.rear) return; cut(o.fx, o); o.ok && cut(o.ok.fx, o.ok); o.fail && cut(o.fail.fx, o.fail); });
})();
UI.help = tx(
`ПРОТОКОЛ
Составил начштаба Губа. Прочитать до выезда.

ЗАДАЧА
Довести колонну от Ростова до Москвы или выбить сделку. Срок: полночь 24 июня.

ДОРОГА
• В каждом городе можно сделать 3 дела. Пункты «для души» бесплатные.
• «Марш дальше» везёт в следующий город. Без топлива не поедем.
• «Окопаться» даёт отдых и добровольцев, но съедает время.

ГНЕВ КРЕМЛЯ
• Шкала до 100 вверху экрана. Каждая дерзость её поднимает.
• На 60, 80 и 95 прилетают вертолёты. Без ПЗРК будет больно.
• На 100 полная война, торговаться уже не с кем.

ПЕРЕГОВОРЫ
• Каждое требование стоит рычагов. Рычаги копятся по дороге.

ЛЮДИ
• Следи за бойцами и боевым духом. У МКАДа нужен кулак, а не очередь за шаурмой.

ПОДСКАЗКИ
• Губу слушай, решай сам.
• Дорог несколько. Не все ведут туда, куда написано.
• Москву берут по объектам, Кремль последним.
• Договоришься с аэродромом, небо на время затихнет.
• После Кремля тоже кое-что будет. Концовок много.
• Уткин и Губа помнят, как с ними обошлись.
• Проиграл? Можно вернуться к развилке.

Подпись: Губа. Ихи-хяхя.`,
`ПРОТОКОЛ
Склав начштабу Губа. Прочитати до виїзду.

ЗАВДАННЯ
Довести колону від Ростова до Москви або вибити угоду. Строк: північ 24 червня.

ДОРОГА
• У кожному місті можна зробити 3 справи. Пункти «для душі» безкоштовні.
• «Марш далі» везе до наступного міста. Без пального не поїдемо.
• «Окопатися» дає відпочинок і добровольців, але з'їдає час.

ГНІВ КРЕМЛЯ
• Шкала до 100 угорі екрана. Кожна зухвалість її піднімає.
• На 60, 80 і 95 прилітають гелікоптери. Без ПЗРК буде боляче.
• На 100 повна війна, торгуватися вже нема з ким.

ПЕРЕГОВОРИ
• Кожна вимога коштує важелів. Важелі накопичуються дорогою.

ЛЮДИ
• Стеж за бійцями й бойовим духом. Біля МКАДу потрібен кулак, а не черга по шаурму.

ПІДКАЗКИ
• Губу слухай, вирішуй сам.
• Доріг кілька. Не всі ведуть туди, куди написано. Як і всі дороги в росії.
• Москву беруть по об'єктах, Кремль останнім.
• Домовишся з аеродромом, небо на час затихне.
• Після Кремля теж дещо буде. Кінцівок багато.
• Уткін і Губа пам'ятають, як із ними повелися.
• Програв? Можна повернутися до розвилки.

Підпис: Губа. Іхі-хяхя.`,
`PROTOCOL
Written by chief of staff Guba. Read before departure.

THE JOB
Get the column from Rostov to Moscow or squeeze out a deal. Deadline: midnight, June 24.

THE ROAD
• Each city gives you 3 actions. Anything marked "for the soul" is free.
• "March on" takes you to the next city. No fuel, no march.
• "Dig in" means rest and volunteers, but it eats time.

KREMLIN RAGE
• The bar up top goes to 100. Every bit of cheek pushes it up.
• At 60, 80 and 95 the helicopters come. Without MANPADS it hurts.
• At 100 it's total war and nobody's left to bargain with.

NEGOTIATIONS
• Every demand costs leverage. You pick up leverage on the road.

THE MEN
• Watch fighters and morale. At the ring road you need a fist, not a shawarma queue.

TIPS
• Listen to Guba, decide for yourself.
• There's more than one road. Not all of them go where the sign says.
• Moscow falls one target at a time, the Kremlin last.
• Cut a deal with an airbase and the sky goes quiet for a while.
• Something happens after the Kremlin too. Lots of endings.
• Utkin and Guba remember how you treated them.
• Lost? You can jump back to a turning point.

Signed: Guba. Ihi-hyahya.`);
