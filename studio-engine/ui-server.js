import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execSync, spawn } from "node:child_process";

const ROOT = process.cwd();
const UI_DIR = path.join(ROOT, "ui");
const WEB_DIR = path.join(ROOT, "web");
const WORK_DIR = path.join(ROOT, "work");
const FRAMES_DIR = path.join(ROOT, "frames");
fs.mkdirSync(WORK_DIR, { recursive: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

let renderState = { running: false, stage: "idle", total: 300, doneFrames: 0, log: "", outFile: "", error: "" };

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => resolve(body));
  });
}

function sendJSON(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

function syncVoiceTiming(audioBase64, fallbackFrames = 300) {
  if (audioBase64) fs.writeFileSync(path.join(ROOT, "voice.mp3"), Buffer.from(audioBase64, "base64"));
  let timing = { duration: fallbackFrames / 30, frames30: fallbackFrames };
  if (fs.existsSync(path.join(ROOT, "voice.mp3")) && fs.existsSync(path.join(ROOT, "timing.py"))) {
    const scriptArg = fs.existsSync(path.join(ROOT, "script.txt")) ? "script.txt" : "";
    execSync(`python timing.py voice.mp3 ${scriptArg} --out work`.replace(/\s+/g, " "), { cwd: ROOT, stdio: "pipe" });
    const pp = path.join(WORK_DIR, "phrases.json");
    if (fs.existsSync(pp)) timing = JSON.parse(fs.readFileSync(pp, "utf8"));
  }
  return timing;
}

function buildQuickStory(cfg, timing) {
  const total = timing.frames30 || 300;
  const rawLines = (cfg.description || "").split(/\r?\n|[.;]+/).map((s) => s.trim()).filter(Boolean);
  const lines = rawLines.length ? rawLines : ["Intro scene", "Dramatic twist", "Final payoff"];
  const span = Math.floor(total / lines.length);

  const shots = lines.map((line, i) => {
    const low = line.toLowerCase();
    const a = i * span;
    const b = i === lines.length - 1 ? total - 1 : (i + 1) * span - 1;
    const caption = line.replace(/^(day|night|golden|twilight|dawn)\s*:\s*/i, "").trim();

    let mood = cfg.moodArc || "day";
    if (/night|3\s*am|dark|midnight/.test(low)) mood = "night";
    else if (/golden|sunset|evening/.test(low)) mood = "golden";
    else if (/twilight|dusk|purple/.test(low)) mood = "twilight";
    else if (/dawn|morning|sunrise/.test(low)) mood = "dawn";

    let expr = "grin", pose = "up";
    if (/shock|fall|crash|bug|twist|vanish|panic|error/.test(low)) { expr = "shock"; pose = "cheek"; }
    else if (/nervous|sweat|worry|wait|think|stress/.test(low)) { expr = "nervous"; pose = "cheek"; }

    let prop = null;
    if (/coffee|mug|3\s*am/.test(low)) prop = "coffee";
    else if (/code|laptop|dev|bug|game/.test(low)) prop = "laptop";
    else if (/fight|sword|katana|battle|anime/.test(low)) prop = "katana";

    const cast = ["hero"];
    if (/boss|manager|client/.test(low)) cast.push("boss");
    if (/rival|enemy|villain/.test(low)) cast.push("rival");
    if (/player|gamer|friend|review|crowd|people|10\/10/.test(low)) cast.push("gamer");

    const fx = [];
    if (cfg.fxSpeed && (cfg.styleMode === "anime" || /fast|speed|fight|twist|shock|run/.test(low))) fx.push("speedlines");
    if (cfg.fxWeather === "rain" || (cfg.fxWeather === "auto" && /rain|storm|sad|night/.test(low))) fx.push("rain");
    if (cfg.fxWeather === "sakura" || (cfg.fxWeather === "auto" && /sakura|petal|spring/.test(low))) fx.push("sakura");
    if (cfg.fxWeather === "confetti" || (cfg.fxWeather === "auto" && /win|review|party|10\/10|celebrat/.test(low))) fx.push("confetti");

    return { id: `beat_${i + 1}`, a, b, mood, expr, pose, prop, cast, caption, fx, impact: expr === "shock" };
  });

  const shakeAmp = cfg.cameraEnergy === "chaotic" ? 0.16 : cfg.cameraEnergy === "snappy" ? 0.10 : 0.04;
  return `// Quick Sync Story
export const FPS = 30, TOTAL = ${total};
export const DEFAULT_STYLE = ${JSON.stringify(cfg.styleMode || "anime")};
export const DEFAULT_WORLD = ${JSON.stringify(cfg.world || "devRoom")};
export const SHOTS = ${JSON.stringify(shots, null, 2)};
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export function camAt(f) {
  const S = shotAt(f);
  const idx = SHOTS.indexOf(S);
  const t = (f - S.a) / Math.max(1, S.b - S.a);
  const side = idx % 2 === 0 ? 1 : -1;
  const multi = (S.cast?.length || 1) > 1;
  const shake = (S.impact && f >= S.a && f < S.a + 8) ? ((f % 2 ? 1 : -1) * ${shakeAmp}) : 0;
  return {
    pos: [Math.sin(t * Math.PI) * 1.1 * side + shake, 2.25 + shake, (multi ? 6.0 : (S.impact ? 4.3 : 5.1)) - t * 0.9],
    look: [0, 1.85, -0.2],
    fov: multi ? 40 : (S.impact ? 31 : 36),
  };
}

export function actorsAt(f) {
  const S = shotAt(f);
  const roles = S.cast?.length ? S.cast : ["hero"];
  const spacing = 1.65;
  const startX = -((roles.length - 1) * spacing) / 2;
  return roles.map((role, i) => ({
    x: startX + i * spacing,
    y: 1.38 + Math.abs(Math.sin(f * 0.22 + i * 1.3)) * 0.08,
    z: i === 0 ? 0.2 : -0.15,
    opts: { role, expr: S.expr, pose: S.pose, prop: i === 0 ? S.prop : null, facing: i === 0 ? 1 : -1, blink: ((f + i * 17) % 45) < 3 ? 1 : 0, headTilt: Math.sin(f * 0.12 + i) * 4 },
  }));
}

export function fxAt(f, styleMode) {
  const S = shotAt(f);
  const list = (S.fx || []).map((type) => ({ type }));
  if (styleMode === "anime" && S.impact && (f === S.a || f === S.a + 1)) list.push({ type: "impact", alpha: 0.9, invert: f === S.a + 1 });
  if (f === S.a && S.a > 0) list.push({ type: "flash", alpha: 0.55 });
  if (S.caption) list.push({ type: "subtitle", text: S.caption, age: f - S.a, highlight: S.impact });
  return list;
}
`;
}

function startRender(title, stillsOnly) {
  if (renderState.running) return false;
  const story = fs.readFileSync(path.join(WEB_DIR, "story.js"), "utf8");
  const m = story.match(/TOTAL\s*=\s*(\d+)/);
  const total = m ? parseInt(m[1], 10) : 300;
  const safeTitle = (title || "StudioShort").replace(/[^a-zA-Z0-9_-]/g, "_");

  renderState = {
    running: true,
    stage: stillsOnly ? "Rendering preview stills..." : "Rendering frames...",
    total, doneFrames: 0, log: "",
    outFile: stillsOnly ? "stills/sheet_check.jpg" : `out/${safeTitle}.mp4`,
    error: "",
  };

  const args = ["-ExecutionPolicy", "Bypass", "-File", path.join(ROOT, "build.ps1"), "-Title", safeTitle];
  if (stillsOnly) args.push("-StillsOnly");

  const proc = spawn("powershell.exe", args, { cwd: ROOT });
  proc.stdout.on("data", (d) => (renderState.log += d.toString()));
  proc.stderr.on("data", (d) => (renderState.log += d.toString()));
  proc.on("close", (code) => {
    renderState.running = false;
    renderState.stage = code === 0 ? "Done!" : "Failed";
    if (code === 0) renderState.doneFrames = renderState.total;
    else renderState.error = `Exit code ${code}`;
  });
  return true;
}

function serveFile(baseDir, relPath, res) {
  const full = path.join(baseDir, relPath);
  if (!full.startsWith(baseDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); res.end("Not found"); return;
  }
  const ext = path.extname(full);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(full).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "GET" && urlPath === "/api/status") {
    if (renderState.running && fs.existsSync(FRAMES_DIR)) {
      renderState.doneFrames = fs.readdirSync(FRAMES_DIR).filter((f) => f.endsWith(".jpg")).length;
    }
    return sendJSON(res, 200, renderState);
  }

  if (req.method === "POST" && urlPath === "/api/render") {
    const { title, stillsOnly } = JSON.parse((await readBody(req)) || "{}");
    const started = startRender(title, Boolean(stillsOnly));
    return sendJSON(res, 200, { ok: started, message: started ? "Render started" : "Already running" });
  }

  if (req.method === "POST" && urlPath === "/api/prepare") {
    try {
      const p = JSON.parse((await readBody(req)) || "{}");
      const cfg = {
        title: String(p.title || "StudioShort").trim(),
        description: String(p.description || "").trim(),
        styleMode: String(p.styleMode || "anime"),
        world: String(p.world || "devRoom"),
        moodArc: String(p.moodArc || "day"),
        cameraEnergy: String(p.cameraEnergy || "snappy"),
        fxWeather: String(p.fxWeather || "auto"),
        fxSpeed: p.fxSpeed !== false,
        musicStyle: String(p.musicStyle || "auto"),
      };
      const timing = syncVoiceTiming(p.audioBase64, 300);
      fs.writeFileSync(path.join(WORK_DIR, "project.json"), JSON.stringify(cfg, null, 2), "utf8");
      fs.writeFileSync(path.join(WEB_DIR, "story.js"), buildQuickStory(cfg, timing), "utf8");
      return sendJSON(res, 200, { ok: true, timing, cfg });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && urlPath === "/api/generate-world") {
    try {
      const { prompt, model } = JSON.parse((await readBody(req)) || "{}");
      const sysPrompt = `Return ONLY valid JSON: {"name":"title","objects":[{"type":"box|cylinder|sphere|cone|torus","size":[w,h,d],"pos":[x,y,z],"rot":[rx,ry,rz],"color":"#hex","emissive":false}]}. Ground at y=-0.2, 14-24 stylized props between z=-12 and z=0, keep x:-1.5..1.5 z:-0.5..3 clear for characters.`;
      const resp = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: model || "qwen2.5-coder:7b", prompt: `${sysPrompt}\nScene: ${prompt}`, format: "json", stream: false }),
      });
      if (!resp.ok) throw new Error("Ollama error: " + resp.status);
      const bp = JSON.parse((await resp.json()).response);
      fs.writeFileSync(path.join(WEB_DIR, "custom-world.js"), `export const CUSTOM_WORLD = ${JSON.stringify(bp, null, 2)};\n`, "utf8");
      return sendJSON(res, 200, { ok: true, count: bp.objects?.length || 0, name: bp.name || "AI World" });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === "POST" && (urlPath === "/api/ollama-full-autopilot" || urlPath === "/api/generate-story")) {
    try {
      const p = JSON.parse((await readBody(req)) || "{}");
      const model = p.model || "qwen2.5-coder:7b";
      const styleMode = String(p.styleMode || "anime");
      const worldPrompt = String(p.worldPrompt || p.description || "Stylized neon cyberpunk street").trim();
      const scenario = String(p.description || "A hero faces a rival in a dramatic twist and wins.").trim();
      const timing = syncVoiceTiming(p.audioBase64, 360);
      const total = timing.frames30 || 360;

      let worldName = p.world || "aiCustom";
      let worldObjects = 0;

      if (urlPath === "/api/ollama-full-autopilot") {
        const worldSys = `Return ONLY valid JSON: {"name":"title","objects":[{"type":"box|cylinder|sphere|cone|torus","size":[w,h,d],"pos":[x,y,z],"rot":[rx,ry,rz],"color":"#hex","emissive":false}]}. Ground at y=-0.2, 14-24 stylized props between z=-12 and z=0, keep x:-1.5..1.5 z:-0.5..3 clear for characters.`;
        const wResp = await fetch("http://127.0.0.1:11434/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt: `${worldSys}\nWorld: ${worldPrompt}`, format: "json", stream: false }),
        });
        if (!wResp.ok) throw new Error("Ollama World error: " + wResp.status);
        const wBp = JSON.parse((await wResp.json()).response);
        worldName = wBp.name || "AI World";
        worldObjects = wBp.objects?.length || 0;
        fs.writeFileSync(path.join(WEB_DIR, "custom-world.js"), `export const CUSTOM_WORLD = ${JSON.stringify(wBp, null, 2)};\n`, "utf8");
      }

      const dirSys = `Return ONLY valid JSON:
{"title":"short title","characters":{"char1":{"skin":"#f5c7a3","shirt":"#1e293b","hair":"#111827","eyeColor":"#38bdf8","glasses":false,"headphones":false},"char2":{"skin":"#e6b38e","shirt":"#dc2626","hair":"#7c2d12","eyeColor":"#ef4444","glasses":true,"headphones":false}},"beats":[{"caption":"punchy 3-7 word subtitle","mood":"day|golden|twilight|night|dawn","camStart":[0,2.2,5.4],"camEnd":[0.4,2.0,4.1],"fovStart":36,"fovEnd":32,"impact":false,"fx":["speedlines","rain","sakura","confetti"],"actors":[{"id":"char1","xStart":-0.8,"xEnd":-0.5,"z":0.2,"facing":1,"expr":"grin|shock|nervous","pose":"up|cheek|idle","prop":"coffee|laptop|katana|null"}]}]}
Create 2-3 distinct characters and 4-6 beats matching the scenario.`;

      const dResp = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt: `${dirSys}\nStyle: ${styleMode}\nWorld: ${worldPrompt}\nScenario: ${scenario}`, format: "json", stream: false }),
      });
      if (!dResp.ok) throw new Error("Ollama Director error: " + dResp.status);
      const plan = JSON.parse((await dResp.json()).response);
      const chars = plan.characters || { hero: { skin: "#f5c7a3", shirt: "#2563eb", hair: "#111827", eyeColor: "#2563eb" } };
      const beats = Array.isArray(plan.beats) && plan.beats.length ? plan.beats : [{ caption: "STORY BEGINS", mood: "night", camStart: [0, 2.2, 5.2], camEnd: [0, 2.0, 4.2], fovStart: 36, fovEnd: 32, impact: false, fx: [], actors: [] }];
      const span = Math.floor(total / beats.length);

      const shots = beats.map((b, i) => ({
        id: `beat_${i + 1}`,
        a: i * span,
        b: i === beats.length - 1 ? total - 1 : (i + 1) * span - 1,
        mood: b.mood || "night",
        camStart: b.camStart || [0, 2.2, 5.2],
        camEnd: b.camEnd || [0, 2.1, 4.2],
        fovStart: b.fovStart || 36,
        fovEnd: b.fovEnd || 32,
        impact: Boolean(b.impact),
        caption: String(b.caption || "").trim(),
        fx: Array.isArray(b.fx) ? b.fx : [],
        actors: Array.isArray(b.actors) && b.actors.length ? b.actors : [{ id: Object.keys(chars)[0], xStart: 0, xEnd: 0, z: 0.2, facing: 1, expr: "grin", pose: "up", prop: null }],
      }));

      const worldKey = urlPath === "/api/ollama-full-autopilot" ? "aiCustom" : (p.world || "aiCustom");
      const storyCode = `// FULL OLLAMA AUTOPILOT — World + Custom Cast + Every-Frame Interpolation
export const FPS = 30, TOTAL = ${total};
export const DEFAULT_STYLE = ${JSON.stringify(styleMode)};
export const DEFAULT_WORLD = ${JSON.stringify(worldKey)};
export const CHARACTERS = ${JSON.stringify(chars, null, 2)};
export const SHOTS = ${JSON.stringify(shots, null, 2)};
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export function camAt(f) {
  const S = shotAt(f);
  const t = smooth((f - S.a) / Math.max(1, S.b - S.a));
  const shake = (S.impact && f >= S.a && f < S.a + 10) ? ((f % 2 ? 1 : -1) * 0.14) : 0;
  return {
    pos: [lerp(S.camStart[0], S.camEnd[0], t) + shake, lerp(S.camStart[1], S.camEnd[1], t) + shake, lerp(S.camStart[2], S.camEnd[2], t)],
    look: [0, 1.85, -0.2],
    fov: lerp(S.fovStart, S.fovEnd, t),
  };
}

export function actorsAt(f) {
  const S = shotAt(f);
  const t = smooth((f - S.a) / Math.max(1, S.b - S.a));
  return (S.actors || []).map((a, i) => {
    const design = CHARACTERS[a.id] || Object.values(CHARACTERS)[0] || {};
    const moving = Math.abs((a.xEnd ?? 0) - (a.xStart ?? 0)) > 0.15;
    return {
      x: lerp(a.xStart ?? 0, a.xEnd ?? 0, t),
      y: 1.38 + Math.abs(Math.sin(f * (moving ? 0.32 : 0.2) + i * 1.4)) * (moving ? 0.12 : 0.06),
      z: a.z ?? (i === 0 ? 0.2 : -0.15),
      opts: { ...design, expr: a.expr || "grin", pose: a.pose || "up", prop: a.prop === "null" ? null : (a.prop || null), facing: a.facing ?? 1, step: moving ? f * 0.08 : 0, blink: ((f + i * 19) % 45) < 3 ? 1 : 0, headTilt: Math.sin(f * 0.12 + i) * 4 },
    };
  });
}

export function fxAt(f, styleMode) {
  const S = shotAt(f);
  const list = (S.fx || []).map((type) => ({ type }));
  if (styleMode === "anime" && S.impact && (f === S.a || f === S.a + 1)) list.push({ type: "impact", alpha: 0.9, invert: f === S.a + 1 });
  if (f === S.a && S.a > 0) list.push({ type: "flash", alpha: 0.55 });
  if (S.caption) list.push({ type: "subtitle", text: S.caption, age: f - S.a, highlight: S.impact });
  return list;
}
`;

      fs.writeFileSync(path.join(WEB_DIR, "story.js"), storyCode, "utf8");
      fs.writeFileSync(path.join(WORK_DIR, "project.json"), JSON.stringify({ ...p, styleMode, world: worldKey }, null, 2), "utf8");
      return sendJSON(res, 200, { ok: true, title: plan.title || "AI Short", worldName, worldObjects, castCount: Object.keys(chars).length, beats: shots.length, total, shots });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

    if (req.method === "POST" && urlPath === "/api/save-cast") {
    try {
      const castData = JSON.parse((await readBody(req)) || "{}");
      fs.writeFileSync(path.join(WEB_DIR, "custom-cast.js"), `export const CUSTOM_CAST = ${JSON.stringify(castData, null, 2)};\n`, "utf8");
      return sendJSON(res, 200, { ok: true });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

    if (req.method === "POST" && urlPath === "/api/generate-character") {
    try {
      const { role, prompt, styleMode, model } = JSON.parse((await readBody(req)) || "{}");
      const slot = role || "hero";
      const sysPrompt = `You are a professional ${styleMode || "anime"} character illustrator.
Draw a FULL-BODY stylized character as a single clean, smooth SVG.
Strict rules:
- Output ONLY valid SVG markup starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1000"> and ending with </svg>. No markdown fences, no explanation.
- Transparent background (do NOT draw a background rectangle).
- Use smooth cubic Bezier curves (<path d="M... C...">), <defs> with <linearGradient> for soft cel-shading, and crisp dark outlines (stroke="#14141f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round").
- Center the character horizontally around x=300, head around y=220..380, torso y=380..680, legs y=680..950.
- Include expressive anime/cartoon eyes with specular white highlights, detailed layered hair, and stylish clothing matching the prompt.`;

      const resp = await fetch("http://127.0.0.1:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: model || "qwen2.5-coder:7b",
          prompt: `${sysPrompt}\n\nCharacter description: ${prompt}`,
          stream: false,
        }),
      });
      if (!resp.ok) throw new Error("Ollama error: " + resp.status);
      const raw = (await resp.json()).response || "";
      const match = raw.match(/<svg[\s\S]*?<\/svg>/i);
      if (!match) throw new Error("Ollama did not return valid SVG. Try again.");

      const svgPath = path.join(WEB_DIR, "custom-cast-svg.js");
      let existing = {};
      if (fs.existsSync(svgPath)) {
        const txt = fs.readFileSync(svgPath, "utf8");
        const m = txt.match(/=\s*(\{[\s\S]*\});/);
        if (m) existing = JSON.parse(m[1]);
      }
      existing[slot] = match[0];
      fs.writeFileSync(svgPath, `export const CUSTOM_CAST_SVG = ${JSON.stringify(existing, null, 2)};\n`, "utf8");
      return sendJSON(res, 200, { ok: true, role: slot });
    } catch (err) {
      return sendJSON(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlPath.startsWith("/engine/")) return serveFile(WEB_DIR, urlPath.slice("/engine/".length) || "studio.html", res);
  return serveFile(UI_DIR, urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, ""), res);
});

server.listen(3000, "127.0.0.1", () => {
  console.log("BuildInTamil Studio Engine UI running at http://127.0.0.1:3000");
});


