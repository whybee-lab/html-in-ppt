@echo off
rem Removes the HTML Slide add-in registration for the current user.
reg delete "HKCU\Software\Microsoft\Office\16.0\WEF\Developer" /v "6f1c2a9e-4b3d-4e1a-9c7f-2d8b5e0a7c31" /f >nul 2>&1
if exist "%LOCALAPPDATA%\HTMLSlide" rmdir /S /Q "%LOCALAPPDATA%\HTMLSlide"
echo [OK] HTML Slide removed. Restart PowerPoint.
pause
