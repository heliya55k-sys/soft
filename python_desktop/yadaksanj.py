#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
یدک‌سنج — نرم‌افزار حسابداری دسکتاپ فروشگاه لوازم یدکی خودرو
PySide6 (Native Persian RTL) + SQLite Offline Database
Default login: admin / 1234 (changeable inside Settings)
"""

from __future__ import annotations

import csv
import hashlib
import os
import secrets
import shutil
import sqlite3
import sys
import tempfile
import webbrowser
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any

from PySide6.QtCore import Qt, QDate, Signal
from PySide6.QtGui import QAction, QColor, QFont, QKeySequence, QShortcut
from PySide6.QtWidgets import (
    QApplication,
    QCheckBox,
    QComboBox,
    QDateEdit,
    QDialog,
    QDialogButtonBox,
    QDoubleSpinBox,
    QFileDialog,
    QFormLayout,
    QFrame,
    QGridLayout,
    QHBoxLayout,
    QHeaderView,
    QLabel,
    QLineEdit,
    QMainWindow,
    QMessageBox,
    QPushButton,
    QScrollArea,
    QSpinBox,
    QStackedWidget,
    QTabWidget,
    QTableWidget,
    QTableWidgetItem,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)


def app_data_dir() -> Path:
    if getattr(sys, "frozen", False):
        return Path(sys.executable).resolve().parent
    return Path(__file__).resolve().parent


DB_PATH = app_data_dir() / "yadaksanj.db"


def fmt_money(val: float | int, currency: str = "") -> str:
    try:
        n = int(round(float(val or 0)))
    except (TypeError, ValueError):
        n = 0
    s = f"{abs(n):,}"
    if n < 0:
        s = f"-{s}"
    return f"{s} {currency}".strip()


_DIGIT_MAP = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")


def normalize_barcode(val: str) -> str:
    return (val or "").translate(_DIGIT_MAP).strip()


_FA_ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"]
_FA_TEENS = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"]
_FA_TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"]
_FA_HUNDREDS = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"]
_FA_SCALES = ["", "هزار", "میلیون", "میلیارد", "تریلیون"]


def _three_digits_fa(n: int) -> str:
    parts: list[str] = []
    h = n // 100
    rem = n % 100
    if h:
        parts.append(_FA_HUNDREDS[h])
    if 10 <= rem <= 19:
        parts.append(_FA_TEENS[rem - 10])
    else:
        t = rem // 10
        o = rem % 10
        if t:
            parts.append(_FA_TENS[t])
        if o:
            parts.append(_FA_ONES[o])
    return " و ".join(parts)


def number_to_persian_words(value: float | int) -> str:
    try:
        n = int(round(float(value or 0)))
    except (TypeError, ValueError):
        return ""
    if n == 0:
        return "صفر"
    neg = n < 0
    n = abs(n)
    groups: list[str] = []
    scale_idx = 0
    while n > 0 and scale_idx < len(_FA_SCALES):
        chunk = n % 1000
        if chunk:
            words = _three_digits_fa(chunk)
            scale = _FA_SCALES[scale_idx]
            groups.append(f"{words} {scale}".strip())
        n //= 1000
        scale_idx += 1
    result = " و ".join(reversed(groups))
    return f"منفی {result}" if neg else result


def format_num_str(raw: str, allow_decimal: bool = False) -> str:
    clean = normalize_barcode(raw).replace(",", "").replace("،", "").replace(" ", "")
    if not clean:
        return ""
    if allow_decimal and "." in clean:
        int_part, dec_part = clean.split(".", 1)
        int_digits = "".join(ch for ch in int_part if ch.isdigit())
        dec_digits = "".join(ch for ch in dec_part if ch.isdigit())[:3]
        int_fmt = f"{int(int_digits):,}" if int_digits else "0"
        return f"{int_fmt}.{dec_digits}"
    digits = "".join(ch for ch in clean if ch.isdigit())
    if not digits:
        return ""
    return f"{int(digits):,}"


def hash_password(salt: str, password: str) -> str:
    return hashlib.sha256(f"{salt}:{password}".encode("utf-8")).hexdigest()


def calc_commission(c_type: str, c_val: float, net_sales: float, gross_profit: float) -> int:
    val = max(0.0, float(c_val or 0))
    if c_type == "none" or val == 0:
        return 0
    if c_type == "fixed":
        return int(round(val))
    if c_type == "percent_sales":
        return int(round(max(0.0, net_sales) * val / 100.0))
    if c_type == "percent_profit":
        return int(round(max(0.0, gross_profit) * val / 100.0))
    return 0


def invoice_status(total: float, paid: float) -> str:
    if total <= 0 or paid >= total - 0.5:
        return "تسویه‌شده"
    if paid > 0:
        return "پرداخت جزئی"
    return "بدهکار"


COMMISSION_LABELS = {
    "none": "بدون پورسانت",
    "percent_sales": "درصدی از فروش",
    "percent_profit": "درصدی از سود",
    "fixed": "مبلغ ثابت",
}

PRODUCT_CATEGORIES = [
    "لنت و سیستم ترمز",
    "قطعات موتوری",
    "جلوبندی و تعلیق",
    "برقی و سنسورها",
    "فیلتر و مصرفی",
    "تسمه و هرزگرد",
    "گیربکس و کلاچ",
    "روغن و روانکار",
    "بدنه و روشنایی",
    "سایر قطعات",
]

EXPENSE_CATEGORIES = [
    "اجاره مغازه",
    "حقوق و دستمزد",
    "آب، برق، گاز و تلفن",
    "حمل‌ونقل و پیک",
    "بسته‌بندی و ملزومات",
    "تعمیرات و نگهداری",
    "تبلیغات و بازار",
    "مالیات و عوارض",
    "سایر هزینه‌ها",
]

REFERRER_ROLES = [
    "مکانیک",
    "جلوبندی‌ساز",
    "برق‌کار خودرو",
    "تعویض‌روغنی",
    "تعمیرگاه مجاز",
    "صافکار و نقاش",
    "مشتری ثابت",
    "بازاریاب",
    "سایر",
]

PAYMENT_METHODS = ["نقدی", "کارتخوان", "کارت‌به‌کارت", "چک", "نسیه", "ترکیبی"]
SIMPLE_METHODS = ["نقدی", "کارتخوان", "کارت‌به‌کارت", "چک"]
CHEQUE_STATUSES = ["در جریان", "وصول‌شده", "برگشتی", "خرج‌شده"]


class Database:
    def __init__(self, path: Path) -> None:
        self.path = path
        self.conn = sqlite3.connect(str(path))
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA foreign_keys = ON;")
        self.init_schema()

    def init_schema(self) -> None:
        cur = self.conn.cursor()
        cur.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                username TEXT NOT NULL,
                salt TEXT NOT NULL,
                password_hash TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                shop_name TEXT NOT NULL DEFAULT 'فروشگاه لوازم یدکی خودرو',
                manager_name TEXT DEFAULT '',
                phone TEXT DEFAULT '',
                address TEXT DEFAULT '',
                invoice_footer TEXT DEFAULT 'با تشکر از خرید شما — قطعات برقی پس از نصب تعویض نمی‌گردد.',
                currency TEXT NOT NULL DEFAULT 'تومان',
                default_tax_percent REAL NOT NULL DEFAULT 0,
                seeded INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL,
                barcode TEXT DEFAULT '',
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                brand TEXT DEFAULT '',
                car_model TEXT DEFAULT '',
                shelf TEXT DEFAULT '',
                unit TEXT NOT NULL DEFAULT 'عدد',
                stock REAL NOT NULL DEFAULT 0,
                min_stock REAL NOT NULL DEFAULT 3,
                avg_buy_price REAL NOT NULL DEFAULT 0,
                sale_price REAL NOT NULL DEFAULT 0,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT DEFAULT '',
                car_info TEXT DEFAULT '',
                address TEXT DEFAULT '',
                notes TEXT DEFAULT '',
                total_purchased REAL NOT NULL DEFAULT 0,
                balance REAL NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS suppliers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                contact_name TEXT DEFAULT '',
                phone TEXT DEFAULT '',
                address TEXT DEFAULT '',
                total_supplied REAL NOT NULL DEFAULT 0,
                balance REAL NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS referrers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'مکانیک',
                phone TEXT DEFAULT '',
                commission_type TEXT NOT NULL DEFAULT 'percent_sales',
                commission_value REAL NOT NULL DEFAULT 5,
                notes TEXT DEFAULT '',
                total_sales_amount REAL NOT NULL DEFAULT 0,
                total_sales_count INTEGER NOT NULL DEFAULT 0,
                total_commission REAL NOT NULL DEFAULT 0,
                paid_commission REAL NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS sales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                invoice_number TEXT NOT NULL,
                sale_date TEXT NOT NULL,
                customer_id INTEGER,
                customer_name TEXT NOT NULL,
                customer_phone TEXT DEFAULT '',
                referrer_id INTEGER,
                referrer_name TEXT DEFAULT '',
                referrer_note TEXT DEFAULT '',
                commission_type TEXT NOT NULL DEFAULT 'none',
                commission_value REAL NOT NULL DEFAULT 0,
                commission_amount REAL NOT NULL DEFAULT 0,
                show_referrer_on_print INTEGER NOT NULL DEFAULT 0,
                subtotal REAL NOT NULL DEFAULT 0,
                discount_amount REAL NOT NULL DEFAULT 0,
                tax_percent REAL NOT NULL DEFAULT 0,
                tax_amount REAL NOT NULL DEFAULT 0,
                total_amount REAL NOT NULL DEFAULT 0,
                total_cost REAL NOT NULL DEFAULT 0,
                gross_profit REAL NOT NULL DEFAULT 0,
                net_profit REAL NOT NULL DEFAULT 0,
                paid_amount REAL NOT NULL DEFAULT 0,
                remaining_amount REAL NOT NULL DEFAULT 0,
                payment_method TEXT NOT NULL,
                status TEXT NOT NULL,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS sale_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
                product_id INTEGER,
                code TEXT NOT NULL,
                name TEXT NOT NULL,
                unit TEXT NOT NULL,
                quantity REAL NOT NULL,
                buy_price REAL NOT NULL,
                sale_price REAL NOT NULL,
                discount REAL NOT NULL DEFAULT 0,
                line_total REAL NOT NULL,
                line_profit REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS purchases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                invoice_number TEXT NOT NULL,
                purchase_date TEXT NOT NULL,
                supplier_id INTEGER,
                supplier_name TEXT NOT NULL,
                subtotal REAL NOT NULL DEFAULT 0,
                shipping_cost REAL NOT NULL DEFAULT 0,
                discount_amount REAL NOT NULL DEFAULT 0,
                total_amount REAL NOT NULL DEFAULT 0,
                paid_amount REAL NOT NULL DEFAULT 0,
                remaining_amount REAL NOT NULL DEFAULT 0,
                payment_method TEXT NOT NULL,
                status TEXT NOT NULL,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS purchase_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                purchase_id INTEGER NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
                product_id INTEGER,
                code TEXT NOT NULL,
                name TEXT NOT NULL,
                unit TEXT NOT NULL,
                quantity REAL NOT NULL,
                buy_price REAL NOT NULL,
                line_total REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT NOT NULL,
                amount REAL NOT NULL,
                expense_date TEXT NOT NULL,
                payment_method TEXT NOT NULL,
                related_referrer_id INTEGER,
                is_commission_payout INTEGER NOT NULL DEFAULT 0,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS cheques (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cheque_type TEXT NOT NULL,
                cheque_number TEXT NOT NULL,
                sayad_id TEXT DEFAULT '',
                bank_name TEXT NOT NULL,
                party_name TEXT NOT NULL,
                amount REAL NOT NULL,
                due_date TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'در جریان',
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                party_type TEXT NOT NULL,
                party_id INTEGER NOT NULL,
                party_name TEXT NOT NULL,
                direction TEXT NOT NULL,
                amount REAL NOT NULL,
                payment_date TEXT NOT NULL,
                method TEXT NOT NULL,
                notes TEXT DEFAULT ''
            );
            """
        )

        # Default admin / 1234 account
        if not cur.execute("SELECT id FROM users WHERE id = 1").fetchone():
            salt = secrets.token_hex(16)
            cur.execute(
                "INSERT INTO users (id, username, salt, password_hash) VALUES (1, ?, ?, ?)",
                ("admin", salt, hash_password(salt, "1234")),
            )

        # Safe migration: add barcode column to older databases
        cols = {r[1] for r in cur.execute("PRAGMA table_info(products)").fetchall()}
        if "barcode" not in cols:
            cur.execute("ALTER TABLE products ADD COLUMN barcode TEXT DEFAULT ''")

        if not cur.execute("SELECT id FROM settings WHERE id = 1").fetchone():
            cur.execute("INSERT INTO settings (id) VALUES (1)")

        self.conn.commit()

    def find_product_by_barcode(self, raw: str) -> dict[str, Any] | None:
        code = normalize_barcode(raw)
        if not code:
            return None
        row = self.conn.execute(
            "SELECT * FROM products WHERE LOWER(TRIM(barcode)) = LOWER(?) AND TRIM(barcode) != '' LIMIT 1",
            (code,),
        ).fetchone()
        if not row:
            row = self.conn.execute(
                "SELECT * FROM products WHERE LOWER(TRIM(code)) = LOWER(?) LIMIT 1",
                (code,),
            ).fetchone()
        return dict(row) if row else None

    def clear_all_data(self) -> None:
        cur = self.conn.cursor()
        for tbl in (
            "sale_items",
            "sales",
            "purchase_items",
            "purchases",
            "expenses",
            "cheques",
            "payments",
            "products",
            "customers",
            "suppliers",
            "referrers",
        ):
            cur.execute(f"DELETE FROM {tbl}")
        if cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='sqlite_sequence'").fetchone():
            cur.execute(
                """DELETE FROM sqlite_sequence WHERE name IN (
                    'sale_items','sales','purchase_items','purchases','expenses',
                    'cheques','payments','products','customers','suppliers','referrers'
                )"""
            )
        cur.execute("UPDATE settings SET seeded = 0 WHERE id = 1")
        self.conn.commit()

    def verify_login(self, username: str, password: str) -> bool:
        row = self.conn.execute("SELECT username, salt, password_hash FROM users WHERE id = 1").fetchone()
        if not row:
            return False
        return (
            username.strip() == row["username"]
            and hash_password(row["salt"], password) == row["password_hash"]
        )

    def current_username(self) -> str:
        row = self.conn.execute("SELECT username FROM users WHERE id = 1").fetchone()
        return row["username"] if row else "admin"

    def change_credentials(self, current_pass: str, new_username: str, new_pass: str) -> tuple[bool, str]:
        row = self.conn.execute("SELECT salt, password_hash FROM users WHERE id = 1").fetchone()
        if not row or hash_password(row["salt"], current_pass) != row["password_hash"]:
            return False, "رمز عبور فعلی اشتباه است."
        clean_user = new_username.strip()
        if len(clean_user) < 3:
            return False, "نام کاربری باید حداقل ۳ کاراکتر باشد."
        final_pass = new_pass if new_pass else current_pass
        if len(final_pass) < 4:
            return False, "رمز عبور جدید باید حداقل ۴ کاراکتر باشد."
        salt = secrets.token_hex(16)
        self.conn.execute(
            "UPDATE users SET username = ?, salt = ?, password_hash = ? WHERE id = 1",
            (clean_user, salt, hash_password(salt, final_pass)),
        )
        self.conn.commit()
        return True, "نام کاربری و رمز عبور با موفقیت تغییر کرد."

    def settings(self) -> sqlite3.Row:
        return self.conn.execute("SELECT * FROM settings WHERE id = 1").fetchone()

    def seed_demo(self) -> None:
        cur = self.conn.cursor()
        if cur.execute("SELECT COUNT(*) FROM products").fetchone()[0] > 0:
            return
        today = date.today().isoformat()
        d2 = (date.today() - timedelta(days=2)).isoformat()
        d5 = (date.today() - timedelta(days=5)).isoformat()
        d10 = (date.today() - timedelta(days=10)).isoformat()

        cur.executemany(
            """INSERT INTO products (code, barcode, name, category, brand, car_model, shelf, unit, stock, min_stock, avg_buy_price, sale_price)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                ("BP-405", "6260000100011", "لنت ترمز جلو پژو ۴۰۵ / پارس / سمند", "لنت و سیستم ترمز", "تکستار", "پژو ۴۰۵، پارس، سمند", "A-01", "دست", 18, 5, 620000, 850000),
                ("TB-206", "6260000100028", "کیت تسمه تایم پژو ۲۰۶ تیپ ۵ / دنا", "تسمه و هرزگرد", "پاورگریپ", "پژو ۲۰۶، ۲۰۷، دنا", "B-04", "ست", 7, 4, 1450000, 1920000),
                ("OF-101", "6260000100035", "فیلتر روغن سرکان پایه کوتاه", "فیلتر و مصرفی", "سرکان", "پراید، تیبا، کوییک", "C-02", "عدد", 42, 10, 95000, 145000),
                ("SP-NGK", "6260000100042", "شمع خودرو سوزنی ایریدیوم", "برقی و سنسورها", "NGK", "پژو ۲۰۶، دنا، ال۹۰", "D-01", "دست", 9, 4, 1180000, 1550000),
                ("CL-206", "6260000100059", "کیت کامل دیسک و صفحه کلاچ ۲۰۶", "گیربکس و کلاچ", "والئو", "پژو ۲۰۶ تیپ ۲ و ۵", "E-03", "ست", 3, 4, 3800000, 4650000),
                ("SH-TIBA", "6260000100066", "کمک فنر جلو تیبا / کوییک / ساینا", "جلوبندی و تعلیق", "عظام", "تیبا، کوییک، ساینا", "A-09", "عدد", 2, 4, 1120000, 1490000),
            ],
        )
        cur.executemany(
            "INSERT INTO customers (name, phone, car_info, total_purchased, balance) VALUES (?, ?, ?, ?, ?)",
            [
                ("آقای مهدی کریمی", "09123456781", "پژو ۲۰۶ تیپ ۵", 6570000, 1500000),
                ("آقای حسین مرادی", "09121112233", "سمند EF7", 1700000, 0),
            ],
        )
        cur.execute(
            "INSERT INTO suppliers (name, contact_name, phone, total_supplied, balance) VALUES (?, ?, ?, ?, ?)",
            ("پخش یدک پایتخت", "آقای سلیمانی", "02133991122", 24500000, 4500000),
        )
        cur.executemany(
            """INSERT INTO referrers (name, role, phone, commission_type, commission_value, total_sales_amount, total_sales_count, total_commission, paid_commission)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            [
                ("استاد رضا محمدی", "مکانیک", "09127778899", "percent_sales", 5, 6570000, 1, 328500, 200000),
                ("تعمیرگاه تخصصی آریا", "جلوبندی‌ساز", "09126665544", "percent_profit", 15, 0, 0, 0, 0),
                ("برق‌کار علی اکبری", "برق‌کار خودرو", "09364443322", "fixed", 100000, 1550000, 1, 100000, 100000),
            ],
        )
        cur.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name, customer_phone,
                referrer_id, referrer_name, commission_type, commission_value, commission_amount,
                subtotal, discount_amount, tax_percent, tax_amount, total_amount, total_cost,
                gross_profit, net_profit, paid_amount, remaining_amount, payment_method, status)
               VALUES (?, ?, 1, 'آقای مهدی کریمی', '09123456781', 1, 'استاد رضا محمدی', 'percent_sales', 5, 328500,
                6570000, 0, 0, 0, 6570000, 5250000, 1320000, 991500, 5070000, 1500000, 'ترکیبی', 'پرداخت جزئی')""",
            ("F-1405-0101", d10),
        )
        sid1 = cur.lastrowid
        cur.executemany(
            """INSERT INTO sale_items (sale_id, product_id, code, name, unit, quantity, buy_price, sale_price, discount, line_total, line_profit)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)""",
            [
                (sid1, 5, "CL-206", "کیت کامل دیسک و صفحه کلاچ ۲۰۶", "ست", 1, 3800000, 4650000, 4650000, 850000),
                (sid1, 2, "TB-206", "کیت تسمه تایم پژو ۲۰۶ تیپ ۵ / دنا", "ست", 1, 1450000, 1920000, 1920000, 470000),
            ],
        )
        cur.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name,
                referrer_id, referrer_name, commission_type, commission_value, commission_amount,
                subtotal, total_amount, total_cost, gross_profit, net_profit, paid_amount, remaining_amount, payment_method, status)
               VALUES (?, ?, NULL, 'مشتری حضوری', 3, 'برق‌کار علی اکبری', 'fixed', 100000, 100000,
                1550000, 1550000, 1180000, 370000, 270000, 1550000, 0, 'نقدی', 'تسویه‌شده')""",
            ("F-1405-0102", today),
        )
        sid2 = cur.lastrowid
        cur.execute(
            """INSERT INTO sale_items (sale_id, product_id, code, name, unit, quantity, buy_price, sale_price, discount, line_total, line_profit)
               VALUES (?, 4, 'SP-NGK', 'شمع خودرو سوزنی ایریدیوم', 'دست', 1, 1180000, 1550000, 0, 1550000, 370000)""",
            (sid2,),
        )
        cur.executemany(
            "INSERT INTO expenses (title, category, amount, expense_date, payment_method, is_commission_payout) VALUES (?, ?, ?, ?, ?, ?)",
            [
                ("قبض برق و اینترنت مغازه", "آب، برق، گاز و تلفن", 420000, d5, "کارت‌به‌کارت", 0),
                ("پیک موتوری ارسال قطعه", "حمل‌ونقل و پیک", 185000, d2, "نقدی", 0),
                ("پرداخت پورسانت معرف: استاد رضا محمدی", "پورسانت معرف", 200000, d5, "نقدی", 1),
            ],
        )
        cur.execute(
            """INSERT INTO cheques (cheque_type, cheque_number, sayad_id, bank_name, party_name, amount, due_date, status)
               VALUES ('دریافتی', '482910', '1002345678901234', 'بانک ملت', 'آقای مهدی کریمی', 1500000, ?, 'در جریان')""",
            ((date.today() + timedelta(days=5)).isoformat(),),
        )
        cur.execute("UPDATE settings SET shop_name = 'یدک‌سنج — لوازم یدکی مرکزی', seeded = 1 WHERE id = 1")
        self.conn.commit()


STYLESHEET = """
QMainWindow, QDialog {
    background-color: #f8fafc;
    color: #0f172a;
    font-size: 13px;
}
QWidget {
    color: #0f172a;
    font-size: 13px;
}
QLabel, QCheckBox {
    background-color: transparent;
}
#Sidebar {
    background-color: #0f172a;
    color: #e2e8f0;
}
#Sidebar QLabel {
    background-color: transparent;
    color: #e2e8f0;
}
#Sidebar QPushButton {
    background-color: transparent;
    color: #cbd5e1;
    border: none;
    border-radius: 8px;
    padding: 10px 14px;
    text-align: right;
    font-weight: 500;
}
#Sidebar QPushButton:hover {
    background-color: #1e293b;
    color: #ffffff;
}
#Sidebar QPushButton[active="true"] {
    background-color: #1d4ed8;
    color: #ffffff;
    font-weight: 600;
}
#TopBar {
    background-color: #ffffff;
    border-bottom: 1px solid #e2e8f0;
}
#TopBar QLabel {
    background-color: transparent;
    color: #0f172a;
}
QFrame[card="true"] {
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
}
QPushButton[primary="true"] {
    background-color: #1d4ed8;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    padding: 8px 18px;
    font-weight: 600;
}
QPushButton[primary="true"]:hover {
    background-color: #1e40af;
}
QPushButton[secondary="true"] {
    background-color: #ffffff;
    color: #334155;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 7px 14px;
    font-weight: 500;
}
QPushButton[secondary="true"]:hover {
    background-color: #f1f5f9;
}
QPushButton[danger="true"] {
    background-color: #dc2626;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    padding: 7px 14px;
    font-weight: 600;
}
QPushButton[danger="true"]:hover {
    background-color: #b91c1c;
}
QLineEdit, QComboBox, QSpinBox, QDoubleSpinBox, QDateEdit, QTextEdit {
    background-color: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    padding: 6px 10px;
    color: #0f172a;
}
QLineEdit:focus, QComboBox:focus, QSpinBox:focus, QDoubleSpinBox:focus, QTextEdit:focus {
    border: 1.5px solid #1d4ed8;
}
QComboBox::drop-down {
    border: none;
    width: 24px;
}
QTableWidget {
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    gridline-color: #f1f5f9;
    selection-background-color: #dbeafe;
    selection-color: #0f172a;
}
QHeaderView::section {
    background-color: #f1f5f9;
    color: #475569;
    font-weight: 600;
    border: none;
    border-bottom: 1px solid #e2e8f0;
    padding: 8px;
}
"""


class MoneyInput(QWidget):
    """Live 3-digit comma-separated money input with Persian words underneath."""
    valueChanged = Signal(float)

    def __init__(
        self,
        currency: str = "تومان",
        initial: float = 0,
        placeholder: str = "0",
        show_words: bool = True,
        parent: QWidget | None = None,
    ) -> None:
        super().__init__(parent)
        self.currency = currency
        self.show_words = show_words
        self._updating = False

        lay = QVBoxLayout(self)
        lay.setContentsMargins(0, 0, 0, 0)
        lay.setSpacing(3)

        self.edit = QLineEdit()
        self.edit.setPlaceholderText(placeholder)
        self.edit.setAlignment(Qt.AlignmentFlag.AlignLeft | Qt.AlignmentFlag.AlignVCenter)
        self.edit.setLayoutDirection(Qt.LayoutDirection.LeftToRight)
        self.edit.setStyleSheet("font-weight: 600; font-size: 13px;")
        lay.addWidget(self.edit)

        self.words_lbl = QLabel("")
        self.words_lbl.setWordWrap(True)
        self.words_lbl.setStyleSheet("color: #1d4ed8; font-size: 11px; padding: 0 2px; background: transparent;")
        self.words_lbl.setVisible(show_words)
        lay.addWidget(self.words_lbl)

        self.edit.textEdited.connect(self._on_edited)
        if initial and initial > 0:
            self.setValue(initial)
        else:
            self._update_words()

    def _on_edited(self, text: str) -> None:
        if self._updating:
            return
        self._updating = True
        try:
            pos = self.edit.cursorPosition()
            digits_before = sum(1 for ch in normalize_barcode(text[:pos]) if ch.isdigit())
            formatted = format_num_str(text, allow_decimal=False)
            self.edit.setText(formatted)
            # Restore cursor after the same number of digits
            new_pos = 0
            seen = 0
            for idx, ch in enumerate(formatted):
                if seen >= digits_before:
                    break
                if ch.isdigit():
                    seen += 1
                new_pos = idx + 1
            self.edit.setCursorPosition(new_pos)
            self._update_words()
            self.valueChanged.emit(self.value())
        finally:
            self._updating = False

    def _update_words(self) -> None:
        if not self.show_words:
            return
        val = int(round(self.value()))
        if val > 0:
            suffix = f" {self.currency}" if self.currency else ""
            self.words_lbl.setText(f"{number_to_persian_words(val)}{suffix}")
            self.words_lbl.setVisible(True)
        else:
            self.words_lbl.setText("")
            self.words_lbl.setVisible(False)

    def setCurrency(self, currency: str) -> None:
        self.currency = currency
        self._update_words()

    def setShowWords(self, show: bool) -> None:
        self.show_words = show
        self.words_lbl.setVisible(show and self.value() > 0)
        self._update_words()

    def is_empty(self) -> bool:
        return not normalize_barcode(self.edit.text()).replace(",", "").strip()

    def value(self) -> float:
        raw = normalize_barcode(self.edit.text()).replace(",", "").replace("،", "").strip()
        if not raw:
            return 0.0
        try:
            return float(raw)
        except ValueError:
            return 0.0

    def setValue(self, val: float | int) -> None:
        self._updating = True
        try:
            n = int(round(float(val or 0)))
            self.edit.setText(f"{n:,}" if n > 0 else "")
            self._update_words()
            self.valueChanged.emit(float(max(0, n)))
        finally:
            self._updating = False

    def clear(self) -> None:
        self.setValue(0)


class QtyInput(QLineEdit):
    """Clean integer/optional-decimal input without ugly .00 suffix or spinbox arrows."""
    def __init__(self, initial: float = 0, allow_decimal: bool = True, parent: QWidget | None = None) -> None:
        super().__init__(parent)
        self.allow_decimal = allow_decimal
        self._updating = False
        self.setAlignment(Qt.AlignmentFlag.AlignLeft | Qt.AlignmentFlag.AlignVCenter)
        self.setLayoutDirection(Qt.LayoutDirection.LeftToRight)
        self.setStyleSheet("font-weight: 600;")
        self.textEdited.connect(self._on_edited)
        self.setValue(initial)

    def _on_edited(self, text: str) -> None:
        if self._updating:
            return
        self._updating = True
        try:
            formatted = format_num_str(text, allow_decimal=self.allow_decimal)
            self.setText(formatted)
        finally:
            self._updating = False

    def value(self) -> float:
        raw = normalize_barcode(self.text()).replace(",", "").replace("،", "").strip()
        if not raw:
            return 0.0
        try:
            return float(raw)
        except ValueError:
            return 0.0

    def setValue(self, val: float | int) -> None:
        self._updating = True
        try:
            f = float(val or 0)
            if f == int(f):
                self.setText(f"{int(f):,}")
            else:
                int_p, dec_p = f"{f:g}".split(".", 1)
                self.setText(f"{int(int_p):,}.{dec_p}")
        finally:
            self._updating = False


def style_dialog_buttons(ok_btn: QPushButton, cancel_btn: QPushButton) -> None:
    ok_btn.setProperty("primary", True)
    ok_btn.setAutoDefault(False)
    ok_btn.setDefault(False)
    ok_btn.setMinimumHeight(36)
    cancel_btn.setProperty("secondary", True)
    cancel_btn.setAutoDefault(False)
    cancel_btn.setDefault(False)
    cancel_btn.setMinimumHeight(36)
    for b in (ok_btn, cancel_btn):
        b.style().unpolish(b)
        b.style().polish(b)


def make_card(title: str, value: str, subtitle: str = "", value_color: str = "#0f172a") -> QFrame:
    frame = QFrame()
    frame.setProperty("card", True)
    lay = QVBoxLayout(frame)
    lay.setContentsMargins(18, 16, 18, 16)
    lbl_t = QLabel(title)
    lbl_t.setStyleSheet("color: #64748b; font-size: 12px; border: none;")
    lbl_v = QLabel(value)
    lbl_v.setStyleSheet(f"color: {value_color}; font-size: 20px; font-weight: 700; border: none;")
    lay.addWidget(lbl_t)
    lay.addWidget(lbl_v)
    if subtitle:
        lbl_s = QLabel(subtitle)
        lbl_s.setStyleSheet("color: #64748b; font-size: 11px; border: none;")
        lay.addWidget(lbl_s)
    return frame


def style_table(table: QTableWidget) -> None:
    table.setAlternatingRowColors(True)
    table.setSelectionBehavior(QTableWidget.SelectionBehavior.SelectRows)
    table.setEditTriggers(QTableWidget.EditTrigger.NoEditTriggers)
    table.verticalHeader().setVisible(False)
    table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)


def export_table_csv(parent: QWidget, default_name: str, headers: list[str], rows: list[list[Any]]) -> None:
    path, _ = QFileDialog.getSaveFileName(parent, "ذخیره فایل اکسل (CSV)", default_name, "CSV Files (*.csv)")
    if not path:
        return
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(rows)
    QMessageBox.information(parent, "موفق", "فایل اکسل فارسی با موفقیت ذخیره شد.")


# ---------------- LOGIN DIALOG ----------------
class LoginDialog(QDialog):
    def __init__(self, db: Database) -> None:
        super().__init__()
        self.db = db
        self.setWindowTitle("ورود به نرم‌افزار حسابداری یدک‌سنج")
        self.setFixedSize(420, 360)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        root = QVBoxLayout(self)
        root.setContentsMargins(32, 28, 32, 28)
        root.setSpacing(12)

        brand = QLabel("یدک‌سنج")
        brand.setStyleSheet("font-size: 26px; font-weight: 700; color: #0f172a;")
        sub = QLabel("حسابداری و مدیریت فروشگاه لوازم یدکی خودرو")
        sub.setStyleSheet("font-size: 12px; color: #64748b;")
        root.addWidget(brand)
        root.addWidget(sub)
        root.addSpacing(8)

        form = QFormLayout()
        form.setSpacing(10)
        self.user_edit = QLineEdit("admin")
        self.user_edit.setAlignment(Qt.AlignmentFlag.AlignLeft)
        self.pass_edit = QLineEdit()
        self.pass_edit.setEchoMode(QLineEdit.EchoMode.Password)
        self.pass_edit.setPlaceholderText("رمز عبور")
        self.pass_edit.setAlignment(Qt.AlignmentFlag.AlignLeft)
        form.addRow("نام کاربری:", self.user_edit)
        form.addRow("رمز عبور:", self.pass_edit)
        root.addLayout(form)

        self.err_lbl = QLabel("")
        self.err_lbl.setStyleSheet("color: #dc2626; font-size: 12px;")
        root.addWidget(self.err_lbl)

        hint = QLabel("ورود اولیه پیش‌فرض: admin  |  رمز: 1234  (قابل تغییر در تنظیمات)")
        hint.setStyleSheet("color: #64748b; font-size: 11px;")
        root.addWidget(hint)

        btn = QPushButton("ورود به نرم‌افزار")
        btn.setProperty("primary", True)
        btn.setMinimumHeight(40)
        btn.clicked.connect(self.try_login)
        root.addWidget(btn)
        self.pass_edit.returnPressed.connect(self.try_login)
        self.pass_edit.setFocus()

    def try_login(self) -> None:
        if self.db.verify_login(self.user_edit.text(), self.pass_edit.text()):
            self.accept()
        else:
            self.err_lbl.setText("نام کاربری یا رمز عبور اشتباه است.")


# ---------------- SALE INVOICE DIALOG (WITH REFERRER!) ----------------
class SaleDialog(QDialog):
    def __init__(self, db: Database, parent: QWidget | None = None) -> None:
        super().__init__(parent)
        self.db = db
        self.currency = db.settings()["currency"]
        self.lines: list[dict[str, Any]] = []
        self.setWindowTitle("ثبت فاکتور فروش جدید (F2)")
        self.resize(980, 700)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        lay = QVBoxLayout(self)
        lay.setSpacing(10)

        top = QGridLayout()
        self.date_edit = QDateEdit(QDate.currentDate())
        self.date_edit.setCalendarPopup(True)
        self.date_edit.setDisplayFormat("yyyy-MM-dd")

        self.cust_combo = QComboBox()
        self.ref_combo = QComboBox()
        self.ref_combo.currentIndexChanged.connect(self.on_referrer_changed)

        btn_add_ref = QPushButton("+ معرف جدید")
        btn_add_ref.setProperty("secondary", True)
        btn_add_ref.clicked.connect(self.quick_add_referrer)

        top.addWidget(QLabel("تاریخ فاکتور:"), 0, 0)
        top.addWidget(self.date_edit, 0, 1)
        top.addWidget(QLabel("مشتری:"), 0, 2)
        top.addWidget(self.cust_combo, 0, 3)
        top.addWidget(QLabel("معرف (توسط چه کسی معرفی شده؟):"), 1, 0)
        top.addWidget(self.ref_combo, 1, 1, 1, 2)
        top.addWidget(btn_add_ref, 1, 3)
        lay.addLayout(top)

        # Commission row
        comm_box = QFrame()
        comm_box.setProperty("card", True)
        cl = QHBoxLayout(comm_box)
        self.comm_type = QComboBox()
        for k, v in COMMISSION_LABELS.items():
            self.comm_type.addItem(v, k)
        self.comm_type.currentIndexChanged.connect(self.recalc)
        self.comm_val = MoneyInput(self.currency, initial=0, placeholder="0", show_words=False)
        self.comm_val.valueChanged.connect(self.recalc)
        self.ref_note = QLineEdit()
        self.ref_note.setPlaceholderText("یادداشت معرفی...")
        self.show_ref_print = QCheckBox("نمایش نام معرف روی چاپ")
        cl.addWidget(QLabel("پورسانت:"))
        cl.addWidget(self.comm_type)
        cl.addWidget(QLabel("مقدار/درصد:"))
        cl.addWidget(self.comm_val)
        cl.addWidget(self.ref_note, 1)
        cl.addWidget(self.show_ref_print)
        lay.addWidget(comm_box)

        # Barcode scanner quick-add bar
        scan_box = QFrame()
        scan_box.setProperty("card", True)
        sl = QHBoxLayout(scan_box)
        sl.setContentsMargins(12, 8, 12, 8)
        scan_lbl = QLabel("اسکن با بارکدخوان:")
        scan_lbl.setStyleSheet("font-weight: 600; color: #1d4ed8; border: none;")
        self.barcode_edit = QLineEdit()
        self.barcode_edit.setPlaceholderText("بارکد را اسکن کنید یا کد فنی را بزنید و Enter فشار دهید...")
        self.barcode_edit.setStyleSheet("border: 1.5px solid #3b82f6; background: #eff6ff; font-weight: 600;")
        self.barcode_edit.returnPressed.connect(self.scan_barcode)
        btn_scan = QPushButton("افزودن با بارکد")
        btn_scan.setProperty("secondary", True)
        btn_scan.setAutoDefault(False)
        btn_scan.setDefault(False)
        btn_scan.clicked.connect(self.scan_barcode)
        self.scan_status = QLabel("")
        self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; border: none;")
        sl.addWidget(scan_lbl)
        sl.addWidget(self.barcode_edit, 1)
        sl.addWidget(btn_scan)
        lay.addWidget(scan_box)
        lay.addWidget(self.scan_status)

        # Add product bar
        pick = QHBoxLayout()
        self.prod_combo = QComboBox()
        self.qty_spin = QtyInput(1, allow_decimal=True)
        self.qty_spin.setFixedWidth(90)
        btn_add_line = QPushButton("+ افزودن قطعه به فاکتور")
        btn_add_line.setProperty("primary", True)
        btn_add_line.setAutoDefault(False)
        btn_add_line.setDefault(False)
        btn_add_line.clicked.connect(self.add_line)
        pick.addWidget(self.prod_combo, 1)
        pick.addWidget(QLabel("تعداد:"))
        pick.addWidget(self.qty_spin)
        pick.addWidget(btn_add_line)
        lay.addLayout(pick)

        self.table = QTableWidget(0, 7)
        self.table.setHorizontalHeaderLabels(["کد", "نام قطعه", "تعداد", "قیمت فروش", "جمع", "سود ردیف", "حذف"])
        style_table(self.table)
        lay.addWidget(self.table, 1)

        # Payment & Summary
        pay_row = QGridLayout()
        self.disc_spin = MoneyInput(self.currency, initial=0, placeholder="0")
        self.disc_spin.valueChanged.connect(self.recalc)
        self.method_combo = QComboBox()
        self.method_combo.addItems(PAYMENT_METHODS)
        self.method_combo.currentTextChanged.connect(self.recalc)
        self.paid_edit = MoneyInput(self.currency, initial=0, placeholder="خالی = تسویه کامل")
        pay_row.addWidget(QLabel(f"تخفیف فاکتور ({self.currency}):"), 0, 0, Qt.AlignmentFlag.AlignTop)
        pay_row.addWidget(self.disc_spin, 0, 1)
        pay_row.addWidget(QLabel("روش پرداخت:"), 0, 2, Qt.AlignmentFlag.AlignTop)
        pay_row.addWidget(self.method_combo, 0, 3, Qt.AlignmentFlag.AlignTop)
        pay_row.addWidget(QLabel("مبلغ دریافتی:"), 0, 4, Qt.AlignmentFlag.AlignTop)
        pay_row.addWidget(self.paid_edit, 0, 5)
        lay.addLayout(pay_row)

        summary_box = QFrame()
        summary_box.setStyleSheet("QFrame { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; }")
        sum_lay = QVBoxLayout(summary_box)
        sum_lay.setContentsMargins(14, 10, 14, 10)
        sum_lay.setSpacing(4)
        self.summary_lbl = QLabel("")
        self.summary_lbl.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; border: none;")
        self.summary_words_lbl = QLabel("")
        self.summary_words_lbl.setStyleSheet("font-size: 12px; color: #1d4ed8; font-weight: 600; border: none;")
        sum_lay.addWidget(self.summary_lbl)
        sum_lay.addWidget(self.summary_words_lbl)
        lay.addWidget(summary_box)

        btns = QHBoxLayout()
        btn_cancel = QPushButton("انصراف")
        btn_save = QPushButton("ثبت نهایی فاکتور فروش")
        style_dialog_buttons(btn_save, btn_cancel)
        btn_cancel.clicked.connect(self.reject)
        btn_save.clicked.connect(self.save_sale)
        btns.addStretch()
        btns.addWidget(btn_cancel)
        btns.addWidget(btn_save)
        lay.addLayout(btns)

        self.load_selectors()
        self.recalc()
        self.barcode_edit.setFocus()

    def load_selectors(self) -> None:
        self.cust_combo.clear()
        self.cust_combo.addItem("مشتری حضوری (نقدی)", None)
        for c in self.db.conn.execute("SELECT id, name, phone FROM customers ORDER BY name").fetchall():
            self.cust_combo.addItem(f"{c['name']} {c['phone'] or ''}".strip(), c["id"])

        cur_ref = self.ref_combo.currentData()
        self.ref_combo.clear()
        self.ref_combo.addItem("بدون معرف (مراجعه مستقیم)", None)
        for r in self.db.conn.execute("SELECT * FROM referrers ORDER BY name").fetchall():
            self.ref_combo.addItem(f"{r['name']} ({r['role']})", dict(r))
        if cur_ref:
            for i in range(self.ref_combo.count()):
                d = self.ref_combo.itemData(i)
                if isinstance(d, dict) and d.get("id") == cur_ref:
                    self.ref_combo.setCurrentIndex(i)

        self.prod_combo.clear()
        for p in self.db.conn.execute("SELECT * FROM products ORDER BY name").fetchall():
            self.prod_combo.addItem(
                f"{p['code']} — {p['name']} | موجودی: {p['stock']:g} | {fmt_money(p['sale_price'], self.currency)}",
                dict(p),
            )

    def on_referrer_changed(self) -> None:
        data = self.ref_combo.currentData()
        if isinstance(data, dict):
            idx = self.comm_type.findData(data["commission_type"])
            if idx >= 0:
                self.comm_type.setCurrentIndex(idx)
            self.comm_val.setValue(float(data["commission_value"]))
        else:
            self.comm_type.setCurrentIndex(0)
            self.comm_val.setValue(0)
        self.recalc()

    def quick_add_referrer(self) -> None:
        dlg = ReferrerDialog(self.db, parent=self)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            self.load_selectors()
            if dlg.created_id:
                for i in range(self.ref_combo.count()):
                    d = self.ref_combo.itemData(i)
                    if isinstance(d, dict) and d.get("id") == dlg.created_id:
                        self.ref_combo.setCurrentIndex(i)
                        break

    def scan_barcode(self) -> None:
        raw = self.barcode_edit.text().strip()
        if not raw:
            return
        self.barcode_edit.clear()
        p = self.db.find_product_by_barcode(raw)
        if not p:
            QApplication.beep()
            self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; color: #dc2626; border: none;")
            self.scan_status.setText(f"قطعه با بارکد / کد «{normalize_barcode(raw)}» در انبار پیدا نشد.")
            self.barcode_edit.setFocus()
            return
        self._append_or_increment_product(p, 1.0, from_scanner=True)
        self.barcode_edit.setFocus()

    def _append_or_increment_product(self, p: dict[str, Any], qty: float, from_scanner: bool = False) -> None:
        existing = next((l for l in self.lines if l["product_id"] == p["id"]), None)
        current_qty = existing["quantity"] if existing else 0.0
        if current_qty + qty > p["stock"]:
            QApplication.beep()
            msg = f"موجودی «{p['name']}» فقط {p['stock']:g} {p['unit']} است."
            if from_scanner:
                self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; color: #b45309; border: none;")
                self.scan_status.setText(msg)
            else:
                QMessageBox.warning(self, "کمبود موجودی", msg)
            return
        if existing:
            existing["quantity"] += qty
            existing["line_total"] = existing["quantity"] * existing["sale_price"]
            existing["line_profit"] = existing["line_total"] - existing["quantity"] * existing["buy_price"]
            new_qty = existing["quantity"]
        else:
            line_total = qty * p["sale_price"]
            line_profit = line_total - qty * p["avg_buy_price"]
            self.lines.append(
                {
                    "product_id": p["id"],
                    "code": p["code"],
                    "name": p["name"],
                    "unit": p["unit"],
                    "quantity": qty,
                    "buy_price": p["avg_buy_price"],
                    "sale_price": p["sale_price"],
                    "line_total": line_total,
                    "line_profit": line_profit,
                }
            )
            new_qty = qty
        if from_scanner:
            self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; color: #059669; border: none;")
            self.scan_status.setText(f"افزوده شد: {p['name']} (تعداد در فاکتور: {new_qty:g} {p['unit']})")
        self.refresh_table()

    def add_line(self) -> None:
        p = self.prod_combo.currentData()
        if not isinstance(p, dict):
            return
        self._append_or_increment_product(p, float(self.qty_spin.value()), from_scanner=False)

    def refresh_table(self) -> None:
        self.table.setRowCount(len(self.lines))
        for i, l in enumerate(self.lines):
            self.table.setItem(i, 0, QTableWidgetItem(l["code"]))
            self.table.setItem(i, 1, QTableWidgetItem(l["name"]))
            self.table.setItem(i, 2, QTableWidgetItem(f"{l['quantity']:g} {l['unit']}"))
            self.table.setItem(i, 3, QTableWidgetItem(fmt_money(l["sale_price"])))
            self.table.setItem(i, 4, QTableWidgetItem(fmt_money(l["line_total"])))
            self.table.setItem(i, 5, QTableWidgetItem(fmt_money(l["line_profit"])))
            btn_rm = QPushButton("حذف")
            btn_rm.setProperty("danger", True)
            btn_rm.clicked.connect(lambda _=False, idx=i: self.remove_line(idx))
            self.table.setCellWidget(i, 6, btn_rm)
        self.recalc()

    def remove_line(self, idx: int) -> None:
        if 0 <= idx < len(self.lines):
            self.lines.pop(idx)
            self.refresh_table()

    def recalc(self) -> dict[str, Any]:
        subtotal = sum(l["line_total"] for l in self.lines)
        discount = float(self.disc_spin.value())
        net_sales = max(0.0, subtotal - discount)
        total_cost = sum(l["quantity"] * l["buy_price"] for l in self.lines)
        gross_profit = net_sales - total_cost
        ref = self.ref_combo.currentData()
        c_type = self.comm_type.currentData() if isinstance(ref, dict) else "none"
        c_val = float(self.comm_val.value()) if isinstance(ref, dict) else 0.0
        comm_amt = calc_commission(c_type, c_val, net_sales, gross_profit) if isinstance(ref, dict) else 0
        net_profit = gross_profit - comm_amt
        self.summary_lbl.setText(
            f"جمع کل: {fmt_money(net_sales, self.currency)}   |   "
            f"سود ناخالص: {fmt_money(gross_profit)}   |   "
            f"پورسانت معرف: {fmt_money(comm_amt)}   |   "
            f"سود خالص واقعی: {fmt_money(net_profit, self.currency)}"
        )
        self.summary_words_lbl.setText(
            f"مبلغ قابل پرداخت به حروف: {number_to_persian_words(net_sales)} {self.currency}"
            if net_sales > 0
            else "مبلغ قابل پرداخت به حروف: صفر"
        )
        return {
            "subtotal": subtotal,
            "discount": discount,
            "total": net_sales,
            "cost": total_cost,
            "gross": gross_profit,
            "comm_type": c_type,
            "comm_val": c_val,
            "comm_amt": comm_amt,
            "net": net_profit,
        }

    def save_sale(self) -> None:
        if not self.lines:
            QMessageBox.warning(self, "خطا", "حداقل یک قطعه به فاکتور اضافه کنید.")
            return
        t = self.recalc()
        method = self.method_combo.currentText()
        if method == "نسیه":
            paid = 0.0
        elif self.paid_edit.is_empty():
            paid = t["total"]
        else:
            paid = min(t["total"], max(0.0, self.paid_edit.value()))
        remaining = max(0.0, t["total"] - paid)
        cust_id = self.cust_combo.currentData()
        if remaining > 0 and cust_id is None:
            QMessageBox.warning(self, "خطا", "برای فروش نسیه یا پرداخت جزئی باید یک مشتری ثبت‌شده انتخاب کنید.")
            return

        cust_name = "مشتری حضوری"
        cust_phone = ""
        if cust_id:
            crow = self.db.conn.execute("SELECT name, phone FROM customers WHERE id = ?", (cust_id,)).fetchone()
            if crow:
                cust_name = crow["name"]
                cust_phone = crow["phone"] or ""

        ref = self.ref_combo.currentData()
        ref_id = ref["id"] if isinstance(ref, dict) else None
        ref_name = ref["name"] if isinstance(ref, dict) else ""

        count = self.db.conn.execute("SELECT COUNT(*) FROM sales").fetchone()[0]
        inv_no = f"F-{date.today().year}-{count + 101:04d}"
        s_date = self.date_edit.date().toString("yyyy-MM-dd")
        cur = self.db.conn.cursor()

        cur.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name, customer_phone,
                referrer_id, referrer_name, referrer_note, commission_type, commission_value, commission_amount,
                show_referrer_on_print, subtotal, discount_amount, tax_percent, tax_amount,
                total_amount, total_cost, gross_profit, net_profit, paid_amount, remaining_amount, payment_method, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                inv_no, s_date, cust_id, cust_name, cust_phone,
                ref_id, ref_name, self.ref_note.text().strip(),
                t["comm_type"], t["comm_val"], t["comm_amt"],
                1 if self.show_ref_print.isChecked() else 0,
                t["subtotal"], t["discount"], t["total"], t["cost"],
                t["gross"], t["net"], paid, remaining, method, invoice_status(t["total"], paid),
            ),
        )
        sale_id = cur.lastrowid

        for l in self.lines:
            cur.execute(
                """INSERT INTO sale_items (sale_id, product_id, code, name, unit, quantity, buy_price, sale_price, discount, line_total, line_profit)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)""",
                (sale_id, l["product_id"], l["code"], l["name"], l["unit"], l["quantity"], l["buy_price"], l["sale_price"], l["line_total"], l["line_profit"]),
            )
            cur.execute("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?", (l["quantity"], l["product_id"]))

        if cust_id:
            cur.execute(
                "UPDATE customers SET total_purchased = total_purchased + ?, balance = balance + ? WHERE id = ?",
                (t["total"], remaining, cust_id),
            )
        if ref_id:
            cur.execute(
                """UPDATE referrers SET total_sales_amount = total_sales_amount + ?,
                   total_sales_count = total_sales_count + 1,
                   total_commission = total_commission + ? WHERE id = ?""",
                (t["total"], t["comm_amt"], ref_id),
            )
        self.db.conn.commit()
        self.accept()


# ---------------- REFERRER DIALOG ----------------
class ReferrerDialog(QDialog):
    def __init__(self, db: Database, parent: QWidget | None = None) -> None:
        super().__init__(parent)
        self.db = db
        self.created_id: int | None = None
        self.setWindowTitle("افزودن معرف جدید")
        self.setFixedWidth(400)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        form = QFormLayout(self)
        self.name_e = QLineEdit()
        self.role_c = QComboBox()
        self.role_c.addItems(REFERRER_ROLES)
        self.phone_e = QLineEdit()
        self.ct_c = QComboBox()
        for k in ["percent_sales", "percent_profit", "fixed"]:
            self.ct_c.addItem(COMMISSION_LABELS[k], k)
        self.cv_s = MoneyInput(db.settings()["currency"], initial=5, placeholder="5", show_words=False)
        self.ct_c.currentIndexChanged.connect(
            lambda: self.cv_s.setShowWords(self.ct_c.currentData() == "fixed")
        )

        form.addRow("نام معرف / تعمیرگاه *:", self.name_e)
        form.addRow("شغل / سمت:", self.role_c)
        form.addRow("شماره تماس:", self.phone_e)
        form.addRow("نوع پورسانت:", self.ct_c)
        form.addRow("درصد / مبلغ ثابت:", self.cv_s)

        btn_row = QHBoxLayout()
        btn_ok = QPushButton("ذخیره")
        btn_cancel = QPushButton("انصراف")
        style_dialog_buttons(btn_ok, btn_cancel)
        btn_ok.clicked.connect(self.save)
        btn_cancel.clicked.connect(self.reject)
        btn_row.addStretch()
        btn_row.addWidget(btn_cancel)
        btn_row.addWidget(btn_ok)
        form.addRow(btn_row)

    def save(self) -> None:
        if not self.name_e.text().strip():
            return
        cur = self.db.conn.execute(
            "INSERT INTO referrers (name, role, phone, commission_type, commission_value) VALUES (?, ?, ?, ?, ?)",
            (self.name_e.text().strip(), self.role_c.currentText(), self.phone_e.text().strip(), self.ct_c.currentData(), self.cv_s.value()),
        )
        self.created_id = cur.lastrowid
        self.db.conn.commit()
        self.accept()


# ---------------- MAIN WINDOW ----------------
class MainWindow(QMainWindow):
    def __init__(self, db: Database) -> None:
        super().__init__()
        self.db = db
        self.setWindowTitle("یدک‌سنج — نرم‌افزار حسابداری لوازم یدکی خودرو")
        self.resize(1320, 820)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        root = QWidget()
        self.setCentralWidget(root)
        main_lay = QHBoxLayout(root)
        main_lay.setContentsMargins(0, 0, 0, 0)
        main_lay.setSpacing(0)

        # Sidebar
        sidebar = QFrame()
        sidebar.setObjectName("Sidebar")
        sidebar.setFixedWidth(230)
        s_lay = QVBoxLayout(sidebar)
        s_lay.setContentsMargins(12, 16, 12, 16)
        s_lay.setSpacing(6)

        logo = QLabel("یدک‌سنج")
        logo.setStyleSheet("color: #ffffff; font-size: 20px; font-weight: 700; padding: 6px 10px 14px 10px;")
        s_lay.addWidget(logo)

        self.nav_buttons: list[QPushButton] = []
        nav_defs = [
            "داشبورد",
            "فاکتور فروش",
            "معرف‌ها و پورسانت",
            "انبار و کالاها",
            "خرید و تأمین‌کنندگان",
            "هزینه‌های مغازه",
            "مشتریان و بدهکاران",
            "مدیریت چک‌ها",
            "گزارش سود و زیان",
            "تنظیمات و پشتیبان",
        ]
        for idx, title in enumerate(nav_defs):
            b = QPushButton(title)
            b.clicked.connect(lambda _=False, i=idx: self.go_page(i))
            s_lay.addWidget(b)
            self.nav_buttons.append(b)
        s_lay.addStretch()

        self.user_footer = QLabel(f"کاربر: {db.current_username()}")
        self.user_footer.setStyleSheet("color: #94a3b8; font-size: 11px; padding: 8px 10px;")
        s_lay.addWidget(self.user_footer)

        main_lay.addWidget(sidebar)

        # Right area: Topbar + Pages
        right = QVBoxLayout()
        right.setContentsMargins(0, 0, 0, 0)
        right.setSpacing(0)

        topbar = QFrame()
        topbar.setObjectName("TopBar")
        topbar.setFixedHeight(58)
        tb_lay = QHBoxLayout(topbar)
        tb_lay.setContentsMargins(20, 0, 20, 0)
        self.page_title_lbl = QLabel("داشبورد")
        self.page_title_lbl.setStyleSheet("font-size: 16px; font-weight: 700;")
        tb_lay.addWidget(self.page_title_lbl)
        tb_lay.addStretch()
        btn_new_sale = QPushButton("+ فاکتور فروش جدید (F2)")
        btn_new_sale.setProperty("primary", True)
        btn_new_sale.clicked.connect(self.open_new_sale)
        tb_lay.addWidget(btn_new_sale)
        right.addWidget(topbar)

        self.stack = QStackedWidget()
        self.pages = [QWidget() for _ in nav_defs]
        for p in self.pages:
            self.stack.addWidget(p)
        right.addWidget(self.stack, 1)
        main_lay.addLayout(right, 1)

        # Windows shortcut F2
        QShortcut(QKeySequence("F2"), self).activated.connect(self.open_new_sale)

        self.go_page(0)

    def currency(self) -> str:
        return self.db.settings()["currency"]

    def go_page(self, idx: int) -> None:
        for i, b in enumerate(self.nav_buttons):
            b.setProperty("active", "true" if i == idx else "false")
            b.style().unpolish(b)
            b.style().polish(b)
        self.page_title_lbl.setText(self.nav_buttons[idx].text())
        self.rebuild_page(idx)
        self.stack.setCurrentIndex(idx)

    def clear_layout(self, widget: QWidget) -> QVBoxLayout:
        old = widget.layout()
        if old:
            while old.count():
                item = old.takeAt(0)
                if item.widget():
                    item.widget().deleteLater()
                elif item.layout():
                    self._clear_sub(item.layout())
            QWidget().setLayout(old)
        lay = QVBoxLayout(widget)
        lay.setContentsMargins(20, 20, 20, 20)
        lay.setSpacing(14)
        return lay

    def _clear_sub(self, lay: Any) -> None:
        while lay.count():
            item = lay.takeAt(0)
            if item.widget():
                item.widget().deleteLater()
            elif item.layout():
                self._clear_sub(item.layout())

    def open_new_sale(self) -> None:
        dlg = SaleDialog(self.db, self)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            self.rebuild_page(self.stack.currentIndex())
            QMessageBox.information(self, "ثبت شد", "فاکتور فروش ثبت و موجودی و پورسانت معرف به‌روزرسانی شد.")

    def rebuild_page(self, idx: int) -> None:
        builders = [
            self.build_dashboard,
            self.build_sales,
            self.build_referrers,
            self.build_inventory,
            self.build_purchases,
            self.build_expenses,
            self.build_customers,
            self.build_cheques,
            self.build_reports,
            self.build_settings,
        ]
        builders[idx](self.pages[idx])

    # ---- 0. DASHBOARD ----
    def build_dashboard(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        sales = self.db.conn.execute("SELECT * FROM sales").fetchall()
        exps = self.db.conn.execute("SELECT * FROM expenses WHERE is_commission_payout = 0").fetchall()
        custs = self.db.conn.execute("SELECT * FROM customers").fetchall()
        refs = self.db.conn.execute("SELECT * FROM referrers ORDER BY total_sales_amount DESC").fetchall()
        low = self.db.conn.execute("SELECT * FROM products WHERE stock <= min_stock ORDER BY stock ASC").fetchall()

        net_sales = sum(r["total_amount"] for r in sales)
        gross = sum(r["gross_profit"] for r in sales)
        comm = sum(r["commission_amount"] for r in sales)
        op_exp = sum(r["amount"] for r in exps)
        net_profit = gross - op_exp - comm
        receivables = sum(max(0, r["balance"]) for r in custs)

        if not sales and not self.db.conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]:
            banner = QFrame()
            banner.setProperty("card", True)
            bl = QHBoxLayout(banner)
            bl.addWidget(QLabel("مغازه شما آماده ثبت اطلاعات است. می‌توانید اطلاعات نمونه را برای تست بارگذاری کنید."))
            btn_seed = QPushButton("بارگذاری اطلاعات نمونه")
            btn_seed.setProperty("secondary", True)
            btn_seed.clicked.connect(lambda: (self.db.seed_demo(), self.rebuild_page(0)))
            bl.addWidget(btn_seed)
            lay.addWidget(banner)

        cards = QGridLayout()
        cards.setSpacing(12)
        cards.addWidget(make_card("فروش خالص کل", fmt_money(net_sales, cur), f"{len(sales)} فاکتور فروش"), 0, 0)
        cards.addWidget(
            make_card(
                "سود خالص واقعی" if net_profit >= 0 else "زیان خالص",
                fmt_money(net_profit, cur),
                f"سود ناخالص: {fmt_money(gross)}",
                "#059669" if net_profit >= 0 else "#dc2626",
            ),
            0,
            1,
        )
        cards.addWidget(make_card("هزینه‌ها و پورسانت معرف", fmt_money(op_exp + comm, cur), f"پورسانت: {fmt_money(comm)}"), 0, 2)
        cards.addWidget(make_card("مطالبات مشتریان (نسیه)", fmt_money(receivables, cur), "", "#b45309"), 0, 3)
        lay.addLayout(cards)

        split = QHBoxLayout()
        t_low = QTableWidget(len(low), 3)
        t_low.setHorizontalHeaderLabels(["هشدار کمبود موجودی", "کد", "موجودی / حداقل"])
        style_table(t_low)
        for i, p in enumerate(low):
            t_low.setItem(i, 0, QTableWidgetItem(p["name"]))
            t_low.setItem(i, 1, QTableWidgetItem(p["code"]))
            it = QTableWidgetItem(f"{p['stock']:g} / {p['min_stock']:g}")
            it.setForeground(QColor("#dc2626"))
            t_low.setItem(i, 2, it)
        split.addWidget(t_low, 1)

        t_ref = QTableWidget(len(refs), 3)
        t_ref.setHorizontalHeaderLabels(["برترین معرف‌ها", "فروش ایجادشده", "مانده پورسانت"])
        style_table(t_ref)
        for i, r in enumerate(refs):
            owed = max(0, r["total_commission"] - r["paid_commission"])
            t_ref.setItem(i, 0, QTableWidgetItem(f"{r['name']} ({r['role']})"))
            t_ref.setItem(i, 1, QTableWidgetItem(fmt_money(r["total_sales_amount"])))
            t_ref.setItem(i, 2, QTableWidgetItem(fmt_money(owed, cur) if owed > 0 else "تسویه‌شده"))
        split.addWidget(t_ref, 1)
        lay.addLayout(split, 1)

    # ---- 1. SALES ----
    def build_sales(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        rows = self.db.conn.execute("SELECT * FROM sales ORDER BY sale_date DESC, id DESC").fetchall()
        bar = QHBoxLayout()
        bar.addWidget(QLabel(f"تعداد فاکتورها: {len(rows)}"))
        bar.addStretch()
        btn_csv = QPushButton("خروجی اکسل")
        btn_csv.setProperty("secondary", True)
        btn_csv.clicked.connect(
            lambda: export_table_csv(
                self, "sales.csv",
                ["شماره فاکتور", "تاریخ", "مشتری", "معرف", "پورسانت", "جمع کل", "سود خالص", "وضعیت"],
                [[r["invoice_number"], r["sale_date"], r["customer_name"], r["referrer_name"], r["commission_amount"], r["total_amount"], r["net_profit"], r["status"]] for r in rows],
            )
        )
        bar.addWidget(btn_csv)
        lay.addLayout(bar)

        tbl = QTableWidget(len(rows), 8)
        tbl.setHorizontalHeaderLabels(["شماره", "تاریخ", "مشتری", "معرف", "پورسانت", "جمع کل", "سود خالص", "وضعیت / عملیات"])
        style_table(tbl)
        for i, r in enumerate(rows):
            tbl.setItem(i, 0, QTableWidgetItem(r["invoice_number"]))
            tbl.setItem(i, 1, QTableWidgetItem(r["sale_date"]))
            tbl.setItem(i, 2, QTableWidgetItem(r["customer_name"]))
            tbl.setItem(i, 3, QTableWidgetItem(r["referrer_name"] or "مستقیم"))
            tbl.setItem(i, 4, QTableWidgetItem(fmt_money(r["commission_amount"])))
            tbl.setItem(i, 5, QTableWidgetItem(fmt_money(r["total_amount"])))
            tbl.setItem(i, 6, QTableWidgetItem(fmt_money(r["net_profit"])))
            w = QWidget()
            wl = QHBoxLayout(w)
            wl.setContentsMargins(2, 2, 2, 2)
            bp = QPushButton("چاپ")
            bp.setProperty("secondary", True)
            bp.clicked.connect(lambda _=False, sid=r["id"]: self.print_sale_html(sid))
            bd = QPushButton("حذف")
            bd.setProperty("danger", True)
            bd.clicked.connect(lambda _=False, sid=r["id"]: self.delete_sale(sid))
            wl.addWidget(bp)
            wl.addWidget(bd)
            tbl.setCellWidget(i, 7, w)
        lay.addWidget(tbl, 1)

    def print_sale_html(self, sale_id: int) -> None:
        s = self.db.conn.execute("SELECT * FROM sales WHERE id = ?", (sale_id,)).fetchone()
        items = self.db.conn.execute("SELECT * FROM sale_items WHERE sale_id = ?", (sale_id,)).fetchall()
        st = self.db.settings()
        cur = st["currency"]
        rows_html = "".join(
            f"<tr>"
            f"<td style='text-align:center'>{i+1}</td>"
            f"<td><b>{it['name']}</b></td>"
            f"<td style='font-family:monospace;color:#475569'>{it['code']}</td>"
            f"<td style='text-align:center'>{it['quantity']:g} {it['unit']}</td>"
            f"<td style='text-align:left'>{fmt_money(it['sale_price'])}</td>"
            f"<td style='text-align:left;font-weight:bold'>{fmt_money(it['line_total'])}</td>"
            f"</tr>"
            for i, it in enumerate(items)
        )
        ref_html = (
            f"<div><span class='lbl'>معرف:</span> <b>{s['referrer_name']}</b></div>"
            if s["show_referrer_on_print"] and s["referrer_name"]
            else ""
        )
        disc_row = (
            f"<div class='sum-line disc'><span>تخفیف:</span><span>−{fmt_money(s['discount_amount'], cur)}</span></div>"
            if s["discount_amount"] > 0
            else ""
        )
        rem_row = (
            f"<div class='sum-line debt'><span>مانده بدهی:</span><span>{fmt_money(s['remaining_amount'], cur)}</span></div>"
            if s["remaining_amount"] > 0
            else ""
        )
        words_total = number_to_persian_words(s["total_amount"])
        html = f"""<!doctype html>
<html lang='fa' dir='rtl'>
<head>
<meta charset='utf-8'>
<title>فاکتور {s['invoice_number']}</title>
<style>
  @page {{ size: A4; margin: 14mm; }}
  body {{ font-family: Tahoma, 'Vazirmatn', sans-serif; margin: 0; padding: 24px; color: #0f172a; background: #fff; }}
  .sheet {{ max-width: 820px; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 10px; overflow: hidden; }}
  .hdr {{ background: #0f172a; color: #fff; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; }}
  .hdr h1 {{ margin: 0; font-size: 20px; }}
  .hdr .sub {{ font-size: 12px; color: #cbd5e1; margin-top: 4px; }}
  .inv-badge {{ background: #1d4ed8; padding: 8px 14px; border-radius: 8px; text-align: left; font-size: 12px; line-height: 1.7; }}
  .body {{ padding: 20px 24px; }}
  .meta {{ display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; font-size: 12px; margin-bottom: 16px; }}
  .meta .lbl {{ color: #64748b; }}
  table {{ width: 100%; border-collapse: collapse; margin-bottom: 16px; }}
  th {{ background: #f1f5f9; color: #334155; font-size: 12px; padding: 10px 8px; border: 1px solid #cbd5e1; text-align: right; }}
  td {{ font-size: 12px; padding: 9px 8px; border: 1px solid #e2e8f0; }}
  tbody tr:nth-child(even) {{ background: #f8fafc; }}
  .totals {{ display: flex; justify-content: space-between; gap: 20px; align-items: flex-start; border-top: 1.5px solid #cbd5e1; padding-top: 14px; }}
  .words-box {{ flex: 1; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px 14px; font-size: 12px; line-height: 1.8; }}
  .words-box b {{ color: #1d4ed8; }}
  .sum-box {{ width: 280px; font-size: 12px; }}
  .sum-line {{ display: flex; justify-content: space-between; padding: 5px 0; }}
  .sum-line.disc {{ color: #b91c1c; }}
  .sum-line.debt {{ color: #b91c1c; font-weight: bold; }}
  .sum-line.grand {{ font-size: 14px; font-weight: bold; border-top: 1.5px solid #0f172a; margin-top: 6px; padding-top: 8px; color: #0f172a; }}
  .signs {{ display: flex; justify-content: space-between; margin-top: 42px; text-align: center; font-size: 12px; color: #475569; }}
  .signs div {{ width: 38%; border-top: 1px solid #94a3b8; padding-top: 8px; }}
  .footer {{ margin-top: 18px; padding-top: 10px; border-top: 1px dashed #cbd5e1; font-size: 11px; color: #64748b; text-align: center; }}
  @media print {{ body {{ padding: 0; }} .sheet {{ border: none; }} }}
</style>
</head>
<body onload='window.print()'>
  <div class='sheet'>
    <div class='hdr'>
      <div>
        <h1>{st['shop_name']}</h1>
        <div class='sub'>تلفن: {st['phone'] or '—'} &nbsp;|&nbsp; آدرس: {st['address'] or '—'}</div>
      </div>
      <div class='inv-badge'>
        <div><b>فاکتور فروش</b></div>
        <div>شماره: {s['invoice_number']}</div>
        <div>تاریخ: {s['sale_date']}</div>
      </div>
    </div>
    <div class='body'>
      <div class='meta'>
        <div><span class='lbl'>خریدار:</span> <b>{s['customer_name']}</b></div>
        <div><span class='lbl'>تلفن:</span> {s['customer_phone'] or '—'}</div>
        {ref_html}
        <div><span class='lbl'>روش پرداخت:</span> <b>{s['payment_method']}</b></div>
      </div>
      <table>
        <thead>
          <tr>
            <th style='width:38px;text-align:center'>#</th>
            <th>شرح قطعه</th>
            <th style='width:95px'>کد فنی</th>
            <th style='width:90px;text-align:center'>تعداد</th>
            <th style='width:120px;text-align:left'>قیمت واحد ({cur})</th>
            <th style='width:130px;text-align:left'>مبلغ کل ({cur})</th>
          </tr>
        </thead>
        <tbody>{rows_html}</tbody>
      </table>
      <div class='totals'>
        <div class='words-box'>
          <div>مبلغ قابل پرداخت به حروف:</div>
          <div><b>{words_total} {cur}</b></div>
        </div>
        <div class='sum-box'>
          <div class='sum-line'><span>جمع کل اقلام:</span><span>{fmt_money(s['subtotal'], cur)}</span></div>
          {disc_row}
          <div class='sum-line grand'><span>قابل پرداخت:</span><span>{fmt_money(s['total_amount'], cur)}</span></div>
          <div class='sum-line' style='color:#059669'><span>پرداخت‌شده:</span><span>{fmt_money(s['paid_amount'], cur)}</span></div>
          {rem_row}
        </div>
      </div>
      <div class='signs'>
        <div>امضاء و مهر فروشنده</div>
        <div>امضاء خریدار</div>
      </div>
      <div class='footer'>{st['invoice_footer']}</div>
    </div>
  </div>
</body>
</html>"""
        tmp = Path(tempfile.gettempdir()) / f"yadaksanj_invoice_{s['invoice_number']}.html"
        tmp.write_text(html, encoding="utf-8")
        webbrowser.open(tmp.as_uri())

    def delete_sale(self, sale_id: int) -> None:
        if QMessageBox.question(self, "حذف فاکتور", "آیا از حذف فاکتور و بازگرداندن کالاها به انبار مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        s = self.db.conn.execute("SELECT * FROM sales WHERE id = ?", (sale_id,)).fetchone()
        items = self.db.conn.execute("SELECT * FROM sale_items WHERE sale_id = ?", (sale_id,)).fetchall()
        for it in items:
            self.db.conn.execute("UPDATE products SET stock = stock + ? WHERE id = ?", (it["quantity"], it["product_id"]))
        if s["customer_id"]:
            self.db.conn.execute(
                "UPDATE customers SET total_purchased = MAX(0, total_purchased - ?), balance = balance - ? WHERE id = ?",
                (s["total_amount"], s["remaining_amount"], s["customer_id"]),
            )
        if s["referrer_id"]:
            self.db.conn.execute(
                """UPDATE referrers SET total_sales_amount = MAX(0, total_sales_amount - ?),
                   total_sales_count = MAX(0, total_sales_count - 1),
                   total_commission = MAX(0, total_commission - ?) WHERE id = ?""",
                (s["total_amount"], s["commission_amount"], s["referrer_id"]),
            )
        self.db.conn.execute("DELETE FROM sales WHERE id = ?", (sale_id,))
        self.db.conn.commit()
        self.rebuild_page(1)

    # ---- 2. REFERRERS ----
    def build_referrers(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        rows = self.db.conn.execute("SELECT * FROM referrers ORDER BY total_sales_amount DESC").fetchall()
        bar = QHBoxLayout()
        bar.addWidget(QLabel("مدیریت معرف‌ها (مکانیک‌ها، برق‌کارها، جلوبندی‌سازها و بازاریاب‌ها)"))
        bar.addStretch()
        btn_add = QPushButton("+ افزودن معرف جدید")
        btn_add.setProperty("primary", True)
        btn_add.clicked.connect(lambda: (ReferrerDialog(self.db, self).exec(), self.rebuild_page(2)))
        bar.addWidget(btn_add)
        lay.addLayout(bar)

        tbl = QTableWidget(len(rows), 7)
        tbl.setHorizontalHeaderLabels(["نام معرف", "سمت", "پورسانت پیش‌فرض", "تعداد فاکتور", "جمع فروش", "مانده طلب پورسانت", "تسویه"])
        style_table(tbl)
        for i, r in enumerate(rows):
            owed = max(0, r["total_commission"] - r["paid_commission"])
            tbl.setItem(i, 0, QTableWidgetItem(r["name"]))
            tbl.setItem(i, 1, QTableWidgetItem(r["role"]))
            tbl.setItem(i, 2, QTableWidgetItem(f"{COMMISSION_LABELS[r['commission_type']]} ({r['commission_value']:g})"))
            tbl.setItem(i, 3, QTableWidgetItem(str(r["total_sales_count"])))
            tbl.setItem(i, 4, QTableWidgetItem(fmt_money(r["total_sales_amount"])))
            tbl.setItem(i, 5, QTableWidgetItem(fmt_money(owed, cur) if owed > 0 else "تسویه‌شده"))
            if owed > 0:
                bp = QPushButton("پرداخت پورسانت")
                bp.setProperty("primary", True)
                bp.clicked.connect(lambda _=False, row=dict(r), ow=owed: self.settle_referrer(row, ow))
                tbl.setCellWidget(i, 6, bp)
        lay.addWidget(tbl, 1)

    def settle_referrer(self, ref: dict[str, Any], owed: float) -> None:
        if QMessageBox.question(self, "تسویه پورسانت", f"مبلغ {fmt_money(owed, self.currency())} به «{ref['name']}» پرداخت و ثبت شود؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("UPDATE referrers SET paid_commission = paid_commission + ? WHERE id = ?", (owed, ref["id"]))
        self.db.conn.execute(
            "INSERT INTO expenses (title, category, amount, expense_date, payment_method, related_referrer_id, is_commission_payout) VALUES (?, 'پورسانت معرف', ?, ?, 'کارت‌به‌کارت', ?, 1)",
            (f"پرداخت پورسانت معرف: {ref['name']}", owed, date.today().isoformat(), ref["id"]),
        )
        self.db.conn.commit()
        self.rebuild_page(2)

    # ---- 3. INVENTORY ----
    def build_inventory(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        all_rows = self.db.conn.execute("SELECT * FROM products ORDER BY name").fetchall()

        bar = QHBoxLayout()
        bar.addWidget(QLabel(f"کل قطعات انبار: {len(all_rows)}"))
        bar.addStretch()
        btn_add = QPushButton("+ افزودن قطعه جدید")
        btn_add.setProperty("primary", True)
        btn_add.clicked.connect(lambda: self.product_dialog())
        bar.addWidget(btn_add)
        lay.addLayout(bar)

        # Barcode scanner / live search strip
        scan_row = QHBoxLayout()
        scan_input = QLineEdit()
        scan_input.setPlaceholderText("بارکدخوان یا جستجو (بارکد، کد فنی، نام قطعه، خودرو، قفسه) — Enter برای باز کردن سریع")
        scan_input.setStyleSheet("border: 1.5px solid #3b82f6; background: #eff6ff;")
        scan_msg = QLabel("")
        scan_msg.setStyleSheet("font-size: 12px; color: #475569;")
        scan_row.addWidget(scan_input, 1)
        scan_row.addWidget(scan_msg)
        lay.addLayout(scan_row)

        tbl = QTableWidget(0, 8)
        tbl.setHorizontalHeaderLabels(["کد فنی", "بارکد", "نام قطعه", "خودرو / قفسه", "موجودی", "خرید میانگین", "قیمت فروش", "عملیات"])
        style_table(tbl)
        lay.addWidget(tbl, 1)

        def populate(query: str = "") -> None:
            q = normalize_barcode(query).lower()
            filtered = [
                p for p in all_rows
                if not q
                or q in (p["code"] or "").lower()
                or q in normalize_barcode(p["barcode"] or "").lower()
                or q in (p["name"] or "").lower()
                or q in (p["car_model"] or "").lower()
                or q in (p["shelf"] or "").lower()
                or q in (p["brand"] or "").lower()
            ]
            tbl.setRowCount(len(filtered))
            for i, p in enumerate(filtered):
                tbl.setItem(i, 0, QTableWidgetItem(p["code"]))
                tbl.setItem(i, 1, QTableWidgetItem(p["barcode"] or "—"))
                tbl.setItem(i, 2, QTableWidgetItem(p["name"]))
                car_shelf = " | ".join(x for x in [p["car_model"], f"قفسه {p['shelf']}" if p["shelf"] else ""] if x)
                tbl.setItem(i, 3, QTableWidgetItem(car_shelf or "—"))
                it = QTableWidgetItem(f"{p['stock']:g} {p['unit']}")
                if p["stock"] <= p["min_stock"]:
                    it.setForeground(QColor("#dc2626"))
                tbl.setItem(i, 4, it)
                tbl.setItem(i, 5, QTableWidgetItem(fmt_money(p["avg_buy_price"])))
                tbl.setItem(i, 6, QTableWidgetItem(fmt_money(p["sale_price"])))
                w = QWidget()
                wl = QHBoxLayout(w)
                wl.setContentsMargins(2, 2, 2, 2)
                be = QPushButton("ویرایش")
                be.setProperty("secondary", True)
                be.clicked.connect(lambda _=False, row=dict(p): self.product_dialog(product=row))
                bd = QPushButton("حذف")
                bd.setProperty("danger", True)
                bd.clicked.connect(lambda _=False, pid=p["id"], pname=p["name"]: self.delete_product(pid, pname))
                wl.addWidget(be)
                wl.addWidget(bd)
                tbl.setCellWidget(i, 7, w)

        def on_scan_enter() -> None:
            raw = scan_input.text().strip()
            if not raw:
                return
            norm = normalize_barcode(raw)
            found = self.db.find_product_by_barcode(norm)
            if found:
                scan_input.clear()
                scan_msg.setText(f"یافت شد: {found['name']}")
                self.product_dialog(product=found)
            else:
                QApplication.beep()
                ans = QMessageBox.question(
                    self,
                    "بارکد جدید",
                    f"قطعه‌ای با بارکد «{norm}» در انبار پیدا نشد.\nآیا می‌خواهید قطعه جدید با این بارکد ثبت کنید؟",
                )
                scan_input.clear()
                if ans == QMessageBox.StandardButton.Yes:
                    self.product_dialog(prefill_barcode=norm)

        scan_input.textChanged.connect(populate)
        scan_input.returnPressed.connect(on_scan_enter)
        populate("")

    def delete_product(self, pid: int, name: str) -> None:
        if QMessageBox.question(self, "حذف قطعه", f"آیا از حذف «{name}» از انبار مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("DELETE FROM products WHERE id = ?", (pid,))
        self.db.conn.commit()
        self.rebuild_page(3)

    def product_dialog(self, product: dict[str, Any] | None = None, prefill_barcode: str = "") -> None:
        dlg = QDialog(self)
        dlg.setWindowTitle("ویرایش قطعه" if product else "افزودن قطعه جدید")
        dlg.setFixedWidth(460)
        dlg.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        form = QFormLayout(dlg)
        barcode_e = QLineEdit((product.get("barcode") if product else prefill_barcode) or "")
        barcode_e.setPlaceholderText("بارکد را اینجا اسکن کنید (اختیاری)")
        code = QLineEdit((product.get("code") if product else "") or "")
        name = QLineEdit((product.get("name") if product else "") or "")
        cat = QComboBox(); cat.addItems(PRODUCT_CATEGORIES)
        if product and product.get("category") in PRODUCT_CATEGORIES:
            cat.setCurrentText(product["category"])
        car = QLineEdit((product.get("car_model") if product else "") or "")
        shelf = QLineEdit((product.get("shelf") if product else "") or "")
        cur = self.currency()
        stock = QtyInput(float(product["stock"]) if product else 0, allow_decimal=True)
        min_s = QtyInput(float(product["min_stock"]) if product else 3, allow_decimal=True)
        buy = MoneyInput(cur, initial=float(product["avg_buy_price"]) if product else 0)
        sale = MoneyInput(cur, initial=float(product["sale_price"]) if product else 0)

        # Scanning barcode inside dialog moves focus to next field instead of submitting
        barcode_e.returnPressed.connect(lambda: name.setFocus() if code.text().strip() else code.setFocus())

        form.addRow("بارکد (اسکن):", barcode_e)
        form.addRow("کد فنی *:", code)
        form.addRow("نام قطعه *:", name)
        form.addRow("دسته‌بندی:", cat)
        form.addRow("خودروی سازگار:", car)
        form.addRow("قفسه:", shelf)
        form.addRow("موجودی فعلی:", stock)
        form.addRow("حداقل هشدار:", min_s)
        form.addRow(f"قیمت خرید ({cur}):", buy)
        form.addRow(f"قیمت فروش ({cur}):", sale)

        btn_row = QHBoxLayout()
        btn_ok = QPushButton("ذخیره تغییرات" if product else "ثبت قطعه")
        btn_cancel = QPushButton("انصراف")
        style_dialog_buttons(btn_ok, btn_cancel)
        btn_ok.clicked.connect(dlg.accept)
        btn_cancel.clicked.connect(dlg.reject)
        btn_row.addStretch()
        btn_row.addWidget(btn_cancel)
        btn_row.addWidget(btn_ok)
        form.addRow(btn_row)

        if prefill_barcode and not product:
            code.setText(prefill_barcode)
            name.setFocus()

        if dlg.exec() == QDialog.DialogCode.Accepted and name.text().strip():
            clean_bc = normalize_barcode(barcode_e.text())
            clean_code = code.text().strip() or clean_bc or "SKU"
            if product:
                self.db.conn.execute(
                    """UPDATE products SET code=?, barcode=?, name=?, category=?, car_model=?, shelf=?,
                       stock=?, min_stock=?, avg_buy_price=?, sale_price=? WHERE id=?""",
                    (clean_code, clean_bc, name.text().strip(), cat.currentText(), car.text().strip(),
                     shelf.text().strip(), stock.value(), min_s.value(), buy.value(), sale.value(), product["id"]),
                )
            else:
                self.db.conn.execute(
                    """INSERT INTO products (code, barcode, name, category, car_model, shelf, stock, min_stock, avg_buy_price, sale_price)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (clean_code, clean_bc, name.text().strip(), cat.currentText(), car.text().strip(),
                     shelf.text().strip(), stock.value(), min_s.value(), buy.value(), sale.value()),
                )
            self.db.conn.commit()
            self.rebuild_page(3)

    # ---- 4. PURCHASES ----
    def build_purchases(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        rows = self.db.conn.execute("SELECT * FROM purchases ORDER BY purchase_date DESC").fetchall()
        bar = QHBoxLayout()
        bar.addWidget(QLabel("ثبت خرید قطعات (به‌روزرسانی خودکار موجودی و قیمت میانگین خرید)"))
        bar.addStretch()
        btn_add = QPushButton("+ ثبت خرید سریع")
        btn_add.setProperty("primary", True)
        btn_add.clicked.connect(self.quick_purchase_dialog)
        bar.addWidget(btn_add)
        lay.addLayout(bar)

        tbl = QTableWidget(len(rows), 5)
        tbl.setHorizontalHeaderLabels(["شماره", "تاریخ", "تأمین‌کننده", "جمع کل", "وضعیت"])
        style_table(tbl)
        for i, p in enumerate(rows):
            tbl.setItem(i, 0, QTableWidgetItem(p["invoice_number"]))
            tbl.setItem(i, 1, QTableWidgetItem(p["purchase_date"]))
            tbl.setItem(i, 2, QTableWidgetItem(p["supplier_name"]))
            tbl.setItem(i, 3, QTableWidgetItem(fmt_money(p["total_amount"])))
            tbl.setItem(i, 4, QTableWidgetItem(p["status"]))
        lay.addWidget(tbl, 1)

    def quick_purchase_dialog(self) -> None:
        prods = self.db.conn.execute("SELECT * FROM products ORDER BY name").fetchall()
        if not prods:
            QMessageBox.information(self, "توجه", "ابتدا حداقل یک قطعه در انبار ثبت کنید.")
            return
        dlg = QDialog(self)
        dlg.setWindowTitle("ثبت خرید سریع")
        dlg.setFixedWidth(440)
        dlg.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        form = QFormLayout(dlg)
        sup_e = QLineEdit("تأمین‌کننده آزاد")
        p_c = QComboBox()
        for p in prods:
            p_c.addItem(f"{p['code']} — {p['name']}", dict(p))
        cur = self.currency()
        qty = QtyInput(10, allow_decimal=True)
        price = MoneyInput(cur, initial=prods[0]["avg_buy_price"])
        ship = MoneyInput(cur, initial=0)
        form.addRow("تأمین‌کننده:", sup_e)
        form.addRow("قطعه:", p_c)
        form.addRow("تعداد خرید:", qty)
        form.addRow(f"قیمت خرید واحد ({cur}):", price)
        form.addRow(f"هزینه باربری ({cur}):", ship)
        btn_row = QHBoxLayout()
        btn_ok = QPushButton("ثبت خرید")
        btn_cancel = QPushButton("انصراف")
        style_dialog_buttons(btn_ok, btn_cancel)
        btn_ok.clicked.connect(dlg.accept)
        btn_cancel.clicked.connect(dlg.reject)
        btn_row.addStretch()
        btn_row.addWidget(btn_cancel)
        btn_row.addWidget(btn_ok)
        form.addRow(btn_row)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            p = p_c.currentData()
            sub = qty.value() * price.value()
            total = sub + ship.value()
            old_val = p["stock"] * p["avg_buy_price"]
            new_stock = p["stock"] + qty.value()
            new_avg = round((old_val + total) / new_stock) if new_stock > 0 else price.value()
            inv = f"P-{date.today().year}-{self.db.conn.execute('SELECT COUNT(*) FROM purchases').fetchone()[0] + 101:04d}"
            self.db.conn.execute(
                "INSERT INTO purchases (invoice_number, purchase_date, supplier_name, subtotal, shipping_cost, total_amount, paid_amount, remaining_amount, payment_method, status) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'نقدی', 'تسویه‌شده')",
                (inv, date.today().isoformat(), sup_e.text().strip(), sub, ship.value(), total, total),
            )
            self.db.conn.execute("UPDATE products SET stock = ?, avg_buy_price = ? WHERE id = ?", (new_stock, new_avg, p["id"]))
            self.db.conn.commit()
            self.rebuild_page(4)

    # ---- 5. EXPENSES ----
    def build_expenses(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        rows = self.db.conn.execute("SELECT * FROM expenses ORDER BY expense_date DESC").fetchall()
        bar = QHBoxLayout()
        bar.addWidget(QLabel(f"مجموع کل هزینه‌ها: {fmt_money(sum(r['amount'] for r in rows), self.currency())}"))
        bar.addStretch()
        btn_add = QPushButton("+ ثبت هزینه جدید")
        btn_add.setProperty("primary", True)
        btn_add.clicked.connect(self.add_expense_dialog)
        bar.addWidget(btn_add)
        lay.addLayout(bar)

        tbl = QTableWidget(len(rows), 5)
        tbl.setHorizontalHeaderLabels(["تاریخ", "شرح هزینه", "دسته‌بندی", "روش", "مبلغ"])
        style_table(tbl)
        for i, e in enumerate(rows):
            tbl.setItem(i, 0, QTableWidgetItem(e["expense_date"]))
            tbl.setItem(i, 1, QTableWidgetItem(e["title"]))
            tbl.setItem(i, 2, QTableWidgetItem(e["category"]))
            tbl.setItem(i, 3, QTableWidgetItem(e["payment_method"]))
            tbl.setItem(i, 4, QTableWidgetItem(fmt_money(e["amount"])))
        lay.addWidget(tbl, 1)

    def add_expense_dialog(self) -> None:
        dlg = QDialog(self)
        dlg.setWindowTitle("ثبت هزینه جدید")
        dlg.setFixedWidth(400)
        dlg.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        form = QFormLayout(dlg)
        title = QLineEdit()
        cat = QComboBox(); cat.addItems(EXPENSE_CATEGORIES)
        cur = self.currency()
        amt = MoneyInput(cur, initial=0)
        meth = QComboBox(); meth.addItems(SIMPLE_METHODS)
        form.addRow("شرح هزینه *:", title)
        form.addRow("دسته‌بندی:", cat)
        form.addRow(f"مبلغ ({cur}):", amt)
        form.addRow("روش پرداخت:", meth)
        btn_row = QHBoxLayout()
        btn_ok = QPushButton("ثبت")
        btn_cancel = QPushButton("انصراف")
        style_dialog_buttons(btn_ok, btn_cancel)
        btn_ok.clicked.connect(dlg.accept)
        btn_cancel.clicked.connect(dlg.reject)
        btn_row.addStretch()
        btn_row.addWidget(btn_cancel)
        btn_row.addWidget(btn_ok)
        form.addRow(btn_row)
        if dlg.exec() == QDialog.DialogCode.Accepted and title.text().strip() and amt.value() > 0:
            self.db.conn.execute(
                "INSERT INTO expenses (title, category, amount, expense_date, payment_method, is_commission_payout) VALUES (?, ?, ?, ?, ?, 0)",
                (title.text().strip(), cat.currentText(), amt.value(), date.today().isoformat(), meth.currentText()),
            )
            self.db.conn.commit()
            self.rebuild_page(5)

    # ---- 6. CUSTOMERS ----
    def build_customers(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        rows = self.db.conn.execute("SELECT * FROM customers ORDER BY balance DESC, name").fetchall()
        bar = QHBoxLayout()
        bar.addWidget(QLabel(f"جمع مطالبات: {fmt_money(sum(max(0, r['balance']) for r in rows), self.currency())}"))
        bar.addStretch()
        btn_add = QPushButton("+ افزودن مشتری")
        btn_add.setProperty("primary", True)
        btn_add.clicked.connect(self.add_customer_dialog)
        bar.addWidget(btn_add)
        lay.addLayout(bar)

        tbl = QTableWidget(len(rows), 5)
        tbl.setHorizontalHeaderLabels(["نام مشتری", "تلفن", "خودرو", "جمع خرید", "مانده بدهی"])
        style_table(tbl)
        for i, c in enumerate(rows):
            tbl.setItem(i, 0, QTableWidgetItem(c["name"]))
            tbl.setItem(i, 1, QTableWidgetItem(c["phone"]))
            tbl.setItem(i, 2, QTableWidgetItem(c["car_info"]))
            tbl.setItem(i, 3, QTableWidgetItem(fmt_money(c["total_purchased"])))
            tbl.setItem(i, 4, QTableWidgetItem(fmt_money(c["balance"], self.currency()) if c["balance"] > 0 else "تسویه‌شده"))
        lay.addWidget(tbl, 1)

    def add_customer_dialog(self) -> None:
        dlg = QDialog(self)
        dlg.setWindowTitle("افزودن مشتری جدید")
        dlg.setFixedWidth(380)
        dlg.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        form = QFormLayout(dlg)
        name = QLineEdit()
        phone = QLineEdit()
        car = QLineEdit()
        form.addRow("نام مشتری *:", name)
        form.addRow("تلفن:", phone)
        form.addRow("خودرو:", car)
        btn_row = QHBoxLayout()
        btn_ok = QPushButton("ثبت")
        btn_cancel = QPushButton("انصراف")
        style_dialog_buttons(btn_ok, btn_cancel)
        btn_ok.clicked.connect(dlg.accept)
        btn_cancel.clicked.connect(dlg.reject)
        btn_row.addStretch()
        btn_row.addWidget(btn_cancel)
        btn_row.addWidget(btn_ok)
        form.addRow(btn_row)
        if dlg.exec() == QDialog.DialogCode.Accepted and name.text().strip():
            self.db.conn.execute(
                "INSERT INTO customers (name, phone, car_info) VALUES (?, ?, ?)",
                (name.text().strip(), phone.text().strip(), car.text().strip()),
            )
            self.db.conn.commit()
            self.rebuild_page(6)

    # ---- 7. CHEQUES ----
    def build_cheques(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        rows = self.db.conn.execute("SELECT * FROM cheques ORDER BY due_date").fetchall()
        bar = QHBoxLayout()
        bar.addWidget(QLabel("مدیریت چک‌های صیادی دریافتی و پرداختی"))
        bar.addStretch()
        btn_add = QPushButton("+ ثبت چک جدید")
        btn_add.setProperty("primary", True)
        btn_add.clicked.connect(self.add_cheque_dialog)
        bar.addWidget(btn_add)
        lay.addLayout(bar)

        tbl = QTableWidget(len(rows), 6)
        tbl.setHorizontalHeaderLabels(["نوع", "شماره چک", "بانک", "طرف حساب", "سررسید", "مبلغ / وضعیت"])
        style_table(tbl)
        for i, c in enumerate(rows):
            tbl.setItem(i, 0, QTableWidgetItem(c["cheque_type"]))
            tbl.setItem(i, 1, QTableWidgetItem(c["cheque_number"]))
            tbl.setItem(i, 2, QTableWidgetItem(c["bank_name"]))
            tbl.setItem(i, 3, QTableWidgetItem(c["party_name"]))
            tbl.setItem(i, 4, QTableWidgetItem(c["due_date"]))
            tbl.setItem(i, 5, QTableWidgetItem(f"{fmt_money(c['amount'])} ({c['status']})"))
        lay.addWidget(tbl, 1)

    def add_cheque_dialog(self) -> None:
        dlg = QDialog(self)
        dlg.setWindowTitle("ثبت چک جدید")
        dlg.setFixedWidth(400)
        dlg.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        form = QFormLayout(dlg)
        ctype = QComboBox(); ctype.addItems(["دریافتی", "پرداختی"])
        num = QLineEdit()
        bank = QLineEdit("بانک ملت")
        party = QLineEdit()
        cur = self.currency()
        amt = MoneyInput(cur, initial=0)
        due = QDateEdit(QDate.currentDate()); due.setCalendarPopup(True); due.setDisplayFormat("yyyy-MM-dd")
        form.addRow("نوع چک:", ctype)
        form.addRow("شماره چک *:", num)
        form.addRow("بانک:", bank)
        form.addRow("طرف حساب *:", party)
        form.addRow(f"مبلغ ({cur}):", amt)
        form.addRow("سررسید:", due)
        btn_row = QHBoxLayout()
        btn_ok = QPushButton("ثبت")
        btn_cancel = QPushButton("انصراف")
        style_dialog_buttons(btn_ok, btn_cancel)
        btn_ok.clicked.connect(dlg.accept)
        btn_cancel.clicked.connect(dlg.reject)
        btn_row.addStretch()
        btn_row.addWidget(btn_cancel)
        btn_row.addWidget(btn_ok)
        form.addRow(btn_row)
        if dlg.exec() == QDialog.DialogCode.Accepted and num.text().strip() and party.text().strip():
            self.db.conn.execute(
                "INSERT INTO cheques (cheque_type, cheque_number, bank_name, party_name, amount, due_date) VALUES (?, ?, ?, ?, ?, ?)",
                (ctype.currentText(), num.text().strip(), bank.text().strip(), party.text().strip(), amt.value(), due.date().toString("yyyy-MM-dd")),
            )
            self.db.conn.commit()
            self.rebuild_page(7)

    # ---- 8. PROFIT & LOSS REPORT ----
    def build_reports(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        sales = self.db.conn.execute("SELECT * FROM sales").fetchall()
        exps = self.db.conn.execute("SELECT * FROM expenses WHERE is_commission_payout = 0").fetchall()

        gross_sales = sum(r["subtotal"] for r in sales)
        discounts = sum(r["discount_amount"] for r in sales)
        net_sales = max(0, gross_sales - discounts)
        cogs = sum(r["total_cost"] for r in sales)
        gross_profit = net_sales - cogs
        op_exp = sum(r["amount"] for r in exps)
        comm = sum(r["commission_amount"] for r in sales)
        net_profit = gross_profit - op_exp - comm

        tbl = QTableWidget(8, 2)
        tbl.setHorizontalHeaderLabels(["شرح سرفصل صورت سود و زیان", f"مبلغ ({cur})"])
        style_table(tbl)
        rows = [
            ("فروش ناخالص", fmt_money(gross_sales)),
            ("کسر می‌شود: تخفیفات فروش", fmt_money(-discounts)),
            ("فروش خالص", fmt_money(net_sales)),
            ("کسر می‌شود: بهای تمام‌شده کالای فروش‌رفته", fmt_money(-cogs)),
            ("سود ناخالص", fmt_money(gross_profit)),
            ("کسر می‌شود: هزینه‌های عملیاتی مغازه", fmt_money(-op_exp)),
            ("کسر می‌شود: پورسانت معرف‌ها", fmt_money(-comm)),
            ("سود / زیان خالص واقعی", fmt_money(net_profit, cur)),
        ]
        for i, (k, v) in enumerate(rows):
            tbl.setItem(i, 0, QTableWidgetItem(k))
            it = QTableWidgetItem(v)
            if i == 7:
                f = it.font(); f.setBold(True); it.setFont(f)
                it.setForeground(QColor("#059669" if net_profit >= 0 else "#dc2626"))
            tbl.setItem(i, 1, it)
        lay.addWidget(tbl)

        btn_csv = QPushButton("خروجی اکسل گزارش سود و زیان")
        btn_csv.setProperty("primary", True)
        btn_csv.clicked.connect(lambda: export_table_csv(self, "profit_loss.csv", ["سرفصل", "مبلغ"], [[k, v] for k, v in rows]))
        lay.addWidget(btn_csv, alignment=Qt.AlignmentFlag.AlignLeft)
        lay.addStretch()

    # ---- 9. SETTINGS ----
    def build_settings(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        st = self.db.settings()

        # Shop info card
        c1 = QFrame(); c1.setProperty("card", True)
        f1 = QFormLayout(c1)
        f1.setContentsMargins(20, 16, 20, 16)
        shop_e = QLineEdit(st["shop_name"])
        phone_e = QLineEdit(st["phone"])
        addr_e = QLineEdit(st["address"])
        cur_c = QComboBox(); cur_c.addItems(["تومان", "ریال"]); cur_c.setCurrentText(st["currency"])
        f1.addRow("نام فروشگاه:", shop_e)
        f1.addRow("شماره تماس:", phone_e)
        f1.addRow("آدرس:", addr_e)
        f1.addRow("واحد پول:", cur_c)
        btn_s = QPushButton("ذخیره مشخصات")
        btn_s.setProperty("primary", True)
        btn_s.clicked.connect(lambda: (
            self.db.conn.execute("UPDATE settings SET shop_name=?, phone=?, address=?, currency=? WHERE id=1", (shop_e.text(), phone_e.text(), addr_e.text(), cur_c.currentText())),
            self.db.conn.commit(),
            QMessageBox.information(self, "ذخیره شد", "تنظیمات فروشگاه ذخیره شد."),
        ))
        f1.addRow(btn_s)
        lay.addWidget(c1)

        # Credentials card
        c2 = QFrame(); c2.setProperty("card", True)
        f2 = QFormLayout(c2)
        f2.setContentsMargins(20, 16, 20, 16)
        u_e = QLineEdit(self.db.current_username())
        old_p = QLineEdit(); old_p.setEchoMode(QLineEdit.EchoMode.Password)
        new_p = QLineEdit(); new_p.setEchoMode(QLineEdit.EchoMode.Password)
        f2.addRow("نام کاربری جدید:", u_e)
        f2.addRow("رمز عبور فعلی *:", old_p)
        f2.addRow("رمز عبور جدید:", new_p)
        btn_pw = QPushButton("تغییر نام کاربری و رمز عبور")
        btn_pw.setProperty("primary", True)

        def do_pw() -> None:
            ok, msg = self.db.change_credentials(old_p.text(), u_e.text(), new_p.text())
            if ok:
                self.user_footer.setText(f"کاربر: {self.db.current_username()}")
                old_p.clear(); new_p.clear()
                QMessageBox.information(self, "موفق", msg)
            else:
                QMessageBox.warning(self, "خطا", msg)

        btn_pw.clicked.connect(do_pw)
        f2.addRow(btn_pw)
        lay.addWidget(c2)

        # Backup button
        btn_bak = QPushButton("گرفتن نسخه پشتیبان از دیتابیس (yadaksanj.db)")
        btn_bak.setProperty("secondary", True)
        btn_bak.clicked.connect(self.backup_db)
        lay.addWidget(btn_bak, alignment=Qt.AlignmentFlag.AlignRight)

        # Clear base / demo data card
        c3 = QFrame()
        c3.setStyleSheet("QFrame { background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; }")
        f3 = QHBoxLayout(c3)
        f3.setContentsMargins(20, 14, 20, 14)
        warn_lbl = QLabel(
            "<b>پاک‌سازی اطلاعات پایه و نمونه‌ها (شروع از صفر)</b><br>"
            "<span style='color:#7f1d1d;font-size:12px;'>"
            "تمام کالاها، فاکتورهای فروش و خرید، هزینه‌ها، مشتریان، معرف‌ها و چک‌ها پاک می‌شوند. "
            "نام کاربری، رمز عبور و مشخصات فروشگاه حفظ خواهند شد."
            "</span>"
        )
        warn_lbl.setStyleSheet("border: none; background: transparent;")
        warn_lbl.setWordWrap(True)
        btn_clear = QPushButton("پاک کردن اطلاعات پایه")
        btn_clear.setProperty("danger", True)
        btn_clear.clicked.connect(self.confirm_clear_data)
        f3.addWidget(warn_lbl, 1)
        f3.addWidget(btn_clear)
        lay.addWidget(c3)
        lay.addStretch()

    def confirm_clear_data(self) -> None:
        ans = QMessageBox.question(
            self,
            "تأیید پاک‌سازی اطلاعات پایه",
            "آیا مطمئن هستید که می‌خواهید تمام اطلاعات پایه و نمونه‌ها (کالاها، فاکتورها، خریدها، هزینه‌ها، مشتریان، معرف‌ها و چک‌ها) را پاک کنید؟\n\n"
            "این عمل قابل بازگشت نیست. پیشنهاد می‌شود قبل از پاک کردن یک نسخه پشتیبان بگیرید.",
            QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            QMessageBox.StandardButton.No,
        )
        if ans != QMessageBox.StandardButton.Yes:
            return
        self.db.clear_all_data()
        QMessageBox.information(self, "انجام شد", "تمام اطلاعات پایه و نمونه‌ها پاک شد. اکنون می‌توانید اطلاعات واقعی فروشگاه خود را ثبت کنید.")
        self.go_page(0)

    def backup_db(self) -> None:
        dest, _ = QFileDialog.getSaveFileName(self, "ذخیره نسخه پشتیبان", f"yadaksanj-backup-{date.today().isoformat()}.db", "SQLite DB (*.db)")
        if not dest:
            return
        self.db.conn.commit()
        shutil.copy2(str(self.db.path), dest)
        QMessageBox.information(self, "موفق", "نسخه پشتیبان با موفقیت ذخیره شد.")


def main() -> None:
    app = QApplication(sys.argv)
    app.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
    app.setStyle("Fusion")
    font = QFont("Tahoma", 10)
    app.setFont(font)
    app.setStyleSheet(STYLESHEET)

    db = Database(DB_PATH)
    login = LoginDialog(db)
    if login.exec() != QDialog.DialogCode.Accepted:
        sys.exit(0)

    win = MainWindow(db)
    win.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
