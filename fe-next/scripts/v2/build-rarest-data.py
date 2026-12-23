#!/usr/bin/env python3
"""Builds shared/v2/rarest/data/<lang>.json: the clues of Rarest Word and the starting crowd.

Run: python3 -m pip install wordfreq==3.1.1 && python3 scripts/v2/build-rarest-data.py   (from fe-next/)

The starting crowd is an ESTIMATE, and the game says so on screen. For every clue it answers
"if 1,000 people each gave one word, how many would give this one?":
 - list clues ("An animal"): hand-ordered favourites first, the rest by how common the word is,
   on a Zipf-Mandelbrot curve (the shape category-naming studies find).
 - letter clues ("Contains CAT"): word frequency, damped for grammar words and inflections,
   which people read often but rarely think of.
Real answers then pull the numbers towards what players actually say (shared/v2/rarest/crowd.ts).

Word frequencies: wordfreq by Robyn Speer, data under CC BY-SA 4.0
(https://github.com/rspeer/wordfreq). The JSON files keep that licence and say so in "source".
"""
import json, os, re
from wordfreq import zipf_frequency, top_n_list

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(ROOT, 'shared', 'v2', 'rarest', 'data')
FINALS = str.maketrans('ךםןףץ', 'כמנפצ')
SOURCE = 'Estimated from word frequency (wordfreq 3.1.1, CC BY-SA 4.0) and hand-ordered lists'

LETTER = {
    'en': [
        ('contains-cat', 'Contains CAT', {'contains': 'cat'}), ('starts-sn', 'Starts with SN', {'starts': 'sn'}),
        ('double-o', 'Has a double O', {'contains': 'oo'}), ('ends-ish', 'Ends with ISH', {'ends': 'ish'}),
        ('contains-ear', 'Contains EAR', {'contains': 'ear'}), ('has-z', 'Has a Z in it', {'contains': 'z'}),
        ('starts-ends-e', 'Starts and ends with E', {'starts': 'e', 'ends': 'e'}), ('ends-ck', 'Ends with CK', {'ends': 'ck'}),
        ('contains-pin', 'Contains PIN', {'contains': 'pin'}), ('starts-qu', 'Starts with QU', {'starts': 'qu'}),
        ('double-t', 'Has a double T', {'contains': 'tt'}), ('contains-old', 'Contains OLD', {'contains': 'old'}),
    ],
    'he': [
        ('double-l', 'יש בה לל', {'contains': 'לל'}), ('contains-or', 'יש בה עור', {'contains': 'עור'}),
        ('ends-on', 'מסתיימת ב־ון', {'ends': 'ונ'}),
        ('has-tz', 'מתחילה בצ׳', {'starts': 'צ'}), ('contains-bar', 'יש בה בר', {'contains': 'בר'}),
        ('starts-kof-ends-h', 'מתחילה בק׳ ומסתיימת בה׳', {'starts': 'ק', 'ends': 'ה'}), ('double-r', 'יש בה רר', {'contains': 'רר'}),
        ('ends-ia', 'מסתיימת ב־ייה', {'ends': 'ייה'}), ('starts-pl', 'מתחילה בפל', {'starts': 'פל'}),
        ('contains-shem', 'יש בה שמ', {'contains': 'שמ'}), ('starts-ends-t', 'מתחילה ומסתיימת בת׳', {'starts': 'ת', 'ends': 'ת'}),
    ],
}

def norm(w, lang):
    w = w.lower().translate(FINALS)
    return re.sub(r"[^a-zא-ת]", '', w)

def fits(w, r):
    s, e, c = r.get('starts', ''), r.get('ends', ''), r.get('contains', '')
    return w.startswith(s) and w.endswith(e) and c in w and len(w) > max(len(s), len(e), len(c), 2) and len(w) >= len(s) + len(e)

def to_crowd(weights, cap):
    """Weights to whole people out of 1,000; the last few people said something nobody listed."""
    total = sum(weights.values()) or 1
    share = {w: v / total for w, v in weights.items()}
    top = max(share.values())
    if top > cap:  # one obvious word must not empty the whole crowd
        share = {w: (v / top) ** .72 for w, v in share.items()}; t = sum(share.values()); share = {w: v / t for w, v in share.items()}
    out = {w: round(v * 965) for w, v in share.items()}
    return {w: n for w, n in sorted(out.items(), key=lambda x: (-x[1], x[0]))}

def lists(lang):
    text = open(os.path.join(os.path.dirname(__file__), 'lists', f'{lang}.txt'), encoding='utf8').read()
    for m in re.finditer(r'^\[(\w+)\] (.+)\n(.+)$', text, re.M):
        first, rest = [p.split() for p in m[3].split('|')]
        show, order = {}, []
        for raw in first + sorted(set(rest), key=lambda w: (-zipf_frequency(w.replace('_', ' '), lang), w)):
            n = norm(raw, lang)
            if len(n) < 2 or n in order: continue
            order.append(n)
            if '_' in raw or norm(raw, lang) != raw: show[n] = raw.replace('_', ' ')
        weights = {w: 1 / (i + 2.4) ** 1.5 for i, w in enumerate(order)}
        yield {'id': m[1], 'text': m[2], 'kind': 'list', 'crowd': to_crowd(weights, .12), 'show': show}

def phrases(lang):
    """Every phrase we know, by its joined form: those of the lists and the general ones."""
    here = os.path.join(os.path.dirname(__file__), 'lists')
    text = ' '.join(l for f in (f'{lang}.txt', f'phrases-{lang}.txt') for l in open(os.path.join(here, f), encoding='utf8') if l[0] not in '#[')
    return {norm(w, lang): w.replace('_', ' ') for w in text.split() if '_' in w}

def dictionary(lang):
    names = {'en': ['english_words_approved.txt', 'en_nouns.txt'], 'he': ['hebrew_words.txt', 'he_nouns.txt']}[lang]
    read = lambda f: {w.strip().lower() for w in open(os.path.join(ROOT, 'backend', f), encoding='utf8') if w.strip()}
    words, nouns = read(names[0]), read(names[1])
    return words | nouns, nouns

STOP = {'en': set('that the and with this from have they their there these those about would could should been were what when your them then than also into more some such only other which through because been being does'.split()), 'he': set('של את על עם זה זו היא הוא הם הן אני אתה כי אם גם או לא כל יש אין היה היו שלו שלי שלה שלך שלנו שלהם מה מי אבל רק עוד כמו אחד אחת לפני אחרי שמש'.split()) - {'שמש'}}

def letters(lang):
    words, nouns = dictionary(lang)
    common = top_n_list(lang, 60000)
    alpha = re.compile(r'^[a-z]+$' if lang == 'en' else r'^[א-ת]+$')
    blocked = {w.lower() for w in json.load(open(os.path.join(ROOT, 'node_modules', 'bad-words', 'lib', 'lang.json')))['words']} | {'nazi', 'nazis', 'rape', 'raped', 'fetish', 'whitish', 'parish', 'perish', 'תחת'}
    for cid, text, rule in LETTER[lang]:
        w8, show = {}, {}
        for w in common:
            if not alpha.match(w) or w not in words or w in blocked: continue
            n = norm(w, lang)
            if not fits(n, rule): continue
            v = 10 ** (.62 * zipf_frequency(w, lang))
            if w in nouns: v *= 1.7
            if w in STOP[lang]: v *= .12
            if lang == 'en' and re.search(r'(s|ed|ing|ly)$', w) and re.sub(r'(s|ed|ing|ly)$', '', w) in words: v *= .4
            if lang == 'he' and w[0] in 'והבלכמש' and w[1:] in words: v *= .05
            if len(w) > 8: v *= .7
            if v > w8.get(n, 0): w8[n] = v
            if n != w: show[n] = w
        crowd = {w: c for w, c in to_crowd(w8, .14).items() if c > 0}
        # Phrases fit too. Next to nobody thinks of one, so they start at zero people.
        for n, spelled in PHRASES[lang].items():
            if fits(n, rule) and n not in crowd: crowd[n], show[n] = 0, spelled
        yield {'id': cid, 'text': text, 'kind': 'rule', 'rule': rule, 'crowd': crowd, 'show': {k: v for k, v in show.items() if k in crowd}}

PHRASES = {lang: phrases(lang) for lang in ('en', 'he')}
os.makedirs(OUT, exist_ok=True)
for lang in ('en', 'he'):
    clues = [*lists(lang), *letters(lang)]
    with open(os.path.join(OUT, f'{lang}.json'), 'w', encoding='utf8') as f:
        json.dump({'source': SOURCE, 'clues': clues}, f, ensure_ascii=False, separators=(',', ':')); f.write('\n')
    print(lang, len(clues), 'clues', os.path.getsize(f.name), 'bytes')
    for c in clues:
        k = list(c['crowd'].items()); print(' ', c['id'], len(k), sum(c['crowd'].values()), ' '.join(f'{w}:{n}' for w, n in k[:9]), '|', sum(1 for _, n in k if n == 0), 'zero')
