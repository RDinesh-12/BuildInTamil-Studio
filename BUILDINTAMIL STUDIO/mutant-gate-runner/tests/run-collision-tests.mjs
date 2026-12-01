import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
import { unlinkSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const res = await build({
  entryPoints: [resolve('tests/collisionMatrix.test.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false
});

const tmpOut = resolve('tests/.collisionMatrix.tmp.mjs');
writeFileSync(tmpOut, res.outputFiles[0].text, 'utf8');
try {
  await import(pathToFileURL(tmpOut).href);
} finally {
  unlinkSync(tmpOut);
}
