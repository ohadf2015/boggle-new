/** A quoted "contains" pattern for use inside `.or()`, where a bare comma or bracket would start a new condition. */
export function orContains(term: string): string {
  const like = term.replace(/[\\%_]/g, '\\$&');
  return `"%${like.replace(/[\\"]/g, '\\$&')}%"`;
}
