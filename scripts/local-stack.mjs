import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createClient } from '@supabase/supabase-js';

export function localStack() {
  const cli = createRequire(import.meta.url).resolve('supabase/dist/supabase.js');
  const status = JSON.parse(execFileSync(process.execPath, [cli, 'status', '-o', 'json'], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'],
  }));
  if (new URL(status.API_URL).origin !== 'http://127.0.0.1:54321') {
    throw new Error('Se requiere la instancia local de GymRoutine en 127.0.0.1:54321.');
  }
  return status;
}

export function localClient(url, key) {
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
