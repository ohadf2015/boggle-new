/** Tool names, titles and descriptions: shared by the server and its SEP-2127 card. */

export const TOOL_META = {
  get_daily_challenge: {
    title: "Today's daily challenge",
    description:
      "Today's LexiClash daily challenge (resets at midnight UTC): puzzle number, the daily modes with play links, " +
      'and the word of the day with its definition. Does not reveal puzzle answers.',
  },
  get_game_modes: {
    title: 'Game modes and rules',
    description:
      'How to play LexiClash: the Classic, Blast and Word Hunt modes step by step, the scoring table, ' +
      'supported languages and a play link for each mode.',
  },
  check_word: {
    title: 'Check a word',
    description:
      'Check whether a word is accepted by the LexiClash game dictionary in a language (the same check the game ' +
      'runs). Words need at least 2 letters.',
  },
  get_play_links: {
    title: 'Links to start or join a game',
    description:
      'Links a person opens to play: start a multiplayer room, play solo, open the daily challenge, or join a ' +
      'friend’s or class room by its code. Builds links only; it does not create a room.',
  },
  build_reteach_links: {
    title: 'Classroom reteach links',
    description:
      'For teachers: turn the words a class missed into a share link and a host link for a 3-minute LexiClash ' +
      'reteach round. Class-level only; never send student names. Builds links; nothing is saved.',
  },
} as const satisfies Record<string, { title: string; description: string }>;

export type McpToolName = keyof typeof TOOL_META;
export const MCP_TOOL_NAMES = Object.keys(TOOL_META) as McpToolName[];
