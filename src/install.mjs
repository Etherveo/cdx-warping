import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { assertNoSymlink, privateDir, exists, copyMissing, writeState, readState, atomicWrite } from './files.mjs';

export const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function appVersion(source = SOURCE_ROOT) { return JSON.parse(await fs.readFile(path.join(source, 'package.json'), 'utf8')).version; }
export async function installApp(p, source = SOURCE_ROOT, { launchers = true, platform = process.platform } = {}) {
  await privateDir(p.root);
  await assertNoSymlink(p.app); await assertNoSymlink(p.bin);
  if (path.resolve(source) !== path.resolve(p.app)) {
    const stage = path.join(p.root, 'app-stage-' + randomUUID());
    const backup = path.join(p.root, 'app-backup-' + randomUUID());
    let moved = false;
    try {
      await privateDir(stage);
      for (const name of ['src', 'templates', 'package.json']) await copyMissing(path.join(source, name), path.join(stage, name));
      if (await exists(p.app)) { await fs.rename(p.app, backup); moved = true; }
      try { await fs.rename(stage, p.app); }
      catch (e) { if (moved) await fs.rename(backup, p.app); throw e; }
      if (moved) await fs.rm(backup, { recursive: true, force: true });
    } finally { await fs.rm(stage, { recursive: true, force: true }); }
  }
  if (launchers) {
    await privateDir(p.bin);
    for (const name of (platform === 'win32' ? ['cdx.cmd', 'cdx.ps1'] : ['cdx'])) {
      const from = path.join(source, name), dest = path.join(p.bin, name);
      if (await exists(from)) await atomicWrite(dest, await fs.readFile(from), { mode: name === 'cdx' ? 0o755 : 0o644 });
      else if (!await exists(dest)) throw new Error('Launcher sumber hilang. Jalankan setup dari folder clone repo atau hasil ekstrak release.');
    }
  }
}
export async function initialize(p, { source = SOURCE_ROOT, platform = process.platform, createConfig = true } = {}) {
  await installApp(p, source, { platform });
  await privateDir(p.home); await privateDir(p.accounts);
  if (createConfig && !await exists(p.config)) await atomicWrite(p.config, await fs.readFile(path.join(source, 'templates', 'config.toml')), { overwrite: false });
  const previous = await readState(p);
  const sourceRoot = path.resolve(source) === p.app ? previous?.sourceRoot || null : path.resolve(source);
  const state = { ...previous, version: await appVersion(source), platform, sourceRoot };
  await writeState(p, state);
  return state;
}
