import fs from 'node:fs/promises';
import path from 'node:path';
import { atomicWrite, exists, assertNoSymlink, privateDir } from './files.mjs';
import { runSync } from './platform.mjs';

export function validName(name) {
  return typeof name === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name)
    && !/[. ]$/.test(name) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name);
}
export function checkName(name) { if (!validName(name)) throw new Error('Nama akun harus 1–64 huruf/angka/._-, diawali huruf/angka; nama perangkat Windows tidak boleh.'); return name; }
export function accountFile(p, name) { return path.join(p.accounts, checkName(name) + '.env'); }
export async function listAccounts(p) {
  try { return (await fs.readdir(p.accounts)).filter(f => f.endsWith('.env') && validName(f.slice(0, -4))).map(f => f.slice(0, -4)).sort(); }
  catch (e) { if (e.code === 'ENOENT') return []; throw e; }
}
export async function currentAccount(p) {
  try { return checkName((await fs.readFile(p.active, 'utf8')).replace(/^\uFEFF/, '').trim()); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
export async function resolveAccount(p, override) {
  const name = override || await currentAccount(p);
  if (!name) throw new Error('Belum ada akun aktif. Jalankan cdx setup atau cdx login.');
  if (!await exists(accountFile(p, name))) throw new Error('Akun belum terdaftar. Lihat cdx list atau jalankan cdx login.');
  return name;
}
export function parseKey(content) {
  const matches = content.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.startsWith('XINGCHI_API_KEY='));
  if (matches.length !== 1) throw new Error('File akun tidak valid. Masukkan ulang key melalui cdx login.');
  let key = matches[0].slice('XINGCHI_API_KEY='.length).trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1);
  if (!key || /[\s\0'"`]/.test(key)) throw new Error('Key harus satu baris tanpa spasi atau kutip. Masukkan ulang melalui cdx login.');
  return key;
}
export async function loadKey(p, name) {
  const file = accountFile(p, name);
  await assertNoSymlink(file);
  return parseKey(await fs.readFile(file, 'utf8'));
}
export function hardenWindows(file, platform = process.platform, { directory = false } = {}) {
  if (platform !== 'win32') return true;
  const who = runSync('whoami.exe', ['/user', '/fo', 'csv', '/nh']);
  const sid = who.stdout?.match(/S-1-[0-9-]+/)?.[0];
  if (!sid) return false;
  return runSync('icacls.exe', [file, '/inheritance:r', '/grant:r', `*${sid}:${directory ? '(OI)(CI)' : ''}(F)`]).status === 0;
}
export async function saveAccount(p, name, key, { overwrite = false } = {}) {
  const file = accountFile(p, name);
  // Validasi tidak pernah memasukkan key dalam pesan kesalahan.
  if (typeof key !== 'string' || !key || /[\s\0'"`]/.test(key)) throw new Error('Key harus satu baris tanpa spasi atau kutip.');
  parseKey('XINGCHI_API_KEY=' + key);
  const names = await listAccounts(p);
  if (names.some(n => n.toLowerCase() === name.toLowerCase() && n !== name)) throw new Error('Nama akun berbeda huruf besar/kecil sudah ada. Gunakan nama yang sama persis.');
  await privateDir(p.accounts);
  const dirAcl = hardenWindows(p.accounts, process.platform, { directory: true });
  await atomicWrite(file, `XINGCHI_API_KEY=${key}\n`, { overwrite });
  return { acl: hardenWindows(file) && dirAcl };
}
export async function useAccount(p, name) {
  await resolveAccount(p, name);
  await atomicWrite(p.active, name + '\n');
}
export async function removeAccount(p, name, { confirmed = false, replacement } = {}) {
  if (!confirmed) throw new Error('Penghapusan akun memerlukan konfirmasi.');
  const file = accountFile(p, name);
  await assertNoSymlink(file);
  await resolveAccount(p, name);
  if (await currentAccount(p) === name) {
    if (!replacement || replacement === name) throw new Error('Pilih akun pengganti atau batalkan penghapusan akun aktif.');
    await useAccount(p, replacement);
  }
  await fs.unlink(file);
}
export async function login(p, name, ui) {
  name = checkName(name || await ui.ask('Nama akun (contoh: sailox): '));
  const overwrite = await exists(accountFile(p, name));
  if (overwrite && !await ui.confirm('Akun sudah ada. Ganti key akun ini?')) return false;
  const key = await ui.secret('API key Xingchi (input tersembunyi): ');
  const result = await saveAccount(p, name, key, { overwrite });
  if (!result.acl) ui.say('ACL belum dapat diperketat. Batasi akses folder accounts melalui Properties > Security.');
  if (!await currentAccount(p) || await ui.confirm('Jadikan akun ini aktif?')) await useAccount(p, name);
  ui.say('Akun tersimpan.');
  return true;
}
