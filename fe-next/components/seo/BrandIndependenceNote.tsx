export const BRAND_INDEPENDENCE_NOTE = {
  en: 'LexiClash is an independent word game. It is not affiliated with or endorsed by Hasbro; Boggle is a trademark of Hasbro.',
  he: 'LexiClash הוא משחק מילים עצמאי. אין לו קשר לחברת Hasbro והוא לא קיבל ממנה אישור או תמיכה; Boggle (בוגל) הוא סימן מסחר של Hasbro.',
  es: 'LexiClash es un juego de palabras independiente. No está afiliado a Hasbro ni cuenta con su respaldo; Boggle es una marca comercial de Hasbro.',
  sv: 'LexiClash är ett fristående ordspel. Det har ingen koppling till Hasbro och stöds inte av Hasbro; Boggle är ett varumärke som tillhör Hasbro.',
  ja: 'LexiClashは独立した単語ゲームです。Hasbroとは提携しておらず、同社の承認や推奨も受けていません。BoggleはHasbroの商標です。',
  ru: 'LexiClash — независимая игра в слова. Она не связана с компанией Hasbro и не одобрена ею; Boggle («Боггл») — товарный знак Hasbro.',
} as const;

export function BrandIndependenceNote({ locale }: { locale: string }) {
  const text = BRAND_INDEPENDENCE_NOTE[locale as keyof typeof BRAND_INDEPENDENCE_NOTE] ?? BRAND_INDEPENDENCE_NOTE.en;
  return <p className="max-w-xl text-sm leading-relaxed text-neo-white/70 edu-sky:text-edu-ink/70">{text}</p>;
}
