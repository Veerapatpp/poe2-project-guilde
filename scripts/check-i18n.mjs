// Checks that en.ts, th.ts and ja.ts have exactly the same keys, and that every key used in
// src/**/*.tsx via t("...") exists. Dynamic keys (t(`res.${element}`)) are checked by TypeScript instead.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../src/", import.meta.url).pathname;
const keysOf = (file) => new Set([...readFileSync(join(root, "i18n", file), "utf8").matchAll(/^\s*"([\w.]+)":/gm)].map((m) => m[1]));
const messages = { en: keysOf("en.ts"), th: keysOf("th.ts"), ja: keysOf("ja.ts") };

const errors = [];
for (const locale of ["th", "ja"]) {
  for (const key of messages.en) if (!messages[locale].has(key)) errors.push(`${locale}.ts is missing "${key}"`);
  for (const key of messages[locale]) if (!messages.en.has(key)) errors.push(`${locale}.ts has unknown key "${key}"`);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : path.endsWith(".tsx") ? [path] : [];
  });
const used = new Set();
for (const file of walk(root)) {
  for (const match of readFileSync(file, "utf8").matchAll(/\bt\(\s*"([\w.]+)"/g)) {
    used.add(match[1]);
    if (!messages.en.has(match[1])) errors.push(`${file.replace(root, "src/")}: t("${match[1]}") has no English text`);
  }
}

if (errors.length > 0) {
  console.error(`i18n check failed (${errors.length}):`);
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}
const unused = [...messages.en].filter((key) => !used.has(key) && !/^(res\.(fire|cold|lightning|chaos)|home\.timer\.)/.test(key));
console.log(`i18n OK: ${messages.en.size} keys x 3 languages.${unused.length ? ` Unused: ${unused.join(", ")}` : ""}`);
