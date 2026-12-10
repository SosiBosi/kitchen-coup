// ===================== Last stand: defend any city =====================
// The chapter-2 defense mechanic, generalized. Triggers:
//  - kind 'siege':  the 3rd dig-in in the same city (used to be an instant "encircled" ending)
//  - kind 'akhmat': the deadline (23:00, June 24) with enough men (used to be an instant ending)
//  - kind 'rostov': chapter 2 (retreat / helicopter to Rostov), see rostov.js
Object.assign(UI, {
  stHdr:   tx(`ОБОРОНА: {c} · ЧАС {t}/{n}`, `ОБОРОНА: {c} · ГОДИНА {t}/{n}`, `HOLDING {c} · HOUR {t}/{n}`),
  stSiegeT:tx(`ВАС ОКРУЖАЮТ`, `ВАС ОТОЧУЮТЬ`, `THEY'RE CLOSING IN`),
  stSiege: tx(`{c}, третий час обороны. Выезды перекапывают экскаваторами, связь пропадает. Губа: «Уйти уже не дадут. Значит, держим город. Три атаки, и с нами будут говорить по-другому».`,
              `{c}, третя година оборони. Виїзди перекопують екскаваторами, зв'язок зникає. Губа: «Піти вже не дадуть. Значить, тримаємо місто. Три атаки, і з нами говоритимуть інакше».`,
              `Third hour in {c}. Excavators are trenching the exits, the network is dropping. Guba: "They won't let us leave now. So we hold the town. Three attacks, and they'll talk to us differently."`),
  stAkhT:  tx(`«АХМАТ» ПРИЕХАЛ`, `«АХМАТ» ПРИЇХАВ`, `AKHMAT HAS ARRIVED`),
  stAkh:   tx(`{c}, 23:00. Подходит «Ахмат», за ним Росгвардия. Впереди машина с оператором. Губа: «Снимать они умеют. Посмотрим, как они воюют. У нас {f} человек».`,
              `{c}, 23:00. Підходить «Ахмат», за ним Росгвардія. Попереду машина з оператором. Губа: «Знімати вони вміють. Подивимося, як вони воюють. У нас {f} людей».`,
              `23:00. Akhmat is approaching {c}, Rosgvardia behind them. A camera car leads the way. Guba: "They know how to film. Let's see how they fight. We have {f} men."`),
  stCntT:  tx(`Контратака`, `Контратака`, `Counterattack`),
  stCntH:  tx(`Ударить первыми, пока они разворачиваются. Если вы сильнее в полтора раза, атаки в этот час не будет`, `Ударити першими, поки вони розгортаються. Якщо ви сильніші в півтора раза, атаки цієї години не буде`, `Hit them first while they deploy. If you're 1.5× stronger, there's no attack this hour`),
  stCntOk: tx(`Вы ударили во фланг на марше. {w} отходят, бросив технику. Потери: {l}. Видео боя уже в сети, причём снимали они.`,
              `Ви вдарили у фланг на марші. {w} відходять, кинувши техніку. Втрати: {l}. Відео бою вже в мережі, причому знімали вони.`,
              `You hit their flank on the move. {w} fall back, leaving vehicles behind. Losses: {l}. The video is already online, and they filmed it.`),
  stCntBad:tx(`Сил не хватило: {w} встретили вас огнём. Потери: {l}, решимость −10.`,
              `Сил не вистачило: {w} зустріли вас вогнем. Втрати: {l}, рішучість −10.`,
              `Not enough strength: {w} met you with fire. Losses: {l}, morale −10.`),
  stStat:  tx(`Оборона {d}`, `Оборона {d}`, `Defenses {d}`),
  stNeed:  tx(`нужно в 1.5 раза больше сил`, `потрібно в 1.5 раза більше сил`, `need 1.5× their strength`),
});
const S_WAVES = {
  siege:  [{w:tx(`Росгвардия`,`Росгвардія`,`Rosgvardia`), p:4500}, {w:tx(`«Ахмат»`,`«Ахмат»`,`Akhmat`), p:7000, tik:1}, {w:tx(`армия с авиацией`,`армія з авіацією`,`the army with air support`), p:10000}],
  akhmat: [{w:tx(`«Ахмат»`,`«Ахмат»`,`Akhmat`), p:7000, tik:1}, {w:tx(`«Ахмат» и Росгвардия`,`«Ахмат» і Росгвардія`,`Akhmat and Rosgvardia`), p:10000}, {w:tx(`армия с авиацией`,`армія з авіацією`,`the army with air support`), p:12000}],
};
const g = (ru, uk, en) => tx(ru, uk, en);
const STAND_OPTS = [
  {id:'s_fort', rep:1, t:g(`Укрепиться в центре`,`Укріпитися в центрі`,`Fortify the centre`), h:g(`Бетонные блоки, мешки, пулемёты на крышах. Оборона +20`,`Бетонні блоки, мішки, кулемети на дахах. Оборона +20`,`Concrete blocks, sandbags, MGs on the roofs. Defenses +20`),
   def:20, res:g(`Администрацию обложили мешками. Глава района помогает носить, говорит, давно хотел ремонт.`,`Адміністрацію обклали мішками. Голова району допомагає носити, каже, давно хотів ремонт.`,`The town hall is sandbagged. The district head helps carry them, says he's wanted a renovation for years.`)},
  {id:'s_trucks', t:g(`Перекрыть въезды фурами`,`Перекрити в'їзди фурами`,`Block the roads with trucks`), h:g(`Оборона +10. Кремль злее`,`Оборона +10. Кремль лютіший`,`Defenses +10. The Kremlin gets angrier`),
   def:10, fx:{rage:5}, res:g(`Фуры встали ёлочкой. Водители получили по пять тысяч и ушли пить чай.`,`Фури стали ялинкою. Водії отримали по п'ять тисяч і пішли пити чай.`,`The trucks are parked in a herringbone. Each driver got five thousand roubles and went for tea.`)},
  {id:'s_militia', t:g(`Раздать оружие горожанам`,`Роздати зброю містянам`,`Arm the townspeople`), need:S=>S.love>=40, why:UI.needLove, wn:40,
   h:g(`Люди за нас, дадим им автоматы. +600 бойцов, Кремль взбесится`,`Люди за нас, дамо їм автомати. +600 бійців, Кремль сказиться`,`The people back us, hand out rifles. +600 fighters, the Kremlin explodes`),
   fx:{fighters:600, love:-10, rage:10}, res:g(`Очередь за автоматами выстроилась у военкомата. Впервые за год туда идут добровольно.`,`Черга за автоматами вишикувалася біля військкомату. Вперше за рік туди йдуть добровільно.`,`The rifle queue forms outside the draft office. First time all year anyone's gone there voluntarily.`)},
  {id:'s_tg', t:g(`Позвать своих через Telegram`,`Покликати своїх через Telegram`,`Call your people via Telegram`), need:S=>S.hype>=25, why:UI.needHype, wn:25,
   h:g(`Пост в канале, и люди едут из области. Хайп потратится`,`Пост у каналі, і люди їдуть з області. Хайп витратиться`,`One post and people drive in from the region. Spends hype`),
   fx:{hype:-20, fighters:400}, res:g(`Подъезжают «Приоры» и «Нивы». Один на тракторе, зато с флагом.`,`Під'їжджають «Пріори» й «Ниви». Один на тракторі, зате з прапором.`,`Ladas and Nivas pull in. One guy on a tractor, but he brought a flag.`)},
  {id:'s_ambush', t:g(`Засада на подходе`,`Засідка на підході`,`Ambush on the approach`), h:g(`Следующая атака будет на треть слабее. 100 человек в засаду`,`Наступна атака буде на третину слабша. 100 людей у засідку`,`The next attack hits a third weaker. 100 men go out`),
   fx:{fighters:-100}, set:'ambush', res:g(`Засада легла в лесополосе у трассы. Грибники обходят её стороной без лишних вопросов.`,`Засідка залягла в лісосмузі біля траси. Грибники обходять її стороною без зайвих питань.`,`The ambush is set in the treeline by the road. Mushroom pickers walk around it, no questions asked.`)},
  {id:'s_agit', t:g(`Агитация у тех, кто идёт на нас`,`Агітація серед тих, хто йде на нас`,`Talk to the troops coming at you`), h:g(`Шанс от хайпа: часть атакующих не пойдёт в бой`,`Шанс від хайпу: частина нападників не піде в бій`,`Hype-based odds: some attackers won't fight`),
   chance:S=>0.3 + S.hype/150, okSet:'agit', ok:g(`Срочники из подходящей колонны пишут в чат: «Мы не пойдём». Командиры делают вид, что не видят.`,`Строковики з колони, що підходить, пишуть у чат: «Ми не підемо». Командири вдають, що не бачать.`,`Conscripts in the approaching column text the chat: "We're not going." Their officers pretend not to see.`),
   failFx:{rage:5}, fail:g(`Ваши листовки собрали и сожгли перед строем. Видео прислали вам.`,`Ваші листівки зібрали й спалили перед строєм. Відео надіслали вам.`,`Your leaflets were collected and burned in front of the ranks. They sent you the video.`)},
  {id:'s_depot', t:g(`Вскрыть местный склад`,`Розкрити місцевий склад`,`Open the local depot`), h:g(`Ракета ПВО и гранатомёты. Оборона +5`,`Ракета ППО і гранатомети. Оборона +5`,`A MANPADS and RPGs. Defenses +5`),
   need:S=>!!ROUTE[S.pos].gar, why:g(`нет гарнизона`,`немає гарнізону`,`no garrison here`), def:5, fx:{aa:1, rage:5}, res:g(`На складе всё по описи. Опись 1987 года, но ракета нашлась.`,`На складі все за описом. Опис 1987 року, але ракету знайшли.`,`Everything matches the inventory. The inventory is from 1987, but there was a missile.`)},
  {id:'s_feed', t:g(`Накормить бойцов`,`Нагодувати бійців`,`Feed the men`), h:g(`Кейтеринг всё-таки ваш. Решимость +15`,`Кейтеринг усе-таки ваш. Рішучість +15`,`Catering is your trade after all. Morale +15`),
   fx:{morale:15}, res:g(`Котлеты, пюре, компот. Бойцы впервые за сутки едят сидя.`,`Котлети, пюре, компот. Бійці вперше за добу їдять сидячи.`,`Cutlets, mash, fruit compote. The men eat sitting down for the first time in a day.`)},
  {id:'s_luka', rep:1, t:g(`Позвонить Батьке`,`Подзвонити Батькові`,`Call Lukashenko`), h:g(`Батька ближе, Кремль остывает`,`Батька ближче, Кремль холоне`,`Lukashenko warms up, the Kremlin cools`),
   fx:{luka:20, rage:-10}, res:g(`«Женя, сиди там, никуда не уходи. Я сейчас всё решу». Слышно, как он одновременно говорит по второму телефону.`,`«Женю, сиди там, нікуди не йди. Я зараз усе вирішу». Чути, як він одночасно говорить по другому телефону.`,`"Zhenya, stay put. I'll sort it out." You can hear him on a second phone at the same time.`)},
  {id:'s_speech', t:g(`Выступить перед горожанами`,`Виступити перед містянами`,`Address the town`), h:g(`Народ и сеть снова за нас`,`Народ і мережа знову за нас`,`The people and the internet rally again`),
   fx:{love:10, hype:10}, res:g(`Вы говорите с брони. Аплодируют на словах «Шойгу» и «снаряды». Видео набирает миллион, пока вы слезаете.`,`Ви говорите з броні. Аплодують на словах «Шойгу» і «снаряди». Відео набирає мільйон, поки ви злазите.`,`You speak from a tank. Applause at "Shoigu" and "shells". The clip hits a million before you climb down.`)},
  {id:'s_church', free:1, t:g(`Зайти в местный храм`,`Зайти в місцевий храм`,`Visit the local church`), h:g(`Для души. Ничего не стоит`,`Для душі. Нічого не коштує`,`For the soul. Costs nothing`),
   fx:{popcorn:6, morale:3}, res:g(`Батюшка благословляет бойцов, технику и, на всякий случай, ваш телефон.`,`Батюшка благословляє бійців, техніку і, про всяк випадок, ваш телефон.`,`The priest blesses the men, the vehicles and, just in case, your phone.`)},
];
Object.assign(ENDINGS, {
  akhmatlost:{tier:'lose', pic:'kadyrov', title:tx(`ГОРОД ВЗЯТ`,`МІСТО ВЗЯТО`,`THE TOWN FALLS`),
    text:tx(`{n}, ночь. Оборона рассыпается. «Ахмат» входит в город под камеры, следом армия. Утром выходит видео: флаг над администрацией, бойцы в чистой форме, на заднем плане ваш «Тигр» без колёс. Вас в кадре нет. Вас ищут.`,
            `{n}, ніч. Оборона розсипається. «Ахмат» заходить у місто під камери, слідом армія. Зранку виходить відео: прапор над адміністрацією, бійці в чистій формі, на задньому плані ваш «Тигр» без коліс. Вас у кадрі немає. Вас шукають.`,
            `{n}, night. The defense falls apart. Akhmat enters the town on camera, the army behind them. In the morning comes the video: a flag over the town hall, men in clean uniforms, your wheel-less Tigr in the background. You're not in the shot. They're looking for you.`),
    why:tx(`Почему: к концу боя у вас осталось {f} бойцов и {m}% решимости, против трёх волн этого не хватило.`,
           `Чому: до кінця бою у вас лишилося {f} бійців і {m}% рішучості, проти трьох хвиль цього не вистачило.`,
           `Why: by the end you had {f} men and {m}% morale left, not enough against three waves.`)},
  standwon:{tier:'win', pic:'army', title:tx(`ГОРОД-ГЕРОЙ`,`МІСТО-ГЕРОЙ`,`HERO CITY`),
    text:tx(`{n}. Третья атака захлёбывается на въезде. К утру по городу больше никто не стреляет, а в обед звонят из Кремля. Голос вежливый: «Евгений Викторович, давайте без телевидения». Через неделю вы получаете гарантии, а город, новый асфальт.`,
            `{n}. Третя атака захлинається на в'їзді. До ранку по місту більше ніхто не стріляє, а в обід дзвонять із Кремля. Голос ввічливий: «Євгене Вікторовичу, давайте без телебачення». За тиждень ви отримуєте гарантії, а місто, новий асфальт.`,
            `The third assault stalls at the edge of {n}. By morning nobody is shooting at the town; by lunch the Kremlin calls. A polite voice: "Yevgeny Viktorovich, let's keep the TV out of this." A week later you have guarantees, and {n} has fresh asphalt.`),
    why:tx(`Почему: вы отбили три атаки, и у вас осталось {f} бойцов. Штурмовать дальше стало дороже, чем договориться.`,
           `Чому: ви відбили три атаки, і у вас лишилося {f} бійців. Штурмувати далі стало дорожче, ніж домовитися.`,
           `Why: you beat back three assaults and still have {f} men. Storming you further cost more than a deal.`)},
  akhmatbeat:{tier:'win', pic:'kadyrov', title:tx(`«АХМАТ» УЕХАЛ`,`«АХМАТ» ПОЇХАВ`,`AKHMAT HAS LEFT`),
    text:tx(`{n}, утро 25 июня. На трассе брошенная техника, а «Ахмат» публикует видео о «успешно выполненной задаче», снятое в другом месте. Кремль понимает, что следующим придётся посылать армию с фронта. Звонок поступает в 9:00: «Давайте договоримся».`,
            `{n}, ранок 25 червня. На трасі кинута техніка, а «Ахмат» публікує відео про «успішно виконане завдання», зняте в іншому місці. Кремль розуміє, що наступною доведеться посилати армію з фронту. Дзвінок о 9:00: «Давайте домовимося».`,
            `By the morning of June 25 abandoned vehicles litter the road outside {n}, and Akhmat posts a video about a "mission accomplished" filmed somewhere else. The Kremlin realizes the next ones would have to come from the front. The call comes at 9:00: "Let's make a deal."`),
    why:tx(`Почему: время вышло, но у вас было {f} бойцов, и вы отбили все три волны. Сила оказалась аргументом.`,
           `Чому: час вийшов, але у вас було {f} бійців, і ви відбили всі три хвилі. Сила виявилася аргументом.`,
           `Why: time ran out, but you had {f} men and beat back all three waves. Strength turned out to be an argument.`)},
});

// --- generalized stand ---
function startStand(kind){
  S.queue = []; S.stop = null;
  S.ch2 = {kind, city:S.pos, waves:S_WAVES[kind], turn:0, def: ROUTE[S.pos].gar ? 15 : 10, bridges:0, airport:0, ambush:0, agit:0, opts:[], used:[], left:2, done:{}};
  rostovTurn();
  const c = T(ROUTE[S.pos].nm);
  report(kind==='akhmat' ? 'kadyrov' : 'prig@map', kind==='akhmat' ? UI.stAkhT : UI.stSiegeT,
    T(kind==='akhmat' ? UI.stAkh : UI.stSiege).replace('{c}', c).replace('{f}', fmt(S.fighters)), 1, 'hq');
  if(!window.__autoplay){ save(); nextEvent(); }
}
const stCity = () => S.ch2 && S.ch2.city!=null ? S.ch2.city : 1;
const stTotal = () => (S.ch2.waves || R_WAVES).length;
function stFall(){ const C = S.ch2; return C.kind==='akhmat' ? 'akhmatlost' : stCity()===1 ? 'rostovfall' : 'siege'; }
function stWin(){ const C = S.ch2; return stCity()===1 && !C.kind ? 'fortress' : C.kind==='akhmat' ? 'akhmatbeat' : stCity()===1 ? 'fortress' : 'standwon'; }

// counterattack: always available once per hour
const CNT = {id:'s_cnt', rep:1, t:UI.stCntT, h:UI.stCntH, special:'cnt'};

// wrap chapter-2 functions so they work for every city
rostovTurn = function(){ const C = S.ch2, src = stCity()===1 ? ROSTOV_OPTS : STAND_OPTS;
  const pool = src.filter(o => o.rep || !C.done[o.id]);
  const free = pool.filter(o=>o.free), real = pool.filter(o=>!o.free); const pick = [];
  while(pick.length < 4 && real.length){ pick.push(real.splice((RNG()*real.length)|0, 1)[0]); }
  pick.unshift(CNT);
  if(free.length) pick.push(free[(RNG()*free.length)|0]);
  C.opts = pick.map(o=>o.id); C.used = []; C.left = 2; };
const rOptBase = id => id==='s_cnt' ? CNT : (ROSTOV_OPTS.find(o=>o.id===id) || STAND_OPTS.find(o=>o.id===id));
rOpt = rOptBase;
rWave = function(){ const C = S.ch2, L = C.waves || R_WAVES; return L[Math.min(C.turn, L.length-1)]; };
const doROptBase = doROpt;
doROpt = function(o){ const C = S.ch2;
  if(o && o.special==='cnt'){ if(C.used.includes(o.id) || C.left<1) return; snap();
    C.used.push(o.id); C.left--; const W = rWave(), wn = T(W.w), ours = rOurs(), en = rEnemy();
    if(ours >= en*1.5){ const l = Math.round(en*0.06); S.fighters -= l; apply({morale:10, hype:8, rage:5});
      log(T(UI.stCntT)+': '+wn, 'good'); report('army', UI.stCntT, T(UI.stCntOk).replace('{w}', wn).replace('{l}', fmt(l*rM())), 0, 'tanks'); rGarLoss(l);
      C.ambush = 0; C.agit = 0; C.turn++;
      if(C.turn >= stTotal()) return finish(stWin());
      rostovTurn(); }
    else { const l = Math.round(en*0.1); S.fighters -= l; apply({morale:-10});
      log(T(UI.stCntT)+' ✗', 'bad'); report('army', UI.stCntT, T(UI.stCntBad).replace('{w}', wn).replace('{l}', fmt(l*rM())), 1, 'tanks'); rGarLoss(l);
      if(S.fighters < 800) return finish(stFall()); }
    if(!window.__autoplay){ save(); nextEvent(); } return; }
  return doROptBase(o); };
rHold = function(){ snap(); const C = S.ch2, W = rWave(), wn = T(W.w);
  if(hourTick()) return; if(S.end) return;
  if(S.rage >= 100){ C.def = clamp(C.def-15,0,100); report('heli', UI.wAirT, T(UI.wAir), 1, 'hq'); }
  if(W.tik && RNG() < (S.flags.akhmatSlow ? 0.75 : 0.5)){ report('kadyrov', UI.wTikT, T(UI.wTik).replace(/Батайска|Батайська|Bataysk/, T(ROUTE[stCity()].nm)), 0, 'road'); }
  else { const ours = rOurs(), en = rEnemy();
    if(ours >= en){ const l = Math.round(en*0.05); S.fighters -= l; C.def = clamp(C.def-5,0,100); report('army', UI.wHoldT, T(UI.wHold).replace('{w}', wn).replace('{l}', fmt(l*rM())), 0, 'tanks'); rGarLoss(l); }
    else { const l = Math.round(en*0.15); S.fighters -= l; C.def = clamp(C.def-25,0,100); S.morale = clamp(S.morale-8,0,100);
      report('army', UI.wBreakT, T(UI.wBreak).replace('{w}', wn).replace('{l}', fmt(l*rM())), 1, 'tanks'); rGarLoss(l);
      if(C.def <= 0 || S.fighters < 800) return finish(stFall()); } }
  C.ambush = 0; C.agit = 0; C.turn++;
  if(S.fighters < 800) return finish(stFall());
  if(C.turn >= stTotal()) return finish(stWin());
  rostovTurn();
  if(RNG() < 0.4){ const ev = EVENTS.filter(e => (e.id||'').startsWith('v6_ch2') && !S.fired[e.id] && (!e.cond || e.cond(S))); if(ev.length) S.queue.push(ev[(RNG()*ev.length)|0].id); }
  if(!window.__autoplay){ save(); nextEvent(); } };
const renderRostovBase = renderRostov;
renderRostov = function(){ renderRostovBase(); const C = S.ch2, c = T(ROUTE[stCity()].nm);
  const hdr = document.querySelector('#actions .hdr'); if(hdr) hdr.textContent = T(UI.stHdr).replace('{c}', c.toUpperCase()).replace('{t}', C.turn+1).replace('{n}', stTotal());
  const cb = [...document.querySelectorAll('#actions button.opt')].find(b => b.textContent.startsWith(T(UI.stCntT)) || b.textContent.startsWith('✓ '+T(UI.stCntT)));
  if(cb && !C.used.includes('s_cnt')){ const ok = rOurs() >= rEnemy()*1.5; cb.querySelector('.arr').innerHTML = ok ? `<b class="up">${fmt(rOursT())} vs ${fmt(rEnemyT())}</b>` : `<b class="dn">${T(UI.stNeed)}</b>`; }
  if(stCity()!==1){ const fly = [...document.querySelectorAll('#actions button')].find(b => b.textContent.includes(T(UI.ch2Fly).slice(2))); if(fly) fly.remove(); }
  if(stCity()!==1){ const adv = document.querySelector('#actions .adv'); if(adv) adv.innerHTML = `<b>${T(UI.shtil)}:</b> ${T(UI.stStat).replace('{d}', C.def)}. ${T(UI.ch2Next).replace('{w}', T(rWave().w)).replace('{e}', fmt(rEnemyT())).replace('{o}', fmt(rOursT()))}`; }
  $('node-info').innerHTML = `<b>${T(UI.here)}:</b> ${c}`; };
