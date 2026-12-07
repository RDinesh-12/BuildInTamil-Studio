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

// Package via Python zipfile with explicit POSIX 0644/0666 file mode bits (0x81b60000)
// and Unix forward-slash paths so Linux/CDN unpackers never extract files with mode 000.
const pyScript = `
import os, time, zipfile
dist_dir = r'''${distDir}'''
zip_path = r'''${zipPath}'''
with zipfile.ZipFile(zip_path, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for base, _, files in os.walk(dist_dir):
        for fn in sorted(files):
            full = os.path.join(base, fn)
            rel = os.path.relpath(full, dist_dir).replace('\\\\', '/')
            st = os.stat(full)
            dt = time.localtime(st.st_mtime)[:6]
            zi = zipfile.ZipInfo(rel, date_time=(max(1980, dt[0]), dt[1], dt[2], dt[3], dt[4], dt[5]))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = 0o100666 << 16
            with open(full, 'rb') as fp:
                zf.writestr(zi, fp.read())
    bad = [info.filename for info in zf.infolist() if (info.external_attr >> 16) == 0 or '\\\\' in info.filename]
    assert not bad, f'Invalid zip entries: {bad}'
`;

execFileSync('python', ['-c', pyScript], {stdio: 'inherit'});

const stats = fs.statSync(zipPath);
const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
console.log(`Created Playgama package: ${path.relative(root, zipPath)} (${sizeMb} MB)`);
if (stats.size > 300 * 1024 * 1024) {
  console.error('ERROR: Package exceeds Playgama 300 MB archive limit!');
  process.exit(1);
}
