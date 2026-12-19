import { spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const python = spawnSync('python3', ['-c', 'import json,verification.reference as r; print(json.dumps(r.registry(), allow_nan=False))'], {
  cwd: root,
  encoding: 'utf8',
});
if (python.status !== 0) {
  process.stderr.write(python.stderr || python.stdout);
  process.exit(python.status ?? 1);
}
await writeFile(new URL('../content/code-fixtures.json', import.meta.url), python.stdout);
