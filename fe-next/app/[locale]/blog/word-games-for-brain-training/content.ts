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
    title: "My Dad's Neurologist Told Him to Play Word Games. So I Did the Research.",
    heading: 'Are Word Games Good Brain Training? What the Studies Found',
    subtitle: 'What the big studies on brain training and word puzzles found, and where they stop. Spoiler: it\'s more nuanced than the clickbait claims.',
    category: 'Brain Health',
    readTime: '8 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `"Do a crossword, it's good for your brain." Most of us have heard some version of that from a relative, a magazine or a waiting-room poster. It sounds right, it's pleasant advice, and it almost never comes with a source.

I love word games, so I'd be happy for it to be true. That's exactly why I don't trust myself on the subject. I wanted to see what the peer-reviewed research says, without the marketing copy and the breathless headlines.

The short version: some kinds of mental training do have lasting effects, those effects are narrow, and nobody has shown that a word game protects you from dementia. The long version is more interesting, and it's below. One thing first, though. If you or someone in your family is worried about memory, go to a doctor. An article can't examine anybody.`,
      },
      {
        title: 'What the research actually shows',
        content: `The study that gets quoted most is ACTIVE, short for Advanced Cognitive Training for Independent and Vital Elderly. It was [a randomized trial with 2,832 volunteers](https://doi.org/10.1111/jgs.12607), about 74 years old on average when it began, and its ten-year results appeared in the Journal of the American Geriatrics Society.

People were given ten training sessions in one of three things: memory, reasoning, or speed of processing. Ten years later, the reasoning and speed groups were still better at the skill they had trained. The memory group was not. People in the trained groups also reported less decline in handling everyday tasks.

Two details tend to disappear when this gets retold. First, the gains were specific. Practicing reasoning helped with reasoning. Second, there were no word games in the trial at all. The participants did structured training designed by researchers, so ACTIVE can't be used as proof that Boggle or Scrabble does anything.

It still tells us something worth knowing: older adults can learn a mental skill and keep it for a long time.`,
      },
      {
        title: 'Cognitive reserve: why your brain wants a challenge',
        content: `Why do puzzles keep coming up whenever people talk about aging well? Usually because of an idea called cognitive reserve.

Yaakov Stern of Columbia University is one of the researchers most associated with it. Two people can have similar changes in the brain, and one of them copes much better in daily life. In [a 2012 review](https://doi.org/10.1016/S1474-4422%2812%2970191-6), Stern describes population studies suggesting that education, work, and leisure activities in later life can add to this reserve.

There are numbers too. [An analysis of 22 studies with more than 29,000 people](https://doi.org/10.1017/S0033291705006264), published in 2006, found that people with higher reserve had 46% lower odds of developing dementia. That's a big difference, so look at what went into it: education, occupation, IQ and mental activities, all together. It's also an association. People with long educations and interesting jobs differ from others in many ways, and puzzles are a very small part of the picture.

So a word game can reasonably count as one mentally active hobby among many. How much it adds by itself, nobody knows.`,
      },
      {
        title: 'What you practice when you play',
        content: `"Brain training" is a vague term, so here's what a round of Boggle or Scrabble asks of you, described from the player's chair:

Pulling up words quickly. You know thousands of words, and the game is about getting to them before the timer does.

Keeping several options in mind. You hold on to one possible word while you check whether the next letter gives you a longer one.

Choosing where to look. You decide when a corner is empty and it's time to move on.

Spotting patterns. TH, ING and TION start to stand out, and they point you toward longer words.

With practice you get better at these things inside the game. Do they carry over to the rest of life? The best hint comes from experts. [A study of competitive Scrabble players](https://doi.org/10.3758/s13421-011-0137-5) found that they differed from other people in Scrabble-specific skills, such as solving anagrams. [A later study](https://doi.org/10.3389/fnhum.2016.00564) gave experts a task with symbols in place of words, and they were no faster and no more accurate than anyone else, despite years of practice.

That's how practice usually looks. You get good at what you do.`,
      },
      {
        title: 'The Lumosity settlement: the FTC warning',
        content: `I have to mention Lumosity, because it's the reason so many people roll their eyes at brain training.

In January 2016, its maker Lumos Labs agreed to pay $2 million to settle [charges from the US Federal Trade Commission](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program). The ads had suggested that the games could help people do better at work and school and hold off memory loss and dementia. According to the FTC, the company "preyed on consumers' fears about age-related cognitive decline" and didn't have the science to back up its ads.

The lesson is useful for every game with a brain on its icon. When someone promises that an app will protect your memory, ask which study tested that app, who took part, and what was measured. If the answer is a stock photo of a glowing head, close the tab.

That applies to word game sites too. LexiClash is a game. We don't claim it does anything for your health.`,
      },
      {
        title: 'What the reviews conclude',
        content: `Single studies can mislead, so reviewers gather many of them and look at the whole pile.

[A 2014 review of 52 trials](https://doi.org/10.1371/journal.pmed.1001756) in PLoS Medicine looked at computerized training in healthy older adults, 4,885 people in total. The overall benefit was real but small. There was no significant effect on attention or executive functions, which cover planning and self-control. Two findings are awkward for app makers: training alone at home didn't work, and neither did training more than three times a week.

[A 2020 Cochrane review](https://doi.org/10.1002/14651858.CD012277.pub3) was more cautious still. It found low-quality evidence for small benefits right after the training, said it was uncertain whether they matter in practice, and found no evidence that they were still there a year later.

Both reviews are about computer training programs. Word games weren't the subject, so they neither prove nor rule out anything about your crossword. But they're a good reason to keep expectations low.`,
      },
      {
        title: 'What I\'d do with all this',
        content: `Play because you like it. With evidence this modest, enjoyment is the part you can count on.

Keep it a bit difficult. Not for your neurons, just because easy rounds get dull. Try a shorter timer, a minimum word length of five letters, or an opponent who usually beats you.

Play with people when you can. A weekly game with a friend or a parent is a good excuse to talk, and it's more fun than a solo streak.

Mix your hobbies. If you only do word puzzles, you get better at word puzzles. Learn some chords, try a language, pick up a strategy game.

Don't let it crowd out the basics. Sleep, movement and seeing people matter to how you feel every day, and no puzzle replaces them.

Don't worry about a minimum dose. I found no study that gives a number of minutes for word games, so ten today and none tomorrow is fine.`,
      },
      {
        title: 'The honest conclusion',
        content: `So is "do a crossword, it's good for your brain" good advice?

As friendly advice, sure. It's cheap, it's pleasant and it has no side effects beyond arguing about whether QAT is a real word. (It is.) As a medical claim, it goes further than the evidence. Training a specific skill can last for years, as ACTIVE showed. People with mentally active lives tend to do better on average, for many possible reasons. And no study I know of shows that playing word games prevents Alzheimer's or any other dementia.

Play your word games. Challenge yourself. Just don't believe anyone who sells them as a treatment. The science is more modest than the hype, and I trust it more because of that.`,
      },
      {
        content: `Sources:
- [ACTIVE trial: ten-year results, Journal of the American Geriatrics Society (2014)](https://doi.org/10.1111/jgs.12607)
- [Stern: cognitive reserve, Lancet Neurology (2012)](https://doi.org/10.1016/S1474-4422%2812%2970191-6)
- [Brain reserve and dementia: analysis of 22 studies, Psychological Medicine (2006)](https://doi.org/10.1017/S0033291705006264)
- [Word recognition in competitive Scrabble players, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Scrabble experts and a symbol task, Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Computerized training in healthy older adults: review of 52 trials, PLoS Medicine (2014)](https://doi.org/10.1371/journal.pmed.1001756)
- [Cochrane review of computerized cognitive training (2020)](https://doi.org/10.1002/14651858.CD012277.pub3)
- [US Federal Trade Commission: the Lumosity settlement (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Try the Daily Challenge',
    practice: 'Practice Mode',
  },
  he: {
    title: 'הנוירולוג של אבא שלי אמר לו לשחק משחקי מילים. אז עשיתי מחקר.',
    heading: 'האם משחקי מילים הם אימון טוב למוח? מה המחקרים מצאו',
    subtitle: 'מה המחקרים הגדולים על אימון מוחי וחידות מילים מצאו, ואיפה הם נעצרים. ספוילר: זה יותר מורכב ממה שהכותרות מבטיחות.',
    category: 'בריאות המוח',
    readTime: '12 דק׳ קריאה',
    authorName: 'חנון המילים',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `"תפתור תשבץ, זה טוב למוח." את המשפט הזה כמעט כולנו שמענו מקרוב משפחה, ממגזין או מפוסטר בחדר המתנה. הוא נשמע הגיוני, העצה נעימה, וכמעט אף פעם לא מצורף אליו מקור.

אני אוהב משחקי מילים, אז הייתי שמח שזה יהיה נכון. וזו בדיוק הסיבה שאני לא סומך על עצמי בנושא הזה. רציתי לדעת מה אומרים המחקרים שעברו ביקורת עמיתים, בלי הטקסט השיווקי של אפליקציות אימון המוח ובלי הכותרות הנלהבות.

הגרסה הקצרה: יש סוגים של אימון מנטלי שההשפעה שלהם נשמרת לאורך זמן, ההשפעה הזאת צרה, ואף אחד לא הראה שמשחק מילים מגן מפני דמנציה. הגרסה הארוכה מעניינת יותר, והיא בהמשך.

ועוד דבר לפני שמתחילים: אם הזיכרון שלכם או של מישהו במשפחה מדאיג אתכם, לכו לרופא. כתבה לא יכולה לבדוק אף אחד.`,
      },
      {
        title: 'מחקר ACTIVE: 2,832 משתתפים, מעקב של 10 שנים',
        content: `נתחיל עם המחקר שמצוטט הכי הרבה, וגם מסולף הכי הרבה.

ACTIVE הוא [ניסוי אקראי עם 2,832 מתנדבים](https://doi.org/10.1111/jgs.12607), שהיו בני 74 בערך בממוצע כשהתחיל. התוצאות אחרי עשר שנים התפרסמו ב-Journal of the American Geriatrics Society.

המשתתפים קיבלו עשרה מפגשי אימון באחד משלושה תחומים: זיכרון, חשיבה לוגית או מהירות עיבוד.

מה מצאו אחרי עשר שנים?

קבוצת החשיבה הלוגית וקבוצת המהירות עדיין היו טובות יותר ביכולת שהתאמנו עליה. בקבוצת הזיכרון היתרון לא נשמר. המשתתפים שהתאמנו גם דיווחו על ירידה קטנה יותר ביכולת להסתדר עם מטלות היומיום.

שני פרטים נעלמים בדרך כלל כשמספרים על המחקר הזה. הראשון: השיפור היה ספציפי. מי שהתאמן על חשיבה לוגית השתפר בחשיבה לוגית. השני: לא היו בניסוי משחקי מילים בכלל. המשתתפים עשו אימון מובנה שחוקרים תכננו, ולכן אי אפשר להביא את ACTIVE כהוכחה שבוגל או סקרבל עושים משהו.

ובכל זאת אפשר ללמוד ממנו דבר יפה: אנשים מבוגרים יכולים לרכוש מיומנות מחשבתית ולשמור עליה הרבה זמן.`,
      },
      {
        title: 'רזרבה קוגניטיבית: למה חידות תמיד עולות בשיחה הזאת',
        content: `למה חידות צצות בכל פעם שמדברים על הזדקנות טובה? בדרך כלל בגלל מושג שנקרא רזרבה קוגניטיבית.

יעקב שטרן מאוניברסיטת קולומביה הוא אחד החוקרים המזוהים ביותר עם הרעיון. אצל שני אנשים יכולים להיות שינויים דומים במוח, ובכל זאת אחד מהם מסתדר הרבה יותר טוב ביומיום. [בסקירה מ-2012](https://doi.org/10.1016/S1474-4422%2812%2970191-6) שטרן מתאר מחקרי אוכלוסייה שלפיהם השכלה, עבודה ופעילויות פנאי בגיל מבוגר יכולות להוסיף לרזרבה הזאת.

יש גם מספרים. [ניתוח של 22 מחקרים עם יותר מ-29,000 אנשים](https://doi.org/10.1017/S0033291705006264), שהתפרסם ב-2006, מצא שלאנשים עם רזרבה גבוהה היו סיכויים נמוכים ב-46% לפתח דמנציה.

זה הבדל גדול, אז כדאי לבדוק מה נכנס אליו: השכלה, עיסוק, IQ ופעילות מנטלית, הכול ביחד. וגם כאן מדובר בקשר בלבד. אנשים עם הרבה שנות לימוד ועבודה מעניינת שונים מאחרים בהמון דברים, וחידות הן חלק קטן מאוד מהתמונה.

אז סביר לראות במשחק מילים תחביב אחד מתוך הרבה תחביבים שמעסיקים את הראש. כמה הוא תורם לבדו? את זה אף אחד לא יודע.`,
      },
      {
        title: 'מה מתרגלים כשמשחקים (ומה לא)',
        content: `"אימון מוחי" זה מונח מעורפל, אז הנה מה שסיבוב של בוגל או סקרבל דורש מכם, מנקודת המבט של השחקן:

לשלוף מילים מהר. אתם מכירים אלפי מילים, והמשחק הוא להגיע אליהן לפני שהטיימר נגמר.

להחזיק כמה אפשרויות בראש. אתם זוכרים מילה אחת אפשרית ובינתיים בודקים אם האות הבאה נותנת מילה ארוכה יותר.

לבחור איפה לחפש. מתי הפינה הזאת ריקה והגיע הזמן לעבור הלאה.

לזהות דפוסים. סיומות כמו "ים" ו"ות" מתחילות לבלוט, והן מובילות למילים ארוכות יותר.

עם תרגול משתפרים בכל אלה בתוך המשחק. והאם זה עובר לשאר החיים? הרמז הטוב ביותר מגיע ממומחים. [מחקר על שחקני סקרבל תחרותיים](https://doi.org/10.3758/s13421-011-0137-5) מצא שהם נבדלו מאנשים אחרים במיומנויות של המשחק עצמו, למשל בפתרון אנגרמות. [במחקר מאוחר יותר](https://doi.org/10.3389/fnhum.2016.00564) נתנו למומחים מטלה עם סמלים במקום מילים. למרות שנים של אימון, הם לא היו מהירים יותר או מדויקים יותר מכל השאר.

ככה נראה תרגול בדרך כלל. משתפרים במה שעושים. כפיפות מרפקים לא ישפרו לכם את הריצה, ומשחק מילים כנראה לא יזכיר לכם איפה המפתחות.`,
      },
      {
        title: 'פרשת Lumosity: כשה"אימון המוחי" הפריז',
        content: `אני חייב לדבר על Lumosity, כי זו הסיבה שהרבה אנשים מגלגלים עיניים כשהם שומעים "אימון מוחי".

בינואר 2016 החברה שמאחוריה, Lumos Labs, הסכימה לשלם 2 מיליון דולר כדי ליישב [תביעה של ה-FTC, ועדת הסחר הפדרלית בארה"ב](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program). הפרסומות רמזו שהמשחקים יעזרו לאנשים להצליח יותר בעבודה ובלימודים וידחו אובדן זיכרון ודמנציה. לפי ה-FTC, החברה ניצלה את הפחד של צרכנים מירידה קוגניטיבית בגיל מבוגר, ולא היה לה מדע שיתמוך בפרסומות.

הלקח טוב לכל משחק שיש לו ציור של מוח באייקון. מישהו מבטיח שאפליקציה תשמור לכם על הזיכרון? תשאלו איזה מחקר בדק את האפליקציה הזאת, מי השתתף בו ומה נמדד. אם התשובה היא תמונה של ראש זוהר, סגרו את הלשונית.

זה נכון גם לאתרים של משחקי מילים. LexiClash הוא משחק. אנחנו לא טוענים שהוא עושה משהו לבריאות שלכם.`,
      },
      {
        title: 'מה הסקירות הגדולות מסכמות',
        content: `מחקר בודד יכול להטעות, ולכן יש חוקרים שאוספים הרבה מחקרים ובוחנים את כולם יחד.

[סקירה מ-2014 של 52 ניסויים](https://doi.org/10.1371/journal.pmed.1001756) בכתב העת PLoS Medicine בדקה אימון ממוחשב אצל מבוגרים בריאים, 4,885 איש בסך הכול. התועלת הכללית הייתה אמיתית אבל קטנה. לא נמצאה השפעה מובהקת על קשב ועל תפקודים ניהוליים, כמו תכנון ושליטה עצמית. ושני ממצאים לא נוחים במיוחד ליצרני האפליקציות: אימון לבד בבית לא עבד, וגם אימון יותר משלוש פעמים בשבוע לא.

[סקירת Cochrane מ-2020](https://doi.org/10.1002/14651858.CD012277.pub3) הייתה זהירה עוד יותר. היא מצאה ראיות באיכות נמוכה לתועלת קטנה מיד אחרי האימון, כתבה שלא ברור אם יש לה משמעות בחיים עצמם, ולא מצאה ראיות לכך שהיא נשמרת כעבור שנה.

שתי הסקירות עוסקות בתוכנות אימון במחשב. משחקי מילים לא היו הנושא, אז הן לא מוכיחות ולא שוללות שום דבר לגבי התשבץ שלכם. אבל הן סיבה טובה לשמור על ציפיות צנועות.`,
      },
      {
        title: 'המלצות מעשיות: מה הייתי עושה עם כל זה?',
        content: `שחקו כי אתם נהנים. כשהראיות צנועות כל כך, ההנאה היא החלק שאפשר לסמוך עליו.

שמרו על קצת קושי. סיבובים קלים פשוט נמאסים. נסו טיימר קצר יותר, רק מילים של חמש אותיות ומעלה, או יריב שבדרך כלל מנצח אתכם.

שחקו עם אנשים כשאפשר. משחק קבוע פעם בשבוע עם חבר או עם הורה הוא תירוץ טוב לדבר, והוא כיפי יותר מרצף ימים לבד.

גוונו בתחביבים. מי שפותר רק חידות מילים משתפר בחידות מילים. אפשר ללמוד כמה אקורדים, לנסות שפה חדשה או להתחיל משחק אסטרטגיה.

אל תוותרו על הבסיס. שינה, תנועה ומפגש עם אנשים משפיעים על ההרגשה שלכם כל יום, ושום חידה לא מחליפה אותם.

ואל תחפשו מינון. לא מצאתי אף מחקר שקובע כמה דקות של משחקי מילים צריך ביום, אז עשר דקות היום וכלום מחר זה בסדר גמור.`,
      },
      {
        title: 'המסקנה הכנה',
        content: `אז "תפתור תשבץ, זה טוב למוח" היא עצה טובה?

כעצה של חבר, בטח. זה זול, זה נעים, ותופעת הלוואי היחידה היא ויכוחים על השאלה אם "קט" זו מילה. (כן, כמו ב"ילד קט".)

כטענה רפואית, היא הולכת רחוק יותר מהראיות. אימון של מיומנות מסוימת יכול להחזיק שנים, כמו שהראה ACTIVE. אנשים שחיים חיים פעילים מבחינה מחשבתית נמצאים בממוצע במצב טוב יותר, ויכולות להיות לכך הרבה סיבות. ואני לא מכיר מחקר שמראה שמשחקי מילים מונעים אלצהיימר או סוג אחר של דמנציה.

שחקו את משחקי המילים שלכם. אתגרו את עצמכם. רק אל תאמינו למי שמוכר אותם בתור טיפול. המדע צנוע יותר מההייפ, ובגלל זה אני סומך עליו יותר.`,
      },
      {
        content: `מקורות:
- [תוצאות ניסוי ACTIVE אחרי עשר שנים, Journal of the American Geriatrics Society (2014)](https://doi.org/10.1111/jgs.12607)
- [Stern: רזרבה קוגניטיבית, Lancet Neurology (2012)](https://doi.org/10.1016/S1474-4422%2812%2970191-6)
- [רזרבה ודמנציה: ניתוח של 22 מחקרים, Psychological Medicine (2006)](https://doi.org/10.1017/S0033291705006264)
- [זיהוי מילים אצל שחקני סקרבל תחרותיים, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [מומחי סקרבל ומטלת סמלים, Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [אימון ממוחשב אצל מבוגרים בריאים: סקירה של 52 ניסויים, PLoS Medicine (2014)](https://doi.org/10.1371/journal.pmed.1001756)
- [סקירת Cochrane על אימון קוגניטיבי ממוחשב (2020)](https://doi.org/10.1002/14651858.CD012277.pub3)
- [ועדת הסחר הפדרלית בארה"ב: הסדר Lumosity (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'נסו את האתגר היומי',
    practice: 'מצב תרגול',
  },

  sv: {
    title: 'Min pappas neurolog sa åt honom att spela ordspel. Så jag grävde i forskningen.',
    heading: 'Är ordspel bra hjärnträning? Det här fann studierna',
    subtitle: 'Vad de stora studierna om hjärnträning och ordpussel fann, och var de tar slut. Spoiler: det är mer nyanserat än klickbetesrubrikerna.',
    category: 'Hjärnhälsa',
    readTime: '12 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `"Lös ett korsord, det är bra för hjärnan." De flesta av oss har hört någon variant av det från en släkting, en tidning eller en affisch i ett väntrum. Det låter rimligt, det är ett trevligt råd, och det kommer nästan aldrig med en källa.

Jag älskar ordspel, så jag skulle gärna vilja att det var sant. Just därför litar jag inte riktigt på mig själv i frågan. Jag ville se vad den granskade forskningen säger, utan hjärnträningsapparnas reklamtext och utan andlösa rubriker.

Den korta versionen: vissa typer av mental träning har effekter som håller i sig, effekterna är smala, och ingen har visat att ett ordspel skyddar mot demens. Den långa versionen är intressantare och kommer här nedanför.

En sak först. Om du är orolig för ditt eget minne eller för någon i familjen, gå till en läkare. En artikel kan inte undersöka någon.`,
      },
      {
        title: 'ACTIVE-studien: 2 832 personer, 10 års uppföljning',
        content: `Vi börjar med studien som citeras oftast, och som också förvrängs oftast.

ACTIVE (Advanced Cognitive Training for Independent and Vital Elderly) var [ett randomiserat försök med 2 832 frivilliga](https://doi.org/10.1111/jgs.12607), i snitt ungefär 74 år gamla när det började. Resultaten efter tio år publicerades i Journal of the American Geriatrics Society.

Deltagarna fick tio träningspass i en av tre saker: minne, logiskt tänkande eller bearbetningshastighet.

Vad såg man efter tio år?

Grupperna som hade tränat logik och hastighet var fortfarande bättre på just det de hade övat. I minnesgruppen höll förbättringen inte i sig. De som hade tränat uppgav också att de klarade vardagens sysslor med mindre försämring än de andra.

Två detaljer brukar försvinna när studien återberättas. Den första är att förbättringen var specifik. Den som övade logik blev bättre på logik. Den andra är att det inte fanns några ordspel i försöket. Deltagarna gjorde strukturerad träning som forskare hade tagit fram, så ACTIVE kan inte användas som bevis för att Boggle eller Scrabble gör någon nytta.

Studien säger ändå något fint: äldre personer kan lära sig en mental färdighet och behålla den länge.`,
      },
      {
        title: 'Kognitiv reserv: därför dyker pussel alltid upp i samtalet',
        content: `Varför kommer pussel på tal varje gång någon pratar om att åldras väl? Oftast på grund av en idé som kallas kognitiv reserv.

Yaakov Stern vid Columbia University är en av de forskare som förknippas mest med den. Två personer kan ha liknande förändringar i hjärnan, och ändå klarar den ena vardagen mycket bättre. I [en översikt från 2012](https://doi.org/10.1016/S1474-4422%2812%2970191-6) beskriver Stern befolkningsstudier som tyder på att utbildning, arbete och fritidsaktiviteter senare i livet kan bygga på den reserven.

Det finns siffror också. [En analys av 22 studier med fler än 29 000 personer](https://doi.org/10.1017/S0033291705006264), publicerad 2006, fann att personer med högre reserv hade 46 procent lägre odds att utveckla demens.

Det är en stor skillnad, så det är värt att titta på vad som ingår: utbildning, yrke, IQ och mentala aktiviteter, allt tillsammans. Det är dessutom ett samband. Människor med lång utbildning och intressanta jobb skiljer sig från andra på många sätt, och pussel är en mycket liten del av bilden.

Det är alltså rimligt att se ordspel som en av många hobbyer som håller huvudet igång. Hur mycket spelet bidrar med på egen hand vet ingen.`,
      },
      {
        title: 'Vad du övar på när du spelar (och vad du inte övar på)',
        content: `"Hjärnträning" är så vagt att det nästan saknar betydelse. Så här är vad en omgång Boggle eller Scrabble kräver av dig, sett från spelarens stol:

Att plocka fram ord snabbt. Du kan tusentals ord, och spelet går ut på att hitta dem innan tiden tar slut.

Att hålla flera möjligheter i huvudet. Du minns ett tänkbart ord medan du kollar om nästa bokstav ger ett längre.

Att välja var du ska leta. När är hörnet tomt, och när är det dags att gå vidare?

Att se mönster. Ändelser som "NING" och "HET" börjar sticka ut, och de leder dig till längre ord.

Med övning blir du bättre på allt detta i spelet. Smittar det av sig på resten av livet? Den bästa ledtråden kommer från experter. [En studie av tävlingsspelare i Scrabble](https://doi.org/10.3758/s13421-011-0137-5) fann att de skilde sig från andra i färdigheter som hör till spelet, till exempel att lösa anagram. I [en senare studie](https://doi.org/10.3389/fnhum.2016.00564) fick experter en uppgift med symboler i stället för ord. Trots åratal av träning var de varken snabbare eller säkrare än alla andra.

Så brukar övning fungera. Man blir bra på det man gör. Bicepscurls gör dig inte till en bättre löpare, och ett ordspel lär knappast påminna dig om var nycklarna ligger.`,
      },
      {
        title: 'Lumosity-uppgörelsen: När "hjärnträning" gick för långt',
        content: `Jag måste nämna Lumosity, för det är en stor anledning till att folk himlar med ögonen åt hjärnträning.

I januari 2016 gick företaget bakom, Lumos Labs, med på att betala 2 miljoner dollar för att göra upp om [anklagelser från USA:s konsumentmyndighet FTC](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program). Reklamen hade antytt att spelen kunde hjälpa folk att prestera bättre på jobbet och i skolan och hålla minnesförlust och demens borta. Enligt FTC utnyttjade företaget konsumenternas rädsla för åldersrelaterad kognitiv nedgång, och det saknade forskning som stödde reklamen.

Lärdomen är användbar för varje spel som har en hjärna på ikonen. Lovar någon att en app skyddar ditt minne? Fråga vilken studie som testade just den appen, vilka som deltog och vad man mätte. Om svaret är en bild på ett lysande huvud kan du stänga fliken.

Det gäller även webbplatser med ordspel. LexiClash är ett spel. Vi påstår inte att det gör något för din hälsa.`,
      },
      {
        title: 'Vad de stora översikterna kommer fram till',
        content: `Enstaka studier kan leda fel. Därför finns det forskare som samlar många studier och tittar på hela högen.

[En översikt från 2014 av 52 försök](https://doi.org/10.1371/journal.pmed.1001756) i PLoS Medicine granskade datoriserad träning hos friska äldre, sammanlagt 4 885 personer. Den samlade nyttan var verklig men liten. Man såg ingen signifikant effekt på uppmärksamhet eller exekutiva funktioner, alltså sådant som planering och självkontroll. Två resultat är besvärliga för apptillverkarna: att träna på egen hand hemma fungerade inte, och det gjorde inte heller träning mer än tre gånger i veckan.

[En Cochrane-översikt från 2020](https://doi.org/10.1002/14651858.CD012277.pub3) var ännu försiktigare. Den fann belägg av låg kvalitet för små förbättringar direkt efter träningen, skrev att det är osäkert om de har någon praktisk betydelse och hittade inga belägg för att de fanns kvar ett år senare.

Båda översikterna handlar om träningsprogram på dator. Ordspel var inte ämnet, så de varken bevisar eller utesluter något om ditt korsord. Men de är ett gott skäl att ha blygsamma förväntningar.`,
      },
      {
        title: 'Praktiska råd: vad jag skulle göra med allt det här',
        content: `Spela för att du tycker om det. När beläggen är så här försiktiga är det nöjet du kan räkna med.

Behåll lite motstånd. Lätta omgångar blir helt enkelt tråkiga. Prova en kortare timer, bara ord på minst fem bokstäver, eller en motståndare som brukar vinna över dig.

Spela med andra när det går. En match i veckan med en vän eller en förälder är en bra ursäkt för att prata, och det är roligare än en lång svit på egen hand.

Blanda dina hobbyer. Den som bara löser ordpussel blir bra på ordpussel. Lär dig några ackord, prova ett språk eller ta upp ett strategispel.

Låt det inte tränga undan grunderna. Sömn, rörelse och att träffa folk påverkar hur du mår varje dag, och inget pussel ersätter det.

Leta inte efter en dos. Jag har inte hittat någon studie som anger ett antal minuter ordspel om dagen, så tio minuter i dag och inga i morgon går utmärkt.

Ta en paus när det slutar vara kul. Ordspelet finns kvar nästa vecka.

Och läs studierna du hör talas om, eller åtminstone sammanfattningen. Fråga vilka som deltog, hur länge det pågick och vad man jämförde med. Det tar fem minuter och avslöjar de flesta överdrifter.`,
      },
      {
        title: 'Den ärliga slutsatsen',
        content: `Så är "lös ett korsord, det är bra för hjärnan" ett bra råd?

Som vänligt råd, absolut. Det är billigt, det är trevligt, och den enda biverkningen är diskussioner om huruvida QI är ett riktigt ord. (I engelsk Scrabble är det godkänt.)

Som medicinskt påstående går det längre än beläggen räcker. Träning av en viss färdighet kan hålla i sig i åratal, det visade ACTIVE. Människor som lever ett mentalt aktivt liv klarar sig i genomsnitt bättre, och det kan ha många orsaker. Och jag känner inte till någon studie som visar att ordspel förebygger Alzheimers sjukdom eller någon annan demens.

Spela dina ordspel. Utmana dig själv. Lita bara inte på den som säljer dem som en behandling. Forskningen är blygsammare än hypen, och just därför litar jag mer på den.`,
      },
      {
        content: `Källor:
- [ACTIVE-studiens resultat efter tio år, Journal of the American Geriatrics Society (2014)](https://doi.org/10.1111/jgs.12607)
- [Stern: kognitiv reserv, Lancet Neurology (2012)](https://doi.org/10.1016/S1474-4422%2812%2970191-6)
- [Reserv och demens: analys av 22 studier, Psychological Medicine (2006)](https://doi.org/10.1017/S0033291705006264)
- [Ordigenkänning hos tävlingsspelare i Scrabble, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Scrabble-experter och en symboluppgift, Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Datoriserad träning hos friska äldre: översikt av 52 försök, PLoS Medicine (2014)](https://doi.org/10.1371/journal.pmed.1001756)
- [Cochrane-översikt om datoriserad kognitiv träning (2020)](https://doi.org/10.1002/14651858.CD012277.pub3)
- [USA:s konsumentmyndighet FTC: uppgörelsen med Lumosity (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Tillbaka till bloggen',
    tryDaily: 'Prova dagens utmaning',
    practice: 'Övningsläge',
  },

  ja: {
    title: '父の神経内科医が「言葉のゲームをしなさい」と言った。だから調べてみた。',
    heading: 'ワードゲームは脳トレになる？研究でわかったこと',
    subtitle: '脳トレとワードパズルの大規模研究で何がわかり、どこまでしかわかっていないのか。ネタバレ：見出しほど単純ではない。',
    category: '脳の健康',
    readTime: '12分で読める',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `「クロスワードをやるといいよ、脳にいいから」。親戚や雑誌、待合室のポスターから、似たような言葉を聞いたことがある人は多いと思う。もっともらしいし、感じのいいアドバイスだ。ただ、出典がついていることはほとんどない。

私はワードゲームが大好きなので、本当ならうれしい。だからこそ、この話題では自分の判断をあまり信用していない。脳トレアプリの宣伝文や派手な見出しを離れて、査読を受けた研究に何が書かれているのかを確かめたかった。

短くまとめるとこうなる。頭のトレーニングの中には、効果が長く残るものもある。その効果の範囲は狭い。そして、ワードゲームが認知症を防ぐと示した人はまだいない。長い説明のほうが面白いので、これから順に書いていく。

その前に一つだけ。自分や家族の記憶力が心配なら、医師に相談してほしい。記事に診察はできない。`,
      },
      {
        title: 'ACTIVE研究：2,832人、10年間の追跡',
        content: `最もよく引用され、最もよく誤解される研究から始めよう。

ACTIVE研究（Advanced Cognitive Training for Independent and Vital Elderly）は、[2,832人のボランティアが参加したランダム化比較試験](https://doi.org/10.1111/jgs.12607)だ。開始時の平均年齢は約74歳。10年後の結果がJournal of the American Geriatrics Societyに掲載された。

参加者は、記憶、推論、処理速度のうちどれか一つについて、10回のトレーニングを受けた。

10年後はどうなっていたか。

推論のグループと処理速度のグループは、練習した能力がまだ高いままだった。記憶のグループでは、効果は残っていなかった。また、トレーニングを受けた人たちは、日常の用事をこなす力の低下が少なかったと答えている。

この研究が紹介されるとき、たいてい2つの点が抜け落ちる。1つ目は、効果が限定的だったこと。推論を練習した人は、推論が上達した。2つ目は、この試験にワードゲームは一つも含まれていなかったこと。参加者が受けたのは、研究者が設計した体系的なトレーニングだ。だから、ボグルやスクラブルに効果がある証拠としてACTIVEを持ち出すことはできない。

それでも、心強い結果ではある。年齢を重ねてからでも頭の技能を身につけ、長く保つことはできるのだ。`,
      },
      {
        title: '認知予備能：パズルの話が必ず出てくる理由',
        content: `健やかに年を取る話になると、なぜいつもパズルが登場するのか。たいていは「認知予備能」という考え方のためだ。

この考え方で特に知られる研究者の一人が、コロンビア大学のヤーコフ・スターンだ。脳に同じような変化があっても、日常生活をずっとうまくこなせる人がいる。スターンは[2012年の総説](https://doi.org/10.1016/S1474-4422%2812%2970191-6)で、教育や仕事、高齢になってからの余暇活動がこの「予備」を増やす可能性を示す、集団を対象にした研究を紹介している。

数字もある。2006年に発表された[22件の研究、29,000人以上を対象にした分析](https://doi.org/10.1017/S0033291705006264)では、予備能の高い人は認知症になるオッズが46%低かった。

大きな差だ。だから、その中身を見ておきたい。ここでいう予備能には、教育、職業、IQ、知的な活動がまとめて含まれている。しかも、示されたのは関連だけだ。長く教育を受け、面白い仕事をしている人は、ほかにもいろいろな点で違っている。パズルは全体のごく小さな一部にすぎない。

ワードゲームを、頭を使うたくさんの趣味の一つと考えるのは自然だと思う。それだけでどのくらい役に立つのかは、誰にもわかっていない。`,
      },
      {
        title: '遊んでいるときに練習していること（していないこと）',
        content: `「脳トレ」という言葉はあまりに漠然としている。そこで、ボグルやスクラブルの1ラウンドで何をしているのかを、プレイヤーの目線で書いてみる。

言葉をすばやく引き出す。知っている単語は何千もある。時間切れになる前にそこへたどり着くのがこのゲームだ。

いくつかの候補を頭に置いておく。一つの単語を覚えたまま、次の文字でもっと長くなるかどうかを確かめる。

どこを探すか決める。この隅にはもう何もない、と見切りをつけて次へ移る。

パターンに気づく。英語ならTHやING、日本語なら「しい」や「ます」。よく出る並びが目に入るようになり、長い単語への手がかりになる。

練習すれば、ゲームの中でこれらは上達する。では、生活のほかの場面にも広がるのだろうか。一番の手がかりは上級者の研究だ。[競技スクラブルの選手を調べた研究](https://doi.org/10.3758/s13421-011-0137-5)では、ほかの人との違いは、アナグラムを解くといったスクラブル特有の技能にあった。[その後の研究](https://doi.org/10.3389/fnhum.2016.00564)では、単語の代わりに記号を使った課題を上級者に出した。何年も集中的に練習してきたのに、速さも正確さもほかの人と変わらなかった。

練習とは、たいていそういうものだ。やったことが上手になる。腕の筋トレをしても走るのは速くならないし、ワードゲームをしても鍵の置き場所はおそらく思い出せない。`,
      },
      {
        title: 'Lumosity事件：「脳トレ」が行き過ぎたとき',
        content: `Lumosityの話は避けて通れない。「脳トレ」と聞いて眉をひそめる人が多い、大きな理由の一つだからだ。

2016年1月、運営会社のLumos Labsは、[米連邦取引委員会（FTC）の訴え](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)を解決するため、200万ドルの支払いに合意した。広告は、ゲームをすれば仕事や勉強の成績が上がり、記憶力の低下や認知症を遠ざけられるかのように伝えていた。FTCによると、同社は加齢による認知機能の低下を恐れる消費者の気持ちにつけ込み、広告を裏付ける科学的根拠を持っていなかった。

この教訓は、アイコンに脳が描かれたすべてのゲームに使える。アプリが記憶力を守ると言われたら、こう聞いてみよう。そのアプリ自体を調べた研究はあるのか。誰が参加したのか。何を測ったのか。返ってきたのが光る頭のイラストだけなら、タブを閉じていい。

ワードゲームのサイトも例外ではない。LexiClashはゲームだ。健康に効果があるとは言わない。`,
      },
      {
        title: '大規模なレビューの結論',
        content: `一つの研究だけでは、たまたまの結果に引っぱられることがある。そこで、たくさんの研究を集めて全体を見るのがレビューだ。

PLoS Medicineに載った[52件の試験をまとめた2014年のレビュー](https://doi.org/10.1371/journal.pmed.1001756)は、健康な高齢者4,885人のコンピューターを使ったトレーニングを調べた。全体としての効果は本物だったが、小さかった。注意力や、計画や自制にかかわる実行機能には、有意な効果が見られなかった。アプリを作る側に都合の悪い結果も2つある。自宅で一人で行うトレーニングには効果がなく、週に3回を超えるトレーニングにも効果がなかった。

[2020年のコクランレビュー](https://doi.org/10.1002/14651858.CD012277.pub3)は、さらに慎重だ。トレーニング直後に小さな効果があるかもしれないが、その根拠の質は低い。実際の生活で意味があるかどうかは不確かで、1年後まで続くという証拠は見つからなかった。

どちらも、コンピューターの訓練プログラムについてのレビューだ。ワードゲームは対象ではないので、クロスワードの効果を証明も否定もしていない。とはいえ、期待を控えめにしておく理由としては十分だ。`,
      },
      {
        title: '実践編：これを踏まえてどう遊ぶか',
        content: `好きだから遊ぶ。根拠がこれだけ控えめなら、確実に手に入るのは楽しさだ。

少し難しくしておく。簡単なラウンドばかりだと、単純に飽きる。制限時間を短くする、5文字以上の単語だけを狙う、いつも負ける相手に挑む。工夫の仕方はいろいろある。

できるときは誰かと遊ぶ。友達や親と週に一度対戦すれば、話すきっかけになる。一人で連続記録を伸ばすより楽しい。

趣味を混ぜる。ワードパズルだけをしていれば、ワードパズルがうまくなる。楽器のコードをいくつか覚える、新しい言語に触れる、戦略ゲームを始める。違うことをすれば、違うことが上手になる。

基本を削らない。睡眠、体を動かすこと、人と会うこと。毎日の調子を左右するのはこちらで、パズルはその代わりにならない。

「1日何分」を探さない。ワードゲームに必要な時間を示した研究は、私が探したかぎり見つからなかった。今日10分、明日はゼロでもかまわない。

楽しくなくなったら休む。ゲームは来週もそこにある。

そして、話題の研究を見かけたら、せめて要約を読んでみる。誰が参加したのか、どのくらいの期間か、何と比べたのか。5分もあれば、大げさな話の多くは見抜ける。`,
      },
      {
        title: '正直な結論',
        content: `では、「クロスワードをやるといいよ、脳にいいから」は良いアドバイスなのか。

友人としての一言なら、もちろんいいと思う。お金はかからないし、楽しい。副作用といえば、「ぬ」だけで単語と認めるかどうかで言い争いになるくらいだ。（認めない。）

医学的な主張としては、根拠より先に進みすぎている。特定の技能のトレーニングが何年も残ることは、ACTIVEが示した。頭をよく使う生活をしている人は、平均すると良い状態にあることが多い。その理由はいくつも考えられる。そして、ワードゲームがアルツハイマー病やほかの認知症を防ぐと示した研究を、私は知らない。

ワードゲームを楽しもう。自分に合った難しさで挑戦しよう。ただし、治療法として売る人は信じないでほしい。科学の言うことは宣伝より控えめだ。だからこそ、私はそちらを信頼している。`,
      },
      {
        content: `出典：
- [ACTIVE研究の10年後の結果、Journal of the American Geriatrics Society（2014年）](https://doi.org/10.1111/jgs.12607)
- [Stern：認知予備能、Lancet Neurology（2012年）](https://doi.org/10.1016/S1474-4422%2812%2970191-6)
- [予備能と認知症：22件の研究の分析、Psychological Medicine（2006年）](https://doi.org/10.1017/S0033291705006264)
- [競技スクラブル選手の単語認識、Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [スクラブル上級者と記号課題、Frontiers in Human Neuroscience（2016年）](https://doi.org/10.3389/fnhum.2016.00564)
- [健康な高齢者のコンピューター訓練：52件の試験のレビュー、PLoS Medicine（2014年）](https://doi.org/10.1371/journal.pmed.1001756)
- [コンピューターを使った認知トレーニングのコクランレビュー（2020年）](https://doi.org/10.1002/14651858.CD012277.pub3)
- [米連邦取引委員会：Lumosityの和解（2016年）](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジに挑戦',
    practice: '練習モード',
  },

  ru: {
    title: 'Невролог моего отца сказал ему играть в словесные игры. Поэтому я провел исследование.',
    heading: 'Тренируют ли словесные игры мозг? Что нашли исследования',
    subtitle: 'Что нашли крупные исследования о тренировке мозга и словесных головоломках и где они останавливаются. Спойлер: всё сложнее, чем обещают сенсационные заголовки.',
    category: 'Здоровье мозга',
    readTime: '10 мин чтения',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `«Разгадывай кроссворды, это полезно для мозга». Почти каждый слышал что-то подобное от родственника, из журнала или с плаката в очереди к врачу. Звучит разумно, совет приятный, и почти никогда к нему не прилагается источник.

Я люблю словесные игры, поэтому был бы рад, окажись это правдой. Именно поэтому в этой теме я себе не очень доверяю. Мне хотелось посмотреть, что говорят рецензируемые исследования, без рекламных текстов приложений для мозга и без захватывающих заголовков.

Короткая версия такая. Некоторые виды умственной тренировки дают эффект, который держится долго. Эффект этот узкий. И никто пока не показал, что игра в слова защищает от деменции. Длинная версия интереснее, она ниже.

Но сначала одно важное замечание. Если тебя беспокоит память, своя или кого-то из близких, иди к врачу. Статья никого осмотреть не может.`,
      },
      {
        title: 'Исследование ACTIVE: 2832 участника, 10 лет наблюдения',
        content: `Давай начнём с работы, которую цитируют чаще всего и чаще всего искажают.

ACTIVE (Advanced Cognitive Training for Independent and Vital Elderly) — это [рандомизированное исследование с 2832 добровольцами](https://doi.org/10.1111/jgs.12607). В начале им было в среднем около 74 лет. Результаты через десять лет вышли в Journal of the American Geriatrics Society.

Участники прошли десять занятий по одному из трёх направлений: память, логическое мышление или скорость обработки информации.

Что увидели через десять лет?

Группы логики и скорости по-прежнему лучше справлялись с тем, что тренировали. В группе памяти эффект не сохранился. Кроме того, те, кто прошёл тренировку, сообщали о меньшем ухудшении в повседневных делах.

При пересказе обычно теряются две детали. Первая: улучшения были узкими. Кто тренировал логику, стал лучше решать логические задачи. Вторая: словесных игр в исследовании не было вообще. Участники занимались по программе, которую составили учёные, поэтому ACTIVE нельзя приводить как доказательство пользы Boggle или «Эрудита».

И всё же вывод из него хороший: в пожилом возрасте можно освоить умственный навык и надолго его сохранить.`,
      },
      {
        title: 'Когнитивный резерв: почему в этом разговоре всегда всплывают головоломки',
        content: `Почему о головоломках вспоминают каждый раз, когда речь идёт о здоровой старости? Обычно из-за идеи, которая называется когнитивным резервом.

Один из учёных, с которыми её связывают чаще всего, — Яаков Стерн из Колумбийского университета. У двух людей могут быть похожие изменения в мозге, но один справляется с повседневной жизнью гораздо лучше другого. В [обзоре 2012 года](https://doi.org/10.1016/S1474-4422%2812%2970191-6) Стерн описывает популяционные исследования, по которым образование, работа и досуг в пожилом возрасте могут увеличивать этот резерв.

Есть и цифры. [Анализ 22 исследований, в которых участвовало более 29 000 человек](https://doi.org/10.1017/S0033291705006264), вышел в 2006 году. У людей с более высоким резервом шансы на развитие деменции были на 46% ниже.

Разница большая, поэтому стоит посмотреть, что в неё вошло: образование, профессия, IQ и умственные занятия, всё вместе. И это только связь. Люди с долгой учёбой и интересной работой отличаются от остальных очень многим, а головоломки занимают в этой картине совсем маленькое место.

Так что словесную игру разумно считать одним из многих хобби, которые занимают голову. Сколько она даёт сама по себе, не знает никто.`,
      },
      {
        title: 'Что ты тренируешь, когда играешь (и что нет)',
        content: `«Тренировка мозга» — понятие расплывчатое, поэтому вот чего требует раунд Boggle или «Эрудита», если смотреть глазами игрока:

Быстро доставать слова. Ты знаешь тысячи слов, и вся игра в том, чтобы добраться до них раньше таймера.

Держать в голове несколько вариантов. Помнишь одно возможное слово и проверяешь, не даст ли следующая буква слово подлиннее.

Выбирать, где искать. Когда угол уже пуст и пора двигаться дальше?

Замечать закономерности. Окончания вроде «ОСТЬ» и «ЕНИЕ» начинают бросаться в глаза и подсказывают длинные слова.

С практикой всё это в игре получается лучше. А переходит ли навык в остальную жизнь? Лучшую подсказку дают эксперты. [Исследование турнирных игроков в Scrabble](https://doi.org/10.3758/s13421-011-0137-5) показало, что от других людей они отличаются навыками самой игры, например умением решать анаграммы. В [более поздней работе](https://doi.org/10.3389/fnhum.2016.00564) экспертам дали задание с символами вместо слов. Несмотря на годы упорной практики, они оказались не быстрее и не точнее остальных.

Обычно практика так и работает. Ты становишься лучше в том, что делаешь. Сгибания на бицепс не научат быстро бегать, а игра в слова вряд ли подскажет, где лежат ключи.`,
      },
      {
        title: 'Скандал Lumosity: когда «тренировка мозга» зашла слишком далеко',
        content: `Я должен сказать о Lumosity, потому что во многом из-за неё люди закатывают глаза при словах «тренировка мозга».

В январе 2016 года компания Lumos Labs, которая делает Lumosity, согласилась выплатить 2 миллиона долларов, чтобы урегулировать [обвинения Федеральной торговой комиссии США (FTC)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program). Реклама намекала, что игры помогут лучше справляться на работе и в учёбе и отодвинут потерю памяти и деменцию. По словам FTC, компания наживалась на страхе людей перед возрастным снижением когнитивных функций, а научных данных в поддержку рекламы у неё не было.

Этот урок пригодится с любой игрой, у которой на иконке нарисован мозг. Если кто-то обещает, что приложение сохранит тебе память, спроси, какое исследование проверяло именно это приложение, кто в нём участвовал и что измеряли. Если в ответ показывают картинку со светящейся головой, закрывай вкладку.

Сайтов со словесными играми это тоже касается. LexiClash — это игра. Мы не утверждаем, что она как-то влияет на здоровье.`,
      },
      {
        title: 'К чему приходят крупные обзоры',
        content: `Одно исследование может ввести в заблуждение, поэтому учёные собирают много работ и смотрят на них вместе.

[Обзор 52 испытаний 2014 года](https://doi.org/10.1371/journal.pmed.1001756) в PLoS Medicine изучал компьютерные тренировки у здоровых пожилых людей, всего 4885 человек. Общая польза оказалась настоящей, но маленькой. На внимание и исполнительные функции, то есть планирование и самоконтроль, значимого влияния не нашли. Два вывода особенно неудобны для создателей приложений: самостоятельные занятия дома не работали, и занятия чаще трёх раз в неделю тоже.

[Кокрейновский обзор 2020 года](https://doi.org/10.1002/14651858.CD012277.pub3) ещё осторожнее. Он нашёл доказательства низкого качества в пользу небольшого эффекта сразу после тренировок, отметил, что его практическое значение неясно, и не нашёл доказательств, что через год от него что-то остаётся.

Оба обзора посвящены компьютерным программам тренировок. Словесные игры там не изучали, поэтому о твоём кроссворде они ничего не доказывают и не опровергают. Но это хороший повод не ждать слишком многого.`,
      },
      {
        title: 'Практические советы: что бы я со всем этим делал',
        content: `Играй, потому что нравится. Когда доказательства такие скромные, рассчитывать можно прежде всего на удовольствие.

Оставляй немного сложности. Лёгкие раунды просто надоедают. Попробуй таймер покороче, только слова от пяти букв или соперника, который обычно выигрывает.

Играй с людьми, когда есть возможность. Партия раз в неделю с другом или с кем-то из родителей — хороший повод поговорить, и это веселее, чем серия дней в одиночку.

Чередуй хобби. Кто решает только словесные головоломки, становится лучше в словесных головоломках. Разучи пару аккордов, попробуй новый язык, начни играть в какую-нибудь стратегию.

Не жертвуй основами. Сон, движение и встречи с людьми каждый день влияют на самочувствие, и никакая головоломка их не заменит.

Не ищи дозу. Я не нашёл исследования, которое называло бы нужное число минут словесных игр, так что десять минут сегодня и ни одной завтра вполне нормально.

А когда услышишь про очередное громкое исследование, загляни хотя бы в краткое содержание. Кто участвовал, сколько это длилось, с чем сравнивали? За пять минут можно распознать большинство преувеличений.`,
      },
      {
        title: 'Честный вывод',
        content: `Так хороший ли это совет, «разгадывай кроссворды, это полезно для мозга»?

Как дружеский совет, конечно. Это дёшево, приятно, а из побочных эффектов только споры о том, есть ли такое слово «юз». (Есть, это скольжение колёс при торможении.)

Как медицинское утверждение он заходит дальше, чем позволяют данные. Тренировка отдельного навыка может держаться годами, это показал ACTIVE. Люди, которые живут умственно активной жизнью, в среднем показывают лучшие результаты, и причин тому может быть много. А исследования, которое показало бы, что словесные игры предотвращают болезнь Альцгеймера или другую деменцию, я не знаю.

Играй в свои словесные игры. Бросай себе вызов. Просто не верь тем, кто продаёт их как лечение. Наука скромнее рекламы, и поэтому я доверяю ей больше.`,
      },
      {
        content: `Источники:
- [ACTIVE: результаты через десять лет, Journal of the American Geriatrics Society (2014)](https://doi.org/10.1111/jgs.12607)
- [Stern: когнитивный резерв, Lancet Neurology (2012)](https://doi.org/10.1016/S1474-4422%2812%2970191-6)
- [Резерв и деменция: анализ 22 исследований, Psychological Medicine (2006)](https://doi.org/10.1017/S0033291705006264)
- [Узнавание слов у турнирных игроков в Scrabble, Memory & Cognition](https://doi.org/10.3758/s13421-011-0137-5)
- [Эксперты по Scrabble и задание с символами, Frontiers in Human Neuroscience (2016)](https://doi.org/10.3389/fnhum.2016.00564)
- [Компьютерные тренировки у здоровых пожилых людей: обзор 52 испытаний, PLoS Medicine (2014)](https://doi.org/10.1371/journal.pmed.1001756)
- [Кокрейновский обзор компьютерных когнитивных тренировок (2020)](https://doi.org/10.1002/14651858.CD012277.pub3)
- [Федеральная торговая комиссия США: соглашение с Lumosity (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Вернуться к блогу',
    tryDaily: 'Попробуй ежедневный челлендж',
    practice: 'Режим тренировки',
  },
};
