import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const playLink = "https://webcodingcat.github.io/cat-a-pult/";

function targets(markdown: string): string[] {
  const found: string[] = [];
  for (const m of markdown.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)/g))
    found.push(m[1] ?? "");
  for (const m of markdown.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(\s|$)/gm))
    found.push(m[1] ?? "");
  for (const m of markdown.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/g))
    found.push(m[1] ?? "");
  return found;
}

test("docs/DOC_01", () => {
  const readme = read("README.md");
  expect(readme).toContain(playLink);

  const badges = [
    ...readme.matchAll(
      /\[!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)\]\(\s*([^)\s]+)[^)]*\)/g,
    ),
  ].map((m) => ({
    image: m[1] ?? "",
    link: m[2] ?? "",
  }));
  expect(
    badges.some((b) => /ci\.yml/.test(b.image) || /ci\.yml/.test(b.link)),
    "CI badge",
  ).toBe(true);
  expect(
    badges.some(
      (b) => /licen[cs]e/i.test(b.image) || /licen[cs]e/i.test(b.link),
    ),
    "licence badge",
  ).toBe(true);
  expect(
    badges.some((b) => b.link.replace(/\/?$/, "/") === playLink),
    "play link badge",
  ).toBe(true);

  // Exactly one image apart from the badges, under docs/images/.
  const badgeImages = new Set(badges.map((b) => b.image));
  const images = [
    ...[...readme.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)/g)].map(
      (m) => m[1] ?? "",
    ),
    ...[...readme.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map(
      (m) => m[1] ?? "",
    ),
  ].filter((src) => !badgeImages.has(src));
  expect(images, "images apart from the badges").toHaveLength(1);
  expect(images[0]?.replace(/^\.\//, ""), "screenshot location").toMatch(
    /^docs\/images\/[^/]+$/,
  );

  const relative = targets(readme).filter(
    (t) => t && !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(t),
  );
  for (const target of relative) {
    const path = decodeURIComponent(target.replace(/[?#].*$/, ""));
    expect(existsSync(resolve(root, path)), `README link ${target}`).toBe(true);
  }
});

test("docs/DOC_02", () => {
  const scripts = Object.keys(JSON.parse(read("package.json")).scripts ?? {});
  const docs = read("docs/README.md");
  expect(scripts.length).toBeGreaterThan(0);
  for (const script of scripts) {
    const escaped = script.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    expect(
      new RegExp(`npm (run )?${escaped}(?![\\w:-])`).test(docs),
      `script ${script}`,
    ).toBe(true);
  }
});
