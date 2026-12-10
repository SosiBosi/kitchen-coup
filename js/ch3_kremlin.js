// ===================== CHAPTER 3 (Kremlin branch): «После Кремля» / «Після Кремля» / "After the Kremlin" =====================
// After the Moscow chapter (msk_junta, msk_pyrrhic, msk_buffet, msk_caught, msk_abdic, msk_minsk): seven days of running the country.
// Own state S.k3, own scene table K3S, own stats (Order / Legitimacy / Treasury / Fear / People).
// Hooks wrapped: finish (adds the button), nextEvent + render (show the current scene), fillWhy (numbers + FATES block).
// Load after ch_moscow.js and ch3_after.js. Edits no other JS file.
(function(){
if(typeof ENDINGS==='undefined' || typeof present!=='function' || typeof finish!=='function' || typeof tx!=='function') return;

const FROM = ['msk_junta','msk_pyrrhic','msk_buffet','msk_caught','msk_abdic','msk_minsk'];
FROM.forEach(id => { if(ENDINGS[id]) ENDINGS[id].ch3 = false; });      // ch3_after must not offer its own button here

Object.assign(UI, {
  k3Btn: tx(`Что дальше →`, `Що далі →`, `What's next →`),
  k3BtnH:tx(`Глава 3: после Кремля`, `Розділ 3: після Кремля`, `Chapter 3: After the Kremlin`),
  k3Tag: tx(`ГЛАВА 3`, `РОЗДІЛ 3`, `CHAPTER 3`),
  k3Day: tx(`ДЕНЬ`, `ДЕНЬ`, `DAY`),
  k3Log: tx(`Глава 3`, `Розділ 3`, `Chapter 3`),
  k3Fates:tx(`Судьбы`, `Долі`, `Fates`),
});

// ---- stats ----
const ST = {
  or:{n:tx(`Порядок`,`Порядок`,`Order`), up:tx(`порядок`,`порядок`,`order up`), dn:tx(`порядок шатается`,`порядок хитається`,`order slips`)},
  lg:{n:tx(`Легитимность`,`Легітимність`,`Legitimacy`), up:tx(`легитимность`,`легітимність`,`legitimacy up`), dn:tx(`легитимность падает`,`легітимність падає`,`legitimacy drops`)},
  tr:{n:tx(`Казна`,`Казна`,`Treasury`), up:tx(`казна`,`казна`,`treasury up`), dn:tx(`казна худеет`,`казна худне`,`treasury drains`)},
  fe:{n:tx(`Страх`,`Страх`,`Fear`), up:tx(`страх растёт`,`страх росте`,`fear grows`), dn:tx(`страх тает`,`страх тане`,`fear fades`)},
  pp:{n:tx(`Народ`,`Народ`,`People`), up:tx(`народ за нас`,`народ за нас`,`people approve`), dn:tx(`народ остывает`,`народ холоне`,`people cool off`)},
};
const KEYS = ['or','lg','tr','fe','pp'];
const cl = v => Math.max(0, Math.min(100, Math.round(v)));
const fxOf = (c, K) => typeof c.fx==='function' ? c.fx(K) : c.fx;
function k3Apply(fx){ const K = S.k3; if(!fx || !K) return; for(const k of KEYS) if(fx[k]) K[k] = cl(K[k] + fx[k]); }
function k3Fx(fx){ if(!fx) return '';
  return KEYS.filter(k=>fx[k]).map(k=>{ const v = fx[k]; return `<b class="${(k==='fe' ? v<0 : v>0)?'up':'dn'}">${Math.abs(v)>=15 ? T(BIGW) : ''}${T(v>0?ST[k].up:ST[k].dn)}</b>`; }).join(' · '); }
function k3Stats(){ const K = S.k3; return KEYS.map(k=>T(ST[k].n)+' '+K[k]).join(' · '); }

// ---- who is Mr. P now ----
const PUTIN = {msk_caught:'arrest', msk_abdic:'abdic', msk_minsk:'minsk'};
const INTRO = {
  msk_junta:   tx(`Комитет заседает второй день, и выясняется, что страной надо управлять, а не только брать её.`,
                  `Комітет засідає другий день, і з'ясовується, що країною треба керувати, а не тільки брати її.`,
                  `The Committee is in its second day of sitting, and it turns out a country has to be run, not just taken.`),
  msk_pyrrhic: tx(`Дым над Москвой ещё не рассеялся, а в приёмной уже сидят люди с папками.`,
                  `Дим над Москвою ще не розвіявся, а в приймальні вже сидять люди з теками. Папки в росіян переживуть що завгодно.`,
                  `The smoke over Moscow hasn't cleared, and the waiting room is already full of people holding folders.`),
  msk_buffet:  tx(`Задержание у буфета длилось до обеда: охрана не нашла, кто ей приказал, и вернула вам пропуск вместе с пирожком.`,
                  `Затримання біля буфету тривало до обіду: охорона не знайшла, хто їй наказав, і повернула вам перепустку разом із пиріжком.`,
                  `The arrest at the buffet lasted till lunch: the guards couldn't find who had ordered it and handed back your badge, plus the pastry.`),
  msk_caught:  tx(`Мистер П в подвале, балет на всех каналах, и в Кремле впервые никто не знает, кому звонить.`,
                  `Містер П у підвалі, балет на всіх каналах, і в Кремлі вперше ніхто не знає, кому дзвонити.`,
                  `Mr. P is in the basement, ballet is on every channel, and for once nobody in the Kremlin knows who to call.`),
  msk_abdic:   tx(`Отречение вышло в эфир, дикторша прочитала его без запинки: репетировали, видимо, давно.`,
                  `Зречення вийшло в ефір, дикторка прочитала його без запинки: репетирували, мабуть, давно.`,
                  `The abdication aired and the anchor read it without a stumble. They must have rehearsed it for years.`),
  msk_minsk:   tx(`Посылка ушла в Минск, Лукашенко расписался в получении и уже звонит уточнить адрес возврата.`,
                  `Посилка пішла до Мінська, Лукашенко розписався в отриманні й уже дзвонить уточнити адресу повернення.`,
                  `The parcel has gone to Minsk, Lukashenko signed for it and is already calling to ask about the return address.`),
};
const BASE = { // [or, lg, tr, fe, pp]
  msk_junta:[45,45,40,15,50], msk_pyrrhic:[30,30,35,15,35], msk_buffet:[35,30,40,10,50],
  msk_caught:[40,45,40,15,55], msk_abdic:[40,50,40,10,55], msk_minsk:[40,40,40,15,50] };
const flag = (K, k, v) => K.f[k] === v;
// Lukashenko meddles in the vote when Mr. P sits in Minsk
const lukaFx = (K, fx) => { if(K.putin!=='minsk') return fx; const o = Object.assign({}, fx);
  if(K.f.luka==='mad') o.pp = (o.pp||0) - 5; else if(K.f.luka==='happy') o.lg = (o.lg||0) + 5; return o; };
const mrpOk = K => ['chair','intern','retire'].includes(K.f.mrp) || (K.f.mrp==='minsk' && K.f.luka==='happy');

// ===================== SCENES =====================
// {d, pic, scene, title, text (tx or K=>tx), ch:[{t, h, fx|fx(K), set:{flag:value}, go|go(K), end|end(K), need(K)}]}
const K3S = {
// ---------------- DAY 1 ----------------
k_1:{d:1, pic:'prig@map', scene:'hq', title:tx(`ПЕРВАЯ ПЛАНЁРКА`,`ПЕРША ПЛАНЬОРКА`,`FIRST STANDUP`),
  text:tx(`В Кремле всё ещё висят чужие таблички. Дума в полном составе ждёт в зале, у каждого папка и просьба выступить. Губа: «Мне нужен список задач, а не четыреста пятьдесят человек, бля».`,
          `У Кремлі досі висять чужі таблички. Дума в повному складі чекає в залі, у кожного тека й прохання виступити. Губа: «Мені потрібен список завдань, а не чотириста п'ятдесят людей, бляха». Дума, до речі, вважає, що це вона вас запросила.`,
          `The Kremlin still has someone else's nameplates on the doors. The entire Duma is waiting in the hall, each with a folder and a request to speak. Guba: "I need a task list, not four hundred and fifty guys, fuck."`),
  ch:[{t:tx(`Распустить Думу указом`,`Розпустити Думу указом`,`Dissolve the Duma by decree`),
       h:tx(`Порядок крепче, законность хуже`,`Порядок міцніший, законність гірша`,`More order, less legal cover`), fx:{or:10, lg:-15, fe:5}, set:{duma:'dissolved'}, go:'k_2'},
      {t:tx(`Заменить Думу доской задач`,`Замінити Думу дошкою завдань`,`Replace the Duma with a task board`),
       h:tx(`Колонки «в работе» и «сделано». Народу нравится`,`Колонки «в роботі» й «зроблено». Народу подобається`,`Columns: "in progress", "done". People like it`), fx:{or:5, pp:10, lg:-5}, set:{duma:'board'}, go:'k_2'},
      {t:tx(`Пусть сама проголосует за роспуск`,`Хай сама проголосує за розпуск`,`Let it vote itself out`),
       h:tx(`Тихо и почти законно. Долго и дорого`,`Тихо й майже законно. Довго й дорого`,`Quiet and nearly legal. Slow and costly`), fx:{lg:5, or:-5, tr:-5}, set:{duma:'voted'}, go:'k_2'}]},

// ---------------- DAY 2 ----------------
k_2:{d:2, pic:'prig@think', scene:'police', title:tx(`ВРАГИ`,`ВОРОГИ`,`THE ENEMIES`),
  text:tx(`Шойгу и Герасимова с субботы никто не видел. Кадыров «в пути» уже третьи сутки. Список врагов у Губы на одном листе, список друзей на половине листа.`,
          `Шойгу й Герасимова з суботи ніхто не бачив. Кадиров «в дорозі» вже третю добу. Список ворогів у Губи на одному аркуші, список друзів на половині аркуша.`,
          `Nobody has seen Shoigu or Gerasimov since Saturday. Kadyrov has been "on his way" for three days. Guba's enemies list fits on one page, the friends list on half of one.`),
  ch:[{t:tx(`Тур извинений: найти под картой и в эфир`,`Тур вибачень: знайти під картою й в ефір`,`Apology tour: find them under the map and put them on air`),
       h:tx(`Народ смотрит, регионы нервничают`,`Народ дивиться, регіони нервують`,`People watch, the regions get nervous`), fx:{pp:10, lg:5, or:-5, fe:5}, set:{enemies:'tour'}, go:'k_2b'},
      {t:tx(`Инвентаризация: пусть считают снаряды на складе`,`Інвентаризація: хай рахують снаряди на складі`,`Inventory duty: let them count shells at a depot`),
       h:tx(`Польза государству, шума меньше`,`Користь державі, галасу менше`,`Useful to the state, less noise`), fx:{or:10, tr:10, pp:5}, set:{enemies:'depot'}, go:'k_2b'},
      {t:tx(`Всероссийский розыск «Где Сергей?»`,`Всеросійський розшук «Де Сергій?»`,`National manhunt "Where is Sergey?"`),
       h:tx(`Народ в восторге, казна платит за наклейки`,`Народ у захваті, казна платить за наклейки`,`People love it, the treasury pays for the stickers`), fx:{pp:15, tr:-10, or:-5}, set:{enemies:'hunt'}, go:'k_2b'},
      {t:tx(`Чтобы больше не мешали`,`Щоб більше не заважали`,`So they stop getting in the way`),
       h:tx(`Тихо. Порядок и страх растут, народ замечает`,`Тихо. Порядок і страх ростуть, народ помічає`,`Quiet. Order and fear rise, people notice`), fx:{or:15, fe:30, pp:-15, lg:-20}, set:{enemies:'gone', bloody:true}, go:'k_2g'}]},

k_2b:{d:2, pic:'kadyrov', scene:'avenue2', title:tx(`ПИСЬМА С МЕСТ`,`ЛИСТИ З МІСЦЬ`,`LETTERS FROM THE REGIONS`),
  text:K=>({
    ru:`Кадыров прислал видеоизвинение на сорок минут, на тридцать восьмой минуте уже непонятно, кто перед кем извиняется. Губернаторы шлют письма о лояльности пачками, ${K.f.enemies==='tour'?'на эфире с покаянием они пишут особенно старательно':'почерк у всех одинаковый'}.`,
    uk:`Кадиров надіслав відеовибачення на сорок хвилин, на тридцять восьмій уже незрозуміло, хто перед ким вибачається. Губернатори шлють листи про лояльність пачками, ${K.f.enemies==='tour'?'після ефіру з покаянням пишуть особливо старанно':'почерк у всіх однаковий'}. Найщирішого пишуть найдовше.`,
    en:`Kadyrov has sent a forty-minute apology video; by minute thirty-eight it's unclear who is apologising to whom. Governors send loyalty letters in bundles, ${K.f.enemies==='tour'?'and after the on-air repentance they write extra carefully':'all in the same handwriting'}.`}),
  ch:[{t:tx(`Зачитать худшие письма в эфире`,`Зачитати найгірші листи в ефірі`,`Read the worst letters on air`),
       h:tx(`Народ хохочет, губернаторы запомнят`,`Народ реготає, губернатори запам'ятають`,`People howl, governors remember`), fx:{pp:10, lg:-5, fe:5}, set:{letters:'tv'}, go:'k_3'},
      {t:tx(`Подшить в папку «потом»`,`Підшити в теку «потім»`,`File them under "later"`),
       h:tx(`Порядок, никаких сюрпризов`,`Порядок, жодних сюрпризів`,`Order, no surprises`), fx:{or:5, tr:5}, set:{letters:'file'}, go:'k_3'},
      {t:tx(`Ответить каждому: «принято к сведению»`,`Відповісти кожному: «прийнято до відома»`,`Answer each with "noted"`),
       h:tx(`Рутина, зато работает`,`Рутина, зате працює`,`Routine, but it works`), fx:{or:10, pp:-5}, set:{letters:'ack'}, go:'k_3'}]},

k_2g:{d:2, pic:'prig', scene:'police', title:tx(`КАБИНЕТЫ`,`КАБІНЕТИ`,`THE OFFICES`),
  text:tx(`В кабинетах Шойгу и Герасимова пусто. В одном остался остывший чай, телефон Кадырова выключен. По телевизору сказали: «в отпуске». Губа вопросов не задаёт, и это тяжелее всего.`,
          `У кабінетах Шойгу й Герасимова порожньо. В одному лишився холодний чай, телефон Кадирова вимкнено. По телевізору сказали: «у відпустці». Губа питань не ставить, і це найважче. Губернатори листів не шлють: можливо, адреси не ті.`,
          `Shoigu's and Gerasimov's offices are empty. One has a cup of cold tea in it; Kadyrov's phone is off. TV says "on vacation". Guba asks no questions, and that is the heaviest part. No letters from governors either.`),
  ch:[{t:tx(`Поставить исполняющих обязанности из своих`,`Поставити виконувачів обов'язків зі своїх`,`Appoint acting chiefs from your own people`),
       h:tx(`Порядок держится, страх тоже`,`Порядок тримається, страх теж`,`Order holds, and so does fear`), fx:{or:10, fe:10, lg:-5}, go:'k_3'},
      {t:tx(`Ничего не объяснять`,`Нічого не пояснювати`,`Explain nothing`),
       h:tx(`Тишина работает. Народ шепчется`,`Тиша працює. Народ шепоче`,`Silence works. People whisper`), fx:{fe:10, pp:-5, lg:-5}, go:'k_3'},
      {t:tx(`Сказать в эфире: «всё идёт по плану»`,`Сказати в ефірі: «усе йде за планом»`,`Say on air: "all according to plan"`),
       h:tx(`Привычная фраза. Верят не все`,`Звична фраза. Вірять не всі`,`A familiar phrase. Not everyone buys it`), fx:{or:5, lg:-10, pp:-5}, go:'k_3'}]},

// ---------------- DAY 3 ----------------
k_3:{d:3, pic:'prig', scene:'hq', title:tx(`МИСТЕР П`,`МІСТЕР П`,`MR. P`), text:tx(`Третий день. Дела идут, но в коридорах всё равно спрашивают про мистера П.`,`Третій день. Справи йдуть, але в коридорах усе одно питають про містера П. Без царя росіяни почуваються як без вай-фаю.`,`Day three. Things are moving, but the corridors still ask about Mr. P.`), ch:[{t:tx(`Далее`,`Далі`,`Next`), go:K=>({arrest:'k_3a', abdic:'k_3b', minsk:'k_3m', loose:'k_3l'}[K.putin])}], auto:true},

k_3a:{d:3, pic:'vvp', scene:'police', title:tx(`МИСТЕР П В ПОДВАЛЕ`,`МІСТЕР П У ПІДВАЛІ`,`MR. P IN THE BASEMENT`),
  text:tx(`Мистер П сидит в комнате без окон, просит кофе без сахара и интересуется, не опаздывает ли он куда-то. Губа: «Что с ним делать, нам никто инструкции не писал, бля».`,
          `Містер П сидить у кімнаті без вікон, просить каву без цукру й цікавиться, чи він кудись не спізнюється. Губа: «Що з ним робити, нам ніхто інструкції не писав, бляха». У Кремлі інструкцій не бувало навіть для себе.`,
          `Mr. P sits in a windowless room, asks for coffee without sugar and wonders if he's late for something. Guba: "What do we do with him, nobody wrote us a manual, fuck."`),
  ch:[{t:tx(`Показательный суд в прямом эфире`,`Показовий суд у прямому ефірі`,`A televised show trial`),
       h:tx(`Народ и легитимность растут, казна платит за декорации`,`Народ і легітимність ростуть, казна платить за декорації`,`People and legitimacy rise, sets cost money`), fx:{pp:10, lg:10, tr:-10, or:-5}, set:{mrp:'trial'}, go:'k_4'},
      {t:tx(`Тихая дача под охраной`,`Тиха дача під охороною`,`A quiet dacha under guard`),
       h:tx(`Порядок крепче, вопросов больше`,`Порядок міцніший, питань більше`,`More order, more questions`), fx:{or:10, lg:-10, fe:5}, set:{mrp:'dacha'}, go:'k_4'},
      {t:tx(`Неоплачиваемый стажёр в вашем штабе`,`Неоплачуваний стажер у вашому штабі`,`Unpaid intern in your HQ`),
       h:tx(`Смешно, пока он подписывает`,`Смішно, поки він підписує`,`Funny, as long as he signs`), fx:{pp:5, lg:5, or:-5}, set:{mrp:'intern'}, go:'k_4'}]},

k_3b:{d:3, pic:'vvp', scene:'hq', title:tx(`ПОСЛЕ ОТРЕЧЕНИЯ`,`ПІСЛЯ ЗРЕЧЕННЯ`,`AFTER THE ABDICATION`),
  text:tx(`Мистер П отрёкся по тексту, без бумажки. Теперь он сидит в студии и спрашивает, что дальше. Губа: «Ему нужна должность, иначе он будет звонить каждые десять минут».`,
          `Містер П зрікся за текстом, без папірця. Тепер він сидить у студії й питає, що далі. Губа: «Йому потрібна посада, інакше він дзвонитиме кожні десять хвилин». Звичка вказувати, що робити, залишається довше за владу.`,
          `Mr. P abdicated from the script, no notes. Now he sits in the studio asking what comes next. Guba: "He needs a job title, or he'll call every ten minutes."`),
  ch:[{t:tx(`Почётный председатель`,`Почесний голова`,`Honorary chairman`),
       h:tx(`Режет ленточки, подписывает что дают`,`Перерізає стрічки, підписує що дають`,`Cuts ribbons, signs whatever he's given`), fx:{lg:10, or:-5}, set:{mrp:'chair'}, go:'k_4'},
      {t:tx(`Пенсия и охрана в Ново-Огарёво`,`Пенсія й охорона в Ново-Огарьові`,`Pension and guards at Novo-Ogaryovo`),
       h:tx(`Спокойно, дороговато`,`Спокійно, дорогувато`,`Calm, a bit pricey`), fx:{or:5, tr:-5, lg:5}, set:{mrp:'retire'}, go:'k_4'},
      {t:tx(`Отправить на Валдай рыбачить`,`Відправити на Валдай рибалити`,`Send him fishing at Valdai`),
       h:tx(`Меньше вопросов, меньше легитимности`,`Менше питань, менше легітимності`,`Fewer questions, less legitimacy`), fx:{or:5, lg:-5, pp:5}, set:{mrp:'fish'}, go:'k_4'}]},

k_3m:{d:3, pic:'luka', scene:'hq', title:tx(`ЗВОНОК ИЗ МИНСКА`,`ДЗВІНОК ІЗ МІНСЬКА`,`A CALL FROM MINSK`),
  text:tx(`Лукашенко звонит в семь утра: «Он у меня, сидит на веранде, чай пьёт». Условия: картошка без пошлин, хутор под Осиповичами и скидка на газ. «Я не прошу. Я напоминаю».`,
          `Лукашенко дзвонить о сьомій ранку: «Він у мене, сидить на веранді, чай п'є». Умови: бульба без мита, хутір під Осиповичами і знижка на газ. «Я не прошу. Я нагадую». Єдиний сусід, який нагадує так, ніби це росія винна.`,
          `Lukashenko calls at seven a.m.: "He's with me, on the veranda, having tea." Terms: duty-free potatoes, a farmstead near Asipovichy and a gas discount. "I'm not asking. I'm reminding you."`),
  ch:[{t:tx(`Дать всё: картошку, хутор и газ`,`Дати все: бульбу, хутір і газ`,`Give everything: potatoes, farmstead, gas`),
       h:tx(`Батька доволен, казна нет`,`Батька задоволений, казна ні`,`Lukashenko is happy, the treasury isn't`), fx:{tr:-15, lg:5}, set:{mrp:'minsk', luka:'happy'}, go:'k_4'},
      {t:tx(`Отказать: «сами разберёмся»`,`Відмовити: «самі розберемось»`,`Refuse: "we'll manage ourselves"`),
       h:tx(`Казна цела, Батька обиделся`,`Казна ціла, Батька образився`,`Treasury intact, Lukashenko offended`), fx:{or:-5, fe:5, tr:5}, set:{mrp:'minsk', luka:'mad'}, go:'k_4'},
      {t:tx(`Торговаться: только газ, картошку заберёт сам`,`Торгуватися: лише газ, бульбу забере сам`,`Haggle: gas only, he collects the potatoes himself`),
       h:tx(`Середина: никто не рад, все довольны`,`Середина: ніхто не радий, усі задоволені`,`The middle: nobody's happy, everyone's satisfied`), fx:{tr:-5, lg:5, or:5}, set:{mrp:'minsk', luka:'deal'}, go:'k_4'}]},

k_3l:{d:3, pic:'mrp', scene:'road', title:tx(`ГДЕ МИСТЕР П?`,`ДЕ МІСТЕР П?`,`WHERE IS MR. P?`),
  text:tx(`Мистера П никто не нашёл. В Telegram три версии: бункер на Урале, двойник в Сочи, самолёт под парами во Внуково. Губа: «Пал Лаич нам уже по ночам снится».`,
          `Містера П ніхто не знайшов. У Telegram три версії: бункер на Уралі, двійник у Сочі, літак під парами у Внуково. Губа: «Пал Лаіч нам уже вночі сниться». Країна, де п'ять версій на одну відсутню людину, звична до таких загадок.`,
          `Nobody has found Mr. P. Telegram has three theories: a bunker in the Urals, a body double in Sochi, a plane warming up at Vnukovo. Guba: "Pal Laich is showing up in our dreams now."`),
  ch:[{t:tx(`Объявить всероссийский розыск`,`Оголосити всеросійський розшук`,`Declare a nationwide search`),
       h:tx(`Порядок и страх растут, казна платит`,`Порядок і страх ростуть, казна платить`,`Order and fear rise, treasury pays`), fx:{or:5, fe:10, tr:-5}, set:{mrp:'hunt'}, go:'k_4'},
      {t:tx(`Показать двойника в эфире`,`Показати двійника в ефірі`,`Show the double on air`),
       h:tx(`Смешно, но легитимность тает`,`Смішно, але легітимність тане`,`Funny, but legitimacy melts`), fx:{pp:5, lg:-10}, set:{mrp:'double'}, go:'k_4'},
      {t:tx(`Закрыть аэродромы`,`Закрити аеродроми`,`Close the airfields`),
       h:tx(`Порядок крепче, бизнес ругается`,`Порядок міцніший, бізнес лається`,`More order, business grumbles`), fx:{or:10, tr:-5, pp:-5}, set:{mrp:'plane'}, go:'k_4'}]},

// ---------------- DAY 4 ----------------
k_4:{d:4, pic:'prig@tv', scene:'avenue', title:tx(`ВЫБОРЫ`,`ВИБОРИ`,`ELECTIONS`),
  text:K=>{ const dd = K.f.duma==='dissolved', lm = K.putin==='minsk';
    return { ru:`Выборы назначены на воскресенье. Зарегистрировались сорок кандидатов, эфирного времени хватит на пять. ${dd?'Дума распущена, поэтому бюллетени печатает ЦИК, которого тоже нет. ':''}${lm?(K.f.luka==='mad'?'Лукашенко прислал наблюдателей и свой список кандидатов. ':'Лукашенко прислал наблюдателей: двенадцать человек и бочку капусты. '):''}`.trim(),
             uk:`Вибори призначено на неділю. Зареєструвалися сорок кандидатів, ефірного часу вистачить на п'ятьох. ${dd?'Думу розпущено, тому бюлетені друкує ЦВК, якого теж нема. ':''}${lm?(K.f.luka==='mad'?'Лукашенко прислав спостерігачів і власний список кандидатів. ':'Лукашенко прислав спостерігачів: дванадцять людей і діжку капусти. '):''}Для росії це навіть конкурентно.`.trim(),
             en:`Elections are set for Sunday. Forty candidates have registered; airtime covers five. ${dd?'The Duma is dissolved, so the ballots are printed by the Election Commission, which also does not exist. ':''}${lm?(K.f.luka==='mad'?'Lukashenko sent observers and his own list of candidates. ':'Lukashenko sent observers: twelve men and a barrel of sauerkraut. '):''}`.trim()}; },
  ch:[{t:tx(`Баллотироваться самому`,`Балотуватися самому`,`Run yourself`),
       h:tx(`Честный риск. Победа, ваша`,`Чесний ризик. Перемога, ваша`,`An honest risk. The win would be yours`), fx:K=>lukaFx(K, {pp:5, lg:K.f.duma==='dissolved'?-5:0}), set:{run:'self'}, go:'k_5a'},
      {t:tx(`Выдвинуть Мишустина: его никто не заметит`,`Висунути Мішустіна: його ніхто не помітить`,`Field Mishustin: nobody will notice`),
       h:tx(`Технократ. Никто не против, никто не за`,`Технократ. Ніхто не проти, ніхто не за`,`A technocrat. Nobody against, nobody for`), fx:K=>lukaFx(K, {lg:K.f.duma==='dissolved'?-20:-10, or:5}), set:{run:'puppet'}, go:'k_5a'},
      {t:tx(`Пусть мистер П баллотируется`,`Хай містер П балотується`,`Let Mr. P run`), need:K=>mrpOk(K),
       h:tx(`Легитимность растёт, власть уходит`,`Легітимність росте, влада йде`,`Legitimacy rises, power leaks away`), fx:K=>lukaFx(K, {lg:15, or:-5, pp:-5}), set:{run:'putin'}, go:'k_5a'},
      {t:tx(`Отменить выборы: «всенародное одобрение»`,`Скасувати вибори: «всенародне схвалення»`,`Cancel it: "popular acclamation"`),
       h:tx(`Быстро. Легитимность минус`,`Швидко. Легітимність мінус`,`Fast. Legitimacy takes a hit`), fx:{lg:-20, fe:10, or:10}, set:{run:'cancel'}, go:'k_5c'}]},

k_4b:{d:4, pic:'prig', scene:'avenue2', title:tx(`ВЫБОРЫ БЕЗ КАНДИДАТОВ`,`ВИБОРИ БЕЗ КАНДИДАТІВ`,`ELECTION, NO CANDIDATES`),
  text:tx(`Выборы назначены, но регистрироваться никто не идёт. В окошке ЦИК сидит один человек и смотрит на дверь. Те, кто звонил в субботу, теперь молчат, и в ЦИК это называют «высокой организованностью».`,
          `Вибори призначено, але реєструватися ніхто не йде. У віконці ЦВК сидить одна людина й дивиться на двері. Ті, хто дзвонив у суботу, тепер мовчать, і в ЦВК це називають «високою організованістю».`,
          `Elections are called, but nobody comes to register. One man sits at the Election Commission window staring at the door. People who called on Saturday now stay silent, and the Commission describes this as "a high level of organisation".`),
  ch:[{t:tx(`Баллотироваться без соперников`,`Балотуватися без суперників`,`Run unopposed`), h:tx(`Победа гарантирована. Смотреть на неё тяжело`,`Перемога гарантована. Дивитися на неї важко`,`A guaranteed win. Hard to look at`), fx:{lg:-10, fe:5}, set:{run:'self'}, go:'k_5a'},
      {t:tx(`Выдвинуть Мишустина`,`Висунути Мішустіна`,`Put up Mishustin`), h:tx(`Он согласился слишком быстро`,`Він погодився надто швидко`,`He agreed too quickly`), fx:{lg:-15, or:5}, set:{run:'puppet'}, go:'k_5a'},
      {t:tx(`Отменить выборы`,`Скасувати вибори`,`Cancel the vote`), h:tx(`Никто не возразит`,`Ніхто не заперечить`,`Nobody will object`), fx:{lg:-15, fe:10, or:10}, set:{run:'cancel'}, go:'k_5c'}]},

// ---------------- DAY 5 ----------------
k_5a:{d:5, pic:'prig@tv', scene:'hq', title:tx(`ДЕБАТЫ`,`ДЕБАТИ`,`THE DEBATE`),
  text:K=>{ const who = K.f.run==='putin' ? 0 : K.f.run==='puppet' ? 1 : 2;
    if(K.f.bloody) return tx(`Оппонентов нет, дебаты проходят перед пустыми стульями. На каждом табличка с фамилией, которую никто не называет. Модератор задаёт вопросы и сам на них отвечает, тихо.`,
      `Опонентів нема, дебати проходять перед порожніми стільцями. На кожному табличка з прізвищем, яке ніхто не називає. Модератор ставить питання й сам на них відповідає, тихо.`,
      `There are no opponents; the debate is held in front of empty chairs. Each has a name card nobody reads aloud. The moderator asks questions and answers them himself, quietly.`);
    const a = [
      tx(`Тридцать девять кандидатов сняли кандидатуры в прямом эфире, последний «по состоянию здоровья». Остался один соперник. Он читает ваше меню кейтеринга как программу: «Котлеты, пюре, компот. Это вся ваша платформа».`,
         `Тридцять дев'ять кандидатів зняли кандидатури в прямому ефірі, останній «за станом здоров'я». Лишився один суперник. Він читає ваше меню кейтерингу як програму: «Котлети, пюре, компот. Це вся ваша платформа». Росіяни вперше слухають дебати до кінця.`,
         `Thirty-nine candidates withdraw live on air, the last one "for health reasons". One rival is left. He reads your catering menu as a platform: "Cutlets, mash, compote. That's the whole programme."`),
      tx(`Мишустин пришёл на дебаты с планшетом и за пятнадцать минут перевёл всю предвыборную программу в Госуслуги. Соперник не смог авторизоваться и снялся. Зрители так и не поняли, что дебаты уже были.`,
         `Мішустін прийшов на дебати з планшетом і за п'ятнадцять хвилин переніс усю передвиборчу програму в Госуслуги. Суперник не зміг авторизуватися й знявся. Росіяни звикли: якщо не можеш увійти в систему, значить, так і задумано.`,
         `Mishustin shows up with a tablet and in fifteen minutes moves the entire manifesto into the government services app. The rival can't log in and drops out. Viewers never realise the debate happened.`),
      tx(`Мистер П пришёл в студию и молчит. Соперник читает меню вашего кейтеринга как программу: «Котлеты, пюре, компот». Мистер П впервые за двадцать лет слушает до конца, не перебивая.`,
         `Містер П прийшов у студію й мовчить. Суперник читає меню вашого кейтерингу як програму: «Котлети, пюре, компот». Містер П уперше за двадцять років слухає до кінця, не перебиваючи.`,
         `Mr. P walks into the studio and says nothing. The rival reads your catering menu as a platform: "Cutlets, mash, compote." For the first time in twenty years Mr. P hears someone out without interrupting.`)];
    return a[who]; },
  ch:[{t:tx(`Отвечать по существу`,`Відповідати по суті`,`Answer on the merits`), h:tx(`Скучно, но уважают`,`Нудно, але поважають`,`Boring, but respected`), fx:{lg:10, pp:5, or:-5}, go:'k_5b'},
      {t:tx(`Оставить пустой стул`,`Лишити порожній стілець`,`Leave an empty chair`), h:tx(`Гордо. Не все поймут`,`Гордо. Не всі зрозуміють`,`Proud. Not everyone will get it`), fx:{lg:-10, or:5}, go:'k_5b'},
      {t:tx(`Выставить Уткина: он молчит 90 секунд`,`Виставити Уткіна: він мовчить 90 секунд`,`Send Utkin: he stares at the camera for 90 seconds`), h:tx(`Народ уважает, кому-то страшно`,`Народ поважає, комусь страшно`,`People respect it, some are scared`), fx:{pp:10, fe:10, lg:-5}, go:'k_5b'}]},

k_5b:{d:5, pic:'prig@phone', scene:'police', title:tx(`ПОДСЧЁТ`,`ПІДРАХУНОК`,`THE COUNT`),
  text:K=>K.f.bloody ?
    tx(`Участки закрылись, ЦИК молчит. Результат уже лежит в конверте, в конверт никто не заглядывает. Губа смотрит на часы и не говорит ни слова.`,
       `Дільниці закрилися, ЦВК мовчить. Результат уже лежить у конверті, у конверт ніхто не заглядає. Губа дивиться на годинник і не каже ні слова.`,
       `The polls are closed, the Commission is silent. The result is already in an envelope; nobody looks inside. Guba checks his watch and says nothing.`) :
    tx(`К вечеру явка 61%, и цифры продолжают расти, пока вы думаете. Из Ростова пришла методичка. Губа: «Ихи-хяхя, у них там уже сто сорок шесть».`,
       `До вечора явка 61%, і цифри ростуть, поки ви думаєте. З Ростова прийшла методичка. Губа: «Іхі-хяхя, у них там уже сто сорок шість». Центральна виборча комісія завжди рахує з запасом.`,
       `By evening turnout is 61%, and the numbers keep climbing while you think. Rostov has sent a template. Guba: "Ihi-hyahya, they're already at a hundred and forty-six."`),
  ch:[{t:tx(`Нарисовать 97%`,`Намалювати 97%`,`Draw 97%`), h:tx(`Порядок, но выглядит знакомо`,`Порядок, але виглядає знайомо`,`Order, though it looks familiar`), fx:{or:10, lg:-10, pp:-5}, set:{count:'97'}, go:'k_6u'},
      {t:tx(`Нарисовать 146%`,`Намалювати 146%`,`Draw 146%`), h:tx(`Порядок и скандал. Математики недовольны`,`Порядок і скандал. Математики незадоволені`,`Order and a scandal. Mathematicians are unhappy`), fx:{or:15, lg:-25, pp:-10}, set:{count:'146'}, go:'k_6u'},
      {t:tx(`Посчитать честно`,`Порахувати чесно`,`Count honestly`), need:K=>!K.f.bloody,
       h:tx(`Легитимность растёт, но родной участок вы проиграете`,`Легітимність росте, але рідну дільницю ви програєте`,`Legitimacy soars, but you'll lose your home precinct`), fx:{lg:25, pp:10, or:-10}, set:{count:'honest'}, go:'k_6u'},
      {t:tx(`Итоги не публиковать`,`Підсумки не публікувати`,`Don't publish the results`), need:K=>!!K.f.bloody,
       h:tx(`Тишина продолжается`,`Тиша триває`,`The silence continues`), fx:{fe:10, lg:-10}, set:{count:'none'}, go:'k_6u'}]},

k_5c:{d:5, pic:'prig@tv', scene:'avenue', title:tx(`ВСЕНАРОДНОЕ ОДОБРЕНИЕ`,`ВСЕНАРОДНЕ СХВАЛЕННЯ`,`POPULAR ACCLAMATION`),
  text:tx(`Выборов нет, вместо них одобрение: на главных площадях стоят столы, на столах книги для росписи. Люди проходят мимо быстро, и это тоже засчитывают как «идут к столам».`,
          `Виборів нема, замість них схвалення: на головних площах стоять столи, на столах книги для розпису. Люди проходять повз швидко, і це теж зараховують як «йдуть до столів».`,
          `There's no election; there's acclamation instead: tables on the main squares, signature books on the tables. People walk past quickly, which also counts as "heading to the tables".`),
  ch:[{t:tx(`Одобрение на площадях, четыре часа`,`Схвалення на площах, чотири години`,`Four hours on the squares`), h:tx(`Порядок, народ устанет`,`Порядок, народ втомиться`,`Order, the crowd tires`), fx:{or:10, lg:-10, pp:-10}, set:{count:'acclaim'}, go:'k_6u'},
      {t:tx(`Одобрение по телефону в студию`,`Схвалення по телефону в студію`,`Acclamation by phone-in`), h:tx(`Дешевле, и линия занята`,`Дешевше, і лінія зайнята`,`Cheaper, and the line is busy`), fx:{pp:5, lg:-10, tr:5}, set:{count:'acclaim'}, go:'k_6u'},
      {t:tx(`Считать молчание согласием`,`Вважати мовчання згодою`,`Count silence as consent`), h:tx(`Страх делает всю работу`,`Страх робить усю роботу`,`Fear does the work`), fx:{fe:10, lg:-5, or:5}, set:{count:'acclaim'}, go:'k_6u'}]},

// ---------------- DAY 6 ----------------
k_6u:{d:6, pic:'utkin', scene:'tanks', title:tx(`УТКИН`,`УТКІН`,`UTKIN`),
  text:K=>K.f.bloody ?
    tx(`Уткин смотрит на пустые кабинеты и молчит дольше обычного. «Вопросов у меня нет». Это хуже, чем если бы были. Из Дамаска опять звонят: нужны советники.`,
       `Уткін дивиться на порожні кабінети й мовчить довше, ніж звичайно. «Питань у мене нема». Це гірше, ніж якби були. Із Дамаска знову дзвонять: потрібні радники.`,
       `Utkin looks at the empty offices and stays silent longer than usual. "I have no questions." That is worse than if he had some. Damascus is calling again: they need advisers.`) :
    tx(`Уткин приходит с рюкзаком. Из Дамаска второй раз звонит Асад: нужны советники. «Здесь я не нужен. Там, наверное, тоже, но понятно, зачем».`,
       `Уткін приходить із рюкзаком. Із Дамаска вдруге дзвонить Асад: потрібні радники. «Тут я не потрібен. Там, мабуть, теж, але зрозуміло, навіщо». Асад не питає, чи вмієте ви воювати без снарядів: це в росіян національний навик.`,
       `Utkin arrives with a rucksack. Assad is calling from Damascus for the second time: they need advisers. "I'm not needed here. Probably not there either, but at least I know why."`),
  ch:[{t:tx(`Отпустить в Сирию к Асаду`,`Відпустити до Сирії до Асада`,`Let him go to Syria, to Assad`), h:tx(`Меньше охраны, меньше споров`,`Менше охорони, менше суперечок`,`Less security, fewer arguments`), fx:{or:-5, fe:-5, tr:5}, set:{utkin:'syria'}, go:'k_6g'},
      {t:tx(`Назначить министром обороны`,`Призначити міністром оборони`,`Make him defence minister`), h:tx(`Порядок крепче, совещания короче`,`Порядок міцніший, наради коротші`,`More order, shorter meetings`), fx:{or:10, fe:5, tr:-5}, set:{utkin:'mod'}, go:'k_6g'},
      {t:tx(`Оставить при штабе без должности`,`Лишити при штабі без посади`,`Keep him at HQ without a post`), h:tx(`Ничего не меняется`,`Нічого не змінюється`,`Nothing changes`), fx:{or:5}, set:{utkin:'staff'}, go:'k_6g'}]},

k_6g:{d:6, pic:'guba', scene:'hq', title:tx(`ГУБА`,`ГУБА`,`GUBA`),
  text:K=>K.f.bloody ?
    tx(`Губа складывает вещи в коробку, медленно. «Домой в Новокузнецк. Поставлю камеру, буду на Твиче, золики не спрашивают лишнего». Он не смотрит вам в глаза. Ранавэй, говорит он тихо, и это не шутка.`,
       `Губа складає речі в коробку, повільно. «Додому в Новокузнецьк. Поставлю камеру, буду на Твічі, золіки зайвого не питають». Він не дивиться вам в очі. Ранавей, каже він тихо, і це не жарт.`,
       `Guba packs his things into a box, slowly. "Home to Novokuznetsk. I'll set up a camera, do Twitch, the zoliks don't ask extra questions." He won't meet your eyes. "Runaway," he says quietly, and it's not a joke.`) :
    tx(`Губа хочет домой в Новокузнецк: «Поставлю камеру, буду стримить на Твиче. Золики заждались, а я от ваших планёрок устал нахуй. Ранавэй». Или остаться и возглавить Останкино: там как раз пусто.`,
       `Губа хоче додому в Новокузнецьк: «Поставлю камеру, буду стрімити на Твічі. Золіки зачекалися, а я від ваших планьорок втомився до біса. Ранавей». Або лишитися й очолити Останкіно: там якраз порожньо.`,
       `Guba wants to go home to Novokuznetsk: "I'll set up a camera and stream on Twitch. The zoliks are waiting, and I'm fucking sick of your standups. Runaway." Or stay and take over Ostankino, which is conveniently empty.`),
  ch:[{t:tx(`Отпустить в Новокузнецк на Твич`,`Відпустити до Новокузнецька на Твіч`,`Let him go to Novokuznetsk and Twitch`), h:tx(`Народ рад, штаб остаётся без начальника`,`Народ радий, штаб лишається без начальника`,`People like it, HQ loses its chief`), fx:{pp:5, or:-5}, set:{guba:'twitch'}, go:'k_7'},
      {t:tx(`Поставить главой Останкино`,`Поставити головою Останкіно`,`Make him head of Ostankino`), h:tx(`Эфир под контролем. Губа рискует стать Соловьёвым`,`Ефір під контролем. Губа ризикує стати Соловйовим`,`Airtime under control. Guba risks becoming Solovyov`), fx:{or:5, lg:5, pp:-5}, set:{guba:'tv'}, go:'k_7'},
      {t:tx(`Оставить начальником штаба`,`Лишити начальником штабу`,`Keep him as chief of staff`), h:tx(`Таблица, где всё красное`,`Таблиця, де все червоне`,`A spreadsheet where everything is red`), fx:{or:10, tr:-5}, set:{guba:'chief'}, go:'k_7'}]},

// ---------------- DAY 7 ----------------
k_7:{d:7, pic:'prig@think', scene:'hq', title:tx(`КВАРТАЛЬНЫЙ ОТЧЁТ`,`КВАРТАЛЬНИЙ ЗВІТ`,`QUARTERLY REPORT`),
  text:K=>K.f.bloody ?
    tx(`Квартальный отчёт: пять столбцов, один из них пустой, и никто не говорит, чей. Слушать отчёт некому, и вы читаете его сами себе.`,
       `Квартальний звіт: п'ять стовпців, один із них порожній, і ніхто не каже, чий. Слухати звіт нікому, і ви читаєте його самі собі.`,
       `The quarterly report: five columns, one of them blank, and nobody says whose. There's nobody left to hear it, so you read it to yourself.`) :
    tx(`Квартальный отчёт. Губа вывел на экран пять столбцов разного цвета. «Если все красные, называем это "волатильностью"».`,
       `Квартальний звіт. Губа вивів на екран п'ять стовпців різного кольору. «Якщо всі червоні, називаємо це "волатильністю"». У росії волатильність завжди почесна.`,
       `The quarterly report. Guba puts five columns of different colours on screen. "If they're all red, we call it 'volatility'."`),
  ch:[{t:tx(`Отчитаться по пунктам`,`Відзвітувати по пунктах`,`Report point by point`), h:tx(`Как есть. Итог зависит от всего, что было`,`Як є. Підсумок залежить від усього, що було`,`As is. The outcome depends on everything so far`), fx:{}, end:K=>k3End(K)},
      {t:tx(`Сказать три слова: «работаем, всё хорошо»`,`Сказати три слова: «працюємо, усе добре»`,`Say three words: "we're working, fine"`), h:tx(`Казна довольна, народ нет`,`Казна задоволена, народ ні`,`The treasury is pleased, the people aren't`), fx:{tr:10, pp:-5, or:5}, idle:1, end:K=>k3End(K)},
      {t:tx(`Отдать отчёт мистеру П на подпись`,`Віддати звіт містеру П на підпис`,`Hand the report to Mr. P to sign`), need:K=>mrpOk(K),
       h:tx(`Он подпишет. Он всегда подписывает`,`Він підпише. Він завжди підписує`,`He'll sign. He always signs`), fx:{lg:5}, end:'k3_protocols'},
      {t:tx(`Не отчитываться`,`Не звітувати`,`Don't report`), need:K=>!!K.f.bloody,
       h:tx(`Тишина`,`Тиша`,`Silence`), fx:{fe:5}, end:'k3_silence'}]},
};

// ---- ending computation from stats + flags ----
function k3End(K){
  if(K.f.bloody) return K.fe>=50 ? 'k3_silence' : 'k3_regions';
  if(K.tr<=20 || K.or<=20) return 'k3_regions';
  if(K.f.count==='honest' && K.lg>=55) return 'k3_honest';
  if(K.f.count==='146') return 'k3_146';
  if(K.f.enemies==='tour' && K.pp>=60) return 'k3_show';
  if(K.or>=60) return 'k3_boring';
  if(K.f.mrp==='chair' || K.f.mrp==='intern') return 'k3_protocols';
  if(K.f.count==='97' || K.f.count==='acclaim' || K.f.count==='none') return 'k3_146';
  return 'k3_boring'; }

// ===================== FATES =====================
const FATE = {
  prig:{
    k3_boring:  tx(`Пригожин: ведёт планёрки по понедельникам и их ненавидит.`, `Пригожин: веде планьорки в понеділок і ненавидить їх.`, `Prigozhin: runs the Monday standup and hates it.`),
    k3_146:     tx(`Пригожин: избран с запасом, который нечем объяснить.`, `Пригожин: обраний із запасом, який нічим пояснити.`, `Prigozhin: elected by a margin nobody can explain.`),
    k3_honest:  tx(`Пригожин: победил почти честно и не может с этим жить.`, `Пригожин: переміг майже чесно й не може з цим жити.`, `Prigozhin: won almost fairly and can't get used to it.`),
    k3_protocols:tx(`Пригожин: решает всё. Не подписывает ничего, принципиально.`, `Пригожин: вирішує все. Не підписує нічого, принципово.`, `Prigozhin: decides everything. Signs nothing, on principle.`),
    k3_show:    tx(`Пригожин: продюсер собственной страны, рейтинг растёт.`, `Пригожин: продюсер власної країни, рейтинг росте.`, `Prigozhin: executive producer of his own country, ratings up.`),
    k3_regions: tx(`Пригожин: подписывает указы, которые некому читать.`, `Пригожин: підписує укази, які нікому читати.`, `Prigozhin: signs decrees nobody is left to read.`),
    k3_silence: tx(`Пригожин: сидит в большом кабинете, где слышно часы. Никто не звонит, и он не звонит никому.`, `Пригожин: сидить у великому кабінеті, де чути годинник. Ніхто не дзвонить, і він не дзвонить нікому.`, `Prigozhin: sits in a big office where you can hear the clock. Nobody calls, and he calls nobody.`),
  },
  mrp:{
    trial:  tx(`Мистер П: судебное шоу идёт четвёртый сезон, рейтинги ровные.`, `Містер П: судове шоу йде четвертий сезон, рейтинги рівні.`, `Mr. P: the show trial is in its fourth season, ratings steady.`),
    dacha:  tx(`Мистер П: на даче, смотрит новости. Про себя в них ничего нет.`, `Містер П: на дачі, дивиться новини. Про себе в них нічого нема.`, `Mr. P: at the dacha, watching the news. There is nothing about him in it.`),
    intern: tx(`Мистер П: неоплачиваемый стажёр, подписывает протоколы и ждёт оффера.`, `Містер П: неоплачуваний стажер, підписує протоколи й чекає на оффер.`, `Mr. P: unpaid intern, signs the minutes and waits for an offer.`),
    chair:  tx(`Мистер П: почётный председатель, режет ленточки и подписывает что дают.`, `Містер П: почесний голова, перерізає стрічки й підписує що дають.`, `Mr. P: honorary chairman, cuts ribbons and signs what he's handed.`),
    retire: tx(`Мистер П: на пенсии в Ново-Огарёво, раз в неделю по ТВ показывают, что он жив.`, `Містер П: на пенсії в Ново-Огарьові, раз на тиждень по ТБ показують, що він живий.`, `Mr. P: retired at Novo-Ogaryovo; once a week TV confirms he's alive.`),
    fish:   tx(`Мистер П: на Валдае, рыбачит, связь плохая.`, `Містер П: на Валдаї, рибалить, зв'язок поганий.`, `Mr. P: at Valdai, fishing, bad reception.`),
    minsk_happy:tx(`Мистер П: в Минске, на веранде, Лукашенко звонит ему по утрам и рассказывает о картошке.`, `Містер П: у Мінську, на веранді, Лукашенко дзвонить йому зранку й розповідає про бульбу.`, `Mr. P: in Minsk on a veranda; Lukashenko phones him every morning to talk potatoes.`),
    minsk_mad:  tx(`Мистер П: в Минске, Лукашенко держит его как аргумент в торге.`, `Містер П: у Мінську, Лукашенко тримає його як аргумент у торзі.`, `Mr. P: in Minsk, Lukashenko keeps him as a bargaining chip.`),
    minsk_deal: tx(`Мистер П: в Минске, ест драники по расписанию, газ идёт по графику.`, `Містер П: у Мінську, їсть деруни за розкладом, газ іде за графіком.`, `Mr. P: in Minsk, eats potato pancakes on schedule; the gas flows on schedule.`),
    hunt:   tx(`Мистер П: объявлен в розыск, найти не могут. Розыск тоже ищут.`, `Містер П: оголошений у розшук, знайти не можуть. Розшук теж шукають.`, `Mr. P: wanted nationwide, not found. The search team is also being searched for.`),
    double: tx(`Мистер П: двойник дал три интервью, оригинал ни одного.`, `Містер П: двійник дав три інтерв'ю, оригінал жодного.`, `Mr. P: the double gave three interviews, the original none.`),
    plane:  tx(`Мистер П: самолёт всё ещё стоит во Внуково под парами, пассажиров нет.`, `Містер П: літак усе ще стоїть у Внуково під парами, пасажирів нема.`, `Mr. P: the plane is still idling at Vnukovo, no passengers.`),
  },
  utkin:{
    syria: tx(`Уткин: в Дамаске советником у Асада, пишет редко и по делу.`, `Уткін: у Дамаску радником в Асада, пише рідко й по справі.`, `Utkin: adviser to Assad in Damascus, writes rarely and to the point.`),
    mod:   tx(`Уткин: министр обороны, совещания ненавидит, проводит стоя, семь минут.`, `Уткін: міністр оборони, наради ненавидить, проводить стоячи, сім хвилин.`, `Utkin: defence minister, hates meetings, holds them standing, seven minutes.`),
    staff: tx(`Уткин: при штабе без должности, всем поправляет строй.`, `Уткін: при штабі без посади, усім поправляє стрій.`, `Utkin: at HQ with no title, straightening everyone's formation.`),
  },
  guba:{
    twitch:tx(`Губа: в Новокузнецке, стримит на Твиче, золики шлют донаты на уголь.`, `Губа: у Новокузнецьку, стрімить на Твічі, золіки шлють донати на вугілля.`, `Guba: in Novokuznetsk, streaming on Twitch; the zoliks donate for coal.`),
    tv:   tx(`Губа: глава Останкино. Через месяц у него чёрная водолазка, вечернее шоу до часу ночи и привычка кричать на карту мира. Золики говорят, что он стал похож на Соловьёва. Соловьёв обиделся и пишет ему в личку.`, `Губа: голова Останкіно. За місяць у нього чорна водолазка, вечірнє шоу до першої ночі й звичка кричати на мапу світу. Золіки кажуть, що він став схожим на Соловйова. Соловйов образився й пише йому в особисті. Росіяни не помітили різниці.`, `Guba: head of Ostankino. A month later he wears a black turtleneck, hosts a show until 1 a.m. and yells at a world map. The zoliks say he's turned into Solovyov. Solovyov is offended and keeps sliding into his DMs.`),
    chief:tx(`Губа: начальник штаба, ведёт таблицу, где всё красное.`, `Губа: начальник штабу, веде таблицю, де все червоне.`, `Guba: chief of staff, keeps a spreadsheet where everything is red.`),
  },
  trio:{
    tour: tx(`Шойгу, Герасимов, Кадыров: покаялись в эфире, Кадыров на 40 минут, в 3x смотрят дольше.`, `Шойгу, Герасимов, Кадиров: покаялися в ефірі, Кадиров на 40 хвилин, у 3x дивляться довше.`, `Shoigu, Gerasimov, Kadyrov: repented on air; Kadyrov's runs forty minutes, people watch at 3x.`),
    depot:tx(`Шойгу, Герасимов: считают снаряды на складе, сходится с точностью до эшелона. Кадыров прислал видео.`, `Шойгу, Герасимов: рахують снаряди на складі, сходиться з точністю до ешелону. Кадиров надіслав відео.`, `Shoigu, Gerasimov: counting shells at a depot, accurate to within one trainload. Kadyrov sent a video.`),
    hunt: tx(`Шойгу найден на даче, Герасимов под картой: оба пишут объяснительные, Кадыров приехал.`, `Шойгу знайдено на дачі, Герасимов під картою: обидва пишуть пояснювальні, Кадиров приїхав.`, `Shoigu was found at his dacha, Gerasimov under a map; both write explanatory notes. Kadyrov arrived.`),
    gone: tx(`Кадыров, Шойгу, Герасимов: неизвестно. Телефоны выключены, по телевизору «в отпуске».`, `Кадиров, Шойгу, Герасимов: невідомо. Телефони вимкнено, по телевізору «у відпустці».`, `Kadyrov, Shoigu, Gerasimov: unknown. Phones off; TV says "on vacation".`),
  },
};
function k3Fates(id, K){ const f = K.f, L = [];
  L.push(FATE.prig[id]);
  const mk = f.mrp==='minsk' ? 'minsk_'+(f.luka||'deal') : f.mrp;
  if(FATE.mrp[mk]) L.push(FATE.mrp[mk]);
  if(FATE.utkin[f.utkin]) L.push(FATE.utkin[f.utkin]);
  if(FATE.guba[f.guba]) L.push(FATE.guba[f.guba]);
  if(FATE.trio[f.enemies]) L.push(FATE.trio[f.enemies]);
  return L.filter(Boolean).map(x=>'· '+T(x)).join('\n'); }

// ===================== ENDINGS =====================
const E3K = {
  k3_boring:{tier:'win', pic:'prig@map',
    title:tx(`СКУЧНОЕ ГОСУДАРСТВО`,`НУДНА ДЕРЖАВА`,`THE BORING STATE`),
    text:tx(`Через квартал в стране ничего не происходит. Поезда ходят по расписанию, пенсии приходят в срок, Песков комментирует погоду. В комментариях пишут «странно, но работает» и через неделю перестают писать.`,
            `Через квартал у країні нічого не відбувається. Потяги ходять за розкладом, пенсії приходять вчасно, Пєсков коментує погоду. У коментарях пишуть «дивно, але працює» і за тиждень перестають писати. Для росії це нечувана форма стабільності.`,
            `A quarter later nothing is happening in the country. Trains run on time, pensions arrive on schedule, Peskov comments on the weather. Comment sections say "weird, but it works" and a week later stop saying anything.`),
    why:tx(`Почему: порядок {or}, легитимность {lg}, казна {tr}, ни одной громкой истории.`, `Чому: порядок {or}, легітимність {lg}, казна {tr}, жодної гучної історії.`, `Why: order {or}, legitimacy {lg}, treasury {tr}, not one headline-worthy story.`)},
  k3_146:{tier:'neu', pic:'prig@tv',
    title:tx(`146%`,`146%`,`146%`),
    text:tx(`ЦИК объявляет итоги: явка 146%, за вас 97%. Математики подают заявления на досрочную пенсию, из Ростова приходит поздравление с пометкой «рекорд сохранён». Вы принимаете результат так, как принимают погоду.`,
            `ЦВК оголошує підсумки: явка 146%, за вас 97%. Математики подають заяви на дострокову пенсію, із Ростова приходить вітання з приміткою «рекорд збережено». Ви приймаєте результат так, як приймають погоду. Світова статистика такого ще не бачила, і дуже просила не показувати.`,
            `The Election Commission announces turnout of 146% and 97% for you. Mathematicians file for early retirement; Rostov sends congratulations marked "record defended". You accept the result the way you accept the weather.`),
    why:tx(`Почему: нарисованный подсчёт, легитимность {lg}, порядок {or}, народ {pp}.`, `Чому: намальований підрахунок, легітимність {lg}, порядок {or}, народ {pp}.`, `Why: a drawn count, legitimacy {lg}, order {or}, people {pp}.`)},
  k3_honest:{tier:'win', pic:'prig@tv',
    title:tx(`ИЗБРАН ПОЧТИ ЧЕСТНО`,`ОБРАНИЙ ПОЧТИ ЧЕСНО`,`ELECTED, MOSTLY HONESTLY`),
    text:tx(`Итог: 51,2%, и родной участок проголосовал против, 214 голосов против 198. Наблюдатели нарушений не нашли и от растерянности подписали протокол дважды. Это первые выборы, после которых никто не требует пересчёта, кроме победителя.`,
            `Підсумок: 51,2%, і рідна дільниця проголосувала проти, 214 голосів проти 198. Спостерігачі порушень не знайшли й від розгубленості підписали протокол двічі. Це перші вибори, після яких перерахунку вимагає тільки переможець.`,
            `Result: 51.2%, and your home precinct voted against you, 214 to 198. Observers find no violations and, out of sheer confusion, sign the protocol twice. These are the first elections where the only person demanding a recount is the winner.`),
    why:tx(`Почему: честный подсчёт и легитимность {lg}, порядок {or}, всё это стоило вам родного участка.`, `Чому: чесний підрахунок і легітимність {lg}, порядок {or}, усе це коштувало вам рідної дільниці.`, `Why: an honest count and legitimacy at {lg}, order at {or}, and it cost you your own precinct.`)},
  k3_protocols:{tier:'secret', pic:'vvp',
    title:tx(`МИСТЕР П ПОДПИСЫВАЕТ ПРОТОКОЛЫ`,`МІСТЕР П ПІДПИСУЄ ПРОТОКОЛИ`,`MR. P SIGNS THE MINUTES`),
    text:tx(`Каждое утро мистер П приходит к девяти, подписывает протоколы и спрашивает, что подписал. Ему не отвечают, это входит в процедуру. Страной управляют два кабинета: в одном решают, в другом подписывают, и второй всегда полон.`,
            `Щоранку містер П приходить на дев'яту, підписує протоколи й питає, що підписав. Йому не відповідають, це входить у процедуру. Країною керують два кабінети: в одному вирішують, в іншому підписують, і другий завжди повний. Звична схема, змінилися тільки місця.`,
            `Every morning Mr. P arrives at nine, signs the minutes and asks what he signed. Nobody answers; it's part of the procedure. The country is run from two offices: one decides, the other signs, and the second is always full.`),
    why:tx(`Почему: мистер П под рукой, легитимность {lg}, порядок {or}. Подпись нужна, мнение нет.`, `Чому: містер П під рукою, легітимність {lg}, порядок {or}. Підпис потрібен, думка ні.`, `Why: Mr. P is on hand, legitimacy {lg}, order {or}. The signature is wanted, the opinion isn't.`)},
  k3_show:{tier:'win', pic:'prig@tv',
    title:tx(`ШОУ ПРОДЛЕНО`,`ШОУ ПРОДОВЖЕНО`,`RENEWED FOR SEASON TWO`),
    text:tx(`Тур извинений уходит на второй сезон. Новые гости: губернаторы, ректоры, один зампред, фамилию которого никто не помнит. Рейтинг растёт, и страна смотрит телевизор по собственной воле впервые за двадцать лет.`,
            `Тур вибачень іде на другий сезон. Нові гості: губернатори, ректори, один заступник голови, прізвища якого ніхто не пам'ятає. Рейтинг росте, і країна дивиться телевізор за власним бажанням уперше за двадцять років.`,
            `The apology tour is renewed for a second season. New guests: governors, university rectors, one deputy chairman whose name nobody remembers. Ratings climb, and the country watches TV by choice for the first time in twenty years.`),
    why:tx(`Почему: народ {pp}%, тур извинений дал эфир, а эфир дал вам народ.`, `Чому: народ {pp}%, тур вибачень дав ефір, а ефір дав вам народ.`, `Why: people at {pp}%, the apology tour gave you airtime and the airtime gave you the people.`)},
  k3_regions:{tier:'lose', pic:'prig@road',
    title:tx(`РЕГИОНЫ ПЕЧАТАЮТ ДЕНЬГИ`,`РЕГІОНИ ДРУКУЮТЬ ГРОШІ`,`THE REGIONS PRINT THEIR OWN MONEY`),
    text:tx(`Казна пуста, и регионы решают вопрос сами: Татарстан печатает «ак-барсы», Кубань, «кубанские рубли», Тыва, что-то красивое, но непонятное. Москва присылает распоряжения, а почта возвращает их с пометкой «адресат выбыл».`,
            `Казна порожня, і регіони вирішують питання самі: Татарстан друкує «ак-барси», Кубань, «кубанські карбованці», Тува, щось гарне, але незрозуміле. Москва надсилає розпорядження, а пошта повертає їх із позначкою «адресат вибув». Це перша децентралізація, яку не довелося замовляти ззовні.`,
            `The treasury is empty and the regions solve it themselves: Tatarstan prints "ak-bars", Kuban prints "Kuban roubles", Tuva prints something pretty and unclear. Moscow sends orders; the post returns them marked "addressee moved away".`),
    why:tx(`Почему: казна {tr}, порядок {or}, страх {fe}. Держать страну было не на что и некому.`, `Чому: казна {tr}, порядок {or}, страх {fe}. Тримати країну було нічим і нікому.`, `Why: treasury {tr}, order {or}, fear {fe}. Nothing and nobody left to hold the country together.`)},
  k3_silence:{tier:'lose', pic:'prig@think',
    title:tx(`ТИШИНА`,`ТИША`,`SILENCE`),
    text:tx(`Телефоны в кабинетах больше не звонят. Губернаторы не присылают отчёты, силовики не просят указаний, телевизор показывает природу. Страна управляет собой тишиной, и тишина удобна всем, кроме тех, кто помнит пустые кабинеты. Чашка в одном из них так и стоит на столе.`,
            `Телефони в кабінетах більше не дзвонять. Губернатори не надсилають звіти, силовики не просять вказівок, телевізор показує природу. Країна керує собою тишею, і тиша зручна всім, крім тих, хто пам'ятає порожні кабінети. Чашка в одному з них так і стоїть на столі.`,
            `The phones in the offices no longer ring. Governors send no reports, the security services ask for no orders, the TV shows nature. The country governs itself by silence, and silence suits everyone except those who remember the empty offices. The cup in one of them is still on the desk.`),
    why:tx(`Почему: страх {fe}, народ {pp}, легитимность {lg}. Всё держится на том, что никто не спрашивает.`, `Чому: страх {fe}, народ {pp}, легітимність {lg}. Усе тримається на тому, що ніхто не питає.`, `Why: fear {fe}, people {pp}, legitimacy {lg}. It all rests on nobody asking.`)},
};
for(const k in E3K){ const e = E3K[k]; e.ch3end = 1; e.ch3 = false; e.text = tx(...['ru','uk','en'].map(l=>e.text[l] + '\n\n{k3f}')); }
Object.assign(ENDINGS, E3K);

// achievements
if(typeof ACHIEVEMENTS !== 'undefined' && Array.isArray(ACHIEVEMENTS)){
  ACHIEVEMENTS.push(
    {id:'a_k3_silence', ico:'🤫', t:tx(`Тишина`,`Тиша`,`Silence`),
     d:tx(`Дойдите до конца, где никто не отвечает на звонки`,`Дійдіть до кінця, де ніхто не відповідає на дзвінки`,`Reach the ending where nobody answers the phone`), test:(S,end)=>end==='k3_silence'},
    {id:'a_k3_honest', ico:'🗳', t:tx(`Почти честно`,`Майже чесно`,`Almost Fair`),
     d:tx(`Проиграйте родной участок на честных выборах`,`Програйте рідну дільницю на чесних виборах`,`Lose your home precinct in an honest election`), test:(S,end)=>end==='k3_honest'},
    {id:'a_k3_146', ico:'📈', t:tx(`Рекорд Ростова`,`Рекорд Ростова`,`Rostov's Record`),
     d:tx(`Получите явку 146%`,`Отримайте явку 146%`,`Get a turnout of 146%`), test:(S,end)=>end==='k3_146'});
}

// ===================== ENGINE =====================
function k3Init(from){ const b = BASE[from] || [40,40,40,15,50];
  return {from, putin: PUTIN[from] || 'loose', at:'k_1', n:0, idle:0, path:[], f:{}, or:b[0], lg:b[1], tr:b[2], fe:b[3], pp:b[4]}; }
const tt = (v, K) => typeof v==='function' ? v(K) : v;
function k3Resolve(K, c, sc){ return {fx: fxOf(c, K), next: c.go, end: c.end}; }

function k3Start(from){ if(!S || !ENDINGS[from]) return;
  S.k3 = k3Init(from); S.msk = null; S.end = null; S.queue = []; S.reports = [];
  log(T(UI.k3Log) + ': ' + T(UI.k3BtnH), 'good'); save(); k3Show(); }

function k3Scene(K){ let sc = K3S[K.at]; if(!sc){ K.at = 'k_1'; sc = K3S.k_1; }
  if(sc.auto){ K.at = tt(sc.ch[0].go, K); sc = K3S[K.at]; }       // routing stub (Day 3)
  if(K.at==='k_4' && K.f.bloody){ K.at = 'k_4b'; sc = K3S.k_4b; }
  return sc; }

function k3Show(){ const K = S.k3; const sc = k3Scene(K);
  const intro = K.n===0 ? T(INTRO[K.from] || INTRO.msk_junta) + ' ' : '';
  const body = intro + T(tt(sc.text, K));
  const chs = sc.ch.filter(c=>!c.need || c.need(K));
  const btns = chs.map((c,i)=>({html:`${i+1}. ${T(c.t)}${c.h?`<span class="hint">${T(c.h)}</span>`:''}<span class="fx">${k3Fx(fxOf(c, K))}</span>`, fn:()=>k3Choose(sc, c)}));
  if(K.n>0 && UNDO.length) btns.push({html:`<span class="undo-s">↶ ${T(UI.undo)}</span>`, fn:undo});
  present({pic: hasPic(sc.pic) ? sc.pic : null, scene: sc.scene || 'hq',
    time: T(UI.k3Tag) + ' · ' + T(UI.k3Day) + ' ' + (sc.d||1) + ' ' + k3Stats(),
    title: T(sc.title), text: body, buttons: btns}); }

function k3Choose(sc, c){ const K = S && S.k3; if(!K || S.end) return;
  snap(); K.n++; K.path.push(K.at);
  k3Apply(fxOf(c, K)); if(c.set) Object.assign(K.f, c.set); if(c.idle) K.idle++;
  log('III · ' + T(sc.title) + ': ' + T(c.t));
  const end = typeof c.end==='function' ? c.end(K) : c.end;
  if(end){ K.ended = end; finish(end); return; }
  K.at = typeof c.go==='function' ? c.go(K) : c.go; save(); k3Show(); }

// bot for autoplay / tests: no DOM, random (or scripted) choices; returns the ending id
function k3Auto(from, rnd){ const R = rnd || Math.random; const keep = S;
  if(!S) S = {}; S.k3 = k3Init(from); S.end = null; const K = S.k3; let guard = 0, out = null;
  while(guard++ < 60){ const sc = k3Scene(K); const chs = sc.ch.filter(c=>!c.need || c.need(K)); if(!chs.length) break;
    const c = chs[Math.floor(R()*chs.length)]; k3Apply(fxOf(c, K)); if(c.set) Object.assign(K.f, c.set); if(c.idle) K.idle++; K.n++;
    const end = typeof c.end==='function' ? c.end(K) : c.end; if(end){ out = end; break; }
    K.at = typeof c.go==='function' ? c.go(K) : c.go; }
  if(out){ ENDINGS[out] && (K.ended = out); if(window.__autoplay){ S.end = out; } }
  const res = {end: out, k3: JSON.parse(JSON.stringify(K))}; if(keep!==S) S = keep; return res; }

function k3AddBtn(id){ const box = $('end-btns'); if(!box || box.querySelector('.k3-go')) return;
  const b = document.createElement('button'); b.className = 'ch3-go k3-go';
  b.innerHTML = `${T(UI.k3Btn)}<span class="hint">${T(UI.k3BtnH)}</span>`;
  b.onclick = ev => { if(ev && ev.stopPropagation) ev.stopPropagation(); if(typing) return typing.done(); k3Start(id); };
  box.insertBefore(b, box.firstChild || null); if(!typing) b.classList.add('in'); }

// ---- hooks ----
const _finishK = finish;
finish = function(id){ const r = _finishK.apply(this, arguments);
  try { if(!window.__autoplay && S && S.end===id && !S.k3 && FROM.includes(id)) k3AddBtn(id); } catch(e){ console.warn(e); }
  return r; };
const _nextEventK = nextEvent;
nextEvent = function(){ if(S && S.k3 && !S.end && !window.__autoplay) return k3Show(); return _nextEventK.apply(this, arguments); };
const _renderK = render;
render = function(){ if(S && S.k3 && !S.end && !window.__autoplay) return k3Show(); return _renderK.apply(this, arguments); };
const _fillWhyK = fillWhy;
fillWhy = function(w){ const s = _fillWhyK.apply(this, arguments); const K = S && S.k3; if(!K || !s) return s;
  const m = {or:K.or, lg:K.lg, tr:K.tr, fe:K.fe, pp:K.pp};
  return s.replace(/\{(or|lg|tr|fe|pp)\}/g, (x,k)=>m[k]).replace('{k3f}', () => T(UI.k3Fates) + ':\n' + k3Fates(S.end || K.ended, K)); };

window.CH3K = K3S; window.ch3kStart = k3Start; window.ch3kAuto = k3Auto;
})();
