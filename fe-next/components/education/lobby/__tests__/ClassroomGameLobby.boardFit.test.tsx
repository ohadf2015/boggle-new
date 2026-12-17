import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, params?: unknown) => (params && typeof params === 'object' ? `${key}|${JSON.stringify(params)}` : key),
    language: 'en',
  }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'teacher-1', email: 't@lexiclash.test' }, profile: { display_name: 'Ms K' } }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/hooks/useClassroom', () => ({ useClassrooms: () => ({ createClassroom: vi.fn() }) }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ hasPro: false }) }));
vi.mock('@/hooks/useRecentGameSettings', () => ({ useRecentGameSettings: () => ({ saveConfig: vi.fn() }) }));
vi.mock('@/lib/education/telemetry', () => ({ trackEduLiveGameStarted: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/components/teacher/StarterPacksSection', () => ({ StarterPacksSection: () => null }));
vi.mock('../useRepeatLastSetup', () => ({ useRepeatLastSetup: () => ({ pending: false }) }));

let lessonWords: Array<{ word: string; definition?: string }> = [];
let lessonLanguage = 'es';
vi.mock('../useTeacherLobbyData', () => ({
  useTeacherLobbyData: () => ({
    lessons: [{ id: '1', name: 'Unit 3', language: lessonLanguage, words: lessonWords }],
    classrooms: [{ id: 'c1', name: 'Class' }],
    isLoading: false,
    isCreatingFromPack: false,
    selectedLessonIds: ['1'],
    setSelectedLessonIds: vi.fn(),
    selectedClassroomId: 'c1',
    setSelectedClassroomId: vi.fn(),
    createLessonFromPack: vi.fn(),
    fetchTeacherData: vi.fn(),
  }),
}));
const launch = vi.fn();
let startError: string | null = null;
vi.mock('../useClassroomLaunchSocket', () => ({
  useClassroomLaunchSocket: () => ({
    gameCode: 'WC0001', isStarting: false, startError, setStartError: vi.fn(), launch,
    socket: null, roomCreatedGameCode: null, startLiveGame: vi.fn(),
  }),
}));

import { ClassroomGameLobby } from '../../ClassroomGameLobby';

const TAX = ['TRIBUTARIO', 'TARIFA', 'Sujetos', 'Exigibilidad', 'contribuyente', 'Exención', 'Compensación', 'Prescripción', 'SENAE', 'SRI', 'PREDIAL', 'MULTA', 'DEUDA', 'FACTURA', 'coactiva', 'ADMINISTRACION', 'BASE', 'IVA'];

describe('ClassroomGameLobby — long words on a board game', () => {
  beforeEach(() => {
    launch.mockClear();
    sessionStorage.clear();
    startError = null;
  });

  it('GIVEN a list of long terms with no meanings WHEN a board game is picked THEN the lobby says how many words fit and offers the big board', () => {
    lessonWords = TAX.map((word) => ({ word }));
    render(<ClassroomGameLobby onBack={vi.fn()} />);
    expect(screen.getByTestId('lobby-board-fit-note')).toHaveTextContent('eduShell.host.boardFit.title');
    expect(screen.queryByTestId('lobby-board-fit-quiz')).not.toBeInTheDocument();
    expect(screen.getByTestId('lobby-board-fit-big')).toBeInTheDocument();
  });

  it('GIVEN the teacher keeps the board game THEN the note goes away and Go Live still launches Classic', () => {
    lessonWords = TAX.map((word) => ({ word }));
    render(<ClassroomGameLobby onBack={vi.fn()} />);
    fireEvent.click(screen.getByTestId('lobby-board-fit-keep'));
    expect(screen.queryByTestId('lobby-board-fit-note')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('lobby-go-live'));
    expect(launch.mock.calls[0][0].settings.gameMode).toBe('classic');
  });

  it('GIVEN a short list of short words THEN there is no note', () => {
    lessonWords = ['gato', 'perro', 'sol', 'mar', 'pan', 'luz'].map((word) => ({ word }));
    render(<ClassroomGameLobby onBack={vi.fn()} />);
    expect(screen.queryByTestId('lobby-board-fit-note')).not.toBeInTheDocument();
  });
});
