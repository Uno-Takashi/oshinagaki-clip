/**
 * リリースに付ける zip を作る。`pnpm package`（先に `pnpm build` が走る）。
 * zip を展開したフォルダを、そのまま Chrome に読み込める。同梱したパッケージのライセンスも入れる。
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

import { zipSync } from "fflate";

interface Package {
  name: string;
  versions: string[];
  paths: string[];
  license: string;
}

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const json = (file: string) =>
  JSON.parse(readFileSync(path.join(root, file), "utf8")) as Record<string, unknown>;

const version = json("package.json")["version"];
if (typeof version !== "string" || json("dist/manifest.json")["version"] !== version) {
  throw new Error("package.json と public/manifest.json の version を揃えてください。");
}

/** ライセンスの本文は、パッケージに入っているものをそのまま使う。無いものがあれば、作らずに止まる。 */
function licenseText(directory: string, name: string): string {
  const file = readdirSync(directory).find((entry) => /^licen[cs]e/i.test(entry));
  if (!file) throw new Error(`${name} のライセンスの本文が見つかりません。`);
  return readFileSync(path.join(directory, file), "utf8").trim();
}

const listed = JSON.parse(
  execFileSync("pnpm", ["licenses", "list", "--prod", "--json"], { cwd: root, encoding: "utf8" }),
) as Record<string, Package[]>;
const bundled = Object.values(listed)
  .flat()
  .map(({ name, versions, paths, license }) => ({
    title: `${name} ${versions.join(", ")} (${license})`,
    text: licenseText(paths[0] ?? "", name),
  }));
// 開発用の依存だが、生成された CSS に中身が入る。
const styles = ["tailwindcss", "tw-animate-css"].map((name) => {
  const { version: own, license } = json(`node_modules/${name}/package.json`);
  return {
    title: `${name} ${String(own)} (${String(license)})`,
    text: licenseText(path.join(root, "node_modules", name), name),
  };
});
// src/components/ui/ は shadcn/ui から写したもの。本文は、このリポジトリと同じ MIT。
const shadcn = {
  title: "shadcn/ui (MIT)",
  text: readFileSync(path.join(root, "LICENSE"), "utf8")
    .trim()
    .replace(/^Copyright.*$/m, "Copyright (c) 2023 shadcn"),
};
const notices = [...bundled, ...styles, shadcn]
  .toSorted((a, b) => (a.title < b.title ? -1 : 1))
  .map(({ title, text }) => `${"=".repeat(80)}\n${title}\n${"=".repeat(80)}\n\n${text}\n`)
  .join("\n");

const files = readdirSync(dist, { recursive: true, encoding: "utf8" })
  .filter((file) => statSync(path.join(dist, file)).isFile())
  .toSorted();
const zip = zipSync({
  ...Object.fromEntries(
    files.map((file) => [file.split(path.sep).join("/"), readFileSync(path.join(dist, file))]),
  ),
  LICENSE: readFileSync(path.join(root, "LICENSE")),
  "THIRD_PARTY_LICENSES.txt": new TextEncoder().encode(notices),
});

const output = path.join(root, "artifacts", `oshinagaki-clip-${version}.zip`);
mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output, zip);
process.stdout.write(`${path.relative(root, output)} (${Math.round(zip.length / 1024)} KB)\n`);
