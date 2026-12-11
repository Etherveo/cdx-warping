import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { createUI } from '../src/prompt.mjs';
function terminal() {
  const input = new PassThrough(), output = new PassThrough();
  input.isTTY = true; output.isTTY = true; input.isRaw = false;
  input.setRawMode = flag => { input.isRaw = flag; };
  let printed = ''; output.on('data', chunk => printed += chunk);
  return { input, output, printed: () => printed };
}
test('input tersembunyi tanpa echo, backspace dan restore raw mode', async () => {
  const tty = terminal(), ui = createUI(tty);
  const read = ui.secret('Key tersembunyi: ');
  assert.equal(tty.input.isRaw, true);
  tty.input.write('fixture-secret-x\u007fy\r');
  assert.equal(await read, 'fixture-secret-y'); assert.equal(tty.input.isRaw, false);
  assert.equal(tty.printed(), 'Key tersembunyi: \n');
});
test('input key dibatalkan tanpa echo; nonTTY ditolak', async () => {
  const tty = terminal(), ui = createUI(tty);
  const read = ui.secret('Key: '); tty.input.write('fixture-key\u0003');
  await assert.rejects(read, /dibatalkan/); assert.equal(tty.input.isRaw, false); assert.equal(tty.printed(), 'Key: \n');
  tty.input.isTTY = false;
  await assert.rejects(ui.secret('Key: '), /terminal interaktif/);
});
