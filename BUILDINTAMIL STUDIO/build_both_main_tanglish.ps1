$ErrorActionPreference = 'Stop'
Set-Location "c:\Unity\BuildInTamil-Studio\BUILDINTAMIL STUDIO"

if (-not $env:GEMINI_API_KEY) {
    Write-Host "GEMINI_API_KEY is not set in this shell." -ForegroundColor Yellow
    $key = Read-Host "Paste your refreshed Gemini API key (e.g. AQ...)"
    if (-not $key) {
        Write-Error "No GEMINI_API_KEY provided. Aborting."
        exit 1
    }
    $env:GEMINI_API_KEY = $key.Trim()
}

Write-Host "`n[1/2] Building Episode 1 Full Video (06:45) with Arjun & Karthik voices (10 calls on Flash TTS)..." -ForegroundColor Cyan
python dub_ep01_arjun_karthik.py --clip-dir "ep01_ak_clips" --model "gemini-3.8-flash-tts"
if ($LASTEXITCODE -ne 0) { throw "Episode 1 dubbing failed." }

Write-Host "`n[2/2] Building Episode 2 Full Video (06:30) with Arjun & Karthik voices (9 calls on Flash-Lite TTS)..." -ForegroundColor Cyan
python dub_ep02_arjun_karthik.py --clip-dir "ep02_main_2speaker_clips" --model "gemini-3.8-flash-lite-tts"
if ($LASTEXITCODE -ne 0) { throw "Episode 2 dubbing failed." }

Write-Host "`nBoth Episode 1 & Episode 2 Arjun + Karthik 1080p videos are complete!" -ForegroundColor Green
Get-ChildItem "Ep01_DotProduct_Tanglish_1080p.mp4", "Ep02_Quaternions_ArjunKarthik_1080p.mp4" | Select-Object Name, @{N='MB';E={[math]::Round($_.Length/1MB,2)}} | Format-Table -AutoSize
