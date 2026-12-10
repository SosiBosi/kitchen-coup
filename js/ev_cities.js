// ===================== CITY EVENTS: local colour for every stop of the M4 =====================
// Load after game.js. Appends to EVENTS and STOPS. Wraps queueEvents / march / doOpt (no engine edits).
// ids: ct_<city>_*  · stops: s_ct_<city>_*  · flags: ct*
// Cross-city chains:
//   Rostov  ctPromYev / ctNoProm  -> Voronezh heli: ctKept / ctBroke -> Tula: Yevkurov calls back
//   Rostov  ctBlogger             -> Voronezh/Lipetsk: the schoolgirl's video
//   Shakhty ctHelmets             -> Moscow: miners' helmets at the ring road
//   Shakhty ctPensions            -> Yelets/Tula: pensioners call in the promise
//   Shakhty ctCache               -> retreat through Shakhty: fuel hidden in the mine
//   Kamensk ctMilGuys             -> Voronezh heli: they know the frequencies
//   Boguchar ctDonMined/ctDonOpen -> 200 km: the road back · retreat through Boguchar
//   Voronezh ctGusevTroll         -> Lipetsk: Artamonov closes comments
//   Lipetsk ctExcav               -> 200 km: the excavator offers a U-turn
//   Yelets  ctTimur / ctNotTimur  -> 200 km: Tamerlane turned here too
//   Tula    ctTulaVDV / ctDyumin  -> Moscow: who is (not) at the ring road
(function(){
const L = (ru, uk, en) => ({ru, uk, en});
const P = id => ROUTE.findIndex(r => r.id === id);
const iR = P('rostov'), iSh = P('shakhty'), iK = P('kamensk'), iB = P('boguchar'), iV = P('voronezh'),
      iL = P('lipetsk'), iE = P('elets'), iT = P('tula'), i200 = P('km200'), iM = P('moscow');
const fwd = (S, i) => S.pos === i && S.dir > 0 && !S.ch2 && !S.end;
const back = (S, i) => S.pos === i && S.dir < 0 && !S.ch2 && !S.end;
const F = S => S.flags;
const intel = n => { for(let k=1;k<=n;k++){ const i = S.pos + k*(S.dir||1); if(i>=0 && i<ROUTE.length){ ensureStance(i); S.known[i] = 1; } } S.flags.intelHour = S.hour; };
const quiet = h => { S.flags.skyQuiet = Math.max(S.flags.skyQuiet||0, S.hour + h); };

const CT = [
// ===================== ROSTOV =====================
 {id:'ct_rostov_yev', w:5, cond:S=>fwd(S,iR) && !F(S).ctPromYev && !F(S).ctNoProm, pic:'yevkurov', scene:'hq',
  title:L(`СКАМЕЙКА ВО ДВОРЕ`, `ЛАВКА У ДВОРІ`, `THE BENCH IN THE COURTYARD`),
  text:L(`Евкуров во дворе штаба просит об одном: не стрелять по армейской авиации. «Это же наши ребята». Его ребята в это время прогревают моторы.`,
         `Євкуров у дворі штабу просить про одне: не стріляти по армійській авіації. «Це ж наші хлопці». Його хлопці тим часом прогрівають мотори. Як завжди в них: «наші» це ті, хто стріляє першим.`,
         `Yevkurov, in the HQ courtyard, asks for one thing: don't shoot at army aviation. "They're our boys." His boys are warming up the rotors as he speaks.`),
  ch:[
   {t:L(`Дать слово`, `Дати слово`, `Give your word`),
    h:L(`Генералы запомнят. Но слово придётся держать, когда прилетят вертолёты`, `Генерали запам'ятають. Але слово доведеться тримати, коли прилетять гелікоптери`, `The generals will remember. But you'll have to keep it when the choppers come`),
    fx:{luka:8, morale:-3}, flag:'ctPromYev',
    res:L(`Евкуров кивает и что-то пишет в блокнот. Блокнот у него толще, чем у вас план.`, `Євкуров киває й щось пише в блокнот. Блокнот у нього товщий, ніж ваш план.`, `Yevkurov nods and writes something down. His notebook is thicker than your plan.`)},
   {t:L(`Ничего не обещать`, `Нічого не обіцяти`, `Promise nothing`),
    h:L(`Руки развязаны, бойцы довольны. Наверх уйдёт доклад, что договориться не вышло`, `Руки розв'язані, бійці задоволені. Нагору піде доповідь, що домовитися не вийшло`, `Hands free, the men approve. A report goes upstairs: no deal`),
    fx:{morale:5, rage:5}, flag:'ctNoProm',
    res:L(`«Тогда я так и передам», говорит Евкуров. Кому, не уточняет.`, `«Тоді я так і передам», каже Євкуров. Кому, не уточнює.`, `"Then that's what I'll pass on," says Yevkurov. To whom, he doesn't say.`)},
  ]},

 {id:'ct_rostov_circus', w:3, cond:S=>fwd(S,iR), pic:'rostov',
  title:L(`ВЕЧЕРНЕЕ ПРЕДСТАВЛЕНИЕ`, `ВЕЧІРНЯ ВИСТАВА`, `TONIGHT'S SHOW`),
  text:L(`Из цирка по соседству со штабом выходит администратор. Вечером представление, билеты проданы. Спрашивает: отменять, или вы теперь вместо программы?`,
         `Із цирку по сусідству зі штабом виходить адміністратор. Увечері вистава, квитки продані. Питає: скасовувати чи ви тепер замість програми? У Ростові вже не відрізнити.`,
         `The circus manager from next door to the HQ walks over. Evening show, sold out. Is it cancelled, or are you the show now?`),
  ch:[
   {t:L(`Пусть работают, дадим охрану`, `Хай працюють, дамо охорону`, `Let it run, we'll guard it`),
    h:L(`Город оценит, но сотня бойцов простоит у цирка`, `Місто оцінить, але сотня бійців простоїть біля цирку`, `The city loves it, but a hundred men babysit a circus`),
    fx:{love:8, fighters:-100},
    res:L(`Представление идёт по расписанию. Это единственное мероприятие в Ростове, которое сегодня идёт по расписанию.`, `Вистава йде за розкладом. Єдиний захід у Ростові, що сьогодні йде за розкладом. Штаб округу, не рахується.`, `The show starts on time. The only thing in Rostov running on schedule today.`)},
   {t:L(`Отменить: шоу и так на улице`, `Скасувати: шоу й так на вулиці`, `Cancel it, the show's outside`),
    h:L(`Громче в сетях, но горожане обидятся`, `Гучніше в мережі, але містяни образяться`, `Louder online, but the locals sulk`),
    fx:{hype:6, love:-4}},
  ]},

 {id:'ct_rostov_sadovaya', w:4, cond:S=>fwd(S,iR) && !F(S).ctBlogger, pic:'rostov',
  title:L(`ИНТЕРВЬЮ НА САДОВОЙ`, `ІНТЕРВ'Ю НА САДОВІЙ`, `INTERVIEW ON SADOVAYA`),
  text:L(`На Большой Садовой школьница с телефоном просит интервью для своего канала. Подписчиков у неё четыреста. Вопросы она записала на руке.`,
         `На Великій Садовій школярка з телефоном просить інтерв'ю для свого каналу. Підписників у неї чотириста. Запитання вона записала на руці. Це більше, ніж підготувала їхня пресслужба.`,
         `On Bolshaya Sadovaya a schoolgirl with a phone asks for an interview for her channel. Four hundred subscribers. Questions written on her hand.`),
  ch:[
   {t:L(`Дать интервью`, `Дати інтерв'ю`, `Give the interview`),
    h:L(`Видео может разлететься. А может разлететься слишком сильно`, `Відео може розлетітися. А може розлетітися занадто`, `It could go viral. It could go too viral`),
    fx:{hype:5, rage:3}, flag:'ctBlogger'},
   {t:L(`Отправить в пресс-службу`, `Відправити до пресслужби`, `Refer her to the press office`),
    h:L(`Спокойнее. Хотя пресс-службы у мятежа нет`, `Спокійніше. Хоча пресслужби в заколоту немає`, `Safer. Though a mutiny has no press office`),
    fx:{hype:-2, rage:-2},
    res:L(`Она спрашивает, где пресс-служба. Боец показывает на ваш телефон.`, `Вона питає, де пресслужба. Боєць показує на ваш телефон.`, `She asks where the press office is. A fighter points at your phone.`)},
  ]},

 {id:'ct_rostov_golubev', w:3, cond:S=>fwd(S,iR), pic:'tv',
  title:L(`ОБРАЩЕНИЕ ГУБЕРНАТОРА`, `ЗВЕРНЕННЯ ГУБЕРНАТОРА`, `THE GOVERNOR SPEAKS`),
  text:L(`Губернатор Голубев просит ростовчан сохранять спокойствие и без необходимости не выходить из дома. Ростовчане смотрят видео, стоя в очереди на селфи с танком.`,
         `Губернатор Голубєв просить ростовчан зберігати спокій і без потреби не виходити з дому. Ростовчани дивляться відео, стоячи в черзі на селфі з танком. Слухняність у них вибіркова.`,
         `Governor Golubev urges residents to stay calm and stay indoors. Residents watch it on their phones while queueing for a selfie with a tank.`),
  ch:[
   {t:L(`Ответить видео с той же улицы`, `Відповісти відео з тієї ж вулиці`, `Reply with a video from the same street`),
    h:L(`Народ за вас, но губернатор станет врагом`, `Народ за вас, але губернатор стане ворогом`, `Crowd's with you, governor isn't`),
    fx:{hype:8, love:3, rage:5}},
   {t:L(`Поддержать: людям лучше по домам`, `Підтримати: людям краще додому`, `Back him: people should go home`),
    h:L(`Меньше толпы и меньше злости наверху. Меньше и любви`, `Менше натовпу і менше злості нагорі. Менше й любові`, `Smaller crowds, calmer Kremlin, less love`),
    fx:{love:-5, rage:-5},
    res:L(`Ваш боец вежливо просит людей разойтись. Люди фотографируются с ним, пока он просит.`, `Ваш боєць чемно просить людей розійтися. Люди фотографуються з ним, поки він просить.`, `A fighter politely asks people to go home. They take selfies with him while he asks.`)},
  ]},

 {id:'ct_rostov_bike', w:3, cond:S=>fwd(S,iR), pic:'prig@road',
  title:L(`ЗАЯВЛЕНИЕ`, `ЗАЯВА`, `FILING A REPORT`),
  text:L(`Полиция исчезла с улиц почти целиком. К бойцу на перекрёстке подходит мужчина: у него украли велосипед. Куда писать заявление?`,
         `Поліція зникла з вулиць майже повністю. До бійця на перехресті підходить чоловік: у нього вкрали велосипед. Куди писати заяву? Звичка, друга натура.`,
         `The police have all but vanished. A man walks up to a fighter at a crossing: his bike was stolen. Where does he file a report?`),
  ch:[
   {t:L(`Найти велосипед`, `Знайти велосипед`, `Find the bike`),
    h:L(`Город запомнит. Полсотни бойцов потратят час`, `Місто запам'ятає. Півсотні бійців згають годину`, `The city remembers. Fifty men lose an hour`),
    fx:{love:8, hype:3, fighters:-50},
    res:L(`Велосипед находят за двадцать минут. Это лучший показатель раскрываемости в Ростове за год.`, `Велосипед знаходять за двадцять хвилин. Найкраща розкриваність у Ростові за рік.`, `Bike found in twenty minutes. Best clearance rate Rostov has seen all year.`)},
   {t:L(`Посоветовать дождаться полиции`, `Порадити дочекатися поліції`, `Tell him to wait for the police`),
    h:L(`Не наше дело. Но и не в нашу пользу`, `Не наша справа. Але й не на нашу користь`, `Not our job. Not our win either`),
    fx:{love:-3, rage:-2}},
  ]},

 {id:'ct_rostov_tv', w:2, cond:S=>fwd(S,iR), pic:'prig@tv', scene:'hq',
  title:L(`ТЕЛЕВИЗОР В ШТАБЕ`, `ТЕЛЕВІЗОР У ШТАБІ`, `THE TV IN THE HQ`),
  text:L(`В кабинете командующего работает телевизор. Федеральный канал показывает передачу о дачных огурцах. Штаб, в котором вы сидите, в эфире не упоминается.`,
         `У кабінеті командувача працює телевізор. Федеральний канал показує передачу про дачні огірки. Штаб, у якому ви сидите, в ефірі не згадується. Огірки в них важливіші.`,
         `The commander's office TV is on. State TV is airing a show about growing cucumbers. The HQ you're sitting in doesn't come up.`),
  ch:[
   {t:L(`Записать аудио на фоне огурцов`, `Записати аудіо на тлі огірків`, `Record a rant with the cucumbers on`),
    h:L(`Смешно и громко. Кремлю не смешно`, `Смішно й гучно. Кремлю не смішно`, `Funny and loud. The Kremlin isn't laughing`),
    fx:{hype:9, rage:6}},
   {t:L(`Выключить и работать`, `Вимкнути й працювати`, `Turn it off and work`),
    h:L(`Штаб сосредоточится. Сети ничего не узнают`, `Штаб зосередиться. Мережа нічого не дізнається`, `The staff focus. The internet gets nothing`),
    fx:{morale:5}},
  ]},

// ===================== SHAKHTY =====================
 {id:'ct_shakhty_helmets', w:4, cond:S=>fwd(S,iSh) && !F(S).ctHelmets, pic:'army', scene:'road',
  title:L(`КАСКИ`, `КАСКИ`, `HARD HATS`),
  text:L(`К трассе выходят бывшие шахтёры с касками. В 1998-м такими касками стучали по асфальту у Горбатого моста в Москве. Предлагают постучать ещё раз.`,
         `До траси виходять колишні шахтарі з касками. У 1998-му такими касками стукали по асфальту біля Горбатого мосту в Москві. Пропонують постукати ще раз. Відтоді там нічого не змінилося, крім цін.`,
         `Retired miners line the road holding hard hats. In 1998 hats like these were banged on the asphalt by Moscow's Gorbaty Bridge. They'd like a second go.`),
  ch:[
   {t:L(`Взять их с собой`, `Взяти їх із собою`, `Bring them along`),
    h:L(`Плюс люди и любовь. Но обещание Москвой придётся выполнять`, `Плюс люди й любов. Але обіцянку Москвою доведеться виконувати`, `More men and goodwill. But you've promised them Moscow`),
    fx:{fighters:150, love:6, rage:4}, flag:'ctHelmets'},
   {t:L(`Взять только каски`, `Взяти тільки каски`, `Just take the hats`),
    h:L(`Бойцам приятно. Шахтёрам, не очень`, `Бійцям приємно. Шахтарям, не дуже`, `The men like it. The miners, less so`),
    fx:{morale:4, love:-2},
    res:L(`Каски с фонарями раздают пулемётчикам. Ночью колонна похожа на смену, которая идёт в забой.`, `Каски з ліхтарями роздають кулеметникам. Уночі колона схожа на зміну, що йде у вибій.`, `The headlamp hats go to the gunners. At night the column looks like a shift heading down the pit.`)},
  ]},

 {id:'ct_shakhty_terrikon', w:3, cond:S=>fwd(S,iSh), pic:'phone', scene:'road',
  title:L(`ВИД С ТЕРРИКОНА`, `ВИД З ТЕРИКОНА`, `VIEW FROM THE SLAG HEAP`),
  text:L(`С террикона колонну снимают подростки. Через десять минут ваша позиция есть в каждом канале, включая министерские.`,
         `З терикона колону знімають підлітки. За десять хвилин ваша позиція є в кожному каналі, включно з міністерськими. Розвідка в Росії працює саме так.`,
         `Teens on top of a slag heap are filming the column. Ten minutes later your position is on every channel, including the Ministry's.`),
  ch:[
   {t:L(`Пусть снимают`, `Хай знімають`, `Let them film`),
    h:L(`Слава растёт. Вместе с ней, точность ударов`, `Слава росте. Разом із нею, точність ударів`, `Fame up. So is targeting accuracy`),
    fx:{hype:8, rage:6}},
   {t:L(`Попросить удалить`, `Попросити видалити`, `Ask them to delete it`),
    h:L(`Меньше внимания сверху. Подростки обидятся`, `Менше уваги згори. Підлітки образяться`, `Less heat from above. The teens sulk`),
    fx:{love:-4, rage:-3},
    res:L(`Видео удалили. Сохранённые копии, нет.`, `Відео видалили. Збережені копії, ні.`, `They delete the video. The screen recordings live forever.`)},
  ]},

 {id:'ct_shakhty_pension', w:3, cond:S=>fwd(S,iSh) && !F(S).ctPensions, pic:'prig@road', scene:'road',
  title:L(`ВЫ ЖЕ ЗА СПРАВЕДЛИВОСТЬ`, `ВИ Ж ЗА СПРАВЕДЛИВІСТЬ`, `YOU'RE FOR JUSTICE, RIGHT?`),
  text:L(`Пенсионерка у колонки спрашивает: раз марш справедливости, вернёте нормальную пенсию? И пенсионный возраст заодно?`,
         `Пенсіонерка біля колонки питає: раз марш справедливості, повернете нормальну пенсію? І пенсійний вік заразом? Про війну вона не питає. Звикла.`,
         `A pensioner at the water pump asks: if it's a march for justice, will you fix pensions? And the retirement age while you're at it?`),
  ch:[
   {t:L(`Пообещать`, `Пообіцяти`, `Promise`),
    h:L(`Народ полюбит. Народ и спросит`, `Народ полюбить. Народ і спитає`, `People love it. People will follow up`),
    fx:{love:10}, flag:'ctPensions'},
   {t:L(`Честно: мы за боеприпасы`, `Чесно: ми за боєприпаси`, `Honestly: we're here about ammo`),
    h:L(`Бойцы уважают честность. Бабушки, меньше`, `Бійці поважають чесність. Бабусі, менше`, `The men respect honesty. Grandmas, not so much`),
    fx:{morale:3, love:-3}},
  ]},

 {id:'ct_shakhty_mine', w:3, cond:S=>fwd(S,iSh) && !F(S).ctCache, pic:'prig@map', scene:'road',
  title:L(`ЗАКРЫТАЯ ШАХТА`, `ЗАКРИТА ШАХТА`, `THE CLOSED MINE`),
  text:L(`У трассы закрытая шахта: копёр, ворота, сторож. Сторож говорит, что под землёй можно спрятать что угодно. Хоть бочки с соляркой.`,
         `Біля траси закрита шахта: копер, ворота, сторож. Сторож каже, що під землею можна сховати що завгодно. Хоч бочки із соляркою. Його держава так і зробила, з усім регіоном.`,
         `A closed mine by the highway: headframe, gate, one watchman. He says you can hide anything down there. Even diesel drums.`),
  ch:[
   {t:L(`Оставить запас топлива`, `Залишити запас пального`, `Stash some fuel`),
    h:L(`Минус топливо сейчас. Если придётся отступать, будет чем заправиться`, `Мінус пальне зараз. Якщо доведеться відступати, буде чим заправитися`, `Less fuel now. If we retreat, there's a refill waiting`),
    fx:{fuel:-15}, flag:'ctCache'},
   {t:L(`Не тратить время`, `Не гаяти часу`, `Don't waste time`),
    h:L(`Всё топливо с собой. Назад, как получится`, `Усе пальне з собою. Назад, як вийде`, `Keep every drop. The way back is your problem later`),
    fx:{morale:2}},
  ]},

 {id:'ct_shakhty_market', w:2, cond:S=>fwd(S,iSh), pic:'prig@road', scene:'road',
  title:L(`ФОРМА КАК У ВАГНЕРОВ`, `ФОРМА ЯК У ВАГНЕРІВ`, `WAGNER-STYLE, CHEAP`),
  text:L(`На рынке уже продают форму «как у вагнеров» по 2 500 за комплект. Шеврон с черепом идёт в подарок.`,
         `На ринку вже продають форму «як у вагнерів» по 2 500 за комплект. Шеврон із черепом іде в подарунок. Підприємливість у них прокидається лише біля чужого бренду.`,
         `The market is already selling "Wagner-style" kits, 2,500 roubles a set. Skull patch included free.`),
  ch:[
   {t:L(`Скупить всё для добровольцев`, `Скупити все для добровольців`, `Buy it all for volunteers`),
    h:L(`Плюс бойцы. Минус порядок в колонне`, `Плюс бійці. Мінус порядок у колоні`, `More men. Less discipline`),
    fx:{fighters:120, morale:-3}},
   {t:L(`Запретить: бренд наш`, `Заборонити: бренд наш`, `Ban it, that's our brand`),
    h:L(`В сетях смешно. Рынок обидится`, `У мережі смішно. Ринок образиться`, `Hilarious online. The market sulks`),
    fx:{hype:5, love:-4}},
  ]},

 {id:'ct_shakhty_back', pay:1, cond:S=>back(S,iSh) && F(S).ctCache && !F(S).ctCacheUsed, pic:'prig@road', scene:'road',
  title:L(`ТАЙНИК В ШАХТЕ`, `СХОВОК У ШАХТІ`, `THE MINE STASH`),
  text:L(`Колонна снова у закрытой шахты. Сторож на месте, бочки тоже. Он спрашивает, как там Москва.`,
         `Колона знову біля закритої шахти. Сторож на місці, бочки теж. Він питає, як там Москва. Чесної відповіді в Росії на це питання немає.`,
         `Back at the closed mine. The watchman is there, so are the drums. He asks how Moscow went.`),
  ch:[
   {t:L(`Забрать топливо`, `Забрати пальне`, `Take the fuel`),
    h:L(`Баки полнее, дорога до Ростова ближе`, `Баки повніші, дорога до Ростова ближча`, `Fuller tanks for the last stretch`),
    fx:{fuel:30, morale:4}, flag:'ctCacheUsed'},
   {t:L(`Отдать сторожу половину`, `Віддати сторожу половину`, `Give the watchman half`),
    h:L(`Меньше топлива, но в Шахтах вас запомнят хорошо`, `Менше пального, зате в Шахтах вас запам'ятають добре`, `Less fuel, but Shakhty remembers you kindly`),
    fx:{fuel:15, love:8}, flag:'ctCacheUsed'},
  ]},

// ===================== KAMENSK =====================
 {id:'ct_kamensk_bridge', w:4, cond:S=>fwd(S,iK), pic:'army', scene:'road',
  title:L(`МОСТ ЧЕРЕЗ ДОНЕЦ`, `МІСТ ЧЕРЕЗ ДОНЕЦЬ`, `THE DONETS BRIDGE`),
  text:L(`Мост М4 через Северский Донец. Сапёры находят под пролётом провода. То ли заряд, то ли чья-то рыбалка с эхолотом.`,
         `Міст М4 через Сіверський Донець. Сапери знаходять під прольотом дроти. Чи то заряд, чи то чиясь риболовля з ехолотом. У Росії ці дві речі часто плутають.`,
         `The M4 bridge over the Seversky Donets. Sappers find wires under the span. Could be a charge. Could be someone's fish finder.`),
  ch:[
   {t:L(`Проверить каждую опору`, `Перевірити кожну опору`, `Check every pillar`),
    h:L(`Безопасно, но колонна стоит, а Кремль успевает разозлиться`, `Безпечно, але колона стоїть, а Кремль встигає розлютитися`, `Safe, but the column sits while the Kremlin seethes`),
    fx:{morale:-4, rage:4},
    res:L(`Это был эхолот. Рыбак просит вернуть провод.`, `Це був ехолот. Рибалка просить повернути дріт.`, `It was a fish finder. The fisherman would like his cable back.`)},
   {t:L(`Проскочить на скорости`, `Проскочити на швидкості`, `Floor it across`),
    h:L(`Быстро. Если это всё-таки заряд, потеряем людей`, `Швидко. Якщо це все ж заряд, втратимо людей`, `Fast. If it is a charge, we lose men`),
    run:()=>{ if(RNG()<0.3){ apply({fighters:-250, morale:-6}); return T(L(`Под третьим пролётом хлопнуло. Мост устоял, машина, нет.`, `Під третім прольотом гримнуло. Міст устояв, машина, ні.`, `Something went off under the third span. The bridge held. One truck didn't.`)); }
      apply({morale:4}); return T(L(`Проскочили. Рыбак внизу даже не поднял головы.`, `Проскочили. Рибалка внизу навіть не підвів голови.`, `Made it. The fisherman below never looked up.`)); }},
  ]},

 {id:'ct_kamensk_milguys', w:3, cond:S=>fwd(S,iK) && !F(S).ctMilGuys, pic:'army', scene:'road',
  title:L(`ГОСТИ ИЗ МИЛЛЕРОВО`, `ГОСТІ З МІЛЛЕРОВО`, `VISITORS FROM MILLEROVO`),
  text:L(`С авиабазы Миллерово, что выше по трассе, приезжают двое в гражданском. Связисты. Хотят с вами. Говорят, знают частоты армейской авиации.`,
         `З авіабази Міллерово, що вище по трасі, приїжджають двоє в цивільному. Зв'язківці. Хочуть із вами. Кажуть, знають частоти армійської авіації. Ту саму базу в лютому 2022-го не вберегли, тож вірити варто обережно.`,
         `Two guys in civvies drive down from Millerovo airbase up the road. Signals men. They want in. Say they know army aviation's radio frequencies.`),
  ch:[
   {t:L(`Взять`, `Взяти`, `Take them`),
    h:L(`Пригодятся, когда полетят вертолёты. Но база это заметит`, `Знадобляться, коли полетять гелікоптери. Але база це помітить`, `Useful when the choppers show up. The base will notice`),
    fx:{fighters:20, rage:4}, flag:'ctMilGuys'},
   {t:L(`Отправить обратно`, `Відправити назад`, `Send them back`),
    h:L(`Не дразним авиацию. Шанс уходит`, `Не дражнимо авіацію. Шанс іде`, `Don't poke the air force. Chance gone`),
    fx:{rage:-3, luka:3}},
  ]},

 {id:'ct_kamensk_ural', w:3, cond:S=>fwd(S,iK), pic:'tv', scene:'road',
  title:L(`НЕ ТОТ КАМЕНСК`, `НЕ ТОЙ КАМЕНСЬК`, `WRONG KAMENSK`),
  text:L(`Московский канал сообщает, что колонна замечена под Каменском-Уральским. Это в двух тысячах километров отсюда. Туда уже выехала Росгвардия.`,
         `Московський канал повідомляє, що колону помічено під Каменськом-Уральським. Це за дві тисячі кілометрів звідси. Туди вже виїхала Росгвардія. Карту в них востаннє відкривали в 2014-му.`,
         `A Moscow channel reports the column near Kamensk-Uralsky. That's 2,000 km away in the Urals. The National Guard is already en route.`),
  ch:[
   {t:L(`Поправить их в аудио`, `Виправити їх в аудіо`, `Correct them in a voice note`),
    h:L(`Смешно и громко. Но все узнают, где вы на самом деле`, `Смішно й гучно. Але всі дізнаються, де ви насправді`, `Funny and loud. Also tells everyone where you actually are`),
    fx:{hype:8, rage:5}},
   {t:L(`Промолчать`, `Промовчати`, `Say nothing`),
    h:L(`Пусть ищут на Урале. Тише в небе`, `Хай шукають на Уралі. Тихіше в небі`, `Let them search the Urals. Quieter skies`),
    fx:{rage:-6, hype:-2}},
  ]},

 {id:'ct_kamensk_heat', w:2, cond:S=>fwd(S,iK), pic:'prig@road', scene:'road',
  title:L(`ПЛЮС ТРИДЦАТЬ`, `ПЛЮС ТРИДЦЯТЬ`, `NINETY IN THE SHADE`),
  text:L(`Жара. Броня раскалена, вода в канистрах тёплая. Внизу Донец, и бойцы смотрят на него, как на приказ.`,
         `Спека. Броня розпечена, вода в каністрах тепла. Унизу Донець, і бійці дивляться на нього, як на наказ.`,
         `Heatwave. The armour's scorching, the canteen water's warm. The Donets is right there and the men are staring at it.`),
  ch:[
   {t:L(`Полчаса на купание`, `Пів години на купання`, `Thirty-minute swim break`),
    h:L(`Бойцы оживут, но колонна стоит на виду`, `Бійці оживуть, але колона стоїть на виду`, `The men revive, the column sits in plain sight`),
    fx:{morale:10, rage:5}},
   {t:L(`Ехать дальше`, `Їхати далі`, `Keep moving`),
    h:L(`Время сохраним. Силы, нет`, `Час збережемо. Сили, ні`, `Saves time. Not strength`),
    fx:{morale:-5}},
  ]},

 {id:'ct_kamensk_fishers', w:2, cond:S=>fwd(S,iK), pic:'prig@think', scene:'road',
  title:L(`КЛЮЁТ?`, `КЛЮЄ?`, `ANY BITES?`),
  text:L(`Под мостом сидят рыбаки. Колонна гремит над головой, они не оборачиваются. Местные знают каждый объезд до самого Воронежа.`,
         `Під мостом сидять рибалки. Колона гримить над головою, вони не обертаються. Місцеві знають кожен об'їзд аж до Воронежа. І кожен вертоліт на слух.`,
         `Fishermen sit under the bridge. Tanks rumble overhead, nobody turns. These guys know every back road to Voronezh.`),
  ch:[
   {t:L(`Расспросить про дорогу`, `Розпитати про дорогу`, `Ask about the road`),
    h:L(`Узнаем, что впереди. Рыбаки потеряют клёв`, `Дізнаємося, що попереду. Рибалки втратять клювання`, `Learn what's ahead. Ruins their fishing`),
    fx:{love:-2}, run:()=>{ intel(2); return T(L(`«За Богучаром военные, дальше пусто. Только не говорите, что от нас».`, `«За Богучаром військові, далі порожньо. Тільки не кажіть, що від нас».`, `"Soldiers past Boguchar, empty after that. Didn't hear it from us."`)); }},
   {t:L(`Купить рыбы на всех`, `Купити риби на всіх`, `Buy fish for everyone`),
    h:L(`Бойцам ужин, рыбакам заработок`, `Бійцям вечеря, рибалкам заробіток`, `Dinner for the men, cash for the locals`),
    fx:{morale:4, love:3}},
  ]},

// ===================== BOGUCHAR =====================
 {id:'ct_boguchar_don', w:5, cond:S=>fwd(S,iB) && !F(S).ctDonMined && !F(S).ctDonOpen, pic:'prig@map', scene:'road',
  title:L(`ПЕРЕПРАВА`, `ПЕРЕПРАВА`, `THE CROSSING`),
  text:L(`Мост через Дон за спиной. Сапёры спрашивают: минировать? Тогда за вами никто не пройдёт. И вы назад тоже.`,
         `Міст через Дон за спиною. Сапери питають: мінувати? Тоді за вами ніхто не пройде. І ви назад теж.`,
         `The Don bridge is behind you. The sappers ask: rig it? Then nobody follows you. And you don't go back either.`),
  ch:[
   {t:L(`Минировать`, `Мінувати`, `Rig it`),
    h:L(`Тыл прикрыт, бойцы поймут, что назад дороги нет. Но если придётся отступать…`, `Тил прикритий, бійці зрозуміють, що назад дороги немає. Але якщо доведеться відступати…`, `Rear covered, no way back. Great until you need a way back`),
    fx:{morale:6, love:-4, rage:4}, flag:'ctDonMined'},
   {t:L(`Оставить как есть`, `Залишити як є`, `Leave it`),
    h:L(`Дорога назад открыта. Для всех, кто захочет вас догнать, тоже`, `Дорога назад відкрита. Для всіх, хто захоче вас наздогнати, теж`, `The way back stays open. So does the way after you`),
    fx:{luka:4}, flag:'ctDonOpen'},
  ]},

 {id:'ct_boguchar_shop', w:3, cond:S=>fwd(S,iB), pic:'prig@road', scene:'road',
  title:L(`ЕДИНСТВЕННЫЙ МАГАЗИН`, `ЄДИНИЙ МАГАЗИН`, `THE ONLY SHOP`),
  text:L(`Колонна выкупает единственный магазин на трассе за десять минут. Хозяйка держит в руках калькулятор и смотрит на вас.`,
         `Колона викуповує єдиний магазин на трасі за десять хвилин. Господиня тримає калькулятор і дивиться на вас. Так дивляться на людей, які кажуть «потім».`,
         `The column clears out the only roadside shop in ten minutes. The owner is holding a calculator and looking at you.`),
  ch:[
   {t:L(`Заплатить`, `Заплатити`, `Pay up`),
    h:L(`Честно. Но касса мятежа не резиновая`, `Чесно. Але каса заколоту не гумова`, `Fair. The mutiny's cashbox isn't bottomless`),
    fx:{love:6, morale:-2}},
   {t:L(`Расписка: «Оплатит Минобороны»`, `Розписка: «Сплатить Міноборони»`, `IOU: "Ministry of Defence will pay"`),
    h:L(`В сетях смешно. Хозяйке, нет`, `У мережі смішно. Господині, ні`, `Hilarious online. Not to her`),
    fx:{hype:7, love:-5},
    res:L(`Хозяйка вешает расписку на стену рядом с прошлогодней от военкомата.`, `Господиня вішає розписку на стіну поруч із торішньою від військкомату.`, `She pins the IOU next to last year's from the draft office.`)},
  ]},

 {id:'ct_boguchar_small', w:3, cond:S=>fwd(S,iB), pic:'army', scene:'road',
  title:L(`КОЛОННА ДЛИННЕЕ ГОРОДА`, `КОЛОНА ДОВША ЗА МІСТО`, `LONGER THAN THE TOWN`),
  text:L(`Богучар, городок, в котором голова колонны уже на выезде, а хвост ещё не въехал. Всё население стоит вдоль главной улицы.`,
         `Богучар, містечко, у якому голова колони вже на виїзді, а хвіст ще не в'їхав. Усе населення стоїть уздовж головної вулиці. Більше людей тут бачили хіба на виборах, у звітах.`,
         `Boguchar is so small the head of the column is leaving town before the tail gets in. The entire population is lining the main street.`),
  ch:[
   {t:L(`Ехать медленно, махать`, `Їхати повільно, махати`, `Roll slow and wave`),
    h:L(`Город полюбит. Колонна потеряет темп`, `Місто полюбить. Колона втратить темп`, `The town loves you. You lose pace`),
    fx:{love:7, morale:-2, rage:2}},
   {t:L(`Пройти на скорости`, `Пройти на швидкості`, `Blast through`),
    h:L(`Быстро. Пыль останется у людей на окнах`, `Швидко. Пил лишиться в людей на вікнах`, `Quick. Everyone's windows get dusted`),
    fx:{morale:3, love:-3}},
  ]},

 {id:'ct_boguchar_base', w:3, cond:S=>fwd(S,iB), pic:'army', scene:'road',
  title:L(`СРОЧНИКИ НА ЗАБОРЕ`, `СТРОКОВИКИ НА ПАРКАНІ`, `CONSCRIPTS ON THE FENCE`),
  text:L(`У военного городка срочники сидят на заборе. Офицеры заперли ворота и уехали. Солдаты просят сигарет и спрашивают, это учения?`,
         `Біля військового містечка строковики сидять на паркані. Офіцери замкнули ворота й поїхали. Солдати просять цигарок і питають, чи це навчання. В їхній армії все навчання, поки не пізно.`,
         `Conscripts sit on the fence of the local base. The officers locked the gate and drove off. The kids want cigarettes and ask if this is a drill.`),
  ch:[
   {t:L(`Раздать сигареты и объяснить`, `Роздати цигарки й пояснити`, `Hand out smokes and explain`),
    h:L(`Срочники станут вашими зрителями, а может, и бойцами`, `Строковики стануть вашими глядачами, а може, й бійцями`, `They become fans, maybe recruits`),
    fx:{love:4, fighters:60, hype:3}},
   {t:L(`Забрать грузовики со стоянки`, `Забрати вантажівки зі стоянки`, `Take the trucks from the lot`),
    h:L(`Топливо и колёса. Минобороны это зачтёт`, `Пальне й колеса. Міноборони це зарахує`, `Fuel and wheels. The Ministry will hold a grudge`),
    fx:{fuel:12, rage:7}},
  ]},

 {id:'ct_boguchar_signal', w:2, cond:S=>fwd(S,iB), pic:'phone', scene:'road',
  title:L(`НЕТ СЕТИ`, `НЕМАЄ МЕРЕЖІ`, `NO SIGNAL`),
  text:L(`За Богучаром пропадает связь. Колонна, которая живёт в Telegram, вдруг остаётся наедине с полем.`,
         `За Богучаром зникає зв'язок. Колона, яка живе в Telegram, раптом лишається наодинці з полем. Поле теж не дуже розуміє, навіщо вони тут.`,
         `Past Boguchar the signal dies. A column that lives on Telegram is suddenly alone with a field.`),
  ch:[
   {t:L(`Спутниковый телефон: держать связь`, `Супутниковий телефон: тримати зв'язок`, `Sat phone: stay online`),
    h:L(`Канал не замолчит, но по сигналу вас легче найти`, `Канал не замовкне, але за сигналом вас легше знайти`, `Channel stays live. Easier to locate`),
    fx:{hype:4, rage:4}},
   {t:L(`Час тишины`, `Година тиші`, `An hour of silence`),
    h:L(`Кремль потеряет вас из виду. Сети тоже`, `Кремль втратить вас із поля зору. Мережа теж`, `The Kremlin loses track. So does the internet`),
    fx:{rage:-5, hype:-6, morale:2}},
  ]},

 {id:'ct_boguchar_back', pay:1, cond:S=>back(S,iB) && F(S).ctDonMined && !F(S).ctDonDone, pic:'prig@angry', scene:'road',
  title:L(`СВОЙ ЖЕ МОСТ`, `ВЛАСНИЙ МІСТ`, `YOUR OWN BRIDGE`),
  text:L(`Колонна возвращается к мосту через Дон, который вы сами заминировали. Сапёры, которые ставили заряды, честно говорят, что не все помнят где.`,
         `Колона повертається до мосту через Дон, який ви самі замінували. Сапери, які ставили заряди, чесно кажуть, що не всі пам'ятають де. Типова російська логістика.`,
         `The column is back at the Don bridge you rigged yourself. The sappers who set the charges admit they don't remember all of them.`),
  ch:[
   {t:L(`Разминировать`, `Розмінувати`, `Defuse it`),
    h:L(`Долго и нервно, зато все целы`, `Довго й нервово, зате всі цілі`, `Slow and tense, but everyone lives`),
    fx:{morale:-8, rage:5}, flag:'ctDonDone'},
   {t:L(`Искать брод`, `Шукати брід`, `Look for a ford`),
    h:L(`Быстрее, но часть техники останется в Дону`, `Швидше, але частина техніки лишиться в Дону`, `Faster, but some vehicles end up in the Don`),
    fx:{fighters:-200, fuel:-8}, flag:'ctDonDone'},
  ]},

// ===================== VORONEZH =====================
 {id:'ct_voronezh_heli', pay:1, cond:S=>fwd(S,iV) && !F(S).ctHeliDone, pic:'heli', scene:'road',
  title:L(`НАД М4`, `НАД М4`, `OVER THE M4`),
  text:L(`Под Воронежем на колонну заходят армейские вертолёты. Это первый настоящий бой похода. Стреляют свои по своим, и приказ отдавали не те, кто летит.`,
         `Під Воронежем на колону заходять армійські гелікоптери. Це перший справжній бій походу. Стріляють свої по своїх, і наказ віддавали не ті, хто летить.`,
         `Near Voronezh army helicopters make a run at the column. First real fight of the march. Russians shooting Russians, on orders from people nowhere near it.`),
  ch:[
   {t:L(`Открыть огонь`, `Відкрити вогонь`, `Return fire`),
    h:L(`Колонна защищена, но назад это уже не отыграть. Кремль озвереет`, `Колону захищено, але назад це вже не відіграти. Кремль озвіріє`, `Column protected, but there's no taking it back. The Kremlin goes feral`),
    fx:{rage:14, morale:4, hype:4},
    run:()=>{ S.flags.ctHeliDone = 1; if(S.flags.ctPromYev) S.flags.ctBroke = 1;
      return T(L(`Вертолёты уходят. Не все. Ваше слово, данное во дворе штаба, если оно было, теперь ничего не стоит.`, `Гелікоптери відходять. Не всі. Ваше слово, дане у дворі штабу, якщо воно було, тепер нічого не варте.`, `The helicopters pull back. Not all of them. Whatever you promised in that courtyard is worth nothing now.`)); }},
   {t:L(`Не отвечать, рассредоточиться`, `Не відповідати, розосередитися`, `Hold fire, scatter`),
    h:L(`Потеряем людей и технику, но слово будет сдержано`, `Втратимо людей і техніку, але слово буде дотримане`, `We lose men and trucks, but the word holds`),
    fx:{fighters:-350, morale:-8, luka:6},
    run:()=>{ S.flags.ctHeliDone = 1; if(S.flags.ctPromYev) S.flags.ctKept = 1;
      return T(L(`Колонна разбегается по обочинам. Горят две машины. По вертолётам не выстрелил никто.`, `Колона розбігається узбіччями. Горять дві машини. По гелікоптерах не вистрілив ніхто.`, `The column scatters to the shoulders. Two trucks burn. Nobody fires back.`)); }},
   {t:L(`Слушать их частоты`, `Слухати їхні частоти`, `Listen in on their radio`), need:S=>!!S.flags.ctMilGuys,
    h:L(`Связисты из Миллерово знают, куда и когда зайдут. Обойдёмся без стрельбы`, `Зв'язківці з Міллерово знають, куди й коли зайдуть. Обійдемося без стрілянини`, `The Millerovo signals guys know where they'll strike. No shooting needed`),
    fx:{fighters:-80, rage:3},
    run:()=>{ S.flags.ctHeliDone = 1; if(S.flags.ctPromYev) S.flags.ctKept = 1; quiet(2);
      return T(L(`Колонна уходит из-под каждого захода за минуту до него. Экипажи докладывают о «сложной обстановке».`, `Колона виходить з-під кожного заходу за хвилину до нього. Екіпажі доповідають про «складну обстановку».`, `The column dodges every pass a minute early. The crews report "a complex situation".`)); }},
  ]},

 {id:'ct_voronezh_gusev', w:4, cond:S=>fwd(S,iV) && !F(S).ctGusevTroll, pic:'phone', scene:'road',
  title:L(`КАНАЛ ГУБЕРНАТОРА`, `КАНАЛ ГУБЕРНАТОРА`, `THE GOVERNOR'S CHANNEL`),
  text:L(`Губернатор Гусев пишет в Telegram каждые двадцать минут: проводятся мероприятия, ситуация под контролем, на М4 не выезжать. Подписчиков у него прибавилось больше, чем за год.`,
         `Губернатор Гусєв пише в Telegram кожні двадцять хвилин: проводяться заходи, ситуація під контролем, на М4 не виїжджати. Підписників у нього додалося більше, ніж за рік. Нарешті хтось читає губернатора.`,
         `Governor Gusev posts on Telegram every twenty minutes: measures are underway, situation under control, stay off the M4. Best subscriber growth of his career.`),
  ch:[
   {t:L(`Оставить комментарий с селфи`, `Залишити коментар із селфі`, `Drop a selfie in the comments`),
    h:L(`Вирусно. Губернаторы соседних областей это увидят`, `Вірусно. Губернатори сусідніх областей це побачать`, `Viral. The neighbouring governors will see it too`),
    fx:{hype:9, rage:5}, flag:'ctGusevTroll',
    res:L(`Комментарий удаляют через четыре минуты. Скриншот живёт дольше губернатора в новостях.`, `Коментар видаляють за чотири хвилини. Скриншот живе довше, ніж губернатор у новинах.`, `Comment deleted in four minutes. The screenshot outlives the news cycle.`)},
   {t:L(`Не трогать`, `Не чіпати`, `Leave him be`),
    h:L(`Губернатор успокоится. Подписчики заскучают`, `Губернатор заспокоїться. Підписники занудьгують`, `The governor calms down. His readers get bored`),
    fx:{rage:-3}},
  ]},

 {id:'ct_voronezh_depot', w:3, cond:S=>fwd(S,iV), pic:'army', scene:'road',
  title:L(`ПРОПУСТИТЕ ПОЖАРНЫХ`, `ПРОПУСТІТЬ ПОЖЕЖНИКІВ`, `LET THE FIRE TRUCKS THROUGH`),
  text:L(`Над городом дым от нефтебазы. Пожарные машины упираются в вашу колонну: подъезд один, и он занят.`,
         `Над містом дим від нафтобази. Пожежні машини впираються у вашу колону: під'їзд один, і він зайнятий. Пожежники, єдині в регіоні, хто сьогодні має чіткий наказ.`,
         `Smoke from the oil depot hangs over the city. The fire trucks are stuck behind your column: one access road, and you're on it.`),
  ch:[
   {t:L(`Освободить дорогу`, `Звільнити дорогу`, `Clear the road`),
    h:L(`Город это запомнит. Колонна потеряет темп`, `Місто це запам'ятає. Колона втратить темп`, `The city remembers. You lose pace`),
    fx:{love:9, morale:-3}},
   {t:L(`Пусть объезжают`, `Хай об'їжджають`, `Let them go around`),
    h:L(`Время сохраним. Пожар, нет`, `Час збережемо. Пожежу, ні`, `Saves time. Not the depot`),
    fx:{love:-7, hype:-3}},
  ]},

 {id:'ct_voronezh_baltimor', w:3, cond:S=>fwd(S,iV), pic:'heli', scene:'road',
  title:L(`АЭРОДРОМ БАЛТИМОР`, `АЕРОДРОМ БАЛТИМОР`, `BALTIMOR AIRBASE`),
  text:L(`На северной окраине аэродром Балтимор: бомбардировщики Су-34. Пока они на земле. Можно встать у ворот, чтобы так и осталось.`,
         `На північній околиці аеродром Балтимор: бомбардувальники Су-34. Поки вони на землі. Можна стати біля воріт, щоб так і лишилося. Ці літаки знає кожне українське місто, тож ворота, гарна ідея.`,
         `On the north edge of town sits Baltimor airbase: Su-34 bombers. On the ground, for now. You could park at the gate and keep it that way.`),
  ch:[
   {t:L(`Блокировать аэродром`, `Блокувати аеродром`, `Blockade the base`),
    h:L(`Небо станет тише на пару часов. Пятьсот бойцов останутся у ворот`, `Небо стане тихішим на пару годин. П'ятсот бійців лишаться біля воріт`, `Quieter skies for a couple of hours. Five hundred men stay at the gate`),
    fx:{fighters:-500, rage:-6}, run:()=>{ quiet(3); return ''; }},
   {t:L(`Пройти мимо`, `Пройти повз`, `Drive past`),
    h:L(`Колонна цела. Бомбардировщики тоже`, `Колона ціла. Бомбардувальники теж`, `Column intact. So are the bombers`),
    fx:{morale:2, rage:3}},
  ]},

 {id:'ct_voronezh_rumor', w:2, cond:S=>fwd(S,iV), pic:'tv', scene:'road',
  title:L(`ВОРОНЕЖ ВЗЯТ. НАВЕРНОЕ`, `ВОРОНІЖ ВЗЯТО. МАБУТЬ`, `VORONEZH TAKEN. PROBABLY`),
  text:L(`Каналы сообщили, что вы взяли военные объекты Воронежа, когда вы ещё стояли в Богучаре. Теперь вы приехали, и никто не понимает, что это меняет.`,
         `Канали повідомили, що ви взяли військові об'єкти Воронежа, коли ви ще стояли в Богучарі. Тепер ви приїхали, і ніхто не розуміє, що це змінює. Військові об'єкти, теж.`,
         `Telegram reported you'd seized Voronezh's military sites while you were still in Boguchar. Now you've actually arrived and nobody knows what changes.`),
  ch:[
   {t:L(`Подтвердить задним числом`, `Підтвердити заднім числом`, `Confirm it retroactively`),
    h:L(`Слава растёт быстрее колонны. Кремль тоже читает`, `Слава росте швидше за колону. Кремль теж читає`, `Fame outruns the column. The Kremlin reads too`),
    fx:{hype:8, rage:5}},
   {t:L(`Опровергнуть: мы только проездом`, `Спростувати: ми лише проїздом`, `Deny it: just passing through`),
    h:L(`Местные успокоятся. Сети, нет`, `Місцеві заспокояться. Мережа, ні`, `Locals relax. The internet doesn't`),
    fx:{love:5, hype:-4}},
  ]},

 {id:'ct_voronezh_blogger', pay:1, cond:S=>S.dir>0 && !S.ch2 && S.pos>=iV && S.pos<=iL && F(S).ctBlogger && !F(S).ctBlogDone, pic:'phone', scene:'road',
  title:L(`ВИДЕО ИЗ РОСТОВА`, `ВІДЕО З РОСТОВА`, `THAT VIDEO FROM ROSTOV`),
  text:L(`Интервью той школьницы с Садовой набрало двадцать миллионов просмотров. У неё теперь больше подписчиков, чем у всех губернаторов по пути, вместе взятых. Её вызывают в полицию.`,
         `Інтерв'ю тієї школярки з Садової набрало двадцять мільйонів переглядів. У неї тепер більше підписників, ніж у всіх губернаторів на шляху разом. Її викликають до поліції. Поліція в Ростові, виявляється, знайшлася.`,
         `The interview with that schoolgirl from Sadovaya hit twenty million views. She now has more followers than every governor on the route combined. The police have summoned her.`),
  ch:[
   {t:L(`Публично за неё вступиться`, `Публічно за неї заступитися`, `Stand up for her publicly`),
    h:L(`Народ за вас горой. Кремль злится сильнее`, `Народ за вас горою. Кремль лютує сильніше`, `The people love it. The Kremlin hates it`),
    fx:{love:10, hype:6, rage:7}, flag:'ctBlogDone'},
   {t:L(`Промолчать, чтобы ей не навредить`, `Промовчати, щоб їй не нашкодити`, `Stay quiet so she's not in deeper`),
    h:L(`Тише. Девочке, может, и легче. Бойцы не поймут`, `Тихіше. Дівчинці, може, й легше. Бійці не зрозуміють`, `Quieter. Maybe easier on her. The men won't get it`),
    fx:{morale:-4, rage:-3, luka:3}, flag:'ctBlogDone'},
  ]},

// ===================== LIPETSK =====================
 {id:'ct_lipetsk_excav', w:4, cond:S=>fwd(S,iL) && !F(S).ctExcav, pic:'prig@road', scene:'road',
  title:L(`ПОЧАСОВАЯ ОПЛАТА`, `ПОГОДИННА ОПЛАТА`, `PAID BY THE HOUR`),
  text:L(`Экскаваторщик, который по приказу области перекапывает М4, говорит, что ему платят за час, а не за сторону. Готов закапывать обратно.`,
         `Екскаваторник, який за наказом області перекопує М4, каже, що йому платять за годину, а не за сторону. Готовий закопувати назад. Ідеальний російський держслужбовець.`,
         `The excavator operator digging up the M4 on regional orders says he's paid by the hour, not by side. Happy to fill it back in.`),
  ch:[
   {t:L(`Нанять`, `Найняти`, `Hire him`),
    h:L(`Дорога будет. Экскаватор, тоже, и он поедет с колонной`, `Дорога буде. Екскаватор, теж, і він поїде з колоною`, `Road fixed. The excavator joins the column`),
    fx:{fuel:-5, morale:4, hype:3}, flag:'ctExcav'},
   {t:L(`Объезжать по полям`, `Об'їжджати полями`, `Go around through the fields`),
    h:L(`Без долгов, но с потерей топлива`, `Без боргів, але з утратою пального`, `No debts, but it burns fuel`),
    fx:{fuel:-10, morale:-2}},
  ]},

 {id:'ct_lipetsk_artamonov', w:3, cond:S=>fwd(S,iL), pic:'phone', scene:'road',
  title:L(`СИДИТЕ ДОМА`, `СИДІТЬ ВДОМА`, `STAY HOME`),
  text:L(`Губернатор Артамонов просит жителей не выходить из домов и не ездить по области. Жители ездят смотреть, как перекапывают трассу.`,
         `Губернатор Артамонов просить жителів не виходити з дому й не їздити областю. Жителі їздять дивитися, як перекопують трасу. Це найцікавіше, що відбувалося з дорогою за двадцять років.`,
         `Governor Artamonov asks residents to stay home and not drive anywhere. Residents drive out to watch the highway being dug up.`),
  ch:[
   {t:L(`Поблагодарить губернатора за пустые дороги`, `Подякувати губернатору за порожні дороги`, `Thank the governor for the empty roads`),
    h:L(`Колкость. Смешно, но злит`, `Шпилька. Смішно, але дратує`, `Snarky. Funny, also irritating`),
    fx:{hype:6, rage:4}},
   {t:L(`Попросить людей и правда остаться дома`, `Попросити людей і справді лишитися вдома`, `Ask people to actually stay home`),
    h:L(`Колонна пройдёт быстрее. Без зрителей`, `Колона пройде швидше. Без глядачів`, `Faster passage. No audience`),
    fx:{morale:3, love:-3}},
  ]},

 {id:'ct_lipetsk_nlmk', w:3, cond:S=>fwd(S,iL), pic:'army', scene:'road',
  title:L(`СТАЛЬ`, `СТАЛЬ`, `STEEL`),
  text:L(`На металлургическом комбинате идёт смена, как ни в чём не бывало. Мастер предлагает листы стали: обшить кабины от осколков.`,
         `На металургійному комбінаті йде зміна, ніби нічого не сталося. Майстер пропонує листи сталі: обшити кабіни від уламків. Без накладних, бо накладні це вже співучасть.`,
         `The steel plant's shift carries on like nothing's happening. A foreman offers steel plates to armour the cab doors against shrapnel.`),
  ch:[
   {t:L(`Обшить кабины`, `Обшити кабіни`, `Armour the cabs`),
    h:L(`Бойцам спокойнее. Тяжёлые машины едят больше топлива`, `Бійцям спокійніше. Важкі машини їдять більше пального`, `Calmer crews. Heavier trucks guzzle more fuel`),
    fx:{morale:7, fuel:-6}},
   {t:L(`Не впутывать завод`, `Не вплутувати завод`, `Keep the plant out of it`),
    h:L(`У комбината не будет проблем. У вас будут`, `У комбінату не буде проблем. У вас будуть`, `No trouble for the plant. Trouble for you`),
    fx:{love:3, luka:2}},
  ]},

 {id:'ct_lipetsk_detour', w:2, cond:S=>fwd(S,iL), pic:'prig@think', scene:'road',
  title:L(`БАБУШКА ЗНАЕТ`, `БАБУСЯ ЗНАЄ`, `GRANNY KNOWS A WAY`),
  text:L(`Трасса перекопана. Бабушка на велосипеде говорит, что знает дорогу через три деревни и мост, который не показан на картах.`,
         `Траса перекопана. Бабуся на велосипеді каже, що знає дорогу через три села й міст, якого немає на картах. На їхніх картах багато чого немає. Зокрема здорового глузду.`,
         `The highway's dug up. A granny on a bicycle says she knows a route through three villages and a bridge that isn't on any map.`),
  ch:[
   {t:L(`Ехать за бабушкой`, `Їхати за бабусею`, `Follow the granny`),
    h:L(`Обойдём ямы и увидим, что впереди. Но мост может не выдержать танк`, `Обійдемо ями й побачимо, що попереду. Але міст може не витримати танк`, `Skip the trenches and scout ahead. The bridge might not take a tank`),
    run:()=>{ intel(2); if(RNG()<0.25){ apply({fighters:-60, fuel:-4}); return T(L(`Мост выдержал всех, кроме последнего танка. Бабушка сказала, что предупреждала.`, `Міст витримав усіх, крім останнього танка. Бабуся сказала, що попереджала.`, `The bridge held everyone but the last tank. Granny says she did warn you.`)); }
      apply({morale:3}); return T(L(`Колонна выходит на трассу за ямами. Бабушка отказывается от денег, берёт канистру.`, `Колона виходить на трасу за ямами. Бабуся відмовляється від грошей, бере каністру.`, `The column rejoins the highway past the trenches. Granny refuses cash, takes a jerry can.`)); }},
   {t:L(`Ждать, пока засыплют`, `Чекати, поки засиплять`, `Wait for them to fill it in`),
    h:L(`Безопасно и медленно. Кремль успеет подготовиться`, `Безпечно й повільно. Кремль встигне підготуватися`, `Safe and slow. The Kremlin gets time to prep`),
    fx:{morale:-3, rage:5}},
  ]},

 {id:'ct_lipetsk_water', w:2, cond:S=>fwd(S,iL), pic:'prig@road', scene:'road',
  title:L(`ЛИПЕЦКИЙ БЮВЕТ`, `ЛИПЕЦЬКИЙ БЮВЕТ`, `LIPETSK SPRING WATER`),
  text:L(`Местный завод минеральной воды присылает фуру. В накладной написано «гуманитарная помощь», но директор просит не фотографировать логотип.`,
         `Місцевий завод мінеральної води надсилає фуру. У накладній написано «гуманітарна допомога», але директор просить не фотографувати логотип. Підтримка по-російськи: щиро, але анонімно.`,
         `The local mineral water plant sends a truckload. The paperwork says "humanitarian aid". The director asks you not to photograph the logo.`),
  ch:[
   {t:L(`Принять тихо`, `Прийняти тихо`, `Accept quietly`),
    h:L(`Бойцам вода, директору спокойствие`, `Бійцям вода, директору спокій`, `Water for the men, peace for the director`),
    fx:{morale:6}},
   {t:L(`Сфотографировать логотип`, `Сфотографувати логотип`, `Photograph the logo`),
    h:L(`В сетях будет громко. Директору, нет`, `У мережі буде гучно. Директору, ні`, `Loud online. Not great for him`),
    fx:{morale:6, hype:5, love:-4}},
  ]},

 {id:'ct_lipetsk_comments', pay:1, cond:S=>S.dir>0 && !S.ch2 && S.pos>=iL && S.pos<=iE && F(S).ctGusevTroll && !F(S).ctArtDone, pic:'phone', scene:'road',
  title:L(`КОММЕНТАРИИ ЗАКРЫТЫ`, `КОМЕНТАРІ ЗАКРИТО`, `COMMENTS DISABLED`),
  text:L(`После вашего селфи у Гусева губернатор Липецкой области закрыл комментарии в канале. А потом и сам канал. Последний пост: «Всё под контролем».`,
         `Після вашого селфі в Гусєва губернатор Липецької області закрив коментарі в каналі. А потім і сам канал. Останній пост: «Усе під контролем». Контроль у них завжди в минулому часі.`,
         `After your selfie in Gusev's comments, the Lipetsk governor disabled comments on his channel. Then the channel. Last post: "Everything is under control."`),
  ch:[
   {t:L(`Выложить скриншот`, `Викласти скриншот`, `Post the screenshot`),
    h:L(`Ещё громче. Губернаторы станут злее`, `Ще гучніше. Губернатори стануть злішими`, `Even louder. The governors get meaner`),
    fx:{hype:8, rage:5}, flag:'ctArtDone'},
   {t:L(`Оставить человека в покое`, `Дати людині спокій`, `Leave the man alone`),
    h:L(`Губернатор не будет мешать. Сеть заскучает`, `Губернатор не заважатиме. Мережа занудьгує`, `He stays out of your way. The feed gets dull`),
    fx:{rage:-4, luka:3}, flag:'ctArtDone'},
  ]},

// ===================== YELETS =====================
 {id:'ct_elets_timur', w:5, cond:S=>fwd(S,iE) && !F(S).ctTimur && !F(S).ctNotTimur, pic:'prig@think', scene:'road',
  title:L(`ТАМЕРЛАН`, `ТАМЕРЛАН`, `TAMERLANE`),
  text:L(`Священник у Вознесенского собора рассказывает: в 1395 году Тамерлан взял Елец и повернул назад. До Москвы так и не дошёл. Почему, спорят до сих пор.`,
         `Священник біля Вознесенського собору розповідає: 1395 року Тамерлан узяв Єлець і повернув назад. До Москви так і не дійшов. Чому, сперечаються досі. У Москві кажуть, що через ікону. Москва любить пояснення, у яких вона ні до чого.`,
         `A priest outside the Ascension Cathedral tells you: in 1395 Tamerlane took Yelets, then turned around. Never made it to Moscow. Historians still argue why.`),
  ch:[
   {t:L(`Выслушать до конца`, `Вислухати до кінця`, `Hear him out`),
    h:L(`Задумаетесь. Бойцы увидят, что вы задумались`, `Замислитеся. Бійці побачать, що ви замислилися`, `You'll think it over. The men will see you thinking`),
    fx:{luka:6, morale:-3}, flag:'ctTimur'},
   {t:L(`«Мы не Тамерлан»`, `«Ми не Тамерлан»`, `"We're not Tamerlane"`),
    h:L(`Бойцам понравится. Отступать потом будет неловко`, `Бійцям сподобається. Відступати потім буде ніяково`, `The men love it. Turning back later will be awkward`),
    fx:{morale:6, hype:4}, flag:'ctNotTimur'},
  ]},

 {id:'ct_elets_thon', w:3, cond:S=>fwd(S,iE), pic:'prig@road', scene:'road',
  title:L(`ПРОБНАЯ ВЕРСИЯ`, `ПРОБНА ВЕРСІЯ`, `THE TRIAL VERSION`),
  text:L(`Вознесенский собор строил Тон, тот же архитектор, что и храм Христа Спасителя в Москве. Бойцы говорят, что это Москва, только поменьше и без охраны.`,
         `Вознесенський собор будував Тон, той самий архітектор, що й храм Христа Спасителя в Москві. Бійці кажуть, що це Москва, тільки менша й без охорони. Тобто справжня Росія.`,
         `The Ascension Cathedral was designed by Thon, the same architect as Moscow's Christ the Saviour. The men say it's Moscow, just smaller and with no security.`),
  ch:[
   {t:L(`Снять ролик «Москва взята»`, `Зняти ролик «Москву взято»`, `Shoot a "Moscow taken" video`),
    h:L(`Шутка разлетится. Церковь и Кремль не оценят`, `Жарт розлетиться. Церква й Кремль не оцінять`, `The joke goes viral. Church and Kremlin aren't fans`),
    fx:{hype:9, rage:6, love:-2}},
   {t:L(`Снять шлемы и пройти мимо`, `Зняти шоломи й пройти повз`, `Helmets off, walk on by`),
    h:L(`Уважительно. Город оценит`, `Шанобливо. Місто оцінить`, `Respectful. The town approves`),
    fx:{love:5, morale:2}},
  ]},

 {id:'ct_elets_bunin', w:2, cond:S=>fwd(S,iE), pic:'prig@think', scene:'road',
  title:L(`ГИМНАЗИЯ БУНИНА`, `ГІМНАЗІЯ БУНІНА`, `BUNIN'S SCHOOL`),
  text:L(`Колонна стоит у гимназии, где учился Бунин. Экскурсовод напоминает, что он написал «Окаянные дни» и уехал из страны навсегда.`,
         `Колона стоїть біля гімназії, де вчився Бунін. Екскурсовод нагадує, що він написав «Окаянні дні» й поїхав із країни назавжди. Найрозумніші росіяни завжди закінчують однаково, за кордоном.`,
         `The column stops by the school Bunin attended. The guide reminds you he wrote "Cursed Days" and left the country for good.`),
  ch:[
   {t:L(`Процитировать «Окаянные дни» в аудио`, `Процитувати «Окаянні дні» в аудіо`, `Quote "Cursed Days" in a voice note`),
    h:L(`Интеллигенция удивится. Кремль тоже`, `Інтелігенція здивується. Кремль теж`, `The intelligentsia is shocked. So is the Kremlin`),
    fx:{hype:6, love:3, rage:4}},
   {t:L(`Спросить, как он уехал`, `Спитати, як він поїхав`, `Ask how he got out`),
    h:L(`Полезно знать. Бойцы услышат, о чём вы спрашиваете`, `Корисно знати. Бійці почують, про що ви питаєте`, `Good to know. The men will hear what you're asking`),
    fx:{luka:5, morale:-4}},
  ]},

 {id:'ct_elets_light', w:3, cond:S=>fwd(S,iE), pic:'army', scene:'road',
  title:L(`КРАСНЫЙ СВЕТ`, `ЧЕРВОНЕ СВІТЛО`, `RED LIGHT`),
  text:L(`В Ельце пусто, работает один светофор. Головной танк стоит на красном. Колонна в три тысячи машин ждёт за ним.`,
         `У Єльці порожньо, працює один світлофор. Головний танк стоїть на червоному. Колона в три тисячі машин чекає за ним. Повагу до правил тут показують тільки світлофору.`,
         `Yelets is empty, one traffic light still works. The lead tank is stopped at red. The whole column waits behind it.`),
  ch:[
   {t:L(`Дождаться зелёного`, `Дочекатися зеленого`, `Wait for green`),
    h:L(`Видео облетит страну. Минута потеряна`, `Відео облетить країну. Хвилина втрачена`, `The clip goes national. One minute lost`),
    fx:{love:6, hype:5, rage:1}},
   {t:L(`Ехать на красный`, `Їхати на червоний`, `Run the red`),
    h:L(`Быстро. Немного стыдно`, `Швидко. Трохи соромно`, `Quick. Slightly embarrassing`),
    fx:{morale:3, love:-2}},
  ]},

 {id:'ct_elets_rail', w:3, cond:S=>fwd(S,iE), pic:'prig@map', scene:'road',
  title:L(`УЗЛОВАЯ`, `ВУЗЛОВА`, `THE JUNCTION`),
  text:L(`Елец, крупный железнодорожный узел. На путях стоит состав с цистернами. Дежурная по станции говорит, что документы на него «в Москве».`,
         `Єлець, великий залізничний вузол. На коліях стоїть склад із цистернами. Чергова по станції каже, що документи на нього «в Москві». Там усі документи, і жодних відповідей.`,
         `Yelets is a major rail junction. A train of tank cars sits on the tracks. The station manager says the paperwork for it is "in Moscow".`),
  ch:[
   {t:L(`Слить цистерну`, `Злити цистерну`, `Drain a tank car`),
    h:L(`Баки полные. РЖД и Кремль обидятся`, `Баки повні. РЗД і Кремль образяться`, `Full tanks. Russian Railways and the Kremlin get upset`),
    fx:{fuel:20, rage:7}},
   {t:L(`Не трогать`, `Не чіпати`, `Leave it`),
    h:L(`Чисто. Но топливо не лишнее`, `Чисто. Але пальне не зайве`, `Clean hands. Could have used that fuel`),
    fx:{love:2}},
  ]},

 {id:'ct_elets_pension', pay:1, cond:S=>S.dir>0 && !S.ch2 && S.pos>=iE && S.pos<=iT && F(S).ctPensions && !F(S).ctPensDone, pic:'phone', scene:'road',
  title:L(`ПЕНСИОННЫЙ ВОПРОС`, `ПЕНСІЙНЕ ПИТАННЯ`, `THE PENSION QUESTION`),
  text:L(`Ваше обещание из Шахт про пенсии дошло до чата пенсионеров области. Теперь у колонны стоят бабушки со списками. Списки длиннее колонны.`,
         `Ваша обіцянка з Шахт про пенсії дійшла до чату пенсіонерів області. Тепер біля колони стоять бабусі зі списками. Списки довші за колону. Ця держава взагалі винна всім.`,
         `Your pension promise from Shakhty has hit the regional retirees' group chat. Now grannies with lists are lining the column. The lists are longer than the column.`),
  ch:[
   {t:L(`Повторить обещание громко`, `Повторити обіцянку гучно`, `Repeat the promise, louder`),
    h:L(`Любовь растёт. Кремль увидит политическую программу`, `Любов росте. Кремль побачить політичну програму`, `Love goes up. The Kremlin sees a political platform`),
    fx:{love:9, rage:7}, flag:'ctPensDone'},
   {t:L(`Сказать: «Сначала Шойгу»`, `Сказати: «Спочатку Шойгу»`, `Say: "Shoigu first"`),
    h:L(`Честнее, но бабушки запомнят`, `Чесніше, але бабусі запам'ятають`, `More honest. The grannies won't forget`),
    fx:{love:-6, morale:2}, flag:'ctPensDone'},
  ]},

// ===================== TULA =====================
 {id:'ct_tula_yev_kept', pay:1, cond:S=>S.dir>0 && !S.ch2 && S.pos>=iT && S.pos<=i200 && F(S).ctKept && !F(S).ctYevDone, pic:'yevkurov', scene:'hq',
  title:L(`ЕВКУРОВ ПЕРЕЗВАНИВАЕТ`, `ЄВКУРОВ ПЕРЕДЗВОНЮЄ`, `YEVKUROV CALLS BACK`),
  text:L(`Звонит Евкуров. Он знает, что под Воронежем вы не стреляли. «Слово вы держите. Это наверху заметили. Могу передать, что с вами можно говорить».`,
         `Дзвонить Євкуров. Він знає, що під Воронежем ви не стріляли. «Слово ви тримаєте. Це нагорі помітили. Можу передати, що з вами можна говорити». Чесність у них, козир для торгу, не більше.`,
         `Yevkurov calls. He knows you didn't shoot back near Voronezh. "You keep your word. They noticed upstairs. I can tell them you're someone they can talk to."`),
  ch:[
   {t:L(`Пусть передаст`, `Хай передасть`, `Let him pass it on`),
    h:L(`Переговоры станут реальнее. Бойцы подумают, что вы ищете выход`, `Переговори стануть реальнішими. Бійці подумають, що ви шукаєте вихід`, `Talks get real. The men think you're looking for the exit`),
    fx:{luka:15, rage:-10, morale:-4}, flag:'ctYevDone'},
   {t:L(`«Передайте: мы едем дальше»`, `«Передайте: ми їдемо далі»`, `"Tell them we keep going"`),
    h:L(`Бойцы воодушевятся. Доверие наверху сгорит`, `Бійці надихнуться. Довіра нагорі згорить`, `The men cheer. The goodwill upstairs burns`),
    fx:{morale:8, luka:-5, rage:4}, flag:'ctYevDone'},
  ]},

 {id:'ct_tula_yev_broke', pay:1, cond:S=>S.dir>0 && !S.ch2 && S.pos>=iT && S.pos<=i200 && F(S).ctBroke && !F(S).ctYevDone, pic:'yevkurov', scene:'hq',
  title:L(`ВЫ ЖЕ ОБЕЩАЛИ`, `ВИ Ж ОБІЦЯЛИ`, `YOU PROMISED`),
  text:L(`Звонит Евкуров. Голос ровный. «Я наверху за вас поручился. Сказал: не будет стрелять. Под Воронежем вы стреляли. Больше я за вас не поручусь».`,
         `Дзвонить Євкуров. Голос рівний. «Я нагорі за вас поручився. Сказав: не стрілятиме. Під Воронежем ви стріляли. Більше я за вас не поручуся». Поручитися в них це ризикнути власним кріслом. Він уже ризикнув.`,
         `Yevkurov calls. Flat voice. "I vouched for you upstairs. Said you wouldn't shoot. You shot near Voronezh. I won't vouch for you again."`),
  ch:[
   {t:L(`«Нас атаковали первыми»`, `«Нас атакували першими»`, `"They hit us first"`),
    h:L(`Бойцы согласны. Канал в Кремль сужается`, `Бійці згодні. Канал до Кремля звужується`, `The men agree. The line to the Kremlin narrows`),
    fx:{morale:5, luka:-12, rage:6}, flag:'ctYevDone'},
   {t:L(`Извиниться`, `Вибачитися`, `Apologise`),
    h:L(`Кремль немного остынет. Бойцы услышат, как вы извиняетесь`, `Кремль трохи охолоне. Бійці почують, як ви вибачаєтеся`, `The Kremlin cools a bit. The men hear you apologise`),
    fx:{rage:-8, luka:4, morale:-7}, flag:'ctYevDone'},
  ]},

 {id:'ct_tula_vdv', w:4, cond:S=>fwd(S,iT) && !F(S).ctTulaVDV && !F(S).ctTulaVDVno, pic:'prig@phone', scene:'hq',
  title:L(`ДЕСАНТ В КАЗАРМАХ`, `ДЕСАНТ У КАЗАРМАХ`, `PARATROOPERS IN BARRACKS`),
  text:L(`Звонит офицер Тульской десантной дивизии. Предлагает: вы не заходите в город, они не выходят из казарм. К предложению прилагается пряник.`,
         `Дзвонить офіцер Тульської десантної дивізії. Пропонує: ви не заходите в місто, вони не виходять із казарм. До пропозиції додається пряник. Ця дивізія вже ходила на Київ, тож у казармах їй справді краще.`,
         `An officer from Tula's airborne division calls. Offer: you stay out of town, they stay in barracks. A gingerbread is included with the offer.`),
  ch:[
   {t:L(`Согласиться`, `Погодитися`, `Deal`),
    h:L(`Десант не встанет у вас на пути. Город останется без вас`, `Десант не стане вам на шляху. Місто лишиться без вас`, `The paratroopers stay out of it. So do you, from the city`),
    fx:{rage:-6, love:-3}, flag:'ctTulaVDV'},
   {t:L(`Отказаться: мы входим`, `Відмовитися: ми входимо`, `Refuse: we're coming in`),
    h:L(`Город и слава ваши. Десант запомнит`, `Місто і слава ваші. Десант запам'ятає`, `The city and the glory are yours. The paratroopers will remember`),
    fx:{hype:6, love:4, rage:8}, flag:'ctTulaVDVno'},
  ]},

 {id:'ct_tula_dyumin', w:3, cond:S=>fwd(S,iT) && !F(S).ctDyumin, pic:'prig@phone', scene:'hq',
  title:L(`ГУБЕРНАТОР-ТЕЛОХРАНИТЕЛЬ`, `ГУБЕРНАТОР-ОХОРОНЕЦЬ`, `THE BODYGUARD GOVERNOR`),
  text:L(`Тульский губернатор Дюмин когда-то охранял мистера П. В каналах давно пишут, что он готовый министр обороны. Сам Дюмин молчит громче всех.`,
         `Тульський губернатор Дюмін колись охороняв містера П. У каналах давно пишуть, що він готовий міністр оборони. Сам Дюмін мовчить гучніше за всіх. У Росії так і роблять кар'єру.`,
         `Tula's governor Dyumin used to be Mr. P's bodyguard. Telegram has been calling him the obvious next defence minister for ages. Dyumin himself is very loudly saying nothing.`),
  ch:[
   {t:L(`Назвать его в аудио новым министром`, `Назвати його в аудіо новим міністром`, `Name him the next minister in a voice note`),
    h:L(`У вас появится человек наверху. Или вы его подставите`, `У вас з'явиться людина нагорі. Або ви її підставите`, `You get a man on the inside. Or you get him burned`),
    fx:{luka:8, hype:5, rage:4}, flag:'ctDyumin'},
   {t:L(`Не впутывать`, `Не вплутувати`, `Keep him out of it`),
    h:L(`Ничего не теряем. Ничего не приобретаем`, `Нічого не втрачаємо. Нічого не здобуваємо`, `Nothing lost. Nothing gained`),
    fx:{rage:-2}},
  ]},

 {id:'ct_tula_levsha', w:3, cond:S=>fwd(S,iT), pic:'army', scene:'road',
  title:L(`ЛЕВША`, `ЛІВША`, `THE LEFTY`),
  text:L(`Тульские мастера, чьи предки подковали блоху, предлагают за ночь перебрать гусеницы на всех танках. Говорят, будут ехать тише. И, возможно, медленнее.`,
         `Тульські майстри, чиї предки підкували блоху, пропонують за ніч перебрати гусениці на всіх танках. Кажуть, їхатимуть тихіше. І, можливо, повільніше. Блоха після них теж не стрибала.`,
         `Tula craftsmen, whose ancestors famously shod a flea, offer to rebuild every tank's tracks overnight. Quieter ride, they say. Possibly slower.`),
  ch:[
   {t:L(`Доверить технику`, `Довірити техніку`, `Let them work`),
    h:L(`Техника будет как новая. Бойцы отдохнут, Кремль подождёт не всегда`, `Техніка буде як нова. Бійці відпочинуть, Кремль чекатиме не завжди`, `Good as new. The men rest. The Kremlin won't wait forever`),
    fx:{morale:8, fuel:-4, rage:5}},
   {t:L(`Не трогать, что работает`, `Не чіпати, що працює`, `If it works, don't touch it`),
    h:L(`Без риска. Без улучшений`, `Без ризику. Без покращень`, `No risk. No upgrade`),
    fx:{morale:1}},
  ]},

 {id:'ct_tula_pantsir', w:3, cond:S=>fwd(S,iT), pic:'heli', scene:'road',
  title:L(`ЗАПЧАСТИ К «ПАНЦИРЮ»`, `ЗАПЧАСТИНИ ДО «ПАНЦИРА»`, `PANTSIR SPARE PARTS`),
  text:L(`«Панцирь» в вашей колонне сделан здесь, в тульском КБП. Инженеры хотят посмотреть, как он работает «в поле». Обещают запчасти.`,
         `«Панцир» у вашій колоні зроблено тут, у тульському КБП. Інженери хочуть подивитися, як він працює «в полі». Обіцяють запчастини. Вперше їхній «Панцир» щось захищає, а не горить на відео.`,
         `The Pantsir air-defence truck in your column was built right here at Tula's KBP. The engineers want to see it work "in the field". They're offering spare parts.`),
  ch:[
   {t:L(`Пустить инженеров`, `Пустити інженерів`, `Let the engineers in`),
    h:L(`ПВО станет надёжнее. Завод попадёт под раздачу`, `ППО стане надійнішою. Завод потрапить під роздачу`, `Better air defence. The plant gets in trouble`),
    fx:{aa:1, rage:6}},
   {t:L(`Отказаться`, `Відмовитися`, `Decline`),
    h:L(`Заводу спокойнее. Небо, нет`, `Заводу спокійніше. Небо, ні`, `Easier on the plant. Not on the sky`),
    fx:{love:2}},
  ]},

 {id:'ct_tula_samovar', w:2, cond:S=>fwd(S,iT), pic:'prig@road', scene:'road',
  title:L(`СО СВОИМ САМОВАРОМ`, `ЗІ СВОЇМ САМОВАРОМ`, `BRING YOUR OWN SAMOVAR`),
  text:L(`Туляки приносят колонне самовары. У вас своя полевая кухня. «В Тулу со своим самоваром не ездят», говорит старик и ждёт ответа.`,
         `Туляки приносять колоні самовари. У вас своя польова кухня. «До Тули зі своїм самоваром не їздять», каже старий і чекає відповіді.`,
         `Tula locals bring samovars to the column. You have your own field kitchen. "Nobody brings a samovar to Tula," an old man says, and waits.`),
  ch:[
   {t:L(`Пить из тульских`, `Пити з тульських`, `Drink from the local ones`),
    h:L(`Город доволен, бойцы тоже. Полчаса на чай`, `Місто задоволене, бійці теж. Пів години на чай`, `Town's happy, so are the men. Half-hour tea break`),
    fx:{love:6, morale:4, rage:3}},
   {t:L(`Вежливо отказаться`, `Чемно відмовитися`, `Politely decline`),
    h:L(`Колонна не стоит. Старик обижен`, `Колона не стоїть. Старий ображений`, `No delay. The old man is offended`),
    fx:{love:-3, morale:1}},
  ]},

// ===================== 200 KM =====================
 {id:'ct_km200_post', w:5, cond:S=>fwd(S,i200), pic:'prig@think', scene:'road',
  title:L(`СТОЛБ`, `СТОВП`, `THE MILEPOST`),
  text:L(`Километровый столб. Трасса пустая в обе стороны. Впервые за сутки тихо: ни вертолётов, ни звонков. Только сверчки, которым всё равно.`,
         `Кілометровий стовп. Траса порожня в обидва боки. Уперше за добу тихо: ні гелікоптерів, ні дзвінків. Тільки цвіркуни, яким байдуже.`,
         `A milepost. The highway is empty both ways. First silence in a day: no rotors, no calls. Just crickets, who don't care.`),
  ch:[
   {t:L(`Постоять у столба одному`, `Постояти біля стовпа самому`, `Stand by it alone`),
    h:L(`Минута тишины. Колонна ждёт. Кремль тоже`, `Хвилина тиші. Колона чекає. Кремль теж`, `A minute of silence. The column waits. So does the Kremlin`),
    fx:{luka:6, morale:-2}},
   {t:L(`Сфотографироваться у столба`, `Сфотографуватися біля стовпа`, `Take a photo by it`),
    h:L(`Кадр войдёт в историю. Какую, решится позже`, `Кадр увійде в історію. Яку, вирішиться пізніше`, `This photo goes down in history. Which history, TBD`),
    fx:{hype:8, rage:5}},
   {t:L(`Не останавливаться`, `Не зупинятися`, `Don't stop`),
    h:L(`Колонна чувствует, что вы уверены. Вы, не очень`, `Колона відчуває, що ви впевнені. Ви, не дуже`, `The column thinks you're sure. You aren't`),
    fx:{morale:5}},
  ]},

 {id:'ct_km200_call', w:4, cond:S=>fwd(S,i200), pic:'prig@phone', scene:'hq',
  title:L(`СКРЫТЫЙ НОМЕР`, `ПРИХОВАНИЙ НОМЕР`, `NO CALLER ID`),
  text:L(`Звонит скрытый номер. Вы берёте трубку. На том конце молчат и дышат. Секунд двадцать. Потом гудки.`,
         `Дзвонить прихований номер. Ви берете слухавку. На тому кінці мовчать і дихають. Секунд двадцять. Потім гудки.`,
         `No caller ID. You pick up. Silence on the line, someone breathing. Twenty seconds. Then the dial tone.`),
  ch:[
   {t:L(`Написать на тот номер: «Едем»`, `Написати на той номер: «Їдемо»`, `Text back: "We're coming"`),
    h:L(`Бойцы узнают и воспрянут. Тот, кто звонил, тоже узнает`, `Бійці дізнаються й піднесуться духом. Той, хто дзвонив, теж дізнається`, `The men hear and rally. So does whoever called`),
    fx:{morale:6, rage:8}},
   {t:L(`Ждать, пока перезвонят`, `Чекати, поки передзвонять`, `Wait for them to call again`),
    h:L(`Дверь для разговора открыта. Колонна стоит`, `Двері для розмови відчинені. Колона стоїть`, `The door to talks stays open. The column idles`),
    fx:{luka:8, morale:-4}},
   {t:L(`Выключить телефон`, `Вимкнути телефон`, `Turn the phone off`),
    h:L(`Никто не будет давить. И никто не сможет договориться`, `Ніхто не тиснутиме. І ніхто не зможе домовитися`, `Nobody can pressure you. Nobody can reach a deal either`),
    fx:{morale:2, luka:-6}},
  ]},

 {id:'ct_km200_field', w:4, cond:S=>fwd(S,i200), pic:'prig@road', scene:'road',
  title:L(`МАЛЬЧИК НА ВЕЛОСИПЕДЕ`, `ХЛОПЧИК НА ВЕЛОСИПЕДІ`, `KID ON A BIKE`),
  text:L(`У поля останавливается мальчик на велосипеде. Долго смотрит на колонну. «Дядь, вы в Москву или обратно?»`,
         `Біля поля зупиняється хлопчик на велосипеді. Довго дивиться на колону. «Дядьку, ви в Москву чи назад?»`,
         `A kid on a bike stops by the field. Stares at the column a long time. "Mister, are you going to Moscow or back?"`),
  ch:[
   {t:L(`«В Москву»`, `«У Москву»`, `"Moscow"`),
    h:L(`Колонна слышит ответ. Кремль тоже`, `Колона чує відповідь. Кремль теж`, `The column hears it. So does the Kremlin`),
    fx:{morale:5, rage:4}},
   {t:L(`«Пока не решили»`, `«Поки не вирішили»`, `"Haven't decided"`),
    h:L(`Честно. Бойцы не любят такую честность`, `Чесно. Бійці не люблять такої чесності`, `Honest. The men hate that kind of honest`),
    fx:{luka:6, morale:-5}},
   {t:L(`«А ты как думаешь?»`, `«А ти як думаєш?»`, `"What do you think?"`),
    h:L(`Мальчик ответит. Неизвестно что`, `Хлопчик відповість. Невідомо що`, `He'll answer. No telling what`),
    run:()=>{ if(RNG()<0.5){ apply({love:5, morale:3}); return T(L(`«В Москву, конечно. Обратно это скучно». Уезжает, не оборачиваясь.`, `«У Москву, звісно. Назад це нудно». Їде, не обертаючись.`, `"Moscow, duh. Going back is boring." He pedals off without looking back.`)); }
      apply({luka:5, morale:-3}); return T(L(`«Обратно. Все всегда едут обратно». Уезжает, не оборачиваясь.`, `«Назад. Усі завжди їдуть назад». Їде, не обертаючись.`, `"Back. Everyone always goes back." He pedals off without looking back.`)); }},
  ]},

 {id:'ct_km200_column', w:3, cond:S=>fwd(S,i200), pic:'prig@map', scene:'hq',
  title:L(`ГОЛОВА И ХВОСТ`, `ГОЛОВА І ХВІСТ`, `HEAD AND TAIL`),
  text:L(`Колонна растянулась на десятки километров. Голова докладывает: впереди пусто, Москва открыта. Хвост докладывает: сзади что-то идёт, много. Оба правы.`,
         `Колона розтяглася на десятки кілометрів. Голова доповідає: попереду порожньо, Москва відкрита. Хвіст доповідає: ззаду щось іде, багато. Обидва мають рацію.`,
         `The column stretches for dozens of kilometres. The head reports: road's empty, Moscow's wide open. The tail reports: something's coming up behind us, a lot of it. Both are right.`),
  ch:[
   {t:L(`Верить голове`, `Вірити голові`, `Trust the head`),
    h:L(`Бойцы пойдут смелее. Хвост может пострадать`, `Бійці підуть сміливіше. Хвіст може постраждати`, `The men press on. The tail may pay for it`),
    fx:{morale:6, fighters:-150}},
   {t:L(`Верить хвосту`, `Вірити хвосту`, `Trust the tail`),
    h:L(`Тыл в порядке. Вперёд, с оглядкой`, `Тил у порядку. Уперед, з оглядкою`, `Rear's safe. Forward, but nervously`),
    fx:{morale:-4, rage:-3, luka:3}},
  ]},

 {id:'ct_km200_mined', pay:1, cond:S=>fwd(S,i200) && F(S).ctDonMined && !F(S).ctBridgeSeen, pic:'prig@think', scene:'road',
  title:L(`ДОРОГА НАЗАД`, `ДОРОГА НАЗАД`, `THE ROAD BACK`),
  text:L(`Губа напоминает: мост через Дон под Богучаром заминирован. Вами. Если разворачиваться, назад придётся разминировать под огнём.`,
         `Губа нагадує: міст через Дон під Богучаром замінований. Вами. Якщо розвертатися, назад доведеться розміновувати під вогнем.`,
         `Guba reminds you: the Don bridge at Boguchar is rigged. By you. Turn around now and you'll be defusing it under fire.`),
  ch:[
   {t:L(`Значит, только вперёд`, `Отже, тільки вперед`, `Then it's forward only`),
    h:L(`Бойцы соберутся. Путей отхода меньше`, `Бійці зберуться. Шляхів відходу менше`, `The men steel themselves. Fewer ways out`),
    fx:{morale:8, luka:-4}, flag:'ctBridgeSeen'},
   {t:L(`Отправить сапёров снять заряды заранее`, `Відправити саперів зняти заряди заздалегідь`, `Send sappers back to clear it now`),
    h:L(`Путь назад откроется. Бойцы поймут, о чём вы думаете`, `Шлях назад відкриється. Бійці зрозуміють, про що ви думаєте`, `Way back reopens. The men will guess what you're thinking`),
    fx:{fighters:-100, morale:-6, luka:4},
    run:()=>{ S.flags.ctBridgeSeen = 1; S.flags.ctDonMined = 0; S.flags.ctDonOpen = 1; return ''; }},
  ]},

 {id:'ct_km200_open', pay:1, cond:S=>fwd(S,i200) && F(S).ctDonOpen && !F(S).ctBridgeSeen, pic:'prig@map', scene:'road',
  title:L(`МОСТ ЦЕЛ`, `МІСТ ЦІЛИЙ`, `THE BRIDGE STANDS`),
  text:L(`Разведка докладывает: по целому мосту через Дон за вами идут колонны Росгвардии. Дорога назад открыта. Вперёд, впрочем, тоже.`,
         `Розвідка доповідає: цілим мостом через Дон за вами йдуть колони Росгвардії. Дорога назад відкрита. Уперед, утім, теж.`,
         `Recon reports: National Guard columns are crossing the Don bridge you left intact, right behind you. The way back is open. So is the way forward.`),
  ch:[
   {t:L(`Оставить заслон на трассе`, `Залишити заслін на трасі`, `Leave a blocking force`),
    h:L(`Сзади будет тише. В колонне станет меньше людей`, `Ззаду буде тихіше. У колоні стане менше людей`, `Quieter behind. Fewer men up front`),
    fx:{fighters:-400, morale:3}, flag:'ctBridgeSeen'},
   {t:L(`Пусть идут: это повод для переговоров`, `Хай ідуть: це привід для переговорів`, `Let them come, it's a reason to talk`),
    h:L(`Канал для разговора шире. Бойцы нервничают`, `Канал для розмови ширший. Бійці нервують`, `More room to negotiate. The men get jumpy`),
    fx:{luka:7, morale:-5}, flag:'ctBridgeSeen'},
  ]},

 {id:'ct_km200_timur', pay:1, cond:S=>fwd(S,i200) && (F(S).ctTimur || F(S).ctNotTimur) && !F(S).ctTimurDone, pic:'prig@think', scene:'road',
  title:L(`ТЕ ЖЕ ДВЕСТИ`, `ТІ САМІ ДВІСТІ`, `THE SAME TWO HUNDRED`),
  text:L(`Вы вспоминаете священника из Ельца. Тамерлан тоже был в двух сотнях с небольшим вёрст от Москвы, когда повернул. Никто так и не узнал почему.`,
         `Ви згадуєте священника з Єльця. Тамерлан теж був за дві сотні з гаком верст від Москви, коли повернув. Ніхто так і не дізнався чому.`,
         `You remember the priest in Yelets. Tamerlane was a couple hundred versts from Moscow too, when he turned. Nobody ever found out why.`),
  ch:[
   {t:L(`«Он просто устал»`, `«Він просто втомився»`, `"He just got tired"`),
    h:L(`Вы допускаете разворот. Бойцы это почувствуют`, `Ви допускаєте розворот. Бійці це відчують`, `You're allowing for a U-turn. The men will sense it`),
    fx:{luka:8, morale:-5}, flag:'ctTimurDone'},
   {t:L(`«А мы дойдём»`, `«А ми дійдемо»`, `"We'll make it"`), need:S=>!S.flags.ctTimur || S.morale>=40,
    h:L(`Решимость. Отступить после этого будет труднее`, `Рішучість. Відступити після цього буде важче`, `Resolve. Backing down after this gets harder`),
    fx:{morale:8, rage:4, luka:-4}, flag:'ctTimurDone'},
  ]},

 {id:'ct_km200_uturn', pay:1, cond:S=>fwd(S,i200) && F(S).ctExcav && !F(S).ctUturn, pic:'prig@road', scene:'road',
  title:L(`РАЗВОРОТНАЯ ПЛОЩАДКА`, `РОЗВОРОТНИЙ МАЙДАНЧИК`, `TURNING AREA`),
  text:L(`Экскаваторщик из Липецкой области, который едет с колонной, спрашивает: копать здесь площадку для разворота? Говорит, на всякий случай. Работа почасовая.`,
         `Екскаваторник із Липецької області, що їде з колоною, питає: копати тут майданчик для розвороту? Каже, про всяк випадок. Робота погодинна.`,
         `The Lipetsk excavator guy riding with the column asks: should he dig a turning area here? Just in case, he says. He's paid by the hour.`),
  ch:[
   {t:L(`Копай`, `Копай`, `Dig`),
    h:L(`Развернуться будет проще. Бойцы смотрят на эту яму`, `Розвернутися буде простіше. Бійці дивляться на цю яму`, `Turning back gets easier. The men are staring at that pit`),
    fx:{luka:6, morale:-6}, flag:'ctUturn'},
   {t:L(`Нет. Копай вперёд`, `Ні. Копай уперед`, `No. Dig forward`),
    h:L(`Он засыпает очередную яму на трассе. Бойцы смеются`, `Він засипає чергову яму на трасі. Бійці сміються`, `He fills another trench up ahead. The men laugh`),
    fx:{morale:6, hype:3}, flag:'ctUturn'},
  ]},

 {id:'ct_km200_back', pay:1, cond:S=>back(S,i200) && !F(S).ctTurnSeen, pic:'prig@think', scene:'road',
  title:L(`ЗДЕСЬ`, `ТУТ`, `HERE`),
  text:L(`Где-то здесь колонна развернулась. На асфальте чёрные дуги от гусениц. Через неделю их закатают, и никто не сможет показать точное место.`,
         `Десь тут колона розвернулася. На асфальті чорні дуги від гусениць. За тиждень їх закатають, і ніхто не зможе показати точне місце.`,
         `Somewhere around here the column turned. Black arcs of track marks on the asphalt. In a week they'll be paved over and nobody will know the exact spot.`),
  ch:[
   {t:L(`Записать: «Не хотели проливать кровь»`, `Записати: «Не хотіли проливати кров»`, `Record: "We didn't want bloodshed"`),
    h:L(`Красивая версия для истории. Бойцы спросят, а зачем ехали`, `Гарна версія для історії. Бійці спитають, а навіщо їхали`, `A noble version for the history books. The men will ask why they came`),
    fx:{love:6, hype:4, morale:-4}, flag:'ctTurnSeen'},
   {t:L(`Ничего не говорить`, `Нічого не казати`, `Say nothing`),
    h:L(`Каждый объяснит себе сам. По-разному`, `Кожен пояснить собі сам. По-різному`, `Everyone explains it to themselves. Differently`),
    fx:{rage:-4, morale:-2}, flag:'ctTurnSeen'},
   {t:L(`«Это не конец»`, `«Це не кінець»`, `"This isn't over"`),
    h:L(`Бойцы приободрятся. Кремль услышит угрозу`, `Бійці підбадьоряться. Кремль почує погрозу`, `The men perk up. The Kremlin hears a threat`),
    fx:{morale:6, rage:8}, flag:'ctTurnSeen'},
  ]},

// ===================== MOSCOW =====================
 {id:'ct_moscow_dayoff', w:4, cond:S=>fwd(S,iM), pic:'sobyanin', scene:'road',
  title:L(`НЕРАБОЧИЙ ПОНЕДЕЛЬНИК`, `НЕРОБОЧИЙ ПОНЕДІЛОК`, `MONDAY OFF`),
  text:L(`Собянин объявил понедельник нерабочим днём. Москвичи едут на дачи. Встречная полоса стоит в пробке, ваша, пустая.`,
         `Собянін оголосив понеділок неробочим днем. Москвичі їдуть на дачі. Зустрічна смуга стоїть у заторі, ваша, порожня. Москва від проблем завжди тікала на дачу.`,
         `Sobyanin declares Monday a day off. Muscovites head to their dachas. The outbound lane is gridlocked, yours is wide open.`),
  ch:[
   {t:L(`Поздравить дачников по громкой связи`, `Привітати дачників гучномовцем`, `Wish the dacha crowd a nice weekend over the loudspeaker`),
    h:L(`Смешно и вирусно. Мэрия не оценит`, `Смішно й вірусно. Мерія не оцінить`, `Funny and viral. City Hall isn't amused`),
    fx:{hype:8, love:4, rage:5}},
   {t:L(`Попросить пропустить скорые`, `Попросити пропустити швидкі`, `Ask them to clear a lane for ambulances`),
    h:L(`Серьёзно и по-человечески. Шума меньше`, `Серйозно й по-людськи. Шуму менше`, `Serious and decent. Less buzz`),
    fx:{love:7, hype:-2}},
  ]},

 {id:'ct_moscow_kantem', w:4, cond:S=>fwd(S,iM), pic:'army', scene:'road',
  title:L(`КАНТЕМИРОВЦЫ`, `КАНТЕМИРІВЦІ`, `THE KANTEMIROVSKAYA`),
  text:L(`На подступах танки Кантемировской дивизии. Эта дивизия уже входила в Москву в 1991-м и стреляла по Белому дому в 1993-м. Опыт есть.`,
         `На підступах танки Кантемирівської дивізії. Ця дивізія вже входила в Москву 1991-го і стріляла по Білому дому 1993-го. Досвід є. Іншого досвіду в неї, власне, і немає.`,
         `Kantemirovskaya Division tanks are on the approaches. This division rolled into Moscow in 1991 and shelled the White House in 1993. They've done this before.`),
  ch:[
   {t:L(`Выйти на их частоту`, `Вийти на їхню частоту`, `Get on their radio`),
    h:L(`Если повезёт, пропустят. Если нет: Кремль узнает про попытку`, `Якщо пощастить, пропустять. Якщо ні: Кремль дізнається про спробу`, `Lucky, they let you through. Unlucky, the Kremlin hears about it`),
    run:()=>{ if(RNG() < 0.35 + S.hype/300){ apply({morale:8, rage:-4}); return T(L(`В эфире долгая пауза. Потом: «Мы на учениях. У нас учения». Танки отъезжают на сто метров.`, `В ефірі довга пауза. Потім: «Ми на навчаннях. У нас навчання». Танки від'їжджають на сто метрів.`, `Long pause on the radio. Then: "We're on exercises. This is an exercise." The tanks back off a hundred metres.`)); }
      apply({rage:8, morale:-4}); return T(L(`В эфире мат и щелчок. Частоту меняют через минуту.`, `В ефірі мат і клацання. Частоту змінюють за хвилину.`, `Swearing, a click. They switch frequencies a minute later.`)); }},
   {t:L(`Стоять напротив`, `Стояти навпроти`, `Hold the line facing them`),
    h:L(`Никто не стреляет первым. Нервы у всех`, `Ніхто не стріляє першим. Нерви у всіх`, `Nobody fires first. Everyone's nerves fray`),
    fx:{morale:-3, luka:4}},
  ]},

 {id:'ct_moscow_sand', w:3, cond:S=>fwd(S,iM), pic:'prig@road', scene:'road',
  title:L(`ПЕСОК`, `ПІСОК`, `SAND`),
  text:L(`На съездах с МКАД стоят грузовики с песком и городские автобусы. В Москве режим КТО. По радио в автобусах всё ещё объявляют остановки.`,
         `На з'їздах із МКАДу стоять вантажівки з піском і міські автобуси. У Москві режим КТО. По радіо в автобусах досі оголошують зупинки. Порядок понад усе.`,
         `Sand trucks and city buses block the ring-road exits. Moscow is under a counter-terror regime. The bus PA is still announcing stops.`),
  ch:[
   {t:L(`Растащить автобусы`, `Розтягти автобуси`, `Drag the buses aside`),
    h:L(`Путь откроется. Кремль увидит штурм`, `Шлях відкриється. Кремль побачить штурм`, `The road opens. The Kremlin sees an assault`),
    fx:{morale:5, rage:10}},
   {t:L(`Не трогать городское имущество`, `Не чіпати міське майно`, `Don't touch city property`),
    h:L(`Москвичи оценят. Стоим дальше`, `Москвичі оцінять. Стоїмо далі`, `Muscovites appreciate it. We keep waiting`),
    fx:{love:6, morale:-3}},
  ]},

 {id:'ct_moscow_redsq', w:2, cond:S=>fwd(S,iM), pic:'peskov', scene:'hq',
  title:L(`ПЛОЩАДЬ ЗАКРЫТА`, `ПЛОЩУ ЗАКРИТО`, `SQUARE CLOSED`),
  text:L(`Красную площадь закрыли для посетителей. Песков говорит, что президент работает. Где именно, не уточняет.`,
         `Червону площу закрили для відвідувачів. Пєсков каже, що президент працює. Де саме, не уточнює. Але точно не там, де закрили площу.`,
         `Red Square is closed to visitors. Peskov says the president is working. Where exactly, he doesn't specify.`),
  ch:[
   {t:L(`Спросить в аудио, где он работает`, `Спитати в аудіо, де він працює`, `Ask in a voice note where he's working`),
    h:L(`Весь интернет спросит вместе с вами. Кремль взбесится`, `Увесь інтернет спитає разом із вами. Кремль сказиться`, `The whole internet asks with you. The Kremlin loses it`),
    fx:{hype:10, rage:9}},
   {t:L(`Не трогать мистера П`, `Не чіпати містера П`, `Leave Mr. P out of it`),
    h:L(`Канал к переговорам цел. Бойцы ждали большего`, `Канал до переговорів цілий. Бійці чекали більшого`, `The line to talks stays open. The men wanted more`),
    fx:{luka:6, morale:-3}},
  ]},

 {id:'ct_moscow_helmets', pay:1, cond:S=>fwd(S,iM) && F(S).ctHelmets && !F(S).ctHelmDone, pic:'army', scene:'road',
  title:L(`СТУК`, `СТУКІТ`, `THE KNOCKING`),
  text:L(`Шахтёры из Шахт, которые ехали с колонной, садятся на асфальт у МКАД и стучат касками. Как в 1998-м. Звук слышно до первого поста полиции.`,
         `Шахтарі з Шахт, які їхали з колоною, сідають на асфальт біля МКАДу й стукають касками. Як 1998-го. Звук чути до першого посту поліції. Москва тоді теж не почула.`,
         `The Shakhty miners who rode with the column sit down on the asphalt at the ring road and bang their hard hats. Just like 1998. You can hear it at the first police post.`),
  ch:[
   {t:L(`Снимать и выкладывать`, `Знімати й викладати`, `Film it and post it`),
    h:L(`Страна увидит. Кремль увидит, что это уже не только про Шойгу`, `Країна побачить. Кремль побачить, що це вже не тільки про Шойгу`, `The country sees. The Kremlin sees it's not just about Shoigu anymore`),
    fx:{love:10, hype:8, rage:8}, flag:'ctHelmDone'},
   {t:L(`Попросить их отойти от первой линии`, `Попросити їх відійти від першої лінії`, `Move them back from the front line`),
    h:L(`Шахтёры целы. Им обидно`, `Шахтарі цілі. Їм прикро`, `The miners stay safe. They're hurt by it`),
    fx:{love:-3, morale:2}, flag:'ctHelmDone'},
  ]},

 {id:'ct_moscow_vdv', pay:1, cond:S=>fwd(S,iM) && (F(S).ctTulaVDV || F(S).ctTulaVDVno) && !F(S).ctVdvDone, pic:'army', scene:'road',
  title:L(`КТО У КОЛЬЦА`, `ХТО БІЛЯ КІЛЬЦЯ`, `WHO'S AT THE RING`),
  text:L(`Разведка смотрит, кто стоит на МКАД.`, `Розвідка дивиться, хто стоїть на МКАДі.`, `Recon checks who's holding the ring road.`),
  ch:[
   {t:L(`Тульских десантников нет: уговор держат`, `Тульських десантників немає: домовленості дотримуються`, `No Tula paratroopers: they kept the deal`), need:S=>!!S.flags.ctTulaVDV,
    h:L(`Против вас меньше сил. Бойцы приободрятся`, `Проти вас менше сил. Бійці підбадьоряться`, `Fewer troops against you. The men perk up`),
    fx:{morale:8, rage:-3}, flag:'ctVdvDone'},
   {t:L(`Тульские десантники здесь. Злые`, `Тульські десантники тут. Злі`, `The Tula paratroopers are here. Angry`), need:S=>!!S.flags.ctTulaVDVno,
    h:L(`Отказ в Туле вернулся. Давление выше`, `Відмова в Тулі повернулася. Тиск вищий`, `Your refusal in Tula comes back around. Pressure's up`),
    fx:{morale:-6, rage:6, fighters:-150}, flag:'ctVdvDone'},
  ]},

 {id:'ct_moscow_dyumin', pay:1, cond:S=>S.dir>0 && !S.ch2 && S.pos>=i200 && F(S).ctDyumin && !F(S).ctDyuDone, pic:'prig@phone', scene:'hq',
  title:L(`ЗВОНОК ИЗ ТУЛЫ`, `ДЗВІНОК ІЗ ТУЛИ`, `A CALL FROM TULA`),
  text:L(`Звонит человек тульского губернатора. Губернатор благодарит за добрые слова в аудио, но просит больше его не упоминать. Совсем. И предлагает передать наверх что угодно.`,
         `Дзвонить людина тульського губернатора. Губернатор дякує за добрі слова в аудіо, але просить більше його не згадувати. Зовсім. І пропонує передати нагору що завгодно. Кар'єра в них важливіша за подяку.`,
         `Someone from the Tula governor's office calls. The governor thanks you for the kind words, asks you never to mention him again. Ever. And offers to pass anything upstairs.`),
  ch:[
   {t:L(`Передать условия`, `Передати умови`, `Send your terms`),
    h:L(`Сильный посредник. Бойцы не узнают`, `Сильний посередник. Бійці не дізнаються`, `A strong go-between. The men won't know`),
    fx:{luka:12, rage:-6}, flag:'ctDyuDone'},
   {t:L(`Назвать его снова, уже в эфире`, `Назвати його знову, вже в ефірі`, `Name him again, live`),
    h:L(`Громко. Посредника вы потеряете`, `Гучно. Посередника ви втратите`, `Loud. You lose the go-between`),
    fx:{hype:8, luka:-6, rage:5}, flag:'ctDyuDone'},
  ]},
];
EVENTS.push(...CT);

// ===================== STOPS =====================
const CT_STOPS = [
 // Rostov
 {id:'s_ct_rostov_police', need:'any', at:'rostov', w:2, pic:'army',
  t:L(`Занять ГУ МВД на Большой Садовой`, `Зайняти ГУ МВС на Великій Садовій`, `Take the police HQ on Bolshaya Sadovaya`),
  d:L(`здание пустое, телефоны звонят`, `будівля порожня, телефони дзвонять`, `building's empty, phones still ringing`),
  h:L(`Рации и списки наши, но силовики это не простят`, `Рації і списки наші, але силовики цього не пробачать`, `Their radios and files are ours. The security services won't forget`),
  fx:{hype:6, morale:3, rage:8},
  res:L(`В дежурной части горит свет и остывает чай. Журнал происшествий заполнен до семи утра, дальше пусто.`, `У черговій частині горить світло й холоне чай. Журнал подій заповнено до сьомої ранку, далі порожньо. Поліція в Росії закінчується раніше, ніж зміна.`, `Lights on, tea going cold. The incident log is filled in until 7 a.m. Then nothing.`)},
 {id:'s_ct_rostov_market', need:'any', at:'rostov', w:2,
  t:L(`Закупиться на Центральном рынке`, `Закупитися на Центральному ринку`, `Stock up at the Central Market`),
  d:L(`раки, черешня, лаваш на всю колонну`, `раки, черешня, лаваш на всю колону`, `crayfish, cherries, flatbread for the whole column`),
  h:L(`Бойцы сыты, город доволен. Но колонна дольше стоит на виду`, `Бійці ситі, місто задоволене. Але колона довше стоїть на виду`, `Fed men, happy city. But the column sits in plain sight longer`),
  fx:{morale:8, love:5, rage:4},
  res:L(`Торговцы делают оптовую скидку. Спрашивают, будут ли вагнеровцы покупать и на обратном пути.`, `Торговці роблять гуртову знижку. Питають, чи будуть вагнерівці купувати й на зворотному шляху.`, `The vendors give a bulk discount. They ask if you'll be shopping on the way back too.`)},
 // Shakhty
 {id:'s_ct_shakhty_cache', need:'any', at:'shakhty', w:2, ctFlag:'ctCache',
  t:L(`Спрятать топливо в старой шахте`, `Сховати пальне в старій шахті`, `Stash fuel in an old mine`),
  d:L(`сторож обещает молчать`, `сторож обіцяє мовчати`, `the watchman swears he'll keep quiet`),
  h:L(`Минус топливо сейчас. При отступлении через Шахты заберём`, `Мінус пальне зараз. Під час відступу через Шахти заберемо`, `Less fuel now. Pick it up if we retreat through Shakhty`),
  fx:{fuel:-15},
  res:L(`Бочки уходят в клеть. Сторож записывает их в журнал как «уголь».`, `Бочки йдуть у кліть. Сторож записує їх у журнал як «вугілля».`, `The drums go down in the cage. The watchman logs them as "coal".`)},
 {id:'s_ct_shakhty_rally', need:'any', at:'shakhty', w:2,
  t:L(`Митинг у памятника шахтёру`, `Мітинг біля пам'ятника шахтареві`, `Rally at the miners' monument`),
  d:L(`в городе помнят забастовки`, `у місті пам'ятають страйки`, `this town remembers its strikes`),
  h:L(`Если город поднимется, добровольцы. Если нет, потеряем время`, `Якщо місто підніметься, добровольці. Якщо ні, втратимо час`, `If the town rises, volunteers. If not, wasted time`),
  chance:{base:0.3, stat:'love'},
  ok:{fx:{fighters:300, love:5}, res:L(`Мужики приходят с касками и уходят с колонной. Жёны приходят с сумками и уходят с мужиками.`, `Чоловіки приходять із касками й ідуть із колоною. Дружини приходять із сумками й ідуть із чоловіками.`, `The men show up in hard hats and leave with the column. Their wives show up with bags and leave with the men.`)},
  fail:{fx:{morale:-4, rage:3}, res:L(`Пришли двенадцать человек и местное телевидение. Телевидение ушло первым.`, `Прийшли дванадцять людей і місцеве телебачення. Телебачення пішло першим.`, `Twelve people and a local TV crew show up. The TV crew leaves first.`)}},
 // Kamensk
 {id:'s_ct_kamensk_scouts', need:'any', at:'kamensk', w:2, intel:1, pic:'prig@map',
  t:L(`Разведка к Миллерово`, `Розвідка до Міллерово`, `Scout toward Millerovo`),
  d:L(`авиабаза выше по трассе`, `авіабаза вище по трасі`, `the airbase is up the highway`),
  h:L(`Узнаем, кто впереди. Минус топливо на разведку`, `Дізнаємося, хто попереду. Мінус пальне на розвідку`, `Find out what's ahead. Costs fuel`),
  fx:{fuel:-4},
  res:L(`Разведка докладывает: на базе прогревают технику, но взлетать не спешат. Ждут, кто победит.`, `Розвідка доповідає: на базі прогрівають техніку, але злітати не поспішають. Чекають, хто переможе.`, `Recon reports: the base is warming up engines but in no hurry to take off. Waiting to see who wins.`)},
 {id:'s_ct_kamensk_trucks', need:'any', at:'kamensk', w:2, rear:1,
  t:L(`Перекрыть М4 за собой фурами`, `Перекрити М4 за собою фурами`, `Block the M4 behind you with trucks`),
  d:L(`дальнобойщики не в восторге`, `далекобійники не в захваті`, `the truckers aren't thrilled`),
  h:L(`Тыл прикрыт. Двести бойцов останутся, дальнобойщики обидятся`, `Тил прикритий. Двісті бійців лишаться, далекобійники образяться`, `Rear covered. Two hundred men stay, the truckers sulk`),
  fx:{fighters:-200, love:-5},
  res:L(`Фуры встают поперёк трассы. Водители включают аварийку и ложатся спать. Им не впервой.`, `Фури стають поперек траси. Водії вмикають аварійку й лягають спати. Їм не вперше.`, `The trucks jackknife across the road. Drivers flip on their hazards and go to sleep. Not their first roadblock.`)},
 // Boguchar
 {id:'s_ct_boguchar_post', need:'any', at:'boguchar', w:2, rear:1,
  t:L(`Пост у переправы через Дон`, `Пост біля переправи через Дон`, `Post a guard at the Don crossing`),
  d:L(`кто держит мост, держит дорогу назад`, `хто тримає міст, тримає дорогу назад`, `whoever holds the bridge holds the road home`),
  h:L(`Дорога назад будет. Триста бойцов останутся здесь`, `Дорога назад буде. Триста бійців лишаться тут`, `A way home. Three hundred men stay here`),
  fx:{fighters:-300, morale:3},
  res:L(`Триста бойцов встают у Дона. Шолохов бы оценил, но не стал бы писать.`, `Триста бійців стають біля Дону. Шолохов оцінив би, але писати не став би. Або написав би хтось інший.`, `Three hundred men dig in by the Don. Very quiet. Very Don.`)},
 {id:'s_ct_boguchar_mine', need:'any', at:'boguchar', w:2, ctFlag:'ctDonMined',
  t:L(`Заминировать мост через Дон`, `Замінувати міст через Дон`, `Rig the Don bridge`),
  d:L(`за вами никто не пройдёт`, `за вами ніхто не пройде`, `nobody gets through behind you`),
  h:L(`Погони не будет, бойцы соберутся. Но и вам назад не проехать`, `Погоні не буде, бійці зберуться. Але й вам назад не проїхати`, `No pursuit, the men focus. You can't go back either`),
  fx:{morale:5, rage:4, love:-3},
  res:L(`Сапёры работают час. Мост выглядит так же, как раньше. В этом весь смысл.`, `Сапери працюють годину. Міст виглядає так само, як раніше. У цьому весь сенс.`, `The sappers work for an hour. The bridge looks exactly the same. That's the point.`)},
 // Voronezh
 {id:'s_ct_voronezh_fire', need:'any', at:'voronezh', w:2,
  t:L(`Помочь тушить нефтебазу`, `Допомогти гасити нафтобазу`, `Help fight the depot fire`),
  d:L(`пожарных мало, огня много`, `пожежників мало, вогню багато`, `not enough firefighters, too much fire`),
  h:L(`Город запомнит. Люди устанут, топливо пойдёт на насосы`, `Місто запам'ятає. Люди втомляться, пальне піде на насоси`, `The city remembers. Tired men, fuel spent on pumps`),
  fx:{love:12, morale:-4, fuel:-5},
  res:L(`Ваши бойцы тянут рукава рядом с пожарными. Пожарные не спрашивают, кто вы. Не до того.`, `Ваші бійці тягнуть рукави поруч із пожежниками. Пожежники не питають, хто ви. Не до того.`, `Your men haul hoses next to the firefighters. Nobody asks who's who. No time.`)},
 {id:'s_ct_voronezh_tv', need:'any', at:'voronezh', w:2, pic:'tv',
  t:L(`Выйти в эфир местного ТВ`, `Вийти в ефір місцевого ТБ`, `Go live on local TV`),
  d:L(`телецентр работает, директор ушёл`, `телецентр працює, директор пішов`, `the TV centre's up, the director's gone`),
  h:L(`Если пустят, громкий эфир. Если нет, злость наверху без пользы`, `Якщо пустять, гучний ефір. Якщо ні, злість нагорі без користі`, `If they let you on: big broadcast. If not: just anger upstairs`),
  chance:{base:0.35, stat:'hype'},
  ok:{fx:{hype:14, love:5, rage:8}, res:L(`Эфир идёт вместо прогноза погоды. Рейтинг канала впервые выше федерального.`, `Ефір іде замість прогнозу погоди. Рейтинг каналу вперше вищий за федеральний. Більше його ніхто не дивиться.`, `You air instead of the weather report. First time the local channel ever beat state TV ratings.`)},
  fail:{fx:{rage:6}, res:L(`Инженер выдёргивает кабель и уходит курить. Ключи он унёс с собой.`, `Інженер висмикує кабель і йде курити. Ключі він забрав із собою.`, `The engineer yanks a cable and goes for a smoke. He takes the keys with him.`)}},
 // Lipetsk
 {id:'s_ct_lipetsk_excav', need:'any', at:'lipetsk', w:2, ctFlag:'ctExcav',
  t:L(`Перекупить экскаваторщиков`, `Перекупити екскаваторників`, `Hire the excavator crews`),
  d:L(`им платят за час, а не за сторону`, `їм платять за годину, а не за сторону`, `they're paid by the hour, not by side`),
  h:L(`Ямы засыпят, экскаватор поедет с вами. Область обидится`, `Ями засиплять, екскаватор поїде з вами. Область образиться`, `Trenches filled, an excavator joins you. The region's offended`),
  fx:{morale:4, rage:4, fuel:-4},
  res:L(`К вечеру ямы засыпаны. Экскаваторщик просит оформить это как один заказ, а не два.`, `До вечора ями засипано. Екскаваторник просить оформити це як одне замовлення, а не два.`, `By evening the trenches are filled. The operator asks you to bill it as one job, not two.`)},
 {id:'s_ct_lipetsk_nlmk', need:'any', at:'lipetsk', w:2,
  t:L(`Попросить броню на комбинате`, `Попросити броню на комбінаті`, `Ask the steel plant for plating`),
  d:L(`листы стали без накладных`, `листи сталі без накладних`, `steel plates, no paperwork`),
  h:L(`Получится, бойцы спокойнее. Нет, сдадут начальству`, `Вийде, бійці спокійніші. Ні, здадуть начальству`, `Works: calmer crews. Doesn't: they report you`),
  chance:{base:0.35, stat:'love'},
  ok:{fx:{morale:8, fighters:50}, res:L(`Сварщики приходят сами и с листами. Половина смены остаётся с колонной.`, `Зварники приходять самі й з листами. Половина зміни лишається з колоною.`, `Welders show up with the plates. Half the shift stays with the column.`)},
  fail:{fx:{rage:6}, res:L(`Охрана комбината закрывает ворота и звонит в Москву. Москва впервые за день берёт трубку.`, `Охорона комбінату зачиняє ворота й дзвонить у Москву. Москва вперше за день бере слухавку.`, `Plant security shuts the gates and calls Moscow. Moscow picks up for the first time all day.`)}},
 // Yelets
 {id:'s_ct_elets_rail', need:'any', at:'elets', w:2, pic:'prig@map',
  t:L(`Встать на железнодорожном узле`, `Стати на залізничному вузлі`, `Take the rail junction`),
  d:L(`на путях цистерны`, `на коліях цистерни`, `tank cars on the tracks`),
  h:L(`Повезёт, топливо. Нет, железнодорожники сообщат куда надо`, `Пощастить, пальне. Ні, залізничники повідомлять куди треба`, `Lucky: fuel. Unlucky: the railwaymen call it in`),
  chance:{base:0.45, stat:'morale'},
  ok:{fx:{fuel:22, rage:5}, res:L(`В цистернах дизель. Документы на него, как обычно, в Москве.`, `У цистернах дизель. Документи на нього, як завжди, в Москві.`, `Diesel in the tanks. The paperwork, as usual, is in Moscow.`)},
  fail:{fx:{rage:6, morale:-3}, res:L(`В цистернах мазут. Колонна теряет час и настроение.`, `У цистернах мазут. Колона втрачає годину й настрій.`, `Heavy fuel oil. The column loses an hour and its mood.`)}},
 {id:'s_ct_elets_moleben', need:'any', at:'elets', w:2,
  t:L(`Заказать молебен в соборе`, `Замовити молебень у соборі`, `Request a prayer service at the cathedral`),
  d:L(`собор большой, город маленький`, `собор великий, місто маленьке`, `big cathedral, small town`),
  h:L(`Бойцам спокойнее, городу приятно. Патриарх уже за мистера П`, `Бійцям спокійніше, місту приємно. Патріарх уже за містера П`, `Calmer men, happy town. The Patriarch's already backing Mr. P`),
  fx:{morale:6, love:4, rage:3},
  res:L(`Священник молится «о мире и о властях». Каких именно, оставляет на усмотрение Господа.`, `Священник молиться «за мир і за владу». Яку саме, лишає на розсуд Господа. Обережність у них від Бога.`, `The priest prays "for peace and for the authorities". Which authorities, he leaves up to God.`)},
 // Tula
 {id:'s_ct_tula_vdv', need:'any', at:'tula', w:2, pic:'prig@phone',
  t:L(`Отправить парламентёров к десантникам`, `Відправити парламентерів до десантників`, `Send envoys to the paratroopers`),
  d:L(`дивизия стоит в городе`, `дивізія стоїть у місті`, `the airborne division is based here`),
  h:L(`Договоримся, небо и тыл спокойнее. Нет: Кремль узнает о попытке`, `Домовимося, небо й тил спокійніші. Ні: Кремль дізнається про спробу`, `If it works: calmer rear. If not: the Kremlin hears about it`),
  chance:{base:0.3, stat:'luka'},
  ok:{fx:{rage:-10, morale:5}, res:L(`Десантники обещают «действовать по уставу». В уставе ничего нет про мятеж в субботу.`, `Десантники обіцяють «діяти за статутом». У статуті нічого немає про заколот у суботу.`, `The paratroopers promise to "follow regulations". Regulations say nothing about a Saturday mutiny.`)},
  fail:{fx:{rage:7}, res:L(`Парламентёров вежливо поят чаем и так же вежливо выставляют. Через час об этом знает Генштаб.`, `Парламентерів чемно частують чаєм і так само чемно виставляють. За годину про це знає Генштаб.`, `The envoys get tea and an equally polite exit. An hour later the General Staff knows.`)}},
 {id:'s_ct_tula_kbp', need:'any', at:'tula', w:2, pic:'heli',
  t:L(`Взять ракеты в КБП`, `Взяти ракети в КБП`, `Get missiles from KBP`),
  d:L(`здесь делают «Панцири»`, `тут роблять «Панцирі»`, `this is where Pantsirs are made`),
  h:L(`Получится: ПВО колонны сильнее. Нет, завод поднимет тревогу`, `Вийде: ППО колони сильніша. Ні, завод здійме тривогу`, `Works: stronger air defence. Doesn't: the plant raises the alarm`),
  chance:{base:0.35, stat:'hype'},
  ok:{fx:{aa:2, rage:6}, res:L(`Кладовщик выдаёт ракеты по накладной на «войсковую часть». Номер части вы придумали на ходу.`, `Комірник видає ракети за накладною на «військову частину». Номер частини ви вигадали на ходу.`, `The storekeeper signs out missiles to "a military unit". You made up the unit number on the spot.`)},
  fail:{fx:{rage:8, morale:-3}, res:L(`Проходную закрывают перед носом. Охрана завода оказалась единственной, кто сегодня работает по инструкции.`, `Прохідну зачиняють перед носом. Охорона заводу виявилася єдиною, хто сьогодні працює за інструкцією.`, `The gate slams in your face. Plant security: the only people following procedure today.`)}},
 // 200 km
 {id:'s_ct_km200_posts', need:'any', at:'km200', w:2, rear:1,
  t:L(`Выставить посты на развилке`, `Виставити пости на розвилці`, `Post guards at the fork`),
  d:L(`одна дорога на Москву, другая назад`, `одна дорога на Москву, інша назад`, `one road to Moscow, one road back`),
  h:L(`Обе дороги под контролем. Двести пятьдесят бойцов останутся`, `Обидві дороги під контролем. Двісті п'ятдесят бійців лишаться`, `Both roads covered. Two hundred fifty men stay behind`),
  fx:{fighters:-250, morale:2},
  res:L(`Посты встают на развилке. Каждый думает, что охраняет свою сторону.`, `Пости стають на розвилці. Кожен думає, що охороняє свій бік.`, `The guards take the fork. Each one thinks he's guarding the important direction.`)},
 {id:'s_ct_km200_oka', need:'any', at:'km200', w:2, intel:1, pic:'prig@map',
  t:L(`Разведка к Оке`, `Розвідка до Оки`, `Scout ahead to the Oka`),
  d:L(`мосты через реку, последний рубеж`, `мости через річку, останній рубіж`, `the river bridges are the last line`),
  h:L(`Узнаем, что на мостах. Сжечь немного топлива`, `Дізнаємося, що на мостах. Спалимо трохи пального`, `See what's on the bridges. Burns some fuel`),
  fx:{fuel:-4},
  res:L(`Разведка возвращается: на мостах через Оку грузовики с песком и люди, которые не уверены, что им делать.`, `Розвідка повертається: на мостах через Оку вантажівки з піском і люди, які не впевнені, що їм робити.`, `Recon's back: sand trucks on the Oka bridges, and men who aren't sure what they're supposed to do.`)},
 // Moscow
 {id:'s_ct_moscow_kashirka', need:'any', at:'moscow', w:2,
  t:L(`Перекрыть Каширское шоссе`, `Перекрити Каширське шосе`, `Block the Kashirskoye Highway`),
  d:L(`главный въезд с юга`, `головний в'їзд із півдня`, `the main way in from the south`),
  h:L(`Москва увидит, что вы всерьёз. Кремль тоже`, `Москва побачить, що ви всерйоз. Кремль теж`, `Moscow sees you're serious. So does the Kremlin`),
  fx:{hype:8, morale:3, rage:10},
  res:L(`Шоссе пустеет. Навигаторы в Москве перестраивают маршруты в сторону дач.`, `Шосе порожніє. Навігатори в Москві перебудовують маршрути в бік дач.`, `The highway empties. Every navigation app in Moscow reroutes toward the dachas.`)},
 {id:'s_ct_moscow_carshare', need:'any', at:'moscow', w:2, pic:'prig@road',
  t:L(`Разведка на каршеринге`, `Розвідка на каршерингу`, `Recon by car-share`),
  d:L(`машины стоят прямо у МКАД`, `машини стоять просто біля МКАДу`, `rental cars parked right by the ring road`),
  h:L(`Увидим, что внутри кольца. Повезёт, без шума`, `Побачимо, що всередині кільця. Пощастить, без шуму`, `See what's inside the ring. Quietly, if lucky`),
  chance:{base:0.5, stat:'morale'},
  ok:{fx:{morale:5, hype:3}, res:L(`Разведчики объезжают Садовое. Пусто, как в августе. Штраф за парковку приходит через десять минут.`, `Розвідники об'їжджають Садове. Порожньо, як у серпні. Штраф за паркування приходить за десять хвилин. Хоч щось у Москві працює.`, `The scouts loop the Garden Ring. Empty, like August. The parking ticket arrives ten minutes later.`)},
  fail:{fx:{rage:5, fighters:-20}, res:L(`Каршеринг блокирует машину по геолокации. Разведчики идут обратно пешком.`, `Каршеринг блокує машину за геолокацією. Розвідники йдуть назад пішки.`, `The app remote-locks the car. The scouts walk back.`)}},
];
if(typeof STOPS !== 'undefined') STOPS.push(...CT_STOPS);

// ===================== ENGINE WRAPS =====================
// One guaranteed city beat per visit (plus any chain payoff that is due), on top of the random picks.
const isCt = id => typeof id === 'string' && id.startsWith('ct_');
const ok = e => isCt(e.id) && !S.fired[e.id] && !S.queue.includes(e.id) && (!e.cond || (()=>{ try{ return e.cond(S); }catch(_){ return false; } })());
function ctPickW(pool){ let r = RNG()*pool.reduce((a,e)=>a+(e.w||1),0); return pool.find(e=>(r-=(e.w||1))<0) || pool[0]; }
function ctInject(front){
  if(!S || S.end || S.ch2) return;
  const add = id => front ? S.queue.splice(front === 'beforeLast' ? Math.max(0, S.queue.length-1) : 0, 0, id) : S.queue.push(id);
  const pay = CT.filter(e=>e.pay && ok(e));
  if(pay.length) add(pay[0].id);
  const key = 'ctSeen' + S.pos + (S.dir < 0 ? 'b' : '');
  if(S.flags[key] || S.queue.length >= 5) return;
  const pool = CT.filter(e=>e.w && ok(e));
  if(!pool.length) return;
  S.flags[key] = 1; add(ctPickW(pool).id);
}
if(typeof queueEvents === 'function'){
  const _qe = queueEvents;
  queueEvents = function(){ const r = _qe.apply(this, arguments); try{ ctInject(false); }catch(e){} return r; };
}
// Moscow: march() replaces the queue with x_mkad without calling queueEvents; put the approach beats before it.
if(typeof march === 'function'){
  const _m = march;
  march = function(){ const p0 = S && S.pos; const r = _m.apply(this, arguments);
    try{ if(S && !S.end && S.pos !== p0 && S.pos === iM && S.dir > 0){
      const k = S.queue.indexOf('x_mkad'), at = k < 0 ? S.queue.length : k;
      const picks = [], pay = CT.filter(e=>e.pay && ok(e)), pool = CT.filter(e=>e.w && ok(e));
      pay.slice(0,1).forEach(e=>picks.push(e.id));
      if(!S.flags['ctSeen'+iM] && pool.length){ S.flags['ctSeen'+iM] = 1; picks.push(ctPickW(pool).id); }
      S.queue.splice(at, 0, ...picks); } }catch(e){}
    return r; };
}
// Stops may carry ctFlag: set it when the option is actually taken.
if(typeof doOpt === 'function'){
  const _d = doOpt;
  doOpt = function(o){ let take = false;
    try{ if(o && o.ctFlag){ ensureStop(); take = !((!o.free && S.stop.left < 1) || S.stop.used.includes(o.id)); } }catch(e){}
    const r = _d.apply(this, arguments);
    if(take && S && S.stop && S.stop.used.includes(o.id)) S.flags[o.ctFlag] = 1;
    return r; };
}
})();
