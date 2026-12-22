@echo off
setlocal
title ui-studio — Local Studio
cd /d "%~dp0"

set "STUDIO_URL=http://127.0.0.1:4330/"

echo.
echo   ui-studio — launching local Studio at %STUDIO_URL%
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH. Install Node 22+ and try again.
  pause
  exit /b 1
)

where pnpm.cmd >nul 2>nul
if errorlevel 1 (
  echo [ERROR] pnpm.cmd was not found on PATH. Install pnpm and try again.
  pause
  exit /b 1
)

rem If Studio is already running on :4330, open the browser directly.
node -e "fetch('http://127.0.0.1:4330/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))" >nul 2>nul
if not errorlevel 1 (
  echo Studio is already running at %STUDIO_URL% — opening browser...
  start "" "%STUDIO_URL%"
  exit /b 0
)

rem Background waiter: opens the browser automatically once Vite responds on :4330.
start "" /b cmd /c "node -e ""const u='http://127.0.0.1:4330/';(async()=>{for(let i=0;i<120;i++){try{const r=await fetch(u);if(r.ok){require('node:child_process').exec('start \"\" \"'+u+'\"');return}}catch{}await new Promise(r=>setTimeout(r,500))}})()"""

echo Starting dev server (press Ctrl+C or close this window to stop)...
echo.
call pnpm.cmd dev
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
  echo.
  echo [ERROR] Studio dev server exited with code %EXIT_CODE%.
  pause
)
exit /b %EXIT_CODE%
