@echo off
cd /d "%~dp0"
echo This adds an inbound Windows Firewall rule for TCP port 3000 (Next.js dev).
echo Right-click this file and choose "Run as administrator" if it fails.
echo.
netsh advfirewall firewall delete rule name=MedCareNext3000 >nul 2>&1
netsh advfirewall firewall add rule name=MedCareNext3000 dir=in action=allow protocol=TCP localport=3000
if errorlevel 1 (
  echo FAILED: Run this batch file as Administrator.
  pause
  exit /b 1
)
echo Done. You can open http://YOUR_PC_IP:3000 from your phone on the same Wi-Fi.
pause
