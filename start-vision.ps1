# V.I.S.I.O.N. Command OS — One-Click Windows Launcher
$ErrorActionPreference = "Stop"
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir

$env:PORT = if ($env:PORT) { $env:PORT } else { "8787" }
Write-Host "Starting V.I.S.I.O.N. Command OS on http://localhost:$($env:PORT) ..." -ForegroundColor Green

Start-Job -ScriptBlock {
  param($port)
  Start-Sleep -Milliseconds 800
  Start-Process "http://localhost:$port"
} -ArgumentList $env:PORT | Out-Null

node server.js
