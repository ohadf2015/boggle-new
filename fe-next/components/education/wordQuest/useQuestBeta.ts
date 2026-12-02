import { useAuth } from '@/contexts/AuthContext';

/** The quest, its task modes and the word tree are an admin-only beta; false until the profile says otherwise. */
export function useQuestBeta(): boolean {
  return useAuth().isAdmin === true;
}
