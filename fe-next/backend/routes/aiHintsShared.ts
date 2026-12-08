export interface HintLevel {
  level: number;
  hint: string;
  unlockCost: number;
}

export interface HintGenerationResponse {
  hints: HintLevel[];
  category: string;
  exampleSentence: string;
  wordType?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  lettersToEliminate?: string[];
  tokenUsage?: { input: number; output: number };
}

export const LANGUAGE_CONFIG: Record<string, { name: string; vowels: string[]; alphabet: string }> = {
  en: { name: 'English', vowels: ['A', 'E', 'I', 'O', 'U'], alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  he: { name: 'Hebrew', vowels: ['א', 'ע', 'י', 'ו'], alphabet: 'אבגדהוזחטיכלמנסעפצקרשת' },
  sv: { name: 'Swedish', vowels: ['A', 'E', 'I', 'O', 'U', 'Y', 'Å', 'Ä', 'Ö'], alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ' },
  ja: { name: 'Japanese', vowels: ['あ', 'い', 'う', 'え', 'お', 'ア', 'イ', 'ウ', 'エ', 'オ'], alphabet: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん' },
  es: { name: 'Spanish', vowels: ['A', 'E', 'I', 'O', 'U', 'Á', 'É', 'Í', 'Ó', 'Ú'], alphabet: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ' },
  ru: { name: 'Russian', vowels: ['А', 'Е', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я'], alphabet: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ' },
  fr: { name: 'French', vowels: ['A', 'E', 'I', 'O', 'U', 'Y', 'À', 'Â', 'É', 'È', 'Ê', 'Ë', 'Î', 'Ï', 'Ô', 'Ù', 'Û', 'Ü', 'Ÿ'], alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  de: { name: 'German', vowels: ['A', 'E', 'I', 'O', 'U', 'Ä', 'Ö', 'Ü'], alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜß' },
};
