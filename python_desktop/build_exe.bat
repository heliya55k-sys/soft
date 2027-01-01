@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1
title EasyHesab - Windows EXE Builder

echo ========================================================
echo   EasyHesab - Windows EXE Builder
echo ========================================================
echo.

cd /d "%~dp0"

if not exist "yadaksanj.py" (
    echo [ERROR] yadaksanj.py was not found next to this file.
    pause
    exit /b 1
)

set "PY_CMD="
for %%P in ("py -3" "python" "python3") do (
    if not defined PY_CMD (
        %%~P -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" >nul 2>&1
        if !errorlevel! equ 0 (
            set "PY_CMD=%%~P"
        )
    )
)

if not defined PY_CMD (
    echo [ERROR] Python 3.10 or newer was not found on this PC.
    echo.
    echo Possible causes and fixes:
    echo   1. Download and install Python 3.10+ from https://www.python.org/downloads/
    echo      Make sure to check "Add python.exe to PATH" during setup.
    echo   2. If Python IS installed or Windows opens Microsoft Store instead:
    echo      Open Windows Settings ^> Apps ^> Advanced app settings ^> App execution aliases
    echo      and turn OFF "python.exe" and "python3.exe" ^(App Installer aliases^).
    echo.
    pause
    exit /b 1
)

echo [INFO] Using Python command: %PY_CMD%
%PY_CMD% --version

if not exist ".venv\Scripts\python.exe" (
    echo.
    echo [1/3] Creating virtual environment ^(.venv^)...
    %PY_CMD% -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )
)

call ".venv\Scripts\activate.bat"

echo.
echo [2/3] Installing PySide6 and PyInstaller dependencies...
python -m pip install --upgrade pip >nul 2>&1
pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Dependency installation failed. Check internet connection or run as Administrator.
    pause
    exit /b 1
)

echo.
echo [3/3] Building single-file EasyHesab.exe...
pyinstaller --noconfirm --clean --onefile --windowed --name "EasyHesab" yadaksanj.py
if errorlevel 1 (
    echo [ERROR] PyInstaller build failed.
    pause
    exit /b 1
)

echo.
echo ========================================================
if exist "dist\EasyHesab.exe" (
    echo [SUCCESS] EasyHesab.exe built successfully!
    echo Executable location:
    echo   %~dp0dist\EasyHesab.exe
) else (
    echo [ERROR] dist\EasyHesab.exe was not created. Check PyInstaller output above.
)
echo ========================================================
pause
