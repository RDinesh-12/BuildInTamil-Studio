$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not $env:GEMINI_API_KEY) {
    Write-Host "GEMINI_API_KEY is not set in this shell." -ForegroundColor Yellow
    $key = Read-Host "Paste your Gemini API key (e.g. AIza... or AQ...)"
    if (-not $key) {
        Write-Error "No GEMINI_API_KEY provided. Aborting."
        exit 1
    }
    $env:GEMINI_API_KEY = $key.Trim()
}

Write-Host "`n[1/2] Building Ep.4 Spring Physics 9:16 Short (1 API call + Audio-First)..." -ForegroundColor Cyan
python generate_spring_short.py --calls 1
if ($LASTEXITCODE -ne 0) { throw "Ep.4 Short build failed." }

Write-Host "`n[2/2] Dubbing Ep.4 Spring Physics Full Video (1 API call + Audio-First 1080p)..." -ForegroundColor Cyan
python dub_spring_physics.py --calls 1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Main TTS paused cleanly (finished clips cached in main_clips/). Retry with --calls 2 if needed." -ForegroundColor Yellow
}

Write-Host "`nEp04 Spring Physics pipeline finished!" -ForegroundColor Green
