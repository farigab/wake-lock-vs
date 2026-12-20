@echo off
setlocal
cd /d "%~dp0"

echo [1/3] Installing locked dependencies...
call npm ci
if errorlevel 1 goto :failed

echo [2/3] Building extension and icon...
call npm run vscode:prepublish
if errorlevel 1 goto :failed

echo [3/3] Publishing farigab.wake-lock to the Visual Studio Marketplace...
call npx --yes @vscode/vsce publish
if errorlevel 1 goto :failed

echo.
echo Publish completed successfully.
exit /b 0

:failed
echo.
echo Publish stopped because a previous command failed.
echo Make sure you are authenticated with the farigab publisher in vsce,
echo or set the VSCE_PAT environment variable before running this script.
exit /b 1
