// Pemindai pola lokal. Tidak mencetak isi/baris yang mungkin mengandung rahasia.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ignored = new Set(['.git', '.task-local', 'node_modules']);
const patterns = [
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}\b/,
  /\bAKIA[A-Z0-9]{16}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /(?:XINGCHI_API_KEY|OPENAI_API_KEY)\s*=\s*["']?[A-Za-z0-9_-]{32,}/
];
let count = 0; const findings = [];
async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const file = path.join(dir, entry.name), relative = path.relative(root, file);
    if (entry.isSymbolicLink()) { findings.push(relative + ' (symlink tidak dipindai)'); continue; }
    if (entry.isDirectory()) { await walk(file); continue; }
    count++;
    if (entry.name === '.env' || entry.name.endsWith('.env')) { findings.push(relative + ' (file akun/env)'); continue; }
    const content = await fs.readFile(file, 'utf8');
    if (patterns.some(pattern => pattern.test(content))) findings.push(relative + ' (pola rahasia)');
  }
}
await walk(root);
if (findings.length) { console.error('Secret scan: PERIKSA\n' + findings.join('\n')); process.exitCode = 1; }
else console.log(`Secret scan: PASS (${count} file; .git/, .task-local/, node_modules/ diabaikan; tidak ada pola rahasia/file .env).`);
