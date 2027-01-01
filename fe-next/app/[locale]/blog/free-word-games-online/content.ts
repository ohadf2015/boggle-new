// Article content — "Ohad Fisher" persona
// English-only at launch; other locales fall back to EN and are noindex via hasTranslation gate

export type LocaleContent = {
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{
    title?: string;
    content: string;
  }>;
  backToBlog: string;
  playDaily: string;
  startPracticing: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'Free Word Games Online: The Honest Guide (No Pay-to-Win)',
    subtitle: 'A field guide to free word games online that respect your time, your wallet, and your attention span — no energy bars, no pay-to-win. Updated for 2026.',
    category: 'Guide',
    readTime: '11 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Builds LexiClash, a free word game that runs in the browser, and writes about what "free" should mean.',
    sections: [
      {
        content: `Here is the dirty secret of "free" word games on the internet: a lot of them are not really free. They are demos. You play three rounds, the app politely informs you that you need to wait six hours for your "energy" to refill, and a banner offers to sell you a refill. At that point it is closer to a slot machine in a dictionary costume.

This guide is about telling the difference, in plain language. It gives you things to check for yourself and no affiliate links. I should say up front that I build LexiClash, a free browser word game, so weigh what I say about it accordingly.

If you want to skip ahead: the best free word games online share three traits — no energy systems, no paywalls on words, and a daily mode you can finish in five minutes. Everything else is taste.`,
      },
      {
        title: 'What Should "Free" Actually Mean in a Word Game?',
        content: `A free word game should have three properties.

First, you should be able to play as much as you want. Energy systems — the ones that limit you to five rounds and then make you wait — are common in mobile games. They are there to sell refills, and they do nothing for the game itself. A word game with an energy system is a word game that does not trust you to enjoy it on your own terms.

Second, no part of the actual word game should be paywalled. This sounds obvious, but plenty of games sell help. Hints about where to play your next word? Paywalled. Tile swaps that let you ditch a bad rack? Paywalled. Extra time on the clock? Paywalled. These features sell you a shortcut around the game you came to play.

Third, ads should be optional or unobtrusive. Free word games with no ads at all exist, but they are rare — so the realistic bar is this: a single banner at the bottom of the screen is fine, a 30-second unskippable video before every match is not. The honest model is: show me an ad when I open the app, run a small banner while I play, and offer me a one-time payment to remove both. The dishonest model is: show me an ad every time I do anything, and also sell me power-ups.

You can apply these three tests to any word game in a couple of minutes.`,
      },
      {
        title: 'The Daily Puzzle: Why Five Minutes Beats Five Hours',
        content: `The design that defines modern word games is the daily puzzle. One puzzle. Once a day. Same puzzle for everyone. It is over in five minutes.

Wordle did not invent this format, but Wordle proved it could be massive. Josh Wardle's original version, before The New York Times bought it, had no ads, no app, no account. You went to a webpage, you played the puzzle, you shared a grid of colored squares with your friends, and you came back tomorrow. The genius was the constraint. You could not binge it. You could not buy your way to a better score. You played the same puzzle as your sister and your boss and a stranger in Helsinki, and that shared experience is what made the colored-square share image go viral.

The daily format works because it respects your time and your attention. You finish in one sitting. You do not get pulled back in. You feel a small accomplishment and you go on with your day. Then tomorrow there is a new one waiting, but only one. The scarcity is the feature.

LexiClash's Word of the Day works on this principle, in six languages, including Hebrew with proper right-to-left support.`,
      },
      {
        title: 'Is Your "Multiplayer" Opponent Actually a Bot?',
        content: `Some word games marketed as "multiplayer" will quietly put a bot on the other side. Imagine an opponent called "AlexW87" who makes plausible mistakes and replies at any hour of the night. There may be nobody there.

Real-time multiplayer is different. You and another human, both online right now, both staring at the same grid, both racing the same clock. The game ends when the timer hits zero, not when one of you remembers to open the app three days later. The stakes are immediate. The trash talk is immediate. The schadenfreude when you find a seven-letter word they missed is immediate.

This format is harder to build. You need actual servers maintaining state, you need anti-cheat that catches dictionary lookups, you need matchmaking that does not pair beginners against experts. It is also harder to monetize because there are no asynchronous moments to interrupt with ads. So it is no surprise that some games fill the gap with bots.

If you want to know whether a game's multiplayer is real, look at two things: whether the game tells you when an opponent is a bot, and whether you can invite a friend and see them play live. A steady, mechanical pace is a hint too, but it proves nothing. The surest test is a friend on the other end.`,
      },
      {
        title: 'Word Hunt Modes: Why Targets Beat Free-for-All',
        content: `Classic Boggle has a problem, which is that staring at a random grid for three minutes is much harder than it sounds. You can end up seeing the same six letters over and over, writing down THE and AND and THAT, and wondering what you are missing.

The fix is target words. Instead of "find every word," the game shows you a small set of specific words to hunt — six-letter words, words starting with a particular letter, words on a theme. Now you have a goal, and you know what you are looking for. I find that much more fun.

LexiClash Daily Survival is built around that idea. You hunt for one target word a day, no longer than six letters, and the other words you find on the grid keep you going while you look for it.

I bring this up because the difference between "find words" and "find these specific words" can be the difference between a frustrating game and a satisfying one. If you are bouncing off classic Boggle-style grids, try a word hunt mode before you decide word games are not for you.`,
      },
      {
        title: 'Does It Work on a TV? The Family and Classroom Test',
        content: `One thing worth checking is whether a free word game works on a TV. This sounds niche until you picture a whole family trying to play on one phone after dinner. Everyone leaning over one phone is awful. Passing the phone around is awful. You need a shared screen.

The test is whether the game has any kind of party mode, host mode, or TV view. LexiClash has a party-game architecture where one screen hosts the game and players join from their phones, similar to how Jackbox Party Pack works.

The same architecture works for classrooms. A teacher displays the game on the smart board, students play on their own devices, and the leaderboard updates in real time. It feels like a game, which is more than you can say for a worksheet with points.

If you have a family or a classroom you want to play with, ask whether the game has a shared-screen mode. If the answer is no, you will be passing a phone around.`,
      },
      {
        title: "No Download Needed: Word Games in Your Phone's Browser",
        content: `You can play word games online for free, with no download at all, right in your phone's browser. Many modern web games can be added to your home screen if you want, and some parts may even work offline. This is called a Progressive Web App, or PWA, and it solves a problem the app store has created.

The problem is friction. To install a normal app, you have to go to the app store, search, read reviews, hit install, wait for the download, accept permissions, and find the app in your launcher. With a PWA, you just open a link. The game loads in your browser. If you like it, you tap "Add to Home Screen" and it acts like a regular app from then on. If you do not, you close the tab and forget it ever existed.

PWAs also dodge the worst part of the app store: the "free download, $9.99/month subscription you forgot you signed up for" pattern. Browser games have to convince you to come back. If one does sell a subscription, read the terms as carefully as you would in an app store.

LexiClash runs as a PWA. If you find yourself reading a review for a word game and feeling that nag about installing yet another app, check whether there is a web version first. There often is.`,
      },
      {
        title: 'The Red-Flag Checklist: Five Questions Before You Commit',
        content: `Run any free word game through this list before you commit to it. You will save yourself hours.

First, does it have an energy system? Look for any phrase like "lives," "stars," "hearts," or "wait to play more." If yes, walk away.

Second, does it let you buy power-ups that affect gameplay? Tile swaps, hint reveals, extra time, score multipliers. If you can pay money to play better, the game is selling you the win, not the experience.

Third, how often does it interrupt you with ads? One ad on launch and a banner during play is fine. Ads between every round, especially video ads, mean the game's business model is your attention rather than your enjoyment. LexiClash shows ads too, so hold it to the same test.

Fourth, does it have a daily mode? A daily puzzle is a signal that the developers trust their game to be worth coming back to. It also gives you a natural place to stop.

Fifth, does it support languages other than English? Word games that only ship in English have not thought about scripts that work differently — Hebrew right-to-left, Japanese kana, Spanish accented characters. A game that supports multiple languages well has probably been thought about more carefully overall.

Five questions, two minutes per app, and you will avoid most of the bad ones. The good ones tend to pass all five.`,
      },
      {
        title: 'Where to Start (and What to Skip) in 2026',
        content: `If you are starting from zero, here is the order I would suggest in 2026.

Start with a daily puzzle. One small thing, once a day, finishable in five minutes. You will know within a week whether the format suits you. If it does, you have a free habit. If it does not, you have lost five minutes a day for a week and learned something about yourself.

If the daily clicks and you want more, add a hunt mode or a real-time multiplayer game. The hunt mode gives you progression — you can get measurably better at it over time. The multiplayer gives you social stakes.

If you have people you want to play with, look for a party mode or a TV-friendly version. Word games are unexpectedly good with families, and the shared-screen format makes them work for people who would never download a word game app on their own.

That is the whole pitch. The good free word games exist. When you read a top ten list, check who wrote it and whether the links are paid. Then open the game and run the five questions yourself.

Try the Word of the Day, see if it sticks. If it does not, you have lost three minutes. If it does, you have a free habit for a year.`,
      },
    ],
    backToBlog: 'Back to Blog',
    playDaily: 'Try the Daily Challenge',
    startPracticing: 'Play Now',
  },
  ru: {
    title: 'Бесплатные словесные игры онлайн: честный гайд (без pay-to-win)',
    subtitle: 'Путеводитель по словесным играм, которые уважают твоё время, кошелёк и внимание. Обновлено на 2026 год.',
    category: 'Гайд',
    readTime: '11 мин',
    authorName: 'Ohad Fisher',
    authorBio: 'Разрабатывает LexiClash, бесплатную словесную игру для браузера, и пишет о том, что должно значить слово «бесплатно».',
    sections: [
      {
        content: `Вот грязный секрет «бесплатных» словесных игр в интернете: многие из них на самом деле не бесплатные. Это демки. Ты играешь три раунда, приложение вежливо сообщает, что надо подождать шесть часов, пока восстановится твоя «энергия», и баннер предлагает её докупить. Это уже больше похоже на игровой автомат в костюме словаря.

Этот гайд о том, как увидеть разницу, простым языком. Здесь есть то, что можно проверить самому, и нет партнёрских ссылок. Сразу скажу: я разрабатываю LexiClash, бесплатную словесную игру для браузера, так что учитывай это, когда я о ней пишу.

Если коротко, важны три вещи: никакой «энергии», никакой платы за слова и ежедневный режим, который можно пройти за пять минут. Остальное — вопрос вкуса.`,
      },
      {
        title: 'Что на самом деле значит «бесплатно»',
        content: `У бесплатной словесной игры должно быть три свойства.

Во-первых, играть можно сколько хочешь. Системы энергии, которые дают сыграть пять раундов, а потом заставляют ждать, часто встречаются в мобильных играх. Они нужны, чтобы продавать пополнение, а самой игре ничего не дают. Если в словесной игре есть энергия, значит, игра не верит, что ты будешь играть в неё с удовольствием так, как удобно тебе.

Во-вторых, ничего в самой игре не должно быть платным. Звучит очевидно, но многие игры продают помощь. Подсказка, куда поставить следующее слово? За деньги. Обмен фишек, чтобы избавиться от неудачного набора? За деньги. Дополнительное время? За деньги. Так тебе продают обход той самой игры, ради которой ты пришёл.

В-третьих, реклама должна быть необязательной или ненавязчивой. Один баннер внизу экрана — нормально. Тридцатисекундное видео перед каждым матчем, которое нельзя пропустить, — нет. Честная модель: реклама при открытии приложения, небольшой баннер во время игры и разовый платёж, который убирает и то и другое. Нечестная: реклама на каждое твоё действие, да ещё и усиления на продажу.

Ты можешь проверить любую словесную игру по этим трём критериям за пару минут.`,
      },
      {
        title: 'Ежедневная головоломка: почему хватает пяти минут',
        content: `Главный формат современных словесных игр — ежедневная головоломка. Одна головоломка. Один раз в день. Одна и та же для всех. Решается за пять минут.

Wordle не придумал этот формат, но доказал, что он может стать массовым. В первой версии Джоша Уордла, до покупки газетой The New York Times, не было ни рекламы, ни приложения, ни аккаунтов. Ты открывал страницу, решал головоломку, делился с друзьями сеткой цветных квадратов и возвращался завтра. Гениальным было ограничение. Нельзя было играть часами подряд. Нельзя было купить результат получше. Ты решал ту же головоломку, что и твоя сестра, твой начальник и незнакомец из Хельсинки, и именно поэтому картинка с цветными квадратами разлетелась по сети.

Ежедневный формат работает, потому что уважает твоё время и внимание. Ты заканчиваешь за один присест, и тебя не тянут обратно. Маленькая победа — и можно жить дальше. Завтра будет новая головоломка, но только одна. В этом ограничении и весь смысл.

Слово дня в LexiClash работает по этому принципу на шести языках, включая русский и иврит с нормальной поддержкой письма справа налево.`,
      },
      {
        title: 'Мультиплеер в реальном времени: люди, а не боты',
        content: `Некоторые словесные игры с надписью «мультиплеер» незаметно сажают напротив тебя бота. Представь соперника по имени «AlexW87», который правдоподобно ошибается и отвечает в любое время ночи. Возможно, там никого нет.

Мультиплеер в реальном времени устроен иначе. Ты и другой человек сейчас онлайн, смотрите на одно поле и играете наперегонки с одним таймером. Игра заканчивается, когда время вышло, а не когда кто-то из вас через три дня вспомнит открыть приложение. Всё происходит сразу: и азарт, и подколки, и злорадство, когда ты находишь слово из семи букв, которое соперник пропустил.

Такой формат сложнее разрабатывать. Нужны серверы, которые хранят состояние игры, защита от читеров, которая ловит подсматривание в словарь, и подбор соперников, который не сводит новичков с экспертами. Зарабатывать на нём тоже сложнее: нет пауз между ходами, куда можно вставить рекламу. Поэтому неудивительно, что некоторые игры заполняют пустоту ботами.

Если ты хочешь узнать, настоящий ли мультиплеер в игре, проверь две вещи: сообщает ли игра, что соперник — бот, и можно ли позвать друга и увидеть его игру вживую. Ровный, механический темп тоже намёк, но ничего не доказывает. Самая надёжная проверка — друг на другом конце.`,
      },
      {
        title: 'Режимы поиска слов: с целью играть интереснее',
        content: `У классического Boggle есть проблема: три минуты смотреть на случайный набор букв намного сложнее, чем кажется. Бывает, что видишь одни и те же шесть букв снова и снова, записываешь КОТ и ТОК и не понимаешь, что упускаешь.

Решение — целевые слова. Вместо «найди все слова» игра даёт небольшой набор конкретных слов для поиска: слова из шести букв, слова на определённую букву, слова на тему. Появляется цель, и ты знаешь, что ищешь. По-моему, так гораздо веселее.

На этой идее построено ежедневное «Выживание» в LexiClash. Каждый день ты ищешь одно целевое слово, не длиннее шести букв, а другие найденные на поле слова помогают продержаться, пока ты его ищешь.

Разница между «найди слова» и «найди эти конкретные слова» может решить, понравится тебе игра или нет. Если классические поля в стиле Boggle тебе не заходят, попробуй режим поиска, прежде чем решить, что словесные игры не для тебя.`,
      },
      {
        title: 'Игра для семьи и класса: проверка телевизором',
        content: `Стоит проверить, работает ли бесплатная словесная игра на телевизоре. Звучит как мелочь, пока не представишь, как вся семья после ужина пытается играть на одном телефоне. Склоняться всем над одним телефоном — ужасно. Передавать его по кругу — тоже ужасно. Нужен общий экран.

Проверь, есть ли в игре режим вечеринки, режим ведущего или режим для телевизора. LexiClash устроен как игра для вечеринок: один экран показывает игру, а игроки подключаются со своих телефонов, примерно как в Jackbox Party Pack.

То же самое работает и в классе. Учитель выводит игру на интерактивную доску, ученики играют со своих устройств, а таблица лидеров обновляется в реальном времени. Это ощущается как игра, а не как рабочий лист с баллами.

Если хочешь играть с семьёй или с классом, узнай, есть ли в игре режим общего экрана. Если нет, придётся передавать телефон по кругу.`,
      },
      {
        title: 'Мобильная игра без App Store',
        content: `Чтобы играть в словесную игру на телефоне, не обязательно устанавливать приложение. Современные веб-игры работают в браузере, многие можно добавить на домашний экран, а кое-что может работать и офлайн. Это называется Progressive Web App, или PWA, и решает проблему, которую создали магазины приложений.

Проблема в лишних шагах. Чтобы установить обычное приложение, нужно зайти в магазин, найти его, прочитать отзывы, нажать «Установить», дождаться загрузки, выдать разрешения и отыскать значок на экране. С PWA ты просто открываешь ссылку, и игра загружается в браузере. Понравилась — нажимаешь «Добавить на домашний экран», и дальше она ведёт себя как обычное приложение. Не понравилась — закрываешь вкладку и забываешь о ней.

Ещё PWA обходятся без худшего, что есть в магазинах приложений: схемы «скачай бесплатно, а потом плати 9,99 доллара в месяц за подписку, о которой забыл». Браузерной игре приходится убеждать тебя вернуться. Если подписка всё же есть, читай условия так же внимательно, как в магазине приложений.

LexiClash работает как PWA. Если читаешь отзывы о словесной игре и думаешь: «Опять ставить приложение», — сначала проверь, нет ли веб-версии. Часто она есть.`,
      },
      {
        title: 'Тревожные признаки: пять вопросов к игре',
        content: `Проверь любую бесплатную словесную игру по этому списку, прежде чем тратить на неё время. Сэкономишь часы.

Во-первых, есть ли в ней система энергии? Ищи слова вроде «жизни», «звёзды», «сердца» или «подождите, чтобы играть дальше». Если они есть — уходи.

Во-вторых, можно ли купить усиления, которые влияют на игру? Обмен фишек, подсказки, дополнительное время, множители очков. Если за деньги можно играть лучше, игра продаёт тебе победу, а не удовольствие.

В-третьих, как часто она прерывает тебя рекламой? Одна реклама при запуске и баннер во время игры — нормально. Реклама после каждого раунда, особенно видео, означает, что игра зарабатывает на твоём внимании, а не на твоём удовольствии. LexiClash тоже показывает рекламу, так что проверяй и его по этому пункту.

В-четвёртых, есть ли в ней ежедневный режим? Ежедневная головоломка — знак, что разработчики верят: к их игре стоит возвращаться. К тому же у неё есть естественная точка, где можно остановиться.

В-пятых, поддерживает ли она другие языки, кроме английского? Если игра есть только на английском, её авторы вряд ли думали о том, что письменности устроены по-разному: иврит пишется справа налево, в японском есть кана, в испанском — буквы с ударениями. Игра, которая хорошо поддерживает много языков, скорее всего, продумана лучше и в остальном.

Пять вопросов, две минуты на приложение — и большинства плохих игр ты избежишь. Хорошие обычно проходят все пять пунктов.`,
      },
      {
        title: 'С чего начать',
        content: `Если начинаешь с нуля, вот порядок, который я бы посоветовал в 2026 году.

Начни с ежедневной головоломки. Одна небольшая задача раз в день, на пять минут. За неделю станет ясно, подходит ли тебе этот формат. Если да, у тебя появилась бесплатная привычка. Если нет, ты потратил по пять минут в день и кое-что узнал о себе.

Если ежедневный режим понравился и хочется большего, добавь режим поиска слов или мультиплеер в реальном времени. В режиме поиска виден прогресс: со временем ты заметно улучшаешь результат. А в мультиплеере интерес добавляют живые соперники.

Если тебе есть с кем играть, ищи режим вечеринки или версию для телевизора. Словесные игры неожиданно хорошо подходят для семьи, а общий экран вовлекает и тех, кто сам никогда бы не скачал такую игру.

Вот и всё. Хорошие бесплатные словесные игры существуют. Когда читаешь очередной топ-10, посмотри, кто его написал и не оплачены ли ссылки. Потом открой игру и задай эти пять вопросов сам.

Попробуй Слово дня и посмотри, затянет ли. Если нет, ты потерял три минуты. Если да, у тебя есть бесплатная привычка на год.`,
      },
    ],
    backToBlog: 'Вернуться к блогу',
    playDaily: 'Попробуй ежедневный вызов',
    startPracticing: 'Начать играть',
  },
};
