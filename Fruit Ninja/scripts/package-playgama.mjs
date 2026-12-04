import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist-playgama');
const releaseDir = path.join(root, 'playgama-release');
const zipPath = path.join(releaseDir, 'fruit-breeze-playgama.zip');

const requiredFiles = [
  'index.html',
  'playgama-bridge.js',
  'playgama-bridge-config.json',
  'assets/audio/bgm_garden_breeze.mp3',
  'assets/images/garden_backdrop.png',
];

for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required Playgama build file: ${full}`);
  }
}

// Verify zero external font/SDK references & zero candidate bloat
const forbiddenPatterns = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'gstatic.com/play/games/playground',
  '2553762679220353544',
];

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(p));
    else out.push(p);
  }
  return out;
}

const allDistFiles = walkFiles(distDir);
let totalBytes = 0;

for (const file of allDistFiles) {
  const stat = fs.statSync(file);
  totalBytes += stat.size;
  if (path.basename(file) === 'playgama-bridge.js') {
    continue;
  }
  if (file.endsWith('.html') || file.endsWith('.js') || file.endsWith('.css')) {
    const content = fs.readFileSync(file, 'utf8');
    for (const bad of forbiddenPatterns) {
      if (content.includes(bad)) {
        throw new Error(
          `Forbidden external/bloat reference "${bad}" found in ${path.relative(root, file)}`,
        );
      }
    }
  }
}

const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
if (!indexHtml.includes('playgama-bridge.js')) {
  throw new Error('dist-playgama/index.html must include playgama-bridge.js');
}

// Validate JSON config syntax
JSON.parse(
  fs.readFileSync(path.join(distDir, 'playgama-bridge-config.json'), 'utf8'),
);

fs.mkdirSync(releaseDir, {recursive: true});

const pyScript = `
import os, zipfile
dist_dir = r'''${distDir}'''
zip_path = r'''${zipPath}'''
with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for base, _, files in os.walk(dist_dir):
        for fn in sorted(files):
            full = os.path.join(base, fn)
            rel = os.path.relpath(full, dist_dir).replace('\\\\', '/')
            zf.write(full, rel)
print('Created', zip_path, 'size_bytes=', os.path.getsize(zip_path))
`;

const pyOut = execFileSync('python', ['-c', pyScript], {encoding: 'utf8'});
process.stdout.write(pyOut);

const zipBytes = fs.statSync(zipPath).size;
console.log(
  `Playgama QA check passed: ${allDistFiles.length} files, ${(totalBytes / (1024 * 1024)).toFixed(2)} MB uncompressed, ${(zipBytes / (1024 * 1024)).toFixed(2)} MB ZIP.`,
);
