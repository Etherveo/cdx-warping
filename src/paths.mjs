import os from 'node:os';
import path from 'node:path';

export function getPaths({ env = process.env, home = os.homedir() } = {}) {
  const root = path.resolve(env.CDX_ROOT || path.join(home, '.cdx'));
  if (root === path.parse(root).root || root === path.resolve(home)) {
    throw new Error('CDX_ROOT harus folder khusus cdx, bukan home atau root filesystem.');
  }
  return Object.freeze({ root, userHome: path.resolve(home), app: path.join(root, 'app'),
    bin: path.join(root, 'bin'), home: path.join(root, 'home'), accounts: path.join(root, 'accounts'),
    active: path.join(root, 'active-account'), state: path.join(root, 'state.json'),
    config: path.join(root, 'home', 'config.toml') });
}
