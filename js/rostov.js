// ===================== Chapter 2: Rostov =====================
// Reached by retreating to Rostov, or by flying there when the march collapses.
Object.assign(UI, {
  ch2T:     tx(`ГЛАВА 2. РОСТОВ`, `РОЗДІЛ 2. РОСТОВ`, `CHAPTER 2. ROSTOV`),
  ch2Col:   tx(`Колонна втягивается в Ростов к семнадцати тысячам, что держали город всё это время. Штаб Южного округа всё ещё ваш, на площади те же люди с кофе. Губа: «Сюда придут. Сначала Росгвардия, потом армия. Надо продержаться пять часов, тогда с нами начнут разговаривать всерьёз».`,
              `Колона втягується в Ростов до сімнадцяти тисяч, що тримали місто весь цей час. Штаб Південного округу досі ваш, на площі ті самі люди з кавою. Губа: «Сюди прийдуть. Спершу Росгвардія, потім армія. Треба протриматися п'ять годин, тоді з нами почнуть говорити всерйоз».`,
              `The column rolls back into Rostov, to the 17,000 who have held the city all along. The Southern District HQ is still yours, the same people with coffee on the square. Guba: "They'll come. Rosgvardia first, then the army. Hold five hours and they'll start talking to us for real."`),
  ch2Heli:  tx(`Вертолёт садится во дворе штаба. Колонна осталась где-то под {n}, связи с ней нет. Семнадцать тысяч держат город по разным точкам, а рядом с вами полторы тысячи из охраны штаба. Губа по рации: «Держись пять часов. Людей найдёшь здесь».`,
              `Гелікоптер сідає у дворі штабу. Колона лишилася десь під {n}, зв'язку з нею немає. Сімнадцять тисяч тримають місто по різних точках, а поруч із вами півтори тисячі з охорони штабу. Губа по рації: «Тримайся п'ять годин. Людей знайдеш тут».`,
              `The helicopter lands in the HQ courtyard. The column is somewhere near {n}, out of contact. Seventeen thousand hold the city at various points, and you have 1,500 of the HQ guard at hand. Guba on the radio: "Hold five hours. You'll find men here."`),
  ch2Hdr:   tx(`ОБОРОНА РОСТОВА · ЧАС {t}/5`, `ОБОРОНА РОСТОВА · ГОДИНА {t}/5`, `HOLDING ROSTOV · HOUR {t}/5`),
  ch2Stat:  tx(`Оборона {d} · мосты {b} · аэропорт {a} · гарнизон {g}`, `Оборона {d} · мости {b} · аеропорт {a} · гарнізон {g}`, `Defenses {d} · bridges {b} · airport {a} · garrison {g}`),
  ch2Next:  tx(`Следующими идут: {w}. Их сила ~{e}, ваша ~{o}.`, `Наступними йдуть: {w}. Їхня сила ~{e}, ваша ~{o}.`, `Coming next: {w}. Their strength ~{e}, yours ~{o}.`),
  ch2Hold:  tx(`⛨ Держать город`, `⛨ Тримати місто`, `⛨ Hold the city`),
  ch2HoldH: tx(`Конец часа: по вам ударят`, `Кінець години: по вас ударять`, `End of hour: they attack`),
  ch2Fly:   tx(`✈ Улететь из Платова`, `✈ Полетіти з Платова`, `✈ Fly out of Platov`),
  ch2FlyH:  tx(`Борт ждёт. Бойцы останутся`, `Борт чекає. Бійці залишаться`, `A plane is waiting. The men stay behind`),
  ch2NoAir: tx(`сначала займите аэропорт`, `спершу займіть аеропорт`, `take the airport first`),
  yes: tx(`✓`, `✓`, `✓`), no: tx(`✗`, `✗`, `✗`),
  wHoldT:   tx(`АТАКА ОТБИТА`, `АТАКУ ВІДБИТО`, `ATTACK REPELLED`),
  wHold:    tx(`{w} пошли на штурм и откатились. Потери: {l}.`, `{w} пішли на штурм і відкотилися. Втрати: {l}.`, `{w} attacked and fell back. Losses: {l}.`),
  wBreakT:  tx(`ПРОРЫВ ОБОРОНЫ`, `ПРОРИВ ОБОРОНИ`, `DEFENSES BREACHED`),
  wBreak:   tx(`{w} прорвались к центру. Потери: {l}, оборона −25. Ещё один такой час, и города не будет.`, `{w} прорвалися до центру. Втрати: {l}, оборона −25. Ще одна така година, і міста не буде.`, `{w} broke through to the centre. Losses: {l}, defenses −25. One more hour like this and the city is gone.`),
  wTikT:    tx(`«АХМАТ» СНИМАЕТ`, `«АХМАТ» ЗНІМАЄ`, `AKHMAT IS FILMING`),
  wTik:     tx(`Колонна «Ахмата» остановилась у Батайска записать видео о штурме. Видео отличное. Штурма не было.`, `Колона «Ахмату» зупинилася біля Батайська записати відео про штурм. Відео чудове. Штурму не було.`, `Akhmat's convoy stopped near Bataysk to film a video about the assault. Great video. No assault.`),
  wAirT:    tx(`УДАР ПО ШТАБУ`, `УДАР ПО ШТАБУ`, `STRIKE ON THE HQ`),
  wAir:     tx(`Полная война: авиация бьёт по штабу. Оборона −15.`, `Повна війна: авіація б'є по штабу. Оборона −15.`, `Total war: aircraft hit the HQ. Defenses −15.`),
});
const R_WAVES = [
  {w:tx(`ОМОН и полиция трёх областей`,`ОМОН і поліція трьох областей`,`Riot police from three regions`), p:2500},
  {w:tx(`Росгвардия с бронёй`,`Росгвардія з бронею`,`Rosgvardia with armor`), p:4500},
  {w:tx(`«Ахмат» и сводные роты`,`«Ахмат» і зведені роти`,`Akhmat plus scratch companies`), p:6000, tik:1},
  {w:tx(`армия: мотострелки и десант`,`армія: мотострілки й десант`,`the army: motor rifles and paratroopers`), p:8000},
  {w:tx(`армия с авиацией`,`армія з авіацією`,`the army with air support`), p:10000},
];
const r = (ru, uk, en) => tx(ru, uk, en);
const ROSTOV_OPTS = [
  {id:'r_hq', rep:1, t:r(`Укрепить штаб округа`,`Укріпити штаб округу`,`Fortify the HQ`), h:r(`Мешки, бетон, пулемёты на крыше. Оборона +20`,`Мішки, бетон, кулемети на даху. Оборона +20`,`Sandbags, concrete, MGs on the roof. Defenses +20`),
   def:20, res:r(`Двор штаба за час превратился в крепость. Охранник у шлагбаума впервые за десять лет выглядит нужным.`,`Двір штабу за годину перетворився на фортецю. Охоронець біля шлагбаума вперше за десять років має потрібний вигляд.`,`The HQ courtyard became a fortress in an hour. The gate guard looks useful for the first time in a decade.`)},
  {id:'r_bridges', t:r(`Взять мосты через Дон`,`Узяти мости через Дон`,`Take the Don bridges`), h:r(`С юга к городу не подойти. Оставим на мостах 200 человек`,`З півдня до міста не підійти. Залишимо на мостах 200 людей`,`No approach from the south. Costs 200 men on the bridges`),
   fx:{fighters:-200, love:5}, set:'bridges', res:r(`На мостах стоят «Уралы» поперёк. Рыбаки внизу не уходят: клёв.`,`На мостах стоять «Урали» впоперек. Рибалки внизу не йдуть: клює.`,`Trucks parked across the bridges. The fishermen below stay put: the fish are biting.`)},
  {id:'r_airport', t:r(`Занять аэропорт Платов`,`Зайняти аеропорт Платов`,`Seize Platov airport`), h:r(`Путь отхода по воздуху. 150 человек на охрану`,`Шлях відходу повітрям. 150 людей на охорону`,`An escape route by air. 150 men to guard it`),
   fx:{fighters:-150}, set:'airport', res:r(`Табло вылетов показывает «задержан» по всем рейсам. Кроме одного.`,`Табло вильотів показує «затримано» на всіх рейсах. Крім одного.`,`The departures board says "delayed" for every flight. Except one.`)},
  {id:'r_militia', t:r(`Раздать оружие горожанам`,`Роздати зброю містянам`,`Arm the townspeople`), need:S=>S.love>=40, why:UI.needLove, wn:40,
   h:r(`Люди за нас, дадим им автоматы. +800 бойцов, Кремль взбесится`,`Люди за нас, дамо їм автомати. +800 бійців, Кремль сказиться`,`The people back us, hand out rifles. +800 fighters, the Kremlin explodes`),
   fx:{fighters:800, love:-10, rage:10}, res:r(`Очередь за автоматами длиннее, чем за шаурмой утром. Половина просит ещё и бронежилет «на дачу».`,`Черга за автоматами довша, ніж за шаурмою зранку. Половина просить ще й бронежилет «на дачу».`,`The queue for rifles is longer than the shawarma queue this morning. Half also want body armor "for the dacha".`)},
  {id:'r_novoch', t:r(`Склад в Новочеркасске`,`Склад у Новочеркаську`,`The Novocherkassk depot`), h:r(`Две ракеты ПВО и 200 человек из охраны склада. Кремлю не понравится`,`Дві ракети ППО і 200 людей з охорони складу. Кремлю не сподобається`,`Two MANPADS and 200 depot guards. The Kremlin won't like it`),
   fx:{aa:2, fighters:200, rage:8}, res:r(`Охрана склада перешла к вам вместе с ключами и журналом выдачи. Журнал аккуратно заполнен.`,`Охорона складу перейшла до вас разом із ключами й журналом видачі. Журнал акуратно заповнений.`,`The depot guards came over with the keys and the issue log. The log is neatly filled in.`)},
  {id:'r_tg', t:r(`Мобилизация через Telegram`,`Мобілізація через Telegram`,`Mobilize via Telegram`), need:S=>S.hype>=25, why:UI.needHype, wn:25,
   h:r(`Пост в канале, и люди едут из области. Хайп потратится`,`Пост у каналі, і люди їдуть з області. Хайп витратиться`,`One post and people drive in from the region. Spends hype`),
   fx:{hype:-20, fighters:500}, res:r(`К штабу подъезжают «Приоры» с людьми из Шахт и Таганрога. Один привёз маму, она будет кормить.`,`До штабу під'їжджають «Пріори» з людьми з Шахт і Таганрога. Один привіз маму, вона годуватиме.`,`Ladas pull up with men from Shakhty and Taganrog. One brought his mum. She'll do the cooking.`)},
  {id:'r_bataysk', t:r(`Засада у Батайска`,`Засідка біля Батайська`,`Ambush at Bataysk`), h:r(`Следующая атака будет на треть слабее. 100 человек в засаду`,`Наступна атака буде на третину слабша. 100 людей у засідку`,`The next attack hits a third weaker. 100 men go out`),
   fx:{fighters:-100}, set:'ambush', res:r(`Засада легла вдоль трассы у Батайска. Дальнобойщики по рации уже знают, где объезд.`,`Засідка залягла вздовж траси біля Батайська. Далекобійники по рації вже знають, де об'їзд.`,`The ambush is set along the Bataysk road. Truckers on the radio already know the detour.`)},
  {id:'r_tv', t:r(`Выступить на площади`,`Виступити на площі`,`Speak on the square`), h:r(`Народ и сеть снова за нас`,`Народ і мережа знову за нас`,`The people and the internet rally again`),
   fx:{love:10, hype:10}, res:r(`Вы говорите десять минут. Аплодируют на словах «Шойгу» и «шаурма». Видео набирает миллион, пока вы спускаетесь со сцены.`,`Ви говорите десять хвилин. Аплодують на словах «Шойгу» і «шаурма». Відео набирає мільйон, поки ви сходите зі сцени.`,`You talk for ten minutes. Applause at "Shoigu" and "shawarma". The clip hits a million before you're off stage.`)},
  {id:'r_luka', rep:1, t:r(`Позвонить Батьке`,`Подзвонити Батькові`,`Call Lukashenko`), h:r(`Батька ближе, Кремль остывает`,`Батька ближче, Кремль холоне`,`Lukashenko warms up, the Kremlin cools`),
   fx:{luka:20, rage:-10}, res:r(`«Женя, ты где? В Ростове? Ну сиди там, никуда не уходи. Я сейчас всё решу».`,`«Женю, ти де? У Ростові? Ну сиди там, нікуди не йди. Я зараз усе вирішу».`,`"Zhenya, where are you? Rostov? Stay put. Don't go anywhere. I'll sort it out."`)},
  {id:'r_feed', t:r(`Накормить бойцов`,`Нагодувати бійців`,`Feed the men`), h:r(`Кейтеринг всё-таки ваш. Решимость +15`,`Кейтеринг усе-таки ваш. Рішучість +15`,`Catering is your trade after all. Morale +15`),
   fx:{morale:15}, res:r(`Котлеты, пюре, компот. Бойцы впервые за сутки едят сидя.`,`Котлети, пюре, компот. Бійці вперше за добу їдять сидячи.`,`Cutlets, mash, fruit compote. The men eat sitting down for the first time in a day.`)},
  {id:'r_agit', t:r(`Агитация у тех, кто идёт на нас`,`Агітація серед тих, хто йде на нас`,`Talk to the troops coming at you`), h:r(`Шанс от хайпа: часть атакующих не пойдёт в бой`,`Шанс від хайпу: частина нападників не піде в бій`,`Hype-based odds: some attackers won't fight`),
   chance:S=>0.3 + S.hype/150, okSet:'agit', ok:r(`Срочники из подходящей колонны пишут в чат: «Мы не пойдём». Командиры делают вид, что не видят.`,`Строковики з колони, що підходить, пишуть у чат: «Ми не підемо». Командири вдають, що не бачать.`,`Conscripts in the approaching column text the chat: "We're not going." Their officers pretend not to see.`),
   failFx:{rage:5}, fail:r(`Ваши листовки собрали и сожгли перед строем. Видео прислали вам.`,`Ваші листівки зібрали й спалили перед строєм. Відео надіслали вам.`,`Your leaflets were collected and burned in front of the ranks. They sent you the video.`)},
  {id:'r_m4', t:r(`Перекрыть М4 фурами`,`Перекрити М4 фурами`,`Block the M4 with trucks`), h:r(`Оборона +10. Кремль злее`,`Оборона +10. Кремль лютіший`,`Defenses +10. The Kremlin gets angrier`),
   def:10, fx:{rage:5}, res:r(`Фуры поставили ёлочкой. Водители получили по пять тысяч и ушли пить чай.`,`Фури поставили ялинкою. Водії отримали по п'ять тисяч і пішли пити чай.`,`The trucks are parked in a herringbone. Each driver got five thousand roubles and went for tea.`)},
  {id:'r_t34', free:1, t:r(`Завести танк с постамента`,`Завести танк з постаменту`,`Start the monument tank`), h:r(`Для души. Ничего не стоит`,`Для душі. Нічого не коштує`,`For the soul. Costs nothing`),
   fx:{popcorn:10, morale:4}, res:r(`Танк с постамента не заводится с 1975 года. Бойцы фотографируются на нём по очереди.`,`Танк з постаменту не заводиться з 1975 року. Бійці фотографуються на ньому по черзі.`,`The monument tank hasn't started since 1975. The men take turns posing on it.`)},
  {id:'r_docs', free:1, t:r(`Почитать бумаги в штабе`,`Почитати папери в штабі`,`Read the HQ paperwork`), h:r(`Для души. Ничего не стоит`,`Для душі. Нічого не коштує`,`For the soul. Costs nothing`),
   fx:{popcorn:6, hype:3}, res:r(`В сейфе начштаба округа, план наступления 2022 года, три пачки чая и сертификат «Лучший руководитель». План короче сертификата.`,`У сейфі начштабу округу, план наступу 2022 року, три пачки чаю й сертифікат «Найкращий керівник». План коротший за сертифікат.`,`In the district chief of staff's safe: a 2022 offensive plan, three packs of tea and a "Best Manager" certificate. The plan is shorter than the certificate.`)},
];
Object.assign(ENDINGS, {
  escape:{tier:'neu', pic:'prig@road', title:tx(`РЕЙС ИЗ ПЛАТОВА`,`РЕЙС З ПЛАТОВА`,`FLIGHT FROM PLATOV`),
    text:tx(`Ночью с пустого Платова уходит один борт. Бойцы узнают об этом из Telegram. Через неделю вас видят то в Минске, то в Бангуи, то на рынке в Ростове. Вы везде одновременно.`,
            `Уночі з порожнього Платова відлітає один борт. Бійці дізнаються про це з Telegram. За тиждень вас бачать то в Мінську, то в Бангі, то на ринку в Ростові. Ви скрізь одночасно.`,
            `At night one plane leaves empty Platov. The men find out from Telegram. A week later you're spotted in Minsk, in Bangui, at a market in Rostov. You're everywhere at once.`),
    why:tx(`Почему: вы удержали аэропорт и улетели, оставив {f} бойцов в городе.`,`Чому: ви втримали аеропорт і полетіли, залишивши {f} бійців у місті.`,`Why: you held the airport and flew out, leaving {f} men in the city.`)},
});

// Garrison scale: the 17k left in Rostov fight on both sides of the ledger. Our force and the enemy's are scaled by the
// same factor, so every ratio (hold, break, 1.5x counterattack) stays what it was; only the displayed numbers and the garrison losses grow.
const rCity1 = () => !S.ch2 || S.ch2.city == null || S.ch2.city === 1;
const rM = () => rCity1() ? 1 + (S.rostovHeld || 0) / 8000 : 1;
const rOursT = () => Math.round(rOurs() * rM());
const rEnemyT = () => Math.round(rEnemy() * rM());
function rGarLoss(l){ if(rCity1() && S.rostovHeld) S.rostovHeld = Math.max(0, Math.round(S.rostovHeld - l*(rM()-1))); }
function startRostov(mode){
  if(S.rostovHeld == null) S.rostovHeld = 17000;
  const from = T(ROUTE[S.pos].nm);
  S.queue = []; S.stop = null; S.pos = 1; S.dir = -1;
  if(mode==='heli'){ S.flags.abandoned = 1; S.fighters = (S.rear[1] ? 1300 : 0) + 1500; S.morale = clamp(S.morale-15,0,100); S.love = clamp(S.love-10,0,100); }
  else if(S.rear[1]) S.fighters += 1300;
  S.ch2 = {turn:0, def:10, bridges:0, airport:0, ambush:0, agit:0, opts:[], used:[], left:2, done:{}};
  rostovTurn();
  report(mode==='heli' ? 'prig@road' : 'prig@map', UI.ch2T, T(mode==='heli' ? UI.ch2Heli : UI.ch2Col).replace('{n}', from), 0, 'hq');
  if(!window.__autoplay){ save(); nextEvent(); }
}
function rostovTurn(){ const C = S.ch2;
  const pool = ROSTOV_OPTS.filter(o => o.rep || !C.done[o.id]);
  const free = pool.filter(o=>o.free), real = pool.filter(o=>!o.free); const pick = [];
  while(pick.length < 5 && real.length){ pick.push(real.splice((RNG()*real.length)|0, 1)[0]); }
  if(free.length) pick.push(free[(RNG()*free.length)|0]);
  C.opts = pick.map(o=>o.id); C.used = []; C.left = 2;
}
var rOpt = id => ROSTOV_OPTS.find(o=>o.id===id);
function rWave(){ return R_WAVES[Math.min(S.ch2.turn, R_WAVES.length-1)]; }
function rOurs(){ const C = S.ch2; return Math.round(S.fighters + C.def*80 + C.bridges*1500 + S.aa*250); }
function rEnemy(){ const C = S.ch2; return Math.round(Math.max(0, rWave().p * (C.ambush ? 0.67 : 1) - (C.agit ? 2000 : 0))); }
function doROpt(o){ const C = S.ch2; if(!o || C.used.includes(o.id) || (!o.free && C.left<1) || (o.need && !o.need(S))) return;
  C.used.push(o.id); if(!o.free) C.left--; C.done[o.id] = 1;
  apply(o.fx); if(o.def) C.def = clamp(C.def + o.def, 0, 100); if(o.set) C[o.set] = 1;
  let res = o.res ? T(o.res) : '';
  if(o.chance){ if(RNG() < o.chance(S)){ C[o.okSet] = 1; res = T(o.ok); } else { apply(o.failFx); res = T(o.fail); } }
  log(T(o.t)); if(checkLose()) return;
  report(['prig@map','prig@phone','prig@road','prig@think'][C.used.length%4], o.t, res, 0, 'hq'); save(); nextEvent();
}
function rHold(){ snap(); const C = S.ch2, W = rWave(), wn = T(W.w);
  if(hourTick()) return; if(S.end) return;
  if(S.rage >= 100){ C.def = clamp(C.def-15,0,100); report('heli', UI.wAirT, T(UI.wAir), 1, 'hq'); }
  if(W.tik && RNG() < 0.5){ report('kadyrov', UI.wTikT, T(UI.wTik), 0, 'road'); }
  else { const ours = rOurs(), en = rEnemy();
    if(ours >= en){ const l = Math.round(en*0.05); S.fighters -= l; C.def = clamp(C.def-5,0,100); report('army', UI.wHoldT, T(UI.wHold).replace('{w}', wn).replace('{l}', fmt(l*rM())), 0, 'tanks'); rGarLoss(l); }
    else { const l = Math.round(en*0.15); S.fighters -= l; C.def = clamp(C.def-25,0,100); S.morale = clamp(S.morale-8,0,100);
      report('army', UI.wBreakT, T(UI.wBreak).replace('{w}', wn).replace('{l}', fmt(l*rM())), 1, 'tanks'); rGarLoss(l);
      if(C.def <= 0 || S.fighters < 800){ return finish('rostovfall'); } } }
  C.ambush = 0; C.agit = 0; C.turn++;
  if(S.fighters < 800) return finish('rostovfall');
  if(C.turn >= 5) return finish('fortress');
  rostovTurn(); if(!window.__autoplay){ save(); nextEvent(); }
}
function renderRostov(){ const C = S.ch2, A = $('actions');
  A.innerHTML = `<div class="hdr">${T(UI.ch2Hdr).replace('{t}', C.turn+1)}</div>
    <div class="adv"><b>${T(UI.shtil)}:</b> ${T(UI.ch2Stat).replace('{d}', C.def).replace('{b}', T(C.bridges?UI.yes:UI.no)).replace('{a}', T(C.airport?UI.yes:UI.no)).replace('{g}', fmt(S.rostovHeld||0))}.
      ${T(UI.ch2Next).replace('{w}', T(rWave().w)).replace('{e}', fmt(rEnemyT())).replace('{o}', fmt(rOursT()))}</div>
    <div class="sub">${C.left>0 ? T(UI.picks).replace('{n}', C.left) : T(UI.picks0)}</div>`;
  for(const id of C.opts){ const o = rOpt(id); if(!o) continue; const used = C.used.includes(id), locked = o.need && !o.need(S), b = document.createElement('button');
    b.className = 'opt' + (used?' used':'') + (o.free?' free':'');
    b.innerHTML = `${used?'✓ ':''}${T(o.t)}${o.free?` <small>${T(UI.freeT)}</small>`:''}<span class="hint">${T(o.h)}</span><span class="arr">${locked ? `<b class="dn">${T(o.why).replace('{n}', o.wn)}</b>` : [o.chance?`<b class="dn">${T(UI.risk)}</b>`:'', fxWords(o.fx)].filter(Boolean).join(' · ')}</span>`;
    b.disabled = used || locked || (!o.free && C.left<1); b.onclick = () => doROpt(o); A.appendChild(b); }
  const hd = document.createElement('div'); hd.className = 'hdr'; hd.textContent = T(UI.leave); A.appendChild(hd);
  const hb = document.createElement('button'); hb.className = 'big'; hb.innerHTML = `${T(UI.ch2Hold)}<span class="fx">${T(UI.ch2HoldH)}</span>`; hb.onclick = rHold; A.appendChild(hb);
  const fb = document.createElement('button'); fb.disabled = !C.airport; fb.innerHTML = `${T(UI.ch2Fly)}<span class="fx">${C.airport ? T(UI.ch2FlyH) : T(UI.ch2NoAir)}</span>`;
  fb.onclick = () => { snap(); finish(S.wigs>=3 ? 'africa' : 'escape'); }; A.appendChild(fb);
  const db = document.createElement('button'); db.disabled = S.luka<=0 || S.rage>=100; db.innerHTML = `${T(UI.dealB)}<span class="fx">${S.luka<=0?T(UI.closed):S.rage>=100?T(UI.warShort):T(UI.lever)+': '+leverage()}</span>`; db.onclick = openDeal; A.appendChild(db);
  if(UNDO.length){ const ub = document.createElement('button'); ub.innerHTML = `↶ ${T(UI.undo)}<span class="fx">${T(UI.undoFx)}</span>`; ub.onclick = undo; A.appendChild(ub); }
  $('node-info').innerHTML = `<b>${T(UI.here)}:</b> ${T(ROUTE[1].nm)}`;
  $('log').innerHTML = S.log.map(l=>`<div class="${l.cls}">[${clock(l.h).hh}] ${l.text}</div>`).join('');
}
