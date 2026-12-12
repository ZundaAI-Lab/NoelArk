@echo off
setlocal
rem Starts or reuses the original local Node.js server, then opens the requested page.
rem Keep this file next to server.mjs. Both launchers use the same origin.
title NOEL ARK - Review launcher
set "NOELARK_DIR=%~dp0"
set "NOELARK_PAGE=/play-review.html"
if not exist "%NOELARK_DIR%server.mjs" goto missing
if not exist "%NOELARK_DIR%dist\index.html" goto missing
if not exist "%NOELARK_DIR%dist\play-review.html" goto missing
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "& { $ErrorActionPreference = 'Stop'; $root = $env:NOELARK_DIR; $base = 'http://127.0.0.1:4173'; function Test-Port { $client = New-Object System.Net.Sockets.TcpClient; try { $client.Connect('127.0.0.1', 4173); return $true } catch { return $false } finally { $client.Dispose() } }; function Test-App { try { foreach ($page in @('index.html', 'play-review.html')) { $response = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri ($base + '/' + $page); if ($response.Content -cne [IO.File]::ReadAllText((Join-Path $root ('dist/' + $page)))) { return $false } }; return $true } catch { return $false } }; try { if (Test-Port) { $deadline = (Get-Date).AddSeconds(10); $ready = $false; do { if (Test-App) { $ready = $true; break }; Start-Sleep -Milliseconds 250 } while ((Get-Date) -lt $deadline); if (-not $ready) { throw 'Port 4173 is in use by a different or unresponsive server. Close it and retry.' } } else { $node = Get-Command node.exe -ErrorAction SilentlyContinue; if (-not $node) { throw 'Node.js was not found. Install Node.js and retry.' }; Start-Process -FilePath $node.Source -ArgumentList 'server.mjs' -WorkingDirectory $root; $ready = $false; for ($i = 0; $i -lt 40; $i++) { if (Test-Port) { if (Test-App) { $ready = $true; break } }; Start-Sleep -Milliseconds 250 }; if (-not $ready) { throw 'The local server did not become ready. Check the server window.' } }; Start-Process ($base + $env:NOELARK_PAGE); exit 0 } catch { Write-Host $_.Exception.Message -ForegroundColor Red; exit 1 } }"
if errorlevel 1 goto failed
exit /b 0
:missing
echo Required game files were not found. Extract this file next to server.mjs.
:failed
pause
exit /b 1
