// ===================== Talk to advisors at every stop + Guba's portrait + mini portraits =====================
// Lyosha "Guba" is a Wagner fighter who sometimes streams; Prigozhin doesn't care about it.
// EDIT PHRASES HERE: TALK[place][who] = list of [speaker, ru, uk, en]. Speakers: p = you, g = Guba, u = Utkin, c = Guba's chat.
(function(){
const L3 = (ru, uk, en) => ({ru, uk, en});
const TUI = {
  btn:   L3(`💬 Поговорить с советниками`, `💬 Поговорити з радниками`, `💬 Talk to your advisors`),
  hdr:   L3(`ПРИВАЛ`, `ПРИВАЛ`, `HALT`),
  intro: L3(`Пока заправляют машины, есть пара минут. С кем поговорить?`, `Поки заправляють машини, є кілька хвилин. З ким поговорити?`, `The trucks are refuelling. You have a couple of minutes. Who do you talk to?`),
  guba:  L3(`Лёша «Губа», начштаба колонны`, `Льоша «Губа», начштабу колони`, `Lyosha "Guba" column chief of staff`),
  utk:   L3(`Уткин, командир, говорит мало`, `Уткін, командир, говорить мало`, `Utkin, the commander, says little`),
  utkGone: L3(`Уткина в колонне нет`, `Уткіна в колоні немає`, `Utkin isn't with the column`),
  other: L3(`Поговорить с другим`, `Поговорити з іншим`, `Talk to the other one`),
  back:  L3(`Назад к колонне`, `Назад до колони`, `Back to the column`),
  p: L3(`Вы`, `Ви`, `You`), g: L3(`Губа`, `Губа`, `Guba`), u: L3(`Уткин`, `Уткін`, `Utkin`), c: L3(`Чат`, `Чат`, `Chat`),
  live:  L3(`в эфире`, `в ефірі`, `live`),
};
const TALK = {
 camp:{
  g:[['g',`Шеф, я тут эфир подрубил. Сорок тысяч человек смотрят.`,`Шефе, я тут ефір підрубив. Сорок тисяч людей дивляться.`,`Boss, I went live. Forty thousand people watching.`],
     ['p',`Мне похуй, сколько там смотрит. Колонна готова?`,`Мені байдуже, скільки там дивиться. Колона готова?`,`I don't give a shit who's watching. Is the column ready?`],
     ['g',`Готова. Солярка, люди, сухпай. Ещё у Пельменя понос, но он едет.`,`Готова. Солярка, люди, сухпай. Ще в Пельменя пронос, але він їде.`,`Ready. Diesel, men, rations. Pelmen's got the runs, but he's coming.`],
     ['p',`Телефон убери, когда я говорю.`,`Телефон сховай, коли я говорю.`,`Put the phone away when I'm talking.`],
     ['g',`Убрал. Ну почти.`,`Сховав. Ну майже.`,`Done. Mostly.`]],
  u:[['u',`Колонна готова. До Ростова ночь пути.`,`Колона готова. До Ростова ніч дороги.`,`Column's ready. Rostov is one night out.`],
     ['p',`Что думаешь?`,`Що думаєш?`,`Thoughts?`],
     ['u',`Думать будем в Москве. Сейчас едем.`,`Думати будемо в Москві. Зараз їдемо.`,`We'll think in Moscow. Now we drive.`],
     ['u',`И скажи Губе, пусть каску наденет, долбоёб.`,`І скажи Губі, хай каску вдягне, бовдур.`,`And tell Guba to wear a fucking helmet.`],
     ['g',`Не налезает на башню, Дмитрий Валерьевич.`,`Не налазить на башту, Дмитре Валерійовичу.`,`Won't fit over the hair, sir.`]]},
 rostov:{
  g:[['g',`Генералы в штабе чай предлагают. Евкуров даже печенье нашёл.`,`Генерали в штабі чай пропонують. Євкуров навіть печиво знайшов.`,`The generals offered tea. Yevkurov even found biscuits.`],
     ['p',`Печенье. Мы штаб округа взяли, а он печенье.`,`Печиво. Ми штаб округу взяли, а він печиво.`,`Biscuits. We took the district HQ and he's offering biscuits.`],
     ['g',`Так а что ему ещё делать? Сидит, улыбается, как будто мы проверка из Москвы.`,`А що йому ще робити? Сидить, усміхається, ніби ми перевірка з Москви.`,`What else can he do? He sits there smiling like we're an inspection from Moscow.`],
     ['p',`Так и есть. Только проверять будем по-своему.`,`Так і є. Тільки перевірятимемо по-своєму.`,`We are. We just inspect differently.`]],
  u:[['u',`Город взяли без выстрела. Мне это не нравится.`,`Місто взяли без пострілу. Мені це не подобається.`,`We took the city without a shot. I don't like it.`],
     ['p',`Почему?`,`Чому?`,`Why?`],
     ['u',`Раз так легко пустили, значит, ждут дальше.`,`Якщо так легко пустили, значить, чекають далі.`,`If they let us in this easy, they're waiting further up.`],
     ['u',`Заправляйся и не задерживайся. Нехуй тут чай пить.`,`Заправляйся й не затримуйся. Нема чого тут чаї ганяти.`,`Refuel and move. No fucking tea parties.`]]},
 shakhty:{
  g:[['g',`Шахты. Ни гарнизона, ни заправки. Даже ментов нет.`,`Шахти. Ні гарнізону, ні заправки. Навіть ментів немає.`,`Shakhty. No garrison, no fuel. Not even cops.`],
     ['p',`Где все?`,`Де всі?`,`Where is everyone?`],
     ['g',`В шахте, наверное. Самое безопасное место в стране сегодня.`,`У шахті, мабуть. Найбезпечніше місце в країні сьогодні.`,`Down the mine, probably. Safest place in the country today.`],
     ['p',`Оставим тут людей. Дорогу назад держать.`,`Лишимо тут людей. Дорогу назад тримати.`,`Leave men here. Hold the road back.`],
     ['g',`Понял. Сейчас найду, кто меньше всех ноет. Ихи-хяхя, это будет долго.`,`Зрозумів. Зараз знайду, хто найменше ниє. Іхі-хяхя, це буде довго.`,`Got it. I'll find whoever whines least. Ihi-hyahya, this'll take a while.`]],
  u:[['u',`Тут тихо. Оставим заслон, дорога домой будет наша.`,`Тут тихо. Лишимо заслін, дорога додому буде наша.`,`Quiet here. Leave a rear guard and the road home stays ours.`],
     ['p',`Думаешь, придётся возвращаться?`,`Думаєш, доведеться повертатися?`,`You think we'll have to go back?`],
     ['u',`Я тридцать лет так думаю. Иногда не приходится.`,`Я тридцять років так думаю. Іноді не доводиться.`,`I've thought so for thirty years. Sometimes we don't.`]]},
 kamensk:{
  g:[['g',`Шеф, нас по федеральному показывают. Подпись «мятежники».`,`Шефе, нас по федеральному показують. Підпис «заколотники».`,`Boss, we're on state TV. Caption says "mutineers".`],
     ['p',`Пусть показывают. Мне их телевизор до пизды.`,`Хай показують. Мені їхній телевізор до одного місця.`,`Let them. I don't give a fuck about their TV.`],
     ['g',`Мама из Новокузнецка звонила. Спрашивает, я там или не я.`,`Мама з Новокузнецька дзвонила. Питає, я там чи не я.`,`My mum called from Novokuznetsk. Asking if that's me.`],
     ['p',`И что ты сказал?`,`І що ти сказав?`,`And what did you say?`],
     ['g',`Сказал, не я. Она не поверила: «Башню твою издалека видно».`,`Сказав, не я. Вона не повірила: «Башту твою здалеку видно».`,`Said it's not me. She didn't buy it: "I'd know that hair anywhere."`]],
  u:[['u',`Нефтебаза. Заправляемся под завязку.`,`Нафтобаза. Заправляємося під зав'язку.`,`Fuel depot. Fill everything.`],
     ['p',`Охраны нет?`,`Охорони немає?`,`No guards?`],
     ['u',`Охрана съебалась домой. Правильная охрана.`,`Охорона змилася додому. Правильна охорона.`,`The guards fucked off home. Sensible guards.`]]},
 boguchar:{
  g:[['g',`Богучар, военный городок. Солдатики у забора стоят, машут.`,`Богучар, військове містечко. Солдатики біля паркану стоять, махають.`,`Boguchar, army town. Conscripts by the fence, waving.`],
     ['p',`Машут или целятся?`,`Махають чи ціляться?`,`Waving or aiming?`],
     ['g',`Машут. Целиться им нечем, оружие под замком, а ключ у прапора, а прапор в запое.`,`Махають. Цілитися нема з чого: зброя під замком, ключ у прапорщика, а прапорщик у запої.`,`Waving. Nothing to aim with: guns are locked up, the key's with the warrant officer, and he's on a bender.`],
     ['p',`Узнай, на чьей они стороне.`,`Дізнайся, на чиєму вони боці.`,`Find out whose side they're on.`],
     ['g',`Узнал. На стороне обеда.`,`Дізнався. На боці обіду.`,`Asked. They're on the side of lunch.`]],
  u:[['u',`Гарнизон в казармах. Приказа стрелять у них нет.`,`Гарнізон у казармах. Наказу стріляти в них немає.`,`Garrison's in the barracks. No order to shoot.`],
     ['p',`А будет?`,`А буде?`,`Will there be?`],
     ['u',`Будет, узнаем первыми. Обычно через окно.`,`Буде, дізнаємося першими. Зазвичай через вікно.`,`If there is, we'll know first. Usually through a window.`]]},
 voronezh:{
  g:[['g',`Шеф, вертушки над головой. Две, может, три.`,`Шефе, вертушки над головою. Дві, може, три.`,`Boss, choppers overhead. Two, maybe three.`],
     ['p',`Вижу. И телефон свой убери, тебя с лампой из космоса видно.`,`Бачу. І телефон свій сховай, тебе з лампою з космосу видно.`,`I can see. And put the phone away, they can see your ring light from orbit.`],
     ['g',`Да лампа выключена. Это нефтебаза горит.`,`Та лампа вимкнена. Це нафтобаза горить.`,`The light's off. That's the oil depot burning.`],
     ['p',`Сами подожгли?`,`Самі підпалили?`,`Did they torch it themselves?`],
     ['g',`Сами. Чтобы нам не досталось. Охуенная стратегия: сжечь своё, лишь бы чужим не было.`,`Самі. Щоб нам не дісталося. Блискуча стратегія: спалити своє, аби чужим не було.`,`Themselves. So we wouldn't get it. Brilliant fucking strategy: burn your own stuff so the enemy can't have it.`]],
  u:[['u',`Вертолёты. Это уже не разговоры, это работа.`,`Гелікоптери. Це вже не розмови, це робота.`,`Helicopters. That's not talk any more, that's work.`],
     ['p',`Отобьёмся?`,`Відіб'ємося?`,`Can we fight them off?`],
     ['u',`Есть ПЗРК, отобьёмся. Нет, поедем быстрее. Тоже способ.`,`Є ПЗРК, відіб'ємося. Немає, поїдемо швидше. Теж спосіб.`,`With MANPADS, yes. Without, we drive faster. Also a method.`]]},
 lipetsk:{
  g:[['g',`Они экскаватором перекопали свою же трассу. Свою, блядь, трассу.`,`Вони екскаватором розкопали власну трасу. Власну трасу. Ну, це в них національне.`,`They dug up their own highway with an excavator. Their own fucking highway.`],
     ['p',`Объедем?`,`Об'їдемо?`,`Can we get around?`],
     ['g',`Объедем. По полю. Фермер уже бежит, кричит про урожай.`,`Об'їдемо. Полем. Фермер уже біжить, кричить про врожай.`,`Through a field. The farmer's already running over, yelling about his crop.`],
     ['p',`Заплати ему.`,`Заплати йому.`,`Pay him.`],
     ['g',`Заплатил. Теперь кричит, что мало.`,`Заплатив. Тепер кричить, що мало.`,`Did. Now he's yelling it's not enough.`]],
  u:[['u',`Ямы на дороге, значит, боятся. Это хорошо.`,`Ями на дорозі, значить, бояться. Це добре.`,`Holes in the road mean they're scared. Good.`],
     ['p',`А плохое?`,`А погане?`,`And the bad news?`],
     ['u',`У них есть время копать.`,`У них є час копати.`,`They've got time to dig.`]]},
 elets:{
  g:[['g',`Елец. Собор красивый. Сфоткаю.`,`Єлець. Собор гарний. Сфоткаю.`,`Yelets. Nice cathedral. Taking a picture.`],
     ['p',`До Москвы сколько?`,`До Москви скільки?`,`How far to Moscow?`],
     ['g',`Около четырёхсот. Если по дороге никто не обосрётся, к ночи будем.`,`Близько чотирьохсот. Якщо по дорозі ніхто не обробиться, до ночі будемо.`,`About four hundred. If nobody shits himself on the way, we're there by night.`],
     ['p',`Кто-нибудь обосрётся.`,`Хтось обробиться.`,`Somebody will.`],
     ['g',`Ну да. Всегда кто-нибудь обсирается.`,`Ну так. Завжди хтось обробляється.`,`Yeah. Somebody always does.`]],
  u:[['u',`Чем ближе к Москве, тем тише. Не люблю тишину.`,`Що ближче до Москви, то тихіше. Не люблю тиші.`,`The closer to Moscow, the quieter. I don't like quiet.`],
     ['p',`Засада?`,`Засідка?`,`An ambush?`],
     ['u',`Может быть. А может, все просто ждут, чем кончится.`,`Може бути. А може, всі просто чекають, чим скінчиться.`,`Maybe. Or everyone's just waiting to see how it ends.`]]},
 tula:{
  g:[['g',`Тула. Пацаны пряников купили, жрут прямо на броне.`,`Тула. Пацани пряників купили, жеруть просто на броні.`,`Tula. The lads bought gingerbread and are eating it on the tanks.`],
     ['p',`Пусть жрут. Последний нормальный город перед Москвой.`,`Хай жеруть. Останнє нормальне місто перед Москвою.`,`Let them. Last decent town before Moscow.`],
     ['g',`Дюмин звонил. Говорит: давайте поговорим как люди.`,`Дюмін дзвонив. Каже: давайте поговоримо як люди.`,`Dyumin called. Says let's talk like human beings.`],
     ['p',`И что ты ответил?`,`І що ти відповів?`,`What did you say?`],
     ['g',`Сказал, что люди тут мы, а он охранник Пал Лаича. И бросил трубку.`,`Сказав, що люди тут ми, а він охоронець Пал Лаіча. І кинув слухавку.`,`Said we're the human beings here and he's Pal Laich's bodyguard. He hung up.`]],
  u:[['u',`Тут Дюмин. Говорят, сам когда-то охранял мистера П.`,`Тут Дюмін. Кажуть, колись сам охороняв містера П.`,`Dyumin's governor here. Used to guard Mr. P personally, they say.`],
     ['p',`Будет стрелять?`,`Стрілятиме?`,`Will he shoot?`],
     ['u',`Будет звонить. Он из тех, кто сначала звонит.`,`Дзвонитиме. Він із тих, хто спершу дзвонить.`,`He'll call. He's the calling-first type.`]]},
 km200:{
  g:[['g',`Двести километров до Москвы. Пацаны притихли.`,`Двісті кілометрів до Москви. Пацани притихли.`,`Two hundred kilometres to Moscow. The lads have gone quiet.`],
     ['p',`Ссут?`,`Бояться?`,`Scared shitless?`],
     ['g',`Не ссут. Считают. Сколько их, сколько нас, сколько до Красной площади.`,`Не бояться. Рахують. Скільки їх, скільки нас, скільки до Червоної площі.`,`Not scared. Counting. How many of them, how many of us, how far to Red Square.`],
     ['p',`И сколько выходит?`,`І скільки виходить?`,`And what's the answer?`],
     ['g',`Выходит, что нам пиздец. Но едем.`,`Виходить, що нам капець. Але їдемо.`,`Answer is we're fucked. But we're going.`]],
  u:[['u',`Двести километров. Дальше без поворотов.`,`Двісті кілометрів. Далі без поворотів.`,`Two hundred kilometres. No turns after this.`],
     ['p',`Ты бы поехал?`,`Ти б поїхав?`,`Would you go?`],
     ['u',`Я бы поехал вчера. Но решать тебе.`,`Я б поїхав учора. Але вирішувати тобі.`,`I'd have gone yesterday. Your call.`]]},
 moscow:{
  g:[['g',`Это МКАД, шеф.`,`Це МКАД, шефе.`,`That's the ring road, boss.`],
     ['p',`Вижу.`,`Бачу.`,`I can see that.`],
     ['g',`Я десять лет хотел в Москву переехать. Не так себе это представлял.`,`Я десять років хотів до Москви переїхати. Не так це собі уявляв.`,`I wanted to move to Moscow for ten years. Didn't picture it like this.`],
     ['p',`Никто не представлял.`,`Ніхто не уявляв.`,`Nobody did.`]],
  u:[['u',`Дальше город. В городе другая война.`,`Далі місто. У місті інша війна.`,`Past this is the city. Cities are a different war.`],
     ['p',`Справимся?`,`Впораємося?`,`Can we handle it?`],
     ['u',`С армией, да. С городом никто не справлялся.`,`З армією, так. З містом ніхто не впорався.`,`An army, yes. Nobody's ever handled a city.`]]},
 back:{
  g:[['g',`Ранавэй, шеф. Колонна развернулась.`,`Ранавей, шефе. Колона розвернулася.`,`Runaway, boss. The column's turned round.`],
     ['p',`Ещё раз скажешь «ранавэй», пойдёшь пешком.`,`Ще раз скажеш «ранавей», підеш пішки.`,`Say "runaway" one more time and you're walking.`],
     ['g',`Понял. Тактический манёвр.`,`Зрозумів. Тактичний маневр.`,`Got it. Tactical manoeuvre.`],
     ['p',`Вот так.`,`Отак.`,`That's it.`],
     ['g',`Бойцы, правда, спрашивают, нахуя тогда ехали.`,`Бійці, щоправда, питають, нащо тоді їхали.`,`The lads are asking what the fuck we came for, though.`]],
  u:[['u',`Назад ехать опаснее, чем вперёд. Нас уже ждут.`,`Назад їхати небезпечніше, ніж уперед. На нас уже чекають.`,`Going back is more dangerous than going forward. They're waiting.`],
     ['p',`Что делать?`,`Що робити?`,`What do we do?`],
     ['u',`Не вставать там, где уже стояли.`,`Не ставати там, де вже стояли.`,`Never stop where we stopped before.`]]},
 stand:{
  g:[['g',`Держим город, шеф. Мешков с песком не хватает.`,`Тримаємо місто, шефе. Мішків із піском не вистачає.`,`Holding the city, boss. Short on sandbags.`],
     ['p',`Нахуй мешки. Ставь «Уралы» поперёк.`,`До біса мішки. Став «Урали» впоперек.`,`Fuck the sandbags. Park the trucks across the road.`],
     ['g',`Поставил. Местные пришли фоткаться на фоне.`,`Поставив. Місцеві прийшли фоткатися на тлі.`,`Done. Locals turned up to take selfies with them.`],
     ['p',`Гони их.`,`Жени їх.`,`Chase them off.`],
     ['g',`Гоню. Они чай принесли. Как их гнать, они ж с чаем.`,`Жену. Вони чай принесли. Як їх гнати, вони ж із чаєм.`,`Trying. They brought tea. How do you chase off people with tea?`]],
  u:[['u',`Город держится, пока люди верят, что держится.`,`Місто тримається, поки люди вірять, що тримається.`,`A city holds as long as people believe it holds.`],
     ['p',`А потом?`,`А потім?`,`And then?`],
     ['u',`А потом, пока у врага не кончится терпение. Наше длиннее.`,`А потім, поки ворогові не урветься терпець. Наш довший.`,`Then until the enemy runs out of patience. Ours lasts longer.`]]},
 msk:{
  g:[['g',`Шеф, Песков по телику говорит, что ситуация под контролем.`,`Шефе, Пєсков по телевізору каже, що ситуація під контролем.`,`Boss, Peskov's on TV saying the situation is under control.`],
     ['p',`Под чьим?`,`Під чиїм?`,`Whose?`],
     ['g',`Не уточнил. Ихи-хяхя.`,`Не уточнив. Іхі-хяхя.`,`He didn't specify. Ihi-hyahya.`],
     ['p',`Не время ржать.`,`Не час іржати.`,`Not the time to laugh.`],
     ['g',`А когда ещё? Потом, может, уже не придётся.`,`А коли ще? Потім, може, вже не доведеться.`,`When else? Might not get another chance.`]],
  u:[['u',`Каждый квартал с боем. Не гони людей.`,`Кожен квартал з боєм. Не жени людей.`,`Every block is a fight. Don't rush the men.`],
     ['p',`Время уходит.`,`Час спливає.`,`We're running out of time.`],
     ['u',`Время всегда уходит. Береги людей.`,`Час завжди спливає. Бережи людей.`,`Time always runs out. Look after the men.`]]},
};
window.TALK = TALK;

// ---------- Guba portrait: pixel art, Wagner multicam, phone live, ring light ----------
function drawGuba(){
  const c = document.createElement('canvas'); c.width = 64; c.height = 80; const g = c.getContext('2d');
  const R = (x,y,w,h,col) => { g.fillStyle = col; g.fillRect(x,y,w,h); };
  // background: dark tent + ring light
  for(let y=0;y<80;y++) R(0,y,64,1, `rgb(${22+y/6|0},${24+y/7|0},${20+y/8|0})`);
  g.strokeStyle = 'rgba(255,248,220,.85)'; g.lineWidth = 2.2; g.beginPath(); g.arc(32,26,25,0,7); g.stroke();
  g.strokeStyle = 'rgba(255,248,220,.18)'; g.lineWidth = 6; g.beginPath(); g.arc(32,26,25,0,7); g.stroke();
  // shoulders: multicam jacket
  g.fillStyle = '#7d7050'; g.beginPath(); g.moveTo(2,80); g.lineTo(6,58); g.quadraticCurveTo(32,48,58,58); g.lineTo(62,80); g.fill();
  const camo = ['#5c5238','#9a8c62','#4c5636','#6f6446','#b0a172'];
  let sd = 7; const rnd = () => (sd = (sd*9301+49297)%233280)/233280;
  for(let i=0;i<70;i++){ const x = 3+rnd()*58|0, y = 55+rnd()*25|0; if(y < 58-Math.abs(x-32)/8) continue; R(x,y,2+(rnd()*3|0),1+(rnd()*2|0), camo[i%5]); }
  // collar + chest rig straps
  R(24,52,16,4,'#5c5238'); R(18,58,4,22,'#3a3424'); R(42,58,4,22,'#3a3424'); R(18,66,28,3,'#3a3424');
  // Wagner patch (left chest): black disc, light skull hint
  R(10,61,7,7,'#111'); R(12,62,3,3,'#d8d0b8'); R(12,65,1,1,'#d8d0b8'); R(14,65,1,1,'#d8d0b8');
  // neck
  R(27,44,10,9,'#c48e6a'); R(27,50,10,2,'#a87656');
  // face
  g.fillStyle = '#d9a07c'; g.beginPath(); g.ellipse(32,33,11,13,0,0,7); g.fill();
  R(21,33,2,5,'#c48e6a'); R(41,33,2,5,'#c48e6a'); R(23,40,18,5,'#c99272');
  // stubble / beard
  g.fillStyle = 'rgba(70,48,34,.55)'; g.beginPath(); g.ellipse(32,41,9,5,0,0,Math.PI); g.fill(); R(26,38,12,1,'rgba(70,48,34,.35)');
  // the tower: tall swept-up hair
  g.fillStyle = '#3a281c'; g.beginPath(); g.moveTo(20,30); g.quadraticCurveTo(17,10,28,4); g.quadraticCurveTo(40,-1,45,9); g.quadraticCurveTo(46,20,44,30); g.lineTo(42,24); g.quadraticCurveTo(32,19,22,25); g.closePath(); g.fill();
  g.fillStyle = '#5b4130'; g.beginPath(); g.moveTo(25,20); g.quadraticCurveTo(26,8,34,6); g.quadraticCurveTo(29,11,28,20); g.fill();
  R(36,7,4,1,'#6c4e3a'); R(31,12,3,1,'#6c4e3a');
  // brows, eyes (one squinting, ironic), nose, smirk
  R(25,28,6,1,'#3a281c'); R(34,27,6,1,'#3a281c');
  R(26,31,4,2,'#f2ead8'); R(27,31,2,2,'#2a1e16'); R(35,31,4,1,'#2a1e16'); R(35,32,4,1,'#b97e5e');
  R(31,33,2,4,'#c48e6a'); R(30,37,4,1,'#b07454');
  R(28,40,7,1,'#7a3e30'); R(35,39,1,1,'#7a3e30');
  // headset: band over hair, cup, mic
  R(19,29,3,8,'#1a1a1a'); R(42,29,3,8,'#1a1a1a'); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.5; g.beginPath(); g.arc(32,30,12,Math.PI*1.05,Math.PI*1.95); g.stroke();
  R(22,37,1,4,'#1a1a1a'); R(22,41,5,1,'#1a1a1a'); R(27,40,2,2,'#333');
  // hand + phone (right side), red LIVE dot
  R(44,64,10,10,'#c99272'); R(43,67,2,6,'#b07454');
  R(45,48,11,18,'#111'); R(46,49,9,15,'#2c64b8'); R(47,50,3,2,'#e0281e'); R(51,50,3,1,'#f0f0f0');
  R(47,54,7,1,'#9cc4ff'); R(47,57,5,1,'#9cc4ff'); R(47,60,6,1,'#9cc4ff');
  R(44,63,12,2,'#c99272');
  return c.toDataURL('image/png');
}
try { if(typeof PORTRAITS!=='undefined' && !PORTRAITS.guba) PORTRAITS.guba = drawGuba(); } catch(e){ console.warn('guba portrait', e); }

// ---------- helpers ----------
const utkHere = () => !(S.flags && S.flags.utGone && !S.flags.utBack);
function place(){ if(S.msk) return 'msk'; if(S.ch2) return 'stand'; if(S.dir<0) return 'back'; return ROUTE[S.pos].id; }
const viewers = () => { const n = Math.round(4000 + (S.hype||0)*1100 + (S.pos||0)*2500); return n>=1000 ? (n/1000).toFixed(1).replace('.0','')+'k' : n; };
const pic = k => (typeof PORTRAITS!=='undefined' && PORTRAITS[k]) ? PORTRAITS[k] : null;
function lineText(arr){ const li = LANG==='uk'?2:LANG==='en'?3:1; return arr.map(r=>`${T(TUI[r[0]])}: ${r[li]}`).join('\n'); }

function openTalk(){
  const key = place(), d = TALK[key] || TALK.camp;
  present({pic:'guba', scene: S.ch2||S.msk ? 'hq' : 'road', time: clockStr(S.hour)+' · '+T(ROUTE[S.pos].nm).toUpperCase(), title:T(TUI.hdr), text:T(TUI.intro),
    buttons:[ {html:`<b>${T(TUI.guba)}</b>`, fn:()=>talkWith('g')},
              utkHere() ? {html:`<b>${T(TUI.utk)}</b>`, fn:()=>talkWith('u')} : {html:`<span style="opacity:.5">${T(TUI.utkGone)}</span>`, fn:()=>{}},
              {html:T(TUI.back), fn:closeTalk} ]});
}
function talkWith(who){
  const key = place(), d = (TALK[key] || TALK.camp)[who]; S.flags['talk_'+who+'_'+key+'_'+S.pos] = 1;
  const other = who==='g' ? 'u' : 'g', btns = [];
  if(other==='g' || utkHere()) btns.push({html:T(TUI.other), fn:()=>talkWith(other)});
  btns.push({html:T(TUI.back), fn:closeTalk});
  present({pic: who==='g' ? 'guba' : (pic('utkin')?'utkin':'army'), scene: S.ch2||S.msk ? 'hq' : 'road', time: clockStr(S.hour)+' · '+T(ROUTE[S.pos].nm).toUpperCase(),
    title: who==='g' ? T(UI.shtil).toUpperCase() : T(TUI.u).toUpperCase(), text: lineText(d), buttons: btns});
}
function closeTalk(){ show('game'); render(); }
window.openTalk = openTalk;

// ---------- render: mini portraits, LIVE badge, talk button ----------
const _render = render;
render = function(){
  const r = _render.apply(this, arguments);
  try {
    if(window.__autoplay || S.end) return r;
    const A = document.getElementById('actions'); if(!A) return r;
    const gN = T(UI.shtil), uN = T(TUI.u), gp = pic('guba'), up = pic('utkin'), pp = pic('prig');
    A.querySelectorAll('.adv').forEach(el => {
      if(el.querySelector('.advp')) return;
      const b = el.querySelector('b'), who = el.classList.contains('utk') ? 'u' : el.classList.contains('th') ? 'p' : (b && b.textContent.indexOf(gN)===0 ? 'g' : null);
      const src = who==='g' ? gp : who==='u' ? up : who==='p' ? pp : null; if(!src) return;
      const im = document.createElement('img'); im.className = 'advp'; im.src = src; el.prepend(im); el.classList.add('hasp');
    });
    if(!A.querySelector('.talk-btn')){
      const btn = document.createElement('button'); btn.className = 'talk-btn'; btn.textContent = T(TUI.btn); btn.onclick = openTalk;
      const advs = A.querySelectorAll('.adv'); const last = advs[advs.length-1];
      if(last) last.after(btn); else A.prepend(btn);
    }
  } catch(e){ console.warn('talk', e); }
  return r;
};
})();
