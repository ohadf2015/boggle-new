#!/usr/bin/env python3
"""Builds shared/v2/globe/data/<lang>.json: the everyday words hidden on the World Clash globe.

Run: python3 -m pip install wordfreq==3.1.1 && python3 scripts/v2/build-globe-words.py   (from fe-next/)

These words lay out the letters, give bots something to say and give a stuck player a nudge.
They do not limit anybody: players may spell any word the game's dictionaries hold.
Words are stored as they lie on the globe (Hebrew without final letters), most common first.

Word frequencies: wordfreq by Robyn Speer, data under CC BY-SA 4.0
(https://github.com/rspeer/wordfreq). The JSON files keep that licence and say so in "source".
"""
import json, os, re
from wordfreq import top_n_list, zipf_frequency

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(ROOT, 'shared', 'v2', 'globe', 'data')
FINALS = str.maketrans('ךםןףץ', 'כמנפצ')
SOURCE = 'Everyday words picked by frequency (wordfreq 3.1.1, CC BY-SA 4.0)'
KEEP = 2600
BLOCKED = {w.lower() for w in json.load(open(os.path.join(ROOT, 'node_modules', 'bad-words', 'lib', 'lang.json')))['words']}
BLOCKED |= set('nazi nazis rape raped rapist kill killed killer murder porn sex sexy sexual drug drugs hitler suicide slave slaves gay dead death die died dies jew jews arab islam bomb bombs gun guns cancer weed drunk hell damn breast breasts ann patrick'.split())
BLOCKED |= set('תחת זין זונה סקס מין מוות מתה מתו מות הרג נהרג נהרגו רצח נרצח אונס אנס נאצי היטלר סרטן פצצה רובה סמים הומו ערבי ערבים יהודי יהודים מוסלמי כוס פורנו שד חרא טרור מחבל נשק השמדה'.split())
BLOCKED |= {w.translate(FINALS) for w in BLOCKED}

def read(name):
    return {w.strip().lower() for w in open(os.path.join(ROOT, 'backend', name), encoding='utf8') if w.strip()}

def build(lang):
    en = lang == 'en'
    if en:
        words = set(json.load(open(os.path.join(ROOT, 'node_modules', 'an-array-of-english-words', 'index.json'))))
    else:
        words = read('he_nouns.txt')
    alpha = re.compile(r'^[a-z]{3,7}$' if en else r'^[א-ת]{3,6}$')
    out = []
    for w in top_n_list(lang, 60000):
        n = w.translate(FINALS)
        if not alpha.match(w) or not ({w, n} & words) or {w, n} & BLOCKED or n in out: continue
        # Hebrew glues "and", "the", "in" to words: "the house" is no everyday word when "house" is one.
        if not en and w[0] in 'והבלכמש' and n[1:] in words and zipf_frequency(w[1:], lang) > zipf_frequency(w, lang): continue
        out.append(n)
        if len(out) == KEEP: break
    return out

os.makedirs(OUT, exist_ok=True)
for lang in ('en', 'he'):
    words = build(lang)
    with open(os.path.join(OUT, f'{lang}.json'), 'w', encoding='utf8') as f:
        json.dump({'source': SOURCE, 'words': ' '.join(words)}, f, ensure_ascii=False, separators=(',', ':')); f.write('\n')
    print(lang, len(words), os.path.getsize(f.name), 'bytes', words[:60], words[-60:])
