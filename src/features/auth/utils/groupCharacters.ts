/** Splits a long code into groups of four, so it is easier to copy by hand. */
export function groupCharacters(value: string, separator: string): string {
  return value.match(/.{1,4}/g)?.join(separator) ?? '';
}
