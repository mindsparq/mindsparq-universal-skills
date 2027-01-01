param(
  [string]$Ide = "auto",
  [switch]$EnableAutoUpdate = $true
)

$ErrorActionPreference = "Stop"
$HubRoot = Split-Path -Parent $PSScriptRoot
Write-Host "Installing MindSparQ Universal AI Skills OS from $HubRoot..." -ForegroundColor Cyan

node "$HubRoot\bin\msq-skills.mjs" install --ide $Ide
if ($LASTEXITCODE -ne 0) { throw "IDE installation failed." }

# Create user-local shim so `msq-skills` works globally in PowerShell/CMD
$ShimDir = Join-Path $env:USERPROFILE ".mindsparq-skills\bin"
New-Item -ItemType Directory -Force -Path $ShimDir | Out-Null
$CmdShim = "@echo off`r`nnode `"$HubRoot\bin\msq-skills.mjs`" %*`r`n"
Set-Content -Path (Join-Path $ShimDir "msq-skills.cmd") -Value $CmdShim -Encoding ASCII

$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($UserPath -notlike "*$ShimDir*") {
  [Environment]::SetEnvironmentVariable("Path", "$UserPath;$ShimDir", "User")
  Write-Host "Added $ShimDir to User PATH." -ForegroundColor Green
}

if ($EnableAutoUpdate) {
  Write-Host "Enabling 12-hour background auto-update & IDE auto-ingest..." -ForegroundColor Cyan
  node "$HubRoot\bin\msq-skills.mjs" schedule --enable
}

Write-Host "Done! Run 'msq-skills doctor' to verify." -ForegroundColor Green
