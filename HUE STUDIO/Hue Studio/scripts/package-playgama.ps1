$ErrorActionPreference = 'Stop'

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$DistDir = Join-Path $ProjectRoot 'dist-playgama'
$BuildsDir = Join-Path $ProjectRoot 'builds'
$ZipPath = Join-Path $BuildsDir 'dist-playgama.zip'

if (-not (Test-Path $DistDir)) {
  throw "Build folder not found: $DistDir. Run 'npm run build:playgama' first."
}

$RequiredFiles = @('index.html', 'playgama-bridge.js', 'playgama-bridge-config.json')
foreach ($req in $RequiredFiles) {
  $full = Join-Path $DistDir $req
  if (-not (Test-Path $full)) {
    throw "Required Playgama artifact missing in dist-playgama: $req"
  }
}

New-Item -ItemType Directory -Force -Path $BuildsDir | Out-Null
if (Test-Path $ZipPath) {
  Remove-Item $ZipPath -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($ZipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $baseLen = $DistDir.TrimEnd('\', '/').Length + 1
  $files = Get-ChildItem -Path $DistDir -Recurse -File | Where-Object { $_.Extension -ne '.map' }
  foreach ($file in $files) {
    $relPath = $file.FullName.Substring($baseLen).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $relPath, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $zip.Dispose()
}

$info = Get-Item $ZipPath
$sizeMb = [Math]::Round($info.Length / 1MB, 2)
Write-Host ("Packaged Playgama ZIP: {0} ({1} MB)" -f $ZipPath, $sizeMb)

if ($info.Length -gt 300MB) {
  throw "Playgama ZIP exceeds 300 MB limit ($sizeMb MB)."
}

# Verify entries use forward slashes and list top entries
$readZip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
try {
  $bad = $readZip.Entries | Where-Object { $_.FullName -match '\\' }
  if ($bad) {
    throw "Backslash found in ZIP entry path!"
  }
  Write-Host ("Total entries in ZIP: {0}" -f $readZip.Entries.Count)
} finally {
  $readZip.Dispose()
}
