$ErrorActionPreference = 'Stop'
Set-Location "c:\Unity\BuildInTamil-Studio\BUILDINTAMIL STUDIO"

if (-not $env:GEMINI_API_KEY) {
    Write-Host "GEMINI_API_KEY is not set in this shell." -ForegroundColor Yellow
    $key = Read-Host "Paste your Gemini API key (e.g. AQ...)"
    if (-not $key) {
        Write-Error "No GEMINI_API_KEY provided. Aborting."
        exit 1
    }
    $env:GEMINI_API_KEY = $key.Trim()
}

Write-Host "`n[1/2] Building Episode 3 Tanglish Short #1 (GTA 6 PC Porting - 1 API call + auto-split)..." -ForegroundColor Cyan
python generate_ep03_short01_gta6_pc.py --calls 1
if ($LASTEXITCODE -ne 0) { throw "Ep.3 Short #1 build failed." }

Write-Host "`n[2/2] Dubbing Episode 3 Main Video (Audio-First Sync - 1 API call + auto-split + 1080p render)..." -ForegroundColor Cyan
python dub_ep03_gta6_pc.py --calls 1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Main video TTS paused (e.g. quota limit). Retry with --calls 2 if needed; finished WAVs stay cached." -ForegroundColor Yellow
}

Write-Host "`nEpisode 3 GTA 6 PC build pipeline finished!" -ForegroundColor Green
