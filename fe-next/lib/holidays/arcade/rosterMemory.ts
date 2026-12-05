import { MAX_PLAYERS } from './kit/passPlay';

const ROSTER = 'holiday-arcade-roster';
const PHONE = 'holiday-arcade-phone-name';

export interface SavedRoster {
  count: number;
  names: string[];
}

export function readRoster(): SavedRoster | null {
  try {
    const raw = JSON.parse(localStorage.getItem(ROSTER) ?? 'null') as Partial<SavedRoster> | null;
    if (!raw || !Array.isArray(raw.names)) return null;
    const names = Array.from({ length: MAX_PLAYERS }, (_, i) => (typeof raw.names?.[i] === 'string' ? raw.names[i] : ''));
    return { count: Math.max(1, Math.min(MAX_PLAYERS, Number(raw.count) || 1)), names };
  } catch {
    return null;
  }
}

export function saveRoster(count: number, names: string[]) {
  try {
    localStorage.setItem(ROSTER, JSON.stringify({ count, names }));
  } catch {
    // private mode: the names last for this visit only
  }
}

export function readPhoneName(): string {
  try {
    return localStorage.getItem(PHONE) ?? '';
  } catch {
    return '';
  }
}

export function savePhoneName(name: string) {
  try {
    localStorage.setItem(PHONE, name);
  } catch {
    // private mode: typed again next time
  }
}
