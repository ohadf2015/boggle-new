import { createContext, useContext } from 'react';

/** The word a first round names. Each mode's empty word line says it, so it never sits on the letters. */
const RoundHintContext = createContext<string | null>(null);

export const RoundHintProvider = RoundHintContext.Provider;
export const useRoundHint = () => useContext(RoundHintContext);
