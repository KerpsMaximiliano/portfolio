/**
 * Lightweight inline markup for data strings: `**text**` marks a key figure
 * or outcome. Parsed at build time into segments that the Rich component
 * renders as escaped text and <strong>, so data can never inject HTML.
 */
export interface RichSegment {
  text: string;
  strong: boolean;
}

export const parseRich = (source: string): RichSegment[] => {
  const parts = source.split('**');
  if (parts.length % 2 === 0) throw new Error(`Unbalanced ** markup in: "${source}"`);
  return parts.map((text, i) => ({ text, strong: i % 2 === 1 })).filter((s) => s.text.length > 0);
};

/** Plain text without markers (meta descriptions, llms.txt, OG cards). */
export const stripRich = (source: string) => parseRich(source).map((s) => s.text).join('');
