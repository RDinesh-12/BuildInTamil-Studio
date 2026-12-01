$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

function New-PosixZip([string]$SourceDir, [string]$OutZip) {
  if (Test-Path $OutZip) { Remove-Item $OutZip -Force }
  $fullRoot = (Resolve-Path $SourceDir).Path.TrimEnd('\', '/')
  $zip = [System.IO.Compression.ZipFile]::Open($OutZip, [System.IO.Compression.ZipArchiveMode]::Create)
  try {
    Get-ChildItem -Path $fullRoot -Recurse -File | ForEach-Object {
      $rel = $_.FullName.Substring($fullRoot.Length + 1).Replace('\', '/')
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
  } finally {
    $zip.Dispose()
  }
}

New-Item -ItemType Directory -Force -Path "$PSScriptRoot\..\builds" | Out-Null
New-PosixZip "$PSScriptRoot\..\dist-playgama"   "$PSScriptRoot\..\builds\dist-playgama.zip"
New-PosixZip "$PSScriptRoot\..\dist-ytplayables" "$PSScriptRoot\..\builds\dist-ytplayables.zip"
New-PosixZip "$PSScriptRoot\..\dist-crazygames"  "$PSScriptRoot\..\builds\dist-crazygames.zip"

Get-ChildItem "$PSScriptRoot\..\builds\*.zip" | ForEach-Object {
  $z = [System.IO.Compression.ZipFile]::OpenRead($_.FullName)
  try {
    Write-Output ($_.Name + ' (' + $_.Length + ' bytes): ' + (($z.Entries | ForEach-Object { $_.FullName }) -join ', '))
  } finally {
    $z.Dispose()
  }
}
