// Article content — "Ohad Fisher" persona
// Each language is culturally adapted, NOT translated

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
  tryDaily: string;
  practice: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  en: {
    title: 'The Science Behind Word Games: What Actually Happens in Your Brain',
    subtitle: 'fMRI scans, a $50 million scandal, and why your grandma may be onto something with her crosswords.',
    category: 'Science',
    readTime: '7 min read',
    authorName: 'Ohad Fisher',
    authorBio: 'Founder of LexiClash. Writes about word games, vocabulary and language learning.',
    sections: [
      {
        content: `Picture a 4x4 grid of letters. You're sure there's a seven-letter word in it somewhere. Your coffee has gone cold and you've read the same corner a dozen times. Then STRANGE appears, winding its way across the board, and you can't believe you ever missed it.

What was going on in your head while you searched? Researchers know quite a lot about how the brain handles words, how it holds on to a handful of letters, and what happens when a task gets harder. Brain-scan studies of word games themselves are much harder to find. I came across very few.

This piece walks through the studies that come closest, and says each time what was tested and what wasn't. I'll also flag where the science ends and the marketing begins, because this field has a credibility problem you deserve to know about.`,
      },
      {
        title: 'What fMRI can and can\'t tell us about word games',
        content: `An fMRI machine is a loud, claustrophobic tube that tracks blood flow in your brain. Volunteers lie inside, do a small task, and the scanner shows which areas are busier than usual.

The tasks are rarely games. [A 2021 systematic review in AIMS Neuroscience](https://doi.org/10.3934/Neuroscience.2021001) gathered 20 fMRI articles on how language and working memory work together. The volunteers did language tasks, and nobody searched a letter grid. Still, the areas that kept coming up are a fair guide to what a word game leans on.

Broca's and Wernicke's areas, two classic language regions, came up as the main home of the phonological loop. That's the name for the short-term store you use when you repeat a phone number in your head until you've dialed it. In a word game, it's the inner voice going "GRAT? no. GRATE? yes."

Other parts of the prefrontal cortex came up too. They are usually linked with planning and with keeping your attention where you want it.

So did structures deep in the brain, the basal ganglia in particular.

One study did put word game players in a scanner. [It compared 12 Scrabble experts with 12 other people](https://doi.org/10.1016/j.cortex.2015.03.015) while they did a word recognition task. The experts also used areas tied to working memory and visual perception, areas that aren't usually linked with getting at a word's meaning. Twelve people is a small group, but it suggests that years of play can change how someone goes about recognizing a word.

You can feel the phonological loop for yourself. Play a practice round while counting backwards from 100 by sevens, and notice what happens to your inner voice. Then play one in a room where people are talking. [Experiments on background sound](https://doi.org/10.1038/s41598-025-85855-w) show that it disturbs short-term memory for sequences of words or letters, and that speech disturbs it more than other sounds. If a noisy café seems to wreck your score, that's a likely part of the reason.

[A 2019 meta-analysis of 42 studies](https://doi.org/10.3389/fnhum.2019.00180) in Frontiers in Human Neuroscience adds a twist. Verbal working memory isn't tucked away in the left half of the brain. It involves both frontal lobes, parietal areas mostly on the left, and the cerebellum mostly on the right.`,
      },
      {
        title: 'Hard mode, and Hagoort\'s three-part model',
        content: `The same meta-analysis looked at what happens when the task gets harder and people have to hold more in mind. Activity rose across a wide set of areas: the prefrontal cortex, the parietal cortex, a visual region called the fusiform gyrus, and parts of the cerebellum, which most of us know for balance and coordination.

Those were verbal memory tasks in a lab. It's reasonable to guess that a long, awkward word on a letter grid asks more of you than CAT does, and it certainly feels that way. Your forehead tenses. You lean forward. That's only an impression, though, and no scanner has checked it.

Peter Hagoort, a Dutch neuroscientist, has proposed [a model of language](https://doi.org/10.3389/fpsyg.2013.00416) that I find handy for thinking about word games, even though he wrote it about language in general. He calls it MUC: Memory, Unification, Control.

Memory is where your words are stored and fetched from. You see S, T, A, R, and you get STAR, TARS, RATS and ARTS.

Unification is putting pieces together into something bigger. In ordinary language that means building a sentence. In a game, I think of it as trying letters and word parts against each other until something fits.

Control is about choosing: which language you're using, what to say, when to take your turn. In a game, that would be deciding where to look, which lead to follow and when to give up on a corner.

The comparison with games is mine and not Hagoort's. But it does help in practice, because it tells you what went wrong. If you didn't know the word, that's memory, and you can learn it. If you knew it and never saw it, work on your search: start from another letter, read backwards, try common endings.`,
      },
      {
        title: 'The Lumosity scandal you should know about',
        content: `In 2016 the Federal Trade Commission hit Lumosity, then the biggest name in brain training, with a $50 million judgment. Fifty. Million. Dollars. Most of it was suspended because of the company's finances, and Lumosity settled by paying $2 million back to its customers.

The reason: Lumosity claimed its games could improve performance at school, at work and in sports, delay age-related cognitive decline, and protect against dementia and Alzheimer's disease. It also claimed they could reduce cognitive impairment linked to conditions such as stroke, traumatic brain injury, PTSD and ADHD. The FTC said the company didn't have the science to support its ads, and that Lumosity "preyed on consumers' fears about age-related cognitive decline."

This is essential context for everything else here. The brain-training industry has a credibility problem. Too many companies have sold vague promises about "neuroplasticity" without research to back them up.

So to be clear: I am not telling you word games will make you smarter, prevent Alzheimer's, or boost your IQ. Anyone telling you that is either uninformed or selling something.

What I can tell you is what researchers have found about language, memory and word puzzles, and how far each finding goes.`,
      },
      {
        title: 'What the research actually shows',
        content: `With the caveat in place, here is what we can say with reasonable confidence.

Verghese and colleagues published [a well-known study in the New England Journal of Medicine](https://doi.org/10.1056/NEJMoa022252) in 2003 that followed 469 adults over 75 for a median of five years. People who often read, played board games, played music or danced were less likely to develop dementia, and each extra day a week of mentally active hobbies came with about a 7% lower risk. That's a link between the two. It doesn't show that the hobbies caused the lower risk.

[The PROTECT study](https://doi.org/10.1002/gps.5033) out of the University of Exeter and King's College London (2019) added another data point. Over 19,000 adults aged 50 to 93 reported how often they did word puzzles, then took cognitive tests online. The more often people did puzzles, the better they tended to score. According to [the university's press release](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), puzzle fans scored on a grammatical reasoning test like people about ten years younger, and on short-term memory like people about eight years younger.

Both studies are correlational. They cannot prove word puzzles caused the better performance. People who are already sharper might just be more likely to enjoy word puzzles. Chicken-and-egg.

There's one more limit. PROTECT asked everyone at a single point in time, so it can't show how anyone changed over the years. The authors say that future work has to find out whether puzzles affect that.

My honest read: nobody has shown that word games protect your brain, and nobody has shown that they're a waste of time either. For a hobby, the question I'd ask is simpler. Is this a good use of half an hour? If you enjoy it, yeah, I think it is. If you're worried about your memory, see a doctor and keep the puzzles for fun.`,
      },
      {
        title: 'Why word games hit different (and the multilingual twist)',
        content: `Word games have something Sudoku doesn't: what you work with is useful outside the game. Every word you pick up can turn up again in a book, a conversation or an email.

It won't happen by itself, though. A word that flashes past in a results screen is gone by dinner. To keep one, look it up, say a sentence with it, and try to recall it the next day. Take QUAFF, a fine word for drinking something in big gulps. Say "she quaffed her tea and ran for the bus" out loud tonight, and see if the word is still there on Friday.

The multilingual angle is where it gets interesting. If you speak two languages, [both of them are active at the same time](https://doi.org/10.1080/14790718.2017.1423073), and keeping the other one in check is part of everyday life for bilinguals. Anyone who has played in their second language knows the feeling. You spot a beautiful six-letter word, and it belongs to the wrong dictionary.

Does that make bilingual brains better at control in general? People used to say so with confidence. Then [a 2018 meta-analysis of 152 studies](https://doi.org/10.1037/bul0000142) found no evidence of an advantage once it corrected for bias in the published results.

There is also a well-known finding about dementia. Bialystok and colleagues [looked at the records of 184 patients](https://doi.org/10.1016/j.neuropsychologia.2006.10.009) who had been diagnosed with it, about half of them bilingual. The bilingual patients had shown their first symptoms about four years later. That's a striking gap, but it comes from patient records, and it's about a lifetime of using two languages. A few rounds in Spanish are a different thing.

LexiClash runs in English, Hebrew, Swedish, Japanese, Spanish, and Russian. If you're learning one of them, try a round in it. Stick to short words at first, three or four letters, and look up two afterwards. It's harder, your score will be humbling, and you'll meet words your textbook never mentioned.`,
      },
      {
        title: 'Should you play more word games?',
        content: `I'm biased. I make a word game, so of course I'd like the answer to be yes. Strip out the bias and here is the honest read.

There's a lot of brain research on language and memory. Handling words involves many parts of the brain, and harder verbal tasks involve more of them. I found very little that put word game players in a scanner.

The benefits aren't proven. Older adults who do a lot of word puzzles tend to score better on thinking tests. Whether the puzzles are the reason is unclear.

The brain-training industry has earned its skepticism. After Lumosity's $50 million lesson, anyone making big claims should be eyed carefully. "Brain training" is first of all an advertising phrase.

But I like what word games put together. They're hard, they teach you a word now and then, they're fun, and they're social if you play with someone.

You don't need neuroscience to justify playing. Fun is enough. And if you ever wondered why you mutter letters under your breath while you hunt for that seven-letter word, now you have a pretty good idea.

Anyway, I've got a grid waiting.`,
      },
      {
        content: `Sources:
- [Deldar, Z. et al. "The interaction between language and working memory: a systematic review of fMRI studies in the past two decades": AIMS Neuroscience (2021)](https://doi.org/10.3934/Neuroscience.2021001)
- [Emch, M. et al. "Neural Correlates of Verbal Working Memory: An fMRI Meta-Analysis": Frontiers in Human Neuroscience (2019)](https://doi.org/10.3389/fnhum.2019.00180)
- [Verghese, J. et al. "Leisure Activities and the Risk of Dementia in the Elderly": New England Journal of Medicine (2003)](https://doi.org/10.1056/NEJMoa022252), n=469, median follow-up 5.1 years
- [Brooker, H. et al. PROTECT study of word puzzle use, 19,078 adults aged 50 to 93: International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [University of Exeter: press release on the puzzle study (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Scrabble experts and other readers in an fMRI scanner: Cortex (2015)](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Background sound and short-term memory for verbal sequences: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)
- [Hagoort, P. "MUC (Memory, Unification, Control) and beyond": Frontiers in Psychology (2013)](https://doi.org/10.3389/fpsyg.2013.00416)
- [Bialystok, E., Craik, F. I. M., and Freedman, M. "Bilingualism as a protection against the onset of symptoms of dementia": Neuropsychologia (2007)](https://doi.org/10.1016/j.neuropsychologia.2006.10.009), n=184
- [Bartolotti and Marian: both languages of bilinguals are active in parallel (2017)](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen et al.: bilingualism and executive functioning, 152 studies: Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [FTC v. Lumos Labs (Lumosity): $50M judgment, $2M paid, for deceptive advertising (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Back to Blog',
    tryDaily: 'Daily Challenge',
    practice: 'Practice',
  },
  he: {
    title: 'המדע מאחורי משחקי מילים: מה באמת קורה במוח שלכם',
    subtitle: 'סריקות fMRI, שערורייה של 50 מיליון דולר, ולמה ייתכן שסבתא שלכם צודקת עם התשבצים שלה.',
    category: 'מדע',
    readTime: 'זמן קריאה: 9 דקות',
    authorName: 'אוהד פישר',
    authorBio: 'מייסד LexiClash. כותב על משחקי מילים, אוצר מילים ולימוד שפות.',
    sections: [
      {
        content: `דמיינו לוח אותיות של 4x4. אתם בטוחים שמסתתרת בו מילה של שבע אותיות. הקפה כבר התקרר, את אותה פינה קראתם עשר פעמים, ואז היא פתאום שם: מתפתלת לאורך הלוח, כאילו חיכתה לכם כל הזמן.

מה קורה בראש בזמן החיפוש הזה? חוקרים יודעים לא מעט על הדרך שבה המוח מטפל במילים, על איך הוא מחזיק כמה אותיות בזיכרון ועל מה שקורה כשמשימה נעשית קשה יותר. מחקרי סריקה על משחקי מילים עצמם קשה הרבה יותר למצוא. אני מצאתי מעט מאוד.

בכתבה הזאת אעבור על המחקרים הקרובים ביותר לנושא, ואגיד בכל פעם מה נבדק ומה לא. אספר גם על חברה שהבטיחה יותר ממה שהמדע תמך בו, כי בתחום הזה כדאי לדעת להבדיל בין מחקר לפרסומת.`,
      },
      {
        title: 'מה fMRI יכול לספר על משחקי מילים, ומה לא',
        content: `מכונת fMRI היא צינור רועש וצפוף שעוקב אחרי זרימת הדם במוח. מתנדבים שוכבים בתוכה ועושים משימה קטנה, והסורק מראה אילו אזורים עסוקים מהרגיל.

המשימות האלה הן כמעט אף פעם לא משחקים. [סקירה שיטתית מ-2021 בכתב העת AIMS Neuroscience](https://doi.org/10.3934/Neuroscience.2021001) ריכזה 20 מאמרי fMRI על הקשר בין שפה לזיכרון עבודה. המשתתפים עשו משימות שפה, ואף אחד לא חיפש מילים בלוח אותיות. ובכל זאת, האזורים שחזרו שם שוב ושוב נותנים מושג על מה משחק מילים נשען:

אזור ברוקה ואזור ורניקה, שני אזורי שפה מוכרים, זוהו בעיקר עם הלולאה הפונולוגית, הקול הפנימי שחוזר על מילים כדי לא לשכוח אותן.

חלקים אחרים של הקורטקס הקדם-מצחי, שמקשרים בדרך כלל לתכנון ולשליטה בקשב.

ומבנים עמוקים במוח, ובמיוחד גרעיני הבסיס.

מחקר אחד כן הכניס שחקני מילים לסורק. הוא [השווה בין 12 מומחי סקרבל ל-12 אנשים אחרים](https://doi.org/10.1016/j.cortex.2015.03.015) בזמן שזיהו מילים. המומחים השתמשו גם באזורים שקשורים לזיכרון עבודה ולתפיסה חזותית, ולא רק באלה שקשורים למשמעות של מילים. שנים עשר איש זו קבוצה קטנה, אבל זה רמז לכך ששנים של משחק יכולות לשנות את הדרך שבה מזהים מילה.`,
      },
      {
        title: 'הלולאה הפונולוגית — למה אתם ממלמלים',
        content: `קרה לכם שהשפתיים זזו קצת באמצע משחק, או שתפסתם את עצמכם ממלמלים צירופי אותיות?

זו הלולאה הפונולוגית. אפשר לחשוב עליה כעל פתק קטן בראש: היא מחזיקה כמה צלילים או אותיות בכך שהיא חוזרת עליהם, כמו כשאתם ממלמלים מספר טלפון עד שמסיימים לחייג.

[מטא-אנליזה של 42 מחקרים מ-2019](https://doi.org/10.3389/fnhum.2019.00180) מצאה שזיכרון העבודה המילולי לא יושב רק בצד שמאל של המוח. הוא מערב את שתי האונות הקדמיות, אזורים קודקודיים בעיקר משמאל, ואת המוחון בעיקר מימין.

אתם יכולים להרגיש את הלולאה בעצמכם. שחקו סיבוב תרגול תוך כדי ספירה לאחור מ-100 בקפיצות של שבע, ושימו לב מה קורה לקול הפנימי.

אחר כך נסו סיבוב בחדר שאנשים מדברים בו. [ניסויים על רעשי רקע](https://doi.org/10.1038/s41598-025-85855-w) מראים שהם פוגעים בזיכרון לטווח קצר של רצפי מילים ואותיות, ושדיבור מפריע יותר מצלילים אחרים. אם קשה לכם לשחק בבית קפה רועש, זה כנראה חלק מהסיבה.`,
      },
      {
        title: 'כשהמוח עובר ל"מצב קשה"',
        content: `מה קורה כשמשימה נעשית קשה יותר?

אותה מטא-אנליזה בדקה גם את זה. כשאנשים היו צריכים להחזיק יותר פריטים בזיכרון המילולי, הפעילות עלתה באזורים רבים: בקורטקס הקדם-מצחי, באונה הקודקודית, באזור חזותי שנקרא הפיתול הפוזיפורמי ובחלקים של המוחון, שרובנו מכירים בהקשר של שיווי משקל.

אלה היו משימות זיכרון במעבדה ולא משחקים. סביר לנחש שמילה ארוכה ומוזרה דורשת מכם יותר ממילה של שלוש אותיות, וככה זה גם מרגיש. מילים קצרות באות כמעט לבד. כשרודפים אחרי מילה של שבע אותיות, המצח מתכווץ והגוף נשען קדימה. זה רק רושם, ואף סורק לא בדק אותו.

אם אתם נתקעים על מילים ארוכות, תנו לעצמכם פחות להחזיק בראש. התחילו משורש של שלוש אותיות, ואז בדקו מה אפשר להוסיף לפניו ואחריו.`,
      },
      {
        title: 'מודל MUC של הגורט: שלושה חלקים של שפה',
        content: `פיטר הגורט, חוקר מוח הולנדי, הציע [מודל של שפה](https://doi.org/10.3389/fpsyg.2013.00416) שנוח לי לחשוב דרכו על משחקי מילים, למרות שהוא נכתב על שפה בכלל.

הוא קורא לו MUC: זיכרון (Memory), איחוד (Unification), בקרה (Control).

זיכרון הוא המקום שממנו נשלפות מילים. אתם רואים ש, מ, ר, וצצות שמר, רשם ורמש.

איחוד הוא הרכבה של חלקים לדבר גדול יותר. בשפה רגילה זה משפט. במשחק אני חושב על זה כעל ניסיון לחבר אותיות עד שמשהו מתאים.

בקרה היא הבחירה: באיזו שפה מדברים, מה אומרים ומתי. במשחק אלה ההחלטות איפה לחפש ומתי לעזוב פינה.

ההשוואה למשחקים היא שלי ולא של הגורט, אבל היא שימושית. לא הכרתם את המילה? זה זיכרון, ואפשר ללמוד אותה. הכרתם ולא ראיתם? עבדו על החיפוש: התחילו מאות אחרת, קראו הפוך, נסו סיומות נפוצות.`,
      },
      {
        title: 'הפיל בחדר: שערוריית Lumosity',
        content: `ב-2016 קיבלה Lumosity, השם הכי גדול בתחום "אימון המוח", פסק דין של 50 מיליון דולר בתביעה של [ועדת הסחר הפדרלית בארה"ב (FTC)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program). רוב הסכום הושעה, ובסוף היא שילמה 2 מיליון דולר שנועדו להחזרים ללקוחות.

למה? כי הפרסומות שלה רמזו שהמשחקים משפרים ביצועים בעבודה ובלימודים ויכולים לעכב אובדן זיכרון ודמנציה. לפי ה-FTC, לא היה לחברה מדע שתומך בזה, והיא ניצלה את הפחד של צרכנים מירידה קוגניטיבית בגיל מבוגר.

זה הקשר חשוב לכל מה שכתוב כאן. אם מישהו אומר לכם שמשחקי מילים יעלו את ה-IQ שלכם או ימנעו אלצהיימר, או שהוא לא יודע או שהוא מנסה למכור לכם משהו.

אני לא אומר את זה. אני מספר מה חוקרים מצאו על שפה, זיכרון וחידות מילים, ועד לאן כל ממצא מגיע.`,
      },
      {
        title: 'מה המחקר בעצם מוצא',
        content: `אז מה כן יודעים?

[במחקר של אוניברסיטת אקסטר וקינגס קולג' לונדון](https://doi.org/10.1002/gps.5033) השתתפו 19,078 בני 50 עד 93. הם דיווחו באיזו תדירות הם פותרים חידות מילים ועשו מבחנים קוגניטיביים באינטרנט. מי שפתר יותר נטה להצליח יותר. לפי [ההודעה של אוניברסיטת אקסטר](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), במבחן של חשיבה דקדוקית התוצאות של חובבי החידות התאימו לאנשים צעירים מהם בכ-10 שנים, ובזיכרון לטווח קצר בכ-8 שנים.

האם החידות גרמו לזה? המחקר לא יכול לדעת. הוא בדק את כולם בנקודת זמן אחת, וייתכן שאנשים חדים פשוט אוהבים חידות.

יש גם את [ניסוי INHANCE מ-2025](https://doi.org/10.2196/75161). 92 מבוגרים בריאים בני 65 ומעלה התאמנו עשרה שבועות: חלקם בתרגילי מחשב של מהירות, וחלקם במשחקים כמו סוליטר. הוא בדק את האצטילכולין, חומר שמעביר מסרים במוח. משחקי מילים לא היו שם, אז עליהם הוא לא אומר כלום.

המסקנה הכנה שלי: אף אחד לא הראה שמשחקי מילים מגינים על המוח. אם אתם נהנים מהם, הם דרך טובה להעביר חצי שעה. ואם הזיכרון מדאיג אתכם, לכו לרופא ותשאירו את החידות בשביל הכיף.`,
      },
      {
        title: 'למה משחקי מילים שונים',
        content: `למשחקי מילים יש משהו שאין לסודוקו: החומר שאתם משחקים איתו שימושי גם מחוץ למשחק. כל מילה שלמדתם יכולה לצוץ שוב בספר, בשיחה או במייל.

אבל זה לא קורה לבד. מילה שחולפת במסך התוצאות נשכחת עד ארוחת הערב. כדי לשמור אותה, חפשו מה היא אומרת, אמרו איתה משפט, ולמחרת נסו להיזכר בה בלי להציץ.

שיטה פשוטה: בסוף כל משחק בחרו שתי מילים שלא הכרתם ורשמו אותן בפתק בטלפון. פעם בשבוע עברו על הפתק ומחקו את מה שכבר יושב טוב. שתי מילים ביום נשמע מעט, ואחרי חודש זו כבר רשימה יפה.`,
      },
      {
        title: 'הממד הרב-לשוני',
        content: `ומה קורה כשמשחקים בשפה שהיא לא שפת האם?

אצל דוברי שתי שפות [שתי השפות פעילות במקביל](https://doi.org/10.1080/14790718.2017.1423073), וחלק מהאתגר היומיומי שלהם הוא להחזיק את השפה השנייה ברקע. מי ששיחק באנגלית ומצא פתאום מילה נהדרת בעברית מכיר את זה.

האם זה הופך דוברי שתי שפות לטובים יותר בשליטה ובקשב באופן כללי? פעם אמרו את זה בביטחון. [מטא-אנליזה של 152 מחקרים מ-2018](https://doi.org/10.1037/bul0000142) לא מצאה ראיות ליתרון כזה אחרי תיקון להטיות במה שמתפרסם.

ועדיין, סיבוב בשפה שנייה הוא דרך נחמדה לפגוש מילים. התחילו ממילים קצרות של שלוש או ארבע אותיות, ואחרי הסיבוב חפשו שתיים שלא הכרתם. הניקוד יהיה נמוך יותר, וזה בסדר.`,
      },
      {
        title: 'אז... כדאי לשחק יותר?',
        content: `אני משוחד, כמובן. אני בונה משחק מילים, אז ברור איזו תשובה הייתי רוצה לתת.

מה שאפשר לומר בכנות: יש הרבה מחקר על שפה וזיכרון במוח, ומצאתי בו מעט מאוד על משחקי מילים. מבוגרים שפותרים הרבה חידות מילים נוטים להצליח יותר במבחני חשיבה, ולא ידוע אם החידות הן הסיבה. ותעשיית אימון המוח הרוויחה את הספקנות שלנו ביושר.

ומה שאני אוהב במשחקי מילים לא תלוי בכל זה. הם קשים, הם מלמדים מדי פעם מילה חדשה, והם כיפיים, במיוחד עם עוד מישהו.

אתם לא צריכים מדע כדי להצדיק משחק. כיף זה מספיק. ואם אי פעם תהיתם למה אתם ממלמלים אותיות בזמן שאתם מחפשים מילה של שבע, עכשיו יש לכם מושג די טוב.`,
      },
      {
        content: `מקורות:
- [סקירה שיטתית של מחקרי fMRI על שפה וזיכרון עבודה (Deldar ועמיתים): AIMS Neuroscience (2021)](https://doi.org/10.3934/Neuroscience.2021001)
- [מטא-אנליזה של 42 מחקרי fMRI על זיכרון עבודה מילולי (Emch ועמיתים): Frontiers in Human Neuroscience (2019)](https://doi.org/10.3389/fnhum.2019.00180)
- [מומחי סקרבל בסורק fMRI: Cortex (2015)](https://doi.org/10.1016/j.cortex.2015.03.015)
- [רעשי רקע וזיכרון לטווח קצר: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)
- [Hagoort, P. — מודל MUC (זיכרון, איחוד, בקרה): Frontiers in Psychology (2013)](https://doi.org/10.3389/fpsyg.2013.00416)
- [אוניברסיטת אקסטר וקינגס קולג' לונדון, מחקר PROTECT על חידות מילים (19,078 משתתפים): International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [אוניברסיטת אקסטר: הודעה לעיתונות על מחקר החידות (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [ניסוי INHANCE, אוניברסיטת מקגיל — אימון מהירות ואצטילכולין: JMIR Serious Games (2025)](https://doi.org/10.2196/75161)
- [Bartolotti ו-Marian: שתי השפות פעילות במקביל אצל דו-לשוניים (2017)](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen ועמיתים: דו-לשוניות ותפקודים ניהוליים, 152 מחקרים: Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [FTC נ' Lumos Labs (Lumosity) — פסק דין של 50 מיליון דולר, מתוכם שולמו 2 מיליון (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'חזרה לבלוג',
    tryDaily: 'אתגר יומי',
    practice: 'תרגול',
  },
  sv: {
    title: 'Vetenskapen bakom ordspel: Vad som faktiskt händer i din hjärna',
    subtitle: 'fMRI-skanningar, en skandal på 50 miljoner dollar, och varför din mormor kanske har rätt med sina korsord.',
    category: 'Vetenskap',
    readTime: '9 min läsning',
    authorName: 'Ohad Fisher',
    authorBio: 'Grundare av LexiClash. Skriver om ordspel, ordförråd och språkinlärning.',
    sections: [
      {
        content: `Tänk dig ett rutnät med 4x4 bokstäver. Du är säker på att det gömmer sig ett ord på sju bokstäver där någonstans. Kaffet har kallnat och du har läst samma hörn tio gånger. Så plötsligt ser du det, ett ord som slingrar sig tvärs över brädet och som har funnits där hela tiden.

Vad händer i huvudet medan du letar? Forskare vet en hel del om hur hjärnan hanterar ord, hur den håller kvar en handfull bokstäver och vad som händer när en uppgift blir svårare. Studier där man har skannat hjärnan på ordspelare är mycket svårare att hitta. Jag hittade väldigt få.

Här går jag igenom de studier som kommer närmast och säger varje gång vad som testades och vad som inte gjorde det. Jag berättar också var vetenskapen slutar och marknadsföringen börjar, för det här fältet har en rörig historia, och du förtjänar att veta om det.`,
      },
      {
        title: 'Vad fMRI kan säga om ordspel, och vad den inte kan säga',
        content: `En fMRI-maskin är ett högljutt och trångt rör som följer blodflödet i hjärnan. Frivilliga ligger där inne och gör en liten uppgift, och skannern visar vilka områden som är mer aktiva än vanligt.

Uppgifterna är nästan aldrig spel. [En systematisk översikt från 2021 i AIMS Neuroscience](https://doi.org/10.3934/Neuroscience.2021001) samlade 20 fMRI-artiklar om hur språk och arbetsminne hänger ihop. Deltagarna gjorde språkuppgifter, och ingen letade ord i ett bokstavsrutnät. Ändå ger de områden som återkom en rimlig bild av vad ett ordspel lutar sig mot:

Brocas och Wernickes områden, två klassiska språkområden, pekades ut som den fonologiska loopens främsta hemvist. Loopen är den inre röst som säger "GRATI? Nej. GRATIS? Ja!"

Andra delar av prefrontala cortex, som brukar förknippas med planering och med att hålla uppmärksamheten där man vill ha den.

Strukturer djupt inne i hjärnan, framför allt de basala ganglierna.

En studie har faktiskt lagt ordspelare i en skanner. Den [jämförde 12 Scrabble-experter med 12 andra personer](https://doi.org/10.1016/j.cortex.2015.03.015) medan de gjorde en uppgift där de skulle känna igen ord. Experterna använde också områden som hör till arbetsminnet och till att tolka det man ser, alltså områden som vanligtvis inte kopplas till ordens betydelse.

Tolv personer är en liten grupp, men resultatet tyder på att åratal av spelande kan förändra hur man går till väga för att känna igen ett ord.

Det är värt att komma ihåg vad sådana bilder visar. Att ett område är aktivt betyder att det arbetar med uppgiften. Det betyder inte att området blir starkare, och inte heller att du blir smartare.`,
      },
      {
        title: 'Den fonologiska loopen (eller: Varför du mumlar för dig själv)',
        content: `Har du märkt att läpparna rör sig lite när du verkligen koncentrerar dig på ett ordspel? Eller kommit på dig själv med att mumla bokstavskombinationer?

Det är din fonologiska loop som jobbar. Man kan se den som en liten minneslapp i huvudet. Den håller kvar några ljud eller bokstäver genom att upprepa dem, ungefär som när du mumlar ett telefonnummer tills du har slagit det.

[En metaanalys av 42 studier](https://doi.org/10.3389/fnhum.2019.00180) i Frontiers in Human Neuroscience (2019) visade att det verbala arbetsminnet inte bara sitter i vänster hjärnhalva. Det engagerar båda pannloberna, områden i hjässloben främst på vänster sida och lillhjärnan främst på höger sida.

Du kan känna av loopen själv. Spela en övningsomgång medan du räknar baklänges från 100 med sju i taget, och lägg märke till vad som händer med din inre röst. Det brukar bli trångt där inne.

Prova sedan en omgång i ett rum där folk pratar. [Experiment med bakgrundsljud](https://doi.org/10.1038/s41598-025-85855-w) visar att ljudet stör korttidsminnet för följder av ord och bokstäver, och att tal stör mer än andra ljud. Om ett stimmigt kafé verkar förstöra dina poäng är det troligen en del av förklaringen.

Det går att göra något åt det. Spela i ett tyst rum när det är viktigt för dig, eller byt podden mot musik utan sång. Skriv ner halva ord på ett papper om spelet tillåter det, så slipper du hålla dem i huvudet. Och mumla gärna. Det ser lite konstigt ut på bussen, men det är ett helt rimligt sätt att hålla ordning på bokstäverna.`,
      },
      {
        title: 'När din hjärna går till "svårt läge"',
        content: `Vad händer när en uppgift blir svårare?

Samma metaanalys tittade på det också. När folk behövde hålla mer i det verbala minnet ökade aktiviteten i en rad områden: prefrontala cortex, hjässloben, ett synområde som heter gyrus fusiformis och delar av lillhjärnan, som de flesta av oss förknippar med balans och koordination.

Det var minnesuppgifter i ett labb och inga spel. Det är ändå rimligt att gissa att ett långt och krångligt ord kräver mer av dig än KAT.

Så känns det i alla fall. Ord på tre eller fyra bokstäver kommer nästan av sig själva. Det är till och med avkopplande. Men när du jagar ett ord på sju bokstäver spänns pannan och du lutar dig framåt, ungefär som när en promenad övergår i en sprint. Det är bara ett intryck, och ingen skanner har kontrollerat det.

Fastnar du ofta på de långa orden? Försök hålla mindre i huvudet på en gång. Börja med en kort stam som du redan har hittat och fråga vad som går att sätta före eller efter. Av SPEL blir det SPELA, SPELAR och SPELARE. Då bygger du ordet bit för bit och slipper gissa hela på en gång.`,
      },
      {
        title: 'Hagoorts MUC-modell: språkets tre delar',
        content: `Peter Hagoort, en nederländsk hjärnforskare, har föreslagit [en modell för hur hjärnan hanterar språk](https://doi.org/10.3389/fpsyg.2013.00416). Den handlar om språk i allmänhet, men jag tycker att den är praktisk att tänka med när man spelar ordspel.

Han kallar den MUC: minne (Memory), sammanfogning (Unification) och kontroll (Control).

Minnet är förrådet där orden finns. Du ser K, A, R, T och A, och fram kommer KARTA, KARAT, RAKA och RAKT.

Sammanfogningen sätter ihop delar till något större. I vanligt språk blir det en mening. I ett spel tänker jag på det som att pröva bokstäver och orddelar mot varandra tills något passar.

Kontrollen handlar om att välja: vilket språk du använder, vad du ska säga och när det är din tur. I ett spel motsvarar det var du letar, vilket spår du följer och när du ger upp ett hörn.

Jämförelsen med spel är min egen och inte Hagoorts. Men den är användbar, för den hjälper dig att se vad som gick fel efter en omgång.

Kunde du inte ordet? Då är det en fråga om minne, och ordet går att lära sig. Slå upp det och använd det i en mening.

Kunde du ordet men såg det aldrig? Då är det sökandet du ska öva på. Börja från en annan bokstav, läs baklänges eller leta efter vanliga ändelser.

Såg du ordet för sent? Bestäm i förväg hur länge du stannar i ett hörn innan du går vidare.`,
      },
      {
        title: 'Elefanten i rummet: Lumosity-skandalen',
        content: `Okej. Dags att prata om det obekväma.

2016 fick Lumosity, det största namnet inom "hjärnträning", en dom på 50 miljoner dollar från Federal Trade Commission (FTC). Femtio. Miljoner. Dollar. Med hänvisning till företagets ekonomi slapp Lumosity betala det mesta av beloppet. Till slut betalade företaget 2 miljoner dollar, avsedda som ersättning till kunderna.

Varför? Företaget hade hävdat att spelen kunde ge bättre resultat i skolan, på jobbet och i idrott, fördröja åldersrelaterad kognitiv nedgång och skydda mot demens och Alzheimers sjukdom. Det hävdade också att de kunde minska kognitiva besvär kopplade till bland annat stroke, traumatisk hjärnskada, PTSD och adhd.

Enligt FTC hade Lumosity "utnyttjat konsumenternas rädsla för åldersrelaterad kognitiv nedgång". Forskningen som skulle stödja reklamen fanns inte, menade myndigheten.

Det är bra att ha i bakhuvudet när du läser resten. Hjärnträningsindustrin har ett trovärdighetsproblem. Alltför många företag har sålt vaga löften om "neuroplasticitet" och "kognitiv förbättring" utan forskning som stöder dem.

Så låt mig vara riktigt tydlig: jag säger INTE att ordspel kommer att göra dig smartare, förebygga Alzheimers eller höja din IQ. Den som säger det till dig är antingen oinformerad eller försöker sälja något.

Det jag kan berätta är vad forskare har funnit om språk, minne och ordpussel, och hur långt varje resultat räcker.`,
      },
      {
        title: 'Vad forskningen faktiskt visar (ärligt)',
        content: `Med det förbehållet på plats, här är vad vi kan säga.

[PROTECT-studien](https://doi.org/10.1002/gps.5033) från University of Exeter och King's College London (2019) omfattade 19 078 personer mellan 50 och 93 år. De fick berätta hur ofta de löste ordpussel och gjorde sedan kognitiva tester på nätet. De som löste pussel oftare fick i regel bättre resultat. Enligt [universitetets pressmeddelande](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html) låg pussellösarna på ett test i grammatiskt resonerande i nivå med personer som var ungefär tio år yngre, och på korttidsminne ungefär åtta år yngre.

Nu ett stort förbehåll: studien visar ett samband. Den bevisar inte att pusslen orsakade de bättre resultaten. Kanske tycker personer som redan är kvicka i tanken helt enkelt bättre om ordpussel. Hönan eller ägget.

Den var också en ögonblicksbild. Alla fick frågorna vid ett tillfälle, så studien kan inte visa hur någon förändrades med åren. Forskarna skriver själva att det är en uppgift för framtida studier.

Sedan finns [INHANCE-studien från 2025](https://doi.org/10.2196/75161), där 92 friska personer som var 65 år eller äldre deltog. Under tio veckor gjorde en del av dem datorövningar som tränar snabbhet, medan andra spelade spel som patiens. Forskarna var intresserade av acetylkolin, en signalsubstans i hjärnan. Övningarna var inga ordspel, så om ordspel säger studien ingenting.

Ingen av studierna säger alltså "spela ordspel så förbättras din hjärna".

Min egen uppfattning, för vad den är värd: ingen har visat att ordspel skyddar hjärnan, och ingen har heller visat att de är slöseri med tid. För en hobby räcker en enklare fråga. Är det här ett bra sätt att använda en halvtimme? Tycker du om det är svaret ja. Är du orolig för ditt minne ska du prata med en läkare och behålla pusslen för nöjes skull.`,
      },
      {
        title: 'Varför ordspel är annorlunda än andra hjärnspel',
        content: `Ordspel har något som Sudoku saknar: materialet du spelar med går att använda utanför spelet. Ett ord du lär dig kan dyka upp igen i en bok, i ett samtal eller i ett mejl.

Det händer dock inte av sig självt. Ett ord som blinkar förbi på resultatskärmen är glömt före middagen. Vill du behålla det kan du göra så här:

Slå upp vad det betyder direkt efter omgången.

Säg en mening med det, gärna en fånig. Fåniga meningar är roligare att komma ihåg.

Försök plocka fram ordet ur minnet nästa dag innan du tittar på lappen.

Välj högst två ord per omgång. Två blir av, tjugo blir en läxa som ingen gör.

Ta ordet "galanteri", som betyder utsökt artighet. Säg "han höll upp dörren med överdrivet galanteri" högt en gång, och känn efter på fredag om ordet sitter kvar. Gör det inte det är det bara att slå upp det igen.

Den andra skillnaden är att ord är lätta att dela. Det är svårt att berätta om en lyckad Sudoku-ruta vid middagsbordet. Ett märkligt ord kan däremot hålla igång ett samtal en bra stund, särskilt om någon vid bordet vägrar tro att det finns.`,
      },
      {
        title: 'Den flerspråkiga dimensionen',
        content: `Vad händer när du spelar på ett språk som inte är ditt modersmål?

Hos tvåspråkiga är [båda språken aktiva samtidigt](https://doi.org/10.1080/14790718.2017.1423073), och att hålla det ena i schack är en av de stora utmaningarna i vardagen. Den som har spelat på engelska känner igen det. Man hittar ett underbart ord på sex bokstäver, och sedan visar det sig att det är svenska.

Gör det tvåspråkiga bättre på uppmärksamhet och självkontroll i allmänhet? Det sa man länge med stor säkerhet. Sedan kom [en metaanalys från 2018 av 152 studier](https://doi.org/10.1037/bul0000142), och den fann inga belägg för någon sådan fördel när man hade korrigerat för snedvridning i det som publiceras.

Så jag lovar inget om hjärnan här heller. Men ordspel på ditt andra eller tredje språk är ett trevligt sätt att hålla det levande, och det känns inte som läxor.

Börja med korta ord på tre eller fyra bokstäver. Räkna med lägre poäng än du är van vid. Slå upp ett par av orden du missade, och spela gärna mot någon som har språket som modersmål och kan förklara varför ditt fina ord inte finns.

LexiClash finns på svenska, engelska, hebreiska, japanska, spanska och ryska, så det är bara att välja.`,
      },
      {
        title: 'Så... borde du spela mer ordspel?',
        content: `Jag är uppenbart partisk. Jag bygger ett ordspel, så det är klart att jag helst vill svara ja.

Men här är min ärliga bedömning:

Det finns mycket hjärnforskning om språk och minne. Att hantera ord engagerar många delar av hjärnan, och svårare verbala uppgifter engagerar fler. Om just ordspel hittade jag väldigt lite.

Nyttan är inte bevisad. Äldre som ofta löser ordpussel brukar få bättre resultat på kognitiva tester, men vi vet inte om pusslen är orsaken.

Hjärnträningsindustrin har förtjänat sin skepticism. Efter Lumositys 50-miljonerlektion borde vi alla vara försiktiga med stora löften. "Hjärnträning" är i första hand ett ord från reklamen.

Det jag alltid kommer tillbaka till är att ordspel förenar flera saker jag gillar. De är kluriga, de lär mig ett ord då och då, de är roliga, och de är sociala om man spelar med någon.

Du behöver inte rättfärdiga ordspel med neurovetenskap. Att de är roliga räcker. Men om du någon gång har undrat varför du mumlar bokstäver medan du jagar det där sjubokstavsordet har du nu en ganska god idé.

Och nu får det räcka med läsning om ordspel. Det är roligare att spela dem.`,
      },
      {
        content: `Källor:
- [Systematisk genomgång av fMRI-studier om språk och arbetsminne (Deldar m.fl.): AIMS Neuroscience (2021)](https://doi.org/10.3934/Neuroscience.2021001)
- [Metaanalys av 42 fMRI-studier om verbalt arbetsminne (Emch m.fl.): Frontiers in Human Neuroscience (2019)](https://doi.org/10.3389/fnhum.2019.00180)
- [Scrabble-experter i fMRI-skanner: Cortex (2015)](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Bakgrundsljud och korttidsminne för ord och bokstäver: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)
- [Hagoort, P. — MUC-modellen (Memory, Unification, Control): Frontiers in Psychology (2013)](https://doi.org/10.3389/fpsyg.2013.00416)
- [University of Exeter & King's College London — PROTECT-studien om ordpussel (19 078 deltagare): International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [University of Exeter: pressmeddelande om pusselstudien (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [INHANCE-studien, McGill University — Snabbhetsträning och acetylkolin: JMIR Serious Games (2025)](https://doi.org/10.2196/75161)
- [Bartolotti och Marian: tvåspråkigas båda språk är aktiva samtidigt (2017)](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen m.fl.: tvåspråkighet och exekutiva funktioner, 152 studier: Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [FTC v. Lumos Labs (Lumosity) — dom på 50 miljoner dollar, varav 2 miljoner betalades, för vilseledande reklam (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Tillbaka till Bloggen',
    tryDaily: 'Dagens Utmaning',
    practice: 'Öva',
  },
  ja: {
    title: 'ワードゲームの科学：あなたの脳で本当に起きていること',
    subtitle: 'fMRIスキャン、5000万ドルのスキャンダル、そしておばあちゃんのクロスワードパズルが正しかったかもしれない理由。',
    category: '科学',
    readTime: '読了時間：9分',
    authorName: 'Ohad Fisher',
    authorBio: 'LexiClashの創設者。ワードゲーム、語彙、言語学習について書いています。',
    sections: [
      {
        content: `4x4の文字グリッドを思い浮かべてください。この中に7文字の単語が隠れているはずだ、とあなたは確信しています。コーヒーはもう冷めました。同じ隅を何度も読み返しました。そしてある瞬間、ボードの上をくねくねと進む一つの単語が目に飛び込んできます。最初からずっと、そこにあったのです。

探しているあいだ、頭の中では何が起きているのでしょう。脳が言葉をどう扱うのか、いくつかの文字をどうやって覚えておくのか、課題が難しくなると何が変わるのか。こうしたことは、かなり研究されています。一方、ワードゲームで遊ぶ人の脳を調べた研究は、ずっと見つけにくいのです。私が見つけたのは、ごくわずかでした。

この記事では、一番近いところを調べた研究を紹介し、そのたびに「何を調べたのか」「何は調べていないのか」を書きます。科学が終わって宣伝が始まる場所もはっきり伝えます。この分野には少々ややこしい歴史があり、皆さんにはそれを知る権利があります。`,
      },
      {
        title: 'fMRIからわかること、わからないこと',
        content: `fMRI装置は、脳の血流の変化を追う、うるさくて狭い筒です。ボランティアがその中に横たわって小さな課題をこなすと、いつもより忙しく働いている領域が画像に表れます。

その課題がゲームであることは、ほとんどありません。[AIMS Neuroscienceに載った2021年の系統的レビュー](https://doi.org/10.3934/Neuroscience.2021001)は、言語とワーキングメモリの関係を調べたfMRIの論文20本をまとめたものです。参加者がしたのは言語の課題で、文字グリッドから単語を探した人はいません。それでも、繰り返し名前が挙がった領域からは、ワードゲームが何に支えられているかをある程度推測できます。

ブローカ野とウェルニッケ野。どちらもよく知られた言語の領域で、「音韻ループ」の中心とされました。「GRATって単語？違う。GREAT？そう！」とつぶやく、あの頭の中の声のことです。

前頭前皮質のほかの部分。計画を立てたり、注意を向けたい場所に保ったりする働きと結びつけられることが多い領域です。

脳の奥にある構造。特に大脳基底核です。

ワードゲームのプレイヤーを実際に装置に入れた研究も一つあります。[スクラブルの上級者12人と、そうでない12人を比べたもの](https://doi.org/10.1016/j.cortex.2015.03.015)で、参加者は単語を見分ける課題をしました。上級者は、ワーキングメモリや視覚に関わる領域も使っていました。ふつうは単語の意味を引き出す働きと結びつけられない領域です。

12人というのは小さな集団です。とはいえ、何年も遊び続けると単語の見分け方そのものが変わる可能性を示しています。

こうした画像の見方には注意が必要です。ある領域が活動しているというのは、その課題に参加しているという意味です。その領域が鍛えられているとか、頭が良くなっているという意味ではありません。`,
      },
      {
        title: '音韻ループ（または：なぜブツブツ独り言を言うのか）',
        content: `ワードゲームに集中していて、唇が少し動いていたことはありませんか。文字の組み合わせを小声でつぶやいている自分に気づいたことは？

それは音韻ループが働いているしるしです。頭の中の小さなメモ用紙だと思ってください。いくつかの音や文字を、繰り返すことで覚えておきます。電話番号をかけ終わるまで口の中で唱えているときと同じです。

Frontiers in Human Neuroscienceに載った[42件の研究のメタ分析（2019年）](https://doi.org/10.3389/fnhum.2019.00180)によると、言葉のワーキングメモリは左脳だけで働くわけではありません。左右両方の前頭葉、主に左側の頭頂葉、主に右側の小脳が関わっています。

音韻ループは、自分でも感じ取れます。100から7ずつ引き算をしながら、練習ラウンドを一度やってみてください。頭の中の声がどうなるか、観察してみましょう。たいてい、かなりの渋滞になります。

次に、人が話している部屋で遊んでみてください。[背景音の実験](https://doi.org/10.1038/s41598-025-85855-w)では、関係のない音が単語や文字の並びの短期記憶を妨げること、そして話し声はほかの音より大きく妨げることが示されています。にぎやかなカフェでスコアが伸びないと感じるなら、これが理由の一つかもしれません。

対策はあります。大事な勝負のときは静かな場所を選ぶ。ポッドキャストを歌のない音楽に替える。ルール上問題がなければ、途中まで思いついた単語を紙に書いて、頭の中の荷物を減らす。そして、遠慮なくつぶやく。電車の中では少し怪しく見えますが、文字を整理する方法としては理にかなっています。`,
      },
      {
        title: '脳が「ハードモード」に入るとき',
        content: `課題が難しくなると、何が起きるのでしょうか。

先ほどのメタ分析は、この点も調べています。言葉として覚えておく量が増えると、多くの領域で活動が高まりました。前頭前皮質、頭頂葉、紡錘状回という視覚に関わる領域、そして小脳の一部です。小脳といえば、バランスや体の動きの調整で知られていますね。

これは実験室での記憶の課題で、ゲームではありません。それでも、長くて珍しい単語のほうが「ねこ」より手間がかかると考えるのは自然でしょう。

少なくとも、感覚としてはそうです。3文字や4文字の単語は、ほとんど自動的に見つかります。リラックスさえします。ところが7文字の単語を追いかけていると、額に力が入り、前のめりになります。散歩が全力疾走に変わったような感じです。ただし、これは私の印象にすぎません。装置で確かめたわけではないのです。

長い単語でいつも行き詰まる人は、一度に抱える量を減らしてみてください。すでに見つけた短い単語から始めて、前や後ろに何を足せるかを考えます。「はな」が見つかったら「はなび」「はなみ」「はなたば」を探す。丸ごと当てようとするより、少しずつ組み立てるほうが楽です。`,
      },
      {
        title: 'ハゴートのMUCモデル：言語の3つの部分',
        content: `オランダの神経科学者ピーター・ハゴートは、[脳が言語を扱う仕組みのモデル](https://doi.org/10.3389/fpsyg.2013.00416)を提案しました。言語全般についてのモデルですが、ワードゲームを考えるときにも便利です。

名前はMUC。記憶（Memory）、統合（Unification）、制御（Control）の頭文字です。

記憶は、単語がしまわれている倉庫です。「か」「さ」「い」という文字を見ると、「かさ」「いか」「さい」「かい」が出てきます。

統合は、部品を組み合わせてもっと大きなものを作る働きです。ふだんの言葉なら、文を作ることにあたります。ゲームでは、文字や単語のかけらを当てはめながら、ぴったり合うものを探す作業だと私は考えています。

制御は、選ぶことに関わります。どの言語を使うか、何を言うか、いつ話し始めるか。ゲームなら、どこを探すか、どの手がかりを追うか、いつその隅をあきらめるか、といった判断です。

ゲームへの当てはめは私の考えで、ハゴートのものではありません。でも、ラウンドのあとで何がうまくいかなかったのかを整理するのに役立ちます。

その単語を知らなかった？それは記憶の問題なので、覚えれば解決します。意味を調べて、例文を一つ作ってみましょう。

知っていたのに見えなかった？それなら探し方の練習です。別の文字から始める、逆から読む、よくある語尾を試す。

見つけるのが遅すぎた？一つの隅に何秒かけるかを、先に決めておきましょう。`,
      },
      {
        title: '避けて通れない話：Lumosityスキャンダル',
        content: `ここで、あまり気持ちのよくない話をしなければなりません。

2016年、Lumosity――「脳トレ」の最大手――は連邦取引委員会（FTC）から5000万ドルの支払い命令を受けました。5000万ドルです。ただし会社の財務状況を理由に大半は猶予され、実際に支払ったのは消費者への返金にあてる200万ドルでした。

なぜか？同社が、ゲームをすれば学校や仕事、スポーツでの成績が上がり、加齢に伴う認知機能の低下を遅らせ、認知症やアルツハイマー病から守ることができる、と宣伝していたからです。脳卒中、外傷性脳損傷、PTSD、ADHDなどに伴う認知機能の障害を軽くできる、ともうたっていました。

FTCは、Lumosityが「加齢に伴う認知機能低下に対する消費者の恐怖につけ込み」、ゲームで記憶力の低下や認知症を防げるかのように宣伝していた、と指摘しました。広告を裏付ける科学的根拠を同社は持っていなかった、というのがFTCの主張です。

これは私が皆さんに伝えていることすべてにとって重要な文脈です。脳トレ産業には信頼性の問題があります。あまりにも多くの企業が「神経可塑性」や「認知機能向上」について、裏付ける研究なしに曖昧な約束を売ってきました。

だからはっきりさせます：ワードゲームがあなたを賢くする、アルツハイマーを予防する、IQを上げるとは言っていません。そう言う人は、情報不足か何かを売ろうとしているかのどちらかです。

私にお伝えできるのは、言語、記憶、ワードパズルについて研究者が何を見つけたのか、そしてそれぞれの結果がどこまで言えるのかです。`,
      },
      {
        title: '研究が実際に示していること（正直に）',
        content: `その注意書きを置いたうえで、言えることを整理します。

エクセター大学とキングス・カレッジ・ロンドンの[PROTECT研究（2019年）](https://doi.org/10.1002/gps.5033)には、50〜93歳の19,078人が参加しました。ワードパズルを解く頻度を答え、オンラインで認知テストを受けてもらったものです。パズルをよく解く人ほど、成績が良い傾向がありました。[大学の発表](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)によると、パズル好きの人の成績は、文法的推論のテストでは約10歳、短期記憶では約8歳若い人と同じくらいでした。

ここで大きな注意点です。この研究が示したのは関連です。パズルのおかげで成績が上がったと証明したわけではありません。もともと頭の回転が速い人が、パズルを好きになりやすいだけかもしれません。鶏が先か、卵が先か。

しかも、これはある時点の記録です。全員に一度だけ尋ねた結果なので、年月とともに誰がどう変わったかはわかりません。著者たち自身が、それは今後の研究の課題だと書いています。

もう一つ、[2025年のINHANCE試験](https://doi.org/10.2196/75161)があります。65歳以上の健康な92人が10週間、処理速度を鍛えるコンピューター課題か、ソリティアのようなゲームのどちらかに取り組みました。研究者が注目したのは、脳の中で信号を伝えるアセチルコリンという物質です。使われた課題はワードゲームではないので、ワードゲームについては何も言えません。

つまり、どちらの研究も「ワードゲームをすれば脳が良くなる」とは言っていません。

個人的な見解を述べます。ワードゲームが脳を守ると示した人はいません。時間の無駄だと示した人もいません。趣味なら、もっと簡単な問いで十分だと思います。これは30分の良い使い方だろうか。楽しいなら、答えは「はい」です。記憶力が心配な人は医師に相談して、パズルは楽しみのために取っておいてください。`,
      },
      {
        title: 'ワードゲームが他の脳ゲームと違う理由',
        content: `ワードゲームには、数独にはないものがあります。扱っている材料が、ゲームの外でも使えるのです。覚えた単語は、本や会話やメールの中でまた出てくるかもしれません。

ただし、自然に身につくわけではありません。結果画面を流れていった単語は、夕食のころには忘れています。残しておきたいなら、こんな方法があります。

ラウンドが終わったら、すぐに意味を調べる。

その単語で文を一つ作る。ばかばかしい文のほうが、思い出すのも楽しくなります。

翌日、メモを見る前に思い出してみる。

1ラウンドにつき、多くても2語にする。2語なら続きますが、20語だと誰もやらない宿題になります。

たとえば「韜晦（とうかい）」。自分の才能や本心を隠すことを表す言葉です。「彼はいつも冗談で韜晦する」と一度声に出して言ってみて、金曜日にまだ覚えているか確かめてみましょう。忘れていたら、もう一度調べればいいだけです。

もう一つの違いは、言葉は人と分け合いやすいことです。数独のマスがうまく埋まった話を食卓で語るのは難しいでしょう。でも珍しい単語なら、しばらく会話が続きます。「そんな言葉はない」と言い張る人がいれば、なおさらです。

グループで遊ぶのにも向いています。同じグリッドを囲んでも、見えるものは人によって違います。料理が好きな人は「なべ」を、山が好きな人は「みね」を見つけます。最後に答えを見せ合う時間が、私は一番好きです。`,
      },
      {
        title: '母語ではない言語で遊ぶ',
        content: `では、ふだん使わない言語で遊ぶと、どうなるのでしょうか。

2つの言語を話す人の頭の中では、[両方の言語が同時に働いています](https://doi.org/10.1080/14790718.2017.1423073)。使わないほうを抑えておくのは、毎日の大きな課題の一つです。英語で遊んだことがある人なら、覚えがあるかもしれません。見事な単語を見つけたと思ったら、ローマ字で書いた日本語だった、というような瞬間です。

では、バイリンガルの人は注意力や自制心が全般的に高くなるのでしょうか。以前は自信たっぷりにそう言われていました。ところが、[152件の研究をまとめた2018年のメタ分析](https://doi.org/10.1037/bul0000142)では、発表される結果の偏りを補正すると、そうした優位性の証拠は残りませんでした。

ですから、ここでも脳についての約束はしません。それでも、第二言語や第三言語でワードゲームをするのは、その言語に触れ続ける楽しい方法です。宿題のような感じもしません。

まずは3文字か4文字の短い単語から始めましょう。スコアはいつもより低くて当たり前です。見逃した単語を2つほど調べてみてください。その言語を母語とする人と遊べるなら、自信満々で出した単語がなぜ存在しないのかを教えてもらえます。

LexiClashは日本語、英語、ヘブライ語、スウェーデン語、スペイン語、ロシア語で遊べます。気になる言語を選んでみてください。`,
      },
      {
        title: 'それで…もっとワードゲームをすべき？',
        content: `もちろん、私は公平な立場ではありません。ワードゲームを作っているので、答えが「はい」であってほしいと思っています。

それでも、誇大宣伝を削ぎ落とした評価はこうです。

言語と記憶については、脳の研究がたくさんあります。言葉を扱うときには脳の多くの部分が関わり、難しい課題ではさらに多くの部分が関わります。ワードゲームで遊ぶ人の脳を調べた研究は、ほとんど見つかりませんでした。

効果は証明されていません。ワードパズルをよく解く高齢の人は認知テストの成績が良い傾向にありますが、パズルが原因かどうかはわかっていません。

脳トレ産業が疑いの目で見られるのは、自業自得です。Lumosityの5000万ドルの教訓のあとでは、大きな約束には用心したほうがいいでしょう。「脳トレ」は、何よりもまず広告の言葉です。

それでも私がワードゲームに戻ってくるのは、好きなものがいくつも重なっているからです。難しくて、ときどき新しい言葉を教えてくれて、楽しい。誰かと一緒なら、にぎやかな時間にもなります。

神経科学でワードゲームを正当化する必要はありません。楽しければ十分です。でも、7文字の単語を追いかけながらなぜ文字をつぶやいてしまうのか、不思議に思ったことがあるなら、今はだいたいの見当がついたはずです。

ワードゲームの話を読むのはこのくらいにして、そろそろ遊びましょう。そのほうがずっと楽しいですから。`,
      },
      {
        content: `出典：
- [言語とワーキングメモリに関するfMRI研究の系統的レビュー（Deldarら）：AIMS Neuroscience（2021年）](https://doi.org/10.3934/Neuroscience.2021001)
- [言語ワーキングメモリに関する42件のfMRI研究のメタ分析（Emchら）：Frontiers in Human Neuroscience（2019年）](https://doi.org/10.3389/fnhum.2019.00180)
- [fMRI装置に入ったスクラブル上級者：Cortex（2015年）](https://doi.org/10.1016/j.cortex.2015.03.015)
- [背景音と言葉の並びの短期記憶：Scientific Reports（2025年）](https://doi.org/10.1038/s41598-025-85855-w)
- [Hagoort, P. — MUC（記憶・統合・制御）モデル：Frontiers in Psychology（2013年）](https://doi.org/10.3389/fpsyg.2013.00416)
- [エクセター大学＆キングス・カレッジ・ロンドン — ワードパズルに関するPROTECT研究（19,078人）：International Journal of Geriatric Psychiatry（2019年）](https://doi.org/10.1002/gps.5033)
- [エクセター大学：パズル研究のプレスリリース（2019年）](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [INHANCE試験、マクギル大学 — 処理速度トレーニングとアセチルコリン：JMIR Serious Games（2025年）](https://doi.org/10.2196/75161)
- [BartolottiとMarian：バイリンガルの2つの言語は同時に働く（2017年）](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonenら：バイリンガリズムと実行機能、152件の研究：Psychological Bulletin（2018年）](https://doi.org/10.1037/bul0000142)
- [FTC対Lumos Labs（Lumosity）— 欺瞞的広告に対する5000万ドルの支払い命令、うち200万ドルを支払い（2016年）](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'ブログに戻る',
    tryDaily: 'デイリーチャレンジ',
    practice: '練習',
  },
  ru: {
    title: 'Наука о словесных играх: что на самом деле происходит в твоём мозге',
    subtitle: 'Снимки фМРТ, скандал на 50 миллионов долларов и почему твоя бабушка может быть права со своими кроссвордами.',
    category: 'Наука',
    readTime: '7 мин чтения',
    authorName: 'Ohad Fisher',
    authorBio: 'Основатель LexiClash. Пишет о словесных играх, словарном запасе и изучении языков.',
    sections: [
      {
        content: `Представь сетку букв 4x4. Где-то в ней прячется слово из семи букв. Кофе давно остыл, один и тот же угол прочитан раз десять. И вдруг слово находится: оно петляет через всю доску и было там с самого начала.

Что происходит в голове, пока ты ищешь? Учёные неплохо знают, как мозг работает со словами, как удерживает несколько букв в памяти и что меняется, когда задача усложняется. А вот исследований, где сканировали мозг игроков в слова, найти гораздо труднее. Мне попалось совсем немного.

Здесь я расскажу об исследованиях, которые подходят к теме ближе всего, и каждый раз буду говорить, что проверяли, а что нет. И покажу, где заканчивается наука и начинается реклама. У этой области серьёзные проблемы с репутацией, и ты имеешь право это знать.`,
      },
      {
        title: 'Что фМРТ может рассказать о словесных играх, а что нет',
        content: `Аппарат фМРТ — это громкая и тесная труба, которая следит за кровотоком в мозге. Добровольцы лежат внутри и выполняют небольшое задание, а сканер показывает, какие области заняты сильнее обычного.

Играми эти задания почти никогда не бывают. [Систематический обзор 2021 года в AIMS Neuroscience](https://doi.org/10.3934/Neuroscience.2021001) собрал 20 статей о том, как связаны язык и рабочая память. Участники выполняли языковые задания, и никто не искал слова в сетке букв. Но области, которые повторялись из работы в работу, дают представление о том, на что опирается словесная игра:

Области Брока и Вернике, две классические языковые зоны. Их назвали главным местом фонологической петли. Так называют внутренний голос, который повторяет телефонный номер, пока ты его набираешь, или бормочет: «Стоп, это слово? Нет. А это? Да!»

Другие части префронтальной коры, которые обычно связывают с планированием и управлением вниманием.

Структуры в глубине мозга, прежде всего базальные ганглии.

Одно исследование всё-таки поместило в сканер игроков. В нём [сравнили 12 экспертов по Scrabble и 12 других людей](https://doi.org/10.1016/j.cortex.2015.03.015), пока те узнавали слова. Эксперты задействовали ещё и области, связанные с рабочей памятью и зрительным восприятием, а не только со значением слов. Двенадцать человек — маленькая группа, но похоже, что годы игры могут менять сам способ узнавать слово.

Петлю легко почувствовать самому. Сыграй тренировочный раунд, считая от 100 назад по семь, и обрати внимание, что станет с внутренним голосом. А потом сыграй там, где вокруг разговаривают. [Эксперименты с фоновыми звуками](https://doi.org/10.1038/s41598-025-85855-w) показывают, что они мешают кратковременной памяти на последовательности слов и букв, и речь мешает сильнее других звуков.`,
      },
      {
        title: 'Когда становится сложно: модель MUC Хагорта',
        content: `Что происходит, когда задание усложняется? [Метаанализ 42 исследований 2019 года](https://doi.org/10.3389/fnhum.2019.00180) изучал вербальную рабочую память, ту самую, что держит буквы в голове. Она не сидит в одном левом полушарии: работают обе лобные доли, теменные области в основном слева и мозжечок в основном справа. А когда запоминать нужно было больше, активность росла во многих областях сразу, включая префронтальную и теменную кору и части мозжечка.

Это были задания на память в лаборатории, а не игры. Разумно предположить, что длинное редкое слово требует от тебя больше, чем КОТ. Так оно и ощущается. Слова из трёх и четырёх букв приходят почти сами, а в погоне за словом из семи букв морщишь лоб и наклоняешься вперёд. Но это только впечатление, сканер его не проверял.

Питер Хагорт, нейробиолог из Нидерландов, предложил [модель языка](https://doi.org/10.3389/fpsyg.2013.00416), через которую удобно думать и о словесных играх, хотя написана она о языке вообще. Он называет её MUC: память (Memory), объединение (Unification), контроль (Control).

Память — это хранилище, откуда достаются слова. Ты видишь К, Р, А, Б, О, и всплывают КРАБ, БРАК, КОРА, БАР.

Объединение складывает части во что-то большее. В обычной речи это предложение. В игре я представляю, как буквы и куски слов примеряются друг к другу, пока что-нибудь не подойдёт.

Контроль отвечает за выбор: на каком языке говорить, что сказать и когда вступить. В игре это решения, где искать, за какой зацепкой идти и когда бросить угол.

Сравнение с играми моё, а не Хагорта. Но оно помогает понять, что пошло не так. Не знал слово? Это память, его можно выучить. Знал, но не увидел? Тренируй поиск: начни с другой буквы, читай задом наперёд, проверяй частые окончания.`,
      },
      {
        title: 'Скандал Lumosity, о котором ты должен знать',
        content: `В 2016 году Федеральная торговая комиссия вынесла против Lumosity, самого большого имени в индустрии «тренировки мозга», решение на 50 миллионов долларов. Пятьдесят. Миллионов. Долларов. Взыскание большей части суммы приостановили из-за финансового положения компании, и в итоге Lumosity выплатила 2 миллиона долларов, предназначенных для возврата денег покупателям.

Почему? Компания заявляла, что её игры улучшают результаты в школе, на работе и в спорте, отодвигают возрастное снижение когнитивных функций и защищают от деменции и болезни Альцгеймера. А ещё обещала, что они уменьшат когнитивные нарушения, связанные с инсультом, черепно-мозговой травмой, ПТСР и СДВГ.

По словам комиссии, Lumosity «наживалась на страхе потребителей перед возрастным снижением когнитивных функций» и наводила на мысль, что её игры могут отодвинуть потерю памяти и деменцию. Комиссия также заявила, что научных данных в поддержку рекламы у компании не было.

Это важный контекст для всего, что я тебе рассказываю. С доверием у индустрии «тренировки мозга» плохо. Слишком много компаний продавали расплывчатые обещания о «нейропластичности» и «улучшении когнитивных способностей» без исследований, которые бы их подтверждали.

Поэтому скажу прямо: я не обещаю, что словесные игры сделают тебя умнее, предотвратят болезнь Альцгеймера или повысят твой IQ. Тот, кто это обещает, либо не в курсе, либо пытается что-то продать.

Я могу рассказать, что учёные нашли о языке, памяти и словесных головоломках и насколько далеко идёт каждый вывод.`,
      },
      {
        title: 'Что исследования действительно показывают',
        content: `С этой оговоркой вот что можно сказать.

Вергезе и его коллеги опубликовали [известное исследование в New England Journal of Medicine](https://doi.org/10.1056/NEJMoa022252) в 2003 году: 469 человек старше 75 лет наблюдали около пяти лет (медиана). Те, кто часто читал, играл в настольные игры, музицировал или танцевал, реже заболевали деменцией, а каждый дополнительный день в неделю умственно активных занятий был связан примерно с 7% меньшим риском. Это связь. Она не показывает, что риск снизили именно хобби.

Есть и [исследование PROTECT](https://doi.org/10.1002/gps.5033) Эксетерского университета и Королевского колледжа Лондона (2019). 19 078 взрослых от 50 до 93 лет рассказали, как часто решают словесные головоломки, а затем прошли когнитивные тесты онлайн. Чем чаще люди решали головоломки, тем лучше в среднем были результаты. По [сообщению университета](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), в тесте на грамматическое мышление любители головоломок показали результат людей примерно на 10 лет моложе, а в тесте на кратковременную память примерно на 8 лет моложе.

Ни одна из этих работ не доказывает, что дело в головоломках. Может быть, сообразительным людям они просто больше нравятся. Курица или яйцо. К тому же в PROTECT всех опросили один раз, так что исследование не показывает, как кто-то менялся с годами. Авторы сами пишут, что это предстоит выяснить.

Моё честное мнение: никто не показал, что словесные игры защищают мозг, и никто не показал, что это пустая трата времени. Для хобби хватает вопроса попроще. Хорошо ли я провёл эти полчаса? Если игра тебе нравится, то да. А если беспокоит память, иди к врачу, а головоломки оставь для удовольствия.`,
      },
      {
        title: 'Почему словесные игры отличаются (и многоязычный момент)',
        content: `У словесных игр есть то, чего нет у судоку: материал, с которым ты играешь, пригодится и вне игры. Выученное слово может снова встретиться в книге, в разговоре или в письме.

Само собой это не происходит. Слово, которое мелькнуло на экране результатов, забудется к ужину. Чтобы его сохранить, посмотри значение, скажи с ним одно предложение, а на следующий день попробуй вспомнить, не подглядывая. Двух слов за раунд достаточно. Двадцать уже превращаются в домашнее задание.

Теперь о нескольких языках. Если ты говоришь на двух, [оба активны одновременно](https://doi.org/10.1080/14790718.2017.1423073), и держать второй в узде приходится каждый день. Тот, кто играл на неродном языке, это знает: находишь прекрасное слово из шести букв, а оно не из того словаря.

Становятся ли двуязычные люди от этого лучше в самоконтроле и внимании вообще? Раньше так говорили уверенно. Но [метаанализ 152 исследований 2018 года](https://doi.org/10.1037/bul0000142) не нашёл доказательств такого преимущества, когда учёл искажения в том, что публикуют.

Есть и известный вывод о деменции. Бялисток и её коллеги [изучили данные 184 пациентов с этим диагнозом](https://doi.org/10.1016/j.neuropsychologia.2006.10.009), примерно половина из них была двуязычной. У двуязычных симптомы появились примерно на четыре года позже. Разница заметная, но речь идёт о записях пациентов и о целой жизни с двумя языками. Пара раундов на испанском — совсем другое дело.

LexiClash доступен на английском, иврите, шведском, японском, испанском и русском. Если учишь один из них, попробуй сыграть на нём. Начни с коротких слов из трёх или четырёх букв и после раунда посмотри значение двух новых. Счёт будет скромным, зато встретишь слова, которых нет в учебнике.`,
      },
      {
        title: 'Стоит ли играть в словесные игры больше?',
        content: `Я, конечно, пристрастен. Я делаю словесную игру, и мне хочется ответить «да».

Но вот моя честная оценка, без шумихи:

О языке и памяти в мозге написано много исследований. Работа со словами задействует многие части мозга, а сложные вербальные задания ещё больше. Именно о словесных играх я нашёл очень мало.

Польза не доказана. Пожилые люди, которые часто решают словесные головоломки, обычно лучше проходят тесты на мышление, но неизвестно, в головоломках ли дело.

Скепсис индустрия тренировки мозга заслужила сама. После урока Lumosity на 50 миллионов долларов к громким обещаниям стоит относиться осторожно. «Тренировка мозга» — прежде всего выражение из рекламы.

Но мне нравится, сколько всего сходится в словесных играх. Они непростые, время от времени дарят новое слово, с ними весело, а если играть с кем-то, то ещё и не одиноко.

Оправдывать игру нейробиологией не нужно. Того, что тебе весело, достаточно. А если ты когда-нибудь задумывался, почему бормочешь буквы в погоне за семибуквенным словом, теперь у тебя есть неплохое объяснение.`,
      },
      {
        content: `Источники:
- [Deldar, Z. и др. «The interaction between language and working memory: a systematic review of fMRI studies in the past two decades»: AIMS Neuroscience (2021)](https://doi.org/10.3934/Neuroscience.2021001)
- [Emch, M. и др. «Neural Correlates of Verbal Working Memory: An fMRI Meta-Analysis»: Frontiers in Human Neuroscience (2019)](https://doi.org/10.3389/fnhum.2019.00180)
- [Verghese, J. et al. «Leisure Activities and the Risk of Dementia in the Elderly»: New England Journal of Medicine (2003)](https://doi.org/10.1056/NEJMoa022252), n=469, медиана наблюдения 5,1 года
- [Brooker, H. et al. Исследование PROTECT, 19 078 взрослых от 50 до 93 лет: International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [Эксетерский университет: пресс-релиз об исследовании (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Эксперты по Scrabble в сканере фМРТ: Cortex (2015)](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Фоновые звуки и кратковременная память на слова и буквы: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)
- [Hagoort, P. «MUC (Memory, Unification, Control) and beyond»: Frontiers in Psychology (2013)](https://doi.org/10.3389/fpsyg.2013.00416)
- [Bialystok, E., Craik, F. I. M., and Freedman, M. «Bilingualism as a protection against the onset of symptoms of dementia»: Neuropsychologia (2007)](https://doi.org/10.1016/j.neuropsychologia.2006.10.009), n=184
- [Bartolotti и Marian: у двуязычных оба языка активны одновременно (2017)](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen и др.: двуязычие и исполнительные функции, 152 исследования: Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [FTC v. Lumos Labs (Lumosity): решение на 50 млн долларов, выплачено 2 млн, за обманчивую рекламу (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Вернуться к блогу',
    tryDaily: 'Слово дня',
    practice: 'Практика',
  },
  es: {
    title: 'La ciencia detrás de los juegos de palabras: Qué pasa realmente en tu cerebro',
    subtitle: 'Escáneres fMRI, un escándalo de 50 millones de dólares, y por qué tu abuela quizás tenga razón con sus crucigramas.',
    category: 'Ciencia',
    readTime: '9 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Fundador de LexiClash. Escribe sobre juegos de palabras, vocabulario y aprendizaje de idiomas.',
    sections: [
      {
        content: `Imagina una cuadrícula de 4x4 letras. Sabes que esconde una palabra de siete. El café ya se enfrió y has leído la misma esquina diez veces. De pronto, ahí está: una palabra que serpentea por todo el tablero y que llevaba ahí desde el principio.

¿Qué pasa en tu cabeza mientras buscas? Los investigadores saben bastante sobre cómo maneja el cerebro las palabras, cómo retiene un puñado de letras y qué ocurre cuando una tarea se complica. Los estudios que escanean el cerebro de quienes juegan con palabras son mucho más difíciles de encontrar. Yo encontré muy pocos.

Aquí repaso los estudios que más se acercan y digo en cada caso qué se probó y qué no. También te cuento dónde termina la ciencia y empieza el marketing, porque este campo tiene una historia complicada y mereces saberlo.`,
      },
      {
        title: 'Qué puede decir la fMRI sobre los juegos de palabras, y qué no',
        content: `Una máquina de fMRI es un tubo ruidoso y estrecho que sigue el flujo de sangre en el cerebro. Los voluntarios se tumban dentro, hacen una tarea pequeña y el escáner muestra qué zonas trabajan más de lo habitual.

Esas tareas casi nunca son juegos. [Una revisión sistemática de 2021 en AIMS Neuroscience](https://doi.org/10.3934/Neuroscience.2021001) reunió 20 artículos de fMRI sobre la relación entre el lenguaje y la memoria de trabajo. Los participantes hicieron tareas de lenguaje, y nadie buscó palabras en una cuadrícula. Aun así, las zonas que se repetían dan una idea razonable de en qué se apoya un juego de palabras:

Las áreas de Broca y de Wernicke, dos zonas clásicas del lenguaje, aparecieron como la sede principal del bucle fonológico. Es esa voz interior que dice "¿GRAT? No. ¿GRATO? ¡Sí!"

Otras partes de la corteza prefrontal, que suelen relacionarse con planificar y con mantener la atención donde uno quiere.

Y estructuras profundas del cerebro, sobre todo los ganglios basales.

Hay un estudio que sí metió a jugadores en el escáner. [Comparó a 12 expertos en Scrabble con otras 12 personas](https://doi.org/10.1016/j.cortex.2015.03.015) mientras reconocían palabras. Los expertos usaron también zonas ligadas a la memoria de trabajo y a la percepción visual, que normalmente no se asocian con llegar al significado de una palabra.

Doce personas son un grupo pequeño, pero el resultado sugiere que años de juego pueden cambiar la manera de reconocer una palabra.

Conviene recordar qué enseñan esas imágenes. Que una zona esté activa quiere decir que participa en la tarea. No quiere decir que se esté fortaleciendo, ni que tú te estés volviendo más inteligente.`,
      },
      {
        title: 'El bucle fonológico (o por qué murmuras mientras juegas)',
        content: `¿Alguna vez has notado que los labios se te mueven un poco cuando te concentras en un juego de palabras? ¿O te has sorprendido murmurando combinaciones de letras?

Es tu bucle fonológico trabajando. Puedes imaginarlo como una notita dentro de la cabeza: guarda unos pocos sonidos o letras a base de repetirlos, igual que cuando murmuras un número de teléfono hasta terminar de marcarlo.

[Un metaanálisis de 42 estudios](https://doi.org/10.3389/fnhum.2019.00180) publicado en Frontiers in Human Neuroscience (2019) encontró que la memoria de trabajo verbal no vive solo en el hemisferio izquierdo. Participan los dos lóbulos frontales, zonas parietales sobre todo del lado izquierdo y el cerebelo sobre todo del derecho.

Puedes notar el bucle tú mismo. Juega una ronda de práctica mientras cuentas hacia atrás desde 100 de siete en siete y fíjate en qué le pasa a tu voz interior. Suele haber un buen atasco ahí dentro.

Después juega otra en una habitación donde haya gente hablando. [Los experimentos con sonido de fondo](https://doi.org/10.1038/s41598-025-85855-w) muestran que el ruido perjudica la memoria a corto plazo para secuencias de palabras o letras, y que el habla molesta más que otros sonidos. Si un café ruidoso parece hundir tu puntuación, seguramente sea parte del motivo.

Algo se puede hacer. Busca un sitio tranquilo cuando la partida te importe, o cambia el pódcast por música sin letra. Si el juego lo permite, apunta medias palabras en un papel para no tener que llevarlas todas en la cabeza. Y murmura sin vergüenza. En el autobús queda un poco raro, pero es una forma muy razonable de mantener las letras en orden.`,
      },
      {
        title: 'Cuando tu cerebro entra en "modo difícil"',
        content: `¿Qué pasa cuando una tarea se vuelve más difícil?

El mismo metaanálisis también miró eso. Cuando había que retener más cosas en la memoria verbal, la actividad aumentaba en muchas zonas a la vez: la corteza prefrontal, la corteza parietal, una región visual llamada giro fusiforme y partes del cerebelo, que casi todos conocemos por el equilibrio y la coordinación.

Eran tareas de memoria en un laboratorio y no juegos. De todos modos, es razonable suponer que una palabra larga y rara te exige más que GATO.

Así se siente, al menos. Las palabras de tres y cuatro letras salen casi solas. Hasta relajan. Pero cuando vas detrás de una de siete letras se te tensa la frente y te inclinas hacia adelante, como si pasaras de un paseo a una carrera. Es solo una impresión, y ningún escáner la ha comprobado.

Si te atascas con las palabras largas, intenta cargar con menos cosas a la vez. Parte de una raíz corta que ya hayas encontrado y pregúntate qué puede ir delante o detrás. De MAR salen MARES, MAREA y MAREO. Así construyes la palabra por partes en lugar de adivinarla entera.`,
      },
      {
        title: 'El modelo MUC de Hagoort: tres partes del lenguaje',
        content: `Peter Hagoort, un neurocientífico neerlandés, propuso [un modelo de cómo maneja el cerebro el lenguaje](https://doi.org/10.3389/fpsyg.2013.00416). Habla del lenguaje en general, pero a mí me resulta práctico para pensar en los juegos de palabras.

Lo llama MUC: memoria (Memory), unificación (Unification) y control (Control).

La memoria es el almacén de donde salen las palabras. Ves A, M, O y R, y aparecen AMOR, RAMO, MORA y MAR.

La unificación junta piezas para formar algo más grande. En el lenguaje normal, eso es una frase. En un juego, yo la imagino como probar letras y trozos de palabra unos contra otros hasta que algo encaja.

El control tiene que ver con elegir: en qué idioma hablas, qué dices y cuándo te toca. En un juego serían las decisiones de dónde buscar, qué pista seguir y cuándo abandonar una esquina.

La comparación con los juegos es mía y no de Hagoort. Pero sirve, porque ayuda a ver qué falló al terminar una ronda.

¿No conocías la palabra? Es cuestión de memoria, y se puede aprender. Búscala y úsala en una frase.

¿La conocías y no la viste? Entonces practica la búsqueda. Empieza por otra letra, lee al revés o prueba terminaciones frecuentes como ADO, ERA o CIÓN.

¿La viste demasiado tarde? Decide de antemano cuánto tiempo le das a cada esquina antes de pasar a la siguiente.`,
      },
      {
        title: 'El elefante en la habitación: el escándalo de Lumosity',
        content: `Bien. Es hora de hablar de lo incómodo.

En 2016, la Comisión Federal de Comercio (FTC) impuso a Lumosity, el nombre más grande en "entrenamiento cerebral", una sentencia de 50 millones de dólares. Cincuenta. Millones. De dólares. La mayor parte quedó en suspenso por la situación económica de la empresa, y Lumosity terminó pagando 2 millones de dólares, destinados a compensar a sus clientes.

¿Por qué? La empresa afirmaba que sus juegos podían mejorar el rendimiento en la escuela, en el trabajo y en el deporte, retrasar el deterioro cognitivo relacionado con la edad y proteger contra la demencia y el Alzheimer. También decía que podían reducir el deterioro cognitivo asociado a problemas como el ictus, las lesiones cerebrales traumáticas, el estrés postraumático o el TDAH.

Según la FTC, Lumosity "se aprovechó de los miedos de los consumidores sobre el deterioro cognitivo relacionado con la edad" y no tenía la base científica necesaria para respaldar su publicidad.

Conviene tenerlo presente al leer todo lo demás. La industria del entrenamiento cerebral tiene un problema de credibilidad. Demasiadas empresas han vendido promesas vagas sobre "neuroplasticidad" y "mejora cognitiva" sin investigación que las respalde.

Así que quiero ser muy claro: no te estoy diciendo que los juegos de palabras te vayan a hacer más inteligente, a prevenir el Alzheimer o a subirte el CI. Quien te diga eso está mal informado o intenta venderte algo.

Lo que sí puedo contarte es lo que los investigadores han encontrado sobre el lenguaje, la memoria y los pasatiempos de palabras, y hasta dónde llega cada resultado.`,
      },
      {
        title: 'Lo que la investigación realmente muestra (honestamente)',
        content: `Con esa advertencia por delante, esto es lo que podemos decir.

[El estudio PROTECT](https://doi.org/10.1002/gps.5033), de la Universidad de Exeter y King's College London (2019), contó con 19.078 personas de entre 50 y 93 años. Dijeron con qué frecuencia hacían pasatiempos de palabras y después completaron pruebas cognitivas por internet. Quienes los hacían más a menudo tendían a sacar mejores resultados. Según [el comunicado de la universidad](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html), en una prueba de razonamiento gramatical los aficionados rendían como personas unos 10 años más jóvenes, y en memoria a corto plazo, como personas unos 8 años más jóvenes.

Ahora, una advertencia grande: el estudio muestra una relación. No prueba que los pasatiempos causaran el mejor rendimiento. Quizás a las personas que ya son ágiles les gustan más. El huevo y la gallina.

Además fue una foto de un momento. A todos se les preguntó una sola vez, así que no puede mostrar cómo cambió nadie con los años. Los propios autores dicen que eso queda para estudios futuros.

Luego está [el ensayo INHANCE, de 2025](https://doi.org/10.2196/75161), con 92 adultos sanos de 65 años o más. Durante diez semanas, unos hicieron ejercicios de ordenador que entrenan la velocidad y otros jugaron a cosas como el solitario. A los investigadores les interesaba la acetilcolina, un mensajero químico del cerebro. Los ejercicios no eran juegos de palabras, así que sobre los juegos de palabras este ensayo no dice nada.

Ninguno de estos estudios dice "juega a juegos de palabras y tu cerebro mejorará".

Mi opinión personal, por lo que valga: nadie ha demostrado que los juegos de palabras protejan el cerebro, y nadie ha demostrado tampoco que sean una pérdida de tiempo. Para un pasatiempo me basta una pregunta más sencilla. ¿Es una buena forma de pasar media hora? Si te gusta, sí. Y si te preocupa tu memoria, habla con un médico y deja los pasatiempos para disfrutar.`,
      },
      {
        title: 'Por qué los juegos de palabras son diferentes a otros juegos cerebrales',
        content: `Los juegos de palabras tienen algo que el sudoku no tiene: lo que manejas sirve también fuera del juego. Una palabra que aprendes puede reaparecer en un libro, en una conversación o en un correo.

Eso no pasa solo, claro. Una palabra que cruza la pantalla de resultados está olvidada antes de la cena. Si quieres quedarte con ella, prueba esto:

Busca qué significa nada más terminar la ronda.

Di una frase con ella, mejor si es absurda. Las frases absurdas son más divertidas de recordar.

Al día siguiente, intenta sacarla de la memoria antes de mirar tus notas.

Quédate con dos palabras por ronda como mucho. Dos se aprenden. Veinte se convierten en unos deberes que nadie hace.

Por ejemplo, DITIRAMBO, que es un elogio exagerado. Di en voz alta "el discurso fue un ditirambo al jefe" y comprueba el viernes si todavía te acuerdas. Si no, la buscas otra vez y listo.

Hay otra diferencia: las palabras se comparten con facilidad. Cuesta contar en la mesa lo bien que te quedó una casilla del sudoku. Una palabra rara, en cambio, puede sostener una conversación un buen rato, sobre todo si alguien se niega a creer que existe.

También se prestan a jugar en grupo. Con una cuadrícula en medio de la mesa, cada persona ve cosas distintas: quien cocina encuentra CAZO, quien lee poesía encuentra OCASO, y siempre hay alguien que insiste en un nombre propio que no vale. Comparar las listas al final es, para mí, la mejor parte.`,
      },
      {
        title: 'La dimensión multilingüe',
        content: `¿Qué pasa cuando juegas en un idioma que no es tu lengua materna?

En las personas bilingües, [los dos idiomas están activos a la vez](https://doi.org/10.1080/14790718.2017.1423073), y mantener a raya el que no toca es uno de sus grandes retos diarios. Si has jugado en inglés, lo conoces. Encuentras una palabra preciosa de seis letras y resulta que es española.

¿Hace eso que los bilingües tengan mejor atención o más autocontrol en general? Durante años se dijo con mucha seguridad. Después llegó [un metaanálisis de 2018 con 152 estudios](https://doi.org/10.1037/bul0000142), que no encontró pruebas de esa ventaja una vez corregidos los sesgos de lo que se publica.

Así que tampoco aquí prometo nada sobre el cerebro. Pero jugar en tu segundo o tercer idioma es una manera agradable de mantenerlo vivo, y no se siente como tarea.

Empieza con palabras cortas, de tres o cuatro letras. Cuenta con puntuar menos de lo normal. Busca un par de las palabras que se te escaparon. Y si puedes, juega con alguien que tenga ese idioma como lengua materna y te explique por qué tu palabra tan bonita no existe.

LexiClash está en español, inglés, hebreo, sueco, japonés y ruso, así que puedes elegir.`,
      },
      {
        title: 'Entonces... ¿deberías jugar más juegos de palabras?',
        content: `No soy imparcial, claro. Hago un juego de palabras, así que me gustaría contestar que sí.

Aun así, esta es mi valoración honesta:

Hay mucha investigación sobre el lenguaje y la memoria en el cerebro. Manejar palabras implica muchas partes del cerebro, y las tareas verbales más difíciles implican más. Sobre los juegos de palabras en concreto encontré muy poco.

Los beneficios no están demostrados. Las personas mayores que hacen muchos pasatiempos de palabras suelen sacar mejores resultados en las pruebas cognitivas, pero no sabemos si los pasatiempos son la causa.

La industria del entrenamiento cerebral se ha ganado el escepticismo. Después de la lección de 50 millones de dólares de Lumosity, conviene desconfiar de las grandes promesas. "Entrenamiento cerebral" es, ante todo, una expresión publicitaria.

Lo que siempre me hace volver es todo lo que se junta en un juego de palabras. Es difícil, de vez en cuando te enseña una palabra, es divertido y, si juegas con alguien, también es un rato en compañía.

No necesitas justificar los juegos de palabras con neurociencia. Que te diviertan es suficiente. Pero si alguna vez te has preguntado por qué murmuras letras mientras persigues esa palabra de siete, ahora tienes una idea bastante buena.

Y ya está bien de leer sobre juegos de palabras. Es más divertido jugarlos.`,
      },
      {
        content: `Fuentes:
- [Revisión sistemática de estudios fMRI sobre lenguaje y memoria de trabajo (Deldar y otros): AIMS Neuroscience (2021)](https://doi.org/10.3934/Neuroscience.2021001)
- [Metaanálisis de 42 estudios fMRI sobre memoria de trabajo verbal (Emch y otros): Frontiers in Human Neuroscience (2019)](https://doi.org/10.3389/fnhum.2019.00180)
- [Expertos en Scrabble en un escáner de fMRI: Cortex (2015)](https://doi.org/10.1016/j.cortex.2015.03.015)
- [Sonido de fondo y memoria a corto plazo para secuencias verbales: Scientific Reports (2025)](https://doi.org/10.1038/s41598-025-85855-w)
- [Hagoort, P. — Modelo MUC (Memoria, Unificación, Control): Frontiers in Psychology (2013)](https://doi.org/10.3389/fpsyg.2013.00416)
- [Universidad de Exeter y King's College London — Estudio PROTECT sobre pasatiempos de palabras (19.078 participantes): International Journal of Geriatric Psychiatry (2019)](https://doi.org/10.1002/gps.5033)
- [Universidad de Exeter: nota de prensa sobre el estudio (2019)](https://news-archive.exeter.ac.uk/2019/may/title_716265_en.html)
- [Ensayo INHANCE, Universidad McGill — Entrenamiento de velocidad y acetilcolina: JMIR Serious Games (2025)](https://doi.org/10.2196/75161)
- [Bartolotti y Marian: los dos idiomas de los bilingües están activos en paralelo (2017)](https://doi.org/10.1080/14790718.2017.1423073)
- [Lehtonen y otros: bilingüismo y funciones ejecutivas, 152 estudios: Psychological Bulletin (2018)](https://doi.org/10.1037/bul0000142)
- [FTC v. Lumos Labs (Lumosity) — Sentencia de 50 millones de dólares, de los que se pagaron 2, por publicidad engañosa (2016)](https://www.ftc.gov/news-events/news/press-releases/2016/01/lumosity-pay-2-million-settle-ftc-deceptive-advertising-charges-its-brain-training-program)`,
      },
    ],
    backToBlog: 'Volver al Blog',
    tryDaily: 'Desafío Diario',
    practice: 'Practicar',
  },
};
