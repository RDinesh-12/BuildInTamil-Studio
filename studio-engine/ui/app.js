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
