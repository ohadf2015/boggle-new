import { blogPostPage } from '@/components/seo/blogPostPage';
import WhyAddictivePageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'why-word-games-are-addictive';

const metaTitles: Record<string, string> = {
  en: 'Why Word Games Are So Addictive: Dopamine, Flow and More',
  he: 'למה אי אפשר להפסיק לשחק משחקי מילים - הפסיכולוגיה מאחורי ההתמכרות',
  sv: 'Varfor Du Inte Kan Sluta Spela Ordspel - Psykologin Forklarad',
  ja: 'ワードゲームがやめられない理由 - 心理学で解説',
  es: 'Por Que No Puedes Dejar de Jugar Juegos de Palabras - La Psicologia Explicada',
  ru: 'Почему ты не можешь остановиться - психология словесных игр',
};

const metaDescriptions: Record<string, string> = {
  en: "Each word you find pays out a small dopamine hit, flow makes an hour feel like ten minutes, and an unfinished board keeps nagging at you. Here's why.",
  he: 'גלו למה משחקי מילים כל כך ממכרים. למדו על דופמין, מצבי זרימה, אפקט זייגרניק, ומדע המוח מאחורי הדחף ל"עוד סיבוב אחד."',
  sv: 'Upptack varfor ordspel ar sa beroendeframkallande. Lar dig om dopamin, flowtillstand, Zeigarnikeffekten och neurovetenskapen bakom "bara en runda till."',
  ja: 'ワードゲームがなぜこんなに中毒性があるのか発見しよう。ドーパミン、フロー状態、ツァイガルニク効果、「あと1ラウンドだけ」の神経科学を解説。',
  es: 'Descubre por que los juegos de palabras son tan adictivos. Aprende sobre dopamina, estados de flujo, el efecto Zeigarnik y la neurociencia detras de "solo una ronda mas."',
  ru: 'Откройте для себя науку за словесными играми — дофамин, состояние потока, эффект Зейгарник и нейробиологию того, почему твой мозг хочет «еще один раунд».',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: WhyAddictivePageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
