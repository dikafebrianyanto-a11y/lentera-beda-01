// main.ts — penyerahan Lentera Beda untuk grader make.fun.
// Menyalin game/ dan screenshots/ dari repo ke direktori keluaran, lalu menulis
// dossier.json dengan buildDossier dari vendor/makefun-game.ts (salinan kit, utuh).
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

// Batas dossier bounty ini: teks 160 KiB, maks 4 tangkapan layar @256 KiB,
// game/ maks 993 entri dan 48 MiB.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) {
    throw new Error(`Lentera Beda: ${name}/ tidak ada di repo`);
  }
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree("game");
  copyTree("screenshots");
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  const gameFiles = countFiles(join(outputDir, "game"));
  const shots = readdirSync(join(outputDir, "screenshots")).filter((f) => !f.startsWith("."));
  console.log(
    `Lentera Beda: ${gameFiles} berkas game, ${shots.length} tangkapan layar (${shots.join(", ")}), ` +
    `dossier ${dossier.byteLength} byte -> ${outputDir}`,
  );
}

main();
