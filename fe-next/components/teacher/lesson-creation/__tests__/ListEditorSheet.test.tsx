import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: Record<string, unknown>) => (params ? `${key}:${JSON.stringify(params)}` : key),
    language: 'en',
    dir: 'ltr',
  }),
}));
vi.mock('@/components/teacher/WordListEditor', () => ({
  default: ({ words }: { words: { word: string }[] }) => <div data-testid="word-details-editor">{words.length}</div>,
}));

const googleAi = vi.hoisted(() => ({ on: true }));
vi.mock('@/lib/ai-service/googleAiSwitch', () => ({
  get GOOGLE_AI_ON() {
    return googleAi.on;
  },
}));
vi.mock('../AiListGenerator', () => ({
  default: ({ onEntries, gradeBand }: { onEntries: (e: { word: string; definition?: string }[]) => void; gradeBand: string | null }) => (
    <button data-testid="ai-list-fake" data-grade={gradeBand ?? ''} onClick={() => onEntries([{ word: 'nebula', definition: 'a cloud in space' }, { word: 'osmosis' }])} />
  ),
}));

import ListEditorSheet, { emptyListDraft } from '../ListEditorSheet';

function setup(overrides: Partial<Parameters<typeof ListEditorSheet>[0]> = {}) {
  const onSave = vi.fn(async () => true);
  render(
    <ListEditorSheet
      open
      onOpenChange={() => {}}
      initial={emptyListDraft('en')}
      classrooms={[{ id: 'c1', name: 'Period 3' }]}
      onSave={onSave}
      {...overrides}
    />,
  );
  return { onSave };
}

const box = () => screen.getByTestId('list-paste-box') as HTMLTextAreaElement;
const chips = () => within(screen.getByTestId('list-word-chips')).queryAllByTestId('list-word-chip');

describe('ListEditorSheet', () => {
  beforeEach(() => vi.clearAllMocks());

  it('turns a pasted list into chips instantly, with no separate add step', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'osmosis\nnucleus\nenzyme' } });
    expect(chips().map((c) => c.textContent)).toEqual([
      expect.stringContaining('osmosis'),
      expect.stringContaining('nucleus'),
      expect.stringContaining('enzyme'),
    ]);
    expect(box().value).toBe('');
    expect(screen.queryByTestId('lesson-paste-add')).not.toBeInTheDocument();
  });

  it('Given AI-made words, When the teacher adds them, Then they join the list as chips without duplicates', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'osmosis' } });
    fireEvent.click(screen.getByTestId('ai-list-fake'));
    expect(chips().map((c) => c.textContent)).toEqual([expect.stringContaining('osmosis'), expect.stringContaining('nebula')]);
  });

  it('Given Google AI is off, When the editor opens, Then the AI list tool is not offered', () => {
    googleAi.on = false;
    try {
      setup();
      expect(screen.queryByTestId('ai-list-fake')).not.toBeInTheDocument();
      expect(box()).toBeInTheDocument();
    } finally {
      googleAi.on = true;
    }
  });

  it('commits a word as soon as a separator is typed and keeps the unfinished fragment', () => {
    setup();
    fireEvent.change(box(), { target: { value: 'apple, banana, ki' } });
    expect(chips()).toHaveLength(2);
    expect(box().value).toBe('ki');
  });

  it('saves the half-typed word too — Save never silently drops what is in the box', async () => {
    const { onSave } = setup();
    fireEvent.change(screen.getByTestId('list-title'), { target: { value: 'Fruits' } });
    fireEvent.change(box(), { target: { value: 'apple, kiwi' } });
    fireEvent.click(screen.getByTestId('list-save'));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    const draft = onSave.mock.calls[0][0] as { name: string; words: { word: string }[] };
    expect(draft.name).toBe('Fruits');
    expect(draft.words.map((w) => w.word)).toEqual(['apple', 'kiwi']);
  });

  it('explains inline why Save cannot run instead of failing silently', () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByTestId('list-save'));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByTestId('list-save-hint')).toHaveTextContent('eduLibrary.editor.needTitle');
  });

  it('skips duplicates and says so', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'apple, Apple, pear' } });
    expect(chips()).toHaveLength(2);
    expect(screen.getByTestId('list-paste-feedback')).toHaveTextContent('eduLibrary.editor.skippedDuplicates');
  });

  it('flags a word in the wrong script on its chip', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'apple, שלום' } });
    const flagged = chips()[1];
    expect(flagged).toHaveAttribute('data-issue', 'wrongScript');
  });

  it('removes a chip', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'apple, pear' } });
    fireEvent.click(within(chips()[0]).getByRole('button', { name: /eduLibrary.editor.removeWord/ }));
    expect(chips()).toHaveLength(1);
  });

  it('edits a definition from the chip', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'apple' } });
    fireEvent.click(within(chips()[0]).getByTestId('list-word-chip-open'));
    fireEvent.change(screen.getByTestId('list-word-definition'), { target: { value: 'a red fruit' } });
    expect(chips()[0]).toHaveTextContent('a red fruit');
  });

  it('reads word - definition lines', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'osmosis - water moving, slowly' } });
    expect(chips()[0]).toHaveTextContent('water moving, slowly');
  });

  it('is a full-screen sheet on phones', () => {
    setup();
    const sheet = screen.getByTestId('list-editor-sheet');
    expect(sheet.className).toMatch(/h-dvh/);
    expect(sheet.className).toMatch(/max-w-none/);
    expect(sheet.className).toMatch(/bg-edu-surface/);
  });

  it('keeps language, grade, topic and sharing behind one collapsed row', () => {
    setup();
    const toggle = screen.getByTestId('list-advanced-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('switch', { name: /eduLibrary.share.toggle/ })).toBeNull();
  });

  it('offers a Share to Discover switch', () => {
    const { onSave } = setup({ initial: { ...emptyListDraft('en'), name: 'Fruits', words: [{ word: 'apple', canIntegrate: true }] } });
    fireEvent.click(screen.getByTestId('list-advanced-toggle'));
    fireEvent.click(screen.getByRole('switch', { name: /eduLibrary.share.toggle/ }));
    fireEvent.click(screen.getByTestId('list-save'));
    return waitFor(() => expect((onSave.mock.calls[0][0] as { isPublic: boolean }).isPublic).toBe(true));
  });
});

describe('ListEditorSheet — single words only', () => {
  it('drops multi-word terms from a paste and names them', () => {
    setup();
    fireEvent.paste(box(), { clipboardData: { getData: () => 'osmosis\nRely on\nHospice care' } });
    expect(chips()).toHaveLength(1);
    expect(screen.getByTestId('list-paste-rejected')).toHaveTextContent('teacher.lesson.singleWordsOnly');
    expect(screen.getByTestId('list-paste-rejected')).toHaveTextContent('Rely on');
  });

  it('will not save an older list that still has multi-word terms', async () => {
    const { onSave } = setup({
      initial: {
        ...emptyListDraft('en'),
        id: 'l1',
        name: 'If you are reading this....',
        words: [{ word: 'Blood transfusion', canIntegrate: false }, { word: 'rely', canIntegrate: true }],
      },
    });
    fireEvent.click(screen.getByTestId('list-save'));
    expect(screen.getByTestId('list-save-hint')).toHaveTextContent('teacher.lesson.singleWordsOnly');
    expect(screen.getByTestId('list-save-hint')).toHaveTextContent('Blood transfusion');
    expect(onSave).not.toHaveBeenCalled();
  });
});
