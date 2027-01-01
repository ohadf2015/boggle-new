import { blogPostPage } from '@/components/seo/blogPostPage';
import VocabularyPageClient from './PageClient';
import { contentByLocale } from './content';

export const revalidate = 86400;

const SLUG = 'vocabulary-building-strategies';

const metaTitles: Record<string, string> = {
  en: 'Vocabulary Building Strategies That Research Supports',
  he: 'אסטרטגיות לבניית אוצר מילים שהמחקר תומך בהן',
  sv: 'Strategier för ett större ordförråd: vad forskningen stöder',
  ja: '語彙を増やす方法：研究が支持する学び方',
  es: 'Estrategias para ampliar tu vocabulario, según la investigación',
  ru: 'Как расширить словарный запас: что подтверждают исследования',
};

const metaDescriptions: Record<string, string> = {
  en: 'How to learn new words and keep them: spaced repetition, active recall, word parts and word games. What studies support and how to fit it into a day.',
  he: 'איך לומדים מילים חדשות וזוכרים אותן: חזרה מרווחת, שליפה אקטיבית, שורשים ומשחקי מילים. מה המחקר תומך בו ואיך משלבים ביום.',
  sv: 'Så lär du dig nya ord och minns dem: utspridd repetition, aktiv återkallelse, orddelar och ordspel. Vad studier stöder och hur du får in det i vardagen.',
  ja: '新しい単語を覚えて忘れないために。間隔反復、能動的想起、語の成り立ち、ワードゲーム。研究が支持することと毎日の取り入れ方。',
  es: 'Cómo aprender palabras nuevas y no olvidarlas: repetición espaciada, recuerdo activo, partes de palabras y juegos. Qué respaldan los estudios.',
  ru: 'Как учить новые слова и не забывать их: интервальное повторение, активное припоминание, части слова и словесные игры.',
};

const page = blogPostPage({ slug: SLUG, metaTitles, metaDescriptions, contentByLocale, PageClient: VocabularyPageClient });

export const generateMetadata = page.generateMetadata;
export default page.Page;
