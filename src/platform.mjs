import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

export function detectPlatform(platform = process.platform) {
  if (!['win32', 'linux', 'darwin'].includes(platform)) throw new Error('Platform ini belum didukung. Gunakan Windows, Linux, atau macOS.');
  return platform;
}
export function detectShell(env = process.env, platform = process.platform) {
  if (platform === 'win32') return env.PSModulePath ? 'powershell' : 'cmd';
  const name = path.basename(env.SHELL || (platform === 'darwin' ? '/bin/zsh' : '/bin/bash'));
  return ['bash', 'zsh', 'fish'].includes(name) ? name : 'unknown';
}
export function pathContains(value, bin, platform = process.platform) {
  const norm = v => platform === 'win32' ? path.win32.normalize(v.replace(/^"|"$/g, '')).replace(/[\\/]+$/, '').toLowerCase() : path.resolve(v);
  return (value || '').split(platform === 'win32' ? ';' : ':').filter(Boolean).some(v => norm(v) === norm(bin));
}
export function findBinary(name, { env = process.env, platform = process.platform, exclude = [] } = {}) {
  const override = name === 'codex' ? env.CDX_CODEX_BIN : null;
  const candidates = override ? [path.resolve(override)] : (env.PATH || env.Path || '').split(platform === 'win32' ? ';' : ':').filter(Boolean).flatMap(dir => {
    dir = dir.replace(/^"|"$/g, '');
    return (platform === 'win32' ? ['.exe', '.cmd', '.bat'] : ['']).map(ext => path.join(dir, name + ext));
  });
  for (const file of candidates) {
    try {
      if (!fs.statSync(file).isFile()) continue;
      const real = fs.realpathSync(file);
      if (/^cdx(?:\.(?:cmd|bat|ps1|exe))?$/i.test(path.basename(real))) continue;
      if (exclude.some(p => path.resolve(p).toLowerCase() === real.toLowerCase())) continue;
      if (platform !== 'win32') fs.accessSync(file, fs.constants.X_OK);
      return file;
    } catch { /* kandidat berikutnya */ }
  }
  return null;
}
// cmd.exe memiliki dua lapis parsing. Algoritme escape setara pola npm shim:
// quote aturan CRT lalu escape metacharacter cmd; shim .cmd memerlukan lapis kedua.
const meta = /([()\][%!^"`<>&|;, *?])/g;
export function quoteCmdArg(value, doubleEscape = true) {
  value = String(value);
  if (/[\r\n\0%!]/.test(value)) throw new Error('Argumen batch Windows tidak mendukung %, !, newline, atau NUL. Gunakan codex.exe untuk argumen itu.');
  let result = '"' + value.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\*)$/, '$1$1') + '"';
  result = result.replace(meta, '^$1');
  return doubleEscape ? result.replace(meta, '^$1') : result;
}
export function spawnSpec(file, args, { platform = process.platform, env = process.env } = {}) {
  if (platform === 'win32' && /\.(cmd|bat)$/i.test(file)) {
    if (/[\r\n\0%!"\^&|<>]/.test(file)) throw new Error('Path batch mengandung karakter yang tidak didukung. Gunakan path sederhana atau codex.exe.');
    const command = `"${file}" ${args.map(arg => quoteCmdArg(arg)).join(' ')}`;
    return { file: env.ComSpec || env.COMSPEC || 'cmd.exe', args: ['/d', '/s', '/v:off', '/c', `"${command}"`], options: { windowsVerbatimArguments: true } };
  }
  return { file, args, options: {} };
}
export function runSync(file, args, options = {}) {
  const spec = spawnSpec(file, args, options);
  return spawnSync(spec.file, spec.args, { encoding: 'utf8', ...options, ...spec.options });
}
export function runChild(file, args, { env = process.env, stdio = 'inherit', forwardSignals = true } = {}) {
  const spec = spawnSpec(file, args, { env });
  return new Promise((resolve, reject) => {
    const child = spawn(spec.file, spec.args, { env, stdio, ...spec.options });
    const handlers = new Map();
    if (forwardSignals) for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
      const handler = () => { if (!child.killed) child.kill(signal); };
      handlers.set(signal, handler); process.on(signal, handler);
    }
    const cleanup = () => { for (const [signal, handler] of handlers) process.off(signal, handler); };
    child.once('error', () => { cleanup(); reject(new Error('Gagal menjalankan program. Periksa binary dan PATH dengan cdx doctor.')); });
    child.once('exit', (code, signal) => { cleanup(); resolve({ code, signal }); });
  });
}
