export const MOST: number;
export const COMMON: string;
export const RARE: string;
export const TYPE: string;

/** The concept pages with the common word, with the rare word and of the type `TYPE`. */
export type Found = { common: number; rare: number; typed: number };

export function writeSyntheticBundle(dir: string, pages: number, name?: string): Found;

export function writeSyntheticLibrary(
  dir: string,
  pages: number,
): {
  file: string;
  bundles: { name: string; pages: number; found: Found }[];
  found: Found;
};
