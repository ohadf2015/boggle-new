// Article content — "Ohad Fisher" persona
// Each language is culturally adapted, NOT translated

export type LocaleContent = {
  title: string;
  heading?: string;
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
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'How Word Games Became My Anxiety Hack (And What Therapists Think About That)',
    heading: 'Can a Word Game Help You Unwind? What the Research Says',
    subtitle: 'Flow, rumination, and the thin line between a break and avoidance. What the studies say, and what they don\'t.',
    category: 'Mental Health',
    readTime: '9 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `The day is over, the house is quiet, and your brain decides it's the perfect time to replay every awkward conversation from 2019. The self-help shelf has suggestions: meditate, keep a journal, "sit with the feeling." Some of that advice is good. And some people would sooner reach for a 4x4 grid of letters.

It's easy to see the appeal. The letters want your attention. The timer is ticking. You're too busy figuring out if QUARTZ could possibly fit in the bottom-left corner to keep asking "what did they mean by that?"

That's a matter of taste, and it proves nothing. I like puzzles, so a puzzle holds my attention. Someone else gets the same thing from knitting, or from washing the dishes very slowly. A word game is a game. It doesn't treat anxiety, and nobody should read this page as medical advice.

Still, it's a fair question. Has anyone studied games and stress properly? What did they find, and how much of it applies to a grid of letters? Some of the research is encouraging, and most of it is smaller and more careful than the headlines suggest.

So here's a tour of the research with its limits left in, followed by practical advice for using a word game as a pleasant break.`,
      },
      {
        title: 'The flow state: when your brain finally shuts up',
        content: `Mihaly Csikszentmihalyi (a name best copied and pasted) was a Hungarian-American psychologist who spent decades on what he called "optimal experience." His 1990 book "Flow" describes being so absorbed in an activity that everything else falls away. You lose track of time, you stop watching yourself, and the thing you're doing feels worth doing for its own sake.

If you've ever looked up from a word game and noticed that the kettle went cold, you probably know the feeling.

Is flow connected to mental health? One large study looked at exactly that. [A 2024 study of 9,361 twins](https://doi.org/10.1038/s41398-024-02855-6) found that people who get into flow more easily had a lower risk of being diagnosed with depression or anxiety, about 16% lower for each. Then the researchers accounted for neuroticism, the general tendency to worry and feel bad. The gap shrank to around 5 or 6%.

That second number matters. A good part of the link seems to come from personality: people who worry less may simply find flow more easily. The study also asked about flow in life generally, such as work, hobbies and everyday tasks. Nobody was handed a word game.

What you can take from it is modest. Absorbing activities are a nice thing to have in your life. If word games are one of yours, they have the advantage of being easy to start. You don't need special equipment, a partner, or even to put on pants.`,
      },
      {
        title: 'What the research actually shows',
        content: `Research on word games and anxiety in particular is thin. The better evidence covers video games as a whole.

[A 2021 review of 28 studies](https://doi.org/10.2196/28150) in JMIR Mental Health looked at ordinary commercial games, the kind people play for fun, and reported a benefit for reducing stress. The games came from many genres, so the result can't be pinned on word puzzles. And it's about stress. It doesn't show that games change an anxiety disorder.

So why might a letter grid feel calming when you enjoy it? Here is my own reading, as a player:

It keeps you busy. Searching for words takes attention, and while you're hunting for a five-letter word you're giving less of it to tomorrow's meeting.

It gives you small finishes. Every word is done the moment you find it. On a day full of half-finished tasks, that's pleasant.

It's predictable. The rules don't change, the grid has edges, and a bad round costs you nothing. You just get another one.

It can be company. Playing a friend gives you something to talk about besides how you both are.

None of these is a medical mechanism. They're reasons a game can be a good break, and they only work if you like the game. If a ticking clock makes your shoulders climb up to your ears, a timed round is the wrong choice for a bad evening. Pick something slower, such as a crossword on paper.`,
      },
      {
        title: 'Mindfulness versus word games',
        content: `People sometimes describe puzzle games as a kind of meditation. I understand why, because both narrow your attention to one thing. The research doesn't support treating them as the same.

Here's the part about meditation that has been measured. When your mind wanders, a set of brain areas known as the default mode network tends to be active. [A 2011 brain imaging study](https://doi.org/10.1073/pnas.1112029108) found that the main parts of this network were less active in experienced meditators. That's a finding about people with a lot of meditation practice. It says nothing about games, and I haven't found a good reason to claim the same for a word grid.

There is one direct comparison I like, and it's about recovering from work. [A 2019 experiment](https://doi.org/10.2196/12853) had some people play a block puzzle game after work while others used a mindfulness app. In the lab, with 45 participants, the two groups recovered about equally. In a small follow-up in daily life, with 20 people, the players reported better recovery as the days went on and the app users reported worse.

Before anyone deletes their meditation app: twenty people is a tiny group, the game was about fitting blocks, and the question was how rested people felt after the working day. Anxiety wasn't what they tested.

My takeaway is simple. If you meditate and it suits you, keep doing it. If you'd sooner spend ten minutes with a puzzle after work, that seems like a perfectly reasonable way to unwind. You can also do both, and nobody is keeping score.`,
      },
      {
        title: 'When a game isn\'t the right tool',
        content: `A word game is a break, and a break has limits. If anxiety is getting in the way of your sleep, your work, or the people you care about, please talk to a doctor or a mental health professional. The same goes if it has simply been going on for a long time and you're tired of it. You don't have to wait until things are terrible.

If you already have treatment, a game doesn't replace any part of it. Don't skip an appointment or change medication because you found a hobby that feels good. And if you wonder whether your playing is helping or getting in the way, that's a fair thing to bring up in the appointment. They know you, and an article on the internet doesn't.

For the ordinary kind of stress, like a long day or a noisy head, here's how to make a round of letters feel restful:

Decide the length before you start. Two or three rounds is a good size. A phone alarm may sound silly, but it saves you from negotiating with yourself.

Leave the score alone. Chasing a personal best is fun, but it's a different activity from resting. On a tired evening, look for words you like and ignore the total.

Skip ranked matches when you're already wound up. Losing to a stranger has never relaxed anyone. Play alone, or with a friend who doesn't gloat.

Turn off the sound and the notifications. The point of the break is that nothing else gets to interrupt it.

Stop after a good word. It's a nicer ending than stopping after a bad round, and it makes it easier to put the phone down.`,
      },
      {
        title: 'A break or a way out',
        content: `The same ten-minute game can be two quite different things, depending on why you opened it.

Sometimes it's a break. You've had a tense call, you play for a while, and you go back to what you were doing a little fresher.

Sometimes it's a way out. There's a conversation you don't want to have, or a bill you don't want to open, so you play. Then you play some more. The round ends, the bill is still there, and now it's late.

From the outside these look identical, so the useful check is a few honest questions:

Am I moving toward something (focus, fun, a bit of quiet) or away from something (a conversation, a feeling, a task)?

How long have I been playing, and is that how long I meant to play?

When I stop, will I feel refreshed, or will I feel guilty?

Is there one small thing I'm putting off that I could do first?

That last one is my favorite. Send the two-line email, then play. The game is more fun when nothing is waiting behind it.

An evening of too many rounds is no disaster. Most people have done it with a series or a good book. But if hours disappear most days, or you notice that you play mainly so you don't have to feel something, take it seriously. Tell someone you trust, and talk to a professional if it keeps happening. Other people can often see a pattern that you're too close to see.`,
      },
      {
        title: 'How I\'d use the grid',
        content: `If you want to try a word game as a small daily pause, here's what I'd suggest.

Give it a fixed place in the day. With the first coffee, on the train, or after you close the laptop. A fixed place also gives the session a natural end, because the coffee runs out and the train arrives.

Start with one puzzle that has a clear finish. A daily challenge works well for this. Everybody gets the same one, and when it's done, it's done.

Put the phone in another room at night if the last round before bed keeps turning into three more. I say this with love.

Notice how you feel afterwards, and believe it. If you're calmer, good. If you're more wound up, change the game, the time of day, or the number of rounds. If nothing helps, drop it and do something else. There's no prize for making a hobby work as self-care.

And you don't need a study to justify a hobby. The research above says that games can be a decent way to ease stress and that people who find flow easily tend to do a bit better. It doesn't say you have to play. Enjoying it is enough of a reason.

The grid isn't magic. It's just letters. I love the tiny joy of finding a word I didn't expect, and on an ordinary evening that can be plenty.`,
      },
      {
        content: `Sources:
- [Translational Psychiatry: flow proneness and mental health diagnoses in 9,361 twins (2024)](https://doi.org/10.1038/s41398-024-02855-6)
- [JMIR Mental Health: review of 28 studies on commercial video games and stress (2021)](https://doi.org/10.2196/28150)
- [JMIR Mental Health: a block puzzle game and a mindfulness app after work (2019)](https://doi.org/10.2196/12853)
- [PNAS: the default mode network in experienced meditators (2011)](https://doi.org/10.1073/pnas.1112029108)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'איך משחקי מילים הפכו להאק שלי נגד חרדה (ומה מטפלים חושבים על זה)',
    heading: 'האם משחק מילים יכול לעזור להירגע? מה המחקר אומר',
    subtitle: 'זרימה, מחשבות שרצות בלופ, והקו הדק בין הפסקה לבריחה. מה המחקרים אומרים, ומה הם לא אומרים.',
    category: 'בריאות הנפש',
    readTime: 'זמן קריאה: 11 דקות',
    authorName: 'חנון המילים',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `היום נגמר, הבית שקט, והמוח מחליט שזה הזמן המושלם להריץ מחדש כל שיחה מביכה מ-2019. לספרי העזרה העצמית יש הצעות: לעשות מדיטציה, לכתוב יומן, "להיות עם הרגש". חלק מהעצות טובות. ויש מי שיעדיפו פשוט לפתוח לוח אותיות של 4x4.

קל להבין למה. האותיות דורשות תשומת לב, הטיימר רץ, ואתם עסוקים מדי בלבדוק אם נכנסת מילה ארוכה בפינה השמאלית התחתונה מכדי לשאול "למה הם התכוונו".

זה עניין של טעם, וזה לא מוכיח כלום. אני אוהב חידות, אז חידה תופסת אותי. מישהו אחר מקבל את אותו דבר מסריגה, או משטיפת כלים איטית במיוחד. משחק מילים הוא משחק. הוא לא מטפל בחרדה, והעמוד הזה הוא לא ייעוץ רפואי.

אבל השאלה טובה: האם מישהו בדק כמו שצריך את הקשר בין משחקים ללחץ? ומה מזה נוגע בכלל ללוח של אותיות? חלק מהמחקר מעודד, ורובו קטן וזהיר יותר ממה שהכותרות מבטיחות.`,
      },
      {
        title: 'מצב הזרימה: כשהמוח סוף סוף שותק',
        content: `מיהאי צ'יקסנטמיהאי היה פסיכולוג הונגרי-אמריקאי שחקר במשך עשורים את מה שהוא קרא לו "חוויה אופטימלית". הספר שלו "זרימה" מ-1990 מתאר שקיעה מוחלטת בפעילות, כזו שכל השאר נעלם לידה. אתם מאבדים את תחושת הזמן, מפסיקים להסתכל על עצמכם מהצד, והדבר שאתם עושים מרגיש שווה בזכות עצמו.

אם פעם הרמתם עיניים ממשחק מילים וגיליתם שהקפה התקרר, אתם כנראה מכירים את זה.

ומה הקשר לבריאות הנפש? [מחקר מ-2024 על 9,361 תאומים](https://doi.org/10.1038/s41398-024-02855-6) מצא שאצל אנשים שנכנסים לזרימה בקלות רבה יותר היה סיכון נמוך יותר לקבל אבחנה של דיכאון או חרדה, בערך 16% פחות בכל אחת מהן. אחר כך החוקרים הביאו בחשבון גם נוירוטיות, כלומר נטייה כללית לדאוג ולהרגיש רע, והפער הצטמק ל-5 עד 6 אחוזים.

המספר השני חשוב. חלק גדול מהקשר נובע כנראה מאופי: ייתכן שמי שדואג פחות פשוט נכנס לזרימה ביתר קלות. והמחקר שאל על זרימה בחיים בכלל, בעבודה, בתחביבים ובמטלות. אף אחד לא קיבל שם משחק מילים.

מה כן אפשר לקחת מזה? שנחמד שיש בחיים דברים ששואבים אתכם פנימה. אם משחקי מילים הם אחד מהם, היתרון שלהם הוא שקל להתחיל. לא צריך ציוד, לא צריך שותף, ואפילו לא צריך לצאת מהמיטה.`,
      },
      {
        title: 'חרדה ומשחקי מילים: מה המחקר אומר',
        content: `מחקר על משחקי מילים וחרדה בפרט כמעט אין. מה שיש עוסק בעיקר במשחקי וידאו באופן כללי.

[סקירה מ-2021 של 28 מחקרים](https://doi.org/10.2196/28150) בכתב העת JMIR Mental Health בדקה משחקים מסחריים רגילים, כאלה שאנשים משחקים בשביל הכיף, ומצאה שהם יכולים לעזור להפחית לחץ. היו שם ז'אנרים רבים, כך שאי אפשר לזקוף את התוצאה לזכות חידות מילים. והיא מדברת על לחץ, לא על הפרעת חרדה.

יש גם [מחקר של Oxford Internet Institute מ-2021](https://doi.org/10.1098/rsos.202049), שבדק שחקנים של Plants vs. Zombies ושל Animal Crossing ומצא קשר חיובי קטן בין משחק לבין הרגשה טובה. קטן, וקשר בלבד. אולי המשחק משפר את מצב הרוח, ואולי מי שמרגיש טוב משחק יותר.

אז למה לוח אותיות יכול להרגיש מרגיע? הנה ההסבר שלי, כשחקן:

הוא מעסיק. חיפוש מילים דורש תשומת לב, ובזמן שאתם מחפשים מילה של חמש אותיות נשאר פחות ממנה לפגישה של מחר.

הוא נותן סיומים קטנים. כל מילה נגמרת ברגע שמצאתם אותה. ביום שמלא במטלות חצי גמורות, זה נעים.

הוא צפוי. החוקים לא משתנים, ללוח יש גבולות, וסיבוב גרוע לא עולה לכם כלום.

והוא יכול להיות חברה. משחק עם חבר נותן לכם על מה לדבר חוץ מ"מה נשמע".

אלה סיבות לכך שמשחק יכול להיות הפסקה טובה, וזה עובד רק אם אתם אוהבים את המשחק. אם שעון מתקתק מכווץ לכם את הכתפיים, סיבוב על זמן הוא בחירה גרועה לערב קשה.`,
      },
      {
        title: 'ההשוואה למיינדפולנס: דומה אבל שונה',
        content: `יש מי שמתארים משחקי חידות כסוג של מדיטציה. אני מבין למה, כי בשני המקרים תשומת הלב מצטמצמת לדבר אחד. אבל המחקר לא תומך בטענה שזה אותו הדבר.

הנה מה שכן נמדד. כשהמחשבות נודדות, פועלת במוח קבוצת אזורים שנקראת "רשת ברירת המחדל". [מחקר הדמיה מ-2011](https://doi.org/10.1073/pnas.1112029108) מצא שהאזורים המרכזיים ברשת הזאת היו פעילים פחות אצל מתרגלי מדיטציה מנוסים. זה ממצא על אנשים עם הרבה שעות של מדיטציה. על משחקים הוא לא אומר דבר.

יש השוואה ישירה אחת שאני אוהב, והיא עוסקת בהתאוששות אחרי יום עבודה. [בניסוי מ-2019](https://doi.org/10.2196/12853) חלק מהמשתתפים שיחקו משחק בלוקים וחלק השתמשו באפליקציית מיינדפולנס. במעבדה, עם 45 משתתפים, לא היה הבדל בין הקבוצות. בבדיקת המשך קטנה בחיי היומיום, עם 20 אנשים, השחקנים דיווחו על התאוששות שהשתפרה עם הימים, ואצל משתמשי האפליקציה היא דווקא ירדה.

לפני שמישהו מוחק את אפליקציית המדיטציה: עשרים איש זו קבוצה זעירה, המשחק היה הרכבת בלוקים, ומה שנבדק היה עד כמה אנשים הרגישו נחים אחרי העבודה. חרדה לא נבדקה שם.

המסקנה שלי פשוטה. מדיטציה עושה לכם טוב? תמשיכו. מעדיפים עשר דקות של חידה אחרי העבודה? גם זו דרך סבירה לגמרי להירגע. ואפשר גם וגם.`,
      },
      {
        title: 'מתי משחק הוא לא הכלי הנכון',
        content: `משחק מילים הוא הפסקה, ולהפסקה יש גבולות. אם החרדה מפריעה לכם לישון, לעבוד או להיות עם האנשים שחשובים לכם, פנו לרופא או לאיש מקצוע בתחום בריאות הנפש. זה נכון גם אם היא פשוט נמשכת כבר הרבה זמן ונמאס לכם ממנה. לא צריך לחכות שיהיה ממש רע.

אם אתם כבר בטיפול, משחק לא מחליף שום חלק ממנו. אל תוותרו על פגישה ואל תשנו תרופה כי מצאתם תחביב נעים. ואם אתם תוהים אם המשחק עוזר או מפריע, זו שאלה טובה להביא לפגישה. שם מכירים אתכם, וכתבה באינטרנט לא.

ללחץ הרגיל, של יום ארוך או ראש רועש, הנה כמה דרכים להפוך סיבוב אותיות למנוחה:

החליטו מראש כמה. שניים או שלושה סיבובים זה גודל טוב. אפשר גם לכוון שעון בטלפון. זה חוסך את הוויכוח עם עצמכם.

עזבו את הניקוד. לרדוף אחרי שיא זה כיף, אבל זה לא מנוחה. בערב עייף חפשו מילים שאתם אוהבים ותתעלמו מהסכום.

ותרו על משחק תחרותי כשאתם כבר מתוחים. עוד אף אחד לא נרגע מהפסד לאדם זר.

סיימו אחרי מילה טובה. זה סוף נעים יותר מאשר אחרי סיבוב גרוע, וקל יותר להניח ככה את הטלפון.`,
      },
      {
        title: 'הטקס היומי: סיבוב אחד עם הקפה',
        content: `סיבוב אחד של האתגר היומי, לפני המייל ולפני החדשות, יכול להיות פתיחה נעימה לבוקר. זה לוקח כמה דקות, וזו דרך שקטה להתעורר: אותיות, דפוסים, ומילה אחת שהתחבאה בפינה.

אז מה יודעים על טקסים וחרדה? [מחקר שדה מ-2020](https://doi.org/10.1098/rstb.2019.0431) עקב אחרי 75 אנשים במאוריציוס. מי שביצעו את הטקס הדתי הקבוע שלהם במקדש דיווחו אחריו על פחות חרדה מאשר קבוצת ההשוואה. ממצא יפה, אבל מדובר בטקס דתי, עם קהילה ומשמעות של שנים. סיבוב של משחק מילים עם הקפה הוא הרגל נחמד, ולא הייתי מעמיס עליו את התוצאה הזאת.

אם בא לכם הרגל כזה, עגנו אותו במשהו שקורה ממילא: הקפה, הרכבת, סגירת המחשב בסוף היום. לעוגן כזה יש יתרון נוסף, והוא שיש לו סוף. הקפה נגמר, הרכבת מגיעה.

ומה עם "עוד סיבוב"? כל סיבוב הוא סיפור קטן עם התחלה, אמצע וסוף, ולכן קל כל כך להתחיל עוד אחד. אין בזה שום דבר רע כשיש זמן. כשאין, האתגר היומי עוזר כי יש רק אחד כזה ביום. סיימתם, סיימתם.`,
      },
      {
        title: 'הפסקה או בריחה',
        content: `אותן עשר דקות של משחק יכולות להיות שני דברים שונים לגמרי, תלוי למה פתחתם אותו.

לפעמים זו הפסקה. הייתה שיחה מתוחה, שיחקתם קצת, וחזרתם למה שעשיתם קצת יותר רעננים.

ולפעמים זו בריחה. יש שיחה שאתם לא רוצים לנהל או מכתב שאתם לא רוצים לפתוח, אז אתם משחקים. ואז עוד קצת. הסיבוב נגמר, המכתב עדיין שם, ועכשיו גם מאוחר.

מבחוץ זה נראה אותו דבר, אז כדאי לשאול כמה שאלות בכנות:

האם אני בדרך אל משהו (ריכוז, הנאה, קצת שקט) או בורח ממשהו (שיחה, רגש, מטלה)?

כמה זמן אני כבר משחק, והאם לזה התכוונתי?

כשאפסיק, ארגיש רענן או אשם?

יש משהו קטן שאני דוחה ואפשר לגמור קודם?

האחרונה היא האהובה עליי. שולחים את המייל של שתי השורות, ואז משחקים. המשחק כיפי יותר כששום דבר לא מחכה מאחוריו.

ערב אחד עם יותר מדי סיבובים הוא לא אסון. אבל אם שעות נעלמות ברוב הימים, או שאתם שמים לב שאתם משחקים בעיקר כדי לא להרגיש משהו, קחו את זה ברצינות. ספרו למישהו שאתם סומכים עליו, ואם זה חוזר שוב ושוב, פנו לאיש מקצוע. מבחוץ רואים לפעמים דפוס שמבפנים קשה לראות.`,
      },
      {
        title: 'אז איך הייתי משחק',
        content: `מה לוקחים מכל זה?

יש מחקרים שלפיהם משחקים יכולים להקל על לחץ, ושאנשים שנכנסים בקלות לזרימה נמצאים במצב קצת יותר טוב. אף אחד מהם לא בדק לוח אותיות, ואף אחד מהם לא אומר שמשחק מטפל בחרדה. זה מספיק לי כדי לשחק בכיף, ולא מספיק כדי להבטיח לכם משהו.

אם אתם רוצים לנסות, התחילו בקטן: חידה אחת ביום, בשעה קבועה, במשך שבוע. שימו לב איך אתם מרגישים אחריה ותאמינו לזה. נרגעתם? יופי. התעצבנתם? החליפו משחק, שעה או כמות סיבובים. לא עזר כלום? עזבו. אין פרס על תחביב שמתעקשים עליו.

ואם הסיבוב האחרון לפני השינה הופך בקביעות לעוד שלושה, הטלפון יכול לישון בחדר אחר. אני אומר את זה באהבה.

לוח האותיות הוא לא קסם. אלה סתם אותיות. אבל את השמחה הקטנה של מילה שלא ציפיתי לה אני עדיין אוהב, ובשביל תחביב זו סיבה מספיק טובה.`,
      },
      {
        content: `מקורות:
- [Translational Psychiatry: נטייה לזרימה ואבחנות נפשיות אצל 9,361 תאומים (2024)](https://doi.org/10.1038/s41398-024-02855-6)
- [JMIR Mental Health: סקירה של 28 מחקרים על משחקי וידאו מסחריים ולחץ (2021)](https://doi.org/10.2196/28150)
- [Royal Society Open Science: זמן משחק והרגשה טובה, Oxford Internet Institute (2021)](https://doi.org/10.1098/rsos.202049)
- [JMIR Mental Health: משחק בלוקים מול אפליקציית מיינדפולנס אחרי העבודה (2019)](https://doi.org/10.2196/12853)
- [PNAS: רשת ברירת המחדל אצל מתרגלי מדיטציה מנוסים (2011)](https://doi.org/10.1073/pnas.1112029108)
- [Philosophical Transactions of the Royal Society B: טקס דתי וחרדה במאוריציוס (2020)](https://doi.org/10.1098/rstb.2019.0431)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Hur Ordspel Blev Mitt Hack Mot Ångest (Och Vad Terapeuter Tycker Om Det)',
    heading: 'Kan ett ordspel hjälpa dig att varva ner? Vad forskningen säger',
    subtitle: 'Flow, grubblerier och den tunna gränsen mellan en paus och en flykt. Vad studierna säger, och vad de inte säger.',
    category: 'Mental Hälsa',
    readTime: '11 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Dagen är slut, det är tyst hemma, och hjärnan bestämmer sig för att det är perfekt läge att spela upp varje pinsamt samtal från 2019. Självhjälpsböckerna har förslag: meditera, skriv dagbok, "stanna kvar i känslan". En del av råden är bra. Och en del av oss tar hellre fram ett rutnät med 4x4 bokstäver.

Det är lätt att förstå varför. Bokstäverna vill ha din uppmärksamhet. Timern tickar. Du är för upptagen med att lista ut om ett långt ord får plats i nedre vänstra hörnet för att hinna undra "vad menade de med det?".

Det är en smaksak och det bevisar ingenting. Jag gillar pussel, så ett pussel fångar mig. Någon annan får samma sak av att sticka, eller av att diska väldigt långsamt. Ett ordspel är ett spel. Det behandlar inte ångest, och den här sidan är inte medicinsk rådgivning.

Men frågan är bra. Har någon undersökt spel och stress ordentligt, och hur mycket av det gäller ett rutnät med bokstäver? Här är vad studierna fann, med begränsningarna kvar.`,
      },
      {
        title: 'Flow: när hjärnan äntligen tystnar',
        content: `Mihaly Csikszentmihalyi (ett namn man helst kopierar och klistrar in) var en ungersk-amerikansk psykolog som i årtionden studerade det han kallade "optimal upplevelse". Hans bok "Flow" från 1990 beskriver hur det är att vara så uppslukad av något att allt annat faller bort. Du tappar tidskänslan, slutar betrakta dig själv utifrån och tycker att det du gör är värt att göra för sin egen skull.

Har du någon gång tittat upp från ett ordspel och märkt att kaffet kallnat? Då vet du ungefär.

Hänger flow ihop med psykisk hälsa? [En studie från 2024 av 9 361 tvillingar](https://doi.org/10.1038/s41398-024-02855-6) fann att personer som lättare hamnar i flow hade lägre risk att få diagnosen depression eller ångest, omkring 16 procent lägre för vardera. När forskarna räknade in neuroticism, alltså en allmän benägenhet att oroa sig och må dåligt, krympte skillnaden till 5–6 procent.

Den andra siffran är viktig. En stor del av sambandet verkar handla om personlighet. Den som oroar sig mindre har kanske helt enkelt lättare att hitta flow. Studien gällde dessutom flow i livet i stort. Ingen fick ett ordspel i handen.

Det är ändå trevligt att ha saker i livet som slukar en, och ordspel är lätta att komma igång med. Du behöver ingen utrustning och ingen partner, och du behöver inte ens lämna sängen.`,
      },
      {
        title: 'Ångest och ordspel: vad forskningen säger',
        content: `Om just ordspel och ångest finns det väldigt lite forskning. Det mesta handlar om videospel i allmänhet.

[En översikt från 2021 med 28 studier](https://doi.org/10.2196/28150) i JMIR Mental Health tittade på vanliga kommersiella spel, sådana som folk spelar för nöjes skull, och fann att de kan hjälpa till att minska stress. Spelen kom från många genrer, så resultatet säger inget särskilt om ordpussel. Det handlar också om stress och inte om ångestsyndrom.

[En studie från Oxford Internet Institute 2021](https://doi.org/10.1098/rsos.202049) undersökte personer som spelade Plants vs. Zombies och Animal Crossing. Den fann ett litet positivt samband mellan spelande och välbefinnande. Det är ett samband och inget mer: kanske gör spelet en gladare, kanske spelar den som redan mår bra lite mer.

Varför kan ett bokstavsrutnät då kännas lugnande? Det här är min egen förklaring, som spelare:

Det håller dig sysselsatt. Att leta ord kräver uppmärksamhet, och då blir det mindre över till morgondagens möte.

Det ger små avslut. Varje ord är klart i samma stund som du hittar det.

Det är förutsägbart. Reglerna ändras inte, rutnätet har kanter och en dålig omgång kostar ingenting.

Det kan vara sällskap. En match mot en vän ger er något att prata om.

Allt detta bygger på att du tycker om spelet. Om en tickande klocka får axlarna att åka upp mot öronen är en omgång på tid fel val en jobbig kväll. Ta ett korsord på papper i stället.`,
      },
      {
        title: 'Jämförelsen med mindfulness: likt men olikt',
        content: `Ibland beskrivs pusselspel som en sorts meditation. Jag förstår varför, för båda samlar uppmärksamheten kring en enda sak. Men forskningen ger inte stöd för att de är samma sak.

Det här har man mätt: när tankarna vandrar är en grupp hjärnområden som kallas default mode-nätverket ofta aktiv. [En hjärnavbildningsstudie från 2011](https://doi.org/10.1073/pnas.1112029108) fann att nätverkets centrala delar var mindre aktiva hos vana meditatörer. Det säger något om människor som har mediterat mycket. Om spel säger det ingenting.

Det finns en direkt jämförelse som jag tycker om, och den gäller återhämtning efter jobbet. [I ett experiment från 2019](https://doi.org/10.2196/12853) spelade en del ett blockpussel medan andra använde en mindfulnessapp. I labbet, med 45 deltagare, återhämtade sig grupperna lika bra. I en liten uppföljning i vardagen, med 20 personer, rapporterade spelarna bättre återhämtning allt eftersom dagarna gick, medan det gick åt andra hållet för dem som använde appen.

Innan någon raderar sin meditationsapp: tjugo personer är en pytteliten grupp, spelet gick ut på att passa in block, och det man mätte var hur utvilade folk kände sig efter arbetsdagen. Ångest undersöktes inte.

Passar meditation dig, fortsätt med det. Vill du hellre lägga tio minuter på ett pussel är det också ett rimligt sätt att varva ner.`,
      },
      {
        title: 'När ett spel inte är rätt verktyg',
        content: `Ett ordspel är en paus, och en paus har sina gränser. Om ångesten stör din sömn, ditt jobb eller dina relationer, kontakta vårdcentralen eller någon annan inom vården som arbetar med psykisk hälsa. Gör det också om den bara har pågått länge och du är trött på den. Du behöver inte vänta tills allt är hemskt.

Får du redan behandling ersätter spelet ingen del av den. Hoppa inte över ett besök och ändra inte en medicin för att du har hittat en skön hobby. Undrar du om spelandet hjälper eller stjälper är det en bra fråga att ta med dig dit.

För vanlig stress, som en lång dag eller ett stökigt huvud, finns det några sätt att göra en omgång vilsam:

Bestäm längden i förväg. Två eller tre omgångar är lagom. Ställ gärna ett alarm.

Strunta i poängen. Att jaga rekord är kul, men det är något annat än vila.

Hoppa över rankade matcher när du redan är uppe i varv. Ingen har blivit lugn av att förlora mot en främling.

Sluta efter ett bra ord. Det är ett trevligare slut än en dålig omgång, och det blir lättare att lägga ifrån sig telefonen.`,
      },
      {
        title: 'Den dagliga ritualen',
        content: `En omgång av den dagliga utmaningen, före mejlen och före nyheterna, kan vara en fin start på morgonen. Det tar några minuter och är ett mjukt sätt att vakna: bokstäver, mönster och ett ord som gömde sig i ett hörn.

Vad vet man om ritualer och ångest? [I en fältstudie från 2020](https://doi.org/10.1098/rstb.2019.0431) deltog 75 personer på Mauritius. De som fick utföra sin vanliga religiösa ritual i templet rapporterade mindre ångest efteråt än jämförelsegruppen. Det är ett fint resultat, men det gäller en religiös ritual med gemenskap och mening bakom sig. En omgång ordspel till kaffet är en trevlig vana, och jag skulle inte lova mer än så.

Vill du ha en sådan vana, knyt den till något som ändå händer: kaffet, bussen eller stunden när du stänger datorn. Då får den också ett naturligt slut, för kaffet tar slut och bussen kommer fram.

Och "en omgång till" då? Varje omgång är en liten berättelse med början, mitt och slut, så det är lätt att börja på nästa. Har du tid är det inget fel med det. Har du inte tid är den dagliga utmaningen bra, för det finns bara en om dagen.`,
      },
      {
        title: 'Paus eller flykt',
        content: `Samma tio minuters spel kan vara två helt olika saker, beroende på varför du öppnade det.

Ibland är det en paus. Du har haft ett spänt samtal, spelar en stund och går tillbaka lite piggare.

Ibland är det en flykt. Det finns ett samtal du inte vill ta eller en räkning du inte vill öppna, så du spelar. Sedan spelar du lite till. Räkningen ligger kvar, och nu är det dessutom sent.

Utifrån ser det likadant ut. Därför hjälper det att fråga sig själv ärligt:

Är jag på väg mot något (fokus, nöje, lite lugn) eller bort från något (ett samtal, en känsla, en uppgift)?

Hur länge har jag spelat, och var det så länge jag tänkte?

Kommer jag att känna mig utvilad eller skyldig när jag slutar?

Finns det något litet jag skjuter upp som jag kan göra först?

Den sista är min favorit. Skicka mejlet på två rader och spela sedan. Det är roligare när inget ligger och väntar.

En kväll med för många omgångar är ingen katastrof. Men om timmar försvinner de flesta dagar, eller om du märker att du mest spelar för att slippa känna något, ta det på allvar. Berätta för någon du litar på, och sök professionell hjälp om det fortsätter.`,
      },
      {
        content: `Källor:
- [Translational Psychiatry: flow och psykiatriska diagnoser hos 9 361 tvillingar (2024)](https://doi.org/10.1038/s41398-024-02855-6)
- [JMIR Mental Health: översikt av 28 studier om kommersiella videospel och stress (2021)](https://doi.org/10.2196/28150)
- [Royal Society Open Science: speltid och välbefinnande, Oxford Internet Institute (2021)](https://doi.org/10.1098/rsos.202049)
- [JMIR Mental Health: blockpussel och mindfulnessapp efter jobbet (2019)](https://doi.org/10.2196/12853)
- [PNAS: default mode-nätverket hos vana meditatörer (2011)](https://doi.org/10.1073/pnas.1112029108)
- [Philosophical Transactions of the Royal Society B: religiös ritual och ångest på Mauritius (2020)](https://doi.org/10.1098/rstb.2019.0431)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Daglig Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: '単語ゲームが私の不安克服ツールになった話（セラピストの見解付き）',
    heading: 'ワードゲームは気分転換になる？研究からわかること',
    subtitle: 'フロー、ぐるぐる考えてしまう夜、休憩と逃避の境界線。研究が示していることと、示していないこと。',
    category: 'メンタルヘルス',
    readTime: '11分',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `一日が終わって家が静かになったとたん、脳が2019年の気まずい会話を全部リプレイし始める。そんな夜はありませんか。自己啓発本を開けば、瞑想しよう、日記を書こう、その気持ちと向き合おう、と書いてあります。いいアドバイスもあります。一方で、4x4の文字グリッドを開くほうが性に合う、という人もいます。

その気持ちはよくわかります。文字に注意を向けて、タイマーが進んで、左下の隅に長い単語が入るかどうかを考える。「あの人はどういう意味で言ったんだろう」と悩む暇がありません。

ただ、これは好みの話で、何の証明にもなりません。私はパズルが好きなので、パズルに引き込まれます。編み物や、ものすごくゆっくりした皿洗いで同じ気分になる人もいるでしょう。ワードゲームはあくまでゲームです。不安を治療するものではありませんし、このページは医療アドバイスでもありません。

それでも、気になる問いではあります。ゲームとストレスの関係をきちんと調べた人はいるのか。その結果は文字グリッドにも当てはまるのか。この記事では、研究の限界もそのまま残して紹介します。`,
      },
      {
        title: 'フロー状態：脳がやっと静かになるとき',
        content: `ミハイ・チクセントミハイというハンガリー系アメリカ人の心理学者がいます。「最適体験」を何十年も研究した人です。1990年の著書『フロー体験』では、活動に没頭して他のことが消えてしまう状態を描きました。時間の感覚がなくなり、自分を外から眺めるのをやめ、していること自体が楽しくなる状態です。

ワードゲームから顔を上げたらコーヒーが冷めていた。そんな経験があれば、だいたい想像がつくと思います。

では、フローと心の健康には関係があるのでしょうか。[双子9,361人を対象にした2024年の研究](https://doi.org/10.1038/s41398-024-02855-6)では、フローに入りやすい人ほど、うつや不安の診断を受けるリスクがそれぞれ約16%低いという結果でした。ところが、心配しやすさや落ち込みやすさを表す「神経症傾向」を考慮すると、差は5〜6%ほどに縮まりました。

この2つ目の数字が大事です。関連のかなりの部分は性格によるもので、もともと心配の少ない人がフローに入りやすいだけかもしれません。しかも調べたのは生活全般でのフローです。ワードゲームを渡された人はいません。

夢中になれるものが生活の中にあるのは、やはりいいことだと思います。ワードゲームがその一つなら、始めやすいのが長所です。道具も相手も要りませんし、ベッドから出る必要さえありません。`,
      },
      {
        title: '研究が示すこと',
        content: `ワードゲームと不安だけを扱った研究は、ほとんど見つかりません。多いのはビデオゲーム全般の研究です。

JMIR Mental Healthに載った[28件の研究をまとめた2021年のレビュー](https://doi.org/10.2196/28150)は、普通に市販されているゲームを調べ、ストレスを和らげるのに役立つと報告しました。ただしジャンルはさまざまで、単語パズルの効果とは言えません。対象はストレスで、不安症が良くなるという話でもありません。

では、好きな人にとって文字グリッドが落ち着くのはなぜでしょう。プレイヤーとしての私の考えはこうです。

気がまぎれる。単語探しには注意が必要なので、明日の会議に回す分が少なくなります。

小さな「終わり」がある。単語は見つけた瞬間に完了します。やりかけの仕事だらけの日には、これがうれしいものです。

予想がつく。ルールは変わらず、盤面には端があり、ひどいラウンドでも失うものはありません。

誰かと遊べる。友達と対戦すれば、「元気？」以外の話題ができます。

どれも医学的な仕組みの説明ではなく、いい休憩になりそうな理由です。そして、ゲームが好きな人にしか当てはまりません。時計の音で肩に力が入る人は、つらい夜に時間制限つきのラウンドを選ばないほうがいいでしょう。紙のクロスワードのような、ゆっくりしたものがおすすめです。`,
      },
      {
        title: 'マインドフルネスとの比較',
        content: `パズルゲームは瞑想のようなものだ、と言われることがあります。気持ちはわかります。どちらも注意を一つのことに向けますから。でも、同じものだと言える研究はありません。

測定されているのは次のことです。ぼんやり考えごとをしているとき、脳では「デフォルトモードネットワーク」と呼ばれる領域がよく働いています。[2011年の脳画像研究](https://doi.org/10.1073/pnas.1112029108)では、瞑想の経験が豊富な人で、このネットワークの中心部分の活動が低くなっていました。これは瞑想を長く続けた人についての結果で、ゲームについては何も言っていません。

直接比べた研究で、私が気に入っているものが一つあります。テーマは仕事のあとの回復です。[2019年の実験](https://doi.org/10.2196/12853)では、ブロックパズルで遊ぶ人とマインドフルネスのアプリを使う人に分かれました。45人が参加した実験室では、回復の度合いに差はありませんでした。20人が日常生活の中で試した小さな追加調査では、ゲーム組は日がたつにつれて回復感が上がり、アプリ組は下がりました。

瞑想アプリを消す前に、少し待ってください。20人はとても小さな集団ですし、使ったのはブロックを並べるゲームです。測ったのは仕事のあとにどれだけ休めたかで、不安ではありません。

瞑想が合っているなら、続けるのが一番です。仕事のあとに10分パズルをするほうが好きなら、それも十分いい休み方だと思います。両方やってもかまいません。`,
      },
      {
        title: 'ゲームでは足りないとき',
        content: `ワードゲームは休憩です。休憩にできることには限りがあります。不安のせいで眠れない、仕事に支障がある、大切な人との関係がうまくいかない。そんなときは、医師や心の健康の専門家に相談してください。ただ長く続いていて疲れた、という場合も同じです。ひどくなるまで待つ必要はありません。

すでに治療を受けているなら、ゲームはその代わりになりません。楽しい趣味が見つかったからといって、予約を飛ばしたり薬を変えたりしないでください。遊び方が自分に合っているか気になったら、診察のときに聞いてみるといいと思います。

長い一日や騒がしい頭といった普通のストレスなら、次のような遊び方だと休まりやすくなります。

始める前に回数を決める。2、3ラウンドがちょうどいい長さです。スマホのアラームも役に立ちます。

点数は気にしない。自己ベストを狙うのは楽しいけれど、休憩とは別物です。疲れた夜は、好きな単語を探すだけで十分です。

気が立っている日はランク戦をやめておく。知らない人に負けてリラックスできた人はいません。

いい単語が見つかったところで終わる。ひどいラウンドで終わるより気分がよく、スマホも置きやすくなります。`,
      },
      {
        title: '毎日のルーティン',
        content: `朝、メールやニュースを見る前に、デイリーチャレンジを1回だけ。数分で終わるので、一日の始まりにちょうどいい長さです。文字とパターンと、隅に隠れていた単語。静かな目覚め方になります。

儀式と不安については、[モーリシャスで75人が参加した2020年の研究](https://doi.org/10.1098/rstb.2019.0431)があります。寺院でいつもの宗教儀式を行った人たちは、行わなかった人たちより不安が低いと答えました。興味深い結果ですが、これは信仰と共同体に支えられた宗教儀式の話です。コーヒーを飲みながらの1ラウンドは、気持ちのいい習慣。それ以上のことは約束できません。

習慣にしたいなら、必ず起きることにくっつけるのがおすすめです。朝のコーヒー、電車、パソコンを閉じる瞬間。コーヒーは飲み終わるし、電車は駅に着くので、自然な終わりもついてきます。

「もう1回」についても一言。各ラウンドには始まりと中盤と終わりがあるので、次を始めるのも簡単です。時間があるなら問題ありません。時間がない日は、1日1問で終わるデイリーチャレンジが向いています。`,
      },
      {
        title: '休憩か、逃避か',
        content: `同じ10分のゲームでも、開いた理由によってまったく違うものになります。

休憩のとき。緊張する電話のあとに少し遊んで、さっきより元気になって元の作業に戻る。

逃避のとき。したくない話し合いや開けたくない請求書があるから遊ぶ。もう少し遊ぶ。ラウンドが終わっても請求書はそこにあり、しかも夜遅くなっている。

外から見ると同じなので、自分に正直に聞いてみるのが役に立ちます。

何か（集中、楽しさ、静けさ）に向かっているのか、それとも何か（会話、感情、用事）から離れようとしているのか。

どのくらい遊んでいるか。それは最初に決めた長さか。

やめたとき、すっきりしているか、後ろめたいか。

先に片づけられる小さな用事はないか。

最後の質問が一番好きです。2行のメールを先に送って、それから遊ぶ。待っている用事がないほうがゲームは楽しいものです。

つい遊びすぎた夜が一度あっても、大ごとではありません。でも、ほとんど毎日何時間も消えていたり、何かを感じないために遊んでいると気づいたりしたら、真剣に受け止めてください。信頼できる人に話し、続くようなら専門家に相談しましょう。`,
      },
      {
        content: `出典：
- [Translational Psychiatry：双子9,361人のフロー傾向と精神疾患の診断（2024年）](https://doi.org/10.1038/s41398-024-02855-6)
- [JMIR Mental Health：市販のビデオゲームとストレスに関する28件の研究のレビュー（2021年）](https://doi.org/10.2196/28150)
- [JMIR Mental Health：仕事のあとのブロックパズルとマインドフルネスアプリ（2019年）](https://doi.org/10.2196/12853)
- [PNAS：瞑想経験者のデフォルトモードネットワーク（2011年）](https://doi.org/10.1073/pnas.1112029108)
- [Philosophical Transactions of the Royal Society B：モーリシャスの宗教儀式と不安（2020年）](https://doi.org/10.1098/rstb.2019.0431)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  es: {
    title: 'Cómo los Juegos de Palabras Se Convirtieron en Mi Truco Contra la Ansiedad (Y Qué Piensan los Terapeutas)',
    heading: '¿Puede un juego de palabras ayudarte a desconectar? Qué dice la investigación',
    subtitle: 'Flujo, pensamientos en bucle y la línea delgada entre un descanso y una evasión. Qué dicen los estudios y qué no dicen.',
    category: 'Salud Mental',
    readTime: '11 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Se acaba el día, la casa está en silencio y tu cerebro decide que es el momento perfecto para repasar cada conversación incómoda de 2019. Los libros de autoayuda tienen propuestas: medita, escribe un diario, "acepta lo que sientes". Algunos consejos son buenos. Y hay quien prefiere abrir una cuadrícula de 4x4 letras.

Es fácil entender por qué. Las letras piden atención, el temporizador corre y estás demasiado ocupado averiguando si una palabra larga cabe en la esquina inferior izquierda como para preguntarte "¿qué quisieron decir con eso?".

Es cuestión de gustos y no demuestra nada. A mí me gustan los acertijos, así que un acertijo me atrapa. A otra persona le pasa lo mismo tejiendo, o lavando los platos muy despacio. Un juego de palabras es un juego. No trata la ansiedad, y esta página no es un consejo médico.

Pero la pregunta es buena: ¿alguien ha estudiado en serio los juegos y el estrés? ¿Y cuánto de eso vale para una cuadrícula de letras? Esto es lo que dicen los estudios, con sus límites incluidos.`,
      },
      {
        title: 'El estado de flujo: cuando tu cerebro por fin se calla',
        content: `Mihaly Csikszentmihalyi (un apellido que es mejor copiar y pegar) fue un psicólogo húngaro-estadounidense que pasó décadas estudiando lo que llamó "experiencia óptima". Su libro "Fluir", de 1990, describe lo que es estar tan absorto en una actividad que todo lo demás desaparece. Pierdes la noción del tiempo, dejas de mirarte desde fuera y lo que haces vale la pena por sí mismo.

Si alguna vez levantaste la vista de un juego de palabras y el café ya estaba frío, sabes de qué hablo.

¿Tiene que ver el flujo con la salud mental? [Un estudio de 2024 con 9.361 gemelos](https://doi.org/10.1038/s41398-024-02855-6) encontró que las personas que entran en flujo con más facilidad tenían menos riesgo de recibir un diagnóstico de depresión o de ansiedad, alrededor de un 16 % menos en cada caso. Cuando los investigadores tuvieron en cuenta el neuroticismo, es decir, la tendencia general a preocuparse y sentirse mal, la diferencia bajó a un 5 o 6 %.

Esa segunda cifra importa. Buena parte de la relación parece venir de la personalidad: quizá a quien se preocupa menos le resulta más fácil fluir. Además, el estudio preguntó por el flujo en la vida en general. A nadie le dieron un juego de palabras.

Aun así, es agradable tener cosas que te absorban. Los juegos de palabras tienen la ventaja de que es fácil empezar: no necesitas equipo ni pareja de juego, ni siquiera salir de la cama.`,
      },
      {
        title: 'Ansiedad y juegos de palabras: lo que dice la investigación',
        content: `Sobre juegos de palabras y ansiedad en concreto hay muy poca investigación. Casi todo trata de los videojuegos en general.

[Una revisión de 2021 con 28 estudios](https://doi.org/10.2196/28150), publicada en JMIR Mental Health, analizó juegos comerciales corrientes, de los que la gente juega por gusto, y concluyó que pueden ayudar a reducir el estrés. Había muchos géneros, así que el resultado no se puede atribuir a los juegos de palabras. Y habla de estrés, no de trastornos de ansiedad.

[Un estudio de 2021 del Oxford Internet Institute](https://doi.org/10.1098/rsos.202049) observó a personas que jugaban a Plants vs. Zombies y Animal Crossing, y encontró una relación positiva pequeña entre jugar y sentirse bien. Es una relación y nada más: tal vez el juego anima, o tal vez quien está de buen humor juega más.

¿Por qué puede resultar tranquila una cuadrícula de letras, entonces? Esta es mi explicación como jugador:

Ocupa la cabeza. Buscar palabras exige atención, y queda menos para la reunión de mañana.

Tiene finales pequeños. Cada palabra está terminada en cuanto la encuentras.

Es previsible. Las reglas no cambian, la cuadrícula tiene bordes y una mala ronda no cuesta nada.

Puede ser compañía. Una partida con un amigo siempre da tema de conversación.

Todo esto funciona solo si te gusta el juego. Si el reloj te pone los hombros a la altura de las orejas, una ronda cronometrada es mala idea para una noche difícil.`,
      },
      {
        title: 'La comparación con el mindfulness: parecido pero distinto',
        content: `A veces se dice que los juegos de puzles son una especie de meditación. Entiendo por qué, ya que los dos llevan la atención a una sola cosa. Pero la investigación no permite decir que sean lo mismo.

Lo que sí se ha medido es esto. Cuando la mente divaga, suele estar activo un grupo de zonas del cerebro llamado red neuronal por defecto. [Un estudio de neuroimagen de 2011](https://doi.org/10.1073/pnas.1112029108) encontró que las partes principales de esa red estaban menos activas en personas con mucha experiencia en meditación. Es un resultado sobre meditadores. De los juegos no dice nada.

Hay una comparación directa que me gusta, y trata de cómo nos recuperamos del trabajo. [En un experimento de 2019](https://doi.org/10.2196/12853), unas personas jugaron a un puzle de bloques y otras usaron una aplicación de mindfulness. En el laboratorio, con 45 participantes, no hubo diferencias. En una prueba pequeña en la vida diaria, con 20 personas, quienes jugaban dijeron recuperarse mejor con el paso de los días, y quienes usaban la aplicación, peor.

Antes de que alguien borre su aplicación de meditación: veinte personas son muy pocas, el juego consistía en encajar bloques y lo que se midió fue el descanso después de la jornada. La ansiedad no se estudió.

Si meditar te sienta bien, sigue. Si prefieres diez minutos de puzle después del trabajo, también es una forma razonable de desconectar.`,
      },
      {
        title: 'Cuando un juego no es la herramienta adecuada',
        content: `Un juego de palabras es un descanso, y un descanso tiene límites. Si la ansiedad te afecta al sueño, al trabajo o a tus relaciones, habla con tu médico o con un profesional de la salud mental. Hazlo también si simplemente dura desde hace mucho y ya te cansaste de ella. No hace falta esperar a que todo vaya fatal.

Si ya sigues un tratamiento, el juego no sustituye ninguna parte. No te saltes una cita ni cambies una medicación porque encontraste un pasatiempo agradable. Y si dudas de si jugar te ayuda o te estorba, es una buena pregunta para llevar a la consulta.

Para el estrés normal, el de un día largo o una cabeza ruidosa, hay maneras de que una ronda descanse de verdad:

Decide cuánto antes de empezar. Dos o tres rondas están bien. Una alarma en el teléfono ayuda.

Olvida la puntuación. Perseguir un récord es divertido, pero no es descansar.

Evita las partidas clasificatorias si ya vienes con tensión. Nadie se ha relajado perdiendo contra un desconocido.

Termina después de una buena palabra. Es un final más agradable y cuesta menos soltar el teléfono.`,
      },
      {
        title: 'El ritual diario',
        content: `Una ronda del desafío diario, antes del correo y de las noticias, puede ser una buena manera de empezar la mañana. Son unos minutos y es una forma suave de despertar: letras, patrones y una palabra que se escondía en una esquina.

¿Qué se sabe de los rituales y la ansiedad? [En un estudio de 2020 en Mauricio](https://doi.org/10.1098/rstb.2019.0431) participaron 75 personas. Quienes hicieron su ritual religioso habitual en el templo dijeron sentir menos ansiedad que el grupo de comparación. Es un resultado bonito, pero habla de un ritual religioso, con una comunidad y un sentido detrás. Una ronda con el café es una costumbre agradable, y no prometería más que eso.

Si quieres una costumbre así, átala a algo que ya ocurre: el café, el tren, el momento de cerrar el portátil. De paso tendrá un final natural, porque el café se acaba y el tren llega.

¿Y lo de "una ronda más"? Cada ronda es una historia pequeña con principio, medio y fin, así que es fácil empezar otra. Si tienes tiempo, no pasa nada. Si no lo tienes, el desafío diario ayuda porque solo hay uno al día.`,
      },
      {
        title: 'Descanso o evasión',
        content: `Los mismos diez minutos de juego pueden ser dos cosas distintas, según por qué lo abriste.

A veces es un descanso. Tuviste una llamada tensa, juegas un rato y vuelves a lo tuyo con la cabeza más despejada.

A veces es una evasión. Hay una conversación que no quieres tener o una factura que no quieres abrir, así que juegas. Y luego un poco más. La factura sigue ahí, y encima se hizo tarde.

Por fuera parecen iguales, así que ayuda hacerse unas preguntas con honestidad:

¿Voy hacia algo (concentración, diversión, un poco de calma) o me alejo de algo (una conversación, un sentimiento, una tarea)?

¿Cuánto tiempo llevo jugando? ¿Era lo que pensaba jugar?

Cuando pare, ¿me sentiré renovado o culpable?

¿Hay algo pequeño que estoy aplazando y que podría hacer antes?

La última es mi favorita. Manda ese correo de dos líneas y luego juega. Se disfruta más cuando no hay nada esperando.

Una noche con demasiadas rondas no es una catástrofe. Pero si casi todos los días desaparecen horas, o notas que juegas sobre todo para no sentir algo, tómalo en serio. Cuéntaselo a alguien de confianza y busca ayuda profesional si se repite.`,
      },
      {
        content: `Fuentes:
- [Translational Psychiatry: propensión al flujo y diagnósticos de salud mental en 9.361 gemelos (2024)](https://doi.org/10.1038/s41398-024-02855-6)
- [JMIR Mental Health: revisión de 28 estudios sobre videojuegos comerciales y estrés (2021)](https://doi.org/10.2196/28150)
- [Royal Society Open Science: tiempo de juego y bienestar, Oxford Internet Institute (2021)](https://doi.org/10.1098/rsos.202049)
- [JMIR Mental Health: un puzle de bloques y una aplicación de mindfulness después del trabajo (2019)](https://doi.org/10.2196/12853)
- [PNAS: la red neuronal por defecto en meditadores con experiencia (2011)](https://doi.org/10.1073/pnas.1112029108)
- [Philosophical Transactions of the Royal Society B: ritual religioso y ansiedad en Mauricio (2020)](https://doi.org/10.1098/rstb.2019.0431)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    tryDaily: 'Desafío Diario',
    practice: 'Practicar',
  },
  ru: {
    title: 'Как словесные игры спасают меня от тревоги (и что об этом думают психологи)',
    heading: 'Может ли игра в слова помочь отдохнуть? Что говорят исследования',
    subtitle: 'Поток, мысли по кругу и тонкая грань между передышкой и бегством. Что говорят исследования и чего они не говорят.',
    category: 'Психическое здоровье',
    readTime: '11 мин чтения',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `День закончился, дома тихо, и тут мозг решает, что пора вспомнить все неловкие разговоры с 2019 года. У книг по саморазвитию есть советы: медитируй, веди дневник, «побудь с этим чувством». Часть из них хорошая. А кому-то проще открыть сетку 4x4 с буквами.

Понять это легко. Буквам нужно внимание, идёт таймер, и ты слишком занят вопросом, влезет ли длинное слово в левый нижний угол, чтобы думать «а что он имел в виду?».

Это дело вкуса, и это ничего не доказывает. Я люблю головоломки, поэтому головоломка меня увлекает. Кому-то то же самое даёт вязание или очень медленное мытьё посуды. Игра со словами остаётся игрой. Тревогу она не лечит, и эта страница не заменяет совета врача.

Но вопрос хороший. Изучал ли кто-нибудь связь игр и стресса всерьёз? Что из этого относится к сетке с буквами? Кое-что в исследованиях обнадёживает, а большая часть скромнее и осторожнее, чем обещают заголовки. Расскажу вместе с оговорками.`,
      },
      {
        title: 'Состояние потока: когда мозг наконец замолкает',
        content: `Михай Чиксентмихайи (эту фамилию лучше копировать, чем писать по памяти) был венгерско-американским психологом и десятилетиями изучал то, что называл «оптимальным опытом». Его книга «Поток» 1990 года описывает состояние, когда ты настолько поглощён делом, что всё остальное отпадает. Теряется счёт времени, перестаёшь смотреть на себя со стороны, а само занятие кажется стоящим просто так.

Если ты когда-нибудь поднимал глаза от игры со словами и обнаруживал, что чай остыл, ты примерно понимаешь, о чём речь.

Связан ли поток с психическим здоровьем? [Исследование 2024 года с участием 9361 близнеца](https://doi.org/10.1038/s41398-024-02855-6) показало, что у людей, которые легче входят в поток, риск получить диагноз депрессии или тревожного расстройства был примерно на 16% ниже. Затем учёные учли нейротизм, то есть общую склонность беспокоиться и расстраиваться, и разница сократилась до 5–6%.

Вторая цифра важна. Похоже, связь во многом объясняется характером: тому, кто меньше тревожится, может быть просто легче войти в поток. К тому же людей спрашивали о потоке в жизни вообще. Игру со словами никому не давали.

И всё же хорошо, когда в жизни есть дела, которые увлекают с головой. У словесных игр есть приятное свойство: их легко начать. Не нужны ни снаряжение, ни партнёр, и даже с кровати вставать не обязательно.`,
      },
      {
        title: 'Что на самом деле показывают исследования',
        content: `Исследований именно о словесных играх и тревоге очень мало. Чаще изучают видеоигры в целом.

[Обзор 28 исследований 2021 года](https://doi.org/10.2196/28150) в журнале JMIR Mental Health рассматривал обычные коммерческие игры, в которые люди играют для удовольствия, и нашёл, что они могут помогать снижать стресс. Жанры там самые разные, поэтому приписать результат головоломкам со словами нельзя. И речь идёт о стрессе, а не о тревожных расстройствах.

Почему же сетка с буквами может успокаивать, если она тебе нравится? Вот моё объяснение как игрока:

Она занимает. Поиск слов требует внимания, и на завтрашнее совещание его остаётся меньше.

В ней много маленьких завершений. Слово закончено в ту секунду, когда ты его нашёл. В день, полный недоделанных дел, это приятно.

Она предсказуема. Правила не меняются, у сетки есть края, а неудачный раунд ничего не стоит. Просто начинается следующий.

Она может быть компанией. Партия с другом даёт тему для разговора, кроме «как дела».

Это не медицинские механизмы. Это причины, по которым игра может стать хорошей передышкой, и работают они только тогда, когда игра тебе нравится. Если от тикающих часов плечи поднимаются к ушам, раунд на время плохо подходит для тяжёлого вечера. Возьми что-нибудь помедленнее, например бумажный кроссворд.`,
      },
      {
        title: 'Осознанность и словесные игры',
        content: `Головоломки иногда называют разновидностью медитации. Понимаю почему: и там и там внимание сужается до чего-то одного. Но исследования не дают оснований считать, что это одно и то же.

Вот что действительно измеряли. Когда мысли блуждают, в мозге обычно активна группа областей, которую называют сетью пассивного режима. [Исследование с томографией 2011 года](https://doi.org/10.1073/pnas.1112029108) показало, что у опытных медитирующих главные части этой сети были менее активны. Это вывод о людях с большой практикой медитации. Про игры он ничего не говорит.

Есть одно прямое сравнение, которое мне нравится, и оно про отдых после работы. [В эксперименте 2019 года](https://doi.org/10.2196/12853) одни участники играли в головоломку с блоками, а другие пользовались приложением для осознанности. В лаборатории, где было 45 человек, разницы между группами не нашли. В небольшом продолжении в обычной жизни, с 20 участниками, игравшие с каждым днём восстанавливались лучше, а у пользователей приложения было наоборот.

Прежде чем кто-нибудь удалит приложение для медитации: двадцать человек — это крошечная группа, игра была про блоки, а измеряли, насколько люди отдохнули после рабочего дня. Тревогу там не проверяли.

Мой вывод простой. Медитация тебе подходит? Продолжай. Больше нравится посидеть десять минут с головоломкой? Тоже разумный способ переключиться. Можно и то и другое.`,
      },
      {
        title: 'Когда игра не тот инструмент',
        content: `Игра со словами — это передышка, а у передышки есть пределы. Если тревога мешает спать, работать или общаться с близкими, обратись к врачу или к специалисту по психическому здоровью. То же самое, если она просто тянется уже давно и ты от неё устал. Не нужно ждать, пока станет совсем плохо.

Если ты уже проходишь лечение, игра не заменяет никакую его часть. Не пропускай приём и не меняй лекарства из-за того, что нашлось приятное хобби. А если непонятно, помогает тебе игра или мешает, это хороший вопрос для ближайшего приёма. Там тебя знают, а статья в интернете нет.

Для обычного стресса, когда позади длинный день или в голове шумно, есть несколько способов превратить раунд в отдых:

Заранее реши, сколько играть. Два или три раунда в самый раз. Можно поставить будильник на телефоне: он избавит от торга с самим собой.

Забудь про счёт. Гнаться за рекордом весело, но это не отдых. Уставшим вечером ищи слова, которые тебе нравятся.

Не заходи в рейтинговые матчи, если уже на взводе. Ещё никто не расслабился, проиграв незнакомцу.

Выключи звук и уведомления. Смысл передышки в том, что тебя никто не дёргает.

Заканчивай после хорошего слова. Это приятнее, чем уходить после провального раунда, и телефон отложить легче.`,
      },
      {
        title: 'Передышка или бегство',
        content: `Одни и те же десять минут игры могут быть совсем разными вещами. Всё зависит от того, зачем ты её открыл.

Иногда это передышка. Был напряжённый звонок, ты немного поиграл и вернулся к делам чуть свежее.

Иногда это бегство. Есть разговор, который не хочется начинать, или счёт, который не хочется открывать, и ты играешь. Потом ещё немного. Раунд закончился, счёт на месте, а на часах уже ночь.

Снаружи это выглядит одинаково, поэтому полезно честно спросить себя:

Я двигаюсь к чему-то (фокусу, удовольствию, тишине) или от чего-то (разговора, чувства, задачи)?

Сколько я уже играю и столько ли собирался?

Когда остановлюсь, почувствую себя отдохнувшим или виноватым?

Есть ли мелкое дело, которое я откладываю и могу сделать сначала?

Последний вопрос мой любимый. Отправь письмо в две строчки, а потом играй. Играть веселее, когда за спиной ничего не ждёт.

Один вечер, в котором раундов оказалось слишком много, — не катастрофа. У большинства такое бывало с сериалом или хорошей книгой. Но если часы пропадают почти каждый день или ты замечаешь, что играешь в основном чтобы чего-то не чувствовать, отнесись к этому серьёзно. Расскажи тому, кому доверяешь, и обратись к специалисту, если это повторяется. Со стороны иногда видно то, чего не видно изнутри.`,
      },
      {
        title: 'Как бы я играл',
        content: `Если хочешь попробовать игру со словами как маленькую ежедневную паузу, вот что я бы посоветовал.

Найди ей постоянное место: с первым кофе, в электричке или сразу после того, как закрыт ноутбук. Тогда у игры появится и естественный конец, потому что кофе заканчивается, а электричка приезжает.

Начни с одной головоломки, у которой есть понятный финиш. «Слово дня» подходит хорошо: решил, и на сегодня всё.

Если последний раунд перед сном то и дело превращается ещё в три, пусть телефон ночует в другой комнате. Говорю с любовью.

Обращай внимание, как ты себя чувствуешь после игры, и верь этому. Стало спокойнее? Хорошо. Завёлся ещё сильнее? Поменяй игру, время или число раундов. Ничего не помогает? Бросай и займись другим. За упорство в хобби призов не дают.

И оправдывать хобби исследованиями не нужно. Судя по ним, игры могут немного снимать стресс, а люди, которым легко даётся поток, в среднем чувствуют себя чуть лучше. Играть они никого не обязывают. Достаточно того, что тебе нравится.

Сетка не волшебная. Это просто буквы. Но маленькую радость от слова, которого я не ждал, я очень люблю, и для обычного вечера этого вполне хватает.`,
      },
      {
        content: `Источники:
- [Translational Psychiatry: склонность к потоку и психиатрические диагнозы у 9361 близнеца (2024)](https://doi.org/10.1038/s41398-024-02855-6)
- [JMIR Mental Health: обзор 28 исследований о коммерческих видеоиграх и стрессе (2021)](https://doi.org/10.2196/28150)
- [JMIR Mental Health: головоломка с блоками и приложение для осознанности после работы (2019)](https://doi.org/10.2196/12853)
- [PNAS: сеть пассивного режима у опытных медитирующих (2011)](https://doi.org/10.1073/pnas.1112029108)`,
      },
    ],
    backToBlog: 'Вернуться в Блог',
    tryDaily: 'Слово дня',
    practice: 'Практика',
  },
};
