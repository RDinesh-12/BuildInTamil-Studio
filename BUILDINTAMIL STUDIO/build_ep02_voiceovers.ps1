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

Write-Host "`n[1/3] Dubbing Episode 2 Full Video (06:30) with Arjun & Karthik Tanglish voices (9 cues)..." -ForegroundColor Cyan
python dub_ep02_arjun_karthik.py
if ($LASTEXITCODE -ne 0) {
    Write-Host "Main video TTS paused (e.g. Free Tier 10 RPD cap reached). Finished Beat clips stay cached in ep02_main_2speaker_clips/." -ForegroundColor Yellow
}

Write-Host "`n[2/3] Ensuring Episode 2 Tanglish Short #1 (Gimbal Lock)..." -ForegroundColor Cyan
python generate_ep02_short01_gimbal_lock.py
if ($LASTEXITCODE -ne 0) { throw "Short #1 build failed." }

Write-Host "`n[3/3] Ensuring Episode 2 Tanglish Short #2 (Quaternion.Slerp)..." -ForegroundColor Cyan
python generate_ep02_short02_slerp_camera.py
if ($LASTEXITCODE -ne 0) { throw "Short #2 build failed." }

Write-Host "`nEpisode 2 Arjun + Karthik pipeline step finished!" -ForegroundColor Green
