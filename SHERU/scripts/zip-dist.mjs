import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const releaseDir = path.join(root, 'playgama-release');
const zipPath = path.join(releaseDir, 'sheru-bhai-playgama.zip');

if (!fs.existsSync(distDir) || !fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('dist/index.html not found! Run `npm run build` first.');
  process.exit(1);
}

fs.mkdirSync(releaseDir, {recursive: true});
if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

execFileSync(
  'powershell',
  [
    '-NoProfile',
    '-Command',
    `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('${distDir.replace(/'/g, "''")}', '${zipPath.replace(/'/g, "''")}', [System.IO.Compression.CompressionLevel]::Optimal, $false)`,
  ],
  {stdio: 'inherit'},
);

const stats = fs.statSync(zipPath);
const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
console.log(`Created Playgama package: ${path.relative(root, zipPath)} (${sizeMb} MB)`);
if (stats.size > 300 * 1024 * 1024) {
  console.error('ERROR: Package exceeds Playgama 300 MB archive limit!');
  process.exit(1);
}
