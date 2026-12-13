export function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function clean(value) {
  return value.replace(/[ \t]+$/gm, "").trim();
}

/** Remove source-PDF line wrapping while preserving Markdown structure. */
export function unwrapMarkdown(value) {
  const output = [];
  for (const rawLine of clean(value).split("\n")) {
    const line = rawLine.trimEnd();
    const trimmed = line.trimStart();
    const startsMarkdownBlock =
      /^#{1,6}\s/.test(trimmed) ||
      /^[-*+]\s/.test(trimmed) ||
      /^>/.test(trimmed) ||
      /^---+$/.test(trimmed);

    if (!trimmed || output.length === 0 || startsMarkdownBlock) {
      output.push(line);
      continue;
    }

    const previous = output.at(-1);
    if (!previous) {
      output.push(line);
    } else if (
      /^#{1,6}\s/.test(previous.trimStart()) ||
      /^---+$/.test(previous.trimStart())
    ) {
      output.push(line);
    } else {
      output[output.length - 1] = `${previous} ${trimmed}`;
    }
  }
  return output
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    // A link to another heading of the source document leads nowhere on a
    // card: keep its words.
    .replace(/\[([^\]\n]+)\]\(#[^)\s]*\)/g, "$1");
}

export function stripFrontmatter(value) {
  return value.replace(/^---\n[\s\S]*?\n---\n/, "");
}

export function headingSections(text, level) {
  const marker = "#".repeat(level);
  const pattern = new RegExp(`^${marker} (.+)$`, "gm");
  const matches = [...text.matchAll(pattern)];
  return matches.map((match, index) => ({
    heading: match[1].trim(),
    body: text.slice(match.index + match[0].length, matches[index + 1]?.index ?? text.length).trim(),
  }));
}

export function bulletFeatures(text, pattern = /^- \*\*([^*\n]+?):\*\*\s*/gm) {
  const matches = [...text.matchAll(pattern)];
  return matches.map((match, index) => ({
    name: match[1].trim(),
    // A list item's indented continuation lines are source wrapping, not
    // line breaks; a nested list item keeps its own line.
    rulesText: clean(text.slice(match.index + match[0].length, matches[index + 1]?.index ?? text.length))
      .replace(/\n[ \t]+(?![-*+]\s)(?=\S)/g, " "),
    index: match.index,
  }));
}

export function boldParagraphFeatures(text) {
  const pattern = /^\*\*([^*\n]+?):\*\*\s*/gm;
  const matches = [...text.matchAll(pattern)];
  return matches.map((match, index) => ({
    name: match[1].trim(),
    rulesText: clean(text.slice(match.index + match[0].length, matches[index + 1]?.index ?? text.length)),
  }));
}

export function tierFeatures(text, tierName) {
  const markerPattern = /^- \*\*(Foundation|Specialization|Mastery) Features?(?: — ([^:\n]+))?:\*\*[ \t]*/gm;
  const markers = [...text.matchAll(markerPattern)];
  const markerIndex = markers.findIndex((marker) => marker[1].toLowerCase() === tierName);
  if (markerIndex < 0) return [];
  const marker = markers[markerIndex];
  const body = text.slice(marker.index + marker[0].length, markers[markerIndex + 1]?.index ?? text.length);
  if (marker[2]) return [{ name: marker[2].trim(), rulesText: clean(body) }];

  const nestedPattern = /^  - \*([^*\n]+?):\*\s*/gm;
  const nested = [...body.matchAll(nestedPattern)];
  return nested.map((feature, index) => ({
    name: feature[1].trim(),
    rulesText: clean(body.slice(feature.index + feature[0].length, nested[index + 1]?.index ?? body.length)),
  }));
}
