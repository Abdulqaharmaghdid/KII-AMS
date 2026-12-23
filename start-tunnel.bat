@echo off
REM Starts the KII server + a public tunnel so the GitHub Pages careers page
REM can reach /api/jobs and /api/apply on this machine.
REM
REM The tunnel URL changes on every start. When it does, update
REM window.KII_API_BASE in careers.html and push, so the public page
REM points at the new address.
cd /d "%~dp0"
start "KII server" cmd /k node server\server.cjs
timeout /t 3 >nul
start "KII tunnel" cmd /k .audit-tmp\bin\cloudflared.exe tunnel --url http://localhost:8091 --no-autoupdate
echo.
echo Server: http://localhost:8091
echo Watch the "KII tunnel" window for the https://*.trycloudflare.com URL.
echo Then set it as window.KII_API_BASE in careers.html and push.
pause
