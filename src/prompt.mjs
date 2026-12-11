import readline from 'node:readline/promises';

export function createUI({ input = process.stdin, output = process.stdout } = {}) {
  function requireTTY() {
    if (!input.isTTY || !output.isTTY) throw new Error('Command ini memerlukan terminal interaktif. Buka terminal lalu jalankan ulang; key tidak diterima lewat argumen atau pipe.');
  }
  return {
    say: text => output.write(text + '\n'),
    async ask(text, fallback = '') {
      requireTTY();
      const rl = readline.createInterface({ input, output });
      try { return (await rl.question(text)).trim() || fallback; } finally { rl.close(); }
    },
    async confirm(text) { return /^(y|yes|ya)$/i.test(await this.ask(text + ' [y/N]: ')); },
    async secret(text) {
      requireTTY();
      if (typeof input.setRawMode !== 'function') throw new Error('Terminal ini tidak mendukung input tersembunyi. Gunakan terminal lokal lain.');
      output.write(text);
      const wasRaw = !!input.isRaw;
      input.setRawMode(true); input.resume(); input.setEncoding('utf8');
      return new Promise((resolve, reject) => {
        let value = '';
        const cleanup = () => { input.off('data', onData); input.setRawMode(wasRaw); input.pause(); output.write('\n'); };
        const onData = chunk => {
          for (const char of chunk) {
            if (char === '\u0003' || char === '\u0004') { cleanup(); reject(new Error('Input dibatalkan.')); return; }
            if (char === '\r' || char === '\n') { cleanup(); resolve(value); return; }
            if (char === '\u007f' || char === '\b') value = Array.from(value).slice(0, -1).join('');
            else if (char >= ' ' && char !== '\u001b') value += char;
          }
        };
        input.on('data', onData);
      });
    }
  };
}
