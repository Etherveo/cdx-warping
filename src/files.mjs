import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export async function exists(file) {
  try { await fs.lstat(file); return true; } catch (e) { if (e.code === 'ENOENT') return false; throw e; }
}
export async function assertNoSymlink(file) {
  let p = path.resolve(file);
  for (;;) {
    try { if ((await fs.lstat(p)).isSymbolicLink()) throw new Error('Path symlink ditolak demi keamanan.'); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
    const parent = path.dirname(p);
    if (parent === p) return;
    p = parent;
  }
}
export async function privateDir(dir) {
  await assertNoSymlink(dir);
  await fs.mkdir(dir, { recursive: true, mode: 0o700 });
}
export async function atomicWrite(file, content, { overwrite = true, mode = 0o600 } = {}) {
  await privateDir(path.dirname(file));
  await assertNoSymlink(file);
  const temp = path.join(path.dirname(file), `.cdx-${randomUUID()}.tmp`);
  try {
    await fs.writeFile(temp, content, { flag: 'wx', mode });
    if (overwrite) await fs.rename(temp, file);
    else { await fs.link(temp, file); await fs.unlink(temp); }
  } finally { await fs.rm(temp, { force: true }); }
}
export async function readState(p) {
  try { return JSON.parse(await fs.readFile(p.state, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw new Error('state.json tidak terbaca. Jalankan cdx setup untuk memperbaikinya.'); }
}
export async function writeState(p, state) { await atomicWrite(p.state, JSON.stringify(state, null, 2) + '\n'); }
export async function copyMissing(source, target) {
  await assertNoSymlink(source); await assertNoSymlink(target);
  const st = await fs.lstat(source);
  if (st.isDirectory()) {
    await privateDir(target);
    const result = [];
    for (const name of (await fs.readdir(source)).sort()) result.push(...await copyMissing(path.join(source, name), path.join(target, name)));
    return result;
  }
  if (!st.isFile()) throw new Error('Migrasi hanya mendukung file biasa dan direktori.');
  if (await exists(target)) return [target];
  await atomicWrite(target, await fs.readFile(source), { overwrite: false });
  return [];
}
