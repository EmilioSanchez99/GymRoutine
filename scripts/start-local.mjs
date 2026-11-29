import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const network = 'gymroutine-loopback';
const option = 'com.docker.network.bridge.host_binding_ipv4';
const existing = execFileSync('docker', ['network', 'ls', '--format', '{{.Name}}'], { encoding: 'utf8' }).split(/\r?\n/);
if (!existing.includes(network)) {
  execFileSync('docker', ['network', 'create', '--opt', option + '=127.0.0.1', network]);
}
const [details] = JSON.parse(execFileSync('docker', ['network', 'inspect', network], { encoding: 'utf8' }));
if (details.Options[option] !== '127.0.0.1') throw new Error('La red local debe publicar solo en loopback.');
const cli = createRequire(import.meta.url).resolve('supabase/dist/supabase.js');
execFileSync(process.execPath, [cli, 'start', '--network-id', network], { stdio: ['inherit', 'ignore', 'inherit'] });
console.log('Supabase local iniciado.');
