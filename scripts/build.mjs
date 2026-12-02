import { verifyRelease } from './verify-release.mjs';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { relative, resolve } from 'node:path';
import { createRequire } from 'node:module';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const numeric = '(?:0|[1-9][0-9]*)';
const pre = '(?:'+numeric+'|[0-9]*[A-Za-z-][0-9A-Za-z-]*)';
const semver = new RegExp('^'+numeric+'\\.'+numeric+'\\.'+numeric+'(?:-'+pre+'(?:\\.'+pre+')*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?$');
if (!semver.test(version)) throw Error('La versión de package.json debe cumplir SemVer.');
const sections = readFileSync('CHANGELOG.md', 'utf8').split(/^## /m);
const current = sections.find((s) => s.split(/\r?\n/)[0] === version);
if (!current)
  throw Error(
    'Añade las novedades de la versión de package.json a CHANGELOG.md.',
  );
const releaseDate = current.match(/^Fecha de lanzamiento: (\d{4}-\d{2}-\d{2})$/m)?.[1];
const notes = current
  .split(/\r?\n/)
  .filter((line) => line.startsWith('- '))
  .map((line) => line.slice(2));
const qa = process.argv[3] === '--qa-next';
if (qa && !process.argv[2]?.startsWith('.local/'))
  throw Error('El build de ensayo requiere una salida local independiente.');
const release = qa
  ? {
      version: version + (version.includes('+')?'.':'+') + 'ensayo.2',
      notes: ['Verificación de actualización entre builds de prueba.'],
    }
  : { version, notes, ...(releaseDate ? { releaseDate } : {}) };
const out = process.argv[2] || 'dist/gymroutine';
const cli = resolve(
  createRequire(import.meta.url).resolve('@angular/cli/package.json'),
  '../bin/ng.js',
);
const build = spawnSync(
  process.execPath,
  [
    cli,
    'build',
    '--output-path',
    out,
    '--define',
    'GYM_RELEASE=' + JSON.stringify(release),
  ],
  { stdio: 'inherit' },
);
if (build.status !== 0) process.exit(build.status ?? 1);
const dir = resolve(out, 'browser'),
  file = resolve(dir, 'ngsw.json');
const url = process.env.GYMROUTINE_SUPABASE_URL;
const key = process.env.GYMROUTINE_SUPABASE_PUBLISHABLE_KEY;
if (url || key) {
  if (!url || !key || new URL(url).protocol !== 'https:' || new URL(url).origin !== url ||
      !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))
    throw Error('Se requieren un origen HTTPS y una clave publicable de Supabase.');
  writeFileSync(resolve(dir,'local-config.json'), JSON.stringify({url,key}));
  const generator=resolve(createRequire(import.meta.url).resolve('@angular/service-worker/package.json'),'../ngsw-config.js');
  const generated=spawnSync(process.execPath,[generator,relative(process.cwd(),dir),'ngsw-config.json','/'],{stdio:'inherit'});
  if(generated.status!==0)process.exit(generated.status??1);
}
const manifest = JSON.parse(readFileSync(file, 'utf8'));
const bundle = readdirSync(dir).find((name) => /^main-[\w-]+\.js$/.test(name));
if (!bundle) throw Error('Falta el bundle principal.');
manifest.appData = { ...release, bundle };
writeFileSync(file, JSON.stringify(manifest, null, 2));
verifyRelease(dir);
