@echo off
cd /d "%~dp0"
echo Cleaning previous frontend lock/process ...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$project=[System.IO.Path]::GetFullPath('%cd%'); Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*next dev*' -and $_.CommandLine -like ('*' + $project + '*') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
if exist ".next\dev\lock" del /f /q ".next\dev\lock"
echo.
echo === Open on your phone (same Wi-Fi as this PC) ===
powershell -NoProfile -Command "$addrs = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { ($_.IPAddress.ToString()) -match '^(192\.168\.|10\.)' -and $_.InterfaceAlias -notmatch 'VMware|VirtualBox|vEthernet|WSL|Loopback|Teredo|Bluetooth|ProtonVPN|VPN' }; if (-not $addrs) { $addrs = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { ($_.IPAddress.ToString()) -notmatch '^(127\.|169\.254\.)' -and $_.InterfaceAlias -notmatch 'VMware|Loopback|ProtonVPN' } }; $addrs | Select-Object -First 4 | ForEach-Object { Write-Host ('  http://' + $_.IPAddress.ToString() + ':3000') }; Write-Host ''; Write-Host 'If it still fails: disconnect VPN on the PC, same Wi-Fi on phone, allow Node in Firewall.'"
echo Starting frontend on 0.0.0.0:3000 ...
npm run dev:frontend
