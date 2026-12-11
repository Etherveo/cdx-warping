import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fixture, snapshot, repo } from './support/helpers.mjs';
import { checkUpdate, update, uninstall } from '../src/update.mjs';
import { readState, writeState, exists } from '../src/files.mjs';
import { managePath } from '../src/path-env.mjs';
import { runSync, findBinary } from '../src/platform.mjs';

test('update menolak sumber hilang, kotor, tanpa konfirmasi', async t => {
  const f = await fixture(t); const state = await readState(f.p);
  await assert.rejects(update(f.p), /konfirmasi/);
  await writeState(f.p, { ...state, sourceRoot: path.join(f.dir, 'missing') });
  await assert.rejects(checkUpdate(f.p), /hilang/);
  await writeState(f.p, state);
  const execute = (_file, args) => args.includes('rev-parse') ? { status: 0, stdout: repo + '\n' } : { status: 0, stdout: ' M src/cli.mjs\n' };
  await assert.rejects(checkUpdate(f.p, { git: 'git-fixture', execute }), /kotor/);
});
test('pull gagal tidak mengubah app/data/state', async t => {
  const f = await fixture(t); const before = await snapshot(f.p.root);
  const execute = (_file, args) => {
    if (args.includes('rev-parse')) return { status: 0, stdout: repo + '\n' };
    if (args.includes('status')) return { status: 0, stdout: '' };
    assert.deepEqual(args.slice(-2), ['pull', '--ff-only']); return { status: 1, stdout: '' };
  };
  await assert.rejects(update(f.p, { confirmed: true, git: 'fixture-git', execute }), /Pull/);
  assert.deepEqual(await snapshot(f.p.root), before);
});
test('update dari Git lokal --ff-only, app saja, data dan launcher utuh; tanpa jaringan', async t => {
  const f = await fixture(t); const git = findBinary('git'); assert.ok(git, 'Git diperlukan untuk tes update lokal');
  const origin = path.join(f.dir, 'origin source'), source = path.join(f.dir, 'source clone');
  await fs.mkdir(origin);
  const gitRun = (...args) => {
    const r = runSync(git, args, { env: { ...f.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(f.dir, 'no-global-config'), GIT_AUTHOR_NAME: 'CDX Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_NAME: 'CDX Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid', GIT_TERMINAL_PROMPT: '0' } });
    assert.equal(r.status, 0, 'Git fixture gagal'); return r;
  };
  for (const name of ['src', 'templates', 'package.json']) await fs.cp(path.join(repo, name), path.join(origin, name), { recursive: true });
  gitRun('init', origin); gitRun('-C', origin, 'add', '.'); gitRun('-C', origin, '-c', 'commit.gpgsign=false', 'commit', '-m', 'fixture initial');
  gitRun('clone', '--local', origin, source);
  await writeState(f.p, { ...await readState(f.p), sourceRoot: source });
  const before = { accounts: await snapshot(f.p.accounts), home: await snapshot(f.p.home), bin: await snapshot(f.p.bin), active: await fs.readFile(f.p.active, 'utf8') };
  await fs.writeFile(path.join(origin, 'src', 'new-fixture.mjs'), 'export const versionFixture = 2;\n');
  gitRun('-C', origin, 'add', '.'); gitRun('-C', origin, '-c', 'commit.gpgsign=false', 'commit', '-m', 'fixture update');
  const execute = (_file, args) => gitRun(...args);
  await update(f.p, { confirmed: true, git, execute });
  assert.ok(await exists(path.join(f.p.app, 'src', 'new-fixture.mjs')));
  assert.deepEqual(await snapshot(f.p.accounts), before.accounts); assert.deepEqual(await snapshot(f.p.home), before.home);
  assert.deepEqual(await snapshot(f.p.bin), before.bin); assert.equal(await fs.readFile(f.p.active, 'utf8'), before.active);
  await fs.writeFile(path.join(source, 'dirty.txt'), 'fixture');
  await assert.rejects(update(f.p, { confirmed: true, git, execute }), /kotor/);
});
test('uninstall default melepas marker/app/bin saja, purge perlu konfirmasi kedua', async t => {
  const f = await fixture(t); const profile = path.join(f.home, '.bashrc');
  await fs.writeFile(profile, '# user PATH\n');
  const edit = await managePath(f.p, { platform: 'linux', shell: 'bash', profile });
  await writeState(f.p, { ...await readState(f.p), path: edit });
  const before = { home: await snapshot(f.p.home), accounts: await snapshot(f.p.accounts), active: await fs.readFile(f.p.active, 'utf8') };
  await assert.rejects(uninstall(f.p), /konfirmasi/);
  await assert.rejects(uninstall(f.p, { confirmed: true, purge: true }), /terpisah/);
  await uninstall(f.p, { confirmed: true, platform: 'linux' });
  assert.equal(await exists(f.p.app), false); assert.equal(await exists(f.p.bin), false);
  assert.deepEqual(await snapshot(f.p.home), before.home); assert.deepEqual(await snapshot(f.p.accounts), before.accounts);
  assert.equal(await fs.readFile(f.p.active, 'utf8'), before.active); assert.equal(await fs.readFile(profile, 'utf8'), '# user PATH\n');
  await uninstall(f.p, { confirmed: true, purge: true, purgeConfirmed: true, platform: 'linux' });
  for (const file of [f.p.home, f.p.accounts, f.p.active, f.p.state]) assert.equal(await exists(file), false);
});
test('uninstall menolak symlink runtime sebelum perubahan', { skip: process.platform === 'win32' }, async t => {
  const f = await fixture(t); const outside = path.join(f.dir, 'outside'); await fs.mkdir(outside); await fs.writeFile(path.join(outside, 'keep'), 'fixture');
  await fs.rm(f.p.app, { recursive: true }); await fs.symlink(outside, f.p.app);
  await assert.rejects(uninstall(f.p, { confirmed: true, pathManager: () => { throw new Error('tidak boleh sampai sini'); } }), /symlink/);
  assert.equal(await fs.readFile(path.join(outside, 'keep'), 'utf8'), 'fixture'); assert.ok(await exists(f.p.bin));
});
