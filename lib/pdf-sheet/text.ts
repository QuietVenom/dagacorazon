import { TEXT_FIT, type FieldBox } from "@/lib/pdf-sheet/template";

/**
 * How wide a text is and how tall a line is at a size, in points. The PDF
 * library's font answers it in the browser; a test passes its own.
 */
export interface TextMeasure {
  width: (text: string, size: number) => number;
  lineHeight: (size: number) => number;
}

/** A text and the size it is written at. `whole` is false when it was cut. */
export interface FittedText {
  text: string;
  size: number;
  whole: boolean;
}

/**
 * Card text is markdown. Plain text for a form field: no emphasis marks, no
 * quote marks, a paragraph's soft line breaks joined, one list item per line.
 */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\*+/g, "")
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.replace(/^> ?/, "").trimEnd())
        .reduce<string[]>((lines, line) => {
          const item = /^\s*- /.test(line);
          if (item || lines.length === 0) {
            return [...lines, item ? line.replace(/^\s*- /, "• ") : line.trim()];
          }
          return [...lines.slice(0, -1), `${lines[lines.length - 1]} ${line.trim()}`];
        }, [])
        .join("\n"),
    )
    .filter(Boolean)
    .join("\n");
}

/** A feature as one text: its name, then its rule. */
export const namedText = (name: string, text: string): string =>
  `${name}: ${plainText(text)}`;

// The characters of Windows-1252 above Latin-1, which the fields' font draws.
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

/** What a character the font cannot draw is written as. */
const REPLACEMENTS: Readonly<Record<string, string>> = {
  "−": "-",
  "→": "->",
  "←": "<-",
  "×": "x",
  "≤": "<=",
  "≥": ">=",
  "\t": " ",
};

const drawable = (character: string): boolean => {
  const code = character.codePointAt(0) ?? 0;
  if (character === "\n") return true;
  if (code < 0x20 || (code >= 0x7f && code < 0xa0)) return false;
  return code <= 0xff || WIN_ANSI_EXTRA.has(character);
};

/**
 * Text the fields' font can draw: a character outside it becomes its plain
 * form (a minus sign a hyphen, an accented letter the font lacks its base
 * letter), and one with no plain form becomes "?".
 */
export function fieldText(text: string): string {
  return [...text.replace(/\r\n?/g, "\n")]
    .map((character) => {
      if (drawable(character)) return character;
      const replacement = REPLACEMENTS[character];
      if (replacement !== undefined) return replacement;
      const base = [...character.normalize("NFKD")].filter(drawable).join("");
      return base || (/\p{Cc}|\p{Cf}|\p{Mn}/u.test(character) ? "" : "?");
    })
    .join("");
}

/** The lines a text takes in a width at a size, breaking between words. */
function lineCount(
  text: string,
  size: number,
  width: number,
  measure: TextMeasure,
): number {
  let lines = 0;
  for (const paragraph of text.split("\n")) {
    lines += 1;
    let line = "";
    for (const word of paragraph.split(/ +/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure.width(next, size) > width) {
        lines += 1;
        line = word;
      } else {
        line = next;
      }
    }
  }
  return lines;
}

function fitsAt(
  text: string,
  size: number,
  box: FieldBox,
  measure: TextMeasure,
): boolean {
  const width = box.width - TEXT_FIT.inset * 2;
  const height = box.height - TEXT_FIT.inset * 2;
  return lineCount(text, size, width, measure) * measure.lineHeight(size) <= height;
}

/** The largest size of the declared ones at which the text fits its box. */
export function fittingSize(
  text: string,
  box: FieldBox,
  measure: TextMeasure,
): number | null {
  return TEXT_FIT.sizes.find((size) => fitsAt(text, size, box, measure)) ?? null;
}

/**
 * The text for a multi-line field: whole at the largest size that fits, or at
 * the smallest size cut at a word and ended with "…".
 */
export function fitText(
  raw: string,
  box: FieldBox,
  measure: TextMeasure,
): FittedText {
  const text = fieldText(raw);
  const size = fittingSize(text, box, measure);
  if (size !== null) return { text, size, whole: true };
  const smallest = TEXT_FIT.sizes[TEXT_FIT.sizes.length - 1];
  const words = text.split(/(?<=\s)/);
  let low = 0;
  let high = words.length;
  // The longest run of words that fits with the mark of the cut.
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const candidate = `${words.slice(0, middle).join("").trimEnd()}…`;
    if (fitsAt(candidate, smallest, box, measure)) low = middle;
    else high = middle - 1;
  }
  return {
    text: `${words.slice(0, low).join("").trimEnd()}…`,
    size: smallest,
    whole: false,
  };
}
