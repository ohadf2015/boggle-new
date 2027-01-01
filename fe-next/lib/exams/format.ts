/** Small display helpers the browser may use. */
export const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Where a value sits on the 50-150 scale, in percent from the low end. */
export const scalePosition = (value: number): number => Math.min(100, Math.max(0, value - 50));
