'use client';

/**
 * Dev, or an admin on prod: `/student/quest/preview?view=quest|intro|meaning|detective|fill|end|tree-stages|garden&lesson=en|he|ru&word=<word>`
 * drives the real quest screens from fixture lessons (long definitions, a
 * multi-word and a hyphenated word, a Hebrew and a Russian lesson).
 */
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { WordQuest } from '@/components/education/wordQuest/WordQuest';
import { QuestFrame, QuestHud } from '@/components/education/wordQuest/QuestChrome';
import { QuestChoiceTask } from '@/components/education/wordQuest/QuestChoiceTask';
import { QuestFillTask } from '@/components/education/wordQuest/QuestFillTask';
import { QuestEnd } from '@/components/education/wordQuest/QuestEnd';
import { planQuest, type QuestLessonWord, type QuestMemoryWord, type QuestTaskType } from '@/lib/education/wordQuest/questPlan';
import type { Strength, StoredStrength } from '@/lib/education/wordMemory';
import { TREE_STAGES, TREE_THRESHOLDS, wordTree } from '@/lib/education/wordTree/wordTree';
import { WordTreeArt } from '@/components/education/wordTree/WordTreeArt';
import { WordGardenSheet } from '@/components/education/wordTree/WordGardenSheet';
import type { Language } from '@/shared/types/game';

const TODAY = '2026-11-28';
const noop = () => {};

const FIXTURES: Record<string, { language: Language; words: QuestLessonWord[]; memory: QuestMemoryWord[] }> = {
  en: {
    language: 'en',
    words: [
      { word: 'burrow', definition: 'a hole an animal digs to live in', example: 'The cat crept into its ___ to hide from the rain.' },
      { word: 'nocturnal', definition: 'active at night', example: 'Owls are ___: they hunt at night.' },
      { word: 'camouflage', definition: 'colours or patterns that help an animal hide by looking like the things around it', example: 'The moth uses ___ to blend into the tree bark.' },
      { word: 'ice cream', definition: 'a frozen sweet food', example: 'We shared an ___ at the beach.' },
      { word: 'well-known', definition: 'known by many people', example: 'The fox is a ___ hunter in these woods.' },
      { word: 'migrate', definition: 'to move to another place when the season changes', example: 'Many birds ___ south in winter.' },
    ],
    memory: [
      { word: 'camouflage', strength: 'plant', nextReviewDate: '2026-11-27' },
      { word: 'ice cream', strength: 'sprout', nextReviewDate: '2026-11-28' },
      { word: 'well-known', strength: 'flower', nextReviewDate: '2026-11-20' },
      { word: 'migrate', strength: 'sprout', nextReviewDate: '2026-12-02' },
    ],
  },
  he: {
    language: 'he',
    words: [
      { word: 'מאורה', definition: 'בור שבעל חיים חופר כדי לגור בו', example: 'השועל נכנס ל___ כדי להסתתר מהגשם.' },
      { word: 'לילי', definition: 'פעיל בעיקר בשעות הלילה', example: 'הינשוף הוא עוף ___: הוא צד בחושך.' },
      { word: 'הסוואה', definition: 'צבעים שעוזרים לבעל חיים להתחבא', example: 'העש משתמש ב___ כדי להיעלם על הגזע.' },
      { word: 'נדידה', definition: 'מעבר למקום אחר כשהעונה מתחלפת', example: 'ה___ של הציפורים מתחילה בסתיו.' },
      { word: 'טורף', definition: 'בעל חיים שצד בעלי חיים אחרים', example: 'הזאב הוא ___ ביער הזה.' },
    ],
    memory: [{ word: 'הסוואה', strength: 'plant', nextReviewDate: '2026-11-25' }],
  },
  ru: {
    language: 'ru',
    words: [
      { word: 'нора', definition: 'яма, которую зверь роет, чтобы жить в ней', example: 'Лиса спряталась в ___ от дождя.' },
      { word: 'ночной', definition: 'активный ночью', example: 'Сова — ___ хищник.' },
      { word: 'маскировка', definition: 'окраска, которая помогает животному спрятаться', example: 'Мотыльку помогает ___ на коре.' },
      { word: 'перелёт', definition: 'путешествие птиц в тёплые края', example: 'Осенью у птиц начинается ___.' },
    ],
    memory: [],
  },
};

const treeWord = (word: string, strength: Strength, due = false) => ({
  lessonId: 'preview', word, strength, storedStrength: (strength === 'seed' ? 'sprout' : strength) as StoredStrength, due,
  nextReviewDate: TODAY, lastReviewDate: TODAY,
});
/** A tree with every kind of sprite: leaves, flowers, fruit and two words that need water. */
const GARDEN_WORDS = [
  ...['burrow', 'nocturnal', 'habitat'].map((w) => treeWord(w, 'flower')),
  ...['migrate', 'predator'].map((w) => treeWord(w, 'plant')),
  treeWord('camouflage', 'gold'),
  treeWord('ice cream', 'sprout', true),
  treeWord('well-known', 'plant', true),
  ...Array.from({ length: 6 }, (_, i) => treeWord(`word ${i + 1}`, 'flower')),
];
const flowersTree = (n: number) => wordTree(Array.from({ length: n }, (_, i) => treeWord(`f${i}`, 'flower')));

export default function QuestPreviewClient() {
  const params = useSearchParams();
  const view = params?.get('view') ?? 'quest';
  const fixture = FIXTURES[params?.get('lesson') ?? 'en'] ?? FIXTURES.en;
  const wanted = params?.get('word');
  const plan = useMemo(
    () => planQuest({ lesson: { id: `preview-${fixture.language}`, language: fixture.language, words: fixture.words }, memory: fixture.memory, today: TODAY, seed: 4 }),
    [fixture],
  );
  const after = useMemo(() => {
    const grow: Record<Strength, Strength> = { seed: 'sprout', sprout: 'plant', plant: 'flower', flower: 'flower', gold: 'gold' };
    return Object.fromEntries(plan.words.map((w, i) => [w.word, i % 3 === 2 ? w.before : grow[w.before]]));
  }, [plan]);

  // ?tree=up crosses into Young tree (stage-up moment); otherwise it grows inside the stage.
  const treeOutcome = { userId: 'preview', before: flowersTree(params?.get('tree') === 'up' ? 9 : 11), after: flowersTree(12) };
  if (view === 'quest' || view === 'intro') {
    return <WordQuest plan={plan} onExit={noop} onFinish={async () => ({ xp: 18, streak: 3, after, tree: treeOutcome })} />;
  }
  if (view === 'end') {
    return (
      <QuestFrame testId="quest-screen">
        <QuestEnd words={plan.words} correct={11} total={13} outcome={{ xp: 18, streak: 3, after, tree: treeOutcome }} onDone={noop} />
      </QuestFrame>
    );
  }
  if (view === 'tree-stages') {
    return (
      <QuestFrame testId="quest-screen">
        <div className="grid grid-cols-3 gap-3 py-4 lg:grid-cols-6">
          {TREE_STAGES.map((stage, i) => {
            const n = Math.ceil(TREE_THRESHOLDS[i] / 3);
            const tree = { ...flowersTree(n), leaves: i, flowers: Math.max(0, i - 2), fruits: Math.max(0, i - 4), dry: i === 3 ? 1 : 0 };
            return (
              <figure key={stage} className="flex flex-col items-center gap-1">
                <WordTreeArt tree={tree} label={stage} className="w-full" />
                <figcaption className="font-neo-display text-sm font-black">{stage}</figcaption>
              </figure>
            );
          })}
        </div>
      </QuestFrame>
    );
  }
  if (view === 'garden') {
    return (
      <QuestFrame testId="quest-screen">
        <WordGardenSheet open onOpenChange={noop} words={GARDEN_WORDS} tree={wordTree(GARDEN_WORDS)} questHref="#" />
      </QuestFrame>
    );
  }
  const type = view as QuestTaskType;
  const task = plan.tasks.find((t) => t.type === type && (!wanted || t.word === wanted)) ?? plan.tasks.find((t) => t.type === type);
  if (!task) return <p>No {view} task in this fixture.</p>;
  return (
    <QuestFrame testId="quest-screen" header={<QuestHud done={3} total={plan.tasks.length} combo={2} stars={3} onExit={noop} />}>
      {task.type === 'fill' ? (
        <QuestFillTask task={task} language={plan.language} stars={3} onSpendStar={noop} onAnswer={noop} onNext={noop} />
      ) : (
        <QuestChoiceTask task={task} language={plan.language} onAnswer={noop} onNext={noop} />
      )}
    </QuestFrame>
  );
}
