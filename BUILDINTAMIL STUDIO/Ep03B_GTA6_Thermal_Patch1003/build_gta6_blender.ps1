$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$Blender = "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
if (-not (Test-Path $Blender)) {
    throw "Blender 5.2 not found at $Blender"
}

if (-not (Test-Path "Ep03B_BlenderSketch_1080p.mp4")) {
    Write-Host "`n[1/3] Rendering Blender 5.2 3D Grease Pencil & Stickman Animation (1920x1080)..." -ForegroundColor Cyan
    & $Blender --background --python blender_ep03b_sketch_studio.py -- --save-blend Ep03B_SketchStudio.blend --render-video Ep03B_BlenderSketch_1080p.mp4 --fps 12
    if ($LASTEXITCODE -ne 0) { throw "Blender render failed." }
} else {
    Write-Host "`n[1/3] Reusing existing Ep03B_BlenderSketch_1080p.mp4 (delete to re-render)." -ForegroundColor DarkCyan
}

if (-not $env:GEMINI_API_KEY) {
    Write-Host "`nGEMINI_API_KEY is not set in this shell." -ForegroundColor Yellow
    $key = Read-Host "Paste your Gemini API key (e.g. AIza... or AQ...)"
    if (-not $key) {
        Write-Error "No GEMINI_API_KEY provided. Aborting."
        exit 1
    }
    $env:GEMINI_API_KEY = $key.Trim()
}

Write-Host "`n[2/3] Synthesizing Arjun & Karthik Tanglish Dialogue (1 streamed Gemini TTS call)..." -ForegroundColor Cyan
python dub_gta6_news.py --calls 1 --video Ep03B_BlenderSketch_1080p.mp4 --no-rerender-video --out _tmp_Ep03B_Blender_Dubbed.mp4
if ($LASTEXITCODE -ne 0) { throw "Gemini TTS dub failed." }

Write-Host "`n[3/3] Adding Live Audio-Reactive ARJUN/KARTHIK Host Badge Overlay (0 credits)..." -ForegroundColor Cyan
python ..\hybrid_flow_compositor.py `
  --base _tmp_Ep03B_Blender_Dubbed.mp4 `
  --out Ep03B_BlenderSketch_ArjunKarthik_1080p.mp4 `
  --srt Ep03B_GTA6_Thermal_Subtitles.srt `
  --talker-pip `
  --pip-anchor top-right
if ($LASTEXITCODE -ne 0) { throw "Compositor failed." }

Remove-Item -Force -ErrorAction SilentlyContinue _tmp_Ep03B_Blender_Dubbed.mp4
Write-Host "`nDone! Created Ep03B_BlenderSketch_ArjunKarthik_1080p.mp4" -ForegroundColor Green
