import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: Record<string, unknown>) => (params ? `${key}:${JSON.stringify(params)}` : key),
    language: 'en',
    dir: 'ltr',
  }),
}));
const track = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));
const ctaClick = vi.fn();
vi.mock('@/lib/education/reportProCtaClick', () => ({ reportProCtaClick: (...a: unknown[]) => ctaClick(...a) }));
const beaconShown = vi.fn();
vi.mock('@/lib/education/teacherProUpgradeBeacon', () => ({ beaconTeacherProUpgradeShown: (...a: unknown[]) => beaconShown(...a) }));

import AiListGenerator from '../AiListGenerator';

const json = (status: number, body: unknown) => Promise.resolve({ ok: status < 400, status, json: async () => body } as Response);
let fetchMock: ReturnType<typeof vi.fn>;

function setup(meter: unknown = { unlimited: false, used: 1, limit: 3 }) {
  fetchMock = vi.fn((_url: string, init?: RequestInit) => (init?.method === 'POST' ? json(500, {}) : json(200, meter)));
  vi.stubGlobal('fetch', fetchMock);
  const onEntries = vi.fn();
  render(<AiListGenerator language="es" gradeBand="g35" onEntries={onEntries} />);
  return { onEntries };
}

const open = () => fireEvent.click(screen.getByTestId('ai-list-open'));
const postBody = () => JSON.parse(fetchMock.mock.calls.find((c) => c[1]?.method === 'POST')![1].body);

describe('AiListGenerator', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllGlobals());

  it('Given the editor, When nothing is opened, Then no request is made', () => {
    setup();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('Given a free teacher with 1 of 3 used, When the panel opens, Then the meter shows the usage', async () => {
    setup();
    open();
    expect(await screen.findByTestId('ai-list-meter')).toHaveTextContent('eduLibrary.editor.ai.meter:{"used":1,"limit":3}');
  });

  it('Given a Pro teacher, When the panel opens, Then no meter is shown', async () => {
    setup({ unlimited: true, used: 0, limit: 3 });
    open();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.queryByTestId('ai-list-meter')).not.toBeInTheDocument();
  });

  it('Given the server could not read usage, When the panel opens or a list is generated, Then no meter is shown, not an unlimited claim', async () => {
    setup({ unknown: true } as never);
    open();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.queryByTestId('ai-list-meter')).not.toBeInTheDocument();
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'space' } });
    fetchMock.mockImplementation((_u: string, init?: RequestInit) =>
      init?.method === 'POST' ? json(200, { words: [{ word: 'moon', definition: 'x' }], dropped: 0, allowance: { unknown: true } }) : json(200, { unknown: true }),
    );
    fireEvent.click(screen.getByTestId('ai-list-generate'));
    await screen.findAllByTestId('ai-list-chip');
    expect(screen.queryByTestId('ai-list-meter')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ai-list-limit')).not.toBeInTheDocument();
  });

  it('Given the meter read fails, When the panel opens, Then the form still works and no upsell shows', async () => {
    fetchMock = vi.fn(() => Promise.reject(new Error('offline')));
    vi.stubGlobal('fetch', fetchMock);
    render(<AiListGenerator language="en" gradeBand={null} onEntries={vi.fn()} />);
    open();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'space' } });
    expect(screen.getByTestId('ai-list-generate')).toBeEnabled();
    expect(screen.queryByTestId('ai-list-limit')).not.toBeInTheDocument();
  });

  it('Given a topic, When generated, Then the words show as removable chips and only kept ones are added', async () => {
    const { onEntries } = setup();
    open();
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'la cocina' } });
    fetchMock.mockImplementation((_u: string, init?: RequestInit) =>
      init?.method === 'POST'
        ? json(200, {
            words: [{ word: 'sartén', definition: 'para freír' }, { word: 'horno', definition: 'para hornear' }],
            dropped: 1,
            allowance: { unlimited: false, used: 2, limit: 3 },
          })
        : json(200, { unlimited: false, used: 1, limit: 3 }),
    );
    fireEvent.click(screen.getByTestId('ai-list-generate'));
    expect(track).toHaveBeenCalledWith('ai_list_generate_clicked', expect.objectContaining({ source: 'topic', language: 'es' }));
    await screen.findAllByTestId('ai-list-chip');
    expect(postBody()).toMatchObject({ topic: 'la cocina', language: 'es', grade: 'g35', count: 15 });
    expect(screen.getByTestId('ai-list-dropped')).toBeInTheDocument();
    expect(screen.getByTestId('ai-list-meter')).toHaveTextContent('"used":2');

    fireEvent.click(screen.getByRole('button', { name: /sartén/ }));
    fireEvent.click(screen.getByTestId('ai-list-add'));
    expect(onEntries).toHaveBeenCalledWith([{ word: 'horno', definition: 'para hornear' }]);
    expect(track).toHaveBeenCalledWith('ai_list_generated', expect.objectContaining({ count: 2, kept: 1, language: 'es' }));
  });

  it('Given pasted text, When generated, Then the passage is sent as text', async () => {
    setup();
    open();
    fireEvent.click(screen.getByTestId('ai-list-source-text'));
    fireEvent.change(screen.getByTestId('ai-list-text'), { target: { value: 'Había una vez una cocina.' } });
    fireEvent.click(screen.getByTestId('ai-list-generate'));
    await waitFor(() => expect(postBody()).toMatchObject({ text: 'Había una vez una cocina.' }));
    expect(postBody().topic).toBeUndefined();
    expect(track).toHaveBeenCalledWith('ai_list_generate_clicked', expect.objectContaining({ source: 'text' }));
  });

  it('Given a free teacher at the limit, When the panel opens, Then the Pro link replaces the form and the limit is tracked once', async () => {
    setup({ unlimited: false, used: 3, limit: 3 });
    open();
    const link = await screen.findByTestId('ai-list-limit-cta');
    expect(link).toHaveAttribute('href', '/en/teacher/upgrade?source=ai_list_limit');
    expect(link).toHaveAttribute('target', '_blank');
    await waitFor(() => expect(beaconShown).toHaveBeenCalledWith(expect.objectContaining({ placement: 'ai_list_limit', count: 3, limit: 3 })));
    expect(screen.queryByTestId('ai-list-generate')).not.toBeInTheDocument();
    expect(track.mock.calls.filter((c) => c[0] === 'ai_list_limit_shown')).toHaveLength(1);
    fireEvent.click(link);
    expect(ctaClick).toHaveBeenCalledWith({ placement: 'ai_list_limit', locale: 'en', cta: 'teacher_pro_trial' });
  });

  it('Given the server answers 402, When generating, Then the limit state shows', async () => {
    setup();
    open();
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'space' } });
    fetchMock.mockImplementation((_u: string, init?: RequestInit) =>
      init?.method === 'POST' ? json(402, { code: 'ai_list_allowance', used: 3, limit: 3 }) : json(200, {}),
    );
    fireEvent.click(screen.getByTestId('ai-list-generate'));
    expect(await screen.findByTestId('ai-list-limit-cta')).toBeInTheDocument();
  });

  it('Given the AI is down, When generating, Then a try-again message shows', async () => {
    setup();
    open();
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'space' } });
    fireEvent.click(screen.getByTestId('ai-list-generate'));
    expect(await screen.findByTestId('ai-list-error')).toHaveTextContent('eduLibrary.editor.ai.error');
  });

  it('Given a typed topic, When Enter is pressed, Then the list is made', async () => {
    setup();
    open();
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'space' } });
    fireEvent.keyDown(screen.getByTestId('ai-list-topic'), { key: 'Enter' });
    await waitFor(() => expect(postBody()).toMatchObject({ topic: 'space' }));
  });

  it('Given an IME composition, When Enter confirms the characters, Then nothing is sent', () => {
    setup();
    open();
    fireEvent.change(screen.getByTestId('ai-list-topic'), { target: { value: 'うみ' } });
    fireEvent.keyDown(screen.getByTestId('ai-list-topic'), { key: 'Enter', isComposing: true, keyCode: 229 });
    expect(fetchMock.mock.calls.some((c) => c[1]?.method === 'POST')).toBe(false);
  });

  it('Given an empty topic, When looking at the form, Then generate is disabled', async () => {
    setup();
    open();
    expect(screen.getByTestId('ai-list-generate')).toBeDisabled();
  });
});
