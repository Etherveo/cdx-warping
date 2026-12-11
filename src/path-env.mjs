import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { atomicWrite, exists, assertNoSymlink, readState, writeState } from './files.mjs';
import { pathContains, runSync } from './platform.mjs';

export function profilePath(home, shell, env = process.env, platform = process.platform) {
  if (shell === 'fish') return path.join(env.XDG_CONFIG_HOME || path.join(home, '.config'), 'fish', 'config.fish');
  if (shell === 'zsh') return path.join(env.ZDOTDIR || home, '.zshrc');
  if (shell === 'bash') return path.join(home, platform === 'darwin' ? '.bash_profile' : '.bashrc');
  throw new Error('Shell belum didukung otomatis. Tambahkan folder bin cdx ke PATH secara manual.');
}
const shQuote = s => "'" + s.replace(/'/g, "'\\''") + "'";
function markers(bin) {
  const id = createHash('sha256').update(path.resolve(bin)).digest('hex').slice(0, 12);
  return [`# >>> cdx ${id} >>>`, `# <<< cdx ${id} <<<`];
}
export function editProfile(content, bin, shell, remove = false) {
  if (/[\r\n\0]/.test(bin)) throw new Error('Path tidak valid.');
  const [start, end] = markers(bin);
  const a = content.indexOf(start), b = content.indexOf(end);
  if ((a < 0) !== (b < 0) || (a >= 0 && (b < a || content.indexOf(start, a + start.length) >= 0))) throw new Error('Marker PATH cdx rusak. Perbaiki marker di profile secara manual.');
  if (a >= 0) content = content.slice(0, a) + content.slice(b + end.length).replace(/^\r?\n/, '');
  if (remove) return content;
  const quoted = shQuote(bin);
  const body = shell === 'fish'
    ? `if not contains -- ${quoted} $PATH\n    set -gx PATH ${quoted} $PATH\nend`
    : `case ":$PATH:" in\n  *:${quoted}:*) ;;\n  *) export PATH=${quoted}:"$PATH" ;;\nesac`;
  return content + (content && !content.endsWith('\n') ? '\n' : '') + `${start}\n${body}\n${end}\n`;
}
export function editWindowsPath(value, bin, remove = false) {
  const parts = value.split(';').filter(Boolean).filter(v => !pathContains(v, bin, 'win32'));
  if (!remove) parts.push(bin);
  return parts.join(';');
}
export function windowsUserPath(bin, remove = false, { execute = runSync } = {}) {
  // Nilai path melalui environment, tidak diinterpolasi ke kode PowerShell.
  const script = `$p=[Environment]::GetEnvironmentVariable('Path','User'); $b=$env:CDX_PATH_ENTRY; $a=@($p -split ';' | Where-Object { $_ -and $_.Trim('"').Replace('/','\\').TrimEnd('\\') -ine $b.Replace('/','\\').TrimEnd('\\') }); if ($env:CDX_PATH_REMOVE -ne '1') { $a += $b }; [Environment]::SetEnvironmentVariable('Path',($a -join ';'),'User')`;
  const result = execute('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
    { env: { ...process.env, CDX_PATH_ENTRY: bin, CDX_PATH_REMOVE: remove ? '1' : '0' } });
  if (result.status !== 0) throw new Error('User PATH tidak dapat diubah. Ikuti manual Windows.');
}
export async function managePath(p, { platform = process.platform, shell, env = process.env, remove = false, profile } = {}) {
  if (platform === 'win32') { windowsUserPath(p.bin, remove); return { kind: 'windows-user' }; }
  const file = profile || profilePath(p.userHome, shell, env, platform);
  await assertNoSymlink(file);
  const old = await exists(file) ? await fs.readFile(file, 'utf8') : '';
  const next = editProfile(old, p.bin, shell, remove);
  if (old !== next) {
    const mode = await exists(file) ? (await fs.stat(file)).mode & 0o777 : 0o644;
    await atomicWrite(file, next, { mode });
  }
  return { kind: 'profile', file, shell };
}

// Untuk pemasangan manual: command eksplisit pengguna memberi persetujuan PATH.
export async function configurePath(p, options) {
  const state = await readState(p);
  if (!state) throw new Error('Pasang app dengan setup --manual terlebih dahulu.');
  const entry = await managePath(p, options);
  await writeState(p, { ...state, path: entry });
  return entry;
}
