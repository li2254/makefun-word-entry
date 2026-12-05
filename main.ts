// EMBERLEX entry point.
// The whole word-battle game is the single offline page in game/index.html.
// Staging is deliberately boring: copy the game folder and the screenshot
// folder into the output directory, then let the vendored dossier builder
// produce the summary the judge reads. For a local check, set
// MAKEFUN_OUTPUT_DIR to a scratch directory before running node main.ts.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(destination, { recursive: true });

for (const folder of ['game', 'screenshots']) {
  const source = join(root, folder);
  const target = join(destination, folder);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

try {
  writeFileSync(join(destination, 'dossier.json'), buildDossier(destination, caps));
  console.log(`EMBERLEX staged in ${destination}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`EMBERLEX dossier refused: ${err.message}`);
  process.exitCode = 1;
}
