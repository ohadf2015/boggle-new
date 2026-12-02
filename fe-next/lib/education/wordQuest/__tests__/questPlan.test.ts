import { describe, expect, it } from 'vitest';
import {
  QUEST_MAX_REQUEUES,
  QUEST_NEW_WORDS,
  QUEST_TASK_BUDGET,
  QUEST_TASK_KIND,
  fillAnswer,
  pickQuestLesson,
  planQuest,
  questAfterStrengths,
  questDueCount,
  requeueWrong,
  type QuestLessonWord,
  type QuestMemoryWord,
  type QuestTask,
} from '../questPlan';

const TODAY = '2026-11-28';

const W = (word: string, definition?: string, example?: string): QuestLessonWord => ({ word, definition, example });
const LESSON_WORDS: QuestLessonWord[] = [
  W('burrow', 'a hole an animal digs to live in', 'The rabbit hid in its ___ from the rain.'),
  W('nocturnal', 'active at night', 'Owls are ___: they hunt at night.'),
  W('migrate', 'to move to another place for the season', 'Many birds ___ south in winter.'),
  W('camouflage', 'colours that help an animal hide', 'The moth uses ___ to blend into the bark.'),
  W('predator', 'an animal that hunts other animals', 'The fox is a ___ in this forest.'),
  W('habitat', 'the natural home of an animal', 'A pond is a good ___ for frogs.'),
];
const mem = (word: string, strength: QuestMemoryWord['strength'], nextReviewDate: string): QuestMemoryWord => ({ word, strength, nextReviewDate });
const plan = (words: QuestLessonWord[], memory: QuestMemoryWord[] = [], seed = 7) =>
  planQuest({ lesson: { id: 'L1', language: 'en', words }, memory, today: TODAY, seed });

const adjacentPairs = (tasks: QuestTask[]) => tasks.slice(1).map((t, i) => [tasks[i], t] as const);

describe('planQuest — word pick', () => {
  it('meets at most two new words, then every due word, then weak ones', () => {
    const memory = [
      mem('migrate', 'plant', '2026-11-27'),
      mem('camouflage', 'sprout', '2026-11-28'),
      mem('predator', 'sprout', '2026-12-05'),
      mem('habitat', 'gold', '2026-12-20'),
    ];
    const q = plan(LESSON_WORDS, memory);
    const bySource = (s: string) => q.words.filter((w) => w.source === s).map((w) => w.word);
    expect(bySource('new')).toEqual(['burrow', 'nocturnal']);
    expect(bySource('new').length).toBeLessThanOrEqual(QUEST_NEW_WORDS);
    // Weakest due first.
    expect(bySource('due')).toEqual(['camouflage', 'migrate']);
    expect(bySource('weak')).toEqual(['predator']);
    expect(q.words.map((w) => w.word)).not.toContain('habitat');
  });

  it('records each word as it stood before the quest (seed when unseen)', () => {
    const q = plan(LESSON_WORDS, [mem('migrate', 'plant', '2026-11-20')]);
    expect(q.words.find((w) => w.word === 'burrow')?.before).toBe('seed');
    expect(q.words.find((w) => w.word === 'migrate')?.before).toBe('plant');
  });

  it('matches memory words to lesson words whatever their case', () => {
    const q = plan([W('Burrow', 'a hole', 'In the ___.'), ...LESSON_WORDS.slice(1)], [mem('burrow', 'plant', '2026-11-01')]);
    expect(q.words.find((w) => w.word === 'Burrow')?.source).toBe('due');
  });

  it('stays inside the task budget', () => {
    const many = Array.from({ length: 30 }, (_, i) => W(`word${String.fromCharCode(97 + (i % 26))}x${i}`, `meaning number ${i}`, `We saw a ___ today ${i}.`));
    const memory = many.slice(2).map((w) => mem(w.word, 'sprout', '2026-11-01'));
    const q = plan(many, memory);
    expect(q.tasks.length).toBeLessThanOrEqual(QUEST_TASK_BUDGET);
    expect(q.tasks.length).toBeGreaterThan(0);
  });
});

describe('planQuest — recall ladder', () => {
  it('walks a new word up recognise → context → spell, in that order', () => {
    const q = plan(LESSON_WORDS);
    const burrow = q.tasks.filter((t) => t.word === 'burrow').map((t) => t.type);
    expect(burrow).toEqual(['meaning', 'detective', 'fill']);
  });

  it('starts stronger words higher up the ladder', () => {
    const q = plan(LESSON_WORDS, [mem('migrate', 'plant', '2026-11-20'), mem('camouflage', 'flower', '2026-11-20')]);
    expect(q.tasks.filter((t) => t.word === 'migrate').map((t) => t.type)).toEqual(['detective', 'fill']);
    expect(q.tasks.filter((t) => t.word === 'camouflage').map((t) => t.type)).toEqual(['fill']);
  });

  it('reports the engine kind of each task type', () => {
    expect(QUEST_TASK_KIND).toEqual({ meaning: 'recognise', detective: 'context', fill: 'spell' });
  });

  it('gives meaning and detective tasks the right definition plus two from other lesson words', () => {
    const q = plan(LESSON_WORDS);
    for (const t of q.tasks.filter((x) => x.type !== 'fill')) {
      expect(t.options).toHaveLength(3);
      expect(t.options[t.answerIndex]).toBe(t.definition);
      expect(new Set(t.options).size).toBe(3);
    }
  });

  it('keeps the example in its blank form and never puts the word in it', () => {
    const q = plan([W('burrow', 'a hole', 'The rabbit hid in its burrow.'), ...LESSON_WORDS.slice(1)]);
    const t = q.tasks.find((x) => x.word === 'burrow' && x.type === 'detective');
    expect(t?.sentence).toBe('The rabbit hid in its ___.');
  });

  it('gives fill tasks two decoy letters from the other lesson words', () => {
    const q = plan(LESSON_WORDS);
    const fill = q.tasks.find((t) => t.type === 'fill')!;
    expect(fill.decoys).toHaveLength(2);
    const otherLetters = new Set(LESSON_WORDS.filter((w) => w.word !== fill.word).flatMap((w) => [...w.word]));
    for (const d of fill.decoys) expect(otherLetters.has(d)).toBe(true);
  });

  it('takes Hebrew decoys from Hebrew words', () => {
    const he = [W('שלום', 'ברכה', 'אמרתי ___ למורה.'), W('ספר', 'משהו שקוראים', 'קראתי ___ טוב.'), W('כלב', 'חיה', 'ה___ נבח.')];
    const q = planQuest({ lesson: { id: 'H', language: 'he', words: he }, memory: [], today: TODAY, seed: 3 });
    for (const t of q.tasks.filter((x) => x.type === 'fill')) for (const d of t.decoys) expect(d).toMatch(/[א-ת]/);
  });
});

describe('planQuest — words missing data', () => {
  it('skips the tasks a word cannot support and keeps the ones it can', () => {
    const words = [W('burrow', 'a hole an animal digs'), W('nocturnal', undefined, 'Owls are ___ birds.'), ...LESSON_WORDS.slice(2)];
    const q = plan(words, LESSON_WORDS.slice(2).map((w) => mem(w.word, 'gold', '2026-12-30')));
    expect(q.tasks.filter((t) => t.word === 'burrow').map((t) => t.type)).toEqual(['meaning', 'fill']);
    expect(q.tasks.filter((t) => t.word === 'nocturnal').map((t) => t.type)).toEqual(['fill']);
  });

  it('still builds a quest from a bare word list (no definitions, no examples)', () => {
    const q = plan([W('star'), W('moon'), W('light')]);
    expect(q.tasks.length).toBeGreaterThan(0);
    expect(q.tasks.every((t) => t.type === 'fill' && t.sentence === null)).toBe(true);
  });

  it.each([0, 1, 2, 3])('never crashes and never loops with %i words', (n) => {
    const q = plan(LESSON_WORDS.slice(0, n));
    if (n === 0) expect(q.tasks).toEqual([]);
    else expect(q.tasks.length).toBeGreaterThan(0);
  });

  it('with one or two words, a lone word still gets meaning only when it has two other definitions', () => {
    const q = plan(LESSON_WORDS.slice(0, 2));
    expect(q.tasks.some((t) => t.type === 'meaning')).toBe(false);
    expect(q.tasks.every((t) => t.type === 'fill')).toBe(true);
  });

  it('tops a nearly-done lesson up with already-strong words so the quest is never tiny', () => {
    const memory = LESSON_WORDS.map((w) => mem(w.word, 'gold', '2026-12-30'));
    const q = plan(LESSON_WORDS, memory);
    expect(q.tasks.length).toBeGreaterThanOrEqual(4);
    expect(q.words.every((w) => w.source === 'extra')).toBe(true);
  });

  it('drops words too long for the tile rack from fill', () => {
    const q = plan([W('antidisestablishment', 'a long word', 'This is ___.'), ...LESSON_WORDS.slice(1)]);
    expect(q.tasks.filter((t) => t.word === 'antidisestablishment').some((t) => t.type === 'fill')).toBe(false);
  });
});

describe('planQuest — interleaving', () => {
  it('never puts the same word twice in a row when other words remain', () => {
    const q = plan(LESSON_WORDS, [mem('migrate', 'plant', '2026-11-20'), mem('camouflage', 'sprout', '2026-11-20')]);
    for (const [a, b] of adjacentPairs(q.tasks)) expect(a.word).not.toBe(b.word);
  });

  it('avoids the same task type back to back when the mix allows it', () => {
    const memory = [mem('migrate', 'plant', '2026-11-20'), mem('camouflage', 'flower', '2026-11-20'), mem('predator', 'sprout', '2026-11-20')];
    const q = plan(LESSON_WORDS, memory);
    // Five fills among twelve tasks: one type repeat is the minimum any order can reach.
    const repeats = adjacentPairs(q.tasks).filter(([a, b]) => a.type === b.type).length;
    expect(repeats).toBe(1);
    for (const [a, b] of adjacentPairs(q.tasks)) expect(a.word).not.toBe(b.word);
  });

  it('prefers new words whose data supports the whole ladder', () => {
    const q = plan([W('bare'), ...LESSON_WORDS]);
    expect(q.words.filter((w) => w.source === 'new').map((w) => w.word)).toEqual(['burrow', 'nocturnal']);
  });

  it('keeps each word on its ladder order after interleaving', () => {
    const q = plan(LESSON_WORDS);
    const order = { meaning: 0, detective: 1, fill: 2 };
    for (const w of q.words) {
      const steps = q.tasks.filter((t) => t.word === w.word).map((t) => order[t.type]);
      expect(steps).toEqual([...steps].sort((a, b) => a - b));
    }
  });

  it('is deterministic for a seed and unique by id', () => {
    expect(plan(LESSON_WORDS, [], 11)).toEqual(plan(LESSON_WORDS, [], 11));
    const q = plan(LESSON_WORDS);
    expect(new Set(q.tasks.map((t) => t.id)).size).toBe(q.tasks.length);
  });
});

describe('requeueWrong', () => {
  const tasks = plan(LESSON_WORDS).tasks;

  it('brings a missed task back 3 to 5 tasks later', () => {
    const out = requeueWrong(tasks, 0, 0);
    expect(out).toHaveLength(tasks.length + 1);
    const at = out.findIndex((t, i) => i > 0 && t.word === tasks[0].word && t.type === tasks[0].type && t.retry === 1);
    expect(at).toBeGreaterThanOrEqual(3);
    expect(at).toBeLessThanOrEqual(5);
  });

  it('shuffles a retried choice so its position is not remembered', () => {
    const first = tasks.find((t) => t.type === 'meaning')!;
    const i = tasks.indexOf(first);
    const retry = requeueWrong(tasks, i, 0).find((t) => t.retry === 1)!;
    expect(retry.options[retry.answerIndex]).toBe(first.definition);
    expect(retry.answerIndex).not.toBe(first.answerIndex);
    expect(retry.id).not.toBe(first.id);
  });

  it('appends at the end when fewer than three tasks remain', () => {
    const out = requeueWrong(tasks, tasks.length - 2, 0);
    expect(out[out.length - 1].retry).toBe(1);
  });

  it('retries a task only once and stops at the quest cap', () => {
    const once = requeueWrong(tasks, 0, 0);
    const retryAt = once.findIndex((t) => t.retry === 1);
    expect(requeueWrong(once, retryAt, 1)).toBe(once);
    expect(requeueWrong(tasks, 0, QUEST_MAX_REQUEUES)).toBe(tasks);
  });
});

describe('fillAnswer', () => {
  it('a clean build is spelling', () => {
    expect(fillAnswer({ correct: true, hintsUsed: 0, revealedAll: false })).toEqual({ correct: true, kind: 'spell' });
    expect(fillAnswer({ correct: false, hintsUsed: 0, revealedAll: false })).toEqual({ correct: false, kind: 'spell' });
  });

  it('a build with hints counts only as recognising the word (no strength gain)', () => {
    expect(fillAnswer({ correct: true, hintsUsed: 1, revealedAll: false })).toEqual({ correct: true, kind: 'recognise' });
  });

  it('hinting every letter is not an answer', () => {
    expect(fillAnswer({ correct: true, hintsUsed: 4, revealedAll: true })).toEqual({ correct: false, kind: 'spell' });
  });
});

describe('pickQuestLesson / questDueCount', () => {
  const memory = [
    { lessonId: 'A', word: 'x', nextReviewDate: '2026-11-27' },
    { lessonId: 'B', word: 'y', nextReviewDate: '2026-11-20' },
    { lessonId: 'B', word: 'z', nextReviewDate: '2026-11-28' },
    { lessonId: 'B', word: 'w', nextReviewDate: '2026-12-02' },
  ];

  it('picks the lesson with the most due words, then the most unmet words', () => {
    expect(pickQuestLesson([{ id: 'A', wordCount: 9 }, { id: 'B', wordCount: 4 }], memory, TODAY)).toBe('B');
    expect(pickQuestLesson([{ id: 'A', wordCount: 9 }, { id: 'C', wordCount: 3 }], [], TODAY)).toBe('A');
  });

  it('honours a preferred lesson when the student has it', () => {
    expect(pickQuestLesson([{ id: 'A', wordCount: 9 }, { id: 'B', wordCount: 4 }], memory, TODAY, 'A')).toBe('A');
    expect(pickQuestLesson([{ id: 'A', wordCount: 9 }], memory, TODAY, 'nope')).toBe('A');
  });

  it('skips lessons without words and returns null when none are left', () => {
    expect(pickQuestLesson([{ id: 'A', wordCount: 0 }], memory, TODAY)).toBeNull();
  });

  it('counts due words per lesson against the same day the quest uses', () => {
    expect(questDueCount('B', memory, TODAY)).toBe(2);
    expect(questDueCount('A', memory, TODAY)).toBe(1);
  });
});

describe('questAfterStrengths', () => {
  it('reads each quest word back from the refreshed memory of its lesson', () => {
    const q = plan(LESSON_WORDS.slice(0, 3), [mem('migrate', 'plant', '2026-11-20')]);
    const after = questAfterStrengths(q, [
      { lessonId: 'L1', word: 'Burrow', strength: 'sprout' },
      { lessonId: 'L1', word: 'migrate', strength: 'flower' },
      { lessonId: 'OTHER', word: 'nocturnal', strength: 'gold' },
    ]);
    expect(after).toEqual({ burrow: 'sprout', migrate: 'flower', nocturnal: 'seed' });
  });
});
