import { experimentDefault, type ExperimentKey, type ExperimentVariant } from '@/lib/experiments';

/** Harness arms from the URL: ?exp=exp-arcade-first-move-v1:hold,exp-arcade-star-goals-v1:stars */
export function useExperiment<K extends ExperimentKey>(key: K) {
  const picked = new URLSearchParams(location.search).get('exp')?.split(',').map((p) => p.split(':')).find(([k]) => k === key)?.[1];
  return { variant: (picked ?? experimentDefault(key)) as ExperimentVariant<K>, trackExposure: () => undefined };
}
