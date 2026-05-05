@echo off
cd /d "%~dp0"
echo Cleaning previous frontend lock/process ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$project=[System.IO.Path]::GetFullPath('%cd%'); Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*next dev*' -and $_.CommandLine -like ('*' + $project + '*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
if exist ".next\dev\lock" del /f /q ".next\dev\lock"
echo Starting backend + frontend (frontend auto port) ...
npm run dev:fullstack
