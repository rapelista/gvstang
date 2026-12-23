export interface TitlePart {
  text: string;
  /** A camelCase identifier such as `queryFn`: never uppercased. */
  keepCase: boolean;
}

const CAMEL_CASE = /(\b[a-z]+[A-Z]\w*)/;

/**
 * Splits a title for uppercase display type, isolating code identifiers whose
 * case carries meaning, and glues each em dash to the word before it.
 */
export function splitTitle(title: string): TitlePart[] {
  return title
    .replaceAll(' — ', '\u00A0— ')
    .split(CAMEL_CASE)
    .map((text, i) => ({ text, keepCase: i % 2 === 1 }))
    .filter(({ text }) => text !== '');
}
