/** Read on every request, so a change of the variable needs no new build. */
export const isV2Open = (): boolean => process.env.V2_CLOSED !== '1';
