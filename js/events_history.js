// ===================== HISTORICAL EVENTS =====================
// Real timeline of 23–24 June 2023. Appended to EVENTS from data.js.
EVENTS.push(
  {id:'warWhy', cond:S=>S.hour<=3, pic:'prig', w:2,
   title:{ru:`ЗАЧЕМ БЫЛА ВОЙНА`, uk:`НАВІЩО БУЛА ВІЙНА`, en:`WHAT THE WAR WAS FOR`},
   text:{ru:`Ещё до марша вы выложили видео: война нужна была не стране, а одному министру, для маршальской звезды. Федеральные каналы его не показали. Показали все остальные.`,
         uk:`Ще до маршу ви виклали відео: війна була потрібна не країні, а одному міністрові, заради маршальської зірки. Те, що в Україні знали з 2014-го, Росія вперше почула від кухаря.`,
         en:`Hours before the march you posted a video: the war was never about NATO, it was about one minister wanting a marshal's star. State TV didn't air it. Everyone else did.`},
   ch:[
    {t:{ru:`Повторить в аудио, погромче`, uk:`Повторити в аудіо, гучніше`, en:`Say it again, louder`}, h:{ru:`Шум и смех в сети. Кремль злее`, uk:`Галас і сміх у мережі. Кремль лютіший`, en:`Buzz and laughs online. The Kremlin gets angrier`}, fx:{hype:10, popcorn:5, rage:8}},
    {t:{ru:`Дальше только про Шойгу`, uk:`Далі тільки про Шойгу`, en:`Stick to Shoigu from now on`}, h:{ru:`Народ поймёт, Кремль чуть остынет. Шума меньше`, uk:`Народ зрозуміє, Кремль трохи охолоне. Галасу менше`, en:`People get it, the Kremlin cools a bit. Less buzz`}, fx:{hype:3, love:4, rage:-3}},
   ]},

  {id:'surovikin', at:4, pic:'tv',
   title:{ru:`ГЕНЕРАЛ АРМАГЕДДОН`, uk:`ГЕНЕРАЛ АРМАГЕДОН`, en:`GENERAL ARMAGEDDON`},
   text:{ru:`Ночью выходит видео: генерал Суровикин, без фуражки, с автоматом на коленях, просит вас остановиться. Генерал выглядит так, будто его пригласили записаться.`,
         uk:`Уночі виходить відео: генерал Суровікін, без кашкета, з автоматом на колінах, просить вас зупинитися. Вигляд у генерала такий, ніби за кадром стоїть ще хтось, тільки без автомата і в цивільному.`,
         en:`A late-night video drops: General Surovikin, no cap, rifle in his lap, asking you to stop. He has the look of a man who was kindly invited to record it.`},
   ch:[
    {t:{ru:`Поблагодарить генерала и ехать дальше`, uk:`Подякувати генералові й їхати далі`, en:`Thank the general, keep driving`}, h:{ru:`Бойцы оценят, шум в сети. Кремль злее`, uk:`Бійці оцінять, галас у мережі. Кремль лютіший`, en:`The men approve, some buzz. The Kremlin gets angrier`}, fx:{morale:3, hype:5, rage:5}},
    {t:{ru:`Встать на час, «подумать»`, uk:`Стати на годину, «подумати»`, en:`Pause for an hour to "reflect"`}, h:{ru:`Кремль остынет, Минск оживится. Бойцы приуныют`, uk:`Кремль охолоне, Мінськ пожвавиться. Бійці скиснуть`, en:`The Kremlin cools, Minsk perks up. The men sag`}, fx:{rage:-6, morale:-6, luka:5}},
   ]},

  {id:'modAppeal', cond:S=>S.hour>=2 && S.hour<=9, pic:'phone', w:2,
   title:{ru:`«ВАС ОБМАНУЛИ»`, uk:`«ВАС ОБДУРИЛИ»`, en:`"YOU'VE BEEN DECEIVED"`},
   text:{ru:`Минобороны обращается к вашим бойцам: вас втянули обманом, переходите к нам, безопасность гарантируем. Бойцы вспоминают, как это же ведомство гарантировало им снаряды.`,
         uk:`Міноборони РФ звертається до ваших бійців: вас утягнули обманом, переходьте до нас, безпеку гарантуємо. Бійці згадують, як те саме відомство гарантувало їм снаряди. І Київ за три дні.`,
         en:`The Defense Ministry addresses your men: you've been tricked, come over to us, your safety is guaranteed. The men recall this ministry also guaranteed them artillery shells.`},
   ch:[
    {t:{ru:`Зачитать обращение перед строем`, uk:`Зачитати звернення перед строєм`, en:`Read it aloud to the ranks`}, h:{ru:`Бойцы посмеются, шум в сети. Кремль чуть злее`, uk:`Бійці посміються, галас у мережі. Кремль трохи лютіший`, en:`The men laugh, some buzz. The Kremlin a bit angrier`}, fx:{morale:8, hype:4, popcorn:4, rage:3},
     res:{ru:`Строй смеётся. Минобороны таких отзывов не ждало.`, uk:`Стрій регоче. Таких відгуків Міноборони не чекало.`, en:`The ranks laugh. Not the feedback the ministry wanted.`}},
    {t:{ru:`Отпустить желающих`, uk:`Відпустити охочих`, en:`Let anyone who wants leave`}, h:{ru:`Уйдут сотни, оставшиеся станут злее. Народ оценит`, uk:`Підуть сотні, решта стане злішою. Народ оцінить`, en:`Hundreds leave, the rest get tougher. People approve`}, fx:{fighters:-400, morale:6, love:4}},
    {t:{ru:`Отобрать телефоны`, uk:`Забрати телефони`, en:`Confiscate the phones`}, h:{ru:`Тише в сети и в Кремле. Бойцы недовольны`, uk:`Тихіше в мережі й у Кремлі. Бійці незадоволені`, en:`Quieter online and in the Kremlin. The men grumble`}, fx:{morale:-4, hype:-6, rage:-2}},
   ]},

  {id:'zabirai', cond:S=>S.pos===1 && S.hour>=7, pic:'yevkurov', w:3,
   title:{ru:`«ЗАБИРАЙ»`, uk:`«ЗАБИРАЙ»`, en:`"TAKE THEM"`},
   text:{ru:`Во дворе штаба вы объясняете замминистра Евкурову и генералу Алексееву, что вам нужны Шойгу и Герасимов. «Забирай», отвечает Алексеев. Самое быстрое решение Генштаба за всю войну.`,
         uk:`На подвір’ї штабу ви пояснюєте заступникові міністра Євкурову та генералові Алексєєву, що вам потрібні Шойгу й Герасимов. «Забирай», відповідає Алексєєв. Найшвидше рішення Генштабу за всю «операцію на три дні».`,
         en:`In the HQ courtyard you tell Deputy Minister Yevkurov and General Alekseev that you want Shoigu and Gerasimov. "Take them," says Alekseev. The quickest decision the General Staff has made all war.`},
   ch:[
    {t:{ru:`Выложить запись разговора`, uk:`Викласти запис розмови`, en:`Post the footage`}, h:{ru:`Огромный шум. Кремль взбесится`, uk:`Величезний галас. Кремль сказиться`, en:`Huge buzz. The Kremlin goes ballistic`}, fx:{hype:12, popcorn:8, rage:8}},
    {t:{ru:`Попросить подтвердить письменно`, uk:`Попросити підтвердити письмово`, en:`Ask for it in writing`}, h:{ru:`Минск заинтересуется, Кремль чуть остынет. Бойцы заскучают`, uk:`Мінськ зацікавиться, Кремль трохи охолоне. Бійці занудьгують`, en:`Minsk gets interested, the Kremlin cools a bit. The men get bored`}, fx:{luka:8, rage:-2, morale:-2},
     res:{ru:`Письменно никто ничего не подтверждает. Устно, сколько угодно.`, uk:`Письмово ніхто нічого не підтверджує. Усно, скільки завгодно.`, en:`Nobody puts anything in writing. Verbally, they'll promise you the moon.`}},
   ]},

  {id:'circus', cond:S=>S.pos===1, pic:'rostov', w:2,
   title:{ru:`ЦИРК`, uk:`ЦИРК`, en:`THE CIRCUS`},
   text:{ru:`Один из ваших танков встал у входа в ростовский цирк. Администрация цирка от комментариев воздерживается.`,
         uk:`Один із ваших танків став біля входу до ростовського цирку. В українських пабліках підпис не знадобився.`,
         en:`One of your tanks parks right at the entrance of the Rostov circus. The photo needs no caption, so the internet supplies ten thousand.`},
   ch:[
    {t:{ru:`Оставить: лучший кадр дня`, uk:`Залишити: найкращий кадр дня`, en:`Leave it, best shot of the day`}, h:{ru:`Мем на весь интернет. Народ поморщится`, uk:`Мем на весь інтернет. Народ скривиться`, en:`A meme for the whole internet. People wince`}, fx:{popcorn:12, hype:5, love:-3}},
    {t:{ru:`Отогнать, пока не засмеяли`, uk:`Відігнати, поки не засміяли`, en:`Move it before it becomes a meme`}, h:{ru:`Народ и бойцы оценят. Мем всё равно будет`, uk:`Народ і бійці оцінять. Мем однаково буде`, en:`People and the men approve. The meme happens anyway`}, fx:{love:3, morale:3, popcorn:3}},
   ]},

  {id:'utkin', cond:S=>S.pos>=1 && S.hour>=6, pic:'army', w:1,
   title:{ru:`ТОТ САМЫЙ ВАГНЕР`, uk:`ТОЙ САМИЙ ВАГНЕР`, en:`THE ORIGINAL WAGNER`},
   text:{ru:`Дмитрий Уткин, в честь чьего позывного названа вся компания, впервые за годы появляется в кадре. Он молчит, и это действует сильнее любого аудио.`,
         uk:`Дмитро Уткін, чий позивний став назвою всієї контори, вперше за роки потрапляє в кадр. Мовчить, і виходить переконливіше, ніж будь-який виступ Шойгу.`,
         en:`Dmitry Utkin, the man whose call sign gave the whole company its name, appears on camera for the first time in years. He says nothing. It lands harder than any voice memo.`},
   ch:[
    {t:{ru:`Поставить его во главе колонны`, uk:`Поставити його на чолі колони`, en:`Put him at the head of the column`}, h:{ru:`Бойцы воспрянут, Кремль злее. Народ насторожится`, uk:`Бійці збадьоряться, Кремль лютіший. Народ насторожиться`, en:`Morale soars, the Kremlin angrier. People get nervous`}, fx:{morale:10, rage:8, love:-4}},
    {t:{ru:`Держать подальше от камер`, uk:`Тримати подалі від камер`, en:`Keep him away from cameras`}, h:{ru:`Народ спокойнее, бойцы чуть бодрее. Шума меньше`, uk:`Народ спокійніший, бійці трохи бадьоріші. Галасу менше`, en:`People calmer, the men a bit happier. Less buzz`}, fx:{love:3, morale:2, hype:-2}},
   ]},

  {id:'kirill', cond:S=>S.hour>=11, pic:'tv', w:2,
   title:{ru:`ПАТРИАРХ`, uk:`ПАТРІАРХ`, en:`THE PATRIARCH`},
   text:{ru:`Патриарх Кирилл призывает сплотиться вокруг власти. Обращение выходит быстрее, чем Минобороны успевает найти министра обороны.`,
         uk:`Патріарх Кирил закликає «братів» не проливати кров. Про сусідню країну, яку ті самі «брати» обстрілюють півтора року, ані слова. Тут, бачте, кров своя.`,
         en:`Patriarch Kirill urges unity and prays against "fratricide". He's had sixteen months to say that about the other war, but this time it's personal.`},
   ch:[
    {t:{ru:`Перекреститься на камеру`, uk:`Перехреститися на камеру`, en:`Cross yourself on camera`}, h:{ru:`Народ оценит, Кремль чуть остынет`, uk:`Народ оцінить, Кремль трохи охолоне`, en:`People approve, the Kremlin cools a bit`}, fx:{love:6, popcorn:4, rage:-2}},
    {t:{ru:`Напомнить, что у вас свой батюшка`, uk:`Нагадати, що у вас свій батюшка`, en:`Mention you have your own chaplain`}, h:{ru:`Шум, бойцы бодрее. Народ поморщится`, uk:`Галас, бійці бадьоріші. Народ скривиться`, en:`Buzz, morale up. People wince`}, fx:{hype:6, morale:3, love:-3}},
   ]},

  {id:'governors', cond:S=>S.hour>=12, pic:'tv', w:2,
   title:{ru:`ВЕРНОПОДДАННЫЕ`, uk:`ВІРНОПІДДАНІ`, en:`LOYALTY HOUR`},
   text:{ru:`Губернаторы один за другим публикуют почти одинаковые посты о поддержке президента. Некоторые выходят только к вечеру, когда становится понятнее, чья берёт.`,
         uk:`Губернатори один за одним постять майже однакові тексти про підтримку президента. Дехто, тільки під вечір, коли стає зрозуміло, куди дме вітер. Ctrl+C, Ctrl+V, слава кому треба.`,
         en:`Governors post near-identical loyalty statements, one after another. A few hold off until evening, waiting to see which way the wind blows.`},
   ch:[
    {t:{ru:`Составить список молчавших`, uk:`Скласти список мовчунів`, en:`Make a list of the quiet ones`}, h:{ru:`Шум в сети. Кремль злее`, uk:`Галас у мережі. Кремль лютіший`, en:`Online buzz. The Kremlin gets angrier`}, fx:{hype:8, popcorn:4, rage:5}},
    {t:{ru:`Позвонить молчавшим`, uk:`Подзвонити мовчунам`, en:`Call the quiet ones`}, h:{ru:`Народ оценит. Кремль заметит`, uk:`Народ оцінить. Кремль помітить`, en:`People approve. The Kremlin notices`}, fx:{love:4, morale:2, rage:3},
     res:{ru:`Трубку берут. Говорят шёпотом.`, uk:`Слухавку беруть. Говорять пошепки.`, en:`They pick up. They whisper.`}},
   ]},

  {id:'flightradar', cond:S=>S.hour>=13, pic:'peskov', w:2,
   title:{ru:`ПРЕЗИДЕНТ РАБОТАЕТ`, uk:`ПРЕЗИДЕНТ ПРАЦЮЄ`, en:`THE PRESIDENT IS WORKING`},
   text:{ru:`На Flightradar борт из президентского отряда берёт курс на северо-запад и пропадает с радаров. Песков сообщает, что президент работает в Кремле.`,
         uk:`На Flightradar борт президентського загону бере курс на північний захід і зникає з радарів. Пєсков запевняє: президент працює в Кремлі. Бункерний дід на роботі.`,
         en:`On Flightradar, a jet from the presidential fleet heads northwest and drops off the map. Peskov: the president is working in the Kremlin. Flightradar has its busiest day in years.`},
   ch:[
    {t:{ru:`Сказать в аудио, что президент улетел`, uk:`Сказати в аудіо, що президент полетів`, en:`Voice memo: "the president has flown"`}, h:{ru:`Огромный шум и симпатии. Кремль в ярости`, uk:`Величезний галас і симпатії. Кремль у люті`, en:`Huge buzz and sympathy. The Kremlin is furious`}, fx:{hype:10, love:4, rage:10}},
    {t:{ru:`Тактично промолчать`, uk:`Тактовно змовчати`, en:`Tactfully say nothing`}, h:{ru:`Кремль чуть остынет, Минск оценит`, uk:`Кремль трохи охолоне, Мінськ оцінить`, en:`The Kremlin cools a bit, Minsk approves`}, fx:{rage:-4, luka:4, popcorn:2}},
   ]},

  {id:'shoiguGone', cond:S=>S.hour>=12, pic:'shoigu', w:2,
   title:{ru:`ГДЕ ШОЙГУ?`, uk:`ДЕ ШОЙГУ?`, en:`WHERE'S SHOIGU?`},
   text:{ru:`Министра обороны, за которым вы едете, никто не видел с утра. Минобороны публикует бодрые сводки, без министра.`,
         uk:`Міністра оборони, по якого ви їдете, ніхто не бачив від ранку. Шойгу демонструє свою найсильнішу військову навичку, відхід на заздалегідь підготовлені позиції.`,
         en:`Nobody has seen the defense minister, the very man you're coming for, since morning. His ministry posts upbeat updates, minus the minister.`},
   ch:[
    {t:{ru:`Объявить розыск в Telegram`, uk:`Оголосити розшук у Telegram`, en:`Post a "missing person" notice`}, h:{ru:`Шум в сети. Кремль злее`, uk:`Галас у мережі. Кремль лютіший`, en:`Online buzz. The Kremlin gets angrier`}, fx:{hype:10, popcorn:6, rage:6}},
    {t:{ru:`Не отвлекаться на министра`, uk:`Не відволікатися на міністра`, en:`Ignore him, watch the road`}, h:{ru:`Бойцы собраннее, Кремль остынет. Шума меньше`, uk:`Бійці зібраніші, Кремль охолоне. Галасу менше`, en:`The men focus, the Kremlin cools. Less buzz`}, fx:{morale:3, rage:-3, hype:-3}},
   ]},

  {id:'oilDepot', cond:S=>S.pos===5 && S.dir>0, pic:'tv',
   title:{ru:`ВОРОНЕЖ «ПОД КОНТРОЛЕМ»`, uk:`ВОРОНІЖ «ПІД КОНТРОЛЕМ»`, en:`VORONEZH "UNDER CONTROL"`},
   text:{ru:`Каналы пишут, что «Вагнер» взял под контроль военные объекты Воронежа. Губернатор пишет, что всё под контролем. Дежурный по части звонит обоим и спрашивает, под чьим он контролем.`,
         uk:`Канали пишуть, що «Вагнер» узяв під контроль військові об'єкти Воронежа. Губернатор пише, що все під контролем. Черговий частини перепитує в обох, під чиїм саме. Обидва кладуть слухавку.`,
         en:`Channels report Wagner has taken control of military sites in Voronezh. The governor says everything is under control. The unit's duty officer calls both to ask whose control he's under.`},
   ch:[
    {t:{ru:`Подтвердить: Воронеж наш`, uk:`Підтвердити: Вороніж наш`, en:`Confirm: Voronezh is ours`}, h:{ru:`Шум на всю страну, бойцы воспрянут. Кремль в ярости`, uk:`Галас на всю країну, бійці збадьоряться. Кремль у люті`, en:`Nationwide buzz, morale up. The Kremlin is furious`}, fx:{hype:10, morale:4, rage:10}},
    {t:{ru:`Тихо попросить у части солярку`, uk:`Тихо попросити в частини соляру`, en:`Quietly ask the unit for diesel`}, h:{ru:`Заправимся без шума. Кремль всё равно узнает`, uk:`Заправимося без галасу. Кремль однаково дізнається`, en:`Fuel without fuss. The Kremlin finds out anyway`}, fx:{fuel:15, rage:3, hype:-2},
     res:{ru:`Дежурный выдаёт две цистерны под роспись. Расписывается за обе стороны сам.`, uk:`Черговий видає дві цистерни під підпис. Підписується за обидві сторони сам.`, en:`The duty officer signs out two tankers. He signs for both sides himself.`}},
   ]},

  {id:'excavators', cond:S=>S.pos===7 && S.dir>0, pic:'army',
   title:{ru:`КАМАЗЫ С ПЕСКОМ`, uk:`КАМАЗИ З ПІСКОМ`, en:`SAND TRUCKS`},
   text:{ru:`Поперёк трассы встали КамАЗы с песком. Водителям сказали стоять, пока не приедут танки. Танки приехали.`,
         uk:`Поперек траси стоять КамАЗи з піском. Водіям наказали стояти, доки не приїдуть танки. Танки приїхали, а що робити далі, не сказали.`,
         en:`Sand-laden dump trucks block the highway. The drivers were told to stay put until the tanks arrive. The tanks have arrived.`},
   ch:[
    {t:{ru:`Сдвинуть танками`, uk:`Зсунути танками`, en:`Shove them aside with tanks`}, h:{ru:`Быстро, бойцы бодрее. Народ поморщится, Кремль злее`, uk:`Швидко, бійці бадьоріші. Народ скривиться, Кремль лютіший`, en:`Fast, morale up. People wince, the Kremlin gets angrier`}, fx:{morale:4, rage:6, love:-5, fuel:-3}},
    {t:{ru:`Договориться с водителями`, uk:`Домовитися з водіями`, en:`Talk to the drivers`}, h:{ru:`Народ оценит. Уйдёт час`, uk:`Народ оцінить. Піде година`, en:`People like it. Costs an hour`}, fx:{love:7},
     run:()=>{ if(hourTick()) return ''; return T({ru:`Через час водители отгоняют машины. Говорят, им заплатили за простой. Обе стороны.`, uk:`За годину водії відганяють машини. Кажуть, за простій їм заплатили. Обидві сторони.`, en:`An hour later the drivers move their trucks. They say they got paid for the wait. By both sides.`}); }},
    {t:{ru:`Объехать по полям`, uk:`Об’їхати полями`, en:`Go around through the fields`}, h:{ru:`Время сбережём. Уйдёт топливо`, uk:`Час збережемо. Піде пальне`, en:`Saves time. Burns fuel`}, fx:{fuel:-12, morale:-2}},
   ]},

  {id:'ctoMoscow', cond:S=>S.pos===4 && S.dir>0, pic:'tv',
   title:{ru:`РЕЖИМ КТО`, uk:`РЕЖИМ КТО`, en:`COUNTER-TERROR REGIME`},
   text:{ru:`Воронежская область вводит режим КТО. Колонна узнаёт об этом из новостей, уже находясь в области. Губернатор просит жителей не выезжать на М4. Жители выезжают на М4 посмотреть.`,
         uk:`Воронізька область запроваджує режим КТО. Колона дізнається про це з новин, уже проїхавши пів області. Губернатор просить не виїжджати на М4. Місцеві виїжджають на М4 з телефонами, подивитися на «терористів».`,
         en:`Voronezh region declares a counter-terrorism regime. The column learns about it from the news, already deep inside the region. The governor asks residents to stay off the M4. Residents drive out to the M4 to watch.`},
   ch:[
    {t:{ru:`Не сбавлять хода`, uk:`Не збавляти ходу`, en:`Don't slow down`}, h:{ru:`Бойцы бодрее. Кремль злее, топливо уйдёт`, uk:`Бійці бадьоріші. Кремль лютіший, пальне піде`, en:`Morale up. The Kremlin angrier, fuel burned`}, fx:{morale:6, rage:8, fuel:-5}},
    {t:{ru:`Встать и дать Москве понервничать`, uk:`Стати й дати Москві понервувати`, en:`Halt and let Moscow sweat`}, h:{ru:`Кремль понервничает и остынет. Бойцы заскучают`, uk:`Кремль понервує й охолоне. Бійці занудьгують`, en:`The Kremlin sweats, then cools. The men get bored`}, fx:{hype:6, popcorn:6, rage:-3, morale:-4}},
   ]},

  {id:'ladno', cond:S=>S.pos>=8 && S.dir>0 && !S.flags.dealDone, pic:'prig',
   title:{ru:`ЛАДНО, ХВАТИТ`, uk:`ГАРАЗД, ДОСИТЬ`, en:`OK, THAT'S ENOUGH`},
   text:{ru:`До Москвы двести километров, серьёзного сопротивления нет. Можно записать аудио о том, что «может пролиться русская кровь», и развернуть колонны.`,
         uk:`До Москви двісті кілометрів, серйозного опору нема. Можна записати аудіо, що «може пролитися російська кров», і розвернути колони. Раптом з’ясовується, що кров буває шкода.`,
         en:`Two hundred kilometers to Moscow, and almost nothing in the way. You could record a voice memo about "Russian blood being spilled" and turn the columns around.`},
   ch:[
    {t:{ru:`Записать аудио, начать переговоры`, uk:`Записати аудіо, почати переговори`, en:`Record it, open negotiations`}, h:{ru:`Начнутся переговоры. Бойцы разочаруются`, uk:`Почнуться переговори. Бійці розчаруються`, en:`Talks begin. The men are let down`}, fx:{rage:-15, morale:-10, luka:10}, go:'deal'},
    {t:{ru:`«Ещё не время». Ехать дальше`, uk:`«Ще не час». Їхати далі`, en:`"Not yet." Keep going`}, h:{ru:`Бойцы и сеть в восторге. Кремль в ярости`, uk:`Бійці й мережа в захваті. Кремль у люті`, en:`The men and the internet cheer. The Kremlin is furious`}, fx:{morale:6, hype:8, rage:12}},
   ]},

  {id:'rostovCheers', cond:S=>S.pos>=2 && S.hour>=14, pic:'rostov', w:2,
   title:{ru:`РОСТОВ СКАНДИРУЕТ`, uk:`РОСТОВ СКАНДУЄ`, en:`ROSTOV CHANTS`},
   text:{ru:`Из Ростова докладывают: у штаба скандируют «Вагнер!», а полицию, которая осторожно возвращается на улицы, встречают свистом. Такого рейтинга нет ни у одной партии в Думе.`,
         uk:`З Ростова доповідають: біля штабу скандують «Вагнер!», а поліцію, що обережно повертається, зустрічають свистом. Виявляється, росіяни можуть вийти на вулицю, якщо поруч стоїть танк.`,
         en:`Word from Rostov: crowds outside HQ chant "Wagner!" and boo the police as they creep back onto the streets. No Duma party has ever polled like this.`},
   ch:[
    {t:{ru:`Оставить в Ростове гарнизон побольше`, uk:`Залишити в Ростові більший гарнізон`, en:`Leave a bigger garrison in Rostov`}, h:{ru:`Ростов полюбит нас. Минус 500 бойцов`, uk:`Ростов полюбить нас. Мінус 500 бійців`, en:`Rostov loves us. Minus 500 fighters`}, fx:{fighters:-500, love:10}},
    {t:{ru:`Подтянуть всех к колонне`, uk:`Підтягнути всіх до колони`, en:`Pull everyone up to the column`}, h:{ru:`Плюс 400 бойцов. Ростов обидится`, uk:`Плюс 400 бійців. Ростов образиться`, en:`Plus 400 fighters. Rostov feels abandoned`}, fx:{fighters:400, love:-6}},
   ]},

  {id:'medvedev', cond:S=>S.hour>=12, pic:'tv', w:2,
   title:{ru:`ЯДЕРНЫЙ ПОСТ`, uk:`ЯДЕРНИЙ ПОСТ`, en:`THE NUCLEAR POST`},
   text:{ru:`Дмитрий Медведев предупреждает: мир окажется на грани, если ядерное оружие попадёт в руки бандитов. Бойцы перечитывают пост дважды, пытаясь понять, о ком речь.`,
         uk:`Медведєв попереджає: світ опиниться на межі, якщо ядерна зброя потрапить до рук бандитів. Сусіди Росії ввічливо уточнюють, у чиїх руках вона зараз.`,
         en:`Dmitry Medvedev warns the world will be on the brink if nuclear weapons fall into the hands of bandits. Your men read it twice, trying to work out who he means.`},
   ch:[
    {t:{ru:`Ответить: «Нам нужны только два генерала»`, uk:`Відповісти: «Нам потрібні лише два генерали»`, en:`Reply: "We only want two generals"`}, h:{ru:`Шум в сети. Кремль чуть злее`, uk:`Галас у мережі. Кремль трохи лютіший`, en:`Online buzz. The Kremlin a bit angrier`}, fx:{hype:6, popcorn:6, rage:3}},
    {t:{ru:`Не комментировать`, uk:`Не коментувати`, en:`No comment`}, h:{ru:`Кремль чуть остынет. Бойцы приуныют`, uk:`Кремль трохи охолоне. Бійці скиснуть`, en:`The Kremlin cools a bit. The men sag`}, fx:{rage:-3, morale:-2}},
   ]}
);
