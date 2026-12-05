const $ = (id) => document.getElementById(id);
let playing = false, raf = null, pollTimer = null;

function getLiveCfg() {
  return {
    styleMode: $("styleMode").value,
    world: $("world").value,
    mood: $("moodArc").value,
  };
}

function drawFrame(f) {
  $("frameLabel").textContent = f;
  const win = $("previewFrame").contentWindow;
  if (win && win.ready && typeof win.renderFrame === "function") {
    win.renderFrame(Number(f), getLiveCfg());
  }
}

$("frameSlider").addEventListener("input", (e) => drawFrame(e.target.value));
["styleMode", "world", "moodArc"].forEach((id) => {
  $(id).addEventListener("change", () => drawFrame($("frameSlider").value));
});
$("reloadBtn").addEventListener("click", () => {
  $("previewFrame").src = "/engine/studio.html?t=" + Date.now();
});

$("playBtn").addEventListener("click", () => {
  playing = !playing;
  if (!playing) { cancelAnimationFrame(raf); return; }
  let last = performance.now();
  const tick = (now) => {
    if (!playing) return;
    if (now - last >= 33) {
      last = now;
      const s = $("frameSlider");
      const next = (Number(s.value) + 1) % (Number(s.max) + 1);
      s.value = next;
      drawFrame(next);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
});

$("prepareBtn").addEventListener("click", async () => {
  $("statusLog").textContent = "Generating story.js & syncing audio...";
  const file = $("audioFile").files?.[0];
  let audioBase64 = null;
  if (file) {
    audioBase64 = await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result || "").split(",")[1] || null);
      r.readAsDataURL(file);
    });
  }
  const resp = await fetch("/api/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: $("title").value,
      description: $("description").value,
      styleMode: $("styleMode").value,
      world: $("world").value,
      moodArc: $("moodArc").value,
      cameraEnergy: $("cameraEnergy").value,
      fxWeather: $("fxWeather").value,
      fxSpeed: $("fxSpeed").checked,
      musicStyle: $("musicStyle").value,
      audioBase64,
    }),
  });
  const data = await resp.json();
  if (data.ok) {
    const total = data.timing?.frames30 || 300;
    $("totalLabel").textContent = total;
    $("frameSlider").max = total - 1;
    $("frameSlider").value = 0;
    $("previewFrame").src = "/engine/studio.html?t=" + Date.now();
    $("statusLog").textContent = `Story generated! Total frames: ${total}. Click Render MP4 when ready.`;
  } else {
    $("statusLog").textContent = "Error: " + data.error;
  }
});

async function triggerRender(stillsOnly) {
  const resp = await fetch("/api/render", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: $("title").value, stillsOnly }),
  });
  const data = await resp.json();
  $("statusLog").textContent = data.message;
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(async () => {
    const s = await (await fetch("/api/status")).json();
    const pct = s.total ? Math.min(100, Math.round((s.doneFrames / s.total) * 100)) : 0;
    $("statusLog").textContent = `${s.stage} (${s.doneFrames}/${s.total} — ${pct}%)\nOutput: ${s.outFile}\n\n${s.log.slice(-500)}`;
    if (!s.running) clearInterval(pollTimer);
  }, 1500);
}

$("stillsBtn").addEventListener("click", () => triggerRender(true));
$("renderBtn").addEventListener("click", () => triggerRender(false));

$("genWorldBtn").addEventListener("click", async () => {
  const prompt = $("aiWorldPrompt").value.trim();
  if (!prompt) return;
  $("statusLog").textContent = "Ollama is designing your 3D world (takes ~3-8s)...";
  try {
    const resp = await fetch("/api/generate-world", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, model: "qwen2.5-coder:7b" }),
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error);
    $("world").value = "aiCustom";
    $("previewFrame").src = "/engine/studio.html?t=" + Date.now();
    setTimeout(() => drawFrame($("frameSlider").value), 600);
    $("statusLog").textContent = `AI World "${data.name}" built with ${data.count} 3D objects!`;
  } catch (err) {
    $("statusLog").textContent = "Ollama Error: " + err.message;
  }
});

$("aiStoryBtn").addEventListener("click", async () => {
  $("statusLog").textContent = "Ollama AI Director is writing your shots, camera moves & subtitles (~4-8s)...";
  try {
    const resp = await fetch("/api/generate-story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: $("title").value,
        description: $("description").value,
        styleMode: $("styleMode").value,
        world: $("world").value,
        cameraEnergy: $("cameraEnergy").value,
        musicStyle: $("musicStyle").value,
      }),
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error);
    $("totalLabel").textContent = data.total;
    $("frameSlider").max = data.total - 1;
    $("frameSlider").value = 0;
    $("previewFrame").src = "/engine/studio.html?t=" + Date.now();
    const summary = data.shots.map((s, i) => `Beat ${i + 1} [${s.mood}/${s.camMove}]: "${s.caption}"`).join("\n");
    $("statusLog").textContent = `AI Directed "${data.title}" (${data.beats} beats, ${data.total} frames)!\n\n${summary}`;
  } catch (err) {
    $("statusLog").textContent = "AI Director Error: " + err.message;
  }
});

$("fullAutoBtn").addEventListener("click", async () => {
  if (!$("fullOllamaToggle").checked) {
    $("statusLog").textContent = "Turn ON 'Full Ollama Autopilot' checkbox first!";
    return;
  }
  $("statusLog").textContent = "Full Ollama Autopilot running...\n1/3 Syncing Voice\n2/3 Building 3D World\n3/3 Designing Custom Cast & Every Frame (~8-15s)...";
  try {
    const file = $("audioFile").files?.[0];
    let audioBase64 = null;
    if (file) {
      audioBase64 = await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result || "").split(",")[1] || null);
        r.readAsDataURL(file);
      });
    }
    const resp = await fetch("/api/ollama-full-autopilot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: $("title").value,
        description: $("description").value,
        worldPrompt: $("aiWorldPrompt")?.value || $("description").value,
        styleMode: $("styleMode").value,
        musicStyle: $("musicStyle").value,
        audioBase64,
      }),
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error);

    $("world").value = "aiCustom";
    $("totalLabel").textContent = data.total;
    $("frameSlider").max = data.total - 1;
    $("frameSlider").value = 0;
    $("previewFrame").src = "/engine/studio.html?t=" + Date.now();
    $("statusLog").textContent =
      `FULL AUTOPILOT COMPLETE!\n` +
      `Title: ${data.title}\n` +
      `3D World: ${data.worldName} (${data.worldObjects} objects)\n` +
      `Custom Characters Designed: ${data.castCount}\n` +
      `Beats: ${data.beats} | Total Frames: ${data.total}\n\n` +
      `Click Play to preview, or Render MP4 to export!`;
  } catch (err) {
    $("statusLog").textContent = "Autopilot Error: " + err.message;
  }
});

const customCastState = {};
function updateLiveChar() {
  const role = $("charRole").value;
  const design = {
    hairStyle: $("charHairStyle").value,
    outfit: $("charOutfit").value,
    skin: $("charSkin").value,
    hair: $("charHair").value,
    shirt: $("charShirt").value,
    eyeColor: $("charEye").value,
    glasses: $("charGlasses").checked,
    headphones: $("charHeadphones").checked,
    scarf: $("charScarf").checked,
  };
  if ($("charProp").value !== "none") design.prop = $("charProp").value;
  customCastState[role] = design;

  const win = $("previewFrame").contentWindow;
  if (win) {
    win.LIVE_CAST_OVERRIDE = customCastState;
    drawFrame($("frameSlider").value);
  }
}

["charRole","charHairStyle","charOutfit","charSkin","charHair","charShirt","charEye","charProp","charGlasses","charHeadphones","charScarf"]
  .forEach((id) => $(id).addEventListener("input", updateLiveChar));

$("saveCharBtn").addEventListener("click", async () => {
  updateLiveChar();
  const resp = await fetch("/api/save-cast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(customCastState),
  });
  const data = await resp.json();
  $("statusLog").textContent = data.ok ? "Character design saved! It will be used in Preview & MP4 Render." : ("Error: " + data.error);
});

$("genCharBtn")?.addEventListener("click", async () => {
  const prompt = $("charPrompt").value.trim();
  if (!prompt) return;
  const role = $("charRole").value;
  $("statusLog").textContent = `Ollama is drawing smooth vector "${role}" character (~5-10s)...`;
  try {
    const resp = await fetch("/api/generate-character", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, prompt, styleMode: $("styleMode").value, model: "qwen2.5-coder:7b" }),
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.error);
    $("previewFrame").src = "/engine/studio.html?t=" + Date.now();
    $("statusLog").textContent = `Smooth AI character "${role}" drawn & loaded!`;
  } catch (err) {
    $("statusLog").textContent = "Character Gen Error: " + err.message;
  }
});
