@echo off
cd /d "%~dp0"
title YadakSanj - Windows EXE Builder

echo ==================================================
echo   Building YadakSanj.exe for Windows
echo ==================================================
echo.

if not exist "yadaksanj.py" (
    echo [ERROR] yadaksanj.py was not found next to this file.
    echo Please EXTRACT the ZIP file first, then open the extracted
    echo python_desktop folder and run build_exe.bat again.
    echo.
    pause
    exit /b 1
)

if not exist "requirements.txt" (
    echo [ERROR] requirements.txt was not found next to this file.
    echo Please EXTRACT the entire ZIP file first.
    echo.
    pause
    exit /b 1
)

set "PY_CMD="
where python >nul 2>&1 && set "PY_CMD=python"
if not defined PY_CMD (
    where py >nul 2>&1 && set "PY_CMD=py -3"
)

if not defined PY_CMD (
    echo [ERROR] Python 3.10+ is not installed or not in PATH.
    echo Download Python from https://www.python.org/downloads/
    echo IMPORTANT: Check "Add python.exe to PATH" during installation.
    echo.
    pause
    exit /b 1
)

echo Using Python: %PY_CMD%
%PY_CMD% --version
echo.

if not exist ".venv\Scripts\python.exe" (
    echo [1/3] Creating virtual environment...
    %PY_CMD% -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )
)

call ".venv\Scripts\activate.bat"
if errorlevel 1 (
    echo [ERROR] Failed to activate virtual environment.
    pause
    exit /b 1
)

echo.
echo [2/3] Installing PySide6 and PyInstaller (please wait)...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install required packages.
    echo Check your internet connection and try again.
    pause
    exit /b 1
)

echo.
echo [3/3] Building single-file YadakSanj.exe...
pyinstaller --noconfirm --clean --onefile --windowed --name "YadakSanj" yadaksanj.py
if errorlevel 1 (
    echo [ERROR] PyInstaller failed. See the message above.
    pause
    exit /b 1
)

echo.
if exist "dist\YadakSanj.exe" (
    echo ==================================================
    echo   SUCCESS! EXE created at:
    echo   %~dp0dist\YadakSanj.exe
    echo.
    echo   Default login: admin / 1234
    echo ==================================================
    explorer "%~dp0dist"
) else (
    echo [ERROR] dist\YadakSanj.exe was not created.
)
echo.
pause
