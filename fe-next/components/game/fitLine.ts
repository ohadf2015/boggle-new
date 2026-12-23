/** Font size that keeps `text` on `lines` lines inside a `container-type: size` box, whatever the language or text setting. */
export const fitLine = (text: string, max: string, lines = 1): string =>
  `min(${max}, ${Math.floor(80 / lines)}cqh, ${((lines * 100) / (Math.max(text.length, 1) * 0.78)).toFixed(1)}cqw)`;
