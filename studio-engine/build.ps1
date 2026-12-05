param(
    [Parameter(Mandatory=$true)][string]$Title,
    [switch]$StillsOnly
)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Remove-Item -Path "frames\*.jpg" -ErrorAction SilentlyContinue

$story = Get-Content "web\story.js" -Raw
if ($story -match "TOTAL\s*=\s*(\d+)") { $total = [int]$matches[1] } else { $total = 300 }
$lastFrame = $total - 1

if ($StillsOnly) {
    $step = [math]::Max(1, [math]::Floor($total / 10))
    $list = (0..9 | ForEach-Object { [math]::Min($lastFrame, $_ * $step) }) -join ","
    node render.mjs stills/check $list
    python sheet.py stills/check stills/sheet_check.jpg
    Write-Host "Stills ready: stills\sheet_check.jpg" -ForegroundColor Green
    exit 0
}

node render.mjs frames "0-$lastFrame"
if (Test-Path "voice.mp3") { python audio.py }
$safeTitle = $Title -replace '[^a-zA-Z0-9_-]', '_'
if (Test-Path "mix_raw.wav") {
    ffmpeg -y -framerate 30 -i frames/f%04d.jpg -i mix_raw.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1:LRA=11" -shortest "out\$safeTitle.mp4"
} else {
    ffmpeg -y -framerate 30 -i frames/f%04d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p "out\$safeTitle.mp4"
}
Write-Host "ALL DONE! Video saved at: out\$safeTitle.mp4" -ForegroundColor Green
