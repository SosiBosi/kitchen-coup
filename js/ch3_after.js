// ===================== CHAPTER 3: «Утро после» / «Ранок після» / "The Morning After" =====================
// After any ending where Prigozhin is alive and free, the ending screen gets a «Что дальше →» button.
// Three branches: 'deal' (guarantees, Belarus, MoD, Africa), 'city' (a besieged "people's republic"),
// 'moscow' (running the country for a week). Own scene graph CH3, state S.ch3, own stats.
// Hooks wrapped: finish (adds the button), nextEvent + render (show the current ch3 scene), fillWhy (ch3 numbers).
// Load after v6.js. Edits no other file.
(function(){
if(typeof ENDINGS==='undefined' || typeof present!=='function' || typeof finish!=='function') return;

Object.assign(UI, {
  ch3Btn: tx(`Что дальше →`, `Що далі →`, `What's next →`),
  ch3BtnH:tx(`Глава 3: утро после`, `Розділ 3: ранок після`, `Chapter 3: The Morning After`),
  ch3Tag: tx(`ГЛАВА 3`, `РОЗДІЛ 3`, `CHAPTER 3`),
  ch3Day: tx(`ДЕНЬ`, `ДЕНЬ`, `DAY`),
  ch3Log: tx(`Глава 3`, `Розділ 3`, `Chapter 3`),
});

// ---- chapter stats ----
const ST = {
  gu:{n:tx(`Гарантии`,`Гарантії`,`Guarantees`), up:tx(`гарантии крепче`,`гарантії міцніші`,`guarantees firm up`), dn:tx(`гарантии тают`,`гарантії тануть`,`guarantees wobble`)},
  mo:{n:tx(`Деньги`,`Гроші`,`Money`), up:tx(`деньги`,`гроші`,`cash in`), dn:tx(`расходы`,`витрати`,`cash out`)},
  se:{n:tx(`Охрана`,`Охорона`,`Security`), up:tx(`охрана надёжнее`,`охорона надійніша`,`security tighter`), dn:tx(`охрана слабеет`,`охорона слабшає`,`security slips`)},
  tl:{n:tx(`Батька`,`Батька`,`Lukashenko`), up:tx(`Батька доволен`,`Батька задоволений`,`Lukashenko pleased`), dn:tx(`Батька обижен`,`Батька ображений`,`Lukashenko sulks`)},
  pp:{n:tx(`Народ`,`Народ`,`People`), up:tx(`народ за нас`,`народ за нас`,`people love it`), dn:tx(`народ остывает`,`народ холоне`,`people cool off`)},
  mn:{n:tx(`Бойцы`,`Бійці`,`Fighters`), up:tx(`бойцы`,`бійці`,`fighters`), dn:tx(`потеряем людей`,`втратимо людей`,`we lose men`)},
};
const KEYS = ['gu','mo','se','tl','pp','mn'];
const cl = v => clamp(Math.round(v), 0, 100);
function ch3Apply(fx){ const C = S.ch3; if(!fx || !C) return;
  for(const k of KEYS) if(fx[k]){ C[k] = k==='mn' ? Math.max(0, Math.round(C[k] + fx[k])) : cl(C[k] + fx[k]); } }
function ch3Fx(fx){ if(!fx) return '';
  return KEYS.filter(k=>fx[k]).map(k=>{ const v = fx[k], big = k==='mn' ? Math.abs(v)>=800 : Math.abs(v)>=15;
    return `<b class="${v>0?'up':'dn'}">${big && k!=='mn' ? T(BIGW) : ''}${T(v>0?ST[k].up:ST[k].dn)}${k==='mn' ? ' '+(v>0?'+':'−')+fmt(Math.abs(v)) : ''}</b>`; }).join(' · '); }
function ch3Stats(){ const C = S.ch3; return KEYS.map(k=>T(ST[k].n)+' '+(k==='mn'?fmt(C[k]):C[k])).join(' · '); }
const cityName = () => { const C = S && S.ch3; const i = C && C.city!=null ? C.city : (S ? S.pos : 1); return ROUTE[i] ? T(ROUTE[i].nm) : ''; };

// ---- which ending leads where ----
const ROUTE3 = {akhmatbeat:'deal', belarus:'deal', justice:'deal', dayoff:'deal', swan:'deal', escape:'deal', akhmat:'deal',
  standwon:'city', fortress:'city', people:'moscow', coup:'moscow'};
const START = {deal:'a_start', city:'b_start', moscow:'c_start'};
function ch3Branch(id){ if(id==='africa') return null; const E = ENDINGS[id]; if(!E || E.ch3end || E.ch3===false || E.tier==='lose') return null;
  if(START[E.ch3]) return E.ch3; if(ROUTE3[id]) return ROUTE3[id];
  if(!['win','neu','secret'].includes(E.tier)) return null;                 // fallback for endings added by other files
  if(S && S.ch2) return 'city';
  if(S && S.pos>=ROUTE.length-1 && S.dir>0 && E.tier==='win') return 'moscow';
  return 'deal'; }

// one-sentence opening, by the ending you came from
const INTRO = {
  akhmatbeat:tx(`«Ахмат» уехал снимать победу в другом месте, а у вас осталась настоящая победа и ни одного плана.`,
                `«Ахмат» поїхав знімати перемогу деінде, а у вас лишилася справжня перемога й жодного плану.`,
                `Akhmat has left to film its victory somewhere else, leaving you with an actual victory and no plan.`),
  belarus:   tx(`Колонна ушла, Ростов помахал вслед, уголовное дело закрывают.`,
                `Колона пішла, Ростов помахав услід, кримінальну справу закривають так само швидко, як відкрили.`,
                `The column is gone, Rostov waved goodbye, the criminal case is being dropped.`),
  justice:   tx(`Шойгу и Герасимов ушли «по здоровью», и теперь победу надо как-то пережить.`,
                `Шойгу і Герасимов пішли «за станом здоров'я», і тепер перемогу треба якось пережити.`,
                `Shoigu and Gerasimov have resigned "for health reasons", and now you have to survive having won.`),
  africa:    tx(`Пока парик сушится на веранде, из Москвы звонят: гарантии всё-таки надо оформить.`,
                `Поки перука сохне на веранді, з Москви дзвонять: гарантії все-таки треба оформити.`,
                `While the wig dries on the veranda, Moscow calls: the guarantees still need paperwork.`),
  dayoff:    tx(`Москва отдохнула, колонна развернулась, и все делают вид, что так и планировали.`,
                `Москва відпочила, колона розвернулася, і всі вдають, що так і планували.`,
                `Moscow had its day off, the column turned around, and everyone is pretending this was the plan.`),
  swan:      tx(`Балет закончился, и страна наконец вспомнила, что вы существуете.`,
                `Балет скінчився, і країна нарешті згадала, що ви існуєте.`,
                `The ballet is over, and the country finally remembers you exist.`),
  escape:    tx(`Вас видели в трёх странах сразу; пора определиться хотя бы с одной.`,
                `Вас бачили в трьох країнах одночасно; час визначитися хоча б з однією.`,
                `You've been sighted in three countries at once; time to pick one.`),
  akhmat:    tx(`«Ахмат» снял свои три дубля, а вы, как выяснилось, всё ещё на свободе.`,
                `«Ахмат» зняв свої три дублі, а ви, як з'ясувалося, досі на волі.`,
                `Akhmat got its three takes, and it turns out you're still a free man.`),
  standwon:  tx(`Город устоял, Кремль просит неделю «без телевидения», и эту неделю город ваш.`,
                `Місто вистояло, Кремль просить тиждень «без телебачення», і цей тиждень місто ваше.`,
                `The town held. The Kremlin asks for a week "without TV", and for that week the town is yours.`),
  fortress:  tx(`Флаг на штабе висит третий день, и республике пора на что-то жить.`,
                `Прапор на штабі висить третій день, і республіці час на щось жити.`,
                `The flag has been up over the HQ for three days, and the republic needs to start paying its bills.`),
  people:    tx(`Генералы позвонили, Кремль признал, что всегда вас уважал, и теперь он ваш.`,
                `Генерали подзвонили, Кремль визнав, що завжди вас поважав, і тепер він ваш.`,
                `The generals called, the Kremlin admitted it always respected you, and now it's yours.`),
  coup:      tx(`Задержание длилось до утра: охрана так и не нашла, кто подписал приказ, и отпустила вас обратно в Кремль.`,
                `Затримання тривало до ранку: охорона так і не знайшла, хто підписав наказ, і відпустила вас назад у Кремль.`,
                `The detention lasted until morning: the guards never found who signed the order and let you back into the Kremlin.`),
  _:         tx(`Утро после. Вы живы, свободны и не очень понимаете, что с этим делать.`,
                `Ранок після. Ви живі, на волі й не дуже розумієте, що з цим робити.`,
                `The morning after. You're alive, free, and not sure what to do with that.`),
};

// ===================== SCENES =====================
// {d: day, pic, scene, title, text, ch:[{t, h, fx, go|go(C,S), end|end(C,S), need(C,S), idle}]}
const CH3 = {
// ---------------- DEAL ----------------
a_start:{d:1, pic:'prig@phone', scene:'road', title:tx(`УТРО ПОСЛЕ`,`РАНОК ПІСЛЯ`,`THE MORNING AFTER`),
  text:tx(`Гарантии пока существуют в пересказе Пескова. Уткин хочет бумагу. Губа хочет выспаться.`,
          `Гарантії поки існують у переказі Пєскова, у росії це найвища форма юридичної сили. Уткін хоче папір. Губа хоче виспатися.`,
          `Your guarantees currently exist as Peskov paraphrasing Mr. P. Utkin wants it in writing. Guba wants a nap.`),
  ch:[{t:tx(`Лететь в Минск: гарантии через Батьку`,`Летіти до Мінська: гарантії через Батьку`,`Fly to Minsk: guarantees via Lukashenko`),
       h:tx(`Лукашенко обещал, пусть и отвечает`,`Лукашенко обіцяв, хай і відповідає`,`Lukashenko promised, so he can vouch`), fx:{tl:10}, go:'a_minsk'},
      {t:tx(`Записать голосовое на 11 минут`,`Записати голосове на 11 хвилин`,`Record an 11-minute voice note`),
       h:tx(`Объяснить стране, что это был не мятеж`,`Пояснити країні, що це був не заколот`,`Explain to the nation it wasn't a mutiny`), fx:{pp:10, gu:-5}, go:'a_audio'},
      {t:tx(`Ехать в Москву самому`,`Їхати до Москви особисто`,`Go to Moscow in person`),
       h:tx(`Договориться лицом к лицу. Рискованно`,`Домовитися віч-на-віч. Ризиковано`,`Settle it face to face. Risky`), fx:{gu:10, se:-15}, go:'a_moscow'}]},
a_audio:{d:2, pic:'prig@tv', scene:'hq', title:tx(`ОДИННАДЦАТЬ МИНУТ`,`ОДИНАДЦЯТЬ ХВИЛИН`,`ELEVEN MINUTES`),
  text:tx(`Одиннадцать минут без мата, личный рекорд. Осталось найти формулировку, за которую не сажают.`,
          `Одинадцять хвилин без мату, особистий рекорд. Лишилося знайти формулювання, за яке в росії не саджають; таких лишилося два.`,
          `Eleven minutes without swearing, a personal best. The trick is finding a phrasing that doesn't get you arrested.`),
  ch:[{t:tx(`«Мы провели мастер-класс, как надо было 24 февраля»`,`«Ми провели майстер-клас, як треба було 24 лютого»`,`"We gave a master class in how February 24 should have gone"`),
       h:tx(`Сеть в восторге, Кремль, нет`,`Мережа в захваті, Кремль, ні`,`The internet loves it, the Kremlin doesn't`), fx:{pp:15, gu:-15}, go:'a_minsk'},
      {t:tx(`«Мы не хотели свергать власть»`,`«Ми не хотіли скидати владу»`,`"We never meant to overthrow anyone"`),
       h:tx(`Скучно, зато безопасно`,`Нудно, зате безпечно`,`Boring but safe`), fx:{gu:10, pp:-5}, go:'a_minsk'}]},
a_moscow:{d:2, pic:'peskov', scene:'police', title:tx(`ГОСТЕВОЙ ПРОПУСК`,`ГОСТЬОВА ПЕРЕПУСТКА`,`VISITOR'S BADGE`),
  text:tx(`На входе в Кремль вам выдают гостевой пропуск и бахилы. Песков кладёт на стол папку: «Тут всё, что надо подписать. Читать не обязательно».`,
          `На вході в Кремль вам видають гостьову перепустку й бахіли. Пєсков кладе на стіл теку: «Тут усе, що треба підписати. Читати не обов'язково, у нас ніхто не читає».`,
          `At the Kremlin door you get a visitor's badge and shoe covers. Peskov slides over a folder: "Everything you need to sign. Reading is optional."`),
  ch:[{t:tx(`Подписать не читая`,`Підписати не читаючи`,`Sign without reading`),
       h:tx(`Гарантии будут, свободы меньше`,`Гарантії будуть, свободи менше`,`You get guarantees, lose some freedom`), fx:{gu:20, se:-15}, go:'a_mod'},
      {t:tx(`Прочитать всё до последней строчки`,`Прочитати все до останнього рядка`,`Read every last line`),
       h:tx(`Найдёте подвох, но разозлите Пескова`,`Знайдете підступ, але розлютите Пєскова`,`You'll find the catch and annoy Peskov`), fx:{se:10, gu:-10}, go:'a_minsk'}]},
a_minsk:{d:3, pic:'luka', scene:'hq', title:tx(`МИНСК`,`МІНСЬК`,`MINSK`),
  text:tx(`Лукашенко лично рассказывает, как спас вас от раздавливания «как клопа». Потом предлагает заброшенную часть: «Забор есть, палатки поставим, картошка своя».`,
          `Лукашенко особисто розповідає, як урятував вас від розчавлення «як клопа». Потім пропонує покинуту частину: «Паркан є, намети поставимо, бульба своя». Найкраща пропозиція, яку росіянин отримував у цьому регіоні.`,
          `Lukashenko personally retells how he saved you from being "squashed like a bug". Then he offers an abandoned base: "There's a fence. We'll put up tents. Potatoes are local."`),
  ch:[{t:tx(`Взять базу с палатками`,`Узяти базу з наметами`,`Take the base, tents and all`),
       h:tx(`Батька доволен, бойцам, палатки`,`Батька задоволений, бійцям, намети`,`Lukashenko is happy, the men get tents`), fx:{tl:15, se:5}, go:'a_camp'},
      {t:tx(`Попросить виллу вместо палаток`,`Попросити віллу замість наметів`,`Ask for a villa instead of tents`),
       h:tx(`Дорого, и Батька обидится`,`Дорого, і Батька образиться`,`Pricey, and Lukashenko takes offence`), fx:{tl:-15, mo:-10, se:10}, go:'a_camp'},
      {t:tx(`Попросить гарантии на бумаге`,`Попросити гарантії на папері`,`Ask for guarantees on paper`), need:C=>C.tl>=50,
       h:tx(`Батька подпишет, вы ему нравитесь`,`Батька підпише, ви йому подобаєтеся`,`He'll sign; he likes you`), fx:{gu:20, tl:-5}, go:'a_camp'}]},
a_camp:{d:4, pic:'prig@map', scene:'tanks', title:tx(`ЛАГЕРЬ`,`ТАБІР`,`THE CAMP`),
  text:tx(`Лагерь под Осиповичами: палатки, плац и комары местного производства. Уткин: «Учим их армию, за деньги». Губа: «Сидим тихо, кормим людей. И комаров, бля».`,
          `Табір під Осиповичами: намети, плац і комарі місцевого виробництва. Уткін: «Вчимо їхню армію, за гроші». Губа: «Сидимо тихо, годуємо людей. І комарів, бляха».`,
          `The camp near Asipovichy: tents, a parade ground, locally sourced mosquitoes. Utkin: "We train their army. For money." Guba: "We sit quiet and feed the men. And the fucking mosquitoes."`),
  ch:[{t:tx(`По-уткински: учить белорусскую армию`,`По-уткінськи: вчити білоруську армію`,`Utkin's way: train the Belarusian army`),
       h:tx(`Деньги и дружба с Батькой, Москва насторожится`,`Гроші й дружба з Батькою, Москва насторожиться`,`Money and Lukashenko's love; Moscow gets nervous`), fx:{mo:15, tl:10, gu:-10}, go:'a_forest'},
      {t:tx(`По-губински: тишина и кейтеринг`,`По-губинськи: тиша й кейтеринг`,`Guba's way: quiet and catering`),
       h:tx(`Гарантии крепнут, часть бойцов заскучает и уедет`,`Гарантії міцнішають, частина бійців занудьгує й поїде`,`Guarantees firm up; some bored men leave`), fx:{gu:10, mo:5, se:-5, mn:-500}, go:'a_forest'}]},
a_forest:{d:4, pic:'army', scene:'tanks', title:tx(`ЛЕС ПОД ОСИПОВИЧАМИ`,`ЛІС ПІД ОСИПОВИЧАМИ`,`THE FOREST CAMP`),
  text:tx(`Белорусскую территориальную оборону прислали к вам в лес: сорок человек в разных куртках и один трактор. Уткин строит их и начинает инструктаж. Лукашенко приехал посмотреть и перебивает всех по очереди, кроме Уткина: тот молчит, и Батька договаривает сам.`,
          `Білоруську територіальну оборону прислали до вас у ліс: сорок чоловіків у різних куртках і один трактор. Уткін шикує їх і починає інструктаж. Лукашенко приїхав подивитися й перебиває всіх по черзі, крім Уткіна: той мовчить, і Батька договорює сам. Росіянин учить білорусів ходити строєм, і чомусь нікого це не дивує.`,
          `The Belarusian territorial defence has been sent to your forest camp: forty men in mismatched jackets and one tractor. Utkin lines them up and starts the briefing. Lukashenko drops by and interrupts everyone in turn except Utkin, who just stands there until Batka finishes the thought himself.`),
  ch:[{t:tx(`Пусть Уткин гоняет их всерьёз`,`Хай Уткін ганяє їх серйозно`,`Let Utkin drill them for real`),
       h:tx(`Охрана крепче, деньги идут, Батька ворчит`,`Охорона міцніша, гроші йдуть, Батька бурчить`,`Security up, money in, Lukashenko grumbles`), fx:{se:10, mo:10, tl:-5}, set:{utDrill:1}, go:'a_mod'},
      {t:tx(`Устроить Батьке показательные стрельбы`,`Влаштувати Батьці показові стрільби`,`Stage a live-fire show for Batka`),
       h:tx(`Батька в восторге, часть патронов уйдёт в лес`,`Батька в захваті, частина патронів піде в ліс`,`He loves it; some rounds end up in the trees`), fx:{tl:15, se:-5, mo:-5}, set:{utShow:1}, go:'a_mod'},
      {t:tx(`Забрать Уткина охранять штаб`,`Забрати Уткіна охороняти штаб`,`Pull Utkin back to guard HQ`),
       h:tx(`Штаб под присмотром, территориалы без инструктора`,`Штаб під наглядом, територіали без інструктора`,`HQ is covered; the reservists lose their instructor`), fx:{se:10, tl:-10, mo:-5}, set:{utGuard:1}, go:'a_mod'}]},
a_mod:{d:4, pic:'shoigu', scene:'hq', title:tx(`КОНТРАКТ ДО 1 ИЮЛЯ`,`КОНТРАКТ ДО 1 ЛИПНЯ`,`SIGN BY JULY 1`),
  text:tx(`Минобороны напоминает: до 1 июля все добровольцы подписывают контракты с министерством. Шойгу впервые за три дня появляется на видео, инспектирует какие-то войска и выглядит так, будто ничего не было.`,
          `Міноборони нагадує: до 1 липня всі добровольці підписують контракти з міністерством. Шойгу вперше за три дні з'являється на відео, інспектує якісь війська й має вигляд людини, яка все проспала.`,
          `The MoD reminds everyone: by July 1 all volunteers sign contracts with the ministry. Shoigu reappears on video for the first time in three days, inspecting some troops as if nothing happened.`),
  ch:[{t:tx(`Отпустить желающих подписывать`,`Відпустити охочих підписувати`,`Let whoever wants to sign go`),
       h:tx(`Москва довольна, бойцов меньше`,`Москва задоволена, бійців менше`,`Moscow is pleased, you have fewer men`), fx:{gu:15, mn:-2500, se:-10}, go:'a_money'},
      {t:tx(`Никто не подписывает: все едут в Беларусь`,`Ніхто не підписує: усі їдуть до Білорусі`,`Nobody signs: everyone goes to Belarus`),
       h:tx(`Бойцы с вами, Минобороны в ярости`,`Бійці з вами, Міноборони в люті`,`The men stay with you; the MoD is furious`), fx:{gu:-15, tl:5, se:10}, go:'a_money'},
      {t:tx(`Подписать контракт самому`,`Підписати контракт самому`,`Sign a contract yourself`), need:C=>C.gu>=45,
       h:tx(`Стать частью системы. Изнутри`,`Стати частиною системи. Зсередини`,`Join the system. From the inside`), fx:{gu:10, pp:-15}, go:'a_offer'}]},
a_offer:{d:5, pic:'gera', scene:'hq', title:tx(`ДОЛЖНОСТЬ`,`ПОСАДА`,`THE JOB OFFER`),
  text:tx(`Вам предлагают должность «советника по снабжению». Кабинет на Фрунзенской, кресло с табличкой и ни одного снаряда в подчинении.`,
          `Вам пропонують посаду «радника з постачання». Кабінет на Фрунзенській, крісло з табличкою й жодного снаряда в підпорядкуванні, як і в усіх інших у цьому міністерстві.`,
          `You're offered the post of "supply adviser". An office on Frunzenskaya, a chair with a nameplate, and zero shells under your command.`),
  ch:[{t:tx(`Согласиться`,`Погодитися`,`Accept`), h:tx(`Гарантии почти железные`,`Гарантії майже залізні`,`Guarantees nearly ironclad`), fx:{gu:15, se:-10}, go:'a_betray'},
      {t:tx(`Согласиться, если дадут право выдавать снаряды`,`Погодитися, якщо дадуть право видавати снаряди`,`Accept, if you get to hand out the shells`),
       h:tx(`Если вам доверяют, дадут сразу`,`Якщо вам довіряють, дадуть одразу`,`If they trust you, you'll get it on the spot`), fx:{gu:-5}, end:C=>C.gu>=65 ? 'ch3_minister' : null, go:'a_betray'},
      {t:tx(`Отказаться и вернуться в Минск`,`Відмовитися й повернутися до Мінська`,`Decline and go back to Minsk`),
       h:tx(`Батька рад, Москва запомнит`,`Батька радий, Москва запам'ятає`,`Lukashenko is glad; Moscow won't forget`), fx:{tl:10, gu:-10}, go:'a_farm'}]},
a_money:{d:5, pic:'prig@think', scene:'police', title:tx(`ФУРГОНЫ`,`ФУРГОНИ`,`THE VANS`),
  text:tx(`В Петербурге при обыске нашли ваши фургоны с наличными, четыре миллиарда в коробках. Вы говорите, что это зарплаты; следствие говорит, что это вещдок.`,
          `У Петербурзі під час обшуку знайшли ваші фургони з готівкою, чотири мільярди в коробках. Ви кажете, що це зарплати; слідство каже, що це речдок; у країні, де зарплати видають обіцянками, обидві версії звучать фантастично.`,
          `A search in St. Petersburg turns up your vans of cash: four billion roubles in cardboard boxes. You say it's payroll. Investigators say it's evidence.`),
  ch:[{t:tx(`Требовать назад: «это зарплаты»`,`Вимагати назад: «це зарплати»`,`Demand it back: "it's payroll"`),
       h:tx(`Деньги вернутся, симпатия Кремля, нет`,`Гроші повернуться, симпатія Кремля, ні`,`The money comes back, the Kremlin's goodwill doesn't`), fx:{mo:20, gu:-10}, go:'a_farm'},
      {t:tx(`Оставить как плату за спокойствие`,`Залишити як плату за спокій`,`Leave it as the price of peace`),
       h:tx(`Деньги уходят, гарантии крепнут`,`Гроші йдуть, гарантії міцнішають`,`Money gone, guarantees firmer`), fx:{mo:-15, gu:15}, go:'a_farm'},
      {t:tx(`Объявить сбор в Telegram «на зарплаты»`,`Оголосити збір у Telegram «на зарплати»`,`Crowdfund "payroll" on Telegram`), need:C=>C.pp>=40,
       h:tx(`Народ скинется, но устанет от вас`,`Народ скинеться, але втомиться від вас`,`People chip in, then tire of you`), fx:{mo:10, pp:-10}, go:'a_farm'}]},
a_farm:{d:6, pic:'prig@phone', scene:'hq', title:tx(`АГРОУСАДЬБА`,`АГРОСАДИБА`,`THE FARMSTEAD`),
  text:tx(`Штаб переехал в агроусадьбу под Минском: гуси, баня, творог бесплатно и вай-фай, который ловится только на крыше сарая. Губа третий день сидит там с ноутбуком и считает, сколько золиков отписалось. Лукашенко заглянул и хочет в эфир: «Скажу людям правду, минут на сорок». А из Нью-Йорка пришло письмо: зовут вести политическое шоу.`,
          `Штаб переїхав в агросадибу під Мінськом: гуси, баня, сир безкоштовно і вай-фай, який ловиться тільки на даху сараю. Губа третій день сидить там із ноутбуком і рахує, скільки золіків відписалося. Лукашенко заглянув і хоче в ефір: «Скажу людям правду, хвилин на сорок». А з Нью-Йорка прийшов лист: кличуть вести політичне шоу.`,
          `The HQ has moved to a farmstead outside Minsk: geese, a banya, free cottage cheese and wifi that only works on the barn roof. Guba has sat there three days with a laptop, counting how many zoliks unsubscribed. Lukashenko drops by and wants airtime: "I'll tell people the truth, forty minutes tops." Meanwhile an email from New York invites Guba to host a political show.`),
  ch:[{t:tx(`Пустить Батьку в эфир`,`Пустити Батьку в ефір`,`Put Lukashenko on the stream`),
       h:tx(`Батька счастлив, золики в шоке`,`Батька щасливий, золіки в шоці`,`Lukashenko is thrilled, the zoliks are stunned`), fx:{tl:15, pp:10, gu:-5}, set:{gStream:1}, go:'a_africa'},
      {t:tx(`Ответить Нью-Йорку: «Подумаю»`,`Відповісти Нью-Йорку: «Подумаю»`,`Reply to New York: "I'll think about it"`),
       h:tx(`Ничего не обещает, контакты сохранены`,`Нічого не обіцяє, контакти збережено`,`No promises, contacts saved`), fx:{mo:10, tl:-5, gu:-5}, set:{gOffer:1}, go:'a_africa'},
      {t:tx(`Выключить в усадьбе интернет`,`Вимкнути в садибі інтернет`,`Cut the internet at the farmstead`),
       h:tx(`Тишина, гуси, охрана спокойна`,`Тиша, гуси, охорона спокійна`,`Quiet, geese, security relaxes`), fx:{se:10, pp:-5}, set:{gQuiet:1}, go:'a_africa'}]},
a_africa:{d:6, pic:'prig@phone', scene:'avenue2', title:tx(`ЗВОНОК ИЗ БАНГИ`,`ДЗВІНОК З БАНГІ`,`A CALL FROM BANGUI`),
  text:tx(`МИД сообщает, что инструкторы в Африке продолжат работу: вас никто не спрашивал, но вы не против. Из Банги звонят: президент ждёт, золото тоже.`,
          `МЗС рф повідомляє, що інструктори в Африці продовжать роботу: вас ніхто не питав, але ви не проти. З Бангі дзвонять: президент чекає, золото теж. Уперше за тиждень вас чекають без екскаватора.`,
          `The Foreign Ministry announces your instructors will keep working in Africa; nobody asked you, but you don't mind. Bangui calls: the president is waiting, and so is the gold.`),
  ch:[{t:tx(`Лететь в Африку самому`,`Летіти до Африки самому`,`Fly to Africa yourself`),
       h:tx(`Большие деньги, Минск обидится`,`Великі гроші, Мінськ образиться`,`Big money; Minsk feels snubbed`), fx:{mo:10, tl:-10}, go:'a_africa2'},
      {t:tx(`Отправить Уткина`,`Відправити Уткіна`,`Send Utkin`),
       h:tx(`Бизнес идёт, но без Уткина охрана слабее`,`Бізнес іде, але без Уткіна охорона слабша`,`Business goes on, but security is thinner without Utkin`), fx:{mo:5, se:-5}, go:'a_betray'},
      {t:tx(`Отказаться от Африки`,`Відмовитися від Африки`,`Pass on Africa`),
       h:tx(`Батька рад, кошелёк нет`,`Батька радий, гаманець ні`,`Lukashenko is glad, your wallet isn't`), fx:{tl:10, mo:-10}, go:'a_luka'}]},
a_africa2:{d:7, pic:'prig@road', scene:'avenue', title:tx(`БАНГИ`,`БАНГІ`,`BANGUI`),
  text:tx(`В Банги вам предлагают прииск, радиостанцию и место в жюри конкурса красоты. Из Москвы намекают, что доля мистера П, традиция, а не налог.`,
          `У Бангі вам пропонують копальню, радіостанцію і місце в журі конкурсу краси. З Москви натякають, що частка містера П, традиція, а не податок; податки в росії платять лише ті, хто не знає традицій.`,
          `In Bangui you're offered a gold mine, a radio station and a seat on the beauty pageant jury. Moscow hints that Mr. P's cut is a tradition, not a tax.`),
  ch:[{t:tx(`Делиться с Москвой`,`Ділитися з Москвою`,`Share with Moscow`), h:tx(`Гарантии крепче, денег меньше`,`Гарантії міцніші, грошей менше`,`Firmer guarantees, less cash`), fx:{gu:15, mo:10}, go:'a_betray'},
      {t:tx(`Не делиться ни с кем`,`Не ділитися ні з ким`,`Share with nobody`), h:tx(`Денег много, врагов тоже`,`Грошей багато, ворогів теж`,`Lots of money, lots of enemies`), fx:{mo:30, gu:-20}, go:'a_betray'},
      {t:tx(`Остаться в Африке насовсем`,`Залишитися в Африці назавжди`,`Stay in Africa for good`), need:C=>C.mo>=60,
       h:tx(`Минск и Москва далеко, деньги рядом`,`Мінськ і Москва далеко, гроші поруч`,`Minsk and Moscow are far, the money is close`), end:'ch3_africa'}]},
a_luka:{d:7, pic:'luka', scene:'hq', title:tx(`УЖИН С БАТЬКОЙ`,`ВЕЧЕРЯ З БАТЬКОЮ`,`DINNER WITH LUKASHENKO`),
  text:tx(`Между драниками Батька просит об услуге: научить его армию «тому, что вы сделали в субботу, но без субботы». И чтобы Москва не знала.`,
          `Між дерунами Батька просить про послугу: навчити його армію «тому, що ви зробили в суботу, але без суботи». І щоб Москва не знала. Москва, звісно, вже знає.`,
          `Between potato pancakes, Lukashenko asks a favour: train his army in "what you did on Saturday, minus the Saturday". Preferably without Moscow finding out.`),
  ch:[{t:tx(`Согласиться`,`Погодитися`,`Agree`), h:tx(`Батька ваш, Москва косится`,`Батька ваш, Москва косо дивиться`,`Lukashenko is yours; Moscow side-eyes you`), fx:{tl:20, gu:-10, mo:10}, go:'a_betray'},
      {t:tx(`Вежливо отказать`,`Ввічливо відмовити`,`Politely decline`), h:tx(`Москва спокойна, Батька дуется`,`Москва спокійна, Батька дметься`,`Moscow relaxes; Lukashenko pouts`), fx:{tl:-15, gu:10}, go:'a_betray'}]},
a_betray:{d:8, pic:'prig@think', scene:'hq', title:tx(`КТО-ТО СТУЧИТ`,`ХТОСЬ СТУКАЄ`,`THERE'S A LEAK`),
  text:tx(`Губа кладёт на стол распечатку: кто-то из ваших каждый вечер звонит в Минобороны. Уткин: «Найти и выгнать». Губа: «Нахуй выгонять. Найти и кормить враньём».`,
          `Губа кладе на стіл роздруківку: хтось із ваших щовечора дзвонить у Міноборони. Уткін: «Знайти й вигнати». Губа: «Нащо виганяти? Знайти й годувати брехнею, у Міноборони рф до брехні звикли».`,
          `Guba drops a printout on the table: someone on your team calls the MoD every evening. Utkin: "Find him, throw him out." Guba: "Why the fuck throw him out? Find him and feed him lies."`),
  ch:[{t:tx(`Как Уткин: чистка`,`Як Уткін: чистка`,`Utkin's way: a purge`), h:tx(`Охрана надёжнее, бойцов меньше`,`Охорона надійніша, бійців менше`,`Tighter security, fewer men`), fx:{se:20, mn:-800, gu:-5}, go:'a_spud'},
      {t:tx(`Как Губа: кормить враньём`,`Як Губа: годувати брехнею`,`Guba's way: feed him lies`), h:tx(`Министерство будет знать то, что хотите вы`,`Міністерство знатиме те, що хочете ви`,`The ministry will know what you want it to`), fx:{gu:10, se:5}, go:'a_spud'},
      {t:tx(`Сделать вид, что не заметили`,`Вдати, що не помітили`,`Pretend you didn't notice`), h:tx(`Ничего не стоит. Пока`,`Нічого не коштує. Поки що`,`Costs nothing. For now`), fx:{se:-15}, go:'a_spud'}]},
a_spud:{d:8, pic:'luka', scene:'tanks', title:tx(`КАРТОШКА ИЛИ УЧЕНИЯ`,`КАРТОПЛЯ АБО НАВЧАННЯ`,`POTATOES OR DRILLS`),
  text:tx(`Батька приезжает в лагерь с пустым кузовом: на соседнем поле надо копать картошку, а людей нет. Уткин говорит, что у него занятия. Лукашенко перебивает Губу, потом интенданта, потом сам себя, но на Уткина только смотрит и ждёт.`,
          `Батька приїжджає в табір із порожнім кузовом: на сусідньому полі треба копати картоплю, а людей нема. Уткін каже, що в нього заняття. Лукашенко перебиває Губу, потім інтенданта, потім сам себе, а на Уткіна тільки дивиться й чекає.`,
          `Batka arrives at camp with an empty truck: the field next door needs digging and he's short of hands. Utkin says he has drills scheduled. Lukashenko interrupts Guba, then the quartermaster, then himself, but with Utkin he just looks and waits.`),
  ch:[{t:tx(`Занятия важнее, Уткин прав`,`Заняття важливіші, Уткін має рацію`,`Drills come first, Utkin is right`),
       h:tx(`Охрана крепче, Батька дуется`,`Охорона міцніша, Батька дметься`,`Security tighter, Lukashenko pouts`), fx:{se:10, tl:-10, gu:5}, set:{spud:'drill'}, go:'a_final'},
      {t:tx(`Бойцов на картошку`,`Бійців на картоплю`,`Send the men to dig`),
       h:tx(`Батька тронут, бойцы недовольны`,`Батька зворушений, бійці незадоволені`,`Lukashenko is touched, the men aren't`), fx:{tl:20, se:-10, mn:-300, mo:5}, set:{spud:'dig'}, go:'a_final'},
      {t:tx(`Копать в перерывах между стрельбами`,`Копати в перервах між стрільбами`,`Dig between firing sessions`),
       h:tx(`Все довольны, отдыхать никто не будет`,`Усі задоволені, відпочивати ніхто не буде`,`Everyone's content, nobody gets a break`), fx:{tl:5, se:5, pp:-5}, set:{spud:'both'}, go:'a_final'}]},
a_final:{d:9, pic:'mrp', scene:'hq', title:tx(`ПРИГЛАШЕНИЕ`,`ЗАПРОШЕННЯ`,`THE INVITATION`),
  text:tx(`Звонок из Кремля: мистер П приглашает вас и командиров «поговорить». Без даты, без повестки, с припиской «можно без галстука».`,
          `Дзвінок із Кремля: містер П запрошує вас і командирів «поговорити». Без дати, без порядку денного, з приміткою «можна без краватки».`,
          `A call from the Kremlin: Mr. P invites you and your commanders "for a chat". No date, no agenda, "tie optional".`),
  ch:[{t:tx(`Ехать на встречу`,`Їхати на зустріч`,`Go to the meeting`),
       h:tx(`С крепкими гарантиями, поговорите. Со слабыми, проверите буфет`,`З міцними гарантіями, поговорите. Зі слабкими, перевірите буфет`,`Strong guarantees: you talk. Weak ones: you check out the buffet`),
       end:C=> C.gu>=60 ? 'ch3_minister' : (C.gu>=35 && C.se>=35) ? 'ch3_forgiven' : 'ch3_buffet'},
      {t:tx(`Отправить двойника в парике`,`Відправити двійника в перуці`,`Send the body double in a wig`), need:(C,S)=>(S.wigs||0)>=2,
       h:tx(`Пусть он отвечает на вопросы`,`Хай він відповідає на питання`,`Let him answer the questions`), end:'ch3_double'},
      {t:tx(`Не ехать: открыть шаурмичную в Минске`,`Не їхати: відкрити шаурмичну в Мінську`,`Skip it: open a shawarma place in Minsk`),
       h:tx(`Нужны Батька и деньги, иначе, палатка`,`Потрібні Батька й гроші, інакше, намет`,`Needs Lukashenko and money, or it's back to the tent`), end:C=> (C.tl>=50 && C.mo>=35) ? 'ch3_shawarma' : 'ch3_tent'},
      {t:tx(`Улететь в Африку`,`Полетіти до Африки`,`Fly off to Africa`), need:C=>C.mo>=50,
       h:tx(`Деньги есть, прииск ждёт`,`Гроші є, копальня чекає`,`You have the cash; the mine awaits`), end:'ch3_africa'}]},

// ---------------- CITY ----------------
b_start:{d:1, pic:'prig@map', scene:'avenue', title:tx(`ПЕРВОЕ УТРО РЕСПУБЛИКИ`,`ПЕРШИЙ РАНОК РЕСПУБЛІКИ`,`DAY ONE OF THE REPUBLIC`),
  text:tx(`{c}. Хлебозавод спрашивает, кто теперь платит за муку, пенсионеры, кто платит пенсии, гаишники, кому теперь платить им.`,
          `{c}. Хлібзавод питає, хто тепер платить за борошно, пенсіонери, хто платить пенсії, даїшники, кому тепер платити їм. Для «народних республік» стандартна черга питань.`,
          `{c}. The bread factory asks who pays for flour, pensioners ask who pays pensions, traffic cops ask who they should be paying now.`),
  ch:[{t:tx(`Печатать свои деньги`,`Друкувати свої гроші`,`Print your own money`), h:tx(`Деньги появятся, доверие пропадёт`,`Гроші з'являться, довіра зникне`,`Money appears, trust disappears`), fx:{mo:20, pp:-10, gu:-5}, go:'b_cash'},
      {t:tx(`Оставить рубль, пусть Москва платит пенсии`,`Залишити рубль, хай Москва платить пенсії`,`Keep the rouble, let Moscow pay pensions`), h:tx(`Гарантии крепче, но Москва держит за кошелёк`,`Гарантії міцніші, але Москва тримає за гаманець`,`Firmer guarantees, but Moscow holds the purse`), fx:{gu:10, mo:-5}, go:'b_tv'},
      {t:tx(`Накормить город из своего кейтеринга`,`Нагодувати місто зі свого кейтерингу`,`Feed the town from your catering`), h:tx(`Народ за нас, деньги уходят`,`Народ за нас, гроші йдуть`,`The people love you; the money goes`), fx:{pp:15, mo:-15}, go:'b_tv'}]},
b_cash:{d:2, pic:'prig@think', scene:'avenue2', title:tx(`НОВЫЕ ДЕНЬГИ`,`НОВІ ГРОШІ`,`THE NEW MONEY`),
  text:tx(`Первые купюры готовы: на лицевой стороне штаб округа, на обороте шаурма. Курс на рынке считают в шаурмах.`,
          `Перші купюри готові: на лицьовому боці штаб округу, на звороті шаурма. Курс на ринку рахують у шаурмах, і він, на диво, стабільніший за рубль.`,
          `The first banknotes are ready: district HQ on the front, a shawarma on the back. The market quotes the exchange rate in shawarmas.`),
  ch:[{t:tx(`Платить ими бойцам`,`Платити ними бійцям`,`Pay the men with them`), h:tx(`Деньги целы, бойцы ворчат`,`Гроші цілі, бійці бурчать`,`Cash saved, the men grumble`), fx:{mo:15, se:-10}, go:'b_tv'},
      {t:tx(`Обменять на рубли у Москвы`,`Обміняти на рублі в Москви`,`Swap them for roubles with Moscow`), h:tx(`Москва купит. По своему курсу`,`Москва купить. За своїм курсом`,`Moscow will buy. At its own rate`), fx:{mo:-5, gu:10}, go:'b_tv'}]},
b_tv:{d:2, pic:'prig@tv', scene:'hq', title:tx(`СВОЁ ТЕЛЕВИДЕНИЕ`,`СВОЄ ТЕЛЕБАЧЕННЯ`,`YOUR OWN TV`),
  text:tx(`Местное телевидение ваше. Осталось решить, что показывать: федеральный сигнал на всякий случай крутит «Лебединое озеро».`,
          `Місцеве телебачення ваше. Лишилося вирішити, що показувати: федеральний сигнал про всяк випадок крутить «Лебедине озеро», і глядачі різниці з новинами не помітили.`,
          `The local TV station is yours. Now to fill the schedule: the federal feed is running Swan Lake, just in case.`),
  ch:[{t:tx(`Круглосуточный эфир из штаба`,`Цілодобовий ефір зі штабу`,`24/7 broadcast from the HQ`), h:tx(`Народ за нас, приедут военкоры`,`Народ за нас, приїдуть воєнкори`,`The people tune in; milbloggers will come`), fx:{pp:10, gu:-10}, go:'b_blog'},
      {t:tx(`Селфи с танками в прямом эфире`,`Селфі з танками в прямому ефірі`,`Live selfies with the tanks`), h:tx(`Народ в восторге, но все видят, где танки`,`Народ у захваті, але всі бачать, де танки`,`People love it, but everyone sees where the tanks are`), fx:{pp:15, se:-10}, go:'b_trade'},
      {t:tx(`Оставить балет`,`Залишити балет`,`Keep the ballet`), h:tx(`Никто не злится. Никто не смотрит`,`Ніхто не злиться. Ніхто не дивиться`,`Nobody's angry. Nobody's watching`), fx:{gu:5, pp:-5}, go:'b_trade'}]},
b_blog:{d:3, pic:'prig@phone', scene:'youth', title:tx(`ВОЕНКОРЫ`,`ВОЄНКОРИ`,`THE MILBLOGGERS`),
  text:tx(`В город съезжаются военкоры со всех Telegram-каналов страны. Каждый хочет эксклюзив, бронежилет и розетку.`,
          `До міста з'їжджаються воєнкори з усіх Telegram-каналів росії. Кожен хоче ексклюзив, бронежилет і розетку, і всі пишуть, що ситуація під контролем, не уточнюючи чиїм.`,
          `Milbloggers from every Telegram channel in the country pour into town. Each one wants an exclusive, a flak vest and a power outlet.`),
  ch:[{t:tx(`Аккредитовать всех`,`Акредитувати всіх`,`Accredit them all`), h:tx(`Шум и народ, но все знают ваши позиции`,`Галас і народ, але всі знають ваші позиції`,`Noise and fans, but your positions are public`), fx:{pp:10, se:-15}, go:'b_trade'},
      {t:tx(`Пустить только своих`,`Пустити тільки своїх`,`Only let your own in`), h:tx(`Меньше шума, больше порядка`,`Менше галасу, більше порядку`,`Less noise, more order`), fx:{se:10, pp:-5}, go:'b_trade'}]},
b_trade:{d:3, pic:'peskov', scene:'police', title:tx(`ТОРГ С КРЕМЛЁМ`,`ТОРГ ІЗ КРЕМЛЕМ`,`TRADING WITH THE KREMLIN`),
  text:tx(`Кремль предлагает обмен: электричество и связь, за открытую трассу М4 для фур. Песков называет это «гуманитарным коридором для логистики».`,
          `Кремль пропонує обмін: електрика і зв'язок, за відкриту трасу М4 для фур. Пєсков називає це «гуманітарним коридором для логістики», єдиний гуманітарний коридор, який росія відкрила без затримок.`,
          `The Kremlin offers a swap: power and phone service for opening the M4 to trucks. Peskov calls it a "humanitarian logistics corridor".`),
  ch:[{t:tx(`Открыть трассу`,`Відкрити трасу`,`Open the highway`), h:tx(`Свет есть, фуры едут, гарантии крепче`,`Світло є, фури їдуть, гарантії міцніші`,`Lights on, trucks rolling, firmer guarantees`), fx:{gu:10, se:-5}, go:'b_regions'},
      {t:tx(`Брать плату за проезд`,`Брати плату за проїзд`,`Charge a toll`), h:tx(`Деньги рекой, Кремль злится`,`Гроші рікою, Кремль злиться`,`Money pours in, the Kremlin fumes`), fx:{mo:25, gu:-15}, go:'b_regions'},
      {t:tx(`Не торговаться`,`Не торгуватися`,`No deals`), h:tx(`Без света, зато гордо`,`Без світла, зате гордо`,`No power, but proud`), fx:{se:10, pp:-15}, go:'b_regions'}]},
b_regions:{d:4, pic:'yevkurov', scene:'hq', title:tx(`СОСЕДИ`,`СУСІДИ`,`THE NEIGHBOURS`),
  text:tx(`Звонят губернаторы соседних областей. Один просится в республику, второй просит не включать его даже случайно, третий спрашивает, нет ли лишних экскаваторов.`,
          `Дзвонять губернатори сусідніх областей. Один проситься в республіку, другий просить не включати його навіть випадково, третій питає, чи немає зайвих екскаваторів. Усі троє потім доповідають у Москву.`,
          `Neighbouring governors call. One wants in, one begs not to be included even by accident, one asks if you have spare excavators.`),
  ch:[{t:tx(`Принять желающего`,`Прийняти охочого`,`Take in the volunteer`), h:tx(`Республика растёт, Москва в ярости`,`Республіка росте, Москва в люті`,`The republic grows, Moscow rages`), fx:{mn:1500, gu:-20, pp:5}, go:'b_lunch'},
      {t:tx(`Всем вежливо отказать`,`Усім ввічливо відмовити`,`Politely turn them all down`), h:tx(`Москва ценит скромность`,`Москва цінує скромність`,`Moscow values modesty`), fx:{gu:10}, go:'b_akhmat'},
      {t:tx(`Продать экскаваторы`,`Продати екскаватори`,`Sell the excavators`), h:tx(`Немного денег, меньше техники`,`Трохи грошей, менше техніки`,`A bit of cash, less machinery`), fx:{mo:10, se:-5}, go:'b_akhmat'}]},
b_lunch:{d:4, pic:'army', scene:'tankflowers', title:tx(`ПОЛЕВАЯ КУХНЯ`,`ПОЛЬОВА КУХНЯ`,`FIELD KITCHEN`),
  text:tx(`Срочники из оцепления приходят к вашей полевой кухне. Сначала за супом, потом с вопросом, можно ли остаться.`,
          `Строковики з оточення приходять до вашої польової кухні. Спершу по суп, потім із питанням, чи можна лишитися. Армію рф виявилося простіше перемогти котлетою, ніж артилерією.`,
          `Conscripts from the cordon wander over to your field kitchen. First for soup, then to ask if they can stay.`),
  ch:[{t:tx(`Принять всех`,`Прийняти всіх`,`Take them all`), h:tx(`Людей больше, Кремль злее, кормить дорого`,`Людей більше, Кремль лютіший, годувати дорого`,`More men, angrier Kremlin, pricier lunch`), fx:{mn:800, mo:-10, gu:-10}, go:'b_akhmat'},
      {t:tx(`Накормить и отправить обратно`,`Нагодувати й відправити назад`,`Feed them and send them back`), h:tx(`Добрая слава, гарантии крепче`,`Добра слава, гарантії міцніші`,`Good name, firmer guarantees`), fx:{pp:10, gu:5, mo:-5}, go:'b_akhmat'}]},
b_akhmat:{d:5, pic:'kadyrov', scene:'road', title:tx(`«АХМАТ» НА ПОДХОДЕ`,`«АХМАТ» НА ПІДХОДІ`,`AKHMAT ON ITS WAY`),
  text:tx(`«Ахмат» снова «на подходе» и присылает предложение: за умеренную плату они снимут штурм города без штурма. Вам покой, им ролик.`,
          `«Ахмат» знову «на підході» й надсилає пропозицію: за помірну плату вони знімуть штурм міста без штурму. Вам спокій, їм ролик, Москві звіт про перемогу.`,
          `Akhmat is "on its way" again and sends an offer: for a modest fee they'll film the storming of your town without storming it. You get peace, they get content.`),
  ch:[{t:tx(`Заплатить за ролик`,`Заплатити за ролик`,`Pay for the video`), h:tx(`Деньги уходят, оборона отдыхает`,`Гроші йдуть, оборона відпочиває`,`Money out, the defenders get a rest`), fx:{mo:-20, se:15}, go:'b_luka'},
      {t:tx(`Сняться самим, в роли победителей`,`Знятися самим, у ролі переможців`,`Star in it yourselves, as the winners`), h:tx(`Народ смеётся с вами, Кремль, нет`,`Народ сміється з вами, Кремль, ні`,`The people laugh with you, the Kremlin doesn't`), fx:{pp:15, gu:-10}, go:'b_luka'},
      {t:tx(`Отказать`,`Відмовити`,`Refuse`), h:tx(`Придётся отбиваться всерьёз`,`Доведеться відбиватися всерйоз`,`You'll have to fight them for real`), fx:{se:-10, mn:-300}, go:'b_luka'}]},
b_luka:{d:5, pic:'luka', scene:'hq', title:tx(`ПОСРЕДНИК`,`ПОСЕРЕДНИК`,`THE MEDIATOR`),
  text:tx(`Лукашенко вызывается посредником и сразу предлагает решение: Союзное государство Беларуси и вашего города. Столица, разумеется, в Минске.`,
          `Лукашенко зголошується посередником і одразу пропонує рішення: Союзна держава Білорусі та вашого міста. Столиця, звісно, у Мінську. Уперше росіянам пропонують союз, де вони молодший партнер.`,
          `Lukashenko volunteers as mediator and proposes a solution at once: a Union State of Belarus and your town. Capital in Minsk, obviously.`),
  ch:[{t:tx(`Согласиться на союз`,`Погодитися на союз`,`Agree to the union`), h:tx(`Батька счастлив, Москва в шоке`,`Батька щасливий, Москва в шоці`,`Lukashenko is thrilled, Moscow is stunned`), fx:{tl:25, gu:-10}, go:'b_ref'},
      {t:tx(`Попросить просто передать письмо в Кремль`,`Попросити просто передати листа в Кремль`,`Just ask him to deliver a letter to the Kremlin`), h:tx(`Посредник есть посредник`,`Посередник є посередник`,`A mediator is a mediator`), fx:{gu:10, tl:-5}, go:'b_ref'},
      {t:tx(`Отказать Батьке`,`Відмовити Батькові`,`Turn Lukashenko down`), h:tx(`Обидится надолго`,`Образиться надовго`,`He'll hold a grudge`), fx:{tl:-20, se:5}, go:'b_ref'}]},
b_ref:{d:6, pic:'prig', scene:'youth', title:tx(`РЕФЕРЕНДУМ`,`РЕФЕРЕНДУМ`,`THE REFERENDUM`),
  text:tx(`Губа предлагает референдум, чтобы всё было «как у людей». Из ЦИК по ошибке приходит методичка 2011 года с ростовской явкой: 146%.`,
          `Губа пропонує референдум, щоб усе було «як у людей». Із ЦВК помилково надходить методичка 2011 року з ростовською явкою: 146%. Для «народних республік» це навіть скромно.`,
          `Guba suggests a referendum so it all looks "proper". The Election Commission mistakenly sends its 2011 Rostov template: 146% turnout.`),
  ch:[{t:tx(`Провести честно`,`Провести чесно`,`Hold it honestly`), h:tx(`Кто вас любит, тот и проголосует`,`Хто вас любить, той і проголосує`,`Whoever likes you will vote`), fx:{pp:10, gu:-5}, go:'b_siege'},
      {t:tx(`По методичке: 146%`,`За методичкою: 146%`,`By the template: 146%`), h:tx(`Москва узнает свой почерк`,`Москва впізнає свій почерк`,`Moscow will recognize its own handwriting`), fx:{gu:10, pp:-15}, go:'b_siege'},
      {t:tx(`Отменить референдум`,`Скасувати референдум`,`Cancel the referendum`), h:tx(`Без формальностей`,`Без формальностей`,`Skip the formalities`), fx:{se:5}, go:'b_siege'}]},
b_siege:{d:6, pic:'army', scene:'tanks', title:tx(`ЭКСКАВАТОРЫ`,`ЕКСКАВАТОРИ`,`THE EXCAVATORS`),
  text:tx(`На окраины снова подгоняют экскаваторы: Москва копает ров вокруг города. Уткин: «Выйти и разогнать». Губа: «Да пусть копают. Это переговоры, только лопатой».`,
          `На околиці знову підганяють екскаватори: Москва копає рів навколо міста. Уткін: «Вийти й розігнати». Губа: «Та хай копають. Це переговори, тільки лопатою». Найшвидший інфраструктурний проєкт року.`,
          `The excavators are back on the outskirts: Moscow is digging a moat around the town. Utkin: "Go out and scatter them." Guba: "Let them dig. It's negotiating, with a shovel."`),
  ch:[{t:tx(`Как Уткин: разогнать экскаваторы`,`Як Уткін: розігнати екскаватори`,`Utkin's way: scatter the excavators`), h:tx(`Охрана и народ рады, Кремль, нет`,`Охорона й народ раді, Кремль, ні`,`Your men and the town cheer; the Kremlin doesn't`), fx:{se:10, pp:5, gu:-15, mn:-400}, go:'b_final'},
      {t:tx(`Как Губа: выйти к копателям на переговоры`,`Як Губа: вийти до копачів на переговори`,`Guba's way: go talk to the diggers`), h:tx(`Гарантии крепче, бдительность ниже`,`Гарантії міцніші, пильність нижча`,`Firmer guarantees, lower guard`), fx:{gu:15, se:-5}, go:'b_final'},
      {t:tx(`Перекупить экскаваторщиков`,`Перекупити екскаваторників`,`Hire the excavator crews yourself`), need:C=>C.mo>=40, h:tx(`Дорого, зато ров роют в вашу пользу`,`Дорого, зате рів риють на вашу користь`,`Pricey, but now the moat is yours`), fx:{mo:-20, se:15, pp:5}, go:'b_final'}]},
b_final:{d:7, pic:'peskov', scene:'hq', title:tx(`СЕДЬМОЙ ДЕНЬ`,`СЬОМИЙ ДЕНЬ`,`DAY SEVEN`),
  text:tx(`В лучшем ресторане города вас ждут переговорщики, меню и три варианта будущего.`,
          `У найкращому ресторані міста на вас чекають переговірники, меню й три варіанти майбутнього. Усі три написані в Москві.`,
          `At the best restaurant in town: negotiators, a menu, and three possible futures.`),
  ch:[{t:tx(`Требовать признания республики`,`Вимагати визнання республіки`,`Demand recognition of the republic`), h:tx(`Нужны народ и Батька, иначе держитесь на охране`,`Потрібні народ і Батька, інакше тримайтеся на охороні`,`Needs the people and Lukashenko; otherwise you live on security`),
       end:C=> (C.pp>=50 && C.tl>=45) ? 'ch3_republic' : C.se>=35 ? 'ch3_moat' : 'ch3_buffet'},
      {t:tx(`Продать город обратно за трассу М4`,`Продати місто назад за трасу М4`,`Sell the town back for the M4`), h:tx(`Нужны деньги и хоть какие-то гарантии`,`Потрібні гроші й хоч якісь гарантії`,`Needs money and some guarantees`),
       end:C=> (C.mo>=35 && C.gu>=30) ? 'ch3_toll' : 'ch3_buffet'},
      {t:tx(`Сдать город за кресло губернатора`,`Здати місто за крісло губернатора`,`Hand over the town for the governor's chair`), h:tx(`Если Москва вам верит`,`Якщо Москва вам вірить`,`If Moscow trusts you`),
       end:C=> C.gu>=40 ? 'ch3_governor' : 'ch3_buffet'}]},

// ---------------- MOSCOW ----------------
c_start:{d:1, pic:'prig', scene:'hq', title:tx(`ПЕРВОЕ УТРО ВО ВЛАСТИ`,`ПЕРШИЙ РАНОК ПРИ ВЛАДІ`,`FIRST MORNING IN POWER`),
  text:tx(`Никто не знает пароль от сайта Кремля. Уткин: «Сначала силовики». Губа: «Сначала телевизор. Без телевизора эти силовики даже не узнают, что их сменили».`,
          `Ніхто не знає пароля від сайту Кремля. Уткін: «Спершу силовики». Губа: «Спершу телевізор. Без телевізора ці силовики навіть не дізнаються, що їх змінили».`,
          `Nobody knows the password to the Kremlin website. Utkin: "Security forces first." Guba: "TV first. Without TV those guys won't even find out they've been replaced."`),
  ch:[{t:tx(`Обратиться к стране`,`Звернутися до країни`,`Address the nation`), h:tx(`Народ за нас, генералы подождут`,`Народ за нас, генерали почекають`,`The people rally; the generals wait`), fx:{pp:15, se:-5}, go:'c_tv'},
      {t:tx(`Собрать силовиков`,`Зібрати силовиків`,`Summon the security chiefs`), h:tx(`Охрана крепче, народ не в курсе`,`Охорона міцніша, народ не в курсі`,`Security tightens, the public is clueless`), fx:{se:15, pp:-5}, go:'c_generals'},
      {t:tx(`Искать Шойгу`,`Шукати Шойгу`,`Look for Shoigu`), h:tx(`Дело принципа`,`Справа принципу`,`A matter of principle`), go:'c_shoigu'},
      {t:tx(`Позвонить Собянину`,`Подзвонити Собяніну`,`Call Sobyanin`), h:tx(`Узнать, что с Москвой`,`Дізнатися, що з Москвою`,`Find out what Moscow is up to`), go:'c_sob'}]},
c_tv:{d:1, pic:'prig@tv', scene:'hq', title:tx(`ОСТАНКИНО`,`ОСТАНКІНО`,`OSTANKINO`),
  text:tx(`Вам приносят готовую речь: её писали заранее, на любой исход, осталось вставить фамилию. Суфлёр уже мигает вашим именем.`,
          `Вам приносять готову промову: її писали заздалегідь, на будь-який результат, лишилося вставити прізвище. Російське телебачення завжди готове любити нового начальника.`,
          `They hand you a ready-made speech, pre-written for any outcome; just fill in the surname. The teleprompter is already blinking your name.`),
  ch:[{t:tx(`Читать готовую речь`,`Читати готову промову`,`Read the prepared speech`), h:tx(`Звучит как власть`,`Звучить як влада`,`Sounds like power`), fx:{gu:10, pp:-5}, go:'c_shoigu'},
      {t:tx(`Говорить своими словами`,`Говорити своїми словами`,`Speak in your own words`), h:tx(`Народ в восторге, каналы в панике`,`Народ у захваті, канали в паніці`,`The public loves it, the channels panic`), fx:{pp:15, gu:-10}, go:'c_shoigu'}]},
c_sob:{d:1, pic:'sobyanin', scene:'avenue2', title:tx(`ЕЩЁ ОДИН ВЫХОДНОЙ`,`ЩЕ ОДИН ВИХІДНИЙ`,`ANOTHER DAY OFF`),
  text:tx(`Собянин спрашивает, можно ли объявить ещё один нерабочий день, на всякий случай. Город на дачах и поддержит любую власть, которая не мешает рассаде.`,
          `Собянін питає, чи можна оголосити ще один вихідний, про всяк випадок. Москва на дачах і підтримає будь-яку владу, яка не заважає розсаді.`,
          `Sobyanin asks if he can declare another day off, just to be safe. The city is at the dacha and will back any regime that leaves the seedlings alone.`),
  ch:[{t:tx(`Разрешить: неделя выходных`,`Дозволити: тиждень вихідних`,`Approve: a week off`), h:tx(`Москва счастлива и не мешает`,`Москва щаслива й не заважає`,`Moscow is happy and stays out of it`), fx:{pp:10, mo:-10}, idle:1, go:'c_generals'},
      {t:tx(`Запретить: все на работу`,`Заборонити: усі на роботу`,`Refuse: everyone back to work`), h:tx(`Москва вернётся. Злая`,`Москва повернеться. Зла`,`Moscow comes back. Angry`), fx:{pp:-10, mo:10}, go:'c_generals'}]},
c_shoigu:{d:2, pic:'shoigu', scene:'police', title:tx(`ШОЙГУ НАЙДЕН`,`ШОЙГУ ЗНАЙДЕНО`,`SHOIGU FOUND`),
  text:tx(`Шойгу нашли в монтажной: всё это время он инспектировал войска на видео, снятом заранее. Теперь он ждёт решения и просит не выключать кондиционер.`,
          `Шойгу знайшли в монтажній: увесь цей час він інспектував війська на відео, знятому заздалегідь. Тепер чекає рішення й просить не вимикати кондиціонер.`,
          `Shoigu turns up in an editing suite: he spent the whole time "inspecting troops" in pre-recorded footage. He awaits his fate and asks that the AC stay on.`),
  ch:[{t:tx(`Отправить рядовым на фронт`,`Відправити рядовим на фронт`,`Send him to the front as a private`), h:tx(`Народ ликует, генералы бледнеют`,`Народ радіє, генерали бліднуть`,`The public cheers, the generals go pale`), fx:{pp:20, se:-10}, go:'c_generals'},
      {t:tx(`Назначить министром снарядов`,`Призначити міністром снарядів`,`Make him Minister of Shells`), h:tx(`Пусть ищет то, что потерял`,`Хай шукає те, що загубив`,`Let him find what he lost`), fx:{gu:10, pp:-5}, go:'c_generals'},
      {t:tx(`Отпустить в Туву`,`Відпустити в Туву`,`Let him go home to Tuva`), h:tx(`Тихо и без шума`,`Тихо й без галасу`,`Quiet, no fuss`), fx:{gu:5}, go:'c_generals'}]},
c_generals:{d:2, pic:'gera', scene:'hq', title:tx(`ГЕНЕРАЛЫ`,`ГЕНЕРАЛИ`,`THE GENERALS`),
  text:tx(`Генералы приходят присягать, каждый со своей картой, и на всех фронт проходит в разных местах. Герасимов молчит; он молчит с пятницы.`,
          `Генерали приходять присягати, кожен зі своєю картою, і на всіх фронт проходить у різних місцях. Герасимов мовчить; він мовчить із п'ятниці, і на ньому це ніяк не позначилось.`,
          `The generals come to swear allegiance, each with his own map, and on each the front runs somewhere else. Gerasimov says nothing; he hasn't since Friday.`),
  ch:[{t:tx(`Оставить всех: стабильность`,`Залишити всіх: стабільність`,`Keep them all: stability`), h:tx(`Охрана крепче, народ разочарован`,`Охорона міцніша, народ розчарований`,`Security up, the public disappointed`), fx:{se:15, pp:-10}, go:'c_gov'},
      {t:tx(`Заменить всех своими командирами`,`Замінити всіх своїми командирами`,`Replace them with your own commanders`), h:tx(`Свои люди, но армия напряглась`,`Свої люди, але армія напружилась`,`Your people in charge, but the army tenses up`), fx:{se:-10, pp:10, mn:-1000}, go:'c_gov'},
      {t:tx(`Спросить: «Где снаряды?»`,`Спитати: «Де снаряди?»`,`Ask: "Where are the shells?"`), h:tx(`Узнаете правду. Наверное`,`Дізнаєтеся правду. Мабуть`,`You'll learn the truth. Probably`), fx:{pp:5, gu:-5}, go:'c_shells'}]},
c_shells:{d:3, pic:'gera', scene:'tanks', title:tx(`ГДЕ СНАРЯДЫ`,`ДЕ СНАРЯДИ`,`WHERE ARE THE SHELLS`),
  text:tx(`Впервые генералы отвечают честно: на бумаге снаряды есть, на складах нет, разница списана как «естественная убыль».`,
          `Уперше генерали відповідають чесно: на папері снаряди є, на складах немає, різницю списано як «природні втрати». Чесність пояснюється просто: питає не той, кого вони бояться.`,
          `For once the generals answer honestly: on paper, yes; in the depots, no; the difference was written off as "natural wastage".`),
  ch:[{t:tx(`Устроить аудит`,`Влаштувати аудит`,`Order an audit`), h:tx(`Деньги найдутся, друзей поубавится`,`Гроші знайдуться, друзів поменшає`,`Money turns up, friends disappear`), fx:{mo:25, se:-10}, go:'c_gov'},
      {t:tx(`Объявить шаурму стратегическим резервом`,`Оголосити шаурму стратегічним резервом`,`Declare shawarma a strategic reserve`), h:tx(`Бойцы сыты, логика спорна`,`Бійці ситі, логіка спірна`,`The men are fed, the logic is debatable`), fx:{mn:500, pp:5, mo:-5}, go:'c_gov'}]},
c_gov:{d:3, pic:'prig@map', scene:'avenue', title:tx(`УКАЗЫ`,`УКАЗИ`,`DECREES`),
  text:tx(`Третий день. Министерства ждут указаний, а указания ждут, пока их кто-нибудь дочитает до конца.`,
          `Третій день. Міністерства чекають вказівок, а вказівки чекають, поки їх хтось дочитає до кінця. Губа: «Хто це все пише, бляха?»`,
          `Day three. The ministries await instructions; the instructions await someone who'll read them to the end.`),
  ch:[{t:tx(`Передать госзакупки кейтерингу`,`Передати держзакупівлі кейтерингу`,`Hand state procurement to catering`), h:tx(`Деньги потекут, но в вашу сторону и подозрительно`,`Гроші потечуть, але у ваш бік і підозріло`,`Money flows, suspiciously your way`), fx:{mo:20, pp:-10}, go:'c_duma'},
      {t:tx(`Объявить вторник выходным, как Собянин`,`Оголосити вівторок вихідним, як Собянін`,`Make Tuesday a day off, Sobyanin-style`), h:tx(`Москва счастлива, работа стоит`,`Москва щаслива, робота стоїть`,`Moscow is happy, nothing gets done`), fx:{pp:15, mo:-10}, go:'c_duma'},
      {t:tx(`Ничего не подписывать`,`Нічого не підписувати`,`Sign nothing`), h:tx(`Страна живёт по инерции`,`Країна живе за інерцією`,`The country runs on autopilot`), idle:1, go:'c_west'}]},
c_duma:{d:4, pic:'peskov', scene:'hq', title:tx(`ГОСДУМА`,`ДЕРЖДУМА`,`THE DUMA`),
  text:tx(`Госдума собирается на внеочередное заседание и единогласно поддерживает вас. Так же единогласно, как всё, что было до вас.`,
          `Держдума збирається на позачергове засідання й одноголосно підтримує вас. Так само одноголосно, як усе, що було до вас, і все, що буде після.`,
          `The Duma holds an emergency session and backs you unanimously. Just as unanimously as it backed everything before you.`),
  ch:[{t:tx(`Разогнать Думу`,`Розігнати Думу`,`Dissolve the Duma`), h:tx(`Народ аплодирует, охрана нервничает`,`Народ аплодує, охорона нервує`,`The public applauds, security gets twitchy`), fx:{pp:15, se:-10}, go:'c_west'},
      {t:tx(`Оставить: пусть голосуют`,`Залишити: хай голосують`,`Keep it: let them vote`), h:tx(`Полезная мебель`,`Корисні меблі`,`Useful furniture`), fx:{gu:10}, go:'c_west'}]},
c_west:{d:4, pic:'prig@phone', scene:'hq', title:tx(`ЗАПАД ОБЕСПОКОЕН`,`ЗАХІД ЗАНЕПОКОЄНИЙ`,`THE WEST IS CONCERNED`),
  text:tx(`Запад «глубоко обеспокоен». Брюссель обеспокоен на 24 языках, Вашингтон, на одном, но громче.`,
          `Захід «глибоко занепокоєний». Брюссель занепокоєний 24 мовами, Вашингтон, однією, але гучніше. Київ просто дивиться й не заважає.`,
          `The West is "deeply concerned". Brussels is concerned in 24 languages, Washington in one, but louder.`),
  ch:[{t:tx(`Позвонить в Вашингтон`,`Подзвонити до Вашингтона`,`Call Washington`), h:tx(`Деньги разморозят, генералы обидятся`,`Гроші розморозять, генерали образяться`,`Assets unfrozen, generals offended`), fx:{gu:-10, mo:10, se:-10}, go:'c_luka'},
      {t:tx(`Не брать трубку`,`Не брати слухавку`,`Don't pick up`), h:tx(`Всё как было`,`Усе як було`,`Business as usual`), idle:1, go:'c_luka'},
      {t:tx(`Ответить в Telegram`,`Відповісти в Telegram`,`Reply on Telegram`), h:tx(`Народ смеётся, Запад гуглит перевод`,`Народ сміється, Захід гуглить переклад`,`The public laughs, the West googles a translation`), fx:{pp:10}, go:'c_luka'}]},
c_luka:{d:5, pic:'luka', scene:'hq', title:tx(`ПОСРЕДНИК ХОЧЕТ`,`ПОСЕРЕДНИК ХОЧЕ`,`THE MEDIATOR WANTS`),
  text:tx(`Лукашенко вызывается посредником между вами и мистером П, хотя никто не просил. Взамен он хочет «мелочь»: Смоленск, скидку на газ и место в кремлёвской хоккейной команде.`,
          `Лукашенко зголошується посередником між вами й містером П, хоча ніхто не просив. Натомість хоче «дрібницю»: Смоленськ, знижку на газ і місце в кремлівській хокейній команді. Смоленськ уперше чує, що він дрібниця.`,
          `Lukashenko volunteers to mediate between you and Mr. P, though nobody asked. In return he wants "a small thing": Smolensk, a gas discount and a spot on the Kremlin hockey team.`),
  ch:[{t:tx(`Отдать всё, кроме Смоленска`,`Віддати все, крім Смоленська`,`Give him everything but Smolensk`), h:tx(`Батька доволен, казна худеет`,`Батька задоволений, скарбниця худне`,`Lukashenko pleased, treasury thinner`), fx:{tl:15, mo:-15}, go:'c_valdai'},
      {t:tx(`Отдать и Смоленск`,`Віддати й Смоленськ`,`Throw in Smolensk too`), h:tx(`Батька в восторге, народ, нет`,`Батька в захваті, народ, ні`,`Lukashenko ecstatic, the public isn't`), fx:{tl:30, pp:-20}, go:'c_valdai'},
      {t:tx(`Отказать`,`Відмовити`,`Refuse`), h:tx(`Батька начнёт посредничать в другую сторону`,`Батька почне посередничати в інший бік`,`He'll start mediating for the other side`), fx:{tl:-25, se:-5}, go:'c_valdai'}]},
c_valdai:{d:5, pic:'mrp', scene:'road', title:tx(`ВАЛДАЙ`,`ВАЛДАЙ`,`VALDAI`),
  text:tx(`Борт мистера П видели над Валдаем, и с тех пор его видят везде. Песков сообщает, что президент работает в штатном режиме, не уточняя, в каком государстве.`,
          `Борт містера П бачили над Валдаєм, і відтоді його бачать скрізь. Пєсков повідомляє, що президент працює в штатному режимі, не уточнюючи, в якій державі.`,
          `Mr. P's plane was spotted over Valdai, and now it's spotted everywhere. Peskov says the president is working as normal, without specifying which country.`),
  ch:[{t:tx(`Предложить мистеру П переговоры`,`Запропонувати містеру П переговори`,`Offer Mr. P talks`), h:tx(`Гарантии крепче`,`Гарантії міцніші`,`Firmer guarantees`), fx:{gu:10, pp:-5}, go:'c_final'},
      {t:tx(`Объявить, что его больше нет у власти`,`Оголосити, що його більше немає при владі`,`Announce he's no longer in power`), h:tx(`Народ поверит, если любит вас`,`Народ повірить, якщо любить вас`,`The public believes it if they like you`), fx:{pp:10, gu:-15}, go:'c_final'},
      {t:tx(`Сделать вид, что ничего не происходит`,`Вдати, що нічого не відбувається`,`Pretend nothing is happening`), h:tx(`Как вся страна`,`Як уся країна`,`Like the rest of the country`), idle:1, go:'c_final'}]},
c_final:{d:7, pic:'prig', scene:'hq', title:tx(`СЕДЬМОЙ ДЕНЬ`,`СЬОМИЙ ДЕНЬ`,`DAY SEVEN`),
  text:tx(`Страна ждёт, кто выйдет к ней в понедельник: вы, мистер П или Лукашенко с хоккейной клюшкой. Губа: «Ставлю на клюшку».`,
          `Країна чекає, хто вийде до неї в понеділок: ви, містер П чи Лукашенко з хокейною ключкою. Країні, чесно кажучи, однаково.`,
          `The country waits to see who addresses it on Monday: you, Mr. P, or Lukashenko with a hockey stick. Guba: "My money's on the stick."`),
  ch:[{t:tx(`Выйти к стране самому`,`Вийти до країни самому`,`Address the nation yourself`), h:tx(`Решат народ и охрана`,`Вирішать народ і охорона`,`The public and your security decide`),
       end:C=> (C.pp>=55 && C.se>=40) ? 'ch3_chairman' : C.tl>=60 ? 'ch3_union' : 'ch3_valdai'},
      {t:tx(`Пропустить вперёд Лукашенко`,`Пропустити вперед Лукашенка`,`Let Lukashenko go first`), h:tx(`Если Батька вам доверяет`,`Якщо Батька вам довіряє`,`If Lukashenko trusts you`),
       end:C=> C.tl>=45 ? 'ch3_union' : 'ch3_valdai'},
      {t:tx(`Никуда не выходить`,`Нікуди не виходити`,`Stay put`), h:tx(`Посмотрим, заметит ли кто-нибудь`,`Подивимось, чи хтось помітить`,`Let's see if anyone notices`),
       end:C=> C.idle>=2 ? 'ch3_selfrun' : 'ch3_valdai'},
      {t:tx(`Сдать ключи и уехать в Минск`,`Здати ключі й поїхати до Мінська`,`Hand back the keys and move to Minsk`), need:C=>C.tl>=40, h:tx(`Батька примет, если денег хватит`,`Батька прийме, якщо грошей вистачить`,`Lukashenko takes you in, if the money holds`),
       end:C=> C.mo>=35 ? 'ch3_shawarma' : 'ch3_tent'}]},
};

// ===================== ENDINGS =====================
// Extra placeholders: {gu} guarantees, {mo} money, {se} security, {tl} Lukashenko, {pp} people, {mn} fighters, {id} idle choices, {wg} wigs, {c} city.
const E3 = {
  ch3_minister:{tier:'win', pic:'prig@map',
    title:tx(`ЗАММИНИСТРА ПО СНАРЯДАМ`,`ЗАСТУПНИК МІНІСТРА ЗІ СНАРЯДІВ`,`DEPUTY MINISTER OF SHELLS`),
    text:tx(`Вы сидите в кабинете на Фрунзенской под табличкой «Заместитель министра по снабжению». Снарядов по-прежнему нет, но теперь это ваша зона ответственности. Каждое утро вы записываете голосовое «Где снаряды?» и отправляете его самому себе.`,
            `Ви сидите в кабінеті на Фрунзенській під табличкою «Заступник міністра з постачання». Снарядів, як і раніше, немає, але тепер це ваша зона відповідальності. Щоранку ви записуєте голосове «Де снаряди?» і надсилаєте його самому собі. Відповіді, як і в усьому міністерстві, немає.`,
            `You sit in an office on Frunzenskaya under a nameplate reading "Deputy Minister for Supply". There still aren't any shells, but now that's your department. Every morning you record a voice note asking "Where are the shells?" and send it to yourself.`),
    why:tx(`Почему: гарантии {gu} из 100, в Кремле решили, что вас дешевле назначить, чем ловить.`,
           `Чому: гарантії {gu} зі 100, у Кремлі вирішили, що вас дешевше призначити, ніж ловити.`,
           `Why: guarantees at {gu}/100, the Kremlin figured appointing you was cheaper than chasing you.`)},
  ch3_forgiven:{tier:'neu', pic:'peskov',
    title:tx(`ПРОЩЁН`,`ПРОБАЧЕНИЙ`,`FORGIVEN (FOR NOW)`),
    text:tx(`Песков сообщает, что дело закрыто, а вы «вернулись к бизнесу». Школьные столовые снова ваши, котлеты те же. Страна делает вид, что субботы не было, и у неё это отлично получается.`,
            `Пєсков повідомляє, що справу закрито, а ви «повернулися до бізнесу». Шкільні їдальні знову ваші, котлети ті самі. Країна вдає, що суботи не було, у росії це національний вид спорту.`,
            `Peskov announces the case is closed and you have "returned to business". The school cafeterias are yours again, same cutlets. The whole country pretends Saturday never happened, and it's very good at that.`),
    why:tx(`Почему: гарантии {gu}, охрана {se}, достаточно, чтобы вас простили, и мало, чтобы вас боялись.`,
           `Чому: гарантії {gu}, охорона {se}, досить, щоб вас пробачили, і замало, щоб вас боялися.`,
           `Why: guarantees {gu}, security {se}, enough to be forgiven, not enough to be feared.`)},
  ch3_buffet:{tier:'lose', pic:'peskov',
    title:tx(`ЗАДЕРЖАН У БУФЕТА`,`ЗАТРИМАНИЙ БІЛЯ БУФЕТУ`,`ARRESTED AT THE BUFFET`),
    text:tx(`Переговоры идут прекрасно до перерыва на кофе. У буфета двое в штатском вежливо берут вас под руки и предлагают продолжить разговор в другом месте. Пирожок вы так и не доели.`,
            `Переговори йдуть чудово до кава-брейку. Біля буфету двоє в цивільному ввічливо беруть вас під руки й пропонують продовжити розмову деінде. Пиріжок ви так і не доїли: гарантії, як з'ясувалося, діяли тільки до буфету.`,
            `Talks go beautifully until the coffee break. At the buffet two men in plain clothes politely take your arms and suggest continuing elsewhere. You never finished the pastry.`),
    why:tx(`Почему: гарантии {gu} из 100 и охрана {se}, обещание без бумаги и без людей за спиной закончилось у первого же стола с закусками.`,
           `Чому: гарантії {gu} зі 100 і охорона {se}, обіцянка без паперу й без людей за спиною скінчилася біля першого ж столу із закусками.`,
           `Why: guarantees {gu}/100 and security {se}, a promise with no paper and no muscle behind it ended at the first snack table.`)},
  ch3_double:{tier:'secret', pic:'prig@think',
    title:tx(`ДВОЙНИК НА РАБОТЕ`,`ДВІЙНИК НА РОБОТІ`,`THE DOUBLE CLOCKS IN`),
    text:tx(`На встречу едет человек в вашем парике и с вашей интонацией. Он соглашается со всем, подписывает всё и получает благодарность. Вы смотрите новости с дачи и впервые за год высыпаетесь.`,
            `На зустріч їде чоловік у вашій перуці й з вашою інтонацією. Він погоджується з усім, підписує все й отримує подяку, у Кремлі різниці не помітили, там давно звикли розмовляти з двійниками. Ви дивитеся новини з дачі й уперше за рік висипаєтеся.`,
            `A man in your wig, with your intonation, goes to the meeting. He agrees to everything, signs everything and gets thanked. You watch the news from the dacha and get your first full night's sleep in a year.`),
    why:tx(`Почему: париков в гримёрках маршрута вы собрали {wg}, одного двойника в Кремле больше, одного меньше, никто не считает.`,
           `Чому: перук у гримерках маршруту ви зібрали {wg}, одним двійником у Кремлі більше, одним менше, ніхто не рахує.`,
           `Why: you collected {wg} wigs from dressing rooms along the route, one more body double in the Kremlin, nobody's counting.`)},
  ch3_shawarma:{tier:'win', pic:'luka',
    title:tx(`«МАРШ ВКУСА»`,`«МАРШ СМАКУ»`,`MARCH OF FLAVOR`),
    text:tx(`Вы открываете в Минске сеть шаурмичных «Марш справедливости». Лукашенко лично режет ленточку и просит добавить в лаваш драники. Бойцы на раздаче, очередь до проспекта Независимости.`,
            `Ви відкриваєте в Мінську мережу шаурмичних «Марш справедливості». Лукашенко особисто перерізає стрічку й просить додати в лаваш деруни. Бійці на роздачі, черга до проспекту Незалежності, єдиний марш у Мінську, який дозволили.`,
            `You open a shawarma chain in Minsk called "March of Justice". Lukashenko cuts the ribbon himself and asks for potato pancakes in the wrap. Your fighters work the counter; the line stretches down Independence Avenue.`),
    why:tx(`Почему: доверие Батьки {tl}, денег {mo}, хватило на аренду на проспекте и разрешение никуда не уезжать.`,
           `Чому: довіра Батьки {tl}, грошей {mo}, вистачило на оренду на проспекті й дозвіл нікуди не їхати.`,
           `Why: Lukashenko's trust {tl}, money {mo}, enough for a lease on the avenue and permission to stay put.`)},
  ch3_tent:{tier:'neu', pic:'prig@road',
    title:tx(`ЗАБЫТЫЙ В ПАЛАТКЕ`,`ЗАБУТИЙ У НАМЕТІ`,`FORGOTTEN IN A TENT`),
    text:tx(`Палаточный лагерь под Осиповичами пустеет: бойцы разъехались, комары остались. Вы учите белорусских срочников копать окопы и ждёте звонков, которых нет. Даже Песков, когда его о вас спрашивают, переспрашивает фамилию.`,
            `Наметовий табір під Осиповичами порожніє: бійці роз'їхалися, комарі лишилися. Ви вчите білоруських строковиків копати окопи й чекаєте дзвінків, яких немає. Навіть Пєсков, коли його про вас питають, перепитує прізвище.`,
            `The tent camp near Asipovichy empties out: the fighters leave, the mosquitoes stay. You teach Belarusian conscripts to dig trenches and wait for calls that never come. Even Peskov, asked about you, needs your name repeated.`),
    why:tx(`Почему: денег {mo}, доверие Батьки {tl}, на шаурмичную не хватило, на возвращение тоже.`,
           `Чому: грошей {mo}, довіра Батьки {tl}, на шаурмичну не вистачило, на повернення теж.`,
           `Why: money {mo}, Lukashenko's trust {tl}, not enough for a shawarma place, or a ticket back.`)},
  ch3_africa:{tier:'win', pic:'prig@road',
    title:tx(`АФРИКАНСКИЙ ХОЛДИНГ`,`АФРИКАНСЬКИЙ ХОЛДИНГ`,`AFRICA, INCORPORATED`),
    text:tx(`Вы остаётесь в Банги: прииск, радиостанция, конкурс красоты и три правительства, которые советуются с вами раньше, чем со своими министрами. Москва присылает поздравления, Минск, картошку. Местное радио крутит ваши голосовые между прогнозом погоды и гимном.`,
            `Ви лишаєтеся в Бангі: копальня, радіостанція, конкурс краси й три уряди, які радяться з вами раніше, ніж зі своїми міністрами. Москва надсилає вітання й рахунок за частку, Мінськ, бульбу. Місцеве радіо крутить ваші голосові між прогнозом погоди й гімном.`,
            `You stay in Bangui: a gold mine, a radio station, a beauty pageant and three governments that consult you before their own ministers. Moscow sends congratulations; Minsk sends potatoes. Local radio plays your voice notes between the weather and the anthem.`),
    why:tx(`Почему: денег {mo} из 100 и охрана {se}, в Африке это уже не бизнес, а министерство.`,
           `Чому: грошей {mo} зі 100 і охорона {se}, в Африці це вже не бізнес, а міністерство.`,
           `Why: money {mo}/100 and security {se}, in Africa that's not a business anymore, that's a ministry.`)},
  ch3_republic:{tier:'win', pic:'luka',
    title:tx(`РЕСПУБЛИКА ПРИЗНАНА`,`РЕСПУБЛІКУ ВИЗНАНО`,`THE REPUBLIC IS RECOGNIZED`),
    text:tx(`{c} становится республикой, которую признали две страны: Беларусь и Центральноафриканская Республика. Посольство ЦАР открывается в шаурмичной у вокзала. Москва называет это «временным недоразумением», как и всё постоянное.`,
            `{c} стає республікою, яку визнали дві країни: Білорусь і Центральноафриканська Республіка. Посольство ЦАР відкривається в шаурмичній біля вокзалу. Москва називає це «тимчасовим непорозумінням»; у неї таких «тимчасових» уже кілька, і всі з прапорами.`,
            `{c} becomes a republic recognized by exactly two countries: Belarus and the Central African Republic. The CAR embassy opens in a shawarma place by the station. Moscow calls it "a temporary misunderstanding", which around here is how permanent things start.`),
    why:tx(`Почему: народ {pp}%, доверие Батьки {tl}, признание нашлось там, где у вас были друзья и картошка.`,
           `Чому: народ {pp}%, довіра Батьки {tl}, визнання знайшлося там, де у вас були друзі й бульба.`,
           `Why: {pp}% public support and Lukashenko's trust at {tl}, recognition came from where you had friends and potatoes.`)},
  ch3_toll:{tier:'win', pic:'prig@map',
    title:tx(`ПЛАТНАЯ ТРАССА`,`ПЛАТНА ТРАСА`,`TOLL ROAD TYCOON`),
    text:tx(`Республику вы продаёте обратно Москве за концессию на трассу М4. Флаг со штаба снимают, шлагбаумы ставят. Теперь все колонны на Москву, включая ваши, едут за деньги.`,
            `Республіку ви продаєте назад Москві за концесію на трасу М4. Прапор зі штабу знімають, шлагбауми ставлять. Тепер усі колони на Москву, включно з вашими, їдуть за гроші, а «Ахмат», зі знижкою.`,
            `You sell the republic back to Moscow for the M4 toll concession. The flag comes off the HQ, the barriers go up. Every column heading for Moscow, yours included, now pays at the booth.`),
    why:tx(`Почему: денег {mo}, гарантии {gu}: Кремлю оказалось проще отдать вам дорогу, чем отнять город.`,
           `Чому: грошей {mo}, гарантії {gu}: Кремлю виявилося простіше віддати вам дорогу, ніж відібрати місто.`,
           `Why: money {mo}, guarantees {gu}, handing you the road was easier for the Kremlin than taking the town.`)},
  ch3_governor:{tier:'neu', pic:'prig@phone',
    title:tx(`ГУБЕРНАТОР ПО НАЗНАЧЕНИЮ`,`ГУБЕРНАТОР ЗА ПРИЗНАЧЕННЯМ`,`APPOINTED GOVERNOR`),
    text:tx(`Город возвращается в федерацию, а вас указом сажают в кресло губернатора. Вы по-прежнему ругаете Минобороны в Telegram, только теперь с официального аккаунта и согласовав текст.`,
            `Місто повертається до федерації, а вас указом садять у крісло губернатора. Ви, як і раніше, лаєте Міноборони в Telegram, тільки тепер з офіційного акаунта й погодивши текст. У росії навіть бунт працює за погодженням.`,
            `The town rejoins the federation and you get the governor's chair by decree. You still bash the MoD on Telegram, only now from an official account with the text pre-approved.`),
    why:tx(`Почему: гарантии {gu} из 100: Москва поверила вам ровно настолько, чтобы назначить, но не настолько, чтобы не проверять.`,
           `Чому: гарантії {gu} зі 100: Москва повірила вам рівно настільки, щоб призначити, але не настільки, щоб не перевіряти.`,
           `Why: guarantees {gu}/100: Moscow trusted you enough to appoint you, not enough to stop checking.`)},
  ch3_moat:{tier:'neu', pic:'army',
    title:tx(`ГОРОД-ОСТРОВ`,`МІСТО-ОСТРІВ`,`ISLAND TOWN`),
    text:tx(`Экскаваторы дорыли ров, и {c} стал островом. Переговоры зашли в тупик, зато открылись лодочная станция и паромная переправа. Москва и республика делают вид, что друг друга не замечают, и оба отлично справляются.`,
            `Екскаватори дорили рів, і {c} став островом. Переговори в глухому куті, зате відкрилися човнова станція й поромна переправа. Це перший рів у росії, виритий вчасно і за кошторисом.`,
            `The excavators finish the moat and {c} becomes an island. Talks stall, but a boat rental and a ferry open. Moscow and the republic pretend not to see each other, and both are excellent at it.`),
    why:tx(`Почему: охрана {se}, штурмовать вас дорого, а договориться не о чем: народ {pp}%, гарантии {gu}.`,
           `Чому: охорона {se}, штурмувати вас дорого, а домовитися нема про що: народ {pp}%, гарантії {gu}.`,
           `Why: security {se} makes storming you expensive, and there's nothing to agree on: {pp}% support, guarantees {gu}.`)},
  ch3_chairman:{tier:'win', pic:'prig@tv',
    title:tx(`ПРЕДСЕДАТЕЛЬ КУХОННОГО СОВЕТА`,`ГОЛОВА КУХОННОЇ РАДИ`,`CHAIRMAN OF THE KITCHEN COUNCIL`),
    text:tx(`В понедельник страна видит вас в эфире: «Председатель Временного кухонного совета». Министерства переименованы в цеха, Госдума, в дегустационную комиссию. Мистер П, по последним данным, всё ещё на Валдае и тоже смотрит.`,
            `У понеділок країна бачить вас в ефірі: «Голова Тимчасової кухонної ради». Міністерства перейменовано на цехи, Держдуму, на дегустаційну комісію. Росіяни сприймають зміну влади спокійно: головне, щоб по телевізору хтось був.`,
            `On Monday the nation sees you on air as "Chairman of the Provisional Kitchen Council". Ministries become workshops; the Duma becomes the tasting committee. Mr. P, by the latest reports, is still at Valdai, watching too.`),
    why:tx(`Почему: народ {pp}%, охрана {se}, за неделю никто не придумал, кем вас заменить.`,
           `Чому: народ {pp}%, охорона {se}, за тиждень ніхто не придумав, ким вас замінити.`,
           `Why: {pp}% support and security {se}, in a week nobody figured out who could replace you.`)},
  ch3_union:{tier:'neu', pic:'luka',
    title:tx(`ПОСРЕДНИК ЗАБРАЛ ВСЁ`,`ПОСЕРЕДНИК ЗАБРАВ УСЕ`,`THE MEDIATOR TAKES IT ALL`),
    text:tx(`В понедельник к стране выходит Лукашенко: он помирил всех со всеми и теперь возглавляет Союзное государство. Вам достаётся пост вице-премьера по питанию, мистеру П, почётного хоккеиста. Посредник, как обычно, забрал больше всех.`,
            `У понеділок до країни виходить Лукашенко: він помирив усіх з усіма й тепер очолює Союзну державу. Вам дістається посада віцепрем'єра з харчування, містеру П, почесного хокеїста. росію врешті поглинула Білорусь, і ніхто навіть не опирався.`,
            `On Monday it's Lukashenko who addresses the nation: he reconciled everyone with everyone and now runs the Union State. You get Deputy PM for Catering; Mr. P gets honorary hockey player. As usual, the mediator walked off with the most.`),
    why:tx(`Почему: доверие Батьки {tl}, пока вы с мистером П тянули страну каждый на себя, третий забрал её целиком.`,
           `Чому: довіра Батьки {tl}, поки ви з містером П тягнули країну кожен на себе, третій забрав її цілком.`,
           `Why: Lukashenko's trust at {tl}, while you and Mr. P each pulled the country your way, the third guy took the whole thing.`)},
  ch3_valdai:{tier:'lose', pic:'mrp',
    title:tx(`ВОЗВРАЩЕНИЕ С ВАЛДАЯ`,`ПОВЕРНЕННЯ З ВАЛДАЮ`,`BACK FROM VALDAI`),
    text:tx(`В понедельник мистер П возвращается с Валдая. Вас не арестовывают: охрана Кремля просто снова оказывается его охраной, а ваш пропуск перестаёт открывать двери. Вы выходите через Спасские ворота с экскурсионной группой из Самары.`,
            `У понеділок містер П повертається з Валдаю. Вас не заарештовують: охорона Кремля просто знову виявляється його охороною, а ваша перепустка перестає відчиняти двері. Ви виходите через Спаську браму з екскурсійною групою із Самари, і ніхто з групи не помічає, що скінчилася епоха.`,
            `On Monday Mr. P comes back from Valdai. Nobody arrests you: the Kremlin guards simply turn out to be his guards again, and your badge stops opening doors. You leave through the Spasskaya gate with a tour group from Samara.`),
    why:tx(`Почему: народ {pp}%, охрана {se}, доверие Батьки {tl}, ни одной опоры не хватило, чтобы пережить понедельник.`,
           `Чому: народ {pp}%, охорона {se}, довіра Батьки {tl}, жодної опори не вистачило, щоб пережити понеділок.`,
           `Why: {pp}% support, security {se}, Lukashenko's trust {tl}, not one pillar strong enough to survive Monday.`)},
  ch3_selfrun:{tier:'secret', pic:'prig@think',
    title:tx(`СТРАНА НЕ ЗАМЕТИЛА`,`КРАЇНА НЕ ПОМІТИЛА`,`NOBODY NOTICED`),
    text:tx(`Неделю вы ничего не подписываете, никому не звоните и не выходите в эфир. Пенсии приходят, поезда ходят, Песков комментирует. Страна прекрасно работает без руководства и, похоже, так работала всегда.`,
            `Тиждень ви нічого не підписуєте, нікому не дзвоните й не виходите в ефір. Пенсії приходять, потяги ходять, Пєсков коментує. Країна чудово працює без керівництва, і, схоже, саме тому досі працює.`,
            `For a week you sign nothing, call no one and never go on air. Pensions arrive, trains run, Peskov comments. The country runs perfectly well with nobody in charge and, apparently, always has.`),
    why:tx(`Почему: решений «ничего не делать» за неделю: {id}, и никто не увидел разницы с прежней властью.`,
           `Чому: рішень «нічого не робити» за тиждень: {id}, і ніхто не побачив різниці з попередньою владою.`,
           `Why: {id} "do nothing" decisions in a week, and nobody could tell you apart from the previous management.`)},
};
for(const k in E3) E3[k].ch3end = 1;
Object.assign(ENDINGS, E3);

// ===================== FATES (deal branch) + Guba in New York =====================
const J = (...a) => ({ru:a.map(x=>x.ru).join('\n'), uk:a.map(x=>x.uk).join('\n'), en:a.map(x=>x.en).join('\n')});
const FP = {
  ch3_minister:tx(`Пригожин: подписывает приказы на поставки самому себе. Читает их редко.`,`Пригожин: підписує накази на постачання самому собі. Читає їх рідко.`,`Prigozhin: signs supply orders addressed to himself. Rarely reads them.`),
  ch3_forgiven:tx(`Пригожин: столовые, котлеты, звонок от Пескова раз в квартал «просто узнать».`,`Пригожин: їдальні, котлети, дзвінок від Пєскова раз на квартал «просто дізнатися».`,`Prigozhin: cafeterias, cutlets, and a call from Peskov every quarter, "just checking in".`),
  ch3_double:tx(`Пригожин: на даче. Почту за него получает двойник.`,`Пригожин: на дачі. Пошту за нього отримує двійник.`,`Prigozhin: at the dacha. The double collects his mail.`),
  ch3_shawarma:tx(`Пригожин: франшиза на четыре города, Батька требует долю драников.`,`Пригожин: франшиза на чотири міста, Батька вимагає частку дерунів.`,`Prigozhin: a franchise in four cities; Lukashenko wants a cut of the potato pancakes.`),
  ch3_tent:tx(`Пригожин: Осиповичи, окопы, комары. Ждёт звонка.`,`Пригожин: Осиповичі, окопи, комарі. Чекає дзвінка.`,`Prigozhin: Asipovichy, trenches, mosquitoes. Waiting for a call.`),
  ch3_africa:tx(`Пригожин: Банги, радио, жюри конкурса. Присылает открытки.`,`Пригожин: Бангі, радіо, журі конкурсу. Надсилає листівки.`,`Prigozhin: Bangui, radio, pageant jury. Sends postcards.`),
  ch3_buffet:tx(`Пригожин: разговор продолжается в другом месте. Пирожок не вернули.`,`Пригожин: розмова триває деінде. Пиріжок не повернули.`,`Prigozhin: the conversation continues elsewhere. The pastry was never returned.`),
};
const GNY = tx(`Губа: через год в Нью-Йорке. Ведёт политический стрим, объясняет Россию всем подряд, спорит с чатом. Золики не расходятся.`,
  `Губа: за рік у Нью-Йорку. Веде політичний стрим, пояснює росію всім підряд, сперечається з чатом. Золіки не розходяться.`,
  `Guba: a year later he's in New York, streaming politics, explaining Russia to anyone who'll listen and arguing with his chat. The zoliks stay.`);
const GNY_STREAM = tx(`Губа: Нью-Йорк, стрим про политику. Батька иногда заходит в чат из Минска и перебивает.`,
  `Губа: Нью-Йорк, стрим про політику. Батька іноді заходить у чат із Мінська й перебиває.`,
  `Guba: New York, political stream. Lukashenko sometimes joins the chat from Minsk and interrupts.`);
const GNY_OFFER = tx(`Губа: письмо из Нью-Йорка оказалось настоящим. Теперь он там, объясняет Россию всем и спорит с чатом. Золики переехали следом.`,
  `Губа: лист із Нью-Йорка виявився справжнім. Тепер він там, пояснює росію всім і сперечається з чатом. Золіки переїхали слідом.`,
  `Guba: the email from New York turned out to be real. He's there now, explaining Russia to everyone and arguing with his chat. The zoliks followed.`);
const GNY_QUIET = tx(`Губа: интернет в усадьбе так и не включили, и он уехал в Нью-Йорк, где вай-фай ловится не только на сарае. Стримит политику, спорит с чатом.`,
  `Губа: інтернет в садибі так і не ввімкнули, і він поїхав до Нью-Йорка, де вай-фай ловить не лише на сараї. Стрімить політику, сперечається з чатом.`,
  `Guba: the farmstead internet never came back on, so he moved to New York, where wifi works somewhere besides the barn. Streams politics, argues with his chat.`);
const GBUF = tx(`Губа: ждал в машине на парковке, дослушал по рации и уехал в Новокузнецк. Ведёт канал про рыбалку, о политике ни слова.`,
  `Губа: чекав у машині на парковці, дослухав по рації й поїхав до Новокузнецька. Веде канал про риболовлю, про політику ні слова.`,
  `Guba: waited in a car in the parking lot, listened to the end on the radio and went home to Novokuznetsk. Runs a fishing channel, no politics.`);
const UDRILL = tx(`Уткин: остаётся в лесу и гоняет территориальную оборону. Единственный человек, которого Батька не перебивает.`,
  `Уткін: лишається в лісі й ганяє територіальну оборону. Єдина людина, яку Батька не перебиває.`,
  `Utkin: stays in the forest drilling the territorial defence. The only man Lukashenko never interrupts.`);
const UBEE = tx(`Уткин: остаётся при усадьбе. Завёл пасеку, мёд продаёт Батьке.`,
  `Уткін: лишається при садибі. Завів пасіку, мед продає Батьці.`,
  `Utkin: stays on at the farmstead. Keeps bees and sells the honey to Lukashenko.`);
const UAFR = tx(`Уткин: улетел в Банги вместе с инструкторами. Говорит, что в лесу было лучше.`,
  `Уткін: полетів до Бангі разом з інструкторами. Каже, що в лісі було краще.`,
  `Utkin: flew to Bangui with the instructors. Says the forest was better.`);
const USYR = tx(`Уткин: отказался от кабинета и уехал в Сирию помогать Асаду. Ни с кем не прощался.`,
  `Уткін: відмовився від кабінету й поїхав до Сирії допомагати Асаду. Ні з ким не прощався.`,
  `Utkin: turned down the office and left for Syria to help Assad. Said goodbye to no one.`);
const UQUEUE = tx(`Уткин: стоит у входа в шаурмичную и следит за очередью. Очередь следит за ним.`,
  `Уткін: стоїть біля входу в шаурмичну й стежить за чергою. Черга стежить за ним.`,
  `Utkin: stands at the shawarma place door watching the queue. The queue watches him back.`);
const LHI = tx(`Лукашенко: уверен, что всех спас. Звонит, перебивает.`,`Лукашенко: певен, що всіх урятував. Дзвонить, перебиває.`,`Lukashenko: convinced he saved everyone. Calls, interrupts.`);
const LLO = tx(`Лукашенко: обижен. Картошку присылает без записки.`,`Лукашенко: ображений. Картоплю надсилає без записки.`,`Lukashenko: offended. Sends potatoes with no note.`);

function ch3Fates(id, C){
  const f = C.f || {}, buf = id==='ch3_buffet';
  const g = buf ? GBUF : f.gOffer ? GNY_OFFER : f.gStream ? GNY_STREAM : f.gQuiet ? GNY_QUIET : GNY;
  const drilled = f.spud==='drill' || f.spud==='both' || f.utDrill || f.utShow;
  const u = id==='ch3_africa' ? UAFR : f.spud==='dig' ? UBEE : drilled ? UDRILL
    : (id==='ch3_shawarma' ? UQUEUE : (id==='ch3_minister' || id==='ch3_forgiven' || id==='ch3_double') ? USYR : UDRILL);
  const parts = [FP[id], g, u];
  if(C.tl>=55) parts.push(LHI); else if(C.tl<=30) parts.push(LLO);
  return J.apply(null, parts); }

// Guba in New York on endings where chapter 3 may be skipped
const GMAIN = {
  belarus:GNY,
  justice:tx(`Губа: Нью-Йорк, стрим про политику. Шойгу и Герасимов у него в каждом выпуске, золики считают, сколько раз он скажет «по здоровью».`,
    `Губа: Нью-Йорк, стрім про політику. Шойгу і Герасимов у кожному випуску, золіки рахують, скільки разів він скаже «за станом здоров'я».`,
    `Guba: New York, political stream. Shoigu and Gerasimov are in every episode; the zoliks keep count of how often he says "for health reasons".`),
  dayoff:tx(`Губа: Нью-Йорк, стрим. Каждый выпуск начинает с «у нас в Москве был выходной», а потом спорит с чатом про Россию.`,
    `Губа: Нью-Йорк, стрім. Кожен випуск починає з «у нас у Москві був вихідний», а потім сперечається з чатом про росію.`,
    `Guba: New York, streaming. Opens every episode with "back in Moscow we had a day off", then argues with his chat about Russia.`),
  gubadeal:tx(`Губа: Нью-Йорк, стрим про политику. Рассказывает, что договор был «скучный, но все живы», и спорит с чатом по каждому пункту.`,
    `Губа: Нью-Йорк, стрім про політику. Розповідає, що угода була «нудна, але всі живі», і сперечається з чатом за кожен пункт.`,
    `Guba: New York, political stream. Says the deal was "boring, but everyone's alive", and argues with his chat over every clause.`),
  africa:tx(`Губа: Нью-Йорк, стрим. Говорит, что босс «в Белоруссии», золики давно не спрашивают, в какой именно.`,
    `Губа: Нью-Йорк, стрім. Каже, що бос «у Білорусі», золіки давно не питають, у якій саме.`,
    `Guba: New York, streaming. Says the boss is "in Belarus"; the zoliks stopped asking which one.`),
};
for(const id in GMAIN){ const E = ENDINGS[id]; if(!E || !E.text || E._gubaNY) continue;
  const t = E.text; if(typeof t!=='object' || !t.ru || !t.uk || !t.en) continue;
  E.text = {ru:t.ru+'\n\n'+GMAIN[id].ru, uk:t.uk+'\n\n'+GMAIN[id].uk, en:t.en+'\n\n'+GMAIN[id].en}; E._gubaNY = 1; }

// ===================== ENGINE =====================
function ch3Start(from){ const br = ch3Branch(from); if(!br || !S) return;
  const E = ENDINGS[from];
  S.ch3 = {from, br, at:START[br], n:0, idle:0, path:[],
    gu: cl(25 + S.luka*0.25 - S.rage*0.2 + (E.tier==='win'?15:0) + (S.flags.dealDone?10:0)),
    mo: cl(20 + S.hype*0.3 + (S.wigs||0)*5 + (from==='africa'?25:0)),
    se: cl(S.fighters/250 + S.morale*0.2 - (S.flags.abandoned?10:0)),
    tl: cl(S.luka), pp: cl(S.love), mn: Math.max(0, Math.round(S.fighters)),
    city: S.ch2 && S.ch2.city!=null ? S.ch2.city : S.pos};
  S.end = null; S.queue = []; S.reports = [];
  log(T(UI.ch3Log) + ': ' + T(UI.ch3BtnH), 'good'); save(); ch3Show(); }

function ch3Show(){ const C = S.ch3; let sc = CH3[C.at]; if(!sc){ C.at = START[C.br]; sc = CH3[C.at]; }
  const intro = C.at===START[C.br] ? T(INTRO[C.from] || INTRO._) + ' ' : '';
  const city = cityName(), txt = (intro + T(sc.text)).split('{c}').join(city);
  const chs = sc.ch.filter(c=>!c.need || c.need(C, S));
  const btns = chs.map((c,i)=>({html:`${i+1}. ${T(c.t)}${c.h?`<span class="hint">${T(c.h)}</span>`:''}<span class="fx">${ch3Fx(c.fx)}</span>`, fn:()=>ch3Choose(sc, c)}));
  if(C.n>0 && UNDO.length) btns.push({html:`<span class="undo-s">↶ ${T(UI.undo)}</span>`, fn:undo});
  present({pic: hasPic(sc.pic) ? sc.pic : null, scene: sc.scene || 'hq',
    time: T(UI.ch3Tag) + ' · ' + T(UI.ch3Day) + ' ' + (sc.d||1) + ' ' + ch3Stats(),
    title: T(sc.title).split('{c}').join(city.toUpperCase()), text: txt, buttons: btns}); }

function ch3Choose(sc, c){ const C = S && S.ch3; if(!C || S.end) return;
  snap(); C.n++; C.path.push(C.at);
  ch3Apply(c.fx); if(c.idle) C.idle++;
  if(c.set){ C.f = C.f || {}; Object.assign(C.f, c.set); }
  log('III · ' + T(sc.title) + ': ' + T(c.t));
  const end = typeof c.end==='function' ? c.end(C, S) : c.end;
  if(end){ C.ended = end; finish(end); return; }
  C.at = typeof c.go==='function' ? c.go(C, S) : c.go; save(); ch3Show(); }

function ch3AddBtn(id){ const box = $('end-btns'); if(!box || box.querySelector('.ch3-go')) return;
  const b = document.createElement('button'); b.className = 'ch3-go';
  b.innerHTML = `${T(UI.ch3Btn)}<span class="hint">${T(UI.ch3BtnH)}</span>`;
  b.onclick = ev => { if(ev && ev.stopPropagation) ev.stopPropagation(); if(typing) return typing.done(); ch3Start(id); };
  box.insertBefore(b, box.firstChild || null); if(!typing) b.classList.add('in'); }

// ---- hooks ----
const _finish3 = finish;
finish = function(id){
  try { const C = S && S.ch3, E = ENDINGS[id]; if(E && E.ch3end){ if(C && C.br==='deal' && FP[id]) E.epi = ch3Fates(id, C); else if(E.epi && E._fates) delete E.epi; if(E.epi) E._fates = 1; } } catch(e){ console.warn(e); }
  const r = _finish3.apply(this, arguments);
  try { if(!window.__autoplay && S && S.end===id && !S.ch3 && ch3Branch(id)) ch3AddBtn(id); } catch(e){ console.warn(e); }
  return r; };
const _nextEvent3 = nextEvent;
nextEvent = function(){ if(S && S.ch3 && !S.end && !window.__autoplay) return ch3Show(); return _nextEvent3.apply(this, arguments); };
const _render3 = render;
render = function(){ if(S && S.ch3 && !S.end && !window.__autoplay) return ch3Show(); return _render3.apply(this, arguments); };
const _fillWhy3 = fillWhy;
fillWhy = function(w){ const s = _fillWhy3.apply(this, arguments); const C = S && S.ch3; if(!C || !s) return s;
  const m = {gu:C.gu, mo:C.mo, se:C.se, tl:C.tl, pp:C.pp, mn:fmt(C.mn), id:C.idle, wg:S.wigs||0, c:cityName()};
  return s.replace(/\{(gu|mo|se|tl|pp|mn|id|wg|c)\}/g, (x,k)=> m[k]!=null ? m[k] : x); };

window.CH3 = CH3; window.ch3Start = ch3Start; window.ch3Branch = ch3Branch;
})();
