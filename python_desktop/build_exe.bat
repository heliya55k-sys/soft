@echo off
chcp 65001 > nul
title ساخت فایل اجرایی ویندوز — یدک‌سنج
echo ==================================================
echo   ساخت فایل YadakSanj.exe روی ویندوز
echo ==================================================
echo.

where python > nul 2>&1
if errorlevel 1 (
    echo [خطا] پایتون روی سیستم شما نصب نیست.
    echo لطفا ابتدا Python 3.10 یا بالاتر را از python.org نصب کنید
    echo و حین نصب تیک Add Python to PATH را بزنید.
    pause
    exit /b 1
)

if not exist ".venv" (
    echo [1/3] در حال ساخت محیط مجازی پایتون...
    python -m venv .venv
)

call .venv\Scripts\activate.bat

echo [2/3] در حال نصب کتابخانه‌های مورد نیاز (PySide6 و PyInstaller)...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

echo [3/3] در حال ساخت فایل اجرایی YadakSanj.exe ...
pyinstaller --noconfirm --clean --onefile --windowed --name "YadakSanj" yadaksanj.py

echo.
if exist "dist\YadakSanj.exe" (
    echo ==================================================
    echo   موفق! فایل اجرایی آماده است:
    echo   dist\YadakSanj.exe
    echo   نام کاربری پیش‌فرض: admin
    echo   رمز عبور پیش‌فرض: 1234
    echo ==================================================
) else (
    echo [خطا] ساخت فایل EXE انجام نشد. پیام بالا را بررسی کنید.
)
pause
