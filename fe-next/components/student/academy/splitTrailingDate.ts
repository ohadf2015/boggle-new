/**
 * Teacher/auto-generated lesson names often end in a date, "WORDS TO RE-LEARN
 * (10/24/2026)". Shouted at title size it competes with the name, so the hero
 * peels it off and sets it smaller. Only a trailing "(d/m/y)" style group moves:
 * "Band (1/2) words" stays whole, and a title that is nothing but a date stays
 * a title.
 */
const TRAILING_DATE = /^(.*\S)\s+(\(\s*(?:\d{1,4}[/.\-]\d{1,2}[/.\-]\d{1,4})\s*\))\s*$/;

export function splitTrailingDate(label: string): { title: string; date: string | null } {
  const m = TRAILING_DATE.exec(label);
  return m ? { title: m[1], date: m[2] } : { title: label, date: null };
}
