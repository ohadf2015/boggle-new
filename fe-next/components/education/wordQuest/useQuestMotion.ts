'use client';

import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import s from './questMotion.module.css';

export type QuestAnim = 'press' | 'rise' | 'pop' | 'shake' | 'revealLate' | 'flash' | 'sweep' | 'dim' | 'pulseOnce';

/** Reduced motion (OS or the app's effects switch): fades only, nothing moves. '' = no animation. */
const REDUCED: Record<QuestAnim, string | undefined> = {
  press: '',
  rise: s.fade,
  pop: s.fade,
  shake: '',
  revealLate: s.revealLate,
  flash: '',
  sweep: '',
  dim: s.dim,
  pulseOnce: '',
};

export function useQuestMotion() {
  const reduced = useEduReducedMotion();
  return { reduced, anim: (name: QuestAnim) => (reduced ? REDUCED[name] : s[name]) ?? '' };
}
