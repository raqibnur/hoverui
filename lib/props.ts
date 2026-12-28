export type EffectProp = {
  name: string;
  type: string;
  required: boolean;
  /** As it is written in the component, or null when leaving it out means something else. */
  fallback: string | null;
  description: string;
};

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/** The text of a comment, without its stars. */
const said = (comment: string) =>
  oneLine(comment.replace(/^\s*\/\*\*|\*\/\s*$/g, "").replace(/^\s*\*\s?/gm, ""));

/**
 * The start of a comment: up to three sentences. The rest is in the code, for whoever opens it,
 * and so is anything that points at this repository's own rules.
 */
function short(text: string) {
  const kept: string[] = [];
  for (const sentence of text.split(/(?<=[.!?])\s+(?=[A-Z`])/)) {
    if (/SCOPE|\bG\d|\bby contract\b/.test(sentence)) break;
    if (kept.length === 3 || (kept.length && kept.join(" ").length + sentence.length > 260)) break;
    kept.push(sentence);
  }
  return kept.join(" ");
}

/** The part up to the brace that closes the one before it. */
function inside(source: string) {
  let depth = 1;
  for (let i = 0; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}" && --depth === 0) return source.slice(0, i);
  }
  return source;
}

/**
 * An effect's own props, read from the file it installs: the names and the comments from its
 * props type, the defaults from its signature. So the table on its page is the code, and cannot
 * say anything the code does not. Everything here relies on how the effects are formatted, which
 * is why a page that finds no props, or one without a comment, fails the build (`propsOf`).
 */
export function propsOf(slug: string, component: string, code: string): EffectProp[] {
  // The buttons that can also be links keep theirs in a type of its own.
  const start =
    /type \w+OwnProps = \{/.exec(code) ?? new RegExp(`type ${component}Props\\b[^{]*\\{`).exec(code);
  if (!start) throw new Error(`${slug}: no ${component}Props type to read its settings from.`);
  const type = inside(code.slice(start.index + start[0].length));
  const signature = new RegExp(`function ${component}\\(\\{`).exec(code);
  const defaults = signature ? inside(code.slice(signature.index + signature[0].length)) : "";

  // Only the props themselves are two spaces in. A field of an object type is further.
  const props = [...type.matchAll(/(?:^ {2}(\/\*\*(?:(?!\*\/)[\s\S])*\*\/)\n)?^ {2}(\w+)(\??): ([\s\S]*?);(?=\n(?: {2}\S|\n|$)|$)/gm)].map(
    ([, comment, name, optional, kind]): EffectProp => ({
      name,
      type: oneLine(kind).replace(/\bReact\./g, ""),
      required: !optional,
      fallback: new RegExp(`^ {2}${name}(?:: \\w+)? = (.+),$`, "m").exec(defaults)?.[1] ?? null,
      description: comment ? short(said(comment)) : "",
    }),
  );
  if (!props.length || props.some(({ description }) => !description)) {
    throw new Error(`${slug}: a setting in ${component}Props has nothing said about it.`);
  }
  return props.map((prop) => ({ ...prop, fallback: literal(prop.fallback, code) }));
}

/** A default as a value. One held in a constant is looked up, and one worked out is left out. */
function literal(fallback: string | null, code: string) {
  const held = fallback && /^[A-Z_]+$/.test(fallback) && new RegExp(`const ${fallback} =\\s+(.+?);`).exec(code);
  const value = held ? held[1] : fallback;
  return value && /^(["'\d-]|true|false)/.test(value) ? value : null;
}

/** The HTML elements whose attributes it takes as well, such as `a` and `button`. */
export const elementsOf = (code: string) => [
  ...new Set([...code.matchAll(/ComponentPropsWithoutRef<"([a-z]+)">/g)].map(([, tag]) => tag)),
];
