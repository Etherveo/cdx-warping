@echo off
setlocal DisableDelayedExpansion
where node.exe >nul 2>nul
if errorlevel 1 (
  echo cdx memerlukan Node.js versi 20 atau lebih baru. Pasang Node lalu buka terminal baru. >&2
  exit /b 1
)
if exist "%~dp0src\cli.mjs" (
  node "%~dp0src\cli.mjs" %*
) else (
  node "%~dp0..\app\src\cli.mjs" %*
)
exit /b %errorlevel%
