/** What is buried in Word Hunt: things everybody can picture. Hebrew without final letters, like every board. */
import type { V2Lang } from '../types';

/** By length. */
const WORDS: Record<V2Lang, Record<number, string>> = {
  en: {
    5: `angel apple beach bread brush cabin camel candy chain chair chess chest clock cloud coach couch crane crown dance diver dream dress drums eagle earth fairy flame flute ghost giant glass glove grape grass heart honey horse hotel house igloo jeans jelly juice kayak knife koala lemon llama lunch magic mango maple medal melon money mouse mouth movie music night ocean olive onion otter paint panda pasta peach pearl piano pilot pizza plane plant plate puppy queen quilt radio river robot scarf shark sheep shell shirt skate smile snack snail snake spoon sport stamp steam stone storm stove sugar sword table tiger toast tooth torch tower towel train truck trunk wagon watch whale wheel witch world zebra`,
    6: `anchor animal autumn bakery banana basket bottle branch bridge bubble bucket butter button cactus camera candle canyon carrot castle cheese cherry circle circus coffee cookie cotton desert dinner doctor dragon engine family farmer finger flower forest garden guitar hammer helmet island jacket jungle kitten ladder lizard magnet market mirror monkey museum needle orange oyster palace parrot peanut pencil pepper pillow pirate planet pocket potato puzzle rabbit rocket saddle salmon school shadow silver spider spring square statue summer sunset tennis ticket tomato tunnel turtle violin window winter wizard`,
    7: `balloon bicycle blanket cabbage cartoon chicken compass diamond dolphin feather giraffe hamster holiday iceberg kitchen lantern leopard library lobster machine mermaid monster morning octopus pancake panther peacock penguin popcorn printer pumpkin pyramid rainbow raccoon sandals seagull soldier stadium sunrise teacher theater tractor trumpet unicorn vampire volcano whisper`,
  },
  he: {
    4: `ארנב אריה בננה בלונ גביע גלגל דלעת זברה חלונ חמור חתול טווס כדור כוכב כיסא כריש כרית מגדל מדבר מטוס מזלג מחבת מטבח מפתח מראה סולמ סוכר סירה סכינ עגלה עוגה עכבר ערסל פיצה פרפר צלחת קופה קוסמ רכבת שמלה שעונ שוקו תוכי תנינ תפוח אוהל אננס ארנק בובה סנאי רכבל תיבה סנדל מטבע מקרר כפפה טירה סופה עציצ פנקס רדיו ריבה שועל שטיח תנור אגוז במבה ממתק מלכה נסיכ פטיש פינה שיער`,
    5: `גבינה דבורה דרקונ חולצה כינור לימונ ספינה ענבימ עפרונ פיראט פסנתר רובוט שולחנ תמונה תרמיל ברבור ברווז אבטיח ארמונ בקבוק גיטרה גלידה זיקית חללית חרגול טלפונ יהלומ ינשופ מברשת מחברת מכחול מסגרת מפלצת מצלמה מקלדת משאית נדנדה סוודר עכביש פעמונ צוללת ציפור קיפוד שרשרת תמנונ צפרדע מנורה מעטפה וילונ כרטיס קקטוס אפרוח אלמוג בריכה בורקס פלאפל חומוס חביתה שניצל מגרפה מטריה משקפת`,
    6: `אופנוע דולפינ לוויתנ מגדלור מזוודה מכונית מלפפונ סביבונ ספרייה עוגייה עיפרונ עפיפונ פטרייה קובייה קרוסלה שוקולד תרנגול תאטרונ כדורגל כדורסל חמנייה חילזונ טרקטור קומקומ חצוצרה`,
  },
};

/** The three rounds, each a letter longer. Hebrew says more with fewer letters. */
export const LENGTHS: Record<V2Lang, readonly number[]> = { en: [5, 6, 7], he: [4, 5, 6] };

export const secrets = (lang: V2Lang, length: number): string[] => WORDS[lang][length].split(' ');
