/**
 * Unique twist mechanic types for each boss
 * Each modifies gameplay in a distinct way during boss levels
 */
export type BossTwistType =
  | 'popQuiz'           // Ms. Grammar - word category requirements
  | 'hiveMind'          // Spelling Bee - sticky tiles + synonym pairs
  | 'etymologyDig'      // Professor Thesaurus - root word chains
  | 'idiomBattle'       // Captain Metaphor - idiom word challenges
  | 'assemblyLine'      // Baron Buildaword - compound word construction
  | 'scrambledReality'  // Puzzle Master - anagram chaos
  | 'mirrorMatch'       // Reflection King - palindrome power
  | 'stellarForge'      // Cosmic Wordsmith - evolving letters
  | 'babelSummit'       // Linguist Sage - multilingual challenges
  | 'finalWord';        // Lexicon Dragon - all mechanics combined
