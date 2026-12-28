import styles from './depth.module.css';

const RTL = /[\u0590-\u05ff]/;

/** The word being spelled (or just accepted) as a row of standing letter blocks. */
export function WordBlocks({ word, accepted }: { word: string; accepted: boolean }) {
  const letters = [...word];
  return (
    <span data-testid="word-blocks" data-state={accepted ? 'ok' : 'live'} dir={RTL.test(word) ? 'rtl' : 'ltr'} className={styles.word} style={{ ['--n' as string]: Math.max(5, letters.length) }}>
      <span className="sr-only">{word}</span>
      {letters.map((ch, i) => (
        <span key={`${i}-${ch}`} aria-hidden="true" className={styles.letter} style={{ ['--i' as string]: i }}>{ch.toUpperCase()}</span>
      ))}
    </span>
  );
}
