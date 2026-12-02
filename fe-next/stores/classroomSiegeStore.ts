import { create } from 'zustand';
import type { SiegeView } from '@/shared/siege/engine';

/** Word Siege lives in its own store so the 1 Hz broadcast never re-renders the board. */
interface ClassroomSiegeStore {
  gameCode: string | null;
  view: SiegeView | null;
  receiveState: (view: SiegeView | null) => void;
  attachRoom: (gameCode: string | null) => void;
}

export const useClassroomSiegeStore = create<ClassroomSiegeStore>((set, get) => ({
  gameCode: null,
  view: null,
  receiveState: (view) => set({ view }),
  attachRoom: (gameCode) => {
    if (get().gameCode !== gameCode) set({ gameCode, view: null });
  },
}));

export const useSiegeActive = () => useClassroomSiegeStore((s) => s.view !== null);
