import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export function verifyRelease(dir) {
  const read = (name) => readFileSync(join(dir, name), 'utf8');
  const manifest = JSON.parse(read('ngsw.json'));
  for (const [url, expected] of Object.entries(manifest.hashTable)) {
    const bytes = readFileSync(join(dir, url.slice(1)));
    if (createHash('sha1').update(bytes).digest('hex') !== expected)
      throw Error('Recurso distinto al manifiesto: ' + url);
  }
  if (manifest.dataGroups?.length)
    throw Error(
      'Revisar el almacenamiento de respuestas privadas antes de publicar.',
    );
  for (const file of readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  }).filter((item) => item.isFile())) {
    if (/^(?:\.env(?:\..*)?|.*\.(?:key|pem|pfx)|.*accounts.*\.json)$/i.test(file.name))
      throw Error('Archivo privado en el artefacto: '+file.name);
    const data = readFileSync(join(file.parentPath, file.name), 'utf8');
    const jwt = [...data.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/g)];
    const privileged = jwt.some(([, payload]) => {
      try {
        return (
          JSON.parse(Buffer.from(payload, 'base64url').toString()).role ===
          'service_role'
        );
      } catch {
        return false;
      }
    });
    if (
      privileged ||
      /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|sb_secret_[a-zA-Z0-9_-]{20,}|smtps?:\/\/[^\s/@]+:[^\s/@]+@/.test(
        data,
      )
    )
      throw Error('Posible secreto en ' + file.name);
  }
  const html = read('index.html');
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, script]) =>
      "'sha256-" + createHash('sha256').update(script).digest('base64') + "'",
  );
  const connect = existsSync(join(dir, 'local-config.json'))
    ? new URL(JSON.parse(read('local-config.json')).url).origin
    : '';
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "script-src 'self' " + hashes.join(' '),
    "worker-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' " + connect,
  ].join('; ');
  const headers = [
    '/*',
    '  Content-Security-Policy: ' + csp,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    ...['/','/inicio','/perfil','/progreso','/calendario','/entrenamientos','/acceso','/activar','/recuperar','/r','/compartir/*','/index.html',
      '/ngsw.json','/ngsw-worker.js','/manifest.webmanifest','/boot-recovery.js','/local-config.json']
      .flatMap(path=>[path,'  Cache-Control: no-cache']),
    ...['/main-*','/chunk-*','/polyfills-*','/styles-*'].flatMap(path=>[path,'  Cache-Control: public, max-age=31536000, immutable']),
    '',
  ];
  writeFileSync(join(dir, '_headers'), headers.join('\n'));
}
