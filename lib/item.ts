import { readFile } from "node:fs/promises";
import { join } from "node:path";

type CssTree = { [selector: string]: string | CssTree };

const toCss = (tree: CssTree, depth = 0): string =>
  Object.entries(tree)
    .map(([key, value]) => {
      const pad = "  ".repeat(depth);
      return typeof value === "string"
        ? `${pad}${key}: ${value};`
        : `${pad}${key} {\n${toCss(value, depth + 1)}\n${pad}}`;
    })
    .join("\n");

/**
 * The built registry item, read while the effect's page is prerendered. It is the same JSON the
 * shadcn CLI installs from, so the code on the page cannot drift from what ships.
 * Server only: it reads the disk.
 */
export async function readItem(slug: string) {
  const file = join(process.cwd(), "public", "r", `${slug}.json`);
  const item = JSON.parse(await readFile(file, "utf8")) as {
    description: string;
    files: { content: string }[];
    css?: CssTree;
  };
  return {
    code: item.files[0].content,
    /** Null for the effects that need no keyframes, which is most of them. */
    css: item.css ? toCss(item.css) : null,
    /** The long description the CLI ships: what to know before using the effect. */
    notes: item.description,
  };
}
