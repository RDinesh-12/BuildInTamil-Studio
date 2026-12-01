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

Write-Host "`n[1/2] Building GTA 6 Thermal + Teen Port + Patch 1.003 Short (1 API call + Audio-First)..." -ForegroundColor Cyan
python generate_gta6_news_short.py --calls 1
if ($LASTEXITCODE -ne 0) { throw "GTA 6 News Short build failed." }

Write-Host "`n[2/2] Dubbing GTA 6 Thermal + Patch 1.003 Full Video (1 API call + Audio-First 1080p)..." -ForegroundColor Cyan
python dub_gta6_news.py --calls 1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Main TTS paused cleanly (finished clips cached in main_clips/). Retry with --calls 2 if needed." -ForegroundColor Yellow
}

Write-Host "`nEp03B GTA 6 News Special pipeline finished!" -ForegroundColor Green
