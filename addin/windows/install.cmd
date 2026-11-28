@echo off
setlocal
rem HTML Slide PowerPoint add-in installer (current user only, no admin rights needed).
rem Copies manifest.xml from this folder to %LOCALAPPDATA%\HTMLSlide and registers it
rem under HKCU\Software\Microsoft\Office\16.0\WEF\Developer (Office sideload key).
set "SRC=%~dp0manifest.xml"
set "DST=%LOCALAPPDATA%\HTMLSlide"
if not exist "%SRC%" (
  echo [X] manifest.xml not found next to this file: %SRC%
  goto :end
)
if not exist "%DST%" mkdir "%DST%"
copy /Y "%SRC%" "%DST%\manifest.xml" >nul || (echo [X] Could not copy manifest.xml & goto :end)
reg add "HKCU\Software\Microsoft\Office\16.0\WEF\Developer" /v "6f1c2a9e-4b3d-4e1a-9c7f-2d8b5e0a7c31" /t REG_SZ /d "%DST%\manifest.xml" /f >nul || (echo [X] Registry write was blocked. Use the shared-folder method in the guide. & goto :end)
echo.
echo [OK] HTML Slide installed.
echo      1. Close PowerPoint completely and open it again.
echo      2. Insert ^> Add-ins ^(My Add-ins^) ^> Developer Add-ins ^> HTML Slide
:end
echo.
pause
