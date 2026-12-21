@echo off
setlocal
cd /d "%~dp0"
title Circadian Home R2 - Node-RED
if not exist "%~dp0flows.json" (
 echo Extract the entire ZIP before starting the room.
 pause
 exit /b 1
)
where node-red.cmd >nul 2>nul
if errorlevel 1 (
 echo Node-RED was not found. Open Command Prompt and run npm install -g node-red.
 pause
 exit /b 1
)
if not exist "%~dp0.runtime-R2" mkdir "%~dp0.runtime-R2"
echo Starting Circadian Home R2.0 on port 1890...
echo Keep this window open. Dashboard: http://localhost:1890/circadian
start "" /b powershell.exe -NoProfile -Command "for ($i=0; $i -lt 45; $i++) { try { $s=Invoke-RestMethod 'http://127.0.0.1:1890/circadian/state?brief=1' -TimeoutSec 2; if ($s.build -eq 'R2.0') { Start-Process 'http://localhost:1890/circadian'; exit } } catch { }; Start-Sleep -Milliseconds 700 }"
call node-red.cmd --settings "%~dp0settings.js" --userDir "%~dp0.runtime-R2" --port 1890 "%~dp0flows.json"
pause
