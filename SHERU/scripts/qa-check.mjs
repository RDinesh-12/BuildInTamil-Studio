import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

// 1. Verify all manifest assets in App.tsx exist, are non-stub (> 1000 B), and have valid headers
const appSrc = fs.readFileSync(path.join(root, 'App.tsx'), 'utf8');
const manifestBlock = appSrc.match(/const ASSETS_MANIFEST[^=]*=\s*\{([\s\S]*?)\};/);
if (!manifestBlock) {
  errors.push('Could not locate ASSETS_MANIFEST in App.tsx');
} else {
  const entries = [...manifestBlock[1].matchAll(/(\w+):\s*'([^']+)'/g)];
  console.log(`Checking ${entries.length} manifest image assets...`);
  for (const [, key, relPath] of entries) {
    const abs = path.join(root, relPath);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing asset ${key}: ${relPath}`);
      continue;
    }
    const stat = fs.statSync(abs);
    if (stat.size < 1000) {
      errors.push(`Corrupted/stub asset ${key}: ${relPath} (${stat.size} B)`);
      continue;
    }
    const buf = fs.readFileSync(abs).subarray(0, 12);
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isWebp = buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isPng && !isWebp) {
      errors.push(`Invalid image header for ${key}: ${relPath}`);
    }
  }
}

for (const audioRel of ['assets/audio/bgm_street_action.mp3', 'assets/audio/bgm_boss_showdown.mp3']) {
  const abs = path.join(root, audioRel);
  if (!fs.existsSync(abs) || fs.statSync(abs).size < 10000) {
    errors.push(`Missing or tiny audio file: ${audioRel}`);
  }
}

// 2. Verify all SpriteActionConfig ranges are valid (0 <= startFrame <= endFrame < totalFrames)
for (const cfgMatch of appSrc.matchAll(/(\w+):\s*\{imageUrl:\s*'([^']+)',\s*totalFrames:\s*(\d+)(?:,\s*startFrame:\s*(\d+),\s*endFrame:\s*(\d+))?/g)) {
  const [, action, imageUrl, totalStr, startStr, endStr] = cfgMatch;
  const total = Number(totalStr);
  const start = startStr !== undefined ? Number(startStr) : 0;
  const end = endStr !== undefined ? Number(endStr) : total - 1;
  if (start < 0 || end >= total || start > end) {
    errors.push(`Invalid sprite frame slice ${action} (${imageUrl}): start=${start}, end=${end}, total=${total}`);
  }
  if (!appSrc.includes(`${imageUrl}: 'assets/`)) {
    errors.push(`Sprite config ${action} references missing ASSETS_MANIFEST key '${imageUrl}'`);
  }
}

// 3. Verify gameplay & graphics integrity
if (!appSrc.includes("} else if (e.kind === 'roof_ninja') {")) {
  errors.push("AI regression: missing `else if (e.kind === 'roof_ninja')` branch!");
}
if (!appSrc.includes('slideHasHitIds')) {
  errors.push('Combat regression: missing slideHasHitIds single-hit guard!');
}
if (!appSrc.includes('segmentIntersectsRect')) {
  errors.push('Combat regression: missing segmentIntersectsRect whip hitbox check!');
}
if (!appSrc.includes('tryEnemyEvade')) {
  errors.push('AI regression: missing active tryEnemyEvade logic!');
}
if (/ctx\.filter\s*=\s*['"]brightness/.test(appSrc)) {
  errors.push('Performance regression: ctx.filter brightness detected in App.tsx!');
}
const procSrc = fs.readFileSync(path.join(root, 'ProceduralSprites.ts'), 'utf8');
for (const forbidden of ['drawSheruWithGun', 'getMaskedSheruBody', 'blazerPatch', 'drawPlayerCombatKnife']) {
  if (appSrc.includes(forbidden) || procSrc.includes(forbidden)) {
    errors.push(`Visual regression: forbidden patch-overlay symbol '${forbidden}' still present!`);
  }
}

// 4. Verify level architecture (zero isWall pillars, fire hazards present, valid bgKeys)
const levelsSrc = fs.readFileSync(path.join(root, 'levels.ts'), 'utf8');
if (levelsSrc.includes('isWall: true')) {
  errors.push('Level regression: forbidden isWall pillar found in levels.ts!');
}
if (!levelsSrc.includes("kind: 'fire'")) {
  errors.push("Level regression: missing 'fire' obstacle hazards in levels.ts!");
}
for (const m of levelsSrc.matchAll(/bgKey:\s*'([^']+)'/g)) {
  const k = m[1];
  if (!appSrc.includes(`${k}:`)) {
    errors.push(`Level bgKey '${k}' not found in App.tsx ASSETS_MANIFEST!`);
  }
}

// 5. Verify dist/ Playgama bundle cleanliness after vite build
const distDir = path.join(root, 'dist');
if (fs.existsSync(distDir)) {
  if (!fs.existsSync(path.join(distDir, 'playgama-bridge.js'))) {
    errors.push('dist/playgama-bridge.js missing! Ensure @playgama/bridge/vite local mode ran.');
  }
  if (!fs.existsSync(path.join(distDir, 'playgama-bridge-config.json'))) {
    errors.push('dist/playgama-bridge-config.json missing from dist/ root!');
  }
  const indexHtmlPath = path.join(distDir, 'index.html');
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const bridgeTagIdx = indexHtml.indexOf('playgama-bridge.js');
  const moduleTagIdx = indexHtml.indexOf('type="module"');
  if (bridgeTagIdx === -1 || (moduleTagIdx !== -1 && bridgeTagIdx > moduleTagIdx)) {
    errors.push('dist/index.html must load playgama-bridge.js synchronously BEFORE app module script!');
  }
  if (indexHtml.includes('document.write(')) {
    errors.push('dist/index.html contains inline document.write script; use mode: local for clean CSP compliance!');
  }
  const bridgeJsContent = fs.readFileSync(path.join(distDir, 'playgama-bridge.js'), 'utf8');
  if (!bridgeJsContent.includes('2.5.1')) {
    errors.push('dist/playgama-bridge.js is not v2.5.1! Ensure @playgama/bridge@2.5.1 is installed.');
  }
  const distAssetFiles = fs.existsSync(path.join(distDir, 'assets'))
    ? fs.readdirSync(path.join(distDir, 'assets'))
    : [];
  if (distAssetFiles.some((f) => f.includes('playground-fake'))) {
    errors.push('Non-Playgama studio chunk playground-fake leaked into dist/assets/!');
  }
  if (!fs.existsSync(path.join(distDir, 'assets', 'images', 'sheru_bhai_walk.webp'))) {
    errors.push('dist/assets/images/sheru_bhai_walk.webp missing from production build!');
  }
  if (fs.existsSync(path.join(distDir, 'assets', 'images', 'sheru_bhai.png'))) {
    errors.push('Bundle bloat: unreferenced master sheru_bhai.png leaked into dist/assets/images/!');
  }

  // Verify zero external googleapis / gstatic requests in built HTML/CSS/app JS (ignore playgama-bridge.js SDK itself if any)
  const scanFiles = [];
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, {withFileTypes: true})) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(html|css|js)$/i.test(ent.name) && ent.name !== 'playgama-bridge.js') {
        scanFiles.push(full);
      }
    }
  };
  walk(distDir);
  for (const f of scanFiles) {
    const content = fs.readFileSync(f, 'utf8');
    if (content.includes('fonts.googleapis.com') || content.includes('fonts.gstatic.com') || content.includes('gstatic.com/play')) {
      errors.push(`Playgama compliance violation: external URL found in ${path.relative(root, f)}`);
    }
  }
}

if (errors.length > 0) {
  console.error('QA CHECK FAILED:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('ALL SHERU PLAYGAMA LAUNCH QA CHECKS PASSED!');
