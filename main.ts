import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const project = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
if (output === project || output.startsWith(project + '\\')) {
  throw new Error('MAKEFUN_OUTPUT_DIR must point outside the source tree.');
}

mkdirSync(output, { recursive: true });
for (const name of ['game', 'screenshots', 'dossier.json']) {
  const target = join(output, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}
cpSync(join(project, 'game'), join(output, 'game'), { recursive: true });
cpSync(join(project, 'screenshots'), join(output, 'screenshots'), { recursive: true });

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
