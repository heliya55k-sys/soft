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

rem Try real python on PATH (ignore Microsoft Store stub which fails --version)
python --version >nul 2>&1
if not errorlevel 1 set "PY_CMD=python"

rem Try Windows py launcher
if not defined PY_CMD (
    py -3 --version >nul 2>&1
    if not errorlevel 1 set "PY_CMD=py -3"
)

rem Scan common Python installation folders
if not defined PY_CMD (
    for %%V in (313 312 311 310) do (
        if not defined PY_CMD if exist "%LOCALAPPDATA%\Programs\Python\Python%%V\python.exe" set "PY_CMD="%LOCALAPPDATA%\Programs\Python\Python%%V\python.exe""
        if not defined PY_CMD if exist "C:\Program Files\Python%%V\python.exe" set "PY_CMD="C:\Program Files\Python%%V\python.exe""
        if not defined PY_CMD if exist "C:\Python%%V\python.exe" set "PY_CMD="C:\Python%%V\python.exe""
    )
)

if not defined PY_CMD (
    echo [ERROR] Python 3.10 or newer is NOT installed on this computer.
    echo.
    echo Please follow these steps once:
    echo   1. Download Python from: https://www.python.org/downloads/
    echo   2. Open the installer.
    echo   3. IMPORTANT: Check the box "Add python.exe to PATH" at the bottom.
    echo   4. Click "Install Now".
    echo   5. After installation finishes, run build_exe.bat again.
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
