#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Easy حساب (EasyHesab) — نرم‌افزار حسابداری دسکتاپ فروشگاه لوازم یدکی خودرو
PySide6 (Native Persian RTL) + SQLite Offline Database
Default login: admin / 1234 (changeable inside Settings)
"""

from __future__ import annotations

import csv
import hashlib
import html
import json
import os
import secrets
import shutil
import sqlite3
import struct
import sys
import tempfile
import webbrowser
import zipfile
import zlib
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any, Callable
from xml.sax.saxutils import escape as xml_escape

from PySide6.QtCore import Qt, QRectF, QSize, Signal
from PySide6.QtGui import (
    QAction,
    QColor,
    QFont,
    QFontDatabase,
    QIcon,
    QKeySequence,
    QPainter,
    QPainterPath,
    QPen,
    QPixmap,
    QShortcut,
)
from PySide6.QtWidgets import (
    QAbstractItemView,
    QApplication,
    QCheckBox,
    QComboBox,
    QCompleter,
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
    QSizePolicy,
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


def resolve_db_path() -> Path:
    base = app_data_dir()
    new_db = base / "easyhesab.db"
    old_db = base / "yadaksanj.db"
    if not new_db.exists() and old_db.exists():
        try:
            shutil.copy2(str(old_db), str(new_db))
        except OSError:
            return old_db
    return new_db


def esc_html(val: Any) -> str:
    return html.escape("" if val is None else str(val), quote=True)


DB_PATH = resolve_db_path()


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


def normalize_search_text(val: str) -> str:
    return (
        (val or "")
        .translate(_DIGIT_MAP)
        .replace("ي", "ی")
        .replace("ك", "ک")
        .replace("\u200c", " ")
        .strip()
        .lower()
    )


# ---------------- JALALI (SHAMSI) DATE CONVERSION (NO EXTERNAL DEPS) ----------------
def gregorian_to_jalali(gy: int, gm: int, gd: int) -> tuple[int, int, int]:
    g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
    gy2 = gy + 1 if gm > 2 else gy
    days = (
        355666
        + (365 * gy)
        + ((gy2 + 3) // 4)
        - ((gy2 + 99) // 100)
        + ((gy2 + 399) // 400)
        + gd
        + g_d_m[gm - 1]
    )
    jy = -1595 + (33 * (days // 12053))
    days %= 12053
    jy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        jy += (days - 1) // 365
        days = (days - 1) % 365
    if days < 186:
        jm = 1 + (days // 31)
        jd = 1 + (days % 31)
    else:
        jm = 7 + ((days - 186) // 30)
        jd = 1 + ((days - 186) % 30)
    return jy, jm, jd


def jalali_to_gregorian(jy: int, jm: int, jd: int) -> tuple[int, int, int]:
    jy += 1595
    days = (
        -355668
        + (365 * jy)
        + ((jy // 33) * 8)
        + (((jy % 33) + 3) // 4)
        + jd
        + ((jm - 1) * 31 if jm < 7 else ((jm - 7) * 30) + 186)
    )
    gy = 400 * (days // 146097)
    days %= 146097
    if days > 36524:
        days -= 1
        gy += 100 * (days // 36524)
        days %= 36524
        if days >= 365:
            days += 1
    gy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        gy += (days - 1) // 365
        days = (days - 1) % 365
    gd = days + 1
    sal_a = [
        0,
        31,
        29 if ((gy % 4 == 0 and gy % 100 != 0) or (gy % 400 == 0)) else 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ]
    gm = 0
    while gm < 13 and gd > sal_a[gm]:
        gd -= sal_a[gm]
        gm += 1
    return gy, gm, gd


def is_jalali_leap(jy: int) -> bool:
    gy, gm, gd = jalali_to_gregorian(jy, 12, 30)
    rj_y, rj_m, rj_d = gregorian_to_jalali(gy, gm, gd)
    return (rj_y, rj_m, rj_d) == (jy, 12, 30)


def parse_jalali_to_iso(text: str) -> str | None:
    clean = normalize_barcode(text).replace("-", "/").replace(".", "/").strip()
    parts = [p.strip() for p in clean.split("/") if p.strip()]
    if len(parts) != 3 or not all(p.isdigit() for p in parts):
        return None
    jy, jm, jd = int(parts[0]), int(parts[1]), int(parts[2])
    if jy < 1300 or jy > 1500 or jm < 1 or jm > 12 or jd < 1:
        return None
    max_d = 31 if jm <= 6 else (30 if jm <= 11 else (30 if is_jalali_leap(jy) else 29))
    if jd > max_d:
        return None
    gy, gm, gd = jalali_to_gregorian(jy, jm, jd)
    return f"{gy:04d}-{gm:02d}-{gd:02d}"


def to_jalali(iso_str: str | None) -> str:
    if not iso_str:
        return "—"
    s = str(iso_str).strip()
    if len(s) >= 10 and s[4] == "-" and s[7] == "-":
        try:
            gy, gm, gd = int(s[0:4]), int(s[5:7]), int(s[8:10])
            jy, jm, jd = gregorian_to_jalali(gy, gm, gd)
            return f"{jy:04d}/{jm:02d}/{jd:02d}"
        except ValueError:
            return s
    return s


def today_jalali() -> str:
    t = date.today()
    jy, jm, jd = gregorian_to_jalali(t.year, t.month, t.day)
    return f"{jy:04d}/{jm:02d}/{jd:02d}"


def jalali_year_now() -> int:
    t = date.today()
    return gregorian_to_jalali(t.year, t.month, t.day)[0]


def jalali_month_bounds(offset_months: int = 0) -> tuple[str, str]:
    """Return (start_iso, end_iso) for current or offset Jalali month."""
    t = date.today()
    jy, jm, _ = gregorian_to_jalali(t.year, t.month, t.day)
    total_m = (jy * 12 + (jm - 1)) + offset_months
    ty = total_m // 12
    tm = (total_m % 12) + 1
    if tm <= 6:
        days = 31
    elif tm <= 11:
        days = 30
    else:
        days = 30 if is_jalali_leap(ty) else 29
    sy, sm, sd = jalali_to_gregorian(ty, tm, 1)
    ey, em, ed = jalali_to_gregorian(ty, tm, days)
    return date(sy, sm, sd).isoformat(), date(ey, em, ed).isoformat()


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
    "بدون دسته‌بندی",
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
OUTGOING_PAYMENT_METHODS = ["نقدی", "کارت‌به‌کارت", "کارت بانکی (پوز فروشنده)", "چک", "نسیه", "ترکیبی"]
OUTGOING_SIMPLE_METHODS = ["نقدی", "کارت‌به‌کارت", "کارت بانکی (پوز فروشنده)", "چک"]
CHEQUE_STATUSES = ["در جریان", "وصول‌شده", "برگشتی", "خرج‌شده"]


class Database:
    def __init__(self, path: Path) -> None:
        self.path = path
        self.conn = sqlite3.connect(str(path))
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA busy_timeout = 5000;")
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
                account_id INTEGER,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                account_type TEXT NOT NULL DEFAULT 'صندوق نقدی',
                bank_name TEXT DEFAULT '',
                card_number TEXT DEFAULT '',
                iban TEXT DEFAULT '',
                opening_balance REAL NOT NULL DEFAULT 0,
                balance REAL NOT NULL DEFAULT 0,
                is_default INTEGER NOT NULL DEFAULT 0,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS treasury_tx (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
                tx_date TEXT NOT NULL,
                direction TEXT NOT NULL,
                category TEXT NOT NULL,
                amount REAL NOT NULL,
                balance_after REAL NOT NULL DEFAULT 0,
                ref_type TEXT DEFAULT '',
                ref_id INTEGER,
                description TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS stock_movements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                move_date TEXT NOT NULL,
                move_type TEXT NOT NULL,
                qty_change REAL NOT NULL,
                stock_before REAL NOT NULL,
                stock_after REAL NOT NULL,
                ref_number TEXT DEFAULT '',
                note TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS quotes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quote_number TEXT NOT NULL,
                quote_date TEXT NOT NULL,
                customer_id INTEGER,
                customer_name TEXT NOT NULL,
                customer_phone TEXT DEFAULT '',
                subtotal REAL NOT NULL DEFAULT 0,
                discount_amount REAL NOT NULL DEFAULT 0,
                tax_percent REAL NOT NULL DEFAULT 0,
                tax_amount REAL NOT NULL DEFAULT 0,
                total_amount REAL NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'باز',
                converted_sale_id INTEGER,
                notes TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS quote_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quote_id INTEGER NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
                product_id INTEGER,
                code TEXT NOT NULL,
                name TEXT NOT NULL,
                unit TEXT NOT NULL,
                quantity REAL NOT NULL,
                buy_price REAL NOT NULL,
                sale_price REAL NOT NULL,
                line_total REAL NOT NULL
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

        # Safe migrations for older database files
        def ensure_col(table: str, col: str, ddl: str) -> None:
            existing = {r[1] for r in cur.execute(f"PRAGMA table_info({table})").fetchall()}
            if col not in existing:
                cur.execute(f"ALTER TABLE {table} ADD COLUMN {col} {ddl}")

        ensure_col("products", "barcode", "TEXT DEFAULT ''")
        ensure_col("sales", "account_id", "INTEGER")
        ensure_col("sales", "returned_amount", "REAL NOT NULL DEFAULT 0")
        ensure_col("sales", "payment_details", "TEXT DEFAULT ''")
        ensure_col("purchases", "account_id", "INTEGER")
        ensure_col("purchases", "returned_amount", "REAL NOT NULL DEFAULT 0")
        ensure_col("purchases", "payment_details", "TEXT DEFAULT ''")
        ensure_col("expenses", "account_id", "INTEGER")
        ensure_col("payments", "account_id", "INTEGER")
        ensure_col("cheques", "account_id", "INTEGER")

        if not cur.execute("SELECT id FROM settings WHERE id = 1").fetchone():
            cur.execute("INSERT INTO settings (id) VALUES (1)")

        # Default cash & POS accounts if none exist
        if not cur.execute("SELECT COUNT(*) FROM accounts").fetchone()[0]:
            cur.execute(
                "INSERT INTO accounts (name, account_type, is_default, notes) VALUES (?, ?, 1, ?)",
                ("صندوق نقدی مغازه", "صندوق نقدی", "صندوق اصلی دریافت و پرداخت نقدی"),
            )
            cur.execute(
                "INSERT INTO accounts (name, account_type, is_default, notes) VALUES (?, ?, 0, ?)",
                ("دستگاه کارتخوان (POS)", "کارتخوان", "حساب متصل به کارتخوان فروشگاه"),
            )

        self.conn.commit()

    def list_accounts(self) -> list[sqlite3.Row]:
        return self.conn.execute("SELECT * FROM accounts ORDER BY is_default DESC, id ASC").fetchall()

    def default_account_id(self) -> int | None:
        r = self.conn.execute("SELECT id FROM accounts ORDER BY is_default DESC, id ASC LIMIT 1").fetchone()
        return int(r["id"]) if r else None

    def next_doc_number(self, table: str, col: str, prefix: str) -> str:
        allowed = {
            ("sales", "invoice_number"),
            ("purchases", "invoice_number"),
            ("quotes", "quote_number"),
        }
        if (table, col) not in allowed:
            raise ValueError(f"Unsupported doc sequence target: {table}.{col}")
        year_prefix = f"{prefix}-{jalali_year_now()}-"
        rows = self.conn.execute(
            f"SELECT {col} FROM {table} WHERE {col} LIKE ?",
            (f"{year_prefix}%",),
        ).fetchall()
        max_seq = 100
        for row in rows:
            val = str(row[0] or "")
            tail = val[len(year_prefix):]
            if tail.isdigit():
                max_seq = max(max_seq, int(tail))
        return f"{year_prefix}{max_seq + 1:04d}"

    def record_treasury(
        self,
        account_id: int | None,
        tx_date: str,
        direction: str,
        category: str,
        amount: float,
        ref_type: str = "",
        ref_id: int | None = None,
        description: str = "",
    ) -> None:
        amt = float(amount)
        if amt <= 0 or not account_id:
            return
        aid = int(account_id)
        row = self.conn.execute("SELECT balance FROM accounts WHERE id = ?", (aid,)).fetchone()
        if not row:
            return
        cur_bal = float(row["balance"])
        new_bal = cur_bal + amt if direction == "ورود" else cur_bal - amt
        self.conn.execute("UPDATE accounts SET balance = ? WHERE id = ?", (new_bal, aid))
        self.conn.execute(
            """INSERT INTO treasury_tx (account_id, tx_date, direction, category, amount, balance_after, ref_type, ref_id, description)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (aid, tx_date, direction, category, amt, new_bal, ref_type, ref_id, description),
        )

    def record_stock_move(
        self,
        product_id: int | None,
        move_date: str,
        move_type: str,
        qty_change: float,
        stock_before: float,
        stock_after: float,
        ref_number: str = "",
        note: str = "",
    ) -> None:
        if not product_id or qty_change == 0:
            return
        self.conn.execute(
            """INSERT INTO stock_movements (product_id, move_date, move_type, qty_change, stock_before, stock_after, ref_number, note)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (product_id, move_date, move_type, float(qty_change), float(stock_before), float(stock_after), ref_number, note),
        )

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
            "quote_items",
            "quotes",
            "stock_movements",
            "treasury_tx",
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
        cur.execute("UPDATE accounts SET balance = 0, opening_balance = 0")
        if cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='sqlite_sequence'").fetchone():
            cur.execute(
                """DELETE FROM sqlite_sequence WHERE name IN (
                    'quote_items','quotes','stock_movements','treasury_tx',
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
        acc_rows = self.list_accounts()
        cash_acc = next((a for a in acc_rows if "نقد" in (a["account_type"] or "")), None)
        pos_acc = next((a for a in acc_rows if "کارتخوان" in (a["account_type"] or "")), None)
        cash_id = int(cash_acc["id"]) if cash_acc else self.default_account_id()
        pos_id = int(pos_acc["id"]) if pos_acc else cash_id

        split_demo_parts = []
        if cash_id:
            split_demo_parts.append({"method": "نقدی", "account_id": cash_id, "amount": 2070000})
        if pos_id:
            split_demo_parts.append({"method": "کارتخوان", "account_id": pos_id, "amount": 3000000})
        split_demo_json = json.dumps({"parts": split_demo_parts}, ensure_ascii=False) if split_demo_parts else ""

        cur.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name, customer_phone,
                referrer_id, referrer_name, commission_type, commission_value, commission_amount,
                subtotal, discount_amount, tax_percent, tax_amount, total_amount, total_cost,
                gross_profit, net_profit, paid_amount, remaining_amount, payment_method, status, account_id, payment_details)
               VALUES (?, ?, 1, 'آقای مهدی کریمی', '09123456781', 1, 'استاد رضا محمدی', 'percent_sales', 5, 328500,
                6570000, 0, 0, 0, 6570000, 5250000, 1320000, 991500, 5070000, 1500000, 'ترکیبی', 'پرداخت جزئی', ?, ?)""",
            ("F-1405-0101", d10, pos_id or cash_id, split_demo_json),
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
        if cash_id:
            self.record_treasury(cash_id, d10, "ورود", "فروش کالا", 2070000, "sale", sid1, "فاکتور F-1405-0101 (نقدی) — آقای مهدی کریمی")
        if pos_id:
            self.record_treasury(pos_id, d10, "ورود", "فروش کالا", 3000000, "sale", sid1, "فاکتور F-1405-0101 (کارتخوان) — آقای مهدی کریمی")

        cur.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name,
                referrer_id, referrer_name, commission_type, commission_value, commission_amount,
                subtotal, total_amount, total_cost, gross_profit, net_profit, paid_amount, remaining_amount, payment_method, status, account_id)
               VALUES (?, ?, NULL, 'مشتری حضوری', 3, 'برق‌کار علی اکبری', 'fixed', 100000, 100000,
                1550000, 1550000, 1180000, 370000, 270000, 1550000, 0, 'نقدی', 'تسویه‌شده', ?)""",
            ("F-1405-0102", today, cash_id),
        )
        sid2 = cur.lastrowid
        cur.execute(
            """INSERT INTO sale_items (sale_id, product_id, code, name, unit, quantity, buy_price, sale_price, discount, line_total, line_profit)
               VALUES (?, 4, 'SP-NGK', 'شمع خودرو سوزنی ایریدیوم', 'دست', 1, 1180000, 1550000, 0, 1550000, 370000)""",
            (sid2,),
        )
        if cash_id:
            self.record_treasury(cash_id, today, "ورود", "فروش کالا", 1550000, "sale", sid2, "فاکتور F-1405-0102 — مشتری حضوری")

        demo_expenses = [
            ("قبض برق و اینترنت مغازه", "آب، برق، گاز و تلفن", 420000, d5, "کارت‌به‌کارت", cash_id, None, 0),
            ("پیک موتوری ارسال قطعه", "حمل‌ونقل و پیک", 185000, d2, "نقدی", cash_id, None, 0),
            ("پرداخت پورسانت معرف: استاد رضا محمدی", "پورسانت معرف", 200000, d5, "نقدی", cash_id, 1, 1),
        ]
        for etitle, ecat, eamt, edate, emeth, eacc, eref, ecomm in demo_expenses:
            cur.execute(
                """INSERT INTO expenses (title, category, amount, expense_date, payment_method, account_id, related_referrer_id, is_commission_payout)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (etitle, ecat, eamt, edate, emeth, eacc, eref, ecomm),
            )
            eid_demo = cur.lastrowid
            if eacc:
                self.record_treasury(eacc, edate, "خروج", ecat, eamt, "expense", eid_demo, etitle)

        cur.execute(
            """INSERT INTO cheques (cheque_type, cheque_number, sayad_id, bank_name, party_name, amount, due_date, status, account_id)
               VALUES ('دریافتی', '482910', '1002345678901234', 'بانک ملت', 'آقای مهدی کریمی', 1500000, ?, 'در جریان', ?)""",
            ((date.today() + timedelta(days=5)).isoformat(), cash_id),
        )
        cur.execute("UPDATE settings SET shop_name = 'Easy حساب — لوازم یدکی مرکزی', seeded = 1 WHERE id = 1")
        self.conn.commit()


# ---------------- DESIGN SYSTEM (THEME, ICONS & REUSABLE UI) ----------------
def _write_png_rgba(path: Path, width: int, height: int, rgba: bytes) -> None:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = b"".join(b"\x00" + rgba[y * width * 4 : (y + 1) * width * 4] for y in range(height))
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def _ensure_ui_assets() -> tuple[str, str]:
    """Generate crisp chevron-down and white checkmark PNGs without external files."""
    base = Path(tempfile.gettempdir()) / "easyhesab_ui"
    base.mkdir(parents=True, exist_ok=True)
    chev_path = base / "chevron_down.png"
    chk_path = base / "check_white.png"

    # 12x12 chevron down (#475569)
    w, h = 12, 12
    buf = bytearray(w * h * 4)
    pts = [(2, 4), (3, 5), (4, 6), (5, 7), (6, 7), (7, 6), (8, 5), (9, 4)]
    for x, y in pts:
        for dy in (0, 1):
            yy = y + dy
            if 0 <= yy < h:
                i = (yy * w + x) * 4
                buf[i : i + 4] = bytes((71, 85, 105, 255))
    _write_png_rgba(chev_path, w, h, bytes(buf))

    # 12x12 checkmark (white)
    cbuf = bytearray(w * h * 4)
    cpts = [(2, 6), (3, 7), (4, 8), (5, 7), (6, 6), (7, 5), (8, 4), (9, 3)]
    for x, y in cpts:
        for dy in (0, 1):
            yy = y + dy
            if 0 <= yy < h:
                i = (yy * w + x) * 4
                cbuf[i : i + 4] = bytes((255, 255, 255, 255))
    _write_png_rgba(chk_path, w, h, bytes(cbuf))

    return chev_path.as_posix(), chk_path.as_posix()


def pick_persian_font() -> str:
    families = set(QFontDatabase.families())
    for candidate in ("Vazirmatn", "IRANSansX", "IRANSans", "Yekan Bakh", "Dana", "Shabnam", "Sahel", "Segoe UI", "Tahoma"):
        if candidate in families:
            return candidate
    return "Tahoma"


def make_icon(name: str, color: str = "#cbd5e1", size: int = 18) -> QIcon:
    """Draw crisp geometric Lucide-style icons via QPainter (HiDPI safe, zero external assets)."""
    pm = QPixmap(size * 2, size * 2)
    pm.fill(Qt.GlobalColor.transparent)
    p = QPainter(pm)
    p.setRenderHint(QPainter.RenderHint.Antialiasing)
    p.scale(2.0, 2.0)
    pen = QPen(QColor(color), 1.6, Qt.PenStyle.SolidLine, Qt.PenCapStyle.RoundCap, Qt.PenJoinStyle.RoundJoin)
    p.setPen(pen)
    p.setBrush(Qt.BrushStyle.NoBrush)

    if name == "dashboard":
        p.drawRoundedRect(QRectF(2.5, 2.5, 5.5, 6.5), 1.2, 1.2)
        p.drawRoundedRect(QRectF(10, 2.5, 5.5, 4.0), 1.2, 1.2)
        p.drawRoundedRect(QRectF(10, 8.5, 5.5, 7.0), 1.2, 1.2)
        p.drawRoundedRect(QRectF(2.5, 11, 5.5, 4.5), 1.2, 1.2)
    elif name == "sales":
        p.drawRoundedRect(QRectF(3.5, 2.2, 11, 13.6), 1.6, 1.6)
        p.drawLine(6.2, 6, 11.8, 6)
        p.drawLine(6.2, 9, 11.8, 9)
        p.drawLine(6.2, 12, 9.6, 12)
    elif name == "inventory":
        p.drawRoundedRect(QRectF(2.8, 4.2, 12.4, 11), 1.4, 1.4)
        p.drawLine(2.8, 7.8, 15.2, 7.8)
        p.drawLine(6.8, 11, 11.2, 11)
    elif name == "purchases":
        p.drawRoundedRect(QRectF(2.2, 5.2, 9.2, 7.2), 1.2, 1.2)
        p.drawLine(11.4, 7.5, 14.5, 7.5)
        p.drawLine(14.5, 7.5, 15.8, 10)
        p.drawLine(15.8, 10, 15.8, 12.4)
        p.drawLine(11.4, 12.4, 15.8, 12.4)
        p.drawEllipse(QRectF(4.2, 12.4, 2.8, 2.8))
        p.drawEllipse(QRectF(11.8, 12.4, 2.8, 2.8))
    elif name == "expenses":
        p.drawRoundedRect(QRectF(2.5, 4.2, 13, 10), 1.8, 1.8)
        p.drawLine(2.5, 7.8, 15.5, 7.8)
        p.drawLine(11.2, 11.2, 13.2, 11.2)
    elif name == "customers":
        p.drawEllipse(QRectF(6.2, 3.0, 5.6, 5.6))
        p.drawArc(QRectF(3.0, 10.2, 12.0, 8.5), 20 * 16, 140 * 16)
    elif name == "cheques":
        p.drawRoundedRect(QRectF(2.2, 4.5, 13.6, 9.0), 1.5, 1.5)
        p.drawLine(5.0, 8.0, 13.0, 8.0)
        p.drawLine(5.0, 11.0, 9.2, 11.0)
    elif name == "reports":
        p.drawLine(3, 15, 15, 15)
        p.drawLine(5.2, 15, 5.2, 9.2)
        p.drawLine(9.0, 15, 9.0, 5.0)
        p.drawLine(12.8, 15, 12.8, 7.4)
    elif name == "referrers":
        p.drawEllipse(QRectF(5.2, 3.2, 4.6, 4.6))
        p.drawArc(QRectF(2.4, 10.0, 10.0, 7.4), 20 * 16, 140 * 16)
        p.drawLine(12.5, 7.2, 15.5, 7.2)
        p.drawLine(14.0, 5.7, 14.0, 8.7)
    elif name == "settings":
        p.drawEllipse(QRectF(6.2, 6.2, 5.6, 5.6))
        p.drawEllipse(QRectF(3.0, 3.0, 12.0, 12.0))
    elif name == "plus":
        p.drawLine(9, 3.8, 9, 14.2)
        p.drawLine(3.8, 9, 14.2, 9)
    elif name == "search":
        p.drawEllipse(QRectF(3.2, 3.2, 8.6, 8.6))
        p.drawLine(10.8, 10.8, 14.8, 14.8)
    elif name == "treasury":
        p.drawRoundedRect(QRectF(2.2, 4.0, 13.6, 10.5), 1.6, 1.6)
        p.drawLine(2.2, 7.6, 15.8, 7.6)
        p.drawEllipse(QRectF(10.8, 9.6, 2.8, 2.8))
    elif name == "kardex":
        p.drawRoundedRect(QRectF(3.0, 2.4, 12.0, 13.2), 1.4, 1.4)
        p.drawLine(5.8, 6.0, 12.2, 6.0)
        p.drawLine(5.8, 9.2, 12.2, 9.2)
        p.drawLine(5.8, 12.4, 9.5, 12.4)
    elif name == "brand":
        p.setBrush(QColor("#2563eb"))
        p.setPen(Qt.PenStyle.NoPen)
        p.drawRoundedRect(QRectF(0.5, 0.5, 17, 17), 4.5, 4.5)
        p.setPen(QPen(QColor("#ffffff"), 1.8, Qt.PenStyle.SolidLine, Qt.PenCapStyle.RoundCap, Qt.PenJoinStyle.RoundJoin))
        p.setBrush(Qt.BrushStyle.NoBrush)
        p.drawEllipse(QRectF(4.8, 4.8, 8.4, 8.4))
        p.drawLine(9, 9, 11.8, 6.2)
    p.end()
    return QIcon(pm)


def build_stylesheet(chev_url: str, chk_url: str) -> str:
    return f"""
QMainWindow, QDialog {{
    background-color: #f1f5f9;
    color: #0f172a;
    font-size: 13px;
}}
QWidget {{
    color: #0f172a;
    font-size: 13px;
}}
QLabel, QCheckBox {{
    background-color: transparent;
}}
QScrollArea, QScrollArea > QWidget > QWidget {{
    background-color: transparent;
    border: none;
}}
#Sidebar {{
    background-color: #0f172a;
    border-left: 1px solid #1e293b;
}}
#Sidebar QLabel {{
    background-color: transparent;
    color: #e2e8f0;
}}
#Sidebar QPushButton {{
    background-color: transparent;
    color: #cbd5e1;
    border: none;
    border-radius: 9px;
    padding: 10px 14px;
    text-align: right;
    font-size: 13px;
    font-weight: 500;
}}
#Sidebar QPushButton:hover {{
    background-color: #1e293b;
    color: #ffffff;
}}
#Sidebar QPushButton[active="true"] {{
    background-color: #1d4ed8;
    color: #ffffff;
    font-weight: 600;
}}
#SidebarDivider {{
    background-color: #1e293b;
    max-height: 1px;
    min-height: 1px;
}}
#SidebarUserCard {{
    background-color: #1e293b;
    border: 1px solid #334155;
    border-radius: 10px;
}}
#SidebarBrand {{
    background-color: transparent;
    border: none;
}}
#BrandIconBox {{
    background-color: #1d4ed8;
    border-radius: 10px;
    border: none;
}}
#FieldLabel {{
    background-color: transparent;
    color: #334155;
    font-size: 12px;
    font-weight: 600;
}}
#TopBar {{
    background-color: #ffffff;
    border-bottom: 1px solid #e2e8f0;
}}
#TopBar QLabel {{
    background-color: transparent;
    color: #0f172a;
}}
QFrame[card="true"] {{
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
}}
QFrame[panel="true"] {{
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
}}
#DialogHeader {{
    background-color: #ffffff;
    border-bottom: 1px solid #e2e8f0;
}}
#DialogBody {{
    background-color: #f8fafc;
}}
#DialogFooter {{
    background-color: #ffffff;
    border-top: 1px solid #e2e8f0;
}}
#SummaryBox {{
    background-color: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 10px;
}}
#BarcodeBar {{
    background-color: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 10px;
}}
#DangerCard {{
    background-color: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 12px;
}}
#InfoBanner {{
    background-color: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 12px;
}}
#TransparentWrap {{
    background-color: transparent;
    border: none;
}}
#PanelHeader {{
    background-color: transparent;
    border: none;
    border-bottom: 1px solid #f1f5f9;
}}
#PickWrap {{
    background-color: #ffffff;
    border: none;
    border-bottom: 1px solid #e2e8f0;
}}
#CommBox {{
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
}}
#CostHintBar {{
    background-color: #fffbeb;
    border: 1px solid #fde68a;
    border-radius: 8px;
}}
#SplitPayBox {{
    background-color: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
}}
#LoginBanner {{
    background-color: #0f172a;
    border: none;
}}
#LoginBody {{
    background-color: #ffffff;
    border: none;
}}
QPushButton {{
    background-color: #ffffff;
    color: #1e293b;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 7px 14px;
    font-size: 13px;
    font-weight: 500;
    min-height: 20px;
}}
QPushButton:hover {{
    background-color: #f8fafc;
    border-color: #94a3b8;
    color: #0f172a;
}}
QPushButton:pressed {{
    background-color: #e2e8f0;
}}
QPushButton:disabled {{
    background-color: #f1f5f9;
    color: #94a3b8;
    border-color: #e2e8f0;
}}
QPushButton[primary="true"] {{
    background-color: #1d4ed8;
    color: #ffffff;
    border: 1px solid #1d4ed8;
    border-radius: 8px;
    padding: 8px 18px;
    font-weight: 600;
}}
QPushButton[primary="true"]:hover {{
    background-color: #1e40af;
    border-color: #1e40af;
    color: #ffffff;
}}
QPushButton[primary="true"]:pressed {{
    background-color: #1e3a8a;
    border-color: #1e3a8a;
}}
QPushButton[primary="true"]:disabled {{
    background-color: #93c5fd;
    border-color: #93c5fd;
    color: #ffffff;
}}
QPushButton[secondary="true"] {{
    background-color: #ffffff;
    color: #1e293b;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 16px;
    font-weight: 600;
}}
QPushButton[secondary="true"]:hover {{
    background-color: #f1f5f9;
    border-color: #94a3b8;
    color: #0f172a;
}}
QPushButton[secondary="true"]:pressed {{
    background-color: #e2e8f0;
}}
QPushButton[danger="true"] {{
    background-color: #dc2626;
    color: #ffffff;
    border: 1px solid #dc2626;
    border-radius: 8px;
    padding: 8px 16px;
    font-weight: 600;
}}
QPushButton[danger="true"]:hover {{
    background-color: #b91c1c;
    border-color: #b91c1c;
}}
QPushButton[table_btn="true"] {{
    background-color: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;
    border-radius: 6px;
    padding: 3px 8px;
    font-size: 12px;
    font-weight: 600;
    min-height: 20px;
}}
QPushButton[table_btn="true"]:hover {{
    background-color: #dbeafe;
    border-color: #93c5fd;
    color: #1e40af;
}}
QPushButton[table_danger="true"] {{
    background-color: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
    border-radius: 6px;
    padding: 3px 8px;
    font-size: 12px;
    font-weight: 600;
    min-height: 20px;
}}
QPushButton[table_danger="true"]:hover {{
    background-color: #fee2e2;
    border-color: #fca5a5;
    color: #b91c1c;
}}
QPushButton[link="true"] {{
    background-color: transparent;
    color: #1d4ed8;
    border: none;
    padding: 2px 6px;
    font-size: 12px;
    font-weight: 600;
}}
QPushButton[link="true"]:hover {{
    color: #1e3a8a;
    background-color: #eff6ff;
    border-radius: 6px;
}}
QLineEdit, QComboBox, QSpinBox, QDoubleSpinBox, QTextEdit {{
    background-color: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 12px;
    color: #0f172a;
    selection-background-color: #dbeafe;
    selection-color: #0f172a;
    min-height: 20px;
}}
QLineEdit:hover, QComboBox:hover, QTextEdit:hover {{
    border-color: #94a3b8;
}}
QLineEdit:focus, QComboBox:focus, QSpinBox:focus, QDoubleSpinBox:focus, QTextEdit:focus {{
    border: 1.5px solid #1d4ed8;
    background-color: #ffffff;
}}
QComboBox {{
    padding-left: 28px;
}}
QComboBox::drop-down {{
    subcontrol-origin: padding;
    subcontrol-position: center left;
    width: 26px;
    border: none;
    background: transparent;
}}
QComboBox::down-arrow {{
    image: url({chev_url});
    width: 12px;
    height: 12px;
}}
QComboBox QAbstractItemView, QListView {{
    background-color: #ffffff;
    color: #0f172a;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 4px;
    selection-background-color: #dbeafe;
    selection-color: #1e40af;
    outline: none;
}}
QComboBox QAbstractItemView::item, QListView::item {{
    padding: 7px 10px;
    border-radius: 6px;
    min-height: 22px;
}}
QCheckBox {{
    spacing: 8px;
    color: #334155;
    font-size: 12px;
    font-weight: 500;
}}
QCheckBox::indicator {{
    width: 17px;
    height: 17px;
    border-radius: 5px;
    border: 1.5px solid #94a3b8;
    background-color: #ffffff;
}}
QCheckBox::indicator:hover {{
    border-color: #1d4ed8;
}}
QCheckBox::indicator:checked {{
    background-color: #1d4ed8;
    border-color: #1d4ed8;
    image: url({chk_url});
}}
QTableWidget {{
    background-color: #ffffff;
    border: none;
    gridline-color: transparent;
    selection-background-color: #eff6ff;
    selection-color: #0f172a;
    outline: none;
    font-size: 13px;
}}
QTableWidget::item {{
    padding: 6px 12px;
    border-bottom: 1px solid #f1f5f9;
}}
QTableWidget::item:hover {{
    background-color: #f8fafc;
}}
QTableWidget::item:selected {{
    background-color: #eff6ff;
    color: #0f172a;
}}
QTableCornerButton::section {{
    background-color: #f8fafc;
    border: none;
    border-bottom: 1px solid #e2e8f0;
}}
QHeaderView::section {{
    background-color: #f8fafc;
    color: #64748b;
    font-size: 12px;
    font-weight: 600;
    border: none;
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 12px;
}}
QScrollBar:vertical {{
    background: transparent;
    width: 9px;
    margin: 2px;
}}
QScrollBar::handle:vertical {{
    background: #cbd5e1;
    border-radius: 4px;
    min-height: 28px;
}}
QScrollBar::handle:vertical:hover {{
    background: #94a3b8;
}}
QScrollBar::add-line:vertical, QScrollBar::sub-line:vertical,
QScrollBar::add-page:vertical, QScrollBar::sub-page:vertical {{
    background: none;
    height: 0;
}}
QScrollBar:horizontal {{
    background: transparent;
    height: 9px;
    margin: 2px;
}}
QScrollBar::handle:horizontal {{
    background: #cbd5e1;
    border-radius: 4px;
    min-width: 28px;
}}
QScrollBar::add-line:horizontal, QScrollBar::sub-line:horizontal,
QScrollBar::add-page:horizontal, QScrollBar::sub-page:horizontal {{
    background: none;
    width: 0;
}}
QMessageBox {{
    background-color: #ffffff;
}}
QMessageBox QLabel {{
    color: #0f172a;
    font-size: 13px;
    min-width: 280px;
}}
QMessageBox QPushButton {{
    background-color: #1d4ed8;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    padding: 7px 18px;
    min-width: 80px;
    font-weight: 600;
}}
QMessageBox QPushButton:hover {{
    background-color: #1e40af;
}}
QToolTip {{
    background-color: #0f172a;
    color: #f8fafc;
    border: none;
    border-radius: 6px;
    padding: 6px 10px;
    font-size: 12px;
}}
QTabWidget::pane {{
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    background-color: #ffffff;
    top: -1px;
}}
QTabBar::tab {{
    background-color: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    border-bottom: none;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
    padding: 9px 16px;
    margin-left: 4px;
    font-size: 12px;
    font-weight: 600;
}}
QTabBar::tab:hover {{
    background-color: #e2e8f0;
    color: #0f172a;
}}
QTabBar::tab:selected {{
    background-color: #ffffff;
    color: #1d4ed8;
    border-color: #e2e8f0;
}}
QPushButton[chip="true"] {{
    background-color: #f8fafc;
    color: #334155;
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 500;
}}
QPushButton[chip="true"]:hover {{
    background-color: #eff6ff;
    border-color: #93c5fd;
    color: #1d4ed8;
}}
QPushButton[chip="true"][active="true"] {{
    background-color: #1d4ed8;
    border-color: #1d4ed8;
    color: #ffffff;
    font-weight: 600;
}}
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


class JalaliDateEdit(QWidget):
    """Jalali (Shamsi) date input storing/returning ISO YYYY-MM-DD for accurate DB sorting."""
    dateChanged = Signal(str)

    def __init__(self, iso_initial: str | None = None, parent: QWidget | None = None) -> None:
        super().__init__(parent)
        lay = QHBoxLayout(self)
        lay.setContentsMargins(0, 0, 0, 0)
        lay.setSpacing(6)

        self.edit = QLineEdit()
        self.edit.setPlaceholderText("1405/01/01")
        self.edit.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.edit.setLayoutDirection(Qt.LayoutDirection.LeftToRight)
        self.edit.setStyleSheet("font-weight: 600;")
        lay.addWidget(self.edit, 1)

        self.btn_today = QPushButton("امروز")
        style_button(self.btn_today, "secondary", min_h=34)
        self.btn_today.setFixedWidth(56)
        self.btn_today.clicked.connect(lambda: self.set_iso_date(date.today().isoformat()))
        lay.addWidget(self.btn_today)

        self._last_valid_iso = iso_initial or date.today().isoformat()
        self.set_iso_date(self._last_valid_iso)
        self.edit.textEdited.connect(self._on_edited)
        self.edit.editingFinished.connect(self._on_finish)

    def _on_edited(self, text: str) -> None:
        iso = parse_jalali_to_iso(text)
        if iso:
            self._last_valid_iso = iso
            self.edit.setStyleSheet("font-weight: 600;")
            self.dateChanged.emit(iso)
        else:
            self.edit.setStyleSheet("font-weight: 600; border: 1px solid #f59e0b;")

    def _on_finish(self) -> None:
        iso = parse_jalali_to_iso(self.edit.text())
        if iso:
            self.set_iso_date(iso)
        else:
            self.set_iso_date(self._last_valid_iso)

    def iso_date(self) -> str:
        return parse_jalali_to_iso(self.edit.text()) or self._last_valid_iso

    def set_iso_date(self, iso: str) -> None:
        self._last_valid_iso = iso or date.today().isoformat()
        self.edit.setText(to_jalali(self._last_valid_iso))
        self.edit.setStyleSheet("font-weight: 600;")
        self.dateChanged.emit(self._last_valid_iso)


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


_BTN_ROLES = ("primary", "secondary", "danger", "table_btn", "table_danger", "link", "chip")


def repolish(widget: QWidget) -> None:
    widget.style().unpolish(widget)
    widget.style().polish(widget)
    widget.update()


def style_button(btn: QPushButton, kind: str = "secondary", min_h: int = 36, expand_x: bool = False) -> QPushButton:
    for prop in _BTN_ROLES:
        btn.setProperty(prop, None)
    if kind:
        btn.setProperty(kind, "true")
    btn.setAutoDefault(False)
    btn.setDefault(False)
    btn.setCursor(Qt.CursorShape.PointingHandCursor)
    if min_h > 0:
        btn.setMinimumHeight(min_h)
    btn.setSizePolicy(
        QSizePolicy.Policy.Minimum if expand_x else QSizePolicy.Policy.Fixed,
        QSizePolicy.Policy.Fixed,
    )
    repolish(btn)
    return btn


def repolish_buttons(root: QWidget) -> None:
    for btn in root.findChildren(QPushButton):
        if btn.property("nav_title") is not None:
            continue
        for prop in _BTN_ROLES:
            val = btn.property(prop)
            if val is True:
                btn.setProperty(prop, "true")
            elif val is False:
                btn.setProperty(prop, None)
        btn.setAutoDefault(False)
        btn.setDefault(False)
        btn.setCursor(Qt.CursorShape.PointingHandCursor)
        repolish(btn)


def fit_window_to_screen(win: QWidget, pref_w: int, pref_h: int, min_w: int = 460, min_h: int = 340) -> None:
    screen = QApplication.primaryScreen()
    if screen is None:
        win.resize(pref_w, pref_h)
        return
    avail = screen.availableGeometry()
    max_w = max(min_w, avail.width() - 36)
    max_h = max(min_h, avail.height() - 36)
    w = min(pref_w, max_w)
    h = min(pref_h, max_h)
    if win.minimumWidth() > max_w:
        win.setMinimumWidth(max_w)
    if win.minimumHeight() > max_h:
        win.setMinimumHeight(max_h)
    win.resize(w, h)


def style_dialog_buttons(ok_btn: QPushButton, cancel_btn: QPushButton) -> None:
    style_button(ok_btn, "primary", min_h=38)
    ok_btn.setMinimumWidth(120)
    style_button(cancel_btn, "secondary", min_h=38)
    cancel_btn.setMinimumWidth(96)


def make_field(label_text: str, widget: QWidget, hint: str = "") -> QWidget:
    wrap = QWidget()
    wrap.setObjectName("TransparentWrap")
    lay = QVBoxLayout(wrap)
    lay.setContentsMargins(0, 0, 0, 0)
    lay.setSpacing(6)
    lbl = QLabel(label_text)
    lbl.setObjectName("FieldLabel")
    lay.addWidget(lbl)
    lay.addWidget(widget)
    if hint:
        h = QLabel(hint)
        h.setStyleSheet("color: #64748b; font-size: 11px; background: transparent;")
        h.setWordWrap(True)
        lay.addWidget(h)
    return wrap


class DialogShell(QDialog):
    """Consistent header / scrollable body / footer dialog shell."""

    def __init__(
        self,
        title: str,
        subtitle: str = "",
        parent: QWidget | None = None,
        width: int = 560,
        ok_text: str = "ثبت",
        cancel_text: str = "انصراف",
        ok_danger: bool = False,
    ) -> None:
        super().__init__(parent)
        self.setWindowTitle(title)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        self._pref_width = width
        fit_window_to_screen(self, width, min(720, max(360, self.sizeHint().height())), min_w=min(420, width))

        outer = QVBoxLayout(self)
        outer.setContentsMargins(0, 0, 0, 0)
        outer.setSpacing(0)

        header = QFrame()
        header.setObjectName("DialogHeader")
        h_lay = QVBoxLayout(header)
        h_lay.setContentsMargins(24, 18, 24, 16)
        h_lay.setSpacing(4)
        t_lbl = QLabel(title)
        t_lbl.setStyleSheet("font-size: 16px; font-weight: 700; color: #0f172a; background: transparent;")
        h_lay.addWidget(t_lbl)
        if subtitle:
            s_lbl = QLabel(subtitle)
            s_lbl.setStyleSheet("font-size: 12px; color: #64748b; background: transparent;")
            s_lbl.setWordWrap(True)
            h_lay.addWidget(s_lbl)
        outer.addWidget(header)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.Shape.NoFrame)
        body = QWidget()
        body.setObjectName("DialogBody")
        self.body_layout = QVBoxLayout(body)
        self.body_layout.setContentsMargins(24, 20, 24, 20)
        self.body_layout.setSpacing(14)
        scroll.setWidget(body)
        outer.addWidget(scroll, 1)

        footer = QFrame()
        footer.setObjectName("DialogFooter")
        f_lay = QHBoxLayout(footer)
        f_lay.setContentsMargins(24, 14, 24, 14)
        f_lay.setSpacing(10)
        self.footer_extra_layout = QHBoxLayout()
        f_lay.addLayout(self.footer_extra_layout)
        f_lay.addStretch()
        self.cancel_btn = QPushButton(cancel_text)
        self.ok_btn = QPushButton(ok_text)
        self.cancel_btn.clicked.connect(self.reject)
        f_lay.addWidget(self.cancel_btn)
        f_lay.addWidget(self.ok_btn)
        outer.addWidget(footer)
        style_dialog_buttons(self.ok_btn, self.cancel_btn)
        if ok_danger:
            style_button(self.ok_btn, "danger", min_h=38)
            self.ok_btn.setMinimumWidth(120)

    def add_field(self, label: str, widget: QWidget, hint: str = "") -> None:
        self.body_layout.addWidget(make_field(label, widget, hint))

    def add_two_col(
        self,
        first: tuple[str, QWidget],
        second: tuple[str, QWidget],
    ) -> None:
        row = QHBoxLayout()
        row.setSpacing(14)
        row.addWidget(make_field(first[0], first[1]), 1)
        row.addWidget(make_field(second[0], second[1]), 1)
        self.body_layout.addLayout(row)

    def add_widget(self, widget: QWidget) -> None:
        self.body_layout.addWidget(widget)

    def finalize_height(self, max_h: int = 720) -> None:
        self.body_layout.addStretch()
        hint_h = self.sizeHint().height()
        target_h = min(max_h, max(320, hint_h + 48))
        fit_window_to_screen(self, self._pref_width, target_h, min_w=min(420, self._pref_width), min_h=300)
        repolish_buttons(self)


def make_card(title: str, value: str, subtitle: str = "", value_color: str = "#0f172a") -> QFrame:
    frame = QFrame()
    frame.setProperty("card", True)
    lay = QVBoxLayout(frame)
    lay.setContentsMargins(20, 18, 20, 18)
    lay.setSpacing(6)
    lbl_t = QLabel(title)
    lbl_t.setStyleSheet("color: #64748b; font-size: 12px; font-weight: 500; border: none; background: transparent;")
    lbl_v = QLabel(value)
    lbl_v.setStyleSheet(f"color: {value_color}; font-size: 20px; font-weight: 700; border: none; background: transparent;")
    lay.addWidget(lbl_t)
    lay.addWidget(lbl_v)
    if subtitle:
        lbl_s = QLabel(subtitle)
        lbl_s.setStyleSheet("color: #64748b; font-size: 11px; border: none; background: transparent;")
        lbl_s.setWordWrap(True)
        lay.addWidget(lbl_s)
    return frame


def make_page_header(
    title: str,
    subtitle: str = "",
    right_widgets: list[QWidget] | None = None,
) -> QHBoxLayout:
    row = QHBoxLayout()
    row.setSpacing(12)
    info = QVBoxLayout()
    info.setSpacing(2)
    t_lbl = QLabel(title)
    t_lbl.setStyleSheet("font-size: 18px; font-weight: 700; color: #0f172a; background: transparent;")
    info.addWidget(t_lbl)
    if subtitle:
        s_lbl = QLabel(subtitle)
        s_lbl.setStyleSheet("font-size: 12px; color: #64748b; background: transparent;")
        info.addWidget(s_lbl)
    row.addLayout(info)
    row.addStretch()
    if right_widgets:
        for w in right_widgets:
            row.addWidget(w)
    return row


def make_panel(
    title: str = "",
    subtitle: str = "",
    link_text: str = "",
    on_link: Callable[[], None] | None = None,
    content_margins: tuple[int, int, int, int] = (0, 0, 0, 0),
) -> tuple[QFrame, QVBoxLayout]:
    frame = QFrame()
    frame.setProperty("panel", True)
    outer = QVBoxLayout(frame)
    outer.setContentsMargins(0, 0, 0, 0)
    outer.setSpacing(0)
    if title or link_text:
        head = QFrame()
        head.setObjectName("PanelHeader")
        h_lay = QHBoxLayout(head)
        h_lay.setContentsMargins(18, 14, 18, 12)
        h_lay.setSpacing(8)
        t_box = QVBoxLayout()
        t_box.setSpacing(2)
        if title:
            lbl = QLabel(title)
            lbl.setStyleSheet("font-size: 14px; font-weight: 700; color: #0f172a; border: none; background: transparent;")
            t_box.addWidget(lbl)
        if subtitle:
            sub = QLabel(subtitle)
            sub.setStyleSheet("font-size: 11px; color: #64748b; border: none; background: transparent;")
            t_box.addWidget(sub)
        h_lay.addLayout(t_box)
        h_lay.addStretch()
        if link_text and on_link:
            lnk = QPushButton(link_text)
            style_button(lnk, "link", min_h=0)
            lnk.clicked.connect(lambda _checked=False, fn=on_link: fn())
            h_lay.addWidget(lnk)
        outer.addWidget(head)
    inner = QVBoxLayout()
    inner.setContentsMargins(*content_margins)
    inner.setSpacing(0)
    outer.addLayout(inner, 1)
    return frame, inner


def make_empty_state(
    title: str,
    subtitle: str = "",
    btn_text: str = "",
    on_click: Callable[[], None] | None = None,
) -> QWidget:
    wrap = QWidget()
    wrap.setObjectName("TransparentWrap")
    lay = QVBoxLayout(wrap)
    lay.setContentsMargins(24, 48, 24, 48)
    lay.setSpacing(8)
    lay.setAlignment(Qt.AlignmentFlag.AlignCenter)
    t = QLabel(title)
    t.setAlignment(Qt.AlignmentFlag.AlignCenter)
    t.setStyleSheet("font-size: 14px; font-weight: 600; color: #334155; background: transparent;")
    lay.addWidget(t)
    if subtitle:
        s = QLabel(subtitle)
        s.setAlignment(Qt.AlignmentFlag.AlignCenter)
        s.setWordWrap(True)
        s.setStyleSheet("font-size: 12px; color: #64748b; background: transparent;")
        lay.addWidget(s)
    if btn_text and on_click:
        b = QPushButton(btn_text)
        style_button(b, "primary", min_h=38)
        b.setStyleSheet(
            "QPushButton { background-color: #1d4ed8; color: #ffffff; border: 1px solid #1d4ed8; "
            "border-radius: 8px; padding: 8px 18px; font-size: 13px; font-weight: 600; }"
            "QPushButton:hover { background-color: #1e40af; border-color: #1e40af; color: #ffffff; }"
            "QPushButton:pressed { background-color: #1e3a8a; border-color: #1e3a8a; color: #ffffff; }"
        )
        b.clicked.connect(lambda _checked=False, fn=on_click: fn())
        b_row = QHBoxLayout()
        b_row.addStretch()
        b_row.addWidget(b)
        b_row.addStretch()
        lay.addSpacing(8)
        lay.addLayout(b_row)
    return wrap


def make_row_actions(items: list[tuple[str, str, Callable[[], None]]]) -> QWidget:
    """items: list of (label, kind['default'|'danger'], callback)."""
    wrap = QWidget()
    wrap.setObjectName("TransparentWrap")
    lay = QHBoxLayout(wrap)
    lay.setContentsMargins(6, 4, 6, 4)
    lay.setSpacing(6)
    lay.setAlignment(Qt.AlignmentFlag.AlignCenter)
    for label, kind, cb in items:
        btn = QPushButton(label)
        style_button(btn, "table_danger" if kind == "danger" else "table_btn", min_h=0)
        btn.setFixedHeight(28)
        btn.clicked.connect(lambda _checked=False, fn=cb: fn())
        lay.addWidget(btn)
    return wrap


def setup_searchable_combo(combo: QComboBox, placeholder: str = "") -> QCompleter:
    combo.setEditable(True)
    combo.setInsertPolicy(QComboBox.InsertPolicy.NoInsert)
    combo.setSizeAdjustPolicy(QComboBox.SizeAdjustPolicy.AdjustToMinimumContentsLengthWithIcon)
    combo.setMinimumContentsLength(14)
    combo.setMinimumWidth(180)
    combo.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
    combo.setMaxVisibleItems(12)
    comp = QCompleter(combo.model(), combo)
    comp.setFilterMode(Qt.MatchFlag.MatchContains)
    comp.setCaseSensitivity(Qt.CaseSensitivity.CaseInsensitive)
    comp.setCompletionMode(QCompleter.CompletionMode.PopupCompletion)
    comp.setMaxVisibleItems(12)
    popup = comp.popup()
    if popup:
        popup.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
        screen = QApplication.primaryScreen()
        avail_w = screen.availableGeometry().width() if screen else 1280
        popup_min_w = min(560, max(280, int(avail_w * 0.42)))
        popup.setMinimumWidth(popup_min_w)
        popup.setWordWrap(True)
        popup.setUniformItemSizes(False)
        popup.setStyleSheet(
            "QListView { background-color: #ffffff; color: #0f172a; border: 1px solid #93c5fd; "
            "border-radius: 8px; padding: 4px; outline: none; }"
            "QListView::item { padding: 7px 10px; border-radius: 6px; min-height: 24px; }"
            "QListView::item:selected { background-color: #dbeafe; color: #1e40af; }"
            "QListView::item:hover { background-color: #eff6ff; }"
        )
    combo.setCompleter(comp)
    le = combo.lineEdit()
    if le:
        if placeholder:
            le.setPlaceholderText(placeholder)
        le.setClearButtonEnabled(True)
    return comp


def make_status_item(text: str, tone: str = "neutral") -> QTableWidgetItem:
    item = QTableWidgetItem(text)
    item.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
    color_map = {
        "ok": "#059669",
        "warn": "#d97706",
        "danger": "#dc2626",
        "accent": "#1d4ed8",
        "neutral": "#475569",
    }
    item.setForeground(QColor(color_map.get(tone, "#475569")))
    f = item.font()
    f.setBold(tone in ("ok", "warn", "danger", "accent"))
    item.setFont(f)
    return item


def wrap_scroll(content: QWidget) -> QScrollArea:
    scroll = QScrollArea()
    scroll.setWidgetResizable(True)
    scroll.setFrameShape(QFrame.Shape.NoFrame)
    scroll.setWidget(content)
    return scroll


def style_table(table: QTableWidget) -> None:
    table.setAlternatingRowColors(False)
    table.setShowGrid(False)
    table.setSelectionBehavior(QTableWidget.SelectionBehavior.SelectRows)
    table.setSelectionMode(QAbstractItemView.SelectionMode.SingleSelection)
    table.setEditTriggers(QTableWidget.EditTrigger.NoEditTriggers)
    table.setFocusPolicy(Qt.FocusPolicy.NoFocus)
    table.setFrameShape(QFrame.Shape.NoFrame)
    table.setWordWrap(True)
    table.setTextElideMode(Qt.TextElideMode.ElideNone)
    table.verticalHeader().setVisible(False)
    table.verticalHeader().setMinimumSectionSize(46)
    table.verticalHeader().setDefaultSectionSize(46)
    table.horizontalHeader().setFixedHeight(42)
    table.horizontalHeader().setStretchLastSection(False)
    table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)
    table.horizontalHeader().setDefaultAlignment(Qt.AlignmentFlag.AlignCenter)


def configure_table_columns(
    table: QTableWidget,
    stretch_cols: list[int],
    resize_cols: list[int] | None = None,
    fixed_cols: dict[int, int] | None = None,
) -> None:
    hdr = table.horizontalHeader()
    hdr.setMinimumSectionSize(42)
    for col in resize_cols or []:
        hdr.setSectionResizeMode(col, QHeaderView.ResizeMode.ResizeToContents)
    for col in stretch_cols:
        hdr.setSectionResizeMode(col, QHeaderView.ResizeMode.Stretch)
    for col, w in (fixed_cols or {}).items():
        hdr.setSectionResizeMode(col, QHeaderView.ResizeMode.Fixed)
        table.setColumnWidth(col, w)
    table.verticalHeader().setSectionResizeMode(QHeaderView.ResizeMode.ResizeToContents)


def _excel_col_letter(idx: int) -> str:
    """0-based column index -> Excel column letters (0='A', 25='Z', 26='AA')."""
    out = ""
    n = idx + 1
    while n > 0:
        n, rem = divmod(n - 1, 26)
        out = chr(65 + rem) + out
    return out


def _excel_clean_text(val: Any) -> str:
    s = "" if val is None else str(val)
    # Strip illegal XML 1.0 control characters
    s = "".join(ch for ch in s if ch in ("\t", "\n", "\r") or ord(ch) >= 0x20)
    return xml_escape(s, {'"': "&quot;"})


def _excel_safe_sheet_name(name: str, used: set[str]) -> str:
    bad = set(r'\/?*[]:')
    cleaned = "".join("_" if ch in bad else ch for ch in (name or "گزارش")).strip(" '")
    cleaned = (cleaned or "گزارش")[:31]
    candidate = cleaned
    n = 2
    while candidate in used:
        suffix = f" ({n})"
        candidate = cleaned[: 31 - len(suffix)] + suffix
        n += 1
    used.add(candidate)
    return candidate


def _excel_visual_len(val: Any, is_money: bool = False) -> int:
    if val is None:
        return 0
    if isinstance(val, (int, float)) and not isinstance(val, bool):
        txt = f"{val:,.0f}" if is_money else f"{val:g}"
        return len(txt)
    s = str(val)
    return max((len(line) for line in s.splitlines()), default=0)


def _excel_cell_xml(ref: str, val: Any, style_id: int, is_num: bool = False) -> str:
    if val is None or val == "":
        return f'<c r="{ref}" s="{style_id}"/>'
    if is_num and isinstance(val, (int, float)) and not isinstance(val, bool):
        return f'<c r="{ref}" s="{style_id}"><v>{val}</v></c>'
    esc = _excel_clean_text(val)
    return f'<c r="{ref}" s="{style_id}" t="inlineStr"><is><t xml:space="preserve">{esc}</t></is></c>'


def _build_excel_styles_xml() -> str:
    # Vazirmatn font (charset 178 for Arabic/Persian Windows rendering)
    def fnt(size: int, color: str, bold: bool = False, italic: bool = False) -> str:
        b = "<b/>" if bold else ""
        it = "<i/>" if italic else ""
        return (
            f"<font>{b}{it}"
            f'<sz val="{size}"/>'
            f'<color rgb="FF{color}"/>'
            f'<name val="Vazirmatn"/>'
            f'<family val="2"/>'
            f'<charset val="178"/>'
            f"</font>"
        )

    def solid_fill(rgb: str) -> str:
        return f'<fill><patternFill patternType="solid"><fgColor rgb="FF{rgb}"/><bgColor indexed="64"/></patternFill></fill>'

    fonts = [
        fnt(10, "0F172A"),                   # 0: body
        fnt(15, "FFFFFF", bold=True),        # 1: title banner
        fnt(10, "CBD5E1"),                   # 2: subtitle banner
        fnt(11, "FFFFFF", bold=True),        # 3: header
        fnt(10, "0F172A", bold=True),        # 4: summary/bold
        fnt(10, "059669", bold=True),        # 5: profit
        fnt(10, "DC2626", bold=True),        # 6: loss
        fnt(10, "1D4ED8", bold=True),        # 7: accent
        fnt(10, "64748B", italic=True),      # 8: empty state
    ]
    fills = [
        '<fill><patternFill patternType="none"/></fill>',      # 0: none (required)
        '<fill><patternFill patternType="gray125"/></fill>',   # 1: gray125 (required)
        solid_fill("0F172A"),                                  # 2: dark slate banner
        solid_fill("1D4ED8"),                                  # 3: cobalt header
        solid_fill("FFFFFF"),                                  # 4: white row
        solid_fill("F8FAFC"),                                  # 5: zebra row
        solid_fill("EFF6FF"),                                  # 6: summary row
        solid_fill("ECFDF5"),                                  # 7: profit row
        solid_fill("FEF2F2"),                                  # 8: loss row
    ]
    borders = [
        "<border><left/><right/><top/><bottom/><diagonal/></border>",
        (
            "<border>"
            '<left style="thin"><color rgb="FFCBD5E1"/></left>'
            '<right style="thin"><color rgb="FFCBD5E1"/></right>'
            '<top style="thin"><color rgb="FFCBD5E1"/></top>'
            '<bottom style="thin"><color rgb="FFCBD5E1"/></bottom>'
            "<diagonal/></border>"
        ),
        (
            "<border>"
            '<left style="thin"><color rgb="FF94A3B8"/></left>'
            '<right style="thin"><color rgb="FF94A3B8"/></right>'
            '<top style="medium"><color rgb="FF1D4ED8"/></top>'
            '<bottom style="thin"><color rgb="FF94A3B8"/></bottom>'
            "<diagonal/></border>"
        ),
        (
            "<border>"
            "<left/><right/><top/>"
            '<bottom style="thin"><color rgb="FF1E293B"/></bottom>'
            "<diagonal/></border>"
        ),
    ]

    def xf(
        font_id: int,
        fill_id: int,
        border_id: int,
        horiz: str,
        num_fmt: int = 0,
        reading_order: int = 2,
        wrap: bool = True,
        indent: int = 0,
    ) -> str:
        wt = ' wrapText="1"' if wrap else ""
        ind = f' indent="{indent}"' if indent else ""
        af = ' applyFont="1"'
        afl = ' applyFill="1"' if fill_id else ""
        ab = ' applyBorder="1"' if border_id else ""
        anf = ' applyNumberFormat="1"' if num_fmt else ""
        return (
            f'<xf numFmtId="{num_fmt}" fontId="{font_id}" fillId="{fill_id}" borderId="{border_id}" xfId="0"'
            f"{anf}{af}{afl}{ab} applyAlignment=\"1\">"
            f'<alignment horizontal="{horiz}" vertical="center" readingOrder="{reading_order}"{wt}{ind}/>'
            f"</xf>"
        )

    xfs = [
        xf(0, 0, 0, "right", 0, 2, True),            # 0: default
        xf(1, 2, 3, "right", 0, 2, True, 1),         # 1: title banner
        xf(2, 2, 3, "right", 0, 2, True, 1),         # 2: subtitle banner
        xf(3, 3, 1, "center", 0, 2, True),           # 3: header
        xf(0, 4, 1, "right", 0, 2, True, 1),         # 4: body text even
        xf(0, 5, 1, "right", 0, 2, True, 1),         # 5: body text odd
        xf(0, 4, 1, "center", 164, 1, False),        # 6: body num even
        xf(0, 5, 1, "center", 164, 1, False),        # 7: body num odd
        xf(4, 6, 2, "right", 0, 2, True, 1),         # 8: summary text
        xf(4, 6, 2, "center", 164, 1, False),        # 9: summary num
        xf(5, 7, 2, "right", 0, 2, True, 1),         # 10: profit text
        xf(5, 7, 2, "center", 164, 1, False),        # 11: profit num
        xf(6, 8, 2, "right", 0, 2, True, 1),         # 12: loss text
        xf(6, 8, 2, "center", 164, 1, False),        # 13: loss num
        xf(8, 4, 1, "center", 0, 2, True),           # 14: empty message
        xf(0, 4, 1, "center", 0, 2, True),           # 15: body center even
        xf(0, 5, 1, "center", 0, 2, True),           # 16: body center odd
        xf(5, 4, 1, "center", 0, 2, True),           # 17: status ok even
        xf(5, 5, 1, "center", 0, 2, True),           # 18: status ok odd
        xf(6, 4, 1, "center", 0, 2, True),           # 19: status danger even
        xf(6, 5, 1, "center", 0, 2, True),           # 20: status danger odd
    ]

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0;-#,##0;0"/></numFmts>'
        f'<fonts count="{len(fonts)}">{"".join(fonts)}</fonts>'
        f'<fills count="{len(fills)}">{"".join(fills)}</fills>'
        f'<borders count="{len(borders)}">{"".join(borders)}</borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        f'<cellXfs count="{len(xfs)}">{"".join(xfs)}</cellXfs>'
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
        '<dxfs count="0"/>'
        "</styleSheet>"
    )


def _build_worksheet_xml(sheet: dict[str, Any], is_first: bool = False) -> str:
    title = sheet.get("title", "گزارش Easy حساب")
    subtitle = sheet.get("subtitle", f"تاریخ صدور: {today_jalali()}")
    headers: list[str] = sheet.get("headers", [])
    rows: list[list[Any]] = sheet.get("rows", [])
    summary_row: list[Any] | None = sheet.get("summary_row")
    money_cols: set[int] = set(sheet.get("money_cols") or [])
    center_cols: set[int] = set(sheet.get("center_cols") or [])
    highlight_last: str | None = sheet.get("highlight_last_tone")  # "ok" | "danger" | "summary"

    num_cols = max(len(headers), max((len(r) for r in rows), default=0), 1)
    last_col = _excel_col_letter(num_cols - 1)

    # Calculate comfortable column widths so Excel never shows ###
    col_widths: list[float] = []
    for c in range(num_cols):
        is_m = c in money_cols
        best = _excel_visual_len(headers[c] if c < len(headers) else "", False)
        for r in rows:
            if c < len(r):
                best = max(best, _excel_visual_len(r[c], is_m))
        if summary_row and c < len(summary_row):
            best = max(best, _excel_visual_len(summary_row[c], is_m))
        width = min(50.0, max(14.0, best * 1.28 + 6.0))
        col_widths.append(round(width, 1))

    cols_xml = "".join(
        f'<col min="{i+1}" max="{i+1}" width="{w}" customWidth="1"/>'
        for i, w in enumerate(col_widths)
    )

    sheet_rows_xml: list[str] = []

    # Row 1: Dark slate title banner
    r1_cells = [_excel_cell_xml(f"{_excel_col_letter(c)}1", title if c == 0 else None, 1) for c in range(num_cols)]
    sheet_rows_xml.append(f'<row r="1" ht="34" customHeight="1">{"".join(r1_cells)}</row>')

    # Row 2: Subtitle / date range banner
    r2_cells = [_excel_cell_xml(f"{_excel_col_letter(c)}2", subtitle if c == 0 else None, 2) for c in range(num_cols)]
    sheet_rows_xml.append(f'<row r="2" ht="22" customHeight="1">{"".join(r2_cells)}</row>')

    # Row 3: Clean spacer
    sheet_rows_xml.append('<row r="3" ht="8" customHeight="1"/>')

    # Row 4: Table headers (cobalt)
    hdr_cells = [
        _excel_cell_xml(f"{_excel_col_letter(c)}4", headers[c] if c < len(headers) else "", 3)
        for c in range(num_cols)
    ]
    sheet_rows_xml.append(f'<row r="4" ht="30" customHeight="1">{"".join(hdr_cells)}</row>')

    cur_row = 5
    merges: list[str] = []
    if num_cols > 1:
        merges.append(f"A1:{last_col}1")
        merges.append(f"A2:{last_col}2")

    if not rows:
        ec = [
            _excel_cell_xml(f"{_excel_col_letter(c)}{cur_row}", "موردی در این بازه زمانی یافت نشد" if c == 0 else None, 14)
            for c in range(num_cols)
        ]
        sheet_rows_xml.append(f'<row r="{cur_row}" ht="28" customHeight="1">{"".join(ec)}</row>')
        if num_cols > 1:
            merges.append(f"A{cur_row}:{last_col}{cur_row}")
        cur_row += 1
    else:
        for i, rdata in enumerate(rows):
            is_odd = i % 2 == 1
            is_last_hi = highlight_last and i == len(rows) - 1
            cells_xml: list[str] = []
            for c in range(num_cols):
                val = rdata[c] if c < len(rdata) else ""
                is_num = isinstance(val, (int, float)) and not isinstance(val, bool)
                is_money = c in money_cols
                if is_last_hi and highlight_last == "ok":
                    sid = 11 if is_num else 10
                elif is_last_hi and highlight_last == "danger":
                    sid = 13 if is_num else 12
                elif is_last_hi and highlight_last == "summary":
                    sid = 9 if is_num else 8
                elif is_num and is_money:
                    sid = 7 if is_odd else 6
                elif is_num:
                    sid = 7 if is_odd else 6
                elif c in center_cols:
                    sid = 16 if is_odd else 15
                else:
                    sid = 5 if is_odd else 4
                cells_xml.append(_excel_cell_xml(f"{_excel_col_letter(c)}{cur_row}", val, sid, is_num=is_num))
            ht = 26 if is_last_hi else 23
            sheet_rows_xml.append(f'<row r="{cur_row}" ht="{ht}" customHeight="1">{"".join(cells_xml)}</row>')
            cur_row += 1

    if summary_row:
        sc: list[str] = []
        for c in range(num_cols):
            val = summary_row[c] if c < len(summary_row) else ""
            is_num = isinstance(val, (int, float)) and not isinstance(val, bool)
            sc.append(_excel_cell_xml(f"{_excel_col_letter(c)}{cur_row}", val, 9 if is_num else 8, is_num=is_num))
        sheet_rows_xml.append(f'<row r="{cur_row}" ht="26" customHeight="1">{"".join(sc)}</row>')
        cur_row += 1

    last_row = max(4, cur_row - 1)
    tab_sel = ' tabSelected="1"' if is_first else ""
    auto_filter = f'<autoFilter ref="A4:{last_col}4"/>' if rows else ""
    merges_xml = (
        f'<mergeCells count="{len(merges)}">' + "".join(f'<mergeCell ref="{m}"/>' for m in merges) + "</mergeCells>"
        if merges
        else ""
    )

    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
        f'<dimension ref="A1:{last_col}{last_row}"/>'
        '<sheetViews>'
        f'<sheetView rightToLeft="1"{tab_sel} workbookViewId="0">'
        '<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>'
        '</sheetView>'
        '</sheetViews>'
        '<sheetFormatPr defaultRowHeight="22" customHeight="1"/>'
        f'<cols>{cols_xml}</cols>'
        f'<sheetData>{"".join(sheet_rows_xml)}</sheetData>'
        f'{auto_filter}'
        f'{merges_xml}'
        '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.25" footer="0.25"/>'
        '<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>'
        '</worksheet>'
    )


def write_styled_xlsx(path: str | Path, sheets: list[dict[str, Any]]) -> None:
    """Write a native RTL, Vazirmatn-styled multi-sheet .xlsx file using stdlib only."""
    used_names: set[str] = set()
    prepared: list[tuple[str, dict[str, Any]]] = []
    for sh in sheets:
        prepared.append((_excel_safe_sheet_name(sh.get("name", "گزارش"), used_names), sh))

    content_types_overrides = "".join(
        f'<Override PartName="/xl/worksheets/sheet{i+1}.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        for i in range(len(prepared))
    )
    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        f'{content_types_overrides}'
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        '</Types>'
    )
    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        '</Relationships>'
    )
    wb_sheets = "".join(
        f'<sheet name="{_excel_clean_text(sname)}" sheetId="{i+1}" r:id="rId{i+1}"/>'
        for i, (sname, _) in enumerate(prepared)
    )
    workbook = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        '<workbookPr defaultThemeVersion="166925"/>'
        '<bookViews><workbookView activeTab="0"/></bookViews>'
        f'<sheets>{wb_sheets}</sheets>'
        '</workbook>'
    )
    styles_rid = f"rId{len(prepared) + 1}"
    wb_rels_items = "".join(
        f'<Relationship Id="rId{i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i+1}.xml"/>'
        for i in range(len(prepared))
    )
    wb_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'{wb_rels_items}'
        f'<Relationship Id="{styles_rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        '</Relationships>'
    )

    with zipfile.ZipFile(str(path), "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types.encode("utf-8"))
        zf.writestr("_rels/.rels", root_rels.encode("utf-8"))
        zf.writestr("xl/workbook.xml", workbook.encode("utf-8"))
        zf.writestr("xl/_rels/workbook.xml.rels", wb_rels.encode("utf-8"))
        zf.writestr("xl/styles.xml", _build_excel_styles_xml().encode("utf-8"))
        for i, (_, sh) in enumerate(prepared):
            zf.writestr(f"xl/worksheets/sheet{i+1}.xml", _build_worksheet_xml(sh, is_first=(i == 0)).encode("utf-8"))


def export_excel_workbook(parent: QWidget, default_name: str, sheets: list[dict[str, Any]]) -> None:
    if default_name.lower().endswith(".csv"):
        default_name = default_name[:-4] + ".xlsx"
    elif not default_name.lower().endswith(".xlsx"):
        default_name = default_name + ".xlsx"
    path, _ = QFileDialog.getSaveFileName(
        parent,
        "ذخیره فایل اکسل فارسی (راست‌به‌چپ)",
        default_name,
        "Excel Workbook (*.xlsx)",
    )
    if not path:
        return
    if not path.lower().endswith(".xlsx"):
        path += ".xlsx"
    try:
        write_styled_xlsx(path, sheets)
    except PermissionError:
        QMessageBox.warning(
            parent,
            "خطای دسترسی به فایل",
            "امکان ذخیره فایل اکسل وجود ندارد. اگر فایل با همین نام در برنامه Excel باز است، ابتدا آن را ببندید و دوباره تلاش کنید.",
        )
        return
    except OSError as exc:
        QMessageBox.warning(
            parent,
            "خطا در ذخیره فایل",
            f"ذخیره فایل اکسل با خطا مواجه شد:\n{exc}",
        )
        return
    QMessageBox.information(
        parent,
        "موفق",
        "فایل اکسل فارسی راست‌به‌چپ (با فونت Vazirmatn) با موفقیت ذخیره شد.",
    )


def export_table_csv(
    parent: QWidget,
    default_name: str,
    headers: list[str],
    rows: list[list[Any]],
    title: str = "گزارش Easy حساب",
    subtitle: str = "",
    money_cols: set[int] | None = None,
    center_cols: set[int] | None = None,
    summary_row: list[Any] | None = None,
) -> None:
    export_excel_workbook(
        parent,
        default_name,
        [
            {
                "name": title[:31],
                "title": title,
                "subtitle": subtitle or f"تاریخ صدور: {today_jalali()}",
                "headers": headers,
                "rows": rows,
                "money_cols": money_cols or set(),
                "center_cols": center_cols or set(),
                "summary_row": summary_row,
            }
        ],
    )


# ---------------- LOGIN DIALOG ----------------
class LoginDialog(QDialog):
    def __init__(self, db: Database) -> None:
        super().__init__()
        self.db = db
        self.setWindowTitle("ورود به نرم‌افزار حسابداری Easy حساب")
        self.setFixedSize(440, 440)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        outer = QVBoxLayout(self)
        outer.setContentsMargins(0, 0, 0, 0)
        outer.setSpacing(0)

        banner = QFrame()
        banner.setObjectName("LoginBanner")
        b_lay = QHBoxLayout(banner)
        b_lay.setContentsMargins(28, 28, 28, 26)
        b_lay.setSpacing(14)

        icon_box = QFrame()
        icon_box.setObjectName("BrandIconBox")
        icon_box.setFixedSize(44, 44)
        ib_lay = QVBoxLayout(icon_box)
        ib_lay.setContentsMargins(0, 0, 0, 0)
        ib_lay.setAlignment(Qt.AlignmentFlag.AlignCenter)
        ib_lbl = QLabel()
        ib_lbl.setPixmap(make_icon("brand", "#ffffff", 24).pixmap(24, 24))
        ib_lbl.setStyleSheet("background: transparent; border: none;")
        ib_lay.addWidget(ib_lbl)
        b_lay.addWidget(icon_box)

        txt = QVBoxLayout()
        txt.setSpacing(3)
        brand = QLabel("Easy حساب")
        brand.setStyleSheet("font-size: 22px; font-weight: 700; color: #ffffff; background: transparent;")
        sub = QLabel("حسابداری و انبارداری لوازم یدکی خودرو")
        sub.setStyleSheet("font-size: 12px; color: #94a3b8; background: transparent;")
        txt.addWidget(brand)
        txt.addWidget(sub)
        b_lay.addLayout(txt)
        b_lay.addStretch()
        outer.addWidget(banner)

        body = QWidget()
        body.setObjectName("LoginBody")
        root = QVBoxLayout(body)
        root.setContentsMargins(32, 26, 32, 26)
        root.setSpacing(14)

        self.user_edit = QLineEdit("admin")
        self.user_edit.setAlignment(Qt.AlignmentFlag.AlignLeft)
        self.user_edit.setMinimumHeight(40)
        self.pass_edit = QLineEdit()
        self.pass_edit.setEchoMode(QLineEdit.EchoMode.Password)
        self.pass_edit.setPlaceholderText("رمز عبور را وارد کنید")
        self.pass_edit.setAlignment(Qt.AlignmentFlag.AlignLeft)
        self.pass_edit.setMinimumHeight(40)

        root.addWidget(make_field("نام کاربری", self.user_edit))
        root.addWidget(make_field("رمز عبور", self.pass_edit))

        self.err_lbl = QLabel("")
        self.err_lbl.setStyleSheet("color: #dc2626; font-size: 12px; background: transparent;")
        root.addWidget(self.err_lbl)

        btn = QPushButton("ورود به نرم‌افزار")
        style_button(btn, "primary", min_h=42, expand_x=True)
        btn.clicked.connect(self.try_login)
        root.addWidget(btn)

        hint = QLabel("اطلاعات ورود پیش‌فرض: admin / 1234  (قابل تغییر در تنظیمات)")
        hint.setAlignment(Qt.AlignmentFlag.AlignCenter)
        hint.setStyleSheet("color: #64748b; font-size: 11px; background: transparent;")
        root.addWidget(hint)
        root.addStretch()
        outer.addWidget(body, 1)

        self.pass_edit.returnPressed.connect(self.try_login)
        self.pass_edit.setFocus()
        repolish_buttons(self)

    def try_login(self) -> None:
        if self.db.verify_login(self.user_edit.text(), self.pass_edit.text()):
            self.accept()
        else:
            self.err_lbl.setText("نام کاربری یا رمز عبور اشتباه است.")


# ---------------- PRODUCT SEARCH HELPER & PICKER ----------------
def search_products_local(products: list[dict[str, Any]], query: str) -> list[dict[str, Any]]:
    nq = normalize_search_text(query)
    if not nq:
        return list(products)
    tokens = [t for t in nq.split() if t]
    exact_matches: list[dict[str, Any]] = []
    partial_matches: list[dict[str, Any]] = []
    for p in products:
        code_n = normalize_search_text(p.get("code", ""))
        bc_n = normalize_search_text(p.get("barcode", ""))
        if nq == code_n or (bc_n and nq == bc_n):
            exact_matches.append(p)
            continue
        hay = normalize_search_text(
            " ".join(
                str(p.get(k) or "")
                for k in ("code", "barcode", "name", "car_model", "brand", "category", "shelf")
            )
        )
        if all(tok in hay for tok in tokens):
            partial_matches.append(p)
    return exact_matches + partial_matches


def parse_payment_details(raw: str | None) -> dict[str, Any]:
    if not raw:
        return {}
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def format_payment_details_text(raw: str | None, currency: str) -> str:
    data = parse_payment_details(raw)
    parts = data.get("parts") or []
    chunks: list[str] = []
    for pt in parts:
        amt = float(pt.get("amount") or 0)
        if amt <= 0:
            continue
        acc = pt.get("account_name") or ""
        acc_txt = f" ({acc})" if acc else ""
        chunks.append(f"{pt.get('method', '')}: {fmt_money(amt, currency)}{acc_txt}")
    credit = float(data.get("credit") or 0)
    if credit > 0.5:
        chunks.append(f"مانده نسیه/بدهی: {fmt_money(credit, currency)}")
    return "  •  ".join(chunks)


def is_pos_account(acc: Any) -> bool:
    atype = str(acc["account_type"] if "account_type" in acc.keys() else "").strip().lower()
    aname = str(acc["name"] if "name" in acc.keys() else "").strip().lower()
    return ("کارتخوان" in atype) or ("کارتخوان" in aname) or ("pos" in aname) or ("پوز" in aname)


def format_account_label(acc: Any) -> str:
    name = str(acc["name"] or "").strip()
    bank = str(acc["bank_name"] if "bank_name" in acc.keys() else "").strip()
    card = str(acc["card_number"] if "card_number" in acc.keys() else "").strip()
    parts = [name]
    if bank and bank not in name:
        parts.append(bank)
    if card:
        parts.append(f"کارت {card}")
    return f"{' • '.join(parts)} ({fmt_money(acc['balance'])})"


def populate_account_combo(
    combo: QComboBox,
    accounts: list[Any],
    *,
    allow_empty: bool = False,
    exclude_pos: bool = False,
    tuple_data: bool = False,
    default_to_first_real: bool = False,
) -> list[Any]:
    combo.clear()
    if allow_empty:
        combo.addItem("بدون اتصال به حساب / صندوق (خالی)", None)
    filtered: list[Any] = []
    for acc in accounts:
        if exclude_pos and is_pos_account(acc):
            continue
        filtered.append(acc)
        data = (int(acc["id"]), str(acc["name"])) if tuple_data else int(acc["id"])
        combo.addItem(format_account_label(acc), data)
    if allow_empty and default_to_first_real and combo.count() > 1:
        combo.setCurrentIndex(1)
    elif combo.count() > 0:
        combo.setCurrentIndex(0)
    return filtered


def populate_method_combo(combo: QComboBox, methods: list[str]) -> None:
    combo.clear()
    combo.addItem("انتخاب روش پرداخت... *", None)
    for m in methods:
        combo.addItem(m, m)
    combo.setCurrentIndex(0)


class SplitPaymentBox(QFrame):
    """Expandable split payment panel for Cash + POS/Card + Card-to-Card + automatic remaining credit."""
    changed = Signal()

    def __init__(self, db: Database, currency: str = "تومان", mode: str = "sale", parent: QWidget | None = None) -> None:
        super().__init__(parent)
        self.setObjectName("SplitPayBox")
        self.db = db
        self.currency = currency
        self.mode = mode
        self._total = 0.0
        is_sale = mode == "sale"

        lay = QVBoxLayout(self)
        lay.setContentsMargins(16, 12, 16, 12)
        lay.setSpacing(10)

        hdr = QHBoxLayout()
        hdr.setSpacing(8)
        title = QLabel("تفکیک مبالغ پرداخت ترکیبی")
        title.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; background: transparent; border: none;")
        sub = QLabel(
            "مبلغ نقدی، کارتخوان و کارت‌به‌کارت را مشخص کنید؛ مابه‌التفاوت خودکار نسیه محاسبه می‌شود."
            if is_sale
            else "مبلغ نقدی، کارت بانکی و کارت‌به‌کارت را مشخص کنید؛ مابه‌التفاوت خودکار بدهی ثبت می‌شود."
        )
        sub.setStyleSheet("font-size: 11px; color: #64748b; background: transparent; border: none;")
        hdr.addWidget(title)
        hdr.addWidget(sub, 1)
        lay.addLayout(hdr)

        raw_accounts = db.list_accounts()
        eligible_accounts = [a for a in raw_accounts if is_sale or not is_pos_account(a)]
        offset = 1  # index 0 is the empty option
        cash_idx = offset if (is_sale and eligible_accounts) else 0
        pos_idx = (min(1, len(eligible_accounts) - 1) + offset) if (is_sale and eligible_accounts) else 0
        card_idx = (min(1, len(eligible_accounts) - 1) + offset) if (is_sale and eligible_accounts) else 0
        if is_sale:
            for idx, acc in enumerate(eligible_accounts):
                at = f"{acc['account_type']} {acc['name']}".lower()
                if "نقد" in at or "صندوق" in at:
                    cash_idx = idx + offset
                if "کارتخوان" in at or "pos" in at:
                    pos_idx = idx + offset
                if ("بانک" in at or "کارت‌به‌کارت" in at or str(acc["card_number"] or "").strip()) and "کارتخوان" not in at:
                    card_idx = idx + offset

        grid = QGridLayout()
        grid.setHorizontalSpacing(10)
        grid.setVerticalSpacing(8)

        def make_acc_combo(default_idx: int) -> QComboBox:
            cb = QComboBox()
            cb.setSizeAdjustPolicy(QComboBox.SizeAdjustPolicy.AdjustToMinimumContentsLengthWithIcon)
            cb.setMinimumContentsLength(12)
            cb.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
            populate_account_combo(
                cb,
                raw_accounts,
                allow_empty=True,
                exclude_pos=(not is_sale),
                tuple_data=True,
                default_to_first_real=False,
            )
            if 0 <= default_idx < cb.count():
                cb.setCurrentIndex(default_idx)
            cb.currentIndexChanged.connect(self._on_any_change)
            return cb

        self.cash_in = MoneyInput(currency, initial=0, placeholder="0", show_words=False)
        self.cash_acc = make_acc_combo(cash_idx)
        self.pos_in = MoneyInput(currency, initial=0, placeholder="0", show_words=False)
        self.pos_acc = make_acc_combo(pos_idx)
        self.card_in = MoneyInput(currency, initial=0, placeholder="0", show_words=False)
        self.card_acc = make_acc_combo(card_idx)

        for inp in (self.cash_in, self.pos_in, self.card_in):
            inp.valueChanged.connect(self._on_any_change)

        rows_spec = [
            (0, "مبلغ نقدی:", self.cash_in, "صندوق:" if is_sale else "برداشت از صندوق:", self.cash_acc, "cash"),
            (
                1,
                "مبلغ کارتخوان (POS):" if is_sale else "کارت بانکی (پوز فروشنده):",
                self.pos_in,
                "حساب کارتخوان:" if is_sale else "برداشت از کارت / حساب:",
                self.pos_acc,
                "pos",
            ),
            (
                2,
                "مبلغ کارت‌به‌کارت:",
                self.card_in,
                "حساب / کارت بانکی:" if is_sale else "کارت / حساب مبدأ:",
                self.card_acc,
                "card",
            ),
        ]
        for r, amt_lbl, amt_w, acc_lbl, acc_w, key in rows_spec:
            l1 = QLabel(amt_lbl)
            l1.setStyleSheet("font-size: 12px; font-weight: 600; color: #334155; background: transparent; border: none;")
            l2 = QLabel(acc_lbl)
            l2.setStyleSheet("font-size: 12px; color: #475569; background: transparent; border: none;")
            btn_rem = QPushButton("مانده")
            btn_rem.setToolTip("قرار دادن باقی‌مانده مبلغ فاکتور در این ردیف")
            style_button(btn_rem, "table_btn", min_h=0)
            btn_rem.setFixedHeight(32)
            btn_rem.clicked.connect(lambda _checked=False, k=key: self._fill_remainder(k))
            grid.addWidget(l1, r, 0)
            grid.addWidget(amt_w, r, 1)
            grid.addWidget(l2, r, 2)
            grid.addWidget(acc_w, r, 3)
            grid.addWidget(btn_rem, r, 4)

        grid.setColumnStretch(1, 2)
        grid.setColumnStretch(3, 2)
        lay.addLayout(grid)

        self.status_lbl = QLabel("")
        self.status_lbl.setWordWrap(True)
        self.status_lbl.setStyleSheet("font-size: 12px; font-weight: 700; color: #1d4ed8; background: transparent; border: none;")
        lay.addWidget(self.status_lbl)
        self._refresh_status()

    def _fill_remainder(self, key: str) -> None:
        other = 0.0
        if key != "cash":
            other += float(self.cash_in.value())
        if key != "pos":
            other += float(self.pos_in.value())
        if key != "card":
            other += float(self.card_in.value())
        rem = max(0.0, self._total - other)
        target = {"cash": self.cash_in, "pos": self.pos_in, "card": self.card_in}[key]
        target.setValue(rem)
        self._on_any_change()

    def _on_any_change(self, *_args: Any) -> None:
        self._refresh_status()
        self.changed.emit()

    def set_total(self, total: float) -> None:
        self._total = max(0.0, float(total or 0))
        self._refresh_status()

    def total_paid(self) -> float:
        return float(self.cash_in.value()) + float(self.pos_in.value()) + float(self.card_in.value())

    def _refresh_status(self) -> None:
        paid = self.total_paid()
        rem = self._total - paid
        credit_lbl = "مانده نسیه مشتری" if self.mode == "sale" else "مانده بدهی به تأمین‌کننده"
        if paid > self._total + 0.5:
            self.status_lbl.setStyleSheet("font-size: 12px; font-weight: 700; color: #dc2626; background: transparent; border: none;")
            self.status_lbl.setText(
                f"هشدار: جمع مبالغ واردشده ({fmt_money(paid, self.currency)}) از مبلغ قابل پرداخت ({fmt_money(self._total, self.currency)}) بیشتر است!"
            )
        elif self._total > 0 and rem <= 0.5:
            self.status_lbl.setStyleSheet("font-size: 12px; font-weight: 700; color: #059669; background: transparent; border: none;")
            self.status_lbl.setText(f"تسویه کامل ترکیبی: {fmt_money(paid, self.currency)}   |   {credit_lbl}: ۰")
        else:
            self.status_lbl.setStyleSheet("font-size: 12px; font-weight: 700; color: #b45309; background: transparent; border: none;")
            self.status_lbl.setText(
                f"جمع پرداخت‌شده: {fmt_money(paid, self.currency)}   |   {credit_lbl}: {fmt_money(max(0.0, rem), self.currency)}"
            )

    def validate(self, total: float) -> str | None:
        paid = self.total_paid()
        if paid > total + 0.5:
            return f"جمع مبالغ پرداخت ترکیبی ({fmt_money(paid, self.currency)}) نمی‌تواند از مبلغ کل فاکتور ({fmt_money(total, self.currency)}) بیشتر باشد."
        if total > 0 and paid <= 0:
            second_lbl = "کارتخوان" if self.mode == "sale" else "کارت بانکی"
            return f"در روش پرداخت ترکیبی، حداقل یکی از مبالغ نقدی، {second_lbl} یا کارت‌به‌کارت را وارد کنید (یا روش پرداخت را روی نسیه قرار دهید)."
        return None

    def parts_and_json(self, total: float) -> tuple[list[dict[str, Any]], float, float, str]:
        second_method = "کارتخوان" if self.mode == "sale" else "کارت بانکی (پوز فروشنده)"
        parts: list[dict[str, Any]] = []
        for method_name, inp, combo in (
            ("نقدی", self.cash_in, self.cash_acc),
            (second_method, self.pos_in, self.pos_acc),
            ("کارت‌به‌کارت", self.card_in, self.card_acc),
        ):
            amt = float(inp.value())
            if amt > 0:
                acc_data = combo.currentData()
                if isinstance(acc_data, tuple):
                    acc_id = int(acc_data[0])
                    acc_name = str(acc_data[1])
                else:
                    acc_id = None
                    acc_name = "بدون اتصال به حساب"
                parts.append(
                    {
                        "method": method_name,
                        "amount": amt,
                        "account_id": acc_id,
                        "account_name": acc_name,
                    }
                )
        paid = min(total, sum(p["amount"] for p in parts))
        remaining = max(0.0, total - paid)
        payload = {"parts": parts, "credit": remaining}
        return parts, paid, remaining, json.dumps(payload, ensure_ascii=False)


class ProductPickerDialog(DialogShell):
    def __init__(self, matches: list[dict[str, Any]], currency: str, parent: QWidget | None = None, show_buy: bool = False) -> None:
        super().__init__(
            "انتخاب قطعه از انبار",
            f"{len(matches)} قطعه مطابق جستجو — روی قطعه مورد نظر دابل‌کلیک کنید یا انتخاب و تأیید نمایید",
            parent=parent,
            width=840,
            ok_text="انتخاب قطعه",
        )
        self.selected_product: dict[str, Any] | None = None
        self.all_matches = list(matches)
        self.matches = list(matches)
        self.currency = currency
        self.show_buy = show_buy

        self.filter_edit = QLineEdit()
        self.filter_edit.setPlaceholderText("جستجوی لحظه‌ای بر اساس نام قطعه، کد فنی، بارکد، خودرو یا قفسه...")
        self.filter_edit.setClearButtonEnabled(True)
        self.body_layout.addWidget(self.filter_edit)

        self.tbl = QTableWidget(0, 6)
        price_col = f"قیمت خرید ({currency})" if show_buy else f"قیمت فروش ({currency})"
        self.tbl.setHorizontalHeaderLabels(["کد فنی", "نام قطعه", "خودرو سازگار", "قفسه", "موجودی", price_col])
        style_table(self.tbl)
        configure_table_columns(self.tbl, stretch_cols=[1, 2], resize_cols=[0, 3, 4, 5])
        self.tbl.setMinimumHeight(300)
        self.body_layout.addWidget(self.tbl)

        self.filter_edit.textChanged.connect(self._populate_matches)
        self.tbl.cellDoubleClicked.connect(lambda _r, _c: self._pick_and_accept())
        self.ok_btn.clicked.connect(self._pick_and_accept)
        self._populate_matches("")
        self.finalize_height(580)
        self.filter_edit.setFocus()

    def _populate_matches(self, query: str) -> None:
        self.matches = search_products_local(self.all_matches, query)
        self.tbl.setRowCount(len(self.matches))
        for i, p in enumerate(self.matches):
            c0 = QTableWidgetItem(p["code"])
            c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3 = QTableWidgetItem(p.get("shelf") or "—")
            c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c4 = make_status_item(f"{p['stock']:g} {p['unit']}", "danger" if p["stock"] <= p["min_stock"] else "ok")
            pr = p["avg_buy_price"] if self.show_buy else p["sale_price"]
            c5 = QTableWidgetItem(fmt_money(pr))
            c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            self.tbl.setItem(i, 0, c0)
            self.tbl.setItem(i, 1, QTableWidgetItem(p["name"]))
            self.tbl.setItem(i, 2, QTableWidgetItem(p.get("car_model") or "—"))
            self.tbl.setItem(i, 3, c3)
            self.tbl.setItem(i, 4, c4)
            self.tbl.setItem(i, 5, c5)
        if self.matches:
            self.tbl.selectRow(0)

    def _pick_and_accept(self) -> None:
        row = self.tbl.currentRow()
        if 0 <= row < len(self.matches):
            self.selected_product = self.matches[row]
            self.accept()


# ---------------- SALE INVOICE DIALOG (WITH REFERRER!) ----------------
class SaleDialog(QDialog):
    def __init__(self, db: Database, parent: QWidget | None = None, is_quote: bool = False) -> None:
        super().__init__(parent)
        self.db = db
        self.is_quote = is_quote
        self.saved_sale_id: int | None = None
        self.saved_quote_id: int | None = None
        self.want_print: bool = False
        self.currency = db.settings()["currency"]
        self.lines: list[dict[str, Any]] = []
        self._products: list[dict[str, Any]] = []
        title_txt = "ثبت پیش‌فاکتور فروش (F3)" if is_quote else "ثبت فاکتور فروش جدید (F2)"
        self.setWindowTitle(title_txt)
        fit_window_to_screen(self, 1060, 760, min_w=720, min_h=500)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        outer = QVBoxLayout(self)
        outer.setContentsMargins(0, 0, 0, 0)
        outer.setSpacing(0)

        header = QFrame()
        header.setObjectName("DialogHeader")
        h_lay = QHBoxLayout(header)
        h_lay.setContentsMargins(24, 16, 24, 14)
        ht = QVBoxLayout()
        ht.setSpacing(2)
        t_lbl = QLabel("ثبت پیش‌فاکتور فروش (بدون کسر موجودی)" if is_quote else "ثبت فاکتور فروش جدید")
        t_lbl.setStyleSheet("font-size: 16px; font-weight: 700; color: #0f172a; background: transparent;")
        s_lbl = QLabel(
            "قابل تبدیل یک‌کلیکی به فاکتور نهایی و چاپ • تاریخ شمسی"
            if is_quote
            else "اسکن بارکد یا جستجوی فوری قطعه • پیش‌فرض مشتری حضوری (امکان تایپ مستقیم نام مشتری)"
        )
        s_lbl.setStyleSheet("font-size: 12px; color: #64748b; background: transparent;")
        ht.addWidget(t_lbl)
        ht.addWidget(s_lbl)
        h_lay.addLayout(ht)
        h_lay.addStretch()
        outer.addWidget(header)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.Shape.NoFrame)
        body = QWidget()
        body.setObjectName("DialogBody")
        lay = QVBoxLayout(body)
        lay.setContentsMargins(24, 16, 24, 16)
        lay.setSpacing(12)
        scroll.setWidget(body)
        outer.addWidget(scroll, 1)

        # Metadata card
        meta_card = QFrame()
        meta_card.setProperty("card", True)
        meta_lay = QVBoxLayout(meta_card)
        meta_lay.setContentsMargins(16, 14, 16, 14)
        meta_lay.setSpacing(10)

        self.date_edit = JalaliDateEdit(date.today().isoformat())
        self.cust_combo = QComboBox()
        self.cust_comp = setup_searchable_combo(self.cust_combo, "مشتری حضوری (یا نام مشتری را تایپ کنید)")
        self.cust_comp.activated[str].connect(self._on_cust_completed)

        self.ref_combo = QComboBox()
        self.ref_combo.setSizeAdjustPolicy(QComboBox.SizeAdjustPolicy.AdjustToMinimumContentsLengthWithIcon)
        self.ref_combo.setMinimumContentsLength(10)
        self.ref_combo.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
        self.ref_combo.currentIndexChanged.connect(self.on_referrer_changed)

        btn_add_ref = QPushButton("+ معرف جدید")
        style_button(btn_add_ref, "secondary", min_h=38)
        btn_add_ref.clicked.connect(self.quick_add_referrer)

        ref_row = QHBoxLayout()
        ref_row.setSpacing(8)
        ref_row.addWidget(self.ref_combo, 1)
        ref_row.addWidget(btn_add_ref)
        ref_wrap = QWidget()
        ref_wrap.setObjectName("TransparentWrap")
        ref_wrap.setLayout(ref_row)
        ref_row.setContentsMargins(0, 0, 0, 0)

        top_grid = QHBoxLayout()
        top_grid.setSpacing(14)
        top_grid.addWidget(make_field("تاریخ فاکتور (شمسی)", self.date_edit), 1)
        top_grid.addWidget(make_field("مشتری (تایپ مستقیم یا انتخاب)", self.cust_combo), 2)
        top_grid.addWidget(make_field("معرف (اختیاری)", ref_wrap), 2)
        meta_lay.addLayout(top_grid)

        # Collapsed-by-default optional commission / referrer details
        self.ref_details_toggle = QCheckBox("ثبت پورسانت / جزئیات معرف")
        self.ref_details_toggle.setVisible(False)
        self.ref_details_toggle.toggled.connect(self._toggle_comm_box)
        meta_lay.addWidget(self.ref_details_toggle)

        self.comm_box = QFrame()
        self.comm_box.setObjectName("CommBox")
        self.comm_box.setVisible(False)
        cl = QHBoxLayout(self.comm_box)
        cl.setContentsMargins(12, 10, 12, 10)
        cl.setSpacing(10)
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
        meta_lay.addWidget(self.comm_box)

        self.notes_edit = QLineEdit()
        self.notes_edit.setPlaceholderText("توضیحات فاکتور (پلاک یا مدل خودرو، شرایط گارانتی، یادداشت تحویل و...)")
        meta_lay.addWidget(make_field("توضیحات فاکتور (اختیاری)", self.notes_edit))
        lay.addWidget(meta_card)

        # Barcode scanner quick-add bar
        scan_box = QFrame()
        scan_box.setObjectName("BarcodeBar")
        sl = QHBoxLayout(scan_box)
        sl.setContentsMargins(14, 10, 14, 10)
        sl.setSpacing(10)
        scan_lbl = QLabel("اسکن با بارکدخوان")
        scan_lbl.setStyleSheet("font-weight: 700; color: #1d4ed8; border: none; background: transparent;")
        self.barcode_edit = QLineEdit()
        self.barcode_edit.setPlaceholderText("بارکد را اسکن کنید یا کد/نام قطعه را بزنید و Enter فشار دهید...")
        self.barcode_edit.returnPressed.connect(self.scan_barcode)
        btn_scan = QPushButton("افزودن فوری")
        style_button(btn_scan, "secondary", min_h=38)
        btn_scan.clicked.connect(self.scan_barcode)
        self.scan_status = QLabel("")
        self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; border: none; background: transparent;")
        sl.addWidget(scan_lbl)
        sl.addWidget(self.barcode_edit, 1)
        sl.addWidget(btn_scan)
        lay.addWidget(scan_box)
        lay.addWidget(self.scan_status)

        # Searchable product bar (2 clean rows) + live purchase cost hint + cart table
        cart_panel, cart_lay = make_panel(content_margins=(0, 0, 0, 0))
        pick_wrap = QFrame()
        pick_wrap.setObjectName("PickWrap")
        pick_vbox = QVBoxLayout(pick_wrap)
        pick_vbox.setContentsMargins(14, 12, 14, 12)
        pick_vbox.setSpacing(10)

        pick_top = QHBoxLayout()
        pick_top.setSpacing(10)
        self.prod_combo = QComboBox()
        self.prod_comp = setup_searchable_combo(self.prod_combo, "جستجوی نام قطعه، کد فنی، خودرو یا بارکد...")
        self.prod_comp.activated[str].connect(self._on_prod_completed)
        self.prod_comp.highlighted[str].connect(self._update_selected_cost_hint)
        self.prod_combo.currentIndexChanged.connect(self._update_selected_cost_hint)
        if self.prod_combo.lineEdit():
            self.prod_combo.lineEdit().returnPressed.connect(self._on_prod_enter)
            self.prod_combo.lineEdit().textChanged.connect(self._update_selected_cost_hint)
        btn_browse = QPushButton("لیست کالا")
        style_button(btn_browse, "secondary", min_h=38)
        btn_browse.clicked.connect(self.open_product_picker)
        pick_top.addWidget(self.prod_combo, 1)
        pick_top.addWidget(btn_browse)
        pick_vbox.addLayout(pick_top)

        pick_bot = QHBoxLayout()
        pick_bot.setSpacing(10)
        cost_bar = QFrame()
        cost_bar.setObjectName("CostHintBar")
        cost_bar_lay = QHBoxLayout(cost_bar)
        cost_bar_lay.setContentsMargins(12, 6, 12, 6)
        self.part_cost_lbl = QLabel("برای مشاهده قیمت خرید و موجودی هر قطعه، آن را جستجو یا انتخاب کنید")
        self.part_cost_lbl.setWordWrap(True)
        self.part_cost_lbl.setStyleSheet("font-size: 12px; font-weight: 600; color: #92400e; background: transparent; border: none;")
        cost_bar_lay.addWidget(self.part_cost_lbl, 1)

        self.qty_spin = QtyInput(1, allow_decimal=True)
        self.qty_spin.setFixedWidth(88)
        btn_add_line = QPushButton("افزودن به فاکتور")
        btn_add_line.setIcon(make_icon("plus", "#ffffff", 15))
        style_button(btn_add_line, "primary", min_h=38)
        btn_add_line.clicked.connect(self.add_line)

        pick_bot.addWidget(cost_bar, 1)
        pick_bot.addWidget(QLabel("تعداد:"))
        pick_bot.addWidget(self.qty_spin)
        pick_bot.addWidget(btn_add_line)
        pick_vbox.addLayout(pick_bot)
        cart_lay.addWidget(pick_wrap)

        self.table = QTableWidget(0, 8)
        self.table.setHorizontalHeaderLabels(["کد", "نام قطعه", "تعداد", "قیمت خرید", "قیمت فروش", "جمع", "سود ردیف", "تنظیم / حذف"])
        style_table(self.table)
        self.table.setMinimumHeight(210)
        configure_table_columns(self.table, stretch_cols=[1], resize_cols=[0, 2, 3, 4, 5, 6], fixed_cols={7: 195})
        self.table.currentCellChanged.connect(lambda *_: self._update_selected_cost_hint())
        cart_lay.addWidget(self.table, 1)
        lay.addWidget(cart_panel, 1)

        # Payment card
        pay_card = QFrame()
        pay_card.setProperty("card", True)
        pay_row = QHBoxLayout(pay_card)
        pay_row.setContentsMargins(16, 12, 16, 12)
        pay_row.setSpacing(12)
        self.disc_spin = MoneyInput(self.currency, initial=0, placeholder="0")
        self.disc_spin.valueChanged.connect(self.recalc)
        self.method_combo = QComboBox()
        populate_method_combo(self.method_combo, PAYMENT_METHODS)
        self.account_combo = QComboBox()
        self.account_combo.setSizeAdjustPolicy(QComboBox.SizeAdjustPolicy.AdjustToMinimumContentsLengthWithIcon)
        self.account_combo.setMinimumContentsLength(10)
        self.account_combo.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
        populate_account_combo(
            self.account_combo,
            self.db.list_accounts(),
            allow_empty=True,
            exclude_pos=False,
            default_to_first_real=True,
        )
        self.paid_edit = MoneyInput(self.currency, initial=0, placeholder="خالی = تسویه کامل")
        self._acc_field = make_field("صندوق / حساب واریز", self.account_combo)
        self._paid_field = make_field("مبلغ دریافتی", self.paid_edit)
        pay_row.addWidget(make_field(f"تخفیف ({self.currency})", self.disc_spin), 2)
        if not self.is_quote:
            pay_row.addWidget(make_field("روش پرداخت *", self.method_combo), 1)
            pay_row.addWidget(self._acc_field, 2)
            pay_row.addWidget(self._paid_field, 2)
        lay.addWidget(pay_card)

        self.split_box = SplitPaymentBox(self.db, self.currency, mode="sale")
        self.split_box.setVisible(False)
        self.split_box.changed.connect(self.recalc)
        if not self.is_quote:
            lay.addWidget(self.split_box)
        self.method_combo.currentTextChanged.connect(self._on_payment_method_changed)

        summary_box = QFrame()
        summary_box.setObjectName("SummaryBox")
        sum_lay = QVBoxLayout(summary_box)
        sum_lay.setContentsMargins(16, 10, 16, 10)
        sum_lay.setSpacing(4)
        self.summary_lbl = QLabel("")
        self.summary_lbl.setWordWrap(True)
        self.summary_lbl.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; border: none; background: transparent;")
        self.summary_words_lbl = QLabel("")
        self.summary_words_lbl.setWordWrap(True)
        self.summary_words_lbl.setStyleSheet("font-size: 12px; color: #1d4ed8; font-weight: 600; border: none; background: transparent;")
        sum_lay.addWidget(self.summary_lbl)
        sum_lay.addWidget(self.summary_words_lbl)
        sum_dock = QWidget()
        sum_dock.setObjectName("DialogBody")
        sum_dock_lay = QVBoxLayout(sum_dock)
        sum_dock_lay.setContentsMargins(24, 8, 24, 8)
        sum_dock_lay.setSpacing(0)
        sum_dock_lay.addWidget(summary_box)
        outer.addWidget(sum_dock)

        footer = QFrame()
        footer.setObjectName("DialogFooter")
        btns = QHBoxLayout(footer)
        btns.setContentsMargins(24, 14, 24, 14)
        btns.setSpacing(10)
        self.print_after_chk = QCheckBox("چاپ فاکتور بلافاصله پس از ثبت")
        self.print_after_chk.setChecked(False)
        btns.addWidget(self.print_after_chk)
        btns.addStretch()
        btn_cancel = QPushButton("انصراف")
        btn_save = QPushButton("ثبت پیش‌فاکتور" if self.is_quote else "ثبت نهایی فاکتور فروش")
        btn_cancel.clicked.connect(self.reject)
        btn_save.clicked.connect(self.save_sale)
        btns.addWidget(btn_cancel)
        btns.addWidget(btn_save)
        outer.addWidget(footer)
        style_dialog_buttons(btn_save, btn_cancel)

        self.load_selectors()
        self.recalc()
        repolish_buttons(self)
        self.barcode_edit.setFocus()

    def _on_cust_completed(self, text: str) -> None:
        idx = self.cust_combo.findText(text)
        if idx >= 0:
            self.cust_combo.setCurrentIndex(idx)

    def _on_prod_completed(self, text: str) -> None:
        idx = self.prod_combo.findText(text)
        if idx >= 0:
            self.prod_combo.setCurrentIndex(idx)
        self._update_selected_cost_hint(text)

    def _update_selected_cost_hint(self, arg: Any = None) -> None:
        p: dict[str, Any] | None = None
        if isinstance(arg, str) and arg.strip():
            idx = self.prod_combo.findText(arg.strip())
            if idx >= 0 and isinstance(self.prod_combo.itemData(idx), dict):
                p = self.prod_combo.itemData(idx)
            else:
                matches = search_products_local(self._products, arg.strip())
                if len(matches) == 1:
                    p = matches[0]
        if p is None:
            idx = self.prod_combo.currentIndex()
            txt = self.prod_combo.currentText().strip()
            if idx >= 0 and self.prod_combo.itemText(idx) == txt and isinstance(self.prod_combo.itemData(idx), dict):
                p = self.prod_combo.itemData(idx)
            elif txt:
                ex_idx = self.prod_combo.findText(txt)
                if ex_idx >= 0 and isinstance(self.prod_combo.itemData(ex_idx), dict):
                    p = self.prod_combo.itemData(ex_idx)
                else:
                    matches = search_products_local(self._products, txt)
                    if len(matches) == 1:
                        p = matches[0]
                    elif len(matches) > 1:
                        m0 = matches[0]
                        self.part_cost_lbl.setText(
                            f"{len(matches)} قطعه مشابه  •  اولین مورد: {m0['name']}  |  "
                            f"قیمت خرید: {fmt_money(m0['avg_buy_price'], self.currency)}  |  "
                            f"قیمت فروش: {fmt_money(m0['sale_price'], self.currency)}"
                        )
                        return
        if isinstance(p, dict):
            margin = float(p.get("sale_price") or 0) - float(p.get("avg_buy_price") or 0)
            self.part_cost_lbl.setText(
                f"{p['name']}  •  قیمت خرید میانگین: {fmt_money(p['avg_buy_price'], self.currency)}  |  "
                f"قیمت فروش: {fmt_money(p['sale_price'], self.currency)}  |  "
                f"حاشیه سود واحد: {fmt_money(margin, self.currency)}  |  "
                f"موجودی: {p['stock']:g} {p.get('unit', 'عدد')}"
            )
            return
        row = self.table.currentRow()
        if 0 <= row < len(self.lines):
            ln = self.lines[row]
            unit_margin = float(ln["sale_price"]) - float(ln["buy_price"])
            self.part_cost_lbl.setText(
                f"ردیف انتخابی: {ln['name']}  •  قیمت خرید: {fmt_money(ln['buy_price'], self.currency)}  |  "
                f"قیمت فروش: {fmt_money(ln['sale_price'], self.currency)}  |  "
                f"سود واحد: {fmt_money(unit_margin, self.currency)}"
            )
            return
        self.part_cost_lbl.setText("برای مشاهده قیمت خرید و حاشیه تخفیف هر قطعه، آن را جستجو یا روی ردیف فاکتور کلیک کنید")

    def load_selectors(self) -> None:
        prev_cust = self.cust_combo.currentText().strip()
        self.cust_combo.clear()
        self.cust_combo.addItem("مشتری حضوری", None)
        for c in self.db.conn.execute("SELECT id, name, phone FROM customers ORDER BY name").fetchall():
            label = f"{c['name']} — {c['phone']}" if c["phone"] else c["name"]
            self.cust_combo.addItem(label, c["id"])
        if prev_cust and prev_cust != "مشتری حضوری":
            idx = self.cust_combo.findText(prev_cust)
            if idx >= 0:
                self.cust_combo.setCurrentIndex(idx)
            else:
                self.cust_combo.setEditText(prev_cust)
        else:
            self.cust_combo.setCurrentIndex(0)

        cur_ref = self.ref_combo.currentData()
        cur_ref_id = cur_ref.get("id") if isinstance(cur_ref, dict) else None
        self.ref_combo.clear()
        self.ref_combo.addItem("بدون معرف (پیش‌فرض)", None)
        for r in self.db.conn.execute("SELECT * FROM referrers ORDER BY name").fetchall():
            self.ref_combo.addItem(f"{r['name']} ({r['role']})", dict(r))
        self.ref_combo.setCurrentIndex(0)
        if cur_ref_id:
            for i in range(self.ref_combo.count()):
                d = self.ref_combo.itemData(i)
                if isinstance(d, dict) and d.get("id") == cur_ref_id:
                    self.ref_combo.setCurrentIndex(i)
                    break

        self._products = [dict(p) for p in self.db.conn.execute("SELECT * FROM products ORDER BY name").fetchall()]
        self.prod_combo.clear()
        for p in self._products:
            car_part = f" | {p['car_model']}" if p.get("car_model") else ""
            self.prod_combo.addItem(
                f"{p['name']}  |  کد: {p['code']}{car_part}  |  موجودی: {p['stock']:g}  |  خرید: {fmt_money(p['avg_buy_price'])}  |  فروش: {fmt_money(p['sale_price'], self.currency)}",
                p,
            )
        self.prod_combo.setCurrentIndex(-1)
        self.prod_combo.clearEditText()
        self._update_selected_cost_hint()

    def _toggle_comm_box(self, checked: bool) -> None:
        has_ref = isinstance(self.ref_combo.currentData(), dict)
        self.comm_box.setVisible(checked and has_ref)

    def on_referrer_changed(self) -> None:
        data = self.ref_combo.currentData()
        if isinstance(data, dict):
            idx = self.comm_type.findData(data["commission_type"])
            if idx >= 0:
                self.comm_type.setCurrentIndex(idx)
            self.comm_val.setValue(float(data["commission_value"]))
            self.ref_details_toggle.setVisible(True)
            self.comm_box.setVisible(self.ref_details_toggle.isChecked())
        else:
            self.comm_type.setCurrentIndex(0)
            self.comm_val.setValue(0)
            self.ref_details_toggle.setChecked(False)
            self.ref_details_toggle.setVisible(False)
            self.comm_box.setVisible(False)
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
            matches = search_products_local(self._products, raw)
            if len(matches) == 1:
                p = matches[0]
            elif len(matches) > 1:
                picker = ProductPickerDialog(matches, self.currency, self, show_buy=False)
                if picker.exec() == QDialog.DialogCode.Accepted and picker.selected_product:
                    p = picker.selected_product
                else:
                    self.barcode_edit.setFocus()
                    return
        if not p:
            QApplication.beep()
            self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; color: #dc2626; border: none; background: transparent;")
            self.scan_status.setText(f"قطعه با بارکد / عبارت «{raw}» در انبار پیدا نشد.")
            self.barcode_edit.setFocus()
            return
        self._append_or_increment_product(p, 1.0, from_scanner=True)
        self.barcode_edit.setFocus()

    def _append_or_increment_product(self, p: dict[str, Any], qty: float, from_scanner: bool = False) -> None:
        existing = next((l for l in self.lines if l["product_id"] == p["id"]), None)
        current_qty = existing["quantity"] if existing else 0.0
        if not self.is_quote and current_qty + qty > p["stock"]:
            QApplication.beep()
            msg = f"موجودی «{p['name']}» فقط {p['stock']:g} {p['unit']} است."
            if from_scanner:
                self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; color: #b45309; border: none; background: transparent;")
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
                    "max_stock": float(p["stock"]),
                    "buy_price": p["avg_buy_price"],
                    "sale_price": p["sale_price"],
                    "line_total": line_total,
                    "line_profit": line_profit,
                }
            )
            new_qty = qty
        if from_scanner:
            self.scan_status.setStyleSheet("font-size: 12px; font-weight: 600; color: #059669; border: none; background: transparent;")
            self.scan_status.setText(f"افزوده شد: {p['name']} (تعداد در فاکتور: {new_qty:g} {p['unit']})")
        self.refresh_table()

    def _on_prod_enter(self) -> None:
        if self.prod_combo.currentText().strip():
            self.add_line()

    def open_product_picker(self) -> None:
        if not self._products:
            QMessageBox.information(self, "انبار خالی", "هنوز هیچ قطعه‌ای در انبار ثبت نشده است.")
            return
        q = self.prod_combo.currentText().strip()
        matches = search_products_local(self._products, q) if q else self._products
        if not matches:
            matches = self._products
        picker = ProductPickerDialog(matches, self.currency, self, show_buy=False)
        if picker.exec() == QDialog.DialogCode.Accepted and picker.selected_product:
            self._append_or_increment_product(picker.selected_product, float(self.qty_spin.value()), from_scanner=False)
            self.qty_spin.setValue(1)
            self.prod_combo.setCurrentIndex(-1)
            self.prod_combo.clearEditText()
            self.prod_combo.setFocus()

    def _resolve_prod_selection(self) -> dict[str, Any] | None:
        txt = self.prod_combo.currentText().strip()
        if not txt:
            if self._products:
                picker = ProductPickerDialog(self._products, self.currency, self, show_buy=False)
                if picker.exec() == QDialog.DialogCode.Accepted:
                    return picker.selected_product
                return None
            QMessageBox.information(self, "جستجوی قطعه", "نام قطعه، کد فنی یا خودرو را در کادر جستجو تایپ کنید یا از لیست انتخاب نمایید.")
            self.prod_combo.setFocus()
            return None
        idx = self.prod_combo.currentIndex()
        if idx >= 0 and self.prod_combo.itemText(idx) == txt:
            d = self.prod_combo.itemData(idx)
            if isinstance(d, dict):
                return d
        exact_idx = self.prod_combo.findText(txt)
        if exact_idx >= 0:
            d = self.prod_combo.itemData(exact_idx)
            if isinstance(d, dict):
                return d
        matches = search_products_local(self._products, txt)
        if len(matches) == 1:
            return matches[0]
        if len(matches) > 1:
            picker = ProductPickerDialog(matches, self.currency, self, show_buy=False)
            if picker.exec() == QDialog.DialogCode.Accepted:
                return picker.selected_product
            return None
        QApplication.beep()
        QMessageBox.information(self, "یافت نشد", f"هیچ قطعه‌ای با عبارت «{txt}» در انبار پیدا نشد.")
        return None

    def add_line(self) -> None:
        p = self._resolve_prod_selection()
        if not isinstance(p, dict):
            return
        self._append_or_increment_product(p, float(self.qty_spin.value()), from_scanner=False)
        self.qty_spin.setValue(1)
        self.prod_combo.setCurrentIndex(-1)
        self.prod_combo.clearEditText()
        self.prod_combo.setFocus()

    def change_line_qty(self, idx: int, delta: float) -> None:
        if not (0 <= idx < len(self.lines)):
            return
        line = self.lines[idx]
        nq = line["quantity"] + delta
        if nq <= 0:
            self.remove_line(idx)
            return
        if not self.is_quote and nq > line.get("max_stock", 999999):
            QApplication.beep()
            return
        line["quantity"] = nq
        line["line_total"] = nq * line["sale_price"]
        line["line_profit"] = line["line_total"] - nq * line["buy_price"]
        self.refresh_table()

    def refresh_table(self) -> None:
        self.table.setRowCount(len(self.lines))
        for i, l in enumerate(self.lines):
            c0 = QTableWidgetItem(l["code"])
            c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c2 = QTableWidgetItem(f"{l['quantity']:g} {l['unit']}")
            c2.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3 = QTableWidgetItem(fmt_money(l["buy_price"]))
            c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3.setForeground(QColor("#92400e"))
            c4 = QTableWidgetItem(fmt_money(l["sale_price"]))
            c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c5 = QTableWidgetItem(fmt_money(l["line_total"]))
            c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c6 = make_status_item(fmt_money(l["line_profit"]), "ok" if l["line_profit"] >= 0 else "danger")
            self.table.setItem(i, 0, c0)
            self.table.setItem(i, 1, QTableWidgetItem(l["name"]))
            self.table.setItem(i, 2, c2)
            self.table.setItem(i, 3, c3)
            self.table.setItem(i, 4, c4)
            self.table.setItem(i, 5, c5)
            self.table.setItem(i, 6, c6)
            self.table.setCellWidget(
                i,
                7,
                make_row_actions([
                    ("+", "default", lambda idx=i: self.change_line_qty(idx, 1)),
                    ("−", "default", lambda idx=i: self.change_line_qty(idx, -1)),
                    ("حذف", "danger", lambda idx=i: self.remove_line(idx)),
                ]),
            )
        self.recalc()
        self._update_selected_cost_hint()

    def remove_line(self, idx: int) -> None:
        if 0 <= idx < len(self.lines):
            self.lines.pop(idx)
            self.refresh_table()

    def recalc(self) -> dict[str, Any]:
        subtotal = sum(l["line_total"] for l in self.lines)
        discount = float(self.disc_spin.value())
        after_disc = max(0.0, subtotal - discount)
        tax_pct = 0.0
        tax_amt = 0.0
        net_sales = after_disc
        total_cost = sum(l["quantity"] * l["buy_price"] for l in self.lines)
        gross_profit = after_disc - total_cost
        ref = self.ref_combo.currentData()
        c_type = self.comm_type.currentData() if isinstance(ref, dict) else "none"
        c_val = float(self.comm_val.value()) if isinstance(ref, dict) else 0.0
        comm_amt = calc_commission(c_type, c_val, after_disc, gross_profit) if isinstance(ref, dict) else 0
        net_profit = gross_profit - comm_amt
        parts_sum = [f"جمع قابل پرداخت: {fmt_money(net_sales, self.currency)}"]
        if not self.is_quote:
            parts_sum.append(f"جمع خرید: {fmt_money(total_cost)}")
            parts_sum.append(f"سود ناخالص: {fmt_money(gross_profit)}")
            if comm_amt > 0:
                parts_sum.append(f"پورسانت معرف: {fmt_money(comm_amt)}")
            parts_sum.append(f"سود خالص: {fmt_money(net_profit, self.currency)}")
        self.summary_lbl.setText("   |   ".join(parts_sum))
        self.summary_words_lbl.setText(
            f"مبلغ قابل پرداخت به حروف: {number_to_persian_words(net_sales)} {self.currency}"
            if net_sales > 0
            else "مبلغ قابل پرداخت به حروف: صفر"
        )
        if hasattr(self, "split_box"):
            self.split_box.set_total(net_sales)
        return {
            "subtotal": subtotal,
            "discount": discount,
            "tax_percent": tax_pct,
            "tax_amount": tax_amt,
            "total": net_sales,
            "cost": total_cost,
            "gross": gross_profit,
            "comm_type": c_type,
            "comm_val": c_val,
            "comm_amt": comm_amt,
            "net": net_profit,
        }

    def _resolve_customer_input(self) -> tuple[int | None, str, str]:
        raw = self.cust_combo.currentText().strip()
        if not raw or raw in ("مشتری حضوری", "مشتری حضوری (نقدی)"):
            return None, "مشتری حضوری", ""
        idx = self.cust_combo.currentIndex()
        if idx >= 0 and self.cust_combo.itemText(idx) == raw:
            cid = self.cust_combo.itemData(idx)
            if cid:
                crow = self.db.conn.execute("SELECT id, name, phone FROM customers WHERE id = ?", (cid,)).fetchone()
                if crow:
                    return int(crow["id"]), crow["name"], crow["phone"] or ""
        exact_idx = self.cust_combo.findText(raw)
        if exact_idx >= 0:
            cid = self.cust_combo.itemData(exact_idx)
            if cid:
                crow = self.db.conn.execute("SELECT id, name, phone FROM customers WHERE id = ?", (cid,)).fetchone()
                if crow:
                    return int(crow["id"]), crow["name"], crow["phone"] or ""
        crow = self.db.conn.execute("SELECT id, name, phone FROM customers WHERE LOWER(TRIM(name)) = LOWER(?)", (raw,)).fetchone()
        if crow:
            return int(crow["id"]), crow["name"], crow["phone"] or ""
        return None, raw, ""

    def save_sale(self) -> None:
        if not self.lines:
            QMessageBox.warning(self, "خطا", "حداقل یک قطعه به لیست اضافه کنید.")
            return
        t = self.recalc()
        self.want_print = self.print_after_chk.isChecked()
        cust_id, cust_name, cust_phone = self._resolve_customer_input()
        s_date = self.date_edit.iso_date()
        cur = self.db.conn.cursor()

        invoice_notes = self.notes_edit.text().strip()

        if self.is_quote:
            q_no = self.db.next_doc_number("quotes", "quote_number", "Q")
            cur.execute(
                """INSERT INTO quotes (quote_number, quote_date, customer_id, customer_name, customer_phone,
                    subtotal, discount_amount, tax_percent, tax_amount, total_amount, status, notes)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'باز', ?)""",
                (q_no, s_date, cust_id, cust_name, cust_phone, t["subtotal"], t["discount"], t["tax_percent"], t["tax_amount"], t["total"], invoice_notes),
            )
            qid = cur.lastrowid
            for l in self.lines:
                cur.execute(
                    """INSERT INTO quote_items (quote_id, product_id, code, name, unit, quantity, buy_price, sale_price, line_total)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (qid, l["product_id"], l["code"], l["name"], l["unit"], l["quantity"], l["buy_price"], l["sale_price"], l["line_total"]),
                )
            self.saved_quote_id = qid
            self.db.conn.commit()
            self.accept()
            return

        method = self.method_combo.currentData()
        if not method:
            QMessageBox.warning(self, "فیلد ضروری", "لطفاً روش پرداخت را انتخاب کنید.")
            self.method_combo.setFocus()
            return

        # Re-check live inventory from database immediately before committing
        for l in self.lines:
            pr_chk = cur.execute("SELECT name, unit, stock FROM products WHERE id = ?", (l["product_id"],)).fetchone()
            if not pr_chk:
                QMessageBox.warning(self, "کالا یافت نشد", f"قطعه «{l['name']}» دیگر در انبار وجود ندارد و احتمالاً حذف شده است.")
                return
            live_stk = float(pr_chk["stock"] or 0)
            if float(l["quantity"]) > live_stk + 1e-6:
                QMessageBox.warning(
                    self,
                    "کمبود موجودی لحظه‌ای",
                    f"موجودی لحظه‌ای «{pr_chk['name']}» در انبار {live_stk:g} {pr_chk['unit']} است و برای فروش {l['quantity']:g} {pr_chk['unit']} کافی نیست.",
                )
                return

        split_parts: list[dict[str, Any]] = []
        pay_details_json = ""
        if method == "ترکیبی":
            err = self.split_box.validate(t["total"])
            if err:
                QMessageBox.warning(self, "خطا در پرداخت ترکیبی", err)
                return
            split_parts, paid, remaining, pay_details_json = self.split_box.parts_and_json(t["total"])
            acc_id = next((pt["account_id"] for pt in split_parts if pt.get("account_id")), None)
        else:
            if method == "نسیه":
                paid = 0.0
            elif self.paid_edit.is_empty():
                paid = t["total"]
            else:
                paid = min(t["total"], max(0.0, self.paid_edit.value()))
            remaining = max(0.0, t["total"] - paid)
            acc_id = self.account_combo.currentData() if paid > 0 else None

        if remaining > 0 and cust_id is None:
            if cust_name != "مشتری حضوری":
                ans = QMessageBox.question(
                    self,
                    "ثبت مشتری برای نسیه",
                    f"«{cust_name}» در لیست مشتریان ثبت نشده است.\nآیا برای ثبت مانده بدهی نسیه ({fmt_money(remaining, self.currency)}) به لیست مشتریان اضافه شود؟",
                )
                if ans != QMessageBox.StandardButton.Yes:
                    return
                c_ins = cur.execute("INSERT INTO customers (name) VALUES (?)", (cust_name,))
                cust_id = c_ins.lastrowid
            else:
                QMessageBox.warning(self, "خطا", "برای فروش نسیه یا پرداخت جزئی، نام مشتری را وارد کنید یا یک مشتری ثبت‌شده انتخاب نمایید.")
                return

        ref = self.ref_combo.currentData()
        ref_id = ref["id"] if isinstance(ref, dict) else None
        ref_name = ref["name"] if isinstance(ref, dict) else ""

        inv_no = self.db.next_doc_number("sales", "invoice_number", "F")

        cur.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name, customer_phone,
                referrer_id, referrer_name, referrer_note, commission_type, commission_value, commission_amount,
                show_referrer_on_print, subtotal, discount_amount, tax_percent, tax_amount,
                total_amount, total_cost, gross_profit, net_profit, paid_amount, remaining_amount, payment_method, status, account_id, notes, payment_details)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                inv_no, s_date, cust_id, cust_name, cust_phone,
                ref_id, ref_name, self.ref_note.text().strip(),
                t["comm_type"], t["comm_val"], t["comm_amt"],
                1 if self.show_ref_print.isChecked() else 0,
                t["subtotal"], t["discount"], t["tax_percent"], t["tax_amount"],
                t["total"], t["cost"], t["gross"], t["net"], paid, remaining,
                method, invoice_status(t["total"], paid), acc_id, invoice_notes, pay_details_json,
            ),
        )
        sale_id = cur.lastrowid
        self.saved_sale_id = sale_id

        for l in self.lines:
            cur.execute(
                """INSERT INTO sale_items (sale_id, product_id, code, name, unit, quantity, buy_price, sale_price, discount, line_total, line_profit)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)""",
                (sale_id, l["product_id"], l["code"], l["name"], l["unit"], l["quantity"], l["buy_price"], l["sale_price"], l["line_total"], l["line_profit"]),
            )
            pr = cur.execute("SELECT stock FROM products WHERE id = ?", (l["product_id"],)).fetchone()
            sb = float(pr["stock"]) if pr else 0.0
            sa = max(0.0, sb - l["quantity"])
            cur.execute("UPDATE products SET stock = ? WHERE id = ?", (sa, l["product_id"]))
            self.db.record_stock_move(l["product_id"], s_date, "خروج فروش", -l["quantity"], sb, sa, inv_no, f"فروش به {cust_name}")

        if split_parts:
            for pt in split_parts:
                if pt.get("account_id"):
                    self.db.record_treasury(
                        pt["account_id"], s_date, "ورود", "فروش کالا", pt["amount"], "sale", sale_id, f"فاکتور {inv_no} ({pt['method']}) — {cust_name}"
                    )
        elif paid > 0 and acc_id:
            self.db.record_treasury(acc_id, s_date, "ورود", "فروش کالا", paid, "sale", sale_id, f"فاکتور {inv_no} — {cust_name}")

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

    def _on_payment_method_changed(self, method: str) -> None:
        is_split = (not self.is_quote) and (method == "ترکیبی")
        self._acc_field.setVisible(not is_split)
        self._paid_field.setVisible(not is_split)
        self.split_box.setVisible(is_split)
        if method == "نسیه":
            self.paid_edit.clear()
            self.paid_edit.setEnabled(False)
        else:
            self.paid_edit.setEnabled(True)
        self.recalc()


# ---------------- REFERRER DIALOG ----------------
class ReferrerDialog(DialogShell):
    def __init__(self, db: Database, parent: QWidget | None = None) -> None:
        super().__init__(
            "افزودن معرف جدید",
            "مشخصات معرف یا تعمیرگاه جهت انتخاب اختیاری هنگام ثبت فاکتور فروش",
            parent=parent,
            width=480,
            ok_text="ذخیره معرف",
        )
        self.db = db
        self.created_id: int | None = None

        self.name_e = QLineEdit()
        self.name_e.setPlaceholderText("مثال: تعمیرگاه رضایی")
        self.role_c = QComboBox()
        self.role_c.addItems(REFERRER_ROLES)
        self.phone_e = QLineEdit()
        self.phone_e.setPlaceholderText("۰۹۱۲...")
        self.phone_e.setAlignment(Qt.AlignmentFlag.AlignLeft)
        self.ct_c = QComboBox()
        for k in ["percent_sales", "percent_profit", "fixed"]:
            self.ct_c.addItem(COMMISSION_LABELS[k], k)
        self.cv_s = MoneyInput(db.settings()["currency"], initial=5, placeholder="5", show_words=False)
        self.ct_c.currentIndexChanged.connect(
            lambda: self.cv_s.setShowWords(self.ct_c.currentData() == "fixed")
        )

        self.add_field("نام معرف / تعمیرگاه *", self.name_e)
        self.add_two_col(("شغل / سمت", self.role_c), ("شماره تماس", self.phone_e))
        self.add_two_col(("نوع پورسانت", self.ct_c), ("درصد / مبلغ ثابت", self.cv_s))
        self.ok_btn.clicked.connect(self.save)
        self.finalize_height()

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


# ---------------- MULTI-ITEM PURCHASE INVOICE DIALOG (F4) ----------------
class PurchaseDialog(QDialog):
    def __init__(self, db: Database, parent: QWidget | None = None) -> None:
        super().__init__(parent)
        self.db = db
        self.currency = db.settings()["currency"]
        self.lines: list[dict[str, Any]] = []
        self._products: list[dict[str, Any]] = [dict(p) for p in db.conn.execute("SELECT * FROM products ORDER BY name").fetchall()]
        self.setWindowTitle("ثبت فاکتور خرید چندقلمی (F4)")
        fit_window_to_screen(self, 1020, 720, min_w=720, min_h=500)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        outer = QVBoxLayout(self)
        outer.setContentsMargins(0, 0, 0, 0)
        outer.setSpacing(0)

        header = QFrame()
        header.setObjectName("DialogHeader")
        h_lay = QVBoxLayout(header)
        h_lay.setContentsMargins(24, 16, 24, 14)
        h_lay.setSpacing(2)
        t_lbl = QLabel("ثبت فاکتور خرید از تأمین‌کننده")
        t_lbl.setStyleSheet("font-size: 16px; font-weight: 700; color: #0f172a; background: transparent;")
        s_lbl = QLabel("پشتیبانی از چند قلم کالا، جستجوی سریع، بارکدخوان، کرایه حمل، میانگین خرید و کاردکس")
        s_lbl.setStyleSheet("font-size: 12px; color: #64748b; background: transparent;")
        h_lay.addWidget(t_lbl)
        h_lay.addWidget(s_lbl)
        outer.addWidget(header)

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.Shape.NoFrame)
        body = QWidget()
        body.setObjectName("DialogBody")
        lay = QVBoxLayout(body)
        lay.setContentsMargins(24, 16, 24, 16)
        lay.setSpacing(12)
        scroll.setWidget(body)
        outer.addWidget(scroll, 1)

        meta = QFrame()
        meta.setProperty("card", True)
        m_row = QHBoxLayout(meta)
        m_row.setContentsMargins(16, 12, 16, 12)
        m_row.setSpacing(14)
        self.date_edit = JalaliDateEdit(date.today().isoformat())
        self.sup_combo = QComboBox()
        self.sup_comp = setup_searchable_combo(self.sup_combo, "تأمین‌کننده آزاد (یا نام را تایپ کنید)")
        self.sup_combo.addItem("تأمین‌کننده آزاد", None)
        for s in db.conn.execute("SELECT id, name, phone FROM suppliers ORDER BY name").fetchall():
            lbl = f"{s['name']} — {s['phone']}" if s["phone"] else s["name"]
            self.sup_combo.addItem(lbl, s["id"])
        self.sup_combo.setCurrentIndex(0)
        self.sup_comp.activated[str].connect(lambda t: self.sup_combo.setCurrentIndex(max(0, self.sup_combo.findText(t))))

        self.note_edit = QLineEdit()
        self.note_edit.setPlaceholderText("شماره فاکتور فروشنده / توضیح (اختیاری)")
        m_row.addWidget(make_field("تاریخ خرید (شمسی)", self.date_edit), 1)
        m_row.addWidget(make_field("تأمین‌کننده", self.sup_combo), 2)
        m_row.addWidget(make_field("توضیحات / شماره مرجع", self.note_edit), 2)
        lay.addWidget(meta)

        scan_box = QFrame()
        scan_box.setObjectName("BarcodeBar")
        sl = QHBoxLayout(scan_box)
        sl.setContentsMargins(14, 10, 14, 10)
        sl.setSpacing(10)
        s_lbl2 = QLabel("اسکن یا افزودن قطعه")
        s_lbl2.setStyleSheet("font-weight: 700; color: #1d4ed8; background: transparent; border: none;")
        self.barcode_edit = QLineEdit()
        self.barcode_edit.setPlaceholderText("بارکد را اسکن کنید یا کد/نام قطعه بزنید و Enter بزنید...")
        self.barcode_edit.returnPressed.connect(self.scan_add)
        btn_scan_add = QPushButton("افزودن فوری")
        style_button(btn_scan_add, "secondary", min_h=38)
        btn_scan_add.clicked.connect(self.scan_add)
        self.prod_combo = QComboBox()
        self.prod_comp = setup_searchable_combo(self.prod_combo, "جستجوی نام قطعه، کد فنی، خودرو یا بارکد...")
        for p in self._products:
            car_part = f" | {p['car_model']}" if p.get("car_model") else ""
            self.prod_combo.addItem(f"{p['name']}  ({p['code']}{car_part} | موجودی: {p['stock']:g})", p)
        self.prod_combo.setCurrentIndex(-1)
        self.prod_combo.clearEditText()
        self.prod_comp.activated[str].connect(self._on_prod_completed)
        if self.prod_combo.lineEdit():
            self.prod_combo.lineEdit().returnPressed.connect(self._on_prod_enter)
        btn_browse = QPushButton("لیست کالا")
        style_button(btn_browse, "secondary", min_h=38)
        btn_browse.clicked.connect(self.open_product_picker)
        self.qty_in = QtyInput(1, allow_decimal=True)
        self.qty_in.setFixedWidth(74)
        self.buy_in = MoneyInput(self.currency, initial=0, placeholder="قیمت خرید", show_words=False)
        self.buy_in.setMinimumWidth(130)
        self.prod_combo.currentIndexChanged.connect(self._sync_prod_price)
        btn_add = QPushButton("افزودن ردیف")
        btn_add.setIcon(make_icon("plus", "#ffffff", 15))
        style_button(btn_add, "primary", min_h=38)
        btn_add.clicked.connect(self.add_selected)
        sl.addWidget(s_lbl2)
        sl.addWidget(self.barcode_edit, 1)
        sl.addWidget(btn_scan_add)
        lay.addWidget(scan_box)

        cart_panel, cart_lay = make_panel(content_margins=(0, 0, 0, 0))
        pick_wrap = QFrame()
        pick_wrap.setObjectName("PickWrap")
        pv = QVBoxLayout(pick_wrap)
        pv.setContentsMargins(14, 10, 14, 10)
        pv.setSpacing(10)

        p_top = QHBoxLayout()
        p_top.setSpacing(10)
        p_top.addWidget(self.prod_combo, 1)
        p_top.addWidget(btn_browse)
        pv.addLayout(p_top)

        p_bot = QHBoxLayout()
        p_bot.setSpacing(10)
        hint_bar = QFrame()
        hint_bar.setObjectName("CostHintBar")
        hb_lay = QHBoxLayout(hint_bar)
        hb_lay.setContentsMargins(12, 6, 12, 6)
        self.buy_hint_lbl = QLabel("قطعه را جستجو یا از لیست کالا انتخاب کنید")
        self.buy_hint_lbl.setWordWrap(True)
        self.buy_hint_lbl.setStyleSheet("font-size: 12px; font-weight: 600; color: #92400e; background: transparent; border: none;")
        hb_lay.addWidget(self.buy_hint_lbl, 1)
        p_bot.addWidget(hint_bar, 1)
        p_bot.addWidget(QLabel("تعداد:"))
        p_bot.addWidget(self.qty_in)
        p_bot.addWidget(QLabel("قیمت واحد:"))
        p_bot.addWidget(self.buy_in)
        p_bot.addWidget(btn_add)
        pv.addLayout(p_bot)
        cart_lay.addWidget(pick_wrap)

        self.table = QTableWidget(0, 6)
        self.table.setHorizontalHeaderLabels(["کد فنی", "نام قطعه", "تعداد", "قیمت خرید واحد", "جمع ردیف", "عملیات"])
        style_table(self.table)
        self.table.setMinimumHeight(200)
        configure_table_columns(self.table, stretch_cols=[1], resize_cols=[0, 2, 3, 4], fixed_cols={5: 105})
        cart_lay.addWidget(self.table, 1)
        lay.addWidget(cart_panel, 1)

        pay_card = QFrame()
        pay_card.setProperty("card", True)
        pr = QHBoxLayout(pay_card)
        pr.setContentsMargins(16, 12, 16, 12)
        pr.setSpacing(12)
        self.ship_in = MoneyInput(self.currency, initial=0, placeholder="0")
        self.ship_in.valueChanged.connect(self.recalc)
        self.disc_in = MoneyInput(self.currency, initial=0, placeholder="0")
        self.disc_in.valueChanged.connect(self.recalc)
        self.method_c = QComboBox()
        populate_method_combo(self.method_c, OUTGOING_PAYMENT_METHODS)
        self.acc_c = QComboBox()
        self.acc_c.setSizeAdjustPolicy(QComboBox.SizeAdjustPolicy.AdjustToMinimumContentsLengthWithIcon)
        self.acc_c.setMinimumContentsLength(10)
        self.acc_c.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Fixed)
        populate_account_combo(
            self.acc_c,
            db.list_accounts(),
            allow_empty=True,
            exclude_pos=True,
            default_to_first_real=False,
        )
        self.paid_in = MoneyInput(self.currency, initial=0, placeholder="خالی = پرداخت کامل")
        self._acc_field = make_field("برداشت از حساب / کارت", self.acc_c)
        self._paid_field = make_field("مبلغ پرداختی", self.paid_in)
        pr.addWidget(make_field("هزینه باربری", self.ship_in), 1)
        pr.addWidget(make_field("تخفیف خرید", self.disc_in), 1)
        pr.addWidget(make_field("روش پرداخت *", self.method_c), 1)
        pr.addWidget(self._acc_field, 2)
        pr.addWidget(self._paid_field, 1)
        lay.addWidget(pay_card)

        self.split_box = SplitPaymentBox(db, self.currency, mode="purchase")
        self.split_box.setVisible(False)
        self.split_box.changed.connect(self.recalc)
        lay.addWidget(self.split_box)
        self.method_c.currentTextChanged.connect(self._on_payment_method_changed)

        sum_box = QFrame()
        sum_box.setObjectName("SummaryBox")
        sb_lay = QVBoxLayout(sum_box)
        sb_lay.setContentsMargins(16, 10, 16, 10)
        sb_lay.setSpacing(4)
        self.sum_lbl = QLabel("")
        self.sum_lbl.setWordWrap(True)
        self.sum_lbl.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; background: transparent; border: none;")
        self.sum_words = QLabel("")
        self.sum_words.setWordWrap(True)
        self.sum_words.setStyleSheet("font-size: 12px; font-weight: 600; color: #1d4ed8; background: transparent; border: none;")
        sb_lay.addWidget(self.sum_lbl)
        sb_lay.addWidget(self.sum_words)
        sum_dock = QWidget()
        sum_dock.setObjectName("DialogBody")
        sum_dock_lay = QVBoxLayout(sum_dock)
        sum_dock_lay.setContentsMargins(24, 8, 24, 8)
        sum_dock_lay.setSpacing(0)
        sum_dock_lay.addWidget(sum_box)
        outer.addWidget(sum_dock)

        footer = QFrame()
        footer.setObjectName("DialogFooter")
        fl = QHBoxLayout(footer)
        fl.setContentsMargins(24, 14, 24, 14)
        fl.addStretch()
        btn_cancel = QPushButton("انصراف")
        btn_save = QPushButton("ثبت فاکتور خرید")
        btn_cancel.clicked.connect(self.reject)
        btn_save.clicked.connect(self.save_purchase)
        fl.addWidget(btn_cancel)
        fl.addWidget(btn_save)
        outer.addWidget(footer)
        style_dialog_buttons(btn_save, btn_cancel)

        self._sync_prod_price()
        self.recalc()
        repolish_buttons(self)

    def _on_prod_enter(self) -> None:
        if self.prod_combo.currentText().strip():
            self.add_selected()

    def open_product_picker(self) -> None:
        if not self._products:
            QMessageBox.information(self, "انبار خالی", "هنوز هیچ قطعه‌ای در انبار ثبت نشده است.")
            return
        q = self.prod_combo.currentText().strip()
        matches = search_products_local(self._products, q) if q else self._products
        if not matches:
            matches = self._products
        picker = ProductPickerDialog(matches, self.currency, self, show_buy=True)
        if picker.exec() == QDialog.DialogCode.Accepted and picker.selected_product:
            p = picker.selected_product
            qty = float(self.qty_in.value()) or 1.0
            price = float(self.buy_in.value()) or float(p.get("avg_buy_price") or 0)
            self._append_item(p, qty, price)
            self.qty_in.setValue(1)
            self.buy_in.setValue(0)
            self.prod_combo.setCurrentIndex(-1)
            self.prod_combo.clearEditText()
            self.prod_combo.setFocus()

    def _on_prod_completed(self, text: str) -> None:
        idx = self.prod_combo.findText(text)
        if idx >= 0:
            self.prod_combo.setCurrentIndex(idx)
            self._sync_prod_price()

    def _sync_prod_price(self) -> None:
        idx = self.prod_combo.currentIndex()
        p = self.prod_combo.itemData(idx) if idx >= 0 and self.prod_combo.itemText(idx) == self.prod_combo.currentText() else None
        if isinstance(p, dict):
            self.buy_in.setValue(float(p["avg_buy_price"]))
            if hasattr(self, "buy_hint_lbl"):
                self.buy_hint_lbl.setText(
                    f"{p['name']}  •  میانگین خرید فعلی: {fmt_money(p['avg_buy_price'], self.currency)}  |  موجودی: {p['stock']:g}"
                )
        elif hasattr(self, "buy_hint_lbl"):
            self.buy_hint_lbl.setText("قطعه را جستجو یا از لیست کالا انتخاب کنید")

    def scan_add(self) -> None:
        raw = self.barcode_edit.text().strip()
        self.barcode_edit.clear()
        if not raw:
            return
        p = self.db.find_product_by_barcode(raw)
        if not p:
            matches = search_products_local(self._products, raw)
            if len(matches) == 1:
                p = matches[0]
            elif len(matches) > 1:
                picker = ProductPickerDialog(matches, self.currency, self, show_buy=True)
                if picker.exec() == QDialog.DialogCode.Accepted and picker.selected_product:
                    p = picker.selected_product
                else:
                    return
        if not p:
            QApplication.beep()
            QMessageBox.information(self, "یافت نشد", f"قطعه‌ای با بارکد یا عبارت «{raw}» در انبار پیدا نشد.")
            return
        self._append_item(p, 1.0, float(p["avg_buy_price"]))

    def _resolve_prod_selection(self) -> dict[str, Any] | None:
        txt = self.prod_combo.currentText().strip()
        if not txt:
            if self._products:
                picker = ProductPickerDialog(self._products, self.currency, self, show_buy=True)
                if picker.exec() == QDialog.DialogCode.Accepted:
                    return picker.selected_product
                return None
            QMessageBox.information(self, "جستجوی قطعه", "نام قطعه، کد فنی یا خودرو را در کادر جستجو تایپ کنید یا از لیست انتخاب نمایید.")
            self.prod_combo.setFocus()
            return None
        idx = self.prod_combo.currentIndex()
        if idx >= 0 and self.prod_combo.itemText(idx) == txt:
            d = self.prod_combo.itemData(idx)
            if isinstance(d, dict):
                return d
        exact_idx = self.prod_combo.findText(txt)
        if exact_idx >= 0:
            d = self.prod_combo.itemData(exact_idx)
            if isinstance(d, dict):
                return d
        matches = search_products_local(self._products, txt)
        if len(matches) == 1:
            return matches[0]
        if len(matches) > 1:
            picker = ProductPickerDialog(matches, self.currency, self, show_buy=True)
            if picker.exec() == QDialog.DialogCode.Accepted:
                return picker.selected_product
            return None
        QApplication.beep()
        QMessageBox.information(self, "یافت نشد", f"هیچ قطعه‌ای با عبارت «{txt}» در انبار پیدا نشد.")
        return None

    def add_selected(self) -> None:
        p = self._resolve_prod_selection()
        if not isinstance(p, dict):
            return
        qty = float(self.qty_in.value())
        price = float(self.buy_in.value())
        if price <= 0:
            price = float(p.get("avg_buy_price") or 0)
        if qty <= 0:
            return
        self._append_item(p, qty, price)
        self.qty_in.setValue(1)
        self.buy_in.setValue(0)
        self.prod_combo.setCurrentIndex(-1)
        self.prod_combo.clearEditText()
        self.prod_combo.setFocus()

    def _append_item(self, p: dict[str, Any], qty: float, buy_price: float) -> None:
        ex = next((l for l in self.lines if l["product_id"] == p["id"]), None)
        if ex:
            ex["quantity"] += qty
            if buy_price > 0:
                ex["buy_price"] = buy_price
            ex["line_total"] = ex["quantity"] * ex["buy_price"]
        else:
            self.lines.append(
                {
                    "product_id": p["id"],
                    "code": p["code"],
                    "name": p["name"],
                    "unit": p["unit"],
                    "quantity": qty,
                    "buy_price": buy_price,
                    "line_total": qty * buy_price,
                }
            )
        self.refresh_table()

    def refresh_table(self) -> None:
        self.table.setRowCount(len(self.lines))
        for i, l in enumerate(self.lines):
            self.table.setItem(i, 0, QTableWidgetItem(l["code"]))
            self.table.setItem(i, 1, QTableWidgetItem(l["name"]))
            c2 = QTableWidgetItem(f"{l['quantity']:g} {l['unit']}")
            c2.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            self.table.setItem(i, 2, c2)
            self.table.setItem(i, 3, QTableWidgetItem(fmt_money(l["buy_price"])))
            self.table.setItem(i, 4, QTableWidgetItem(fmt_money(l["line_total"])))
            self.table.setCellWidget(i, 5, make_row_actions([("حذف", "danger", lambda idx=i: (self.lines.pop(idx), self.refresh_table()))]))
        self.recalc()

    def recalc(self) -> dict[str, float]:
        sub = sum(l["line_total"] for l in self.lines)
        ship = float(self.ship_in.value())
        disc = float(self.disc_in.value())
        total = max(0.0, sub + ship - disc)
        self.sum_lbl.setText(
            f"جمع اقلام: {fmt_money(sub)}   |   باربری: {fmt_money(ship)}   |   تخفیف: {fmt_money(disc)}   |   قابل پرداخت: {fmt_money(total, self.currency)}"
        )
        self.sum_words.setText(
            f"به حروف: {number_to_persian_words(total)} {self.currency}" if total > 0 else "به حروف: صفر"
        )
        if hasattr(self, "split_box"):
            self.split_box.set_total(total)
        return {"subtotal": sub, "shipping": ship, "discount": disc, "total": total}

    def _resolve_supplier_input(self) -> tuple[int | None, str]:
        raw = self.sup_combo.currentText().strip()
        if not raw or raw in ("تأمین‌کننده آزاد", "تأمین‌کننده آزاد (نقدی)"):
            return None, "تأمین‌کننده آزاد"
        idx = self.sup_combo.currentIndex()
        if idx >= 0 and self.sup_combo.itemText(idx) == raw:
            sid = self.sup_combo.itemData(idx)
            if sid:
                sr = self.db.conn.execute("SELECT id, name FROM suppliers WHERE id = ?", (sid,)).fetchone()
                if sr:
                    return int(sr["id"]), sr["name"]
        exact_idx = self.sup_combo.findText(raw)
        if exact_idx >= 0:
            sid = self.sup_combo.itemData(exact_idx)
            if sid:
                sr = self.db.conn.execute("SELECT id, name FROM suppliers WHERE id = ?", (sid,)).fetchone()
                if sr:
                    return int(sr["id"]), sr["name"]
        sr = self.db.conn.execute("SELECT id, name FROM suppliers WHERE LOWER(TRIM(name)) = LOWER(?)", (raw,)).fetchone()
        if sr:
            return int(sr["id"]), sr["name"]
        return None, raw

    def save_purchase(self) -> None:
        if not self.lines:
            QMessageBox.warning(self, "خطا", "حداقل یک قطعه به فاکتور خرید اضافه کنید.")
            return
        t = self.recalc()
        method = self.method_c.currentData()
        if not method:
            QMessageBox.warning(self, "فیلد ضروری", "لطفاً روش پرداخت را انتخاب کنید.")
            self.method_c.setFocus()
            return
        split_parts: list[dict[str, Any]] = []
        pay_details_json = ""
        if method == "ترکیبی":
            err = self.split_box.validate(t["total"])
            if err:
                QMessageBox.warning(self, "خطا در پرداخت ترکیبی", err)
                return
            split_parts, paid, remaining, pay_details_json = self.split_box.parts_and_json(t["total"])
            acc_id = next((pt["account_id"] for pt in split_parts if pt.get("account_id")), None)
        else:
            if method == "نسیه":
                paid = 0.0
            elif self.paid_in.is_empty():
                paid = t["total"]
            else:
                paid = min(t["total"], max(0.0, self.paid_in.value()))
            remaining = max(0.0, t["total"] - paid)
            acc_id = self.acc_c.currentData() if paid > 0 else None

        sup_id, sup_name = self._resolve_supplier_input()
        if remaining > 0 and sup_id is None:
            if sup_name != "تأمین‌کننده آزاد":
                ans = QMessageBox.question(
                    self,
                    "ثبت تأمین‌کننده برای خرید نسیه",
                    f"«{sup_name}» در لیست تأمین‌کنندگان ثبت نشده است.\nآیا برای ثبت بدهی ({fmt_money(remaining, self.currency)}) ذخیره شود؟",
                )
                if ans != QMessageBox.StandardButton.Yes:
                    return
                s_ins = self.db.conn.execute("INSERT INTO suppliers (name) VALUES (?)", (sup_name,))
                sup_id = s_ins.lastrowid
            else:
                QMessageBox.warning(self, "خطا", "برای خرید نسیه یا پرداخت جزئی نام تأمین‌کننده را وارد کنید یا یک تأمین‌کننده انتخاب نمایید.")
                return

        p_date = self.date_edit.iso_date()
        inv = self.db.next_doc_number("purchases", "invoice_number", "P")
        cur = self.db.conn.cursor()
        cur.execute(
            """INSERT INTO purchases (invoice_number, purchase_date, supplier_id, supplier_name, subtotal, shipping_cost,
                discount_amount, total_amount, paid_amount, remaining_amount, payment_method, status, account_id, notes, payment_details)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                inv, p_date, sup_id, sup_name, t["subtotal"], t["shipping"], t["discount"],
                t["total"], paid, remaining, method, invoice_status(t["total"], paid), acc_id, self.note_edit.text().strip(), pay_details_json,
            ),
        )
        pid_hdr = cur.lastrowid

        sub_safe = t["subtotal"] if t["subtotal"] > 0 else 1.0
        extra_ratio = (t["shipping"] - t["discount"]) / sub_safe

        for l in self.lines:
            cur.execute(
                """INSERT INTO purchase_items (purchase_id, product_id, code, name, unit, quantity, buy_price, line_total)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (pid_hdr, l["product_id"], l["code"], l["name"], l["unit"], l["quantity"], l["buy_price"], l["line_total"]),
            )
            pr = cur.execute("SELECT stock, avg_buy_price FROM products WHERE id = ?", (l["product_id"],)).fetchone()
            sb = float(pr["stock"]) if pr else 0.0
            old_avg = float(pr["avg_buy_price"]) if pr else 0.0
            sa = sb + l["quantity"]
            eff_cost = max(0.0, l["line_total"] * (1.0 + extra_ratio))
            new_avg = round((sb * old_avg + eff_cost) / sa) if sa > 0 else l["buy_price"]
            cur.execute("UPDATE products SET stock = ?, avg_buy_price = ? WHERE id = ?", (sa, new_avg, l["product_id"]))
            self.db.record_stock_move(l["product_id"], p_date, "ورود خرید", l["quantity"], sb, sa, inv, f"خرید از {sup_name}")

        if split_parts:
            for pt in split_parts:
                if pt.get("account_id"):
                    self.db.record_treasury(
                        pt["account_id"], p_date, "خروج", "خرید کالا", pt["amount"], "purchase", pid_hdr, f"فاکتور خرید {inv} ({pt['method']}) — {sup_name}"
                    )
        elif paid > 0 and acc_id:
            self.db.record_treasury(acc_id, p_date, "خروج", "خرید کالا", paid, "purchase", pid_hdr, f"فاکتور خرید {inv} — {sup_name}")

        if sup_id:
            cur.execute(
                "UPDATE suppliers SET total_supplied = total_supplied + ?, balance = balance + ? WHERE id = ?",
                (t["total"], remaining, sup_id),
            )
        self.db.conn.commit()
        self.accept()

    def _on_payment_method_changed(self, method: str) -> None:
        is_split = method == "ترکیبی"
        self._acc_field.setVisible(not is_split)
        self._paid_field.setVisible(not is_split)
        self.split_box.setVisible(is_split)
        if method == "نسیه":
            self.paid_in.clear()
            self.paid_in.setEnabled(False)
        else:
            self.paid_in.setEnabled(True)
        self.recalc()


# ---------------- PAST INVOICE DETAIL VIEWERS (مشاهده مشخصات فاکتور) ----------------
class SaleDetailDialog(DialogShell):
    def __init__(
        self,
        db: Database,
        sale_id: int,
        parent: QWidget | None = None,
        on_print: Callable[[int], None] | None = None,
    ) -> None:
        s = db.conn.execute("SELECT * FROM sales WHERE id = ?", (sale_id,)).fetchone()
        if not s:
            super().__init__("فاکتور یافت نشد", "", parent=parent, width=520, ok_text="بستن")
            self.cancel_btn.setVisible(False)
            self.ok_btn.clicked.connect(self.accept)
            self.finalize_height()
            return
        cur = db.settings()["currency"]
        items = db.conn.execute("SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id", (sale_id,)).fetchall()
        is_ret = s["status"] == "مرجوعی"
        acc_name = "—"
        if s["account_id"]:
            ar = db.conn.execute("SELECT name FROM accounts WHERE id = ?", (s["account_id"],)).fetchone()
            if ar:
                acc_name = ar["name"]

        super().__init__(
            f"جزئیات فاکتور فروش {s['invoice_number']}",
            f"تاریخ: {to_jalali(s['sale_date'])}  •  وضعیت: {s['status']}  •  روش پرداخت: {s['payment_method']}",
            parent=parent,
            width=880,
            ok_text="بستن",
        )
        self.cancel_btn.setVisible(False)
        self.ok_btn.clicked.connect(self.accept)

        info = QFrame()
        info.setProperty("card", True)
        grid = QGridLayout(info)
        grid.setContentsMargins(16, 12, 16, 12)
        grid.setSpacing(10)
        ref_txt = s["referrer_name"] if s["referrer_name"] else "بدون معرف"
        if s["referrer_name"] and float(s["commission_amount"] or 0) > 0:
            ref_txt += f" (پورسانت: {fmt_money(s['commission_amount'], cur)})"
        pairs = [
            ("مشتری:", f"{s['customer_name']}" + (f" ({s['customer_phone']})" if s["customer_phone"] else "")),
            ("معرف:", ref_txt),
            ("حساب / صندوق:", acc_name),
            ("روش پرداخت:", s["payment_method"] or "—"),
        ]
        for idx, (k, v) in enumerate(pairs):
            r, c = divmod(idx, 2)
            lbl = QLabel(f"<span style='color:#64748b'>{k}</span> <b>{v}</b>")
            lbl.setStyleSheet("font-size: 12px; background: transparent;")
            grid.addWidget(lbl, r, c)
        split_txt = format_payment_details_text(s["payment_details"] if "payment_details" in s.keys() else "", cur)
        if split_txt:
            sp_lbl = QLabel(f"<span style='color:#64748b'>تفکیک پرداخت:</span> <b>{split_txt}</b>")
            sp_lbl.setWordWrap(True)
            sp_lbl.setStyleSheet("font-size: 12px; color: #1e293b; background: transparent;")
            grid.addWidget(sp_lbl, 2, 0, 1, 2)
        if s["notes"]:
            nl = QLabel(f"<span style='color:#64748b'>توضیحات:</span> {s['notes']}")
            nl.setStyleSheet("font-size: 12px; background: transparent;")
            grid.addWidget(nl, 3 if split_txt else 2, 0, 1, 2)
        self.body_layout.addWidget(info)

        tbl = QTableWidget(len(items), 7)
        tbl.setHorizontalHeaderLabels(["#", "کد فنی", "نام قطعه", "تعداد", "قیمت واحد", "جمع ردیف", "سود ردیف"])
        style_table(tbl)
        configure_table_columns(tbl, stretch_cols=[2], resize_cols=[1, 3, 4, 5, 6], fixed_cols={0: 44})
        tbl.setMinimumHeight(250)
        for i, it in enumerate(items):
            c0 = QTableWidgetItem(str(i + 1)); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c1 = QTableWidgetItem(it["code"]); c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3 = QTableWidgetItem(f"{it['quantity']:g} {it['unit']}"); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c4 = QTableWidgetItem(fmt_money(it["sale_price"])); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c5 = QTableWidgetItem(fmt_money(it["line_total"])); c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c6 = make_status_item(fmt_money(it["line_profit"]), "ok" if float(it["line_profit"] or 0) >= 0 else "danger")
            tbl.setItem(i, 0, c0)
            tbl.setItem(i, 1, c1)
            tbl.setItem(i, 2, QTableWidgetItem(it["name"]))
            tbl.setItem(i, 3, c3)
            tbl.setItem(i, 4, c4)
            tbl.setItem(i, 5, c5)
            tbl.setItem(i, 6, c6)
        self.body_layout.addWidget(tbl)

        disp_tot = float(s["returned_amount"] or 0) if is_ret else float(s["total_amount"] or 0)
        sum_box = QFrame()
        sum_box.setObjectName("SummaryBox")
        sl = QVBoxLayout(sum_box)
        sl.setContentsMargins(16, 12, 16, 12)
        sl.setSpacing(4)
        line1 = [
            f"جمع اقلام: {fmt_money(s['subtotal'])}",
            f"تخفیف: {fmt_money(s['discount_amount'])}",
            f"{'مبلغ مرجوع‌شده' if is_ret else 'مبلغ نهایی'}: {fmt_money(disp_tot, cur)}",
        ]
        if not is_ret:
            line1.append(f"دریافت‌شده: {fmt_money(s['paid_amount'], cur)}")
            if float(s["remaining_amount"] or 0) > 0:
                line1.append(f"مانده نسیه: {fmt_money(s['remaining_amount'], cur)}")
            line1.append(f"سود خالص: {fmt_money(s['net_profit'], cur)}")
        l1 = QLabel("   |   ".join(line1))
        l1.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; background: transparent; border: none;")
        l2 = QLabel(
            f"به حروف: {number_to_persian_words(disp_tot)} {cur}"
            + ("  (این فاکتور مرجوع شده است)" if is_ret else "")
        )
        l2.setStyleSheet(
            f"font-size: 12px; font-weight: 600; color: {'#dc2626' if is_ret else '#1d4ed8'}; background: transparent; border: none;"
        )
        sl.addWidget(l1)
        sl.addWidget(l2)
        self.body_layout.addWidget(sum_box)

        if on_print:
            btn_p = QPushButton("چاپ فاکتور")
            btn_p.setProperty("secondary", True)
            btn_p.setCursor(Qt.CursorShape.PointingHandCursor)
            btn_p.clicked.connect(lambda _checked=False, sid=sale_id: on_print(sid))
            self.footer_extra_layout.addWidget(btn_p)

        self.finalize_height(660)


class QuoteDetailDialog(DialogShell):
    def __init__(
        self,
        db: Database,
        quote_id: int,
        parent: QWidget | None = None,
        on_print: Callable[[int], None] | None = None,
    ) -> None:
        qr = db.conn.execute("SELECT * FROM quotes WHERE id = ?", (quote_id,)).fetchone()
        if not qr:
            super().__init__("پیش‌فاکتور یافت نشد", "", parent=parent, width=520, ok_text="بستن")
            self.cancel_btn.setVisible(False)
            self.ok_btn.clicked.connect(self.accept)
            self.finalize_height()
            return
        cur = db.settings()["currency"]
        items = db.conn.execute("SELECT * FROM quote_items WHERE quote_id = ? ORDER BY id", (quote_id,)).fetchall()
        super().__init__(
            f"جزئیات پیش‌فاکتور {qr['quote_number']}",
            f"تاریخ: {to_jalali(qr['quote_date'])}  •  مشتری: {qr['customer_name']}  •  وضعیت: {qr['status']}",
            parent=parent,
            width=820,
            ok_text="بستن",
        )
        self.cancel_btn.setVisible(False)
        self.ok_btn.clicked.connect(self.accept)

        tbl = QTableWidget(len(items), 6)
        tbl.setHorizontalHeaderLabels(["#", "کد فنی", "نام قطعه", "تعداد", "قیمت واحد", "جمع ردیف"])
        style_table(tbl)
        configure_table_columns(tbl, stretch_cols=[2], resize_cols=[1, 3, 4, 5], fixed_cols={0: 44})
        tbl.setMinimumHeight(250)
        for i, it in enumerate(items):
            c0 = QTableWidgetItem(str(i + 1)); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c1 = QTableWidgetItem(it["code"]); c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3 = QTableWidgetItem(f"{it['quantity']:g} {it['unit']}"); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c4 = QTableWidgetItem(fmt_money(it["sale_price"])); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c5 = QTableWidgetItem(fmt_money(it["line_total"])); c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            tbl.setItem(i, 0, c0)
            tbl.setItem(i, 1, c1)
            tbl.setItem(i, 2, QTableWidgetItem(it["name"]))
            tbl.setItem(i, 3, c3)
            tbl.setItem(i, 4, c4)
            tbl.setItem(i, 5, c5)
        self.body_layout.addWidget(tbl)
        if qr["notes"]:
            nl = QLabel(f"<span style='color:#64748b'>توضیحات پیش‌فاکتور:</span> {qr['notes']}")
            nl.setWordWrap(True)
            nl.setStyleSheet("font-size: 12px; background: transparent;")
            self.body_layout.addWidget(nl)

        sum_box = QFrame()
        sum_box.setObjectName("SummaryBox")
        sl = QVBoxLayout(sum_box)
        sl.setContentsMargins(16, 12, 16, 12)
        l1 = QLabel(
            f"جمع اقلام: {fmt_money(qr['subtotal'])}   |   تخفیف: {fmt_money(qr['discount_amount'])}   |   جمع کل: {fmt_money(qr['total_amount'], cur)}"
        )
        l1.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; background: transparent; border: none;")
        l2 = QLabel(f"به حروف: {number_to_persian_words(qr['total_amount'])} {cur}")
        l2.setStyleSheet("font-size: 12px; font-weight: 600; color: #1d4ed8; background: transparent; border: none;")
        sl.addWidget(l1)
        sl.addWidget(l2)
        self.body_layout.addWidget(sum_box)

        if on_print:
            btn_p = QPushButton("چاپ پیش‌فاکتور")
            btn_p.setProperty("secondary", True)
            btn_p.setCursor(Qt.CursorShape.PointingHandCursor)
            btn_p.clicked.connect(lambda _checked=False, qid=quote_id: on_print(qid))
            self.footer_extra_layout.addWidget(btn_p)

        self.finalize_height(600)


class PurchaseDetailDialog(DialogShell):
    def __init__(self, db: Database, purchase_id: int, parent: QWidget | None = None) -> None:
        p = db.conn.execute("SELECT * FROM purchases WHERE id = ?", (purchase_id,)).fetchone()
        if not p:
            super().__init__("فاکتور خرید یافت نشد", "", parent=parent, width=520, ok_text="بستن")
            self.cancel_btn.setVisible(False)
            self.ok_btn.clicked.connect(self.accept)
            self.finalize_height()
            return
        cur = db.settings()["currency"]
        items = db.conn.execute("SELECT * FROM purchase_items WHERE purchase_id = ? ORDER BY id", (purchase_id,)).fetchall()
        super().__init__(
            f"جزئیات فاکتور خرید {p['invoice_number']}",
            f"تاریخ: {to_jalali(p['purchase_date'])}  •  تأمین‌کننده: {p['supplier_name']}  •  وضعیت: {p['status']}",
            parent=parent,
            width=840,
            ok_text="بستن",
        )
        self.cancel_btn.setVisible(False)
        self.ok_btn.clicked.connect(self.accept)

        split_txt = format_payment_details_text(p["payment_details"] if "payment_details" in p.keys() else "", cur)
        if split_txt:
            sp_lbl = QLabel(f"تفکیک پرداخت ترکیبی: {split_txt}")
            sp_lbl.setWordWrap(True)
            sp_lbl.setStyleSheet("font-size: 12px; font-weight: 600; color: #1e293b; background: transparent;")
            self.body_layout.addWidget(sp_lbl)
        if p["notes"]:
            nl = QLabel(f"توضیحات / شماره مرجع: {p['notes']}")
            nl.setStyleSheet("font-size: 12px; color: #475569; background: transparent;")
            self.body_layout.addWidget(nl)

        tbl = QTableWidget(len(items), 6)
        tbl.setHorizontalHeaderLabels(["#", "کد فنی", "نام قطعه", "تعداد", "قیمت خرید واحد", "جمع ردیف"])
        style_table(tbl)
        configure_table_columns(tbl, stretch_cols=[2], resize_cols=[1, 3, 4, 5], fixed_cols={0: 44})
        tbl.setMinimumHeight(250)
        for i, it in enumerate(items):
            c0 = QTableWidgetItem(str(i + 1)); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c1 = QTableWidgetItem(it["code"]); c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3 = QTableWidgetItem(f"{it['quantity']:g} {it['unit']}"); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c4 = QTableWidgetItem(fmt_money(it["buy_price"])); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c5 = QTableWidgetItem(fmt_money(it["line_total"])); c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            tbl.setItem(i, 0, c0)
            tbl.setItem(i, 1, c1)
            tbl.setItem(i, 2, QTableWidgetItem(it["name"]))
            tbl.setItem(i, 3, c3)
            tbl.setItem(i, 4, c4)
            tbl.setItem(i, 5, c5)
        self.body_layout.addWidget(tbl)

        sum_box = QFrame()
        sum_box.setObjectName("SummaryBox")
        sl = QVBoxLayout(sum_box)
        sl.setContentsMargins(16, 12, 16, 12)
        sl.setSpacing(4)
        parts = [
            f"جمع اقلام: {fmt_money(p['subtotal'])}",
            f"باربری: {fmt_money(p['shipping_cost'])}",
            f"تخفیف: {fmt_money(p['discount_amount'])}",
            f"جمع کل: {fmt_money(p['total_amount'], cur)}",
            f"پرداخت‌شده: {fmt_money(p['paid_amount'], cur)}",
        ]
        if float(p["remaining_amount"] or 0) > 0:
            parts.append(f"مانده بدهی: {fmt_money(p['remaining_amount'], cur)}")
        l1 = QLabel("   |   ".join(parts))
        l1.setStyleSheet("font-size: 13px; font-weight: 700; color: #0f172a; background: transparent; border: none;")
        l2 = QLabel(f"به حروف: {number_to_persian_words(p['total_amount'])} {cur}")
        l2.setStyleSheet("font-size: 12px; font-weight: 600; color: #1d4ed8; background: transparent; border: none;")
        sl.addWidget(l1)
        sl.addWidget(l2)
        self.body_layout.addWidget(sum_box)
        self.finalize_height(620)


# ---------------- RECEIPT / PAYMENT DIALOG (F6) ----------------
class PaymentDialog(DialogShell):
    def __init__(
        self,
        db: Database,
        parent: QWidget | None = None,
        party_type: str = "customer",
        party_id: int | None = None,
    ) -> None:
        is_cust = party_type == "customer"
        super().__init__(
            "ثبت دریافت وجه از مشتری" if is_cust else "ثبت پرداخت وجه به تأمین‌کننده",
            "به‌روزرسانی خودکار مانده حساب شخص و موجودی صندوق/بانک",
            parent=parent,
            width=520,
            ok_text="ثبت سند دریافت" if is_cust else "ثبت سند پرداخت",
        )
        self.db = db
        self.party_type = party_type
        self.cur_name = db.settings()["currency"]

        self.party_combo = QComboBox()
        tbl = "customers" if is_cust else "suppliers"
        for r in db.conn.execute(f"SELECT id, name, balance FROM {tbl} ORDER BY name").fetchall():
            bal_txt = f"مانده: {fmt_money(r['balance'], self.cur_name)}" if r["balance"] > 0 else "تسویه"
            self.party_combo.addItem(f"{r['name']}  ({bal_txt})", (r["id"], r["name"], float(r["balance"])))
        if party_id is not None:
            for idx in range(self.party_combo.count()):
                if self.party_combo.itemData(idx)[0] == party_id:
                    self.party_combo.setCurrentIndex(idx)
                    break

        self.date_edit = JalaliDateEdit(date.today().isoformat())
        self.amt_in = MoneyInput(self.cur_name, initial=0)
        self.method_c = QComboBox()
        populate_method_combo(self.method_c, SIMPLE_METHODS if is_cust else OUTGOING_SIMPLE_METHODS)
        self.acc_c = QComboBox()
        populate_account_combo(
            self.acc_c,
            db.list_accounts(),
            allow_empty=True,
            exclude_pos=(not is_cust),
            default_to_first_real=False,
        )
        self.note_e = QLineEdit()
        self.note_e.setPlaceholderText("شماره پیگیری / توضیحات (اختیاری)")

        self.add_field("مشتری" if is_cust else "تأمین‌کننده", self.party_combo)
        self.add_two_col(("تاریخ سند (شمسی)", self.date_edit), ("روش پرداخت *", self.method_c))
        self.add_field("صندوق / حساب و کارت بانکی" if is_cust else "برداشت از کارت / حساب بانکی یا صندوق", self.acc_c)
        self.add_field(f"مبلغ ({self.cur_name}) *", self.amt_in)
        self.add_field("یادداشت / شماره پیگیری", self.note_e)
        self.ok_btn.clicked.connect(self.save)
        self.finalize_height()

    def save(self) -> None:
        data = self.party_combo.currentData()
        amt = float(self.amt_in.value())
        method = self.method_c.currentData()
        if not data or amt <= 0:
            QMessageBox.warning(self, "خطا", "شخص و مبلغ معتبر وارد کنید.")
            return
        if not method:
            QMessageBox.warning(self, "فیلد ضروری", "لطفاً روش پرداخت را انتخاب کنید.")
            self.method_c.setFocus()
            return
        pid, pname, _ = data
        pdate = self.date_edit.iso_date()
        aid = self.acc_c.currentData()
        is_cust = self.party_type == "customer"
        direction = "دریافت" if is_cust else "پرداخت"
        tbl = "customers" if is_cust else "suppliers"

        bal_row = self.db.conn.execute(f"SELECT balance FROM {tbl} WHERE id = ?", (pid,)).fetchone()
        live_bal = float(bal_row["balance"]) if bal_row else 0.0
        if amt > live_bal + 0.5:
            ans = QMessageBox.question(
                self,
                "هشدار اضافه‌پرداخت",
                f"مبلغ واردشده ({fmt_money(amt, self.cur_name)}) بیشتر از مانده فعلی حساب «{pname}» ({fmt_money(live_bal, self.cur_name)}) است.\n"
                "مانده حساب شخص پس از ثبت روی صفر بسته می‌شود. آیا از ثبت این سند مطمئن هستید؟",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
                QMessageBox.StandardButton.No,
            )
            if ans != QMessageBox.StandardButton.Yes:
                return

        self.db.conn.execute(
            """INSERT INTO payments (party_type, party_id, party_name, direction, amount, payment_date, method, account_id, notes)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (self.party_type, pid, pname, direction, amt, pdate, method, aid, self.note_e.text().strip()),
        )
        self.db.conn.execute(f"UPDATE {tbl} SET balance = MAX(0, balance - ?) WHERE id = ?", (amt, pid))
        if aid:
            self.db.record_treasury(
                aid,
                pdate,
                "ورود" if is_cust else "خروج",
                "دریافت از مشتری" if is_cust else "پرداخت به تأمین‌کننده",
                amt,
                "payment",
                pid,
                f"{direction} — {pname} {self.note_e.text().strip()}".strip(),
            )
        self.db.conn.commit()
        self.accept()


# ---------------- PARTY LEDGER STATEMENT DIALOG (معین شخص) ----------------
class PartyLedgerDialog(DialogShell):
    def __init__(self, db: Database, party_type: str, party_id: int, party_name: str, parent: QWidget | None = None) -> None:
        super().__init__(
            f"کارت حساب و گردش معین — {party_name}",
            "تاریخچه کامل فاکتورها، دریافت‌ها/پرداخت‌ها و مانده لحظه‌ای",
            parent=parent,
            width=860,
            ok_text="بستن",
            cancel_text="انصراف",
        )
        self.cancel_btn.setVisible(False)
        self.ok_btn.clicked.connect(self.accept)
        cur = db.settings()["currency"]
        is_cust = party_type == "customer"

        entries: list[tuple[str, str, float, float]] = []
        if is_cust:
            for r in db.conn.execute("SELECT sale_date, invoice_number, total_amount, paid_amount FROM sales WHERE customer_id = ?", (party_id,)).fetchall():
                entries.append((r["sale_date"], f"فاکتور فروش {r['invoice_number']}", float(r["total_amount"]), float(r["paid_amount"])))
            for p in db.conn.execute("SELECT payment_date, method, amount, notes FROM payments WHERE party_type='customer' AND party_id=?", (party_id,)).fetchall():
                entries.append((p["payment_date"], f"دریافت وجه ({p['method']}) {p['notes'] or ''}".strip(), 0.0, float(p["amount"])))
        else:
            for r in db.conn.execute("SELECT purchase_date, invoice_number, total_amount, paid_amount FROM purchases WHERE supplier_id = ?", (party_id,)).fetchall():
                entries.append((r["purchase_date"], f"فاکتور خرید {r['invoice_number']}", float(r["total_amount"]), float(r["paid_amount"])))
            for p in db.conn.execute("SELECT payment_date, method, amount, notes FROM payments WHERE party_type='supplier' AND party_id=?", (party_id,)).fetchall():
                entries.append((p["payment_date"], f"پرداخت وجه ({p['method']}) {p['notes'] or ''}".strip(), 0.0, float(p["amount"])))

        entries.sort(key=lambda x: x[0])
        running = 0.0
        excel_rows: list[list[Any]] = []
        tbl = QTableWidget(len(entries), 5)
        tbl.setHorizontalHeaderLabels(["تاریخ", "شرح سند", "بدهکار / فاکتور", "بستانکار / پرداخت", "مانده"])
        style_table(tbl)
        tbl.setMinimumHeight(340)
        for i, (dt, desc, debit, credit) in enumerate(entries):
            running += debit - credit
            c0 = QTableWidgetItem(to_jalali(dt)); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c2 = QTableWidgetItem(fmt_money(debit) if debit else "—"); c2.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c3 = QTableWidgetItem(fmt_money(credit) if credit else "—"); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c4 = make_status_item(fmt_money(running, cur), "warn" if running > 0 else "ok")
            tbl.setItem(i, 0, c0)
            tbl.setItem(i, 1, QTableWidgetItem(desc))
            tbl.setItem(i, 2, c2)
            tbl.setItem(i, 3, c3)
            tbl.setItem(i, 4, c4)
            excel_rows.append([to_jalali(dt), desc, round(debit), round(credit), round(running)])

        btn_xl = QPushButton("خروجی اکسل معین (.xlsx)")
        btn_xl.setProperty("secondary", True)
        btn_xl.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xl.clicked.connect(
            lambda: export_table_csv(
                self,
                f"ledger-{party_name}.xlsx",
                ["تاریخ (شمسی)", "شرح سند", f"بدهکار ({cur})", f"بستانکار ({cur})", f"مانده ({cur})"],
                excel_rows,
                title=f"گردش حساب معین — {party_name}",
                subtitle=f"نوع طرف حساب: {'مشتری' if is_cust else 'تأمین‌کننده'}  |  مانده نهایی: {fmt_money(running, cur)}",
                money_cols={2, 3, 4},
                center_cols={0},
                summary_row=["جمع / مانده نهایی", "", round(sum(x[2] for x in excel_rows)), round(sum(x[3] for x in excel_rows)), round(running)],
            )
        )
        self.footer_extra_layout.addWidget(btn_xl)
        if entries:
            self.add_widget(tbl)
        else:
            self.add_widget(make_empty_state("گردش حسابی ثبت نشده است"))
        self.finalize_height(640)


# ---------------- INVENTORY KARDEX DIALOG (کاردکس کالا) ----------------
class KardexDialog(DialogShell):
    def __init__(self, db: Database, product: dict[str, Any], parent: QWidget | None = None) -> None:
        super().__init__(
            f"کاردکس کالا — {product['name']}",
            f"کد فنی: {product['code']}  •  موجودی فعلی: {product['stock']:g} {product['unit']}",
            parent=parent,
            width=860,
            ok_text="بستن",
        )
        self.cancel_btn.setVisible(False)
        self.ok_btn.clicked.connect(self.accept)

        rows = db.conn.execute(
            "SELECT * FROM stock_movements WHERE product_id = ? ORDER BY id DESC",
            (product["id"],),
        ).fetchall()

        excel_rows: list[list[Any]] = []
        tbl = QTableWidget(len(rows), 6)
        tbl.setHorizontalHeaderLabels(["تاریخ", "نوع گردش", "تعداد تغییر", "موجودی قبل", "موجودی بعد", "مرجع / شرح"])
        style_table(tbl)
        tbl.setMinimumHeight(340)
        for i, r in enumerate(rows):
            qty = float(r["qty_change"])
            c0 = QTableWidgetItem(to_jalali(r["move_date"])); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c2 = make_status_item(f"+{qty:g}" if qty > 0 else f"{qty:g}", "ok" if qty > 0 else "danger")
            c3 = QTableWidgetItem(f"{r['stock_before']:g}"); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            c4 = QTableWidgetItem(f"{r['stock_after']:g}"); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            ref_txt = " — ".join(x for x in [r["ref_number"], r["note"]] if x)
            tbl.setItem(i, 0, c0)
            tbl.setItem(i, 1, QTableWidgetItem(r["move_type"]))
            tbl.setItem(i, 2, c2)
            tbl.setItem(i, 3, c3)
            tbl.setItem(i, 4, c4)
            tbl.setItem(i, 5, QTableWidgetItem(ref_txt or "—"))
            excel_rows.append([to_jalali(r["move_date"]), r["move_type"], qty, float(r["stock_before"]), float(r["stock_after"]), ref_txt])

        btn_xl = QPushButton("خروجی اکسل کاردکس (.xlsx)")
        btn_xl.setProperty("secondary", True)
        btn_xl.clicked.connect(
            lambda: export_table_csv(
                self,
                f"kardex-{product['code']}.xlsx",
                ["تاریخ (شمسی)", "نوع گردش", "تغییر تعداد", "موجودی قبل", "موجودی بعد", "مرجع / شرح"],
                excel_rows,
                title=f"کاردکس کالا — {product['name']}",
                subtitle=f"کد فنی: {product['code']}  |  موجودی فعلی: {product['stock']:g} {product['unit']}",
                center_cols={0, 2, 3, 4},
            )
        )
        self.footer_extra_layout.addWidget(btn_xl)
        if rows:
            self.add_widget(tbl)
        else:
            self.add_widget(make_empty_state("گردش انباری برای این قطعه ثبت نشده است", "از این پس هر خرید، فروش، مرجوعی و انبارگردانی اینجا ثبت می‌شود."))
        self.finalize_height(640)


# ---------------- STOCK ADJUSTMENT / STOCKTAKE DIALOG ----------------
class StockAdjustDialog(DialogShell):
    def __init__(self, db: Database, product: dict[str, Any], parent: QWidget | None = None) -> None:
        super().__init__(
            f"انبارگردانی و تعدیل موجودی — {product['name']}",
            f"موجودی سیستم: {product['stock']:g} {product['unit']}",
            parent=parent,
            width=480,
            ok_text="ثبت تعدیل موجودی",
        )
        self.db = db
        self.product = product
        self.new_qty = QtyInput(float(product["stock"]), allow_decimal=True)
        self.reason = QComboBox()
        self.reason.addItems(["انبارگردانی (مغایرت)", "موجودی اولیه", "ضایعات / خرابی", "مرجوعی دستی"])
        self.note_e = QLineEdit()
        self.note_e.setPlaceholderText("توضیحات اختیاری...")
        self.add_field(f"موجودی واقعی شمارش‌شده ({product['unit']})", self.new_qty)
        self.add_field("علت تعدیل", self.reason)
        self.add_field("توضیحات", self.note_e)
        self.ok_btn.clicked.connect(self.save)
        self.finalize_height()

    def save(self) -> None:
        sb = float(self.product["stock"])
        sa = max(0.0, float(self.new_qty.value()))
        delta = sa - sb
        if delta == 0:
            self.accept()
            return
        self.db.conn.execute("UPDATE products SET stock = ? WHERE id = ?", (sa, self.product["id"]))
        self.db.record_stock_move(
            self.product["id"],
            date.today().isoformat(),
            self.reason.currentText(),
            delta,
            sb,
            sa,
            "ADJ",
            self.note_e.text().strip(),
        )
        self.db.conn.commit()
        self.accept()


# ---------------- BULK PRICE UPDATE DIALOG ----------------
class BulkPriceDialog(DialogShell):
    def __init__(self, db: Database, parent: QWidget | None = None) -> None:
        super().__init__(
            "تغییر قیمت گروهی درصدی",
            "افزایش یا کاهش همزمان قیمت فروش قطعات بر اساس درصد (کل انبار یا یک دسته‌بندی)",
            parent=parent,
            width=500,
            ok_text="اعمال تغییر قیمت",
        )
        self.db = db
        self.cat_c = QComboBox()
        self.cat_c.addItem("همه دسته‌بندی‌ها", "")
        for c in PRODUCT_CATEGORIES:
            self.cat_c.addItem(c, c)
        self.dir_c = QComboBox()
        self.dir_c.addItem("افزایش قیمت (+)", 1)
        self.dir_c.addItem("کاهش قیمت (−)", -1)
        self.pct_in = QtyInput(10, allow_decimal=True)
        self.round_c = QComboBox()
        self.round_c.addItem("رند کردن به ۱٬۰۰۰ تومان", 1000)
        self.round_c.addItem("رند کردن به ۱۰٬۰۰۰ تومان", 10000)
        self.round_c.addItem("بدون رند کردن", 1)
        self.add_field("محدوده تغییر قیمت", self.cat_c)
        self.add_two_col(("نوع تغییر", self.dir_c), ("درصد (%)", self.pct_in))
        self.add_field("نحوه رند کردن قیمت جدید", self.round_c)
        self.ok_btn.clicked.connect(self.save)
        self.finalize_height()

    def save(self) -> None:
        pct = max(0.0, float(self.pct_in.value()))
        if pct <= 0:
            self.reject()
            return
        cat = self.cat_c.currentData()
        mult = 1.0 + (self.dir_c.currentData() * pct / 100.0)
        rnd = int(self.round_c.currentData())
        if QMessageBox.question(
            self,
            "تأیید تغییر قیمت گروهی",
            f"آیا از {'افزایش' if self.dir_c.currentData() > 0 else 'کاهش'} {pct:g}% قیمت فروش {'همه کالاها' if not cat else f'دسته «{cat}»'} مطمئن هستید؟",
        ) != QMessageBox.StandardButton.Yes:
            return
        if cat:
            prods = self.db.conn.execute("SELECT id, sale_price FROM products WHERE category = ?", (cat,)).fetchall()
        else:
            prods = self.db.conn.execute("SELECT id, sale_price FROM products").fetchall()
        for p in prods:
            np = max(0.0, float(p["sale_price"]) * mult)
            if rnd > 1:
                np = round(np / rnd) * rnd
            else:
                np = round(np)
            self.db.conn.execute("UPDATE products SET sale_price = ? WHERE id = ?", (np, p["id"]))
        self.db.conn.commit()
        QMessageBox.information(self, "انجام شد", f"قیمت فروش {len(prods)} قطعه به‌روزرسانی شد.")
        self.accept()


# ---------------- MAIN WINDOW ----------------
class MainWindow(QMainWindow):
    def __init__(self, db: Database) -> None:
        super().__init__()
        self.db = db
        self.report_from_iso: str | None = None
        self.report_to_iso: str | None = None
        self.report_preset: str = "all"
        self.sales_from_iso: str | None = None
        self.sales_to_iso: str | None = None
        self.setWindowTitle("Easy حساب — نرم‌افزار حسابداری لوازم یدکی خودرو")
        self.setMinimumSize(880, 540)
        fit_window_to_screen(self, 1360, 840, min_w=880, min_h=540)
        self.setLayoutDirection(Qt.LayoutDirection.RightToLeft)

        root = QWidget()
        self.setCentralWidget(root)
        main_lay = QHBoxLayout(root)
        main_lay.setContentsMargins(0, 0, 0, 0)
        main_lay.setSpacing(0)

        # Sidebar (dark slate)
        sidebar = QFrame()
        sidebar.setObjectName("Sidebar")
        sidebar.setFixedWidth(252)
        s_lay = QVBoxLayout(sidebar)
        s_lay.setContentsMargins(14, 18, 14, 16)
        s_lay.setSpacing(4)

        brand_box = QFrame()
        brand_box.setObjectName("SidebarBrand")
        bb_lay = QHBoxLayout(brand_box)
        bb_lay.setContentsMargins(6, 4, 6, 14)
        bb_lay.setSpacing(12)
        icon_box = QFrame()
        icon_box.setObjectName("BrandIconBox")
        icon_box.setFixedSize(38, 38)
        ib_lay = QVBoxLayout(icon_box)
        ib_lay.setContentsMargins(0, 0, 0, 0)
        ib_lay.setAlignment(Qt.AlignmentFlag.AlignCenter)
        ib_lbl = QLabel()
        ib_lbl.setPixmap(make_icon("brand", "#ffffff", 20).pixmap(20, 20))
        ib_lbl.setStyleSheet("background: transparent; border: none;")
        ib_lay.addWidget(ib_lbl)
        bb_lay.addWidget(icon_box)
        bt = QVBoxLayout()
        bt.setSpacing(1)
        logo = QLabel("Easy حساب")
        logo.setStyleSheet("color: #ffffff; font-size: 17px; font-weight: 700; background: transparent;")
        logo_sub = QLabel("حسابداری لوازم یدکی")
        logo_sub.setStyleSheet("color: #94a3b8; font-size: 11px; background: transparent;")
        bt.addWidget(logo)
        bt.addWidget(logo_sub)
        bb_lay.addLayout(bt)
        bb_lay.addStretch()
        s_lay.addWidget(brand_box)

        self.nav_buttons: list[QPushButton] = []
        self.nav_icon_names = [
            "dashboard",
            "sales",
            "inventory",
            "purchases",
            "expenses",
            "customers",
            "cheques",
            "reports",
            "treasury",
            "settings",
        ]
        nav_defs = [
            "داشبورد",
            "فاکتور و پیش‌فاکتور",
            "انبار و کالاها",
            "خرید و تأمین‌کنندگان",
            "هزینه‌های مغازه",
            "مشتریان و بدهکاران",
            "مدیریت چک‌ها",
            "گزارش سود و زیان",
            "خزانه‌داری و بانک",
            "تنظیمات و پشتیبان",
        ]
        for idx, title in enumerate(nav_defs):
            if idx == 9:
                s_lay.addSpacing(8)
                div = QFrame()
                div.setObjectName("SidebarDivider")
                s_lay.addWidget(div)
                s_lay.addSpacing(8)
            b = QPushButton(f"  {title}")
            b.setProperty("nav_title", title)
            b.setIcon(make_icon(self.nav_icon_names[idx], "#94a3b8", 17))
            b.setIconSize(QSize(17, 17))
            b.setMinimumHeight(39)
            b.setCursor(Qt.CursorShape.PointingHandCursor)
            b.clicked.connect(lambda _=False, i=idx: self.go_page(i))
            s_lay.addWidget(b)
            self.nav_buttons.append(b)
        s_lay.addStretch()

        user_card = QFrame()
        user_card.setObjectName("SidebarUserCard")
        uc_lay = QVBoxLayout(user_card)
        uc_lay.setContentsMargins(12, 10, 12, 10)
        uc_lay.setSpacing(3)
        self.user_footer = QLabel(f"کاربر: {db.current_username()}")
        self.user_footer.setStyleSheet("color: #f8fafc; font-size: 12px; font-weight: 600; background: transparent; border: none;")
        kbd_hint = QLabel("F2: فروش  |  F3: پیش‌فاکتور\nF4: خرید  |  F6: دریافت/پرداخت")
        kbd_hint.setStyleSheet("color: #94a3b8; font-size: 10px; line-height: 1.4; background: transparent; border: none;")
        uc_lay.addWidget(self.user_footer)
        uc_lay.addWidget(kbd_hint)
        s_lay.addWidget(user_card)

        main_lay.addWidget(sidebar)

        # Right area: Topbar + Pages
        right = QVBoxLayout()
        right.setContentsMargins(0, 0, 0, 0)
        right.setSpacing(0)

        topbar = QFrame()
        topbar.setObjectName("TopBar")
        topbar.setFixedHeight(64)
        tb_lay = QHBoxLayout(topbar)
        tb_lay.setContentsMargins(24, 0, 24, 0)
        tb_lay.setSpacing(10)
        self.page_title_lbl = QLabel("داشبورد")
        self.page_title_lbl.setStyleSheet("font-size: 17px; font-weight: 700; color: #0f172a; background: transparent;")
        tb_lay.addWidget(self.page_title_lbl)
        tb_lay.addStretch()
        today_lbl = QLabel(f"امروز {today_jalali()}")
        today_lbl.setStyleSheet("color: #64748b; font-size: 12px; font-weight: 500; background: transparent;")
        tb_lay.addWidget(today_lbl)
        btn_tb_pay = QPushButton("دریافت / پرداخت (F6)")
        style_button(btn_tb_pay, "secondary", min_h=36)
        btn_tb_pay.clicked.connect(lambda: self.open_quick_payment("customer"))
        tb_lay.addWidget(btn_tb_pay)
        btn_new_sale = QPushButton(" فاکتور فروش جدید (F2)")
        btn_new_sale.setIcon(make_icon("plus", "#ffffff", 15))
        btn_new_sale.setIconSize(QSize(15, 15))
        style_button(btn_new_sale, "primary", min_h=38)
        btn_new_sale.clicked.connect(self.open_new_sale)
        tb_lay.addWidget(btn_new_sale)
        right.addWidget(topbar)

        self.stack = QStackedWidget()
        self.pages = [QWidget() for _ in nav_defs]
        for p in self.pages:
            self.stack.addWidget(p)
        right.addWidget(self.stack, 1)
        main_lay.addLayout(right, 1)

        # Accounting keyboard shortcuts (Holoo / Mahak style)
        QShortcut(QKeySequence("F2"), self).activated.connect(self.open_new_sale)
        QShortcut(QKeySequence("F3"), self).activated.connect(self.open_new_quote)
        QShortcut(QKeySequence("F4"), self).activated.connect(self.open_new_purchase)
        QShortcut(QKeySequence("F5"), self).activated.connect(lambda: self.rebuild_page(self.stack.currentIndex()))
        QShortcut(QKeySequence("F6"), self).activated.connect(lambda: self.open_quick_payment("customer"))
        QShortcut(QKeySequence("F7"), self).activated.connect(lambda: self.go_page(2))
        QShortcut(QKeySequence("F8"), self).activated.connect(lambda: self.go_page(0))
        QShortcut(QKeySequence("F9"), self).activated.connect(lambda: self.go_page(7))

        self.go_page(0)

    def currency(self) -> str:
        return self.db.settings()["currency"]

    def go_page(self, idx: int) -> None:
        for i, b in enumerate(self.nav_buttons):
            active = i == idx
            b.setProperty("active", "true" if active else "false")
            b.setIcon(make_icon(self.nav_icon_names[i], "#ffffff" if active else "#94a3b8", 17))
            repolish(b)
        self.page_title_lbl.setText(self.nav_buttons[idx].property("nav_title"))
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
        lay.setContentsMargins(24, 20, 24, 24)
        lay.setSpacing(16)
        return lay

    def _clear_sub(self, lay: Any) -> None:
        while lay.count():
            item = lay.takeAt(0)
            if item.widget():
                item.widget().deleteLater()
            elif item.layout():
                self._clear_sub(item.layout())

    def open_new_sale(self) -> None:
        dlg = SaleDialog(self.db, self, is_quote=False)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            self.rebuild_page(self.stack.currentIndex())
            if dlg.want_print and dlg.saved_sale_id:
                self.print_sale_html(dlg.saved_sale_id)
            else:
                QMessageBox.information(self, "ثبت شد", "فاکتور فروش ثبت، موجودی انبار و صندوق به‌روزرسانی شد.")

    def open_new_quote(self) -> None:
        dlg = SaleDialog(self.db, self, is_quote=True)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            self.rebuild_page(self.stack.currentIndex())
            if dlg.want_print and dlg.saved_quote_id:
                self.print_quote_html(dlg.saved_quote_id)
            else:
                QMessageBox.information(self, "ثبت شد", "پیش‌فاکتور جدید ذخیره شد. از بخش «فاکتور و پیش‌فاکتور» می‌توانید آن را به فاکتور تبدیل کنید.")

    def open_new_purchase(self) -> None:
        prods = self.db.conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        if not prods:
            QMessageBox.information(self, "توجه", "ابتدا حداقل یک قطعه در انبار ثبت کنید.")
            return
        dlg = PurchaseDialog(self.db, self)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            self.rebuild_page(self.stack.currentIndex())
            QMessageBox.information(self, "ثبت شد", "فاکتور خرید ثبت و موجودی، کاردکس و میانگین خرید به‌روزرسانی شد.")

    def open_quick_payment(self, party_type: str = "customer", party_id: int | None = None) -> None:
        tbl = "customers" if party_type == "customer" else "suppliers"
        if not self.db.conn.execute(f"SELECT COUNT(*) FROM {tbl}").fetchone()[0]:
            label = "مشتری" if party_type == "customer" else "تأمین‌کننده"
            QMessageBox.information(self, "توجه", f"ابتدا حداقل یک {label} ثبت کنید.")
            return
        dlg = PaymentDialog(self.db, self, party_type=party_type, party_id=party_id)
        if dlg.exec() == QDialog.DialogCode.Accepted:
            self.rebuild_page(self.stack.currentIndex())

    def rebuild_page(self, idx: int) -> None:
        builders = [
            self.build_dashboard,
            self.build_sales,
            self.build_inventory,
            self.build_purchases,
            self.build_expenses,
            self.build_customers,
            self.build_cheques,
            self.build_reports,
            self.build_treasury,
            self.build_settings,
        ]
        builders[idx](self.pages[idx])
        repolish_buttons(self.pages[idx])

    # ---- 0. DASHBOARD ----
    def build_dashboard(self, page: QWidget) -> None:
        outer = self.clear_layout(page)
        outer.setContentsMargins(0, 0, 0, 0)
        container = QWidget()
        container.setObjectName("TransparentWrap")
        lay = QVBoxLayout(container)
        lay.setContentsMargins(24, 20, 24, 24)
        lay.setSpacing(16)

        cur = self.currency()
        sales = self.db.conn.execute("SELECT * FROM sales ORDER BY sale_date DESC, id DESC").fetchall()
        active_sales = [r for r in sales if r["status"] != "مرجوعی"]
        exps = self.db.conn.execute("SELECT * FROM expenses WHERE is_commission_payout = 0").fetchall()
        custs = self.db.conn.execute("SELECT * FROM customers").fetchall()
        sups = self.db.conn.execute("SELECT * FROM suppliers").fetchall()
        low = self.db.conn.execute("SELECT * FROM products WHERE stock <= min_stock ORDER BY stock ASC").fetchall()
        accounts = self.db.list_accounts()
        total_cash = sum(float(a["balance"]) for a in accounts)
        soon_iso = (date.today() + timedelta(days=7)).isoformat()
        due_cheques = self.db.conn.execute(
            "SELECT COUNT(*), COALESCE(SUM(amount), 0) FROM cheques WHERE status = 'در جریان' AND due_date <= ?",
            (soon_iso,),
        ).fetchone()
        sup_debt = sum(max(0.0, float(s["balance"])) for s in sups)

        net_sales = sum(r["total_amount"] for r in active_sales)
        gross = sum(r["gross_profit"] for r in active_sales)
        comm = sum(r["commission_amount"] for r in active_sales)
        op_exp = sum(r["amount"] for r in exps)
        net_profit = gross - op_exp - comm
        receivables = sum(max(0.0, float(r["balance"])) for r in custs)

        if not sales and not self.db.conn.execute("SELECT COUNT(*) FROM products").fetchone()[0]:
            banner = QFrame()
            banner.setObjectName("InfoBanner")
            bl = QHBoxLayout(banner)
            bl.setContentsMargins(18, 14, 18, 14)
            bl.setSpacing(12)
            msg = QLabel("فروشگاه شما آماده ثبت اطلاعات است. می‌توانید اطلاعات نمونه را برای آشنایی سریع بارگذاری کنید.")
            msg.setStyleSheet("color: #1e3a8a; font-size: 13px; font-weight: 500; background: transparent;")
            bl.addWidget(msg, 1)
            btn_seed = QPushButton("بارگذاری اطلاعات نمونه")
            btn_seed.setProperty("secondary", True)
            btn_seed.setCursor(Qt.CursorShape.PointingHandCursor)
            btn_seed.clicked.connect(lambda: (self.db.seed_demo(), self.rebuild_page(0)))
            bl.addWidget(btn_seed)
            lay.addWidget(banner)

        cards = QGridLayout()
        cards.setSpacing(14)
        cards.addWidget(make_card("فروش خالص کل", fmt_money(net_sales, cur), f"{len(active_sales)} فاکتور فروش"), 0, 0)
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
        cards.addWidget(
            make_card(
                "موجودی کل صندوق و بانک",
                fmt_money(total_cash, cur),
                f"{len(accounts)} حساب فعال",
                "#1d4ed8",
            ),
            0,
            2,
        )
        cards.addWidget(
            make_card(
                "مطالبات مشتریان (نسیه)",
                fmt_money(receivables, cur),
                f"بدهی به تأمین‌کنندگان: {fmt_money(sup_debt)}",
                "#d97706",
            ),
            0,
            3,
        )
        lay.addLayout(cards)

        # Quick Actions Bar (responsive 2x3 grid so buttons never clip on narrower screens)
        qa_panel, qa_lay = make_panel(content_margins=(16, 12, 16, 12))
        qa_lay.setSpacing(10)
        qa_top = QHBoxLayout()
        qa_top.setSpacing(10)
        qa_lbl = QLabel("دسترسی سریع")
        qa_lbl.setStyleSheet("color: #334155; font-size: 12px; font-weight: 700; background: transparent;")
        qa_top.addWidget(qa_lbl)
        qa_top.addStretch()
        if due_cheques[0] > 0:
            ch_btn = QPushButton(f"هشدار چک سررسید: {due_cheques[0]} فقره ({fmt_money(due_cheques[1], cur)})")
            style_button(ch_btn, "danger", min_h=34)
            ch_btn.clicked.connect(lambda: self.go_page(6))
            qa_top.addWidget(ch_btn)
        else:
            exp_mini = QLabel(f"هزینه‌ها: {fmt_money(op_exp + comm, cur)}")
            exp_mini.setStyleSheet("color: #64748b; font-size: 12px; font-weight: 600; background: transparent;")
            qa_top.addWidget(exp_mini)
        qa_lay.addLayout(qa_top)

        qa_grid = QGridLayout()
        qa_grid.setSpacing(10)
        qa_items = [
            ("فاکتور فروش (F2)", True, self.open_new_sale),
            ("پیش‌فاکتور (F3)", False, self.open_new_quote),
            ("فاکتور خرید (F4)", False, self.open_new_purchase),
            ("دریافت از مشتری (F6)", False, lambda: self.open_quick_payment("customer")),
            ("پرداخت به تأمین‌کننده", False, lambda: self.open_quick_payment("supplier")),
            ("خزانه‌داری و بانک", False, lambda: self.go_page(8)),
        ]
        for qidx, (label, is_primary, fn) in enumerate(qa_items):
            b = QPushButton(label)
            style_button(b, "primary" if is_primary else "secondary", min_h=36, expand_x=True)
            b.clicked.connect(lambda _checked=False, f=fn: f())
            r, c = divmod(qidx, 3)
            qa_grid.addWidget(b, r, c)
        qa_lay.addLayout(qa_grid)
        lay.addWidget(qa_panel)

        split = QHBoxLayout()
        split.setSpacing(16)

        low_panel, low_lay = make_panel(
            "هشدار کمبود موجودی",
            f"{len(low)} قطعه نیازمند تأمین",
            "مشاهده انبار",
            lambda: self.go_page(2),
        )
        if low:
            t_low = QTableWidget(len(low), 3)
            t_low.setHorizontalHeaderLabels(["نام قطعه", "کد فنی", "موجودی / حداقل"])
            style_table(t_low)
            t_low.setMinimumHeight(240)
            configure_table_columns(t_low, stretch_cols=[0], resize_cols=[1, 2])
            for i, p in enumerate(low):
                t_low.setItem(i, 0, QTableWidgetItem(p["name"]))
                c_it = QTableWidgetItem(p["code"])
                c_it.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                t_low.setItem(i, 1, c_it)
                t_low.setItem(i, 2, make_status_item(f"{p['stock']:g} / {p['min_stock']:g}", "danger"))
            low_lay.addWidget(t_low, 1)
        else:
            low_lay.addWidget(make_empty_state("کمبود موجودی وجود ندارد", "تمامی قطعات انبار بالای حداقل هشدار هستند."), 1)
        split.addWidget(low_panel, 1)

        recent = active_sales[:8]
        rec_panel, rec_lay = make_panel(
            "آخرین فاکتورهای فروش",
            f"نمایش {len(recent)} فاکتور اخیر",
            "همه فاکتورها",
            lambda: self.go_page(1),
        )
        if recent:
            t_recent = QTableWidget(len(recent), 4)
            t_recent.setHorizontalHeaderLabels(["شماره فاکتور", "تاریخ", "مشتری", "جمع کل"])
            style_table(t_recent)
            t_recent.setMinimumHeight(240)
            configure_table_columns(t_recent, stretch_cols=[2], resize_cols=[0, 1, 3])
            t_recent.setToolTip("برای مشاهده جزئیات فاکتور روی ردیف دابل‌کلیک کنید")
            for i, r in enumerate(recent):
                inv = QTableWidgetItem(r["invoice_number"])
                inv.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                inv.setData(Qt.ItemDataRole.UserRole, int(r["id"]))
                dt = QTableWidgetItem(to_jalali(r["sale_date"]))
                dt.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                amt = QTableWidgetItem(fmt_money(r["total_amount"], cur))
                amt.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                t_recent.setItem(i, 0, inv)
                t_recent.setItem(i, 1, dt)
                t_recent.setItem(i, 2, QTableWidgetItem(r["customer_name"]))
                t_recent.setItem(i, 3, amt)

            def on_recent_dbl(row: int, _col: int) -> None:
                it0 = t_recent.item(row, 0)
                if it0:
                    sid = it0.data(Qt.ItemDataRole.UserRole)
                    if sid:
                        SaleDetailDialog(self.db, int(sid), self, on_print=self.print_sale_html).exec()

            t_recent.cellDoubleClicked.connect(on_recent_dbl)
            rec_lay.addWidget(t_recent, 1)
        else:
            rec_lay.addWidget(make_empty_state("هنوز فاکتوری ثبت نشده", "با فشردن دکمه فاکتور جدید یا کلید F2 اولین فروش را ثبت کنید.", "ثبت فاکتور جدید", self.open_new_sale), 1)
        split.addWidget(rec_panel, 1)
        lay.addLayout(split, 1)
        outer.addWidget(wrap_scroll(container))

    # ---- 1. SALES & QUOTES ----
    def build_sales(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        all_rows = self.db.conn.execute("SELECT * FROM sales ORDER BY sale_date DESC, id DESC").fetchall()
        quote_rows = self.db.conn.execute("SELECT * FROM quotes ORDER BY quote_date DESC, id DESC").fetchall()
        cur = self.currency()

        filtered_holder: dict[str, list[Any]] = {"rows": list(all_rows)}

        def sales_range_label() -> str:
            if self.sales_from_iso and self.sales_to_iso:
                if self.sales_from_iso == self.sales_to_iso:
                    return f"تاریخ: {to_jalali(self.sales_from_iso)}"
                return f"از {to_jalali(self.sales_from_iso)} تا {to_jalali(self.sales_to_iso)}"
            return "همه تاریخ‌ها"

        def do_export_sales() -> None:
            ex_rows = filtered_holder["rows"]
            tot_amt = sum(float(r["total_amount"]) for r in ex_rows)
            tot_prof = sum(float(r["net_profit"]) for r in ex_rows)
            export_table_csv(
                self,
                f"sales-{today_jalali().replace('/', '-')}.xlsx",
                ["شماره فاکتور", "تاریخ (شمسی)", "مشتری", f"جمع کل ({cur})", f"سود خالص ({cur})", "وضعیت"],
                [
                    [
                        r["invoice_number"],
                        to_jalali(r["sale_date"]),
                        r["customer_name"],
                        round(float(r["total_amount"])),
                        round(float(r["net_profit"])),
                        r["status"],
                    ]
                    for r in ex_rows
                ],
                title=f"گزارش فاکتورهای فروش — {self.db.settings()['shop_name']}",
                subtitle=f"بازه گزارش: {sales_range_label()}  |  تعداد فاکتور: {len(ex_rows)}  |  تاریخ صدور: {today_jalali()}",
                money_cols={3, 4},
                center_cols={0, 1, 5},
                summary_row=["جمع کل", "", f"{len(ex_rows)} فاکتور", round(tot_amt), round(tot_prof), ""],
            )

        btn_quote = QPushButton("پیش‌فاکتور جدید (F3)")
        btn_quote.setProperty("secondary", True)
        btn_quote.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_quote.clicked.connect(self.open_new_quote)

        btn_csv = QPushButton("خروجی اکسل (.xlsx)")
        btn_csv.setProperty("secondary", True)
        btn_csv.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_csv.clicked.connect(do_export_sales)
        lay.addLayout(
            make_page_header(
                "فاکتور فروش و پیش‌فاکتور",
                f"{len(all_rows)} فاکتور فروش  •  {len(quote_rows)} پیش‌فاکتور  •  فیلتر: {sales_range_label()}",
                [btn_quote, btn_csv],
            )
        )

        tabs = QTabWidget()
        tab_sales = QWidget()
        ts_lay = QVBoxLayout(tab_sales)
        ts_lay.setContentsMargins(0, 12, 0, 0)
        ts_lay.setSpacing(12)

        # Search + Shamsi date-range filter strip
        filter_panel, fp_lay = make_panel(content_margins=(14, 12, 14, 12))
        f_row = QHBoxLayout()
        f_row.setSpacing(10)
        search_input = QLineEdit()
        search_input.setPlaceholderText("جستجو بر اساس شماره فاکتور، نام مشتری یا معرف...")
        f_row.addWidget(search_input, 2)

        today_iso = date.today().isoformat()
        from_e = JalaliDateEdit(self.sales_from_iso or today_iso)
        from_e.setFixedWidth(180)
        to_e = JalaliDateEdit(self.sales_to_iso or today_iso)
        to_e.setFixedWidth(180)
        btn_apply = QPushButton("اعمال تاریخ")
        style_button(btn_apply, "primary", min_h=36)
        btn_clear_dt = QPushButton("همه تاریخ‌ها")
        style_button(btn_clear_dt, "secondary", min_h=36)

        f_row.addWidget(QLabel("از:"))
        f_row.addWidget(from_e)
        f_row.addWidget(QLabel("تا:"))
        f_row.addWidget(to_e)
        f_row.addWidget(btn_apply)
        f_row.addWidget(btn_clear_dt)
        fp_lay.addLayout(f_row)
        ts_lay.addWidget(filter_panel)

        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        tbl = QTableWidget(0, 7)
        tbl.setHorizontalHeaderLabels(["شماره", "تاریخ", "مشتری", "جمع کل", "سود خالص", "وضعیت", "عملیات"])
        style_table(tbl)
        configure_table_columns(tbl, stretch_cols=[2], resize_cols=[0, 1, 3, 4, 5], fixed_cols={6: 335})
        empty = make_empty_state("فاکتوری برای نمایش وجود ندارد", "بازه تاریخ یا عبارت جستجو را تغییر دهید یا فاکتور جدید ثبت کنید.", "فاکتور فروش جدید", self.open_new_sale)
        p_lay.addWidget(tbl, 1)
        p_lay.addWidget(empty, 1)
        ts_lay.addWidget(panel, 1)

        def open_sale_detail(sid: int) -> None:
            SaleDetailDialog(self.db, sid, self, on_print=self.print_sale_html).exec()

        tbl.cellDoubleClicked.connect(
            lambda row, _col: open_sale_detail(int(tbl.item(row, 0).data(Qt.ItemDataRole.UserRole)))
            if tbl.item(row, 0) and tbl.item(row, 0).data(Qt.ItemDataRole.UserRole)
            else None
        )

        def populate(q_raw: str = "") -> None:
            q = normalize_search_text(q_raw)
            rows = []
            for r in all_rows:
                sd = r["sale_date"] or ""
                if self.sales_from_iso and sd < self.sales_from_iso:
                    continue
                if self.sales_to_iso and sd > self.sales_to_iso:
                    continue
                if (
                    q
                    and q not in normalize_search_text(r["invoice_number"] or "")
                    and q not in normalize_search_text(r["customer_name"] or "")
                    and q not in normalize_search_text(r["referrer_name"] or "")
                ):
                    continue
                rows.append(r)
            filtered_holder["rows"] = rows
            has_rows = len(rows) > 0
            tbl.setVisible(has_rows)
            empty.setVisible(not has_rows)
            tbl.setRowCount(len(rows))
            for i, r in enumerate(rows):
                is_ret = r["status"] == "مرجوعی"
                c0 = QTableWidgetItem(r["invoice_number"])
                c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c0.setData(Qt.ItemDataRole.UserRole, int(r["id"]))
                c1 = QTableWidgetItem(to_jalali(r["sale_date"]))
                c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                disp_tot = r["returned_amount"] if is_ret else r["total_amount"]
                c3 = QTableWidgetItem(f"{fmt_money(disp_tot)}" + (" (مرجوعی)" if is_ret else ""))
                c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c4 = make_status_item("—" if is_ret else fmt_money(r["net_profit"]), "neutral" if is_ret else ("ok" if r["net_profit"] >= 0 else "danger"))
                st_tone = "danger" if is_ret else ("ok" if r["status"] == "تسویه‌شده" else "warn")
                c5 = make_status_item(r["status"], st_tone)
                tbl.setItem(i, 0, c0)
                tbl.setItem(i, 1, c1)
                tbl.setItem(i, 2, QTableWidgetItem(r["customer_name"]))
                tbl.setItem(i, 3, c3)
                tbl.setItem(i, 4, c4)
                tbl.setItem(i, 5, c5)
                actions: list[tuple[str, str, Callable[[], None]]] = [
                    ("مشاهده", "default", lambda sid=r["id"]: open_sale_detail(sid)),
                    ("چاپ", "default", lambda sid=r["id"]: self.print_sale_html(sid)),
                ]
                if not is_ret:
                    actions.append(("مرجوعی", "default", lambda sid=r["id"]: self.return_sale(sid)))
                actions.append(("حذف", "danger", lambda sid=r["id"]: self.delete_sale(sid)))
                tbl.setCellWidget(i, 6, make_row_actions(actions))

        def apply_sales_range() -> None:
            f_iso = from_e.iso_date()
            t_iso = to_e.iso_date()
            if f_iso > t_iso:
                f_iso, t_iso = t_iso, f_iso
            self.sales_from_iso = f_iso
            self.sales_to_iso = t_iso
            self.rebuild_page(self.stack.currentIndex())

        def clear_sales_range() -> None:
            self.sales_from_iso = None
            self.sales_to_iso = None
            self.rebuild_page(self.stack.currentIndex())

        btn_apply.clicked.connect(apply_sales_range)
        btn_clear_dt.clicked.connect(clear_sales_range)
        search_input.textChanged.connect(populate)
        populate("")

        # Tab 2: Pre-Invoices / Quotes
        tab_quotes = QWidget()
        tq_lay = QVBoxLayout(tab_quotes)
        tq_lay.setContentsMargins(0, 12, 0, 0)
        q_panel, qp_lay = make_panel(content_margins=(0, 0, 0, 0))
        if quote_rows:
            qt = QTableWidget(len(quote_rows), 6)
            qt.setHorizontalHeaderLabels(["شماره", "تاریخ", "مشتری", "جمع کل", "وضعیت", "عملیات"])
            style_table(qt)
            configure_table_columns(qt, stretch_cols=[2], resize_cols=[0, 1, 3, 4], fixed_cols={5: 375})

            def open_quote_detail(qid: int) -> None:
                QuoteDetailDialog(self.db, qid, self, on_print=self.print_quote_html).exec()

            qt.cellDoubleClicked.connect(
                lambda row, _col: open_quote_detail(int(qt.item(row, 0).data(Qt.ItemDataRole.UserRole)))
                if qt.item(row, 0) and qt.item(row, 0).data(Qt.ItemDataRole.UserRole)
                else None
            )
            for i, qr in enumerate(quote_rows):
                q0 = QTableWidgetItem(qr["quote_number"])
                q0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                q0.setData(Qt.ItemDataRole.UserRole, int(qr["id"]))
                q1 = QTableWidgetItem(to_jalali(qr["quote_date"]))
                q1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                q3 = QTableWidgetItem(fmt_money(qr["total_amount"], cur))
                q3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                conv = qr["status"] == "تبدیل‌شده"
                qt.setItem(i, 0, q0)
                qt.setItem(i, 1, q1)
                qt.setItem(i, 2, QTableWidgetItem(qr["customer_name"]))
                qt.setItem(i, 3, q3)
                qt.setItem(i, 4, make_status_item(qr["status"], "ok" if conv else "accent"))
                q_acts: list[tuple[str, str, Callable[[], None]]] = [
                    ("مشاهده", "default", lambda qid=qr["id"]: open_quote_detail(qid)),
                ]
                if not conv:
                    q_acts.append(("تبدیل به فاکتور", "default", lambda qid=qr["id"]: self.convert_quote_to_sale(qid)))
                q_acts.append(("چاپ", "default", lambda qid=qr["id"]: self.print_quote_html(qid)))
                q_acts.append(("حذف", "danger", lambda qid=qr["id"]: self.delete_quote(qid)))
                qt.setCellWidget(i, 5, make_row_actions(q_acts))
            qp_lay.addWidget(qt, 1)
        else:
            qp_lay.addWidget(
                make_empty_state(
                    "پیش‌فاکتوری ثبت نشده است",
                    "برای استعلام قیمت مشتری، پیش‌فاکتور صادر کرده و با یک کلیک به فاکتور نهایی تبدیل کنید.",
                    "ثبت پیش‌فاکتور (F3)",
                    self.open_new_quote,
                ),
                1,
            )
        tq_lay.addWidget(q_panel, 1)

        tabs.addTab(tab_sales, f"فاکتورهای فروش ({len(all_rows)})")
        tabs.addTab(tab_quotes, f"پیش‌فاکتورها ({len(quote_rows)})")
        lay.addWidget(tabs, 1)

    def print_sale_html(self, sale_id: int) -> None:
        s = self.db.conn.execute("SELECT * FROM sales WHERE id = ?", (sale_id,)).fetchone()
        if not s:
            return
        items = self.db.conn.execute("SELECT * FROM sale_items WHERE sale_id = ?", (sale_id,)).fetchall()
        st = self.db.settings()
        cur = st["currency"]
        safe_cur = esc_html(cur)
        is_ret = s["status"] == "مرجوعی"
        rows_html = "".join(
            f"<tr>"
            f"<td style='text-align:center'>{i+1}</td>"
            f"<td><b>{esc_html(it['name'])}</b></td>"
            f"<td style='font-family:monospace;color:#475569'>{esc_html(it['code'])}</td>"
            f"<td style='text-align:center'>{it['quantity']:g} {esc_html(it['unit'])}</td>"
            f"<td style='text-align:left'>{esc_html(fmt_money(it['sale_price']))}</td>"
            f"<td style='text-align:left;font-weight:bold'>{esc_html(fmt_money(it['line_total']))}</td>"
            f"</tr>"
            for i, it in enumerate(items)
        )
        ref_html = (
            f"<div><span class='lbl'>معرف:</span> <b>{esc_html(s['referrer_name'])}</b></div>"
            if s["show_referrer_on_print"] and s["referrer_name"]
            else ""
        )
        disc_row = (
            f"<div class='sum-line disc'><span>تخفیف:</span><span>−{esc_html(fmt_money(s['discount_amount'], cur))}</span></div>"
            if s["discount_amount"] > 0
            else ""
        )
        tax_row = (
            f"<div class='sum-line'><span>مالیات / ارزش افزوده ({s['tax_percent']:g}%):</span><span>+{esc_html(fmt_money(s['tax_amount'], cur))}</span></div>"
            if (s["tax_amount"] or 0) > 0
            else ""
        )
        rem_row = (
            f"<div class='sum-line debt'><span>مانده بدهی:</span><span>{esc_html(fmt_money(s['remaining_amount'], cur))}</span></div>"
            if s["remaining_amount"] > 0
            else ""
        )
        split_txt = format_payment_details_text(s["payment_details"] if "payment_details" in s.keys() else "", cur)
        split_meta_html = f"<div><span class='lbl'>تفکیک پرداخت:</span> <b>{esc_html(split_txt)}</b></div>" if split_txt else ""
        raw_notes = str(s["notes"] or "").strip()
        safe_notes = esc_html(raw_notes)
        notes_meta_html = f"<div style='width:100%'><span class='lbl'>توضیحات فاکتور:</span> <b>{safe_notes}</b></div>" if safe_notes else ""
        display_total = s["returned_amount"] if is_ret else s["total_amount"]
        words_total = esc_html(number_to_persian_words(display_total))
        doc_label = "فاکتور فروش (مرجوع‌شده)" if is_ret else "فاکتور فروش"
        html_doc = f"""<!doctype html>
<html lang='fa' dir='rtl'>
<head>
<meta charset='utf-8'>
<title>فاکتور {esc_html(s['invoice_number'])}</title>
<style>
  @page {{ size: A4; margin: 14mm; }}
  body {{ font-family: Tahoma, 'Vazirmatn', sans-serif; margin: 0; padding: 24px; color: #0f172a; background: #fff; }}
  .sheet {{ max-width: 820px; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 10px; overflow: hidden; }}
  .hdr {{ background: #0f172a; color: #fff; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; }}
  .hdr h1 {{ margin: 0; font-size: 20px; }}
  .hdr .sub {{ font-size: 12px; color: #cbd5e1; margin-top: 4px; }}
  .inv-badge {{ background: {'#b91c1c' if is_ret else '#1d4ed8'}; padding: 8px 14px; border-radius: 8px; text-align: left; font-size: 12px; line-height: 1.7; }}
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
  .sum-box {{ width: 295px; font-size: 12px; }}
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
        <h1>{esc_html(st['shop_name'])}</h1>
        <div class='sub'>تلفن: {esc_html(st['phone'] or '—')} &nbsp;|&nbsp; آدرس: {esc_html(st['address'] or '—')}</div>
      </div>
      <div class='inv-badge'>
        <div><b>{esc_html(doc_label)}</b></div>
        <div>شماره: {esc_html(s['invoice_number'])}</div>
        <div>تاریخ: {esc_html(to_jalali(s['sale_date']))}</div>
      </div>
    </div>
    <div class='body'>
      <div class='meta'>
        <div><span class='lbl'>خریدار:</span> <b>{esc_html(s['customer_name'])}</b></div>
        <div><span class='lbl'>تلفن:</span> {esc_html(s['customer_phone'] or '—')}</div>
        {ref_html}
        <div><span class='lbl'>روش پرداخت:</span> <b>{esc_html(s['payment_method'])}</b></div>
        {split_meta_html}
        {notes_meta_html}
      </div>
      <table>
        <thead>
          <tr>
            <th style='width:38px;text-align:center'>#</th>
            <th>شرح قطعه</th>
            <th style='width:95px'>کد فنی</th>
            <th style='width:90px;text-align:center'>تعداد</th>
            <th style='width:120px;text-align:left'>قیمت واحد ({safe_cur})</th>
            <th style='width:130px;text-align:left'>مبلغ کل ({safe_cur})</th>
          </tr>
        </thead>
        <tbody>{rows_html}</tbody>
      </table>
      <div class='totals'>
        <div class='words-box'>
          <div>مبلغ {'مرجوعی' if is_ret else 'قابل پرداخت'} به حروف:</div>
          <div><b>{words_total} {safe_cur}</b></div>
        </div>
        <div class='sum-box'>
          <div class='sum-line'><span>جمع کل اقلام:</span><span>{esc_html(fmt_money(s['subtotal'], cur))}</span></div>
          {disc_row}
          {tax_row}
          <div class='sum-line grand'><span>{'مبلغ مرجوعی' if is_ret else 'قابل پرداخت'}:</span><span>{esc_html(fmt_money(display_total, cur))}</span></div>
          {'' if is_ret else f"<div class='sum-line' style='color:#059669'><span>پرداخت‌شده:</span><span>{esc_html(fmt_money(s['paid_amount'], cur))}</span></div>"}
          {'' if is_ret else rem_row}
        </div>
      </div>
      <div class='signs'>
        <div>امضاء و مهر فروشنده</div>
        <div>امضاء خریدار</div>
      </div>
      <div class='footer'>{esc_html(st['invoice_footer'])}</div>
    </div>
  </div>
</body>
</html>"""
        tmp = Path(tempfile.gettempdir()) / f"easyhesab_invoice_{s['invoice_number']}.html"
        tmp.write_text(html_doc, encoding="utf-8")
        webbrowser.open(tmp.as_uri())

    def print_quote_html(self, quote_id: int) -> None:
        qr = self.db.conn.execute("SELECT * FROM quotes WHERE id = ?", (quote_id,)).fetchone()
        if not qr:
            return
        items = self.db.conn.execute("SELECT * FROM quote_items WHERE quote_id = ?", (quote_id,)).fetchall()
        st = self.db.settings()
        cur = st["currency"]
        safe_cur = esc_html(cur)
        rows_html = "".join(
            f"<tr>"
            f"<td style='text-align:center'>{i+1}</td>"
            f"<td><b>{esc_html(it['name'])}</b></td>"
            f"<td style='font-family:monospace;color:#475569'>{esc_html(it['code'])}</td>"
            f"<td style='text-align:center'>{it['quantity']:g} {esc_html(it['unit'])}</td>"
            f"<td style='text-align:left'>{esc_html(fmt_money(it['sale_price']))}</td>"
            f"<td style='text-align:left;font-weight:bold'>{esc_html(fmt_money(it['line_total']))}</td>"
            f"</tr>"
            for i, it in enumerate(items)
        )
        disc_row = (
            f"<div class='sum-line' style='color:#b91c1c'><span>تخفیف:</span><span>−{esc_html(fmt_money(qr['discount_amount'], cur))}</span></div>"
            if qr["discount_amount"] > 0
            else ""
        )
        tax_row = (
            f"<div class='sum-line'><span>مالیات ({qr['tax_percent']:g}%):</span><span>+{esc_html(fmt_money(qr['tax_amount'], cur))}</span></div>"
            if qr["tax_amount"] > 0
            else ""
        )
        raw_qnotes = str(qr["notes"] or "").strip()
        safe_qnotes = esc_html(raw_qnotes)
        qnotes_html = f"<div style='width:100%;margin-top:6px'><span style='color:#64748b'>توضیحات:</span> <b>{safe_qnotes}</b></div>" if safe_qnotes else ""
        words_total = esc_html(number_to_persian_words(qr["total_amount"]))
        html_doc = f"""<!doctype html>
<html lang='fa' dir='rtl'>
<head><meta charset='utf-8'><title>پیش‌فاکتور {esc_html(qr['quote_number'])}</title>
<style>
  @page {{ size: A4; margin: 14mm; }}
  body {{ font-family: Tahoma, 'Vazirmatn', sans-serif; margin: 0; padding: 24px; color: #0f172a; }}
  .sheet {{ max-width: 820px; margin: 0 auto; border: 1.5px solid #cbd5e1; border-radius: 10px; overflow: hidden; }}
  .hdr {{ background: #1e293b; color: #fff; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; }}
  .hdr h1 {{ margin: 0; font-size: 20px; }}
  .sub {{ font-size: 12px; color: #cbd5e1; margin-top: 4px; }}
  .badge {{ background: #0f766e; padding: 8px 14px; border-radius: 8px; text-align: left; font-size: 12px; line-height: 1.7; }}
  .body {{ padding: 20px 24px; }}
  .meta {{ display: flex; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; font-size: 12px; margin-bottom: 16px; }}
  table {{ width: 100%; border-collapse: collapse; margin-bottom: 16px; }}
  th {{ background: #f1f5f9; padding: 10px 8px; border: 1px solid #cbd5e1; font-size: 12px; text-align: right; }}
  td {{ padding: 9px 8px; border: 1px solid #e2e8f0; font-size: 12px; }}
  .totals {{ display: flex; justify-content: space-between; gap: 20px; border-top: 1.5px solid #cbd5e1; padding-top: 14px; }}
  .words {{ flex: 1; background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; padding: 12px; font-size: 12px; line-height: 1.8; }}
  .sum-box {{ width: 290px; font-size: 12px; }}
  .sum-line {{ display: flex; justify-content: space-between; padding: 5px 0; }}
  .sum-line.grand {{ font-size: 14px; font-weight: bold; border-top: 1.5px solid #0f172a; margin-top: 6px; padding-top: 8px; }}
  .note {{ margin-top: 18px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 10px; }}
</style></head>
<body onload='window.print()'>
  <div class='sheet'>
    <div class='hdr'>
      <div><h1>{esc_html(st['shop_name'])}</h1><div class='sub'>تلفن: {esc_html(st['phone'] or '—')} | آدرس: {esc_html(st['address'] or '—')}</div></div>
      <div class='badge'><div><b>پیش‌فاکتور فروش</b></div><div>شماره: {esc_html(qr['quote_number'])}</div><div>تاریخ: {esc_html(to_jalali(qr['quote_date']))}</div></div>
    </div>
    <div class='body'>
      <div class='meta' style='flex-wrap:wrap'><div>خریدار: <b>{esc_html(qr['customer_name'])}</b></div><div>تلفن: {esc_html(qr['customer_phone'] or '—')}</div><div>اعتبار: تا ۳ روز پس از صدور</div>{qnotes_html}</div>
      <table><thead><tr><th style='width:38px;text-align:center'>#</th><th>شرح قطعه</th><th style='width:95px'>کد فنی</th><th style='width:90px;text-align:center'>تعداد</th><th style='width:120px;text-align:left'>قیمت واحد ({safe_cur})</th><th style='width:130px;text-align:left'>مبلغ کل ({safe_cur})</th></tr></thead><tbody>{rows_html}</tbody></table>
      <div class='totals'>
        <div class='words'>جمع کل پیش‌فاکتور به حروف:<br><b style='color:#0f766e'>{words_total} {safe_cur}</b></div>
        <div class='sum-box'>
          <div class='sum-line'><span>جمع کل اقلام:</span><span>{esc_html(fmt_money(qr['subtotal'], cur))}</span></div>
          {disc_row}{tax_row}
          <div class='sum-line grand'><span>مبلغ کل پیش‌فاکتور:</span><span>{esc_html(fmt_money(qr['total_amount'], cur))}</span></div>
        </div>
      </div>
      <div class='note'>این برگه صرفاً پیش‌فاکتور است و تا زمان تبدیل به فاکتور نهایی، کالایی از انبار کسر نمی‌گردد.</div>
    </div>
  </div>
</body></html>"""
        tmp = Path(tempfile.gettempdir()) / f"easyhesab_quote_{qr['quote_number']}.html"
        tmp.write_text(html_doc, encoding="utf-8")
        webbrowser.open(tmp.as_uri())

    def _sale_reversal_warnings(self, s: sqlite3.Row) -> list[str]:
        cur = self.currency()
        warnings: list[str] = []
        if s["customer_id"] and float(s["remaining_amount"] or 0) > 0:
            crow = self.db.conn.execute("SELECT name, balance FROM customers WHERE id = ?", (s["customer_id"],)).fetchone()
            if crow and float(crow["balance"] or 0) < float(s["remaining_amount"]) - 0.5:
                warnings.append(
                    f"مانده بدهی فعلی «{crow['name']}» ({fmt_money(crow['balance'], cur)}) کمتر از مانده این فاکتور ({fmt_money(s['remaining_amount'], cur)}) است؛ احتمالاً بخشی از بدهی قبلاً با سند دریافت تسویه شده است."
                )
        if s["referrer_id"] and float(s["commission_amount"] or 0) > 0:
            rrow = self.db.conn.execute(
                "SELECT name, total_commission, paid_commission FROM referrers WHERE id = ?",
                (s["referrer_id"],),
            ).fetchone()
            if rrow:
                new_tot_comm = max(0.0, float(rrow["total_commission"] or 0) - float(s["commission_amount"] or 0))
                if float(rrow["paid_commission"] or 0) > new_tot_comm + 0.5:
                    warnings.append(
                        f"پورسانت پرداخت‌شده به معرف «{rrow['name']}» ({fmt_money(rrow['paid_commission'], cur)}) از کل پورسانت جدید پس از کسر این فاکتور ({fmt_money(new_tot_comm, cur)}) بیشتر می‌شود."
                    )
        return warnings

    def return_sale(self, sale_id: int) -> None:
        s = self.db.conn.execute("SELECT * FROM sales WHERE id = ?", (sale_id,)).fetchone()
        if not s or s["status"] == "مرجوعی":
            return
        cur = self.currency()
        warn_list = self._sale_reversal_warnings(s)
        warn_txt = ("\n\n⚠ هشدار حسابداری:\n• " + "\n• ".join(warn_list)) if warn_list else ""
        if (
            QMessageBox.question(
                self,
                "مرجوعی فاکتور فروش",
                f"آیا از ثبت مرجوعی کامل فاکتور {s['invoice_number']} به مبلغ {fmt_money(s['total_amount'], cur)} مطمئن هستید؟\n\n"
                "اقلام به انبار برمی‌گردند، کاردکس کالا ثبت می‌شود و مبلغ دریافتی از حساب صندوق/بانک کسر (و مانده بدهی مشتری اصلاح) خواهد شد."
                f"{warn_txt}",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
                QMessageBox.StandardButton.No if warn_list else QMessageBox.StandardButton.Yes,
            )
            != QMessageBox.StandardButton.Yes
        ):
            return
        items = self.db.conn.execute("SELECT * FROM sale_items WHERE sale_id = ?", (sale_id,)).fetchall()
        today_iso = date.today().isoformat()
        for it in items:
            if it["product_id"]:
                pr = self.db.conn.execute("SELECT stock FROM products WHERE id = ?", (it["product_id"],)).fetchone()
                if pr:
                    before = float(pr["stock"])
                    after = before + float(it["quantity"])
                    self.db.conn.execute("UPDATE products SET stock = ? WHERE id = ?", (after, it["product_id"]))
                    self.db.record_stock_move(
                        it["product_id"], today_iso, "مرجوعی فروش", float(it["quantity"]), before, after, s["invoice_number"], f"مرجوعی فاکتور {s['invoice_number']}"
                    )
        if s["customer_id"]:
            self.db.conn.execute(
                "UPDATE customers SET total_purchased = MAX(0, total_purchased - ?), balance = MAX(0, balance - ?) WHERE id = ?",
                (s["total_amount"], s["remaining_amount"], s["customer_id"]),
            )
        if s["referrer_id"]:
            self.db.conn.execute(
                """UPDATE referrers SET total_sales_amount = MAX(0, total_sales_amount - ?),
                   total_sales_count = MAX(0, total_sales_count - 1),
                   total_commission = MAX(0, total_commission - ?) WHERE id = ?""",
                (s["total_amount"], s["commission_amount"], s["referrer_id"]),
            )
        p_det = parse_payment_details(s["payment_details"] if "payment_details" in s.keys() else "")
        p_parts = p_det.get("parts") or []
        if p_parts:
            for pt in p_parts:
                amt = float(pt.get("amount") or 0)
                if amt > 0:
                    self.db.record_treasury(
                        pt.get("account_id"), today_iso, "خروج", "مرجوعی فروش", amt, "sale_return", sale_id, f"استرداد وجه فاکتور {s['invoice_number']} ({pt.get('method', '')})"
                    )
        elif float(s["paid_amount"] or 0) > 0:
            self.db.record_treasury(
                s["account_id"], today_iso, "خروج", "مرجوعی فروش", float(s["paid_amount"]), "sale_return", sale_id, f"استرداد وجه فاکتور {s['invoice_number']}"
            )
        self.db.conn.execute(
            """UPDATE sales SET returned_amount = total_amount, total_amount = 0, gross_profit = 0, net_profit = 0,
               paid_amount = 0, remaining_amount = 0, commission_amount = 0, status = 'مرجوعی' WHERE id = ?""",
            (sale_id,),
        )
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())
        QMessageBox.information(self, "ثبت شد", f"مرجوعی فاکتور {s['invoice_number']} ثبت و موجودی انبار و صندوق اصلاح شد.")

    def convert_quote_to_sale(self, quote_id: int) -> None:
        qr = self.db.conn.execute("SELECT * FROM quotes WHERE id = ?", (quote_id,)).fetchone()
        if not qr or qr["status"] == "تبدیل‌شده":
            return
        items = self.db.conn.execute("SELECT * FROM quote_items WHERE quote_id = ?", (quote_id,)).fetchall()
        cur = self.currency()
        total = float(qr["total_amount"])
        dlg = DialogShell(
            f"تبدیل پیش‌فاکتور {qr['quote_number']} به فاکتور فروش",
            f"مشتری: {qr['customer_name']}  •  مبلغ قابل پرداخت: {fmt_money(total, cur)}",
            parent=self,
            width=680,
            ok_text="تأیید و صدور فاکتور",
        )
        pay_m = QComboBox()
        populate_method_combo(pay_m, PAYMENT_METHODS)
        acc_c = QComboBox()
        populate_account_combo(
            acc_c,
            self.db.list_accounts(),
            allow_empty=True,
            exclude_pos=False,
            default_to_first_real=True,
        )
        paid_e = MoneyInput(cur, initial=total)
        acc_field = make_field("حساب/صندوق واریزی", acc_c)
        paid_field = make_field(f"مبلغ دریافت‌شده ({cur})", paid_e)

        top_pay = QHBoxLayout()
        top_pay.setSpacing(12)
        top_pay.addWidget(make_field("روش پرداخت *", pay_m), 1)
        top_pay.addWidget(acc_field, 2)
        dlg.body_layout.addLayout(top_pay)
        dlg.body_layout.addWidget(paid_field)

        split_box = SplitPaymentBox(self.db, cur, mode="sale")
        split_box.set_total(total)
        split_box.setVisible(False)
        dlg.body_layout.addWidget(split_box)

        def on_q_method(m: str) -> None:
            is_sp = m == "ترکیبی"
            acc_field.setVisible(not is_sp)
            paid_field.setVisible(not is_sp)
            split_box.setVisible(is_sp)
            if m == "نسیه":
                paid_e.clear()
                paid_e.setEnabled(False)
            else:
                paid_e.setEnabled(True)
                if not is_sp and paid_e.is_empty():
                    paid_e.setValue(total)
            dlg.finalize_height(520 if is_sp else 380)

        def on_confirm_q() -> None:
            m = pay_m.currentData()
            if not m:
                QMessageBox.warning(dlg, "فیلد ضروری", "لطفاً روش پرداخت را انتخاب کنید.")
                pay_m.setFocus()
                return
            if m == "ترکیبی":
                err = split_box.validate(total)
                if err:
                    QMessageBox.warning(dlg, "خطا در پرداخت ترکیبی", err)
                    return
                _, paid_chk, rem_chk, _ = split_box.parts_and_json(total)
            elif m == "نسیه":
                paid_chk, rem_chk = 0.0, total
            else:
                paid_chk = min(total, paid_e.value())
                rem_chk = max(0.0, total - paid_chk)
            if rem_chk > 0 and not qr["customer_id"] and qr["customer_name"] == "مشتری حضوری":
                QMessageBox.warning(dlg, "خطا", "برای فروش نسیه یا باقیمانده، نام مشتری باید مشخص باشد.")
                return
            dlg.accept()

        pay_m.currentTextChanged.connect(on_q_method)
        dlg.ok_btn.clicked.connect(on_confirm_q)
        dlg.finalize_height(380)
        if dlg.exec() != QDialog.DialogCode.Accepted:
            return

        method_sel = pay_m.currentData()
        split_parts: list[dict[str, Any]] = []
        pay_details_json = ""
        if method_sel == "ترکیبی":
            split_parts, paid, rem, pay_details_json = split_box.parts_and_json(total)
            acc_id = next((pt["account_id"] for pt in split_parts if pt.get("account_id")), None)
        elif method_sel == "نسیه":
            paid, rem, acc_id = 0.0, total, None
        else:
            paid = min(total, paid_e.value())
            rem = max(0.0, total - paid)
            acc_id = acc_c.currentData() if paid > 0 else None

        status = invoice_status(total, paid)
        today_iso = date.today().isoformat()
        inv = self.db.next_doc_number("sales", "invoice_number", "F")
        total_cost = sum(float(it["buy_price"]) * float(it["quantity"]) for it in items)
        after_disc = float(qr["subtotal"]) - float(qr["discount_amount"])
        gross_profit = after_disc - total_cost
        base_note = f"تبدیل‌شده از پیش‌فاکتور {qr['quote_number']}"
        q_note_extra = str(qr["notes"] or "").strip()
        conv_notes = f"{base_note} — {q_note_extra}" if q_note_extra else base_note

        c_cur = self.db.conn.execute(
            """INSERT INTO sales (invoice_number, sale_date, customer_id, customer_name, customer_phone,
               subtotal, discount_amount, tax_percent, tax_amount, total_amount, total_cost, gross_profit, net_profit,
               paid_amount, remaining_amount, payment_method, account_id, status, notes, payment_details)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                inv, today_iso, qr["customer_id"], qr["customer_name"], qr["customer_phone"],
                qr["subtotal"], qr["discount_amount"], qr["tax_percent"], qr["tax_amount"],
                total, total_cost, gross_profit, gross_profit,
                paid, rem, method_sel, acc_id, status, conv_notes, pay_details_json,
            ),
        )
        sale_id = c_cur.lastrowid
        for it in items:
            lp = (float(it["sale_price"]) - float(it["buy_price"])) * float(it["quantity"])
            self.db.conn.execute(
                """INSERT INTO sale_items (sale_id, product_id, code, name, unit, quantity, buy_price, sale_price, discount, line_total, line_profit)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)""",
                (sale_id, it["product_id"], it["code"], it["name"], it["unit"], it["quantity"], it["buy_price"], it["sale_price"], it["line_total"], lp),
            )
            if it["product_id"]:
                pr = self.db.conn.execute("SELECT stock FROM products WHERE id = ?", (it["product_id"],)).fetchone()
                if pr:
                    before = float(pr["stock"])
                    after = max(0.0, before - float(it["quantity"]))
                    self.db.conn.execute("UPDATE products SET stock = ? WHERE id = ?", (after, it["product_id"]))
                    self.db.record_stock_move(
                        it["product_id"], today_iso, "خروج فروش", -float(it["quantity"]), before, after, inv, f"فروش (تبدیل از {qr['quote_number']})"
                    )
        if qr["customer_id"]:
            self.db.conn.execute(
                "UPDATE customers SET total_purchased = total_purchased + ?, balance = balance + ? WHERE id = ?",
                (total, rem, qr["customer_id"]),
            )
        if split_parts:
            for pt in split_parts:
                if pt.get("account_id"):
                    self.db.record_treasury(
                        pt["account_id"], today_iso, "ورود", "فروش کالا", pt["amount"], "sale", sale_id, f"فاکتور فروش {inv} ({pt['method']})"
                    )
        elif paid > 0 and acc_id:
            self.db.record_treasury(acc_id, today_iso, "ورود", "فروش کالا", paid, "sale", sale_id, f"فاکتور فروش {inv}")
        self.db.conn.execute("UPDATE quotes SET status = 'تبدیل‌شده', converted_sale_id = ? WHERE id = ?", (sale_id, quote_id))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())
        QMessageBox.information(self, "تبدیل شد", f"پیش‌فاکتور {qr['quote_number']} با موفقیت به فاکتور {inv} تبدیل شد.")

    def delete_quote(self, quote_id: int) -> None:
        if QMessageBox.question(self, "حذف پیش‌فاکتور", "آیا از حذف این پیش‌فاکتور مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("DELETE FROM quotes WHERE id = ?", (quote_id,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def delete_sale(self, sale_id: int) -> None:
        s = self.db.conn.execute("SELECT * FROM sales WHERE id = ?", (sale_id,)).fetchone()
        if not s:
            return
        warn_list = self._sale_reversal_warnings(s) if s["status"] != "مرجوعی" else []
        warn_txt = ("\n\n⚠ هشدار حسابداری:\n• " + "\n• ".join(warn_list)) if warn_list else ""
        if (
            QMessageBox.question(
                self,
                "حذف فاکتور",
                f"آیا از حذف فاکتور {s['invoice_number']} و اصلاح موجودی انبار و صندوق مطمئن هستید؟{warn_txt}",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
                QMessageBox.StandardButton.No if warn_list else QMessageBox.StandardButton.Yes,
            )
            != QMessageBox.StandardButton.Yes
        ):
            return
        items = self.db.conn.execute("SELECT * FROM sale_items WHERE sale_id = ?", (sale_id,)).fetchall()
        today_iso = date.today().isoformat()
        if s["status"] != "مرجوعی":
            for it in items:
                if it["product_id"]:
                    pr = self.db.conn.execute("SELECT stock FROM products WHERE id = ?", (it["product_id"],)).fetchone()
                    if pr:
                        before = float(pr["stock"])
                        after = before + float(it["quantity"])
                        self.db.conn.execute("UPDATE products SET stock = ? WHERE id = ?", (after, it["product_id"]))
                        self.db.record_stock_move(
                            it["product_id"], today_iso, "حذف فاکتور فروش", float(it["quantity"]), before, after, s["invoice_number"], "بازگشت موجودی به علت حذف فاکتور"
                        )
            if s["customer_id"]:
                self.db.conn.execute(
                    "UPDATE customers SET total_purchased = MAX(0, total_purchased - ?), balance = MAX(0, balance - ?) WHERE id = ?",
                    (s["total_amount"], s["remaining_amount"], s["customer_id"]),
                )
            if s["referrer_id"]:
                self.db.conn.execute(
                    """UPDATE referrers SET total_sales_amount = MAX(0, total_sales_amount - ?),
                       total_sales_count = MAX(0, total_sales_count - 1),
                       total_commission = MAX(0, total_commission - ?) WHERE id = ?""",
                    (s["total_amount"], s["commission_amount"], s["referrer_id"]),
                )
            p_det = parse_payment_details(s["payment_details"] if "payment_details" in s.keys() else "")
            p_parts = p_det.get("parts") or []
            if p_parts:
                for pt in p_parts:
                    amt = float(pt.get("amount") or 0)
                    if amt > 0:
                        self.db.record_treasury(
                            pt.get("account_id"), today_iso, "خروج", "حذف فاکتور فروش", amt, "sale_delete", sale_id, f"برگشت وجه حذف فاکتور {s['invoice_number']} ({pt.get('method', '')})"
                        )
            elif float(s["paid_amount"] or 0) > 0:
                self.db.record_treasury(
                    s["account_id"], today_iso, "خروج", "حذف فاکتور فروش", float(s["paid_amount"]), "sale_delete", sale_id, f"برگشت وجه حذف فاکتور {s['invoice_number']}"
                )
        self.db.conn.execute("DELETE FROM sales WHERE id = ?", (sale_id,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    # ---- REFERRER SETTLEMENT HELPER (CALLED FROM P&L REPORT) ----

    def settle_referrer(self, ref: dict[str, Any], owed: float) -> None:
        cur = self.currency()
        dlg = DialogShell(
            f"تسویه پورسانت معرف: {ref['name']}",
            f"مانده طلب پورسانت فعلی: {fmt_money(owed, cur)}",
            parent=self,
            width=520,
            ok_text="ثبت پرداخت پورسانت",
        )
        amt_in = MoneyInput(cur, initial=owed)
        dt_e = JalaliDateEdit(date.today().isoformat())
        meth_c = QComboBox()
        populate_method_combo(meth_c, OUTGOING_SIMPLE_METHODS)
        acc_c = QComboBox()
        populate_account_combo(
            acc_c,
            self.db.list_accounts(),
            allow_empty=True,
            exclude_pos=True,
            default_to_first_real=False,
        )
        note_e = QLineEdit()
        note_e.setPlaceholderText("شماره پیگیری / توضیحات پرداخت (اختیاری)")

        dlg.add_field(f"مبلغ پرداختی ({cur}) *", amt_in)
        dlg.add_two_col(("تاریخ پرداخت (شمسی)", dt_e), ("روش پرداخت *", meth_c))
        dlg.add_field("برداشت از کارت / حساب بانکی یا صندوق", acc_c)
        dlg.add_field("یادداشت / شماره پیگیری", note_e)

        def on_confirm() -> None:
            amt_val = float(amt_in.value())
            if amt_val <= 0:
                QMessageBox.warning(dlg, "خطا", "مبلغ پرداختی باید بزرگ‌تر از صفر باشد.")
                return
            if not meth_c.currentData():
                QMessageBox.warning(dlg, "فیلد ضروری", "لطفاً روش پرداخت را انتخاب کنید.")
                meth_c.setFocus()
                return
            if amt_val > owed + 0.5:
                ans = QMessageBox.question(
                    dlg,
                    "هشدار اضافه‌پرداخت پورسانت",
                    f"مبلغ واردشده ({fmt_money(amt_val, cur)}) بیشتر از مانده طلب پورسانت «{ref['name']}» ({fmt_money(owed, cur)}) است.\nآیا ثبت شود؟",
                    QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
                    QMessageBox.StandardButton.No,
                )
                if ans != QMessageBox.StandardButton.Yes:
                    return
            dlg.accept()

        dlg.ok_btn.clicked.connect(on_confirm)
        dlg.finalize_height()
        if dlg.exec() != QDialog.DialogCode.Accepted:
            return

        amt_val = float(amt_in.value())
        p_date = dt_e.iso_date()
        meth_val = str(meth_c.currentData())
        acc_id = acc_c.currentData()
        note_txt = note_e.text().strip()
        exp_title = f"پرداخت پورسانت معرف: {ref['name']}"

        self.db.conn.execute("UPDATE referrers SET paid_commission = paid_commission + ? WHERE id = ?", (amt_val, ref["id"]))
        c_cur = self.db.conn.execute(
            """INSERT INTO expenses (title, category, amount, expense_date, payment_method, account_id, related_referrer_id, is_commission_payout, notes)
               VALUES (?, 'پورسانت معرف', ?, ?, ?, ?, ?, 1, ?)""",
            (exp_title, amt_val, p_date, meth_val, acc_id, ref["id"], note_txt),
        )
        if acc_id:
            desc = f"تسویه پورسانت {ref['name']}" + (f" — {note_txt}" if note_txt else "")
            self.db.record_treasury(
                acc_id, p_date, "خروج", "پورسانت معرف", amt_val, "expense", c_cur.lastrowid, desc
            )
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    # ---- 3. INVENTORY ----
    def build_inventory(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        all_rows = self.db.conn.execute("SELECT * FROM products ORDER BY name").fetchall()
        total_inv_val = sum(float(p["stock"]) * float(p["avg_buy_price"]) for p in all_rows)
        low_cnt = sum(1 for p in all_rows if p["stock"] <= p["min_stock"])

        def do_bulk_price() -> None:
            if not all_rows:
                QMessageBox.information(self, "توجه", "ابتدا حداقل یک قطعه در انبار ثبت کنید.")
                return
            dlg = BulkPriceDialog(self.db, self)
            if dlg.exec() == QDialog.DialogCode.Accepted:
                self.rebuild_page(self.stack.currentIndex())

        def do_export_inv() -> None:
            export_table_csv(
                self,
                f"inventory-{today_jalali().replace('/', '-')}.xlsx",
                ["کد فنی", "بارکد", "نام قطعه", "دسته‌بندی", "خودرو", "قفسه", "موجودی", f"خرید میانگین ({cur})", f"قیمت فروش ({cur})", f"ارزش موجودی ({cur})"],
                [
                    [
                        p["code"],
                        p["barcode"] or "—",
                        p["name"],
                        p["category"],
                        p["car_model"] or "—",
                        p["shelf"] or "—",
                        float(p["stock"]),
                        round(float(p["avg_buy_price"])),
                        round(float(p["sale_price"])),
                        round(float(p["stock"]) * float(p["avg_buy_price"])),
                    ]
                    for p in all_rows
                ],
                title=f"گزارش موجودی انبار و ارزش ریالی — {self.db.settings()['shop_name']}",
                subtitle=f"تعداد اقلام: {len(all_rows)}  |  اقلام کم‌موجود: {low_cnt}  |  تاریخ صدور: {today_jalali()}",
                money_cols={7, 8, 9},
                center_cols={0, 1, 5, 6},
                summary_row=["جمع کل", "", f"{len(all_rows)} کالا", "", "", "", sum(float(p["stock"]) for p in all_rows), "", "", round(total_inv_val)],
            )

        btn_bulk = QPushButton("تغییر قیمت گروهی")
        btn_bulk.setProperty("secondary", True)
        btn_bulk.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_bulk.clicked.connect(do_bulk_price)

        btn_xlsx = QPushButton("خروجی اکسل (.xlsx)")
        btn_xlsx.setProperty("secondary", True)
        btn_xlsx.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xlsx.clicked.connect(do_export_inv)

        btn_add = QPushButton(" افزودن قطعه جدید")
        btn_add.setIcon(make_icon("plus", "#ffffff", 15))
        btn_add.setProperty("primary", True)
        btn_add.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add.clicked.connect(lambda: self.product_dialog())
        lay.addLayout(
            make_page_header(
                "انبار و کالاها",
                f"{len(all_rows)} قطعه  •  {low_cnt} قلم کم‌موجود  •  ارزش موجودی: {fmt_money(total_inv_val, cur)}",
                [btn_bulk, btn_xlsx, btn_add],
            )
        )

        scan_card = QFrame()
        scan_card.setObjectName("BarcodeBar")
        scan_row = QHBoxLayout(scan_card)
        scan_row.setContentsMargins(14, 10, 14, 10)
        scan_row.setSpacing(10)
        s_lbl = QLabel("اسکن یا جستجو")
        s_lbl.setStyleSheet("color: #1d4ed8; font-weight: 700; font-size: 12px; background: transparent; border: none;")
        scan_input = QLineEdit()
        scan_input.setPlaceholderText("بارکدخوان یا جستجو (بارکد، کد فنی، نام قطعه، خودرو، قفسه) — Enter برای باز کردن سریع")
        scan_msg = QLabel("")
        scan_msg.setStyleSheet("font-size: 12px; color: #059669; font-weight: 600; background: transparent; border: none;")
        scan_row.addWidget(s_lbl)
        scan_row.addWidget(scan_input, 1)
        scan_row.addWidget(scan_msg)
        lay.addWidget(scan_card)

        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        tbl = QTableWidget(0, 8)
        tbl.setHorizontalHeaderLabels(["کد فنی", "بارکد", "نام قطعه", "خودرو / قفسه", "موجودی", "خرید میانگین", "قیمت فروش", "عملیات"])
        style_table(tbl)
        configure_table_columns(tbl, stretch_cols=[2, 3], resize_cols=[0, 1, 4, 5, 6], fixed_cols={7: 345})
        empty = make_empty_state("قطعه‌ای در انبار یافت نشد", "با زدن دکمه افزودن قطعه یا اسکن بارکد جدید، کالا ثبت کنید.", "افزودن قطعه جدید", lambda: self.product_dialog())
        p_lay.addWidget(tbl, 1)
        p_lay.addWidget(empty, 1)
        lay.addWidget(panel, 1)

        def open_kardex(row: dict[str, Any]) -> None:
            KardexDialog(self.db, row, self).exec()

        def open_stocktake(row: dict[str, Any]) -> None:
            dlg = StockAdjustDialog(self.db, row, self)
            if dlg.exec() == QDialog.DialogCode.Accepted:
                self.rebuild_page(self.stack.currentIndex())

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
            has_rows = len(filtered) > 0
            tbl.setVisible(has_rows)
            empty.setVisible(not has_rows)
            tbl.setRowCount(len(filtered))
            for i, p in enumerate(filtered):
                row_d = dict(p)
                c0 = QTableWidgetItem(p["code"])
                c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c1 = QTableWidgetItem(p["barcode"] or "—")
                c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                car_shelf = " | ".join(x for x in [p["car_model"], f"قفسه {p['shelf']}" if p["shelf"] else ""] if x)
                low_stock = p["stock"] <= p["min_stock"]
                c5 = QTableWidgetItem(fmt_money(p["avg_buy_price"]))
                c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c6 = QTableWidgetItem(fmt_money(p["sale_price"]))
                c6.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                tbl.setItem(i, 0, c0)
                tbl.setItem(i, 1, c1)
                tbl.setItem(i, 2, QTableWidgetItem(p["name"]))
                tbl.setItem(i, 3, QTableWidgetItem(car_shelf or "—"))
                tbl.setItem(i, 4, make_status_item(f"{p['stock']:g} {p['unit']}", "danger" if low_stock else "ok"))
                tbl.setItem(i, 5, c5)
                tbl.setItem(i, 6, c6)
                tbl.setCellWidget(
                    i,
                    7,
                    make_row_actions([
                        ("کاردکس", "default", lambda r=row_d: open_kardex(r)),
                        ("تعدیل", "default", lambda r=row_d: open_stocktake(r)),
                        ("ویرایش", "default", lambda r=row_d: self.product_dialog(product=r)),
                        ("حذف", "danger", lambda pid=p["id"], pname=p["name"]: self.delete_product(pid, pname)),
                    ]),
                )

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
        self.db.conn.execute("DELETE FROM stock_movements WHERE product_id = ?", (pid,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def product_dialog(self, product: dict[str, Any] | None = None, prefill_barcode: str = "") -> None:
        dlg = DialogShell(
            "ویرایش قطعه" if product else "افزودن قطعه جدید",
            "مشخصات فنی، موجودی و قیمت‌های خرید و فروش قطعه را وارد کنید",
            parent=self,
            width=660,
            ok_text="ذخیره تغییرات" if product else "ثبت قطعه",
        )
        barcode_e = QLineEdit((product.get("barcode") if product else prefill_barcode) or "")
        barcode_e.setPlaceholderText("بارکد را اینجا اسکن کنید (اختیاری)")
        code = QLineEdit((product.get("code") if product else "") or "")
        code.setPlaceholderText("مثال: BP-206-FR")
        name = QLineEdit((product.get("name") if product else "") or "")
        name.setPlaceholderText("نام کامل قطعه")
        cat = QComboBox()
        cat.addItems(PRODUCT_CATEGORIES)
        if product and product.get("category") in PRODUCT_CATEGORIES:
            cat.setCurrentText(product["category"])
        brand = QLineEdit((product.get("brand") if product else "") or "")
        brand.setPlaceholderText("مثال: تکستار / عظام / سرکان")
        car = QLineEdit((product.get("car_model") if product else "") or "")
        car.setPlaceholderText("مثال: پژو ۲۰۶ / پراید")
        unit_c = QComboBox()
        unit_c.setEditable(True)
        unit_c.addItems(["عدد", "دست", "ست", "جفت", "لیتر", "متر", "کیلوگرم"])
        cur_unit = (product.get("unit") if product else "") or "عدد"
        if unit_c.findText(cur_unit) < 0:
            unit_c.addItem(cur_unit)
        unit_c.setCurrentText(cur_unit)
        shelf = QLineEdit((product.get("shelf") if product else "") or "")
        shelf.setPlaceholderText("مثال: A2")
        cur = self.currency()
        stock = QtyInput(float(product["stock"]) if product else 0, allow_decimal=True)
        min_s = QtyInput(float(product["min_stock"]) if product else 3, allow_decimal=True)
        buy = MoneyInput(cur, initial=float(product["avg_buy_price"]) if product else 0)
        sale = MoneyInput(cur, initial=float(product["sale_price"]) if product else 0)
        notes_e = QLineEdit((product.get("notes") if product else "") or "")
        notes_e.setPlaceholderText("توضیحات فنی یا یادداشت قفسه (اختیاری)")

        barcode_e.returnPressed.connect(lambda: name.setFocus() if code.text().strip() else code.setFocus())

        dlg.add_two_col(("بارکد (اسکن)", barcode_e), ("کد فنی *", code))
        dlg.add_field("نام قطعه *", name)
        dlg.add_two_col(("دسته‌بندی", cat), ("برند / سازنده", brand))
        dlg.add_two_col(("خودروی سازگار", car), ("واحد شمارش", unit_c))
        dlg.add_two_col(("شماره قفسه", shelf), ("موجودی فعلی", stock))
        dlg.add_field("حداقل هشدار موجودی", min_s)
        dlg.add_two_col((f"قیمت خرید ({cur})", buy), (f"قیمت فروش ({cur})", sale))
        dlg.add_field("توضیحات", notes_e)

        def on_prod_confirm() -> None:
            if not name.text().strip():
                QMessageBox.warning(dlg, "فیلد ضروری", "لطفاً نام قطعه را وارد کنید.")
                name.setFocus()
                return
            if sale.value() > 0 and buy.value() > 0 and sale.value() < buy.value():
                ans = QMessageBox.question(
                    dlg,
                    "هشدار قیمت فروش",
                    f"قیمت فروش ({fmt_money(sale.value(), cur)}) کمتر از قیمت خرید ({fmt_money(buy.value(), cur)}) است.\nآیا با همین قیمت ذخیره شود؟",
                    QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
                    QMessageBox.StandardButton.No,
                )
                if ans != QMessageBox.StandardButton.Yes:
                    return
            dlg.accept()

        dlg.ok_btn.clicked.connect(on_prod_confirm)
        dlg.finalize_height()

        if prefill_barcode and not product:
            code.setText(prefill_barcode)
            name.setFocus()

        if dlg.exec() == QDialog.DialogCode.Accepted and name.text().strip():
            clean_bc = normalize_barcode(barcode_e.text())
            clean_code = code.text().strip() or clean_bc or "SKU"
            clean_unit = unit_c.currentText().strip() or "عدد"
            new_stk = stock.value()
            today_iso = date.today().isoformat()
            if product:
                old_stk = float(product["stock"])
                self.db.conn.execute(
                    """UPDATE products SET code=?, barcode=?, name=?, category=?, brand=?, car_model=?, shelf=?, unit=?,
                       stock=?, min_stock=?, avg_buy_price=?, sale_price=?, notes=? WHERE id=?""",
                    (
                        clean_code, clean_bc, name.text().strip(), cat.currentText(), brand.text().strip(),
                        car.text().strip(), shelf.text().strip(), clean_unit, new_stk, min_s.value(),
                        buy.value(), sale.value(), notes_e.text().strip(), product["id"],
                    ),
                )
                if abs(new_stk - old_stk) > 1e-6:
                    self.db.record_stock_move(
                        product["id"], today_iso, "تعدیل دستی انبار", new_stk - old_stk, old_stk, new_stk, clean_code, "ویرایش مستقیم موجودی"
                    )
            else:
                c_cur = self.db.conn.execute(
                    """INSERT INTO products (code, barcode, name, category, brand, car_model, shelf, unit, stock, min_stock, avg_buy_price, sale_price, notes)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        clean_code, clean_bc, name.text().strip(), cat.currentText(), brand.text().strip(),
                        car.text().strip(), shelf.text().strip(), clean_unit, new_stk, min_s.value(),
                        buy.value(), sale.value(), notes_e.text().strip(),
                    ),
                )
                if new_stk > 0:
                    self.db.record_stock_move(
                        c_cur.lastrowid, today_iso, "موجودی اولیه", new_stk, 0, new_stk, clean_code, "ثبت اولیه کالا"
                    )
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    # ---- 4. PURCHASES & SUPPLIERS ----
    def build_purchases(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        rows = self.db.conn.execute("SELECT * FROM purchases ORDER BY purchase_date DESC, id DESC").fetchall()
        sups = self.db.conn.execute("SELECT * FROM suppliers ORDER BY balance DESC, name").fetchall()
        total_sup_debt = sum(max(0.0, float(s["balance"])) for s in sups)

        def do_export_purchases() -> None:
            tot = sum(float(r["total_amount"]) for r in rows)
            export_table_csv(
                self,
                f"purchases-{today_jalali().replace('/', '-')}.xlsx",
                ["شماره فاکتور", "تاریخ (شمسی)", "تأمین‌کننده", f"جمع کل ({cur})", f"پرداخت‌شده ({cur})", f"مانده بدهی ({cur})", "وضعیت"],
                [
                    [
                        p["invoice_number"],
                        to_jalali(p["purchase_date"]),
                        p["supplier_name"],
                        round(float(p["total_amount"])),
                        round(float(p["paid_amount"])),
                        round(float(p["remaining_amount"])),
                        p["status"],
                    ]
                    for p in rows
                ],
                title=f"گزارش فاکتورهای خرید — {self.db.settings()['shop_name']}",
                subtitle=f"تعداد فاکتور: {len(rows)}  |  تاریخ صدور: {today_jalali()}",
                money_cols={3, 4, 5},
                center_cols={0, 1, 6},
                summary_row=["جمع کل", "", f"{len(rows)} فاکتور", round(tot), round(sum(float(r["paid_amount"]) for r in rows)), round(sum(float(r["remaining_amount"]) for r in rows)), ""],
            )

        btn_sup = QPushButton("افزودن تأمین‌کننده")
        btn_sup.setProperty("secondary", True)
        btn_sup.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_sup.clicked.connect(lambda: self.supplier_dialog())

        btn_xlsx = QPushButton("خروجی اکسل (.xlsx)")
        btn_xlsx.setProperty("secondary", True)
        btn_xlsx.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xlsx.clicked.connect(do_export_purchases)

        btn_add = QPushButton(" فاکتور خرید جدید (F4)")
        btn_add.setIcon(make_icon("plus", "#ffffff", 15))
        btn_add.setProperty("primary", True)
        btn_add.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add.clicked.connect(self.open_new_purchase)
        lay.addLayout(
            make_page_header(
                "خرید و تأمین‌کنندگان",
                f"{len(rows)} فاکتور خرید  •  {len(sups)} تأمین‌کننده  •  مانده بدهی: {fmt_money(total_sup_debt, cur)}",
                [btn_sup, btn_xlsx, btn_add],
            )
        )

        tabs = QTabWidget()

        # Tab 1: Purchase Invoices
        t1 = QWidget()
        t1_lay = QVBoxLayout(t1)
        t1_lay.setContentsMargins(0, 12, 0, 0)
        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        if rows:
            tbl = QTableWidget(len(rows), 7)
            tbl.setHorizontalHeaderLabels(["شماره", "تاریخ", "تأمین‌کننده", "جمع کل", "مانده بدهی", "وضعیت", "عملیات"])
            style_table(tbl)
            configure_table_columns(tbl, stretch_cols=[2], resize_cols=[0, 1, 3, 4, 5], fixed_cols={6: 195})

            def open_purchase_detail(pid: int) -> None:
                PurchaseDetailDialog(self.db, pid, self).exec()

            tbl.cellDoubleClicked.connect(
                lambda row, _col: open_purchase_detail(int(tbl.item(row, 0).data(Qt.ItemDataRole.UserRole)))
                if tbl.item(row, 0) and tbl.item(row, 0).data(Qt.ItemDataRole.UserRole)
                else None
            )
            for i, p in enumerate(rows):
                c0 = QTableWidgetItem(p["invoice_number"])
                c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c0.setData(Qt.ItemDataRole.UserRole, int(p["id"]))
                c1 = QTableWidgetItem(to_jalali(p["purchase_date"]))
                c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(fmt_money(p["total_amount"], cur))
                c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                rem = float(p["remaining_amount"] or 0)
                c4 = make_status_item(fmt_money(rem, cur) if rem > 0 else "تسویه", "warn" if rem > 0 else "ok")
                tbl.setItem(i, 0, c0)
                tbl.setItem(i, 1, c1)
                tbl.setItem(i, 2, QTableWidgetItem(p["supplier_name"]))
                tbl.setItem(i, 3, c3)
                tbl.setItem(i, 4, c4)
                tbl.setItem(i, 5, make_status_item(p["status"], "ok" if p["status"] == "تسویه‌شده" else "warn"))
                tbl.setCellWidget(
                    i,
                    6,
                    make_row_actions([
                        ("مشاهده", "default", lambda pid=p["id"]: open_purchase_detail(pid)),
                        ("حذف", "danger", lambda pid=p["id"]: self.delete_purchase(pid)),
                    ]),
                )
            p_lay.addWidget(tbl, 1)
        else:
            p_lay.addWidget(make_empty_state("هنوز خریدی ثبت نشده است", "با ثبت فاکتور خرید چندقلمی، موجودی، کاردکس و میانگین خرید خودکار به‌روز می‌شود.", "ثبت فاکتور خرید (F4)", self.open_new_purchase), 1)
        t1_lay.addWidget(panel, 1)

        # Tab 2: Suppliers CRUD
        t2 = QWidget()
        t2_lay = QVBoxLayout(t2)
        t2_lay.setContentsMargins(0, 12, 0, 0)
        s_panel, sp_lay = make_panel(content_margins=(0, 0, 0, 0))
        if sups:
            stbl = QTableWidget(len(sups), 6)
            stbl.setHorizontalHeaderLabels(["نام تأمین‌کننده", "رابط", "تلفن", "کل خرید", "بدهی ما", "عملیات"])
            style_table(stbl)
            configure_table_columns(stbl, stretch_cols=[0], resize_cols=[1, 2, 3, 4], fixed_cols={5: 345})
            for i, s in enumerate(sups):
                sd = dict(s)
                c2 = QTableWidgetItem(s["phone"] or "—")
                c2.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(fmt_money(s["total_supplied"], cur))
                c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                stbl.setItem(i, 0, QTableWidgetItem(s["name"]))
                stbl.setItem(i, 1, QTableWidgetItem(s["contact_name"] or "—"))
                stbl.setItem(i, 2, c2)
                stbl.setItem(i, 3, c3)
                stbl.setItem(i, 4, make_status_item(fmt_money(s["balance"], cur) if s["balance"] > 0 else "تسویه‌شده", "warn" if s["balance"] > 0 else "ok"))
                stbl.setCellWidget(
                    i,
                    5,
                    make_row_actions([
                        ("پرداخت", "default", lambda sid=s["id"]: self.open_quick_payment("supplier", sid)),
                        ("گردش", "default", lambda sid=s["id"], sname=s["name"]: PartyLedgerDialog(self.db, "supplier", sid, sname, self).exec()),
                        ("ویرایش", "default", lambda r=sd: self.supplier_dialog(r)),
                        ("حذف", "danger", lambda sid=s["id"], sname=s["name"]: self.delete_supplier(sid, sname)),
                    ]),
                )
            sp_lay.addWidget(stbl, 1)
        else:
            sp_lay.addWidget(make_empty_state("تأمین‌کننده‌ای ثبت نشده است", "شرکت‌های پخش و عمده‌فروشان طرف قرارداد خود را ثبت کنید.", "افزودن تأمین‌کننده", lambda: self.supplier_dialog()), 1)
        t2_lay.addWidget(s_panel, 1)

        tabs.addTab(t1, f"فاکتورهای خرید ({len(rows)})")
        tabs.addTab(t2, f"تأمین‌کنندگان ({len(sups)})")
        lay.addWidget(tabs, 1)

    def delete_purchase(self, purchase_id: int) -> None:
        p = self.db.conn.execute("SELECT * FROM purchases WHERE id = ?", (purchase_id,)).fetchone()
        if not p:
            return
        items = self.db.conn.execute("SELECT * FROM purchase_items WHERE purchase_id = ?", (purchase_id,)).fetchall()
        short_items: list[str] = []
        for it in items:
            if it["product_id"]:
                pr = self.db.conn.execute("SELECT name, stock FROM products WHERE id = ?", (it["product_id"],)).fetchone()
                if pr and float(pr["stock"] or 0) < float(it["quantity"] or 0) - 1e-6:
                    short_items.append(f"{pr['name']} (موجودی: {float(pr['stock']):g}، کسر خرید: {float(it['quantity']):g})")
        short_warn = (
            "\n\n⚠ هشدار موجودی:\nموجودی فعلی اقلام زیر کمتر از تعداد خرید است و پس از حذف روی صفر بسته می‌شود:\n• "
            + "\n• ".join(short_items)
        ) if short_items else ""
        if (
            QMessageBox.question(
                self,
                "حذف فاکتور خرید",
                f"آیا از حذف فاکتور خرید {p['invoice_number']} و کسر اقلام آن از انبار و اصلاح صندوق/حساب تأمین‌کننده مطمئن هستید؟{short_warn}",
                QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
                QMessageBox.StandardButton.No if short_items else QMessageBox.StandardButton.Yes,
            )
            != QMessageBox.StandardButton.Yes
        ):
            return
        today_iso = date.today().isoformat()
        for it in items:
            if it["product_id"]:
                pr = self.db.conn.execute("SELECT stock FROM products WHERE id = ?", (it["product_id"],)).fetchone()
                if pr:
                    before = float(pr["stock"])
                    after = max(0.0, before - float(it["quantity"]))
                    self.db.conn.execute("UPDATE products SET stock = ? WHERE id = ?", (after, it["product_id"]))
                    self.db.record_stock_move(
                        it["product_id"], today_iso, "حذف فاکتور خرید", -(before - after), before, after, p["invoice_number"], "کسر موجودی به علت حذف خرید"
                    )
        if p["supplier_id"]:
            self.db.conn.execute(
                "UPDATE suppliers SET total_supplied = MAX(0, total_supplied - ?), balance = MAX(0, balance - ?) WHERE id = ?",
                (p["total_amount"], p["remaining_amount"], p["supplier_id"]),
            )
        p_det = parse_payment_details(p["payment_details"] if "payment_details" in p.keys() else "")
        p_parts = p_det.get("parts") or []
        if p_parts:
            for pt in p_parts:
                amt = float(pt.get("amount") or 0)
                if amt > 0:
                    self.db.record_treasury(
                        pt.get("account_id"), today_iso, "ورود", "حذف فاکتور خرید", amt, "purchase_delete", purchase_id, f"برگشت وجه حذف خرید {p['invoice_number']} ({pt.get('method', '')})"
                    )
        elif float(p["paid_amount"] or 0) > 0:
            self.db.record_treasury(
                p["account_id"], today_iso, "ورود", "حذف فاکتور خرید", float(p["paid_amount"]), "purchase_delete", purchase_id, f"برگشت وجه حذف خرید {p['invoice_number']}"
            )
        self.db.conn.execute("DELETE FROM purchases WHERE id = ?", (purchase_id,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def supplier_dialog(self, supplier: dict[str, Any] | None = None) -> None:
        dlg = DialogShell(
            "ویرایش تأمین‌کننده" if supplier else "افزودن تأمین‌کننده جدید",
            "ثبت مشخصات شرکت پخش یا عمده‌فروش برای خرید و پیگیری تسویه‌حساب",
            parent=self,
            width=480,
            ok_text="ذخیره تغییرات" if supplier else "ثبت تأمین‌کننده",
        )
        name = QLineEdit(supplier["name"] if supplier else "")
        contact = QLineEdit(supplier["contact_name"] if supplier else "")
        phone = QLineEdit(supplier["phone"] if supplier else "")
        phone.setAlignment(Qt.AlignmentFlag.AlignLeft)
        addr = QLineEdit(supplier["address"] if supplier else "")
        dlg.add_field("نام شرکت / فروشگاه *", name)
        dlg.add_two_col(("نام رابط / فروشنده", contact), ("شماره تماس", phone))
        dlg.add_field("آدرس", addr)
        dlg.ok_btn.clicked.connect(dlg.accept)
        dlg.finalize_height()
        if dlg.exec() == QDialog.DialogCode.Accepted and name.text().strip():
            if supplier:
                self.db.conn.execute(
                    "UPDATE suppliers SET name=?, contact_name=?, phone=?, address=? WHERE id=?",
                    (name.text().strip(), contact.text().strip(), phone.text().strip(), addr.text().strip(), supplier["id"]),
                )
            else:
                self.db.conn.execute(
                    "INSERT INTO suppliers (name, contact_name, phone, address) VALUES (?, ?, ?, ?)",
                    (name.text().strip(), contact.text().strip(), phone.text().strip(), addr.text().strip()),
                )
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    def delete_supplier(self, sid: int, sname: str) -> None:
        if QMessageBox.question(self, "حذف تأمین‌کننده", f"آیا از حذف «{sname}» مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("DELETE FROM suppliers WHERE id = ?", (sid,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    # ---- 5. EXPENSES ----
    def build_expenses(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        rows = self.db.conn.execute("SELECT * FROM expenses ORDER BY expense_date DESC, id DESC").fetchall()
        total_exp = sum(float(r["amount"]) for r in rows)

        def do_export_exp() -> None:
            export_table_csv(
                self,
                f"expenses-{today_jalali().replace('/', '-')}.xlsx",
                ["تاریخ (شمسی)", "شرح هزینه", "دسته‌بندی", "روش پرداخت", f"مبلغ ({cur})"],
                [[to_jalali(e["expense_date"]), e["title"], e["category"], e["payment_method"], round(float(e["amount"]))] for e in rows],
                title=f"گزارش هزینه‌های مغازه — {self.db.settings()['shop_name']}",
                subtitle=f"تعداد ردیف: {len(rows)}  |  تاریخ صدور: {today_jalali()}",
                money_cols={4},
                center_cols={0, 3},
                summary_row=["جمع کل", f"{len(rows)} ردیف", "", "", round(total_exp)],
            )

        btn_xlsx = QPushButton("خروجی اکسل (.xlsx)")
        btn_xlsx.setProperty("secondary", True)
        btn_xlsx.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xlsx.clicked.connect(do_export_exp)

        btn_add = QPushButton(" ثبت هزینه جدید")
        btn_add.setIcon(make_icon("plus", "#ffffff", 15))
        btn_add.setProperty("primary", True)
        btn_add.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add.clicked.connect(self.add_expense_dialog)
        lay.addLayout(make_page_header("هزینه‌های مغازه", f"مجموع کل هزینه‌ها: {fmt_money(total_exp, cur)}", [btn_xlsx, btn_add]))

        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        if rows:
            tbl = QTableWidget(len(rows), 6)
            tbl.setHorizontalHeaderLabels(["تاریخ", "شرح هزینه", "دسته‌بندی", "روش پرداخت", "مبلغ", "عملیات"])
            style_table(tbl)
            tbl.horizontalHeader().setSectionResizeMode(5, QHeaderView.ResizeMode.Fixed)
            tbl.setColumnWidth(5, 105)
            for i, e in enumerate(rows):
                c0 = QTableWidgetItem(to_jalali(e["expense_date"]))
                c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(e["payment_method"])
                c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c4 = QTableWidgetItem(fmt_money(e["amount"], cur))
                c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                tbl.setItem(i, 0, c0)
                tbl.setItem(i, 1, QTableWidgetItem(e["title"]))
                tbl.setItem(i, 2, QTableWidgetItem(e["category"]))
                tbl.setItem(i, 3, c3)
                tbl.setItem(i, 4, c4)
                tbl.setCellWidget(i, 5, make_row_actions([("حذف", "danger", lambda eid=e["id"]: self.delete_expense(eid))]))
            p_lay.addWidget(tbl, 1)
        else:
            p_lay.addWidget(make_empty_state("هزینه‌ای ثبت نشده است", "اجاره، قبوض، حقوق و سایر هزینه‌های مغازه را اینجا ثبت کنید.", "ثبت هزینه جدید", self.add_expense_dialog), 1)
        lay.addWidget(panel, 1)

    def delete_expense(self, eid: int) -> None:
        if QMessageBox.question(self, "حذف هزینه", "آیا از حذف این هزینه و برگشت مبلغ آن به حساب صندوق/بانک مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        e = self.db.conn.execute("SELECT * FROM expenses WHERE id = ?", (eid,)).fetchone()
        if not e:
            return
        if int(e["is_commission_payout"] or 0) == 1 and e["related_referrer_id"]:
            self.db.conn.execute(
                "UPDATE referrers SET paid_commission = MAX(0, paid_commission - ?) WHERE id = ?",
                (float(e["amount"] or 0), e["related_referrer_id"]),
            )
        if float(e["amount"] or 0) > 0:
            self.db.record_treasury(
                e["account_id"], date.today().isoformat(), "ورود", "حذف هزینه", float(e["amount"]), "expense_delete", eid, f"برگشت وجه حذف هزینه: {e['title']}"
            )
        self.db.conn.execute("DELETE FROM expenses WHERE id = ?", (eid,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def add_expense_dialog(self) -> None:
        dlg = DialogShell(
            "ثبت هزینه جدید",
            "ثبت هزینه‌های جاری و عملیاتی فروشگاه با کسر خودکار از صندوق/بانک",
            parent=self,
            width=540,
            ok_text="ثبت هزینه",
        )
        title = QLineEdit()
        title.setPlaceholderText("مثال: اجاره مغازه، قبض برق...")
        cat = QComboBox()
        cat.addItems(EXPENSE_CATEGORIES)
        cur = self.currency()
        amt = MoneyInput(cur, initial=0)
        meth = QComboBox()
        populate_method_combo(meth, OUTGOING_SIMPLE_METHODS)
        acc_c = QComboBox()
        populate_account_combo(
            acc_c,
            self.db.list_accounts(),
            allow_empty=True,
            exclude_pos=True,
            default_to_first_real=False,
        )
        dt_e = JalaliDateEdit(date.today().isoformat())
        dlg.add_field("شرح هزینه *", title)
        dlg.add_two_col(("دسته‌بندی", cat), ("تاریخ هزینه", dt_e))
        dlg.add_two_col(("روش پرداخت *", meth), ("برداشت از حساب / کارت بانکی", acc_c))
        dlg.add_field(f"مبلغ ({cur}) *", amt)

        def on_confirm_exp() -> None:
            if not title.text().strip():
                QMessageBox.warning(dlg, "فیلد ضروری", "لطفاً شرح هزینه را وارد کنید.")
                title.setFocus()
                return
            if not meth.currentData():
                QMessageBox.warning(dlg, "فیلد ضروری", "لطفاً روش پرداخت را انتخاب کنید.")
                meth.setFocus()
                return
            if amt.value() <= 0:
                QMessageBox.warning(dlg, "خطا", "مبلغ هزینه باید بیشتر از صفر باشد.")
                amt.setFocus()
                return
            dlg.accept()

        dlg.ok_btn.clicked.connect(on_confirm_exp)
        dlg.finalize_height()

        if dlg.exec() == QDialog.DialogCode.Accepted:
            acc_id = acc_c.currentData()
            d_iso = dt_e.iso_date()
            meth_val = meth.currentData() or ""
            c_cur = self.db.conn.execute(
                "INSERT INTO expenses (title, category, amount, expense_date, payment_method, account_id, is_commission_payout) VALUES (?, ?, ?, ?, ?, ?, 0)",
                (title.text().strip(), cat.currentText(), amt.value(), d_iso, meth_val, acc_id),
            )
            if acc_id:
                self.db.record_treasury(
                    acc_id, d_iso, "خروج", f"هزینه ({cat.currentText()})", amt.value(), "expense", c_cur.lastrowid, title.text().strip()
                )
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    # ---- 6. CUSTOMERS ----
    def build_customers(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        rows = self.db.conn.execute("SELECT * FROM customers ORDER BY balance DESC, name").fetchall()
        total_due = sum(max(0.0, float(r["balance"])) for r in rows)

        def do_export_custs() -> None:
            export_table_csv(
                self,
                f"customers-{today_jalali().replace('/', '-')}.xlsx",
                ["نام مشتری", "تلفن", "خودرو", f"جمع خرید ({cur})", f"مانده بدهی ({cur})"],
                [[c["name"], c["phone"] or "—", c["car_info"] or "—", round(float(c["total_purchased"])), round(float(c["balance"]))] for c in rows],
                title=f"گزارش حساب مشتریان و بدهکاران — {self.db.settings()['shop_name']}",
                subtitle=f"تعداد مشتریان: {len(rows)}  |  تاریخ صدور: {today_jalali()}",
                money_cols={3, 4},
                center_cols={1},
                summary_row=["جمع کل", f"{len(rows)} مشتری", "", round(sum(float(c["total_purchased"]) for c in rows)), round(total_due)],
            )

        btn_xlsx = QPushButton("خروجی اکسل (.xlsx)")
        btn_xlsx.setProperty("secondary", True)
        btn_xlsx.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xlsx.clicked.connect(do_export_custs)

        btn_add = QPushButton(" افزودن مشتری")
        btn_add.setIcon(make_icon("plus", "#ffffff", 15))
        btn_add.setProperty("primary", True)
        btn_add.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add.clicked.connect(lambda: self.add_customer_dialog())
        lay.addLayout(make_page_header("مشتریان و بدهکاران", f"{len(rows)} مشتری  •  جمع مطالبات: {fmt_money(total_due, cur)}", [btn_xlsx, btn_add]))

        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        if rows:
            tbl = QTableWidget(len(rows), 6)
            tbl.setHorizontalHeaderLabels(["نام مشتری", "تلفن", "خودرو", "جمع خرید", "مانده بدهی", "عملیات"])
            style_table(tbl)
            configure_table_columns(tbl, stretch_cols=[0, 2], resize_cols=[1, 3, 4], fixed_cols={5: 345})
            for i, c in enumerate(rows):
                cd = dict(c)
                c1 = QTableWidgetItem(c["phone"] or "—")
                c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(fmt_money(c["total_purchased"], cur))
                c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                tbl.setItem(i, 0, QTableWidgetItem(c["name"]))
                tbl.setItem(i, 1, c1)
                tbl.setItem(i, 2, QTableWidgetItem(c["car_info"] or "—"))
                tbl.setItem(i, 3, c3)
                tbl.setItem(i, 4, make_status_item(fmt_money(c["balance"], cur) if c["balance"] > 0 else "تسویه‌شده", "warn" if c["balance"] > 0 else "ok"))
                tbl.setCellWidget(
                    i,
                    5,
                    make_row_actions([
                        ("دریافت", "default", lambda cid=c["id"]: self.open_quick_payment("customer", cid)),
                        ("گردش", "default", lambda cid=c["id"], cname=c["name"]: PartyLedgerDialog(self.db, "customer", cid, cname, self).exec()),
                        ("ویرایش", "default", lambda r=cd: self.add_customer_dialog(r)),
                        ("حذف", "danger", lambda cid=c["id"], cname=c["name"]: self.delete_customer(cid, cname)),
                    ]),
                )
            p_lay.addWidget(tbl, 1)
        else:
            p_lay.addWidget(make_empty_state("مشتری ثبت نشده است", "مشتریان دائمی و حساب‌های نسیه را اینجا مدیریت کنید.", "افزودن مشتری", lambda: self.add_customer_dialog()), 1)
        lay.addWidget(panel, 1)

    def delete_customer(self, cid: int, cname: str) -> None:
        if QMessageBox.question(self, "حذف مشتری", f"آیا از حذف «{cname}» مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("DELETE FROM customers WHERE id = ?", (cid,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def add_customer_dialog(self, customer: dict[str, Any] | None = None) -> None:
        dlg = DialogShell(
            "ویرایش مشتری" if customer else "افزودن مشتری جدید",
            "ثبت مشخصات مشتری برای صدور فاکتور، گردش حساب و پیگیری نسیه",
            parent=self,
            width=480,
            ok_text="ذخیره تغییرات" if customer else "ثبت مشتری",
        )
        name = QLineEdit(customer["name"] if customer else "")
        name.setPlaceholderText("نام و نام خانوادگی")
        phone = QLineEdit(customer["phone"] if customer else "")
        phone.setPlaceholderText("۰۹۱۲...")
        phone.setAlignment(Qt.AlignmentFlag.AlignLeft)
        car = QLineEdit(customer["car_info"] if customer else "")
        car.setPlaceholderText("مثال: پژو پارس سفید")
        addr = QLineEdit(customer["address"] if customer else "")
        dlg.add_field("نام مشتری *", name)
        dlg.add_two_col(("شماره تلفن", phone), ("خودرو", car))
        dlg.add_field("آدرس", addr)
        dlg.ok_btn.clicked.connect(dlg.accept)
        dlg.finalize_height()

        if dlg.exec() == QDialog.DialogCode.Accepted and name.text().strip():
            if customer:
                self.db.conn.execute(
                    "UPDATE customers SET name=?, phone=?, car_info=?, address=? WHERE id=?",
                    (name.text().strip(), phone.text().strip(), car.text().strip(), addr.text().strip(), customer["id"]),
                )
            else:
                self.db.conn.execute(
                    "INSERT INTO customers (name, phone, car_info, address) VALUES (?, ?, ?, ?)",
                    (name.text().strip(), phone.text().strip(), car.text().strip(), addr.text().strip()),
                )
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    # ---- 7. CHEQUES ----
    def build_cheques(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        rows = self.db.conn.execute("SELECT * FROM cheques ORDER BY due_date").fetchall()
        soon_iso = (date.today() + timedelta(days=7)).isoformat()
        rec_pend = sum(float(c["amount"]) for c in rows if c["cheque_type"] == "دریافتی" and c["status"] == "در جریان")
        pay_pend = sum(float(c["amount"]) for c in rows if c["cheque_type"] == "پرداختی" and c["status"] == "در جریان")
        due_soon = sum(1 for c in rows if c["status"] == "در جریان" and c["due_date"] <= soon_iso)
        cleared_tot = sum(float(c["amount"]) for c in rows if "پاس" in (c["status"] or "") or "وصول" in (c["status"] or ""))

        def do_export_cheques() -> None:
            export_table_csv(
                self,
                f"cheques-{today_jalali().replace('/', '-')}.xlsx",
                ["نوع", "شماره چک", "بانک", "طرف حساب", "سررسید (شمسی)", f"مبلغ ({cur})", "وضعیت"],
                [[c["cheque_type"], c["cheque_number"], c["bank_name"], c["party_name"], to_jalali(c["due_date"]), round(float(c["amount"])), c["status"]] for c in rows],
                title=f"گزارش چک‌های دریافتی و پرداختی — {self.db.settings()['shop_name']}",
                subtitle=f"تعداد چک: {len(rows)}  |  تاریخ صدور: {today_jalali()}",
                money_cols={5},
                center_cols={0, 1, 4, 6},
                summary_row=["جمع کل", f"{len(rows)} فقره", "", "", "", round(sum(float(c["amount"]) for c in rows)), ""],
            )

        btn_xlsx = QPushButton("خروجی اکسل (.xlsx)")
        btn_xlsx.setProperty("secondary", True)
        btn_xlsx.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xlsx.clicked.connect(do_export_cheques)

        btn_add = QPushButton(" ثبت چک جدید")
        btn_add.setIcon(make_icon("plus", "#ffffff", 15))
        btn_add.setProperty("primary", True)
        btn_add.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add.clicked.connect(self.add_cheque_dialog)
        lay.addLayout(make_page_header("مدیریت چک‌ها", "پیگیری سررسید چک‌های صیادی و ثبت خودکار وصول در خزانه‌داری", [btn_xlsx, btn_add]))

        cards = QGridLayout()
        cards.setSpacing(14)
        cards.addWidget(make_card("دریافتی در جریان", fmt_money(rec_pend, cur), "چک‌های مشتریان", "#059669"), 0, 0)
        cards.addWidget(make_card("پرداختی در جریان", fmt_money(pay_pend, cur), "چک‌های صادرشده ما", "#dc2626"), 0, 1)
        cards.addWidget(make_card("نزدیک به سررسید (تا ۷ روز)", f"{due_soon} فقره", "نیازمند پیگیری", "#d97706"), 0, 2)
        cards.addWidget(make_card("وصول / پاس‌شده", fmt_money(cleared_tot, cur), "مجموع چک‌های تسویه‌شده", "#1d4ed8"), 0, 3)
        lay.addLayout(cards)

        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        if rows:
            tbl = QTableWidget(len(rows), 8)
            tbl.setHorizontalHeaderLabels(["نوع", "شماره چک", "بانک", "طرف حساب", "سررسید", "مبلغ", "وضعیت", "عملیات"])
            style_table(tbl)
            tbl.horizontalHeader().setSectionResizeMode(7, QHeaderView.ResizeMode.Fixed)
            tbl.setColumnWidth(7, 240)
            for i, c in enumerate(rows):
                c1 = QTableWidgetItem(c["cheque_number"])
                c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c4 = QTableWidgetItem(to_jalali(c["due_date"]))
                c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c5 = QTableWidgetItem(fmt_money(c["amount"], cur))
                c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                st_txt = c["status"] or "در جریان"
                tone = "ok" if ("پاس" in st_txt or "وصول" in st_txt) else ("danger" if "برگشت" in st_txt else "warn")
                tbl.setItem(i, 0, make_status_item(c["cheque_type"], "ok" if c["cheque_type"] == "دریافتی" else "accent"))
                tbl.setItem(i, 1, c1)
                tbl.setItem(i, 2, QTableWidgetItem(c["bank_name"]))
                tbl.setItem(i, 3, QTableWidgetItem(c["party_name"]))
                tbl.setItem(i, 4, c4)
                tbl.setItem(i, 5, c5)
                tbl.setItem(i, 6, make_status_item(st_txt, tone))
                acts: list[tuple[str, str, Callable[[], None]]] = []
                if st_txt == "در جریان":
                    acts.append(("وصول", "default", lambda cid=c["id"]: self.update_cheque_status(cid, "وصول‌شده")))
                    acts.append(("برگشت", "default", lambda cid=c["id"]: self.update_cheque_status(cid, "برگشتی")))
                acts.append(("حذف", "danger", lambda cid=c["id"]: self.delete_cheque(cid)))
                tbl.setCellWidget(i, 7, make_row_actions(acts))
            p_lay.addWidget(tbl, 1)
        else:
            p_lay.addWidget(make_empty_state("چکی ثبت نشده است", "چک‌های دریافتی و پرداختی خود را برای یادآوری سررسید ثبت کنید.", "ثبت چک جدید", self.add_cheque_dialog), 1)
        lay.addWidget(panel, 1)

    def update_cheque_status(self, cid: int, new_status: str) -> None:
        c = self.db.conn.execute("SELECT * FROM cheques WHERE id = ?", (cid,)).fetchone()
        if not c or c["status"] != "در جریان":
            return
        stored_status = "وصول‌شده" if new_status in ("وصول‌شده", "پاس‌شده") else new_status
        if stored_status == "وصول‌شده":
            direction = "ورود" if c["cheque_type"] == "دریافتی" else "خروج"
            verb = "واریز" if direction == "ورود" else "کسر"
            if (
                QMessageBox.question(
                    self,
                    "وصول / پاس کردن چک",
                    f"آیا چک شماره {c['cheque_number']} ({c['party_name']}) به مبلغ {fmt_money(c['amount'], self.currency())} وصول شد؟\n\n"
                    f"این مبلغ به‌صورت خودکار به حساب متصل {verb} می‌شود.",
                )
                != QMessageBox.StandardButton.Yes
            ):
                return
            self.db.record_treasury(
                c["account_id"], date.today().isoformat(), direction, f"وصول چک {c['cheque_type']}", float(c["amount"]), "cheque", cid, f"چک {c['cheque_number']} — {c['party_name']}"
            )
        elif QMessageBox.question(self, "ثبت چک برگشتی", f"آیا وضعیت چک شماره {c['cheque_number']} به «برگشتی» تغییر کند؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("UPDATE cheques SET status = ? WHERE id = ?", (stored_status, cid))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def delete_cheque(self, cid: int) -> None:
        if QMessageBox.question(self, "حذف چک", "آیا از حذف این چک مطمئن هستید؟") != QMessageBox.StandardButton.Yes:
            return
        self.db.conn.execute("DELETE FROM cheques WHERE id = ?", (cid,))
        self.db.conn.commit()
        self.rebuild_page(self.stack.currentIndex())

    def add_cheque_dialog(self) -> None:
        dlg = DialogShell(
            "ثبت چک جدید",
            "ثبت اطلاعات چک صیادی دریافتی یا پرداختی با تاریخ سررسید شمسی",
            parent=self,
            width=540,
            ok_text="ثبت چک",
        )
        ctype = QComboBox()
        ctype.addItems(["دریافتی", "پرداختی"])
        num = QLineEdit()
        num.setAlignment(Qt.AlignmentFlag.AlignLeft)
        bank = QLineEdit("بانک ملت")
        party = QLineEdit()
        cur = self.currency()
        amt = MoneyInput(cur, initial=0)
        due = JalaliDateEdit(date.today().isoformat())
        acc_c = QComboBox()
        populate_account_combo(
            acc_c,
            self.db.list_accounts(),
            allow_empty=True,
            exclude_pos=True,
            default_to_first_real=False,
        )
        dlg.add_two_col(("نوع چک", ctype), ("شماره چک *", num))
        dlg.add_two_col(("بانک", bank), ("سررسید (شمسی)", due))
        dlg.add_two_col(("طرف حساب *", party), ("حساب متصل هنگام وصول", acc_c))
        dlg.add_field(f"مبلغ ({cur}) *", amt)
        dlg.ok_btn.clicked.connect(dlg.accept)
        dlg.finalize_height()

        if dlg.exec() == QDialog.DialogCode.Accepted and num.text().strip() and party.text().strip():
            self.db.conn.execute(
                "INSERT INTO cheques (cheque_type, cheque_number, bank_name, party_name, amount, due_date, account_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (ctype.currentText(), num.text().strip(), bank.text().strip(), party.text().strip(), amt.value(), due.iso_date(), acc_c.currentData()),
            )
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    # ---- 8. PROFIT & LOSS REPORT (SIMPLE, NO CHARTS, WITH REFERRER ACCOUNT SUMMARY) ----
    def build_reports(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        shop_name = self.db.settings()["shop_name"]
        today_iso = date.today().isoformat()

        def in_range(iso_val: str | None) -> bool:
            if not iso_val:
                return False
            if self.report_from_iso and iso_val < self.report_from_iso:
                return False
            if self.report_to_iso and iso_val > self.report_to_iso:
                return False
            return True

        def range_label() -> str:
            if self.report_from_iso and self.report_to_iso:
                if self.report_from_iso == self.report_to_iso:
                    return f"روز {to_jalali(self.report_from_iso)}"
                return f"از {to_jalali(self.report_from_iso)} تا {to_jalali(self.report_to_iso)}"
            if self.report_from_iso:
                return f"از {to_jalali(self.report_from_iso)} به بعد"
            if self.report_to_iso:
                return f"تا {to_jalali(self.report_to_iso)}"
            return "همه تاریخ‌ها"

        all_sales = self.db.conn.execute("SELECT * FROM sales ORDER BY sale_date DESC, id DESC").fetchall()
        all_purchases = self.db.conn.execute("SELECT * FROM purchases ORDER BY purchase_date DESC, id DESC").fetchall()
        all_exps = self.db.conn.execute("SELECT * FROM expenses ORDER BY expense_date DESC, id DESC").fetchall()
        referrers = self.db.conn.execute("SELECT * FROM referrers ORDER BY total_sales_amount DESC, name").fetchall()

        raw_sales = [r for r in all_sales if in_range(r["sale_date"])] if (self.report_from_iso or self.report_to_iso) else list(all_sales)
        sales = [r for r in raw_sales if r["status"] != "مرجوعی"]
        purchases = [r for r in all_purchases if in_range(r["purchase_date"])] if (self.report_from_iso or self.report_to_iso) else list(all_purchases)
        exps = [r for r in all_exps if in_range(r["expense_date"])] if (self.report_from_iso or self.report_to_iso) else list(all_exps)
        op_exps = [r for r in exps if r["is_commission_payout"] == 0]

        gross_sales = sum(float(r["subtotal"]) for r in sales)
        discounts = sum(float(r["discount_amount"]) for r in sales)
        net_sales = max(0.0, gross_sales - discounts)
        cogs = sum(float(r["total_cost"]) for r in sales)
        gross_profit = net_sales - cogs
        op_exp = sum(float(r["amount"]) for r in op_exps)
        comm = sum(float(r["commission_amount"]) for r in sales)
        net_profit = gross_profit - op_exp - comm
        total_purchases = sum(float(r["total_amount"]) for r in purchases)

        ref_sales_rows = [r for r in sales if r["referrer_id"]]
        direct_sales_rows = [r for r in sales if not r["referrer_id"]]
        ref_sales_total = sum(float(r["total_amount"]) for r in ref_sales_rows)
        direct_sales_total = sum(float(r["total_amount"]) for r in direct_sales_rows)

        # Aggregate referrer performance within the selected range
        ref_range_stats: dict[int, dict[str, float]] = {}
        for r in ref_sales_rows:
            rid = int(r["referrer_id"])
            st_d = ref_range_stats.setdefault(rid, {"count": 0, "sales": 0.0, "comm": 0.0})
            st_d["count"] += 1
            st_d["sales"] += float(r["total_amount"])
            st_d["comm"] += float(r["commission_amount"])

        total_owed_all = sum(max(0.0, float(rf["total_commission"]) - float(rf["paid_commission"])) for rf in referrers)

        pnl_rows_num: list[tuple[str, float]] = [
            ("کل فروش فاکتورها", round(gross_sales)),
            ("تخفیف داده‌شده به مشتریان", round(-discounts)),
            ("فروش خالص (مبلغ واقعی فروش)", round(net_sales)),
            ("قیمت خرید کالاهای فروخته‌شده", round(-cogs)),
            ("سود فروش کالاها (قبل از کسر هزینه)", round(gross_profit)),
            ("هزینه‌های مغازه (اجاره، قبوض، حقوق...)", round(-op_exp)),
            ("سهم / پورسانت معرف‌ها", round(-comm)),
            ("سود / زیان خالص واقعی شما", round(net_profit)),
        ]

        r_label = range_label()
        sub_line = f"بازه گزارش: {r_label}  |  تاریخ صدور: {today_jalali()}  |  واحد پول: {cur}"

        def do_export_full() -> None:
            safe_tag = (
                f"{to_jalali(self.report_from_iso).replace('/', '-')}_ta_{to_jalali(self.report_to_iso).replace('/', '-')}"
                if self.report_from_iso and self.report_to_iso
                else today_jalali().replace("/", "-")
            )
            sheets = [
                {
                    "name": "خلاصه سود و زیان",
                    "title": f"گزارش ساده سود و زیان — {shop_name}",
                    "subtitle": sub_line,
                    "headers": ["شرح", f"مبلغ ({cur})"],
                    "rows": [[k, v] for k, v in pnl_rows_num],
                    "money_cols": {1},
                    "highlight_last_tone": "ok" if net_profit >= 0 else "danger",
                },
                {
                    "name": "فروش و حساب معرف‌ها",
                    "title": f"فروش با معرف و مبلغ بدهی به هر شخص — {shop_name}",
                    "subtitle": f"{sub_line}  |  فروش با معرف بازه: {fmt_money(ref_sales_total, cur)}",
                    "headers": ["نام معرف", "سمت", "تعداد فاکتور (بازه)", f"فروش (بازه) ({cur})", f"پورسانت (بازه) ({cur})", f"کل پورسانت ({cur})", f"پرداخت‌شده ({cur})", f"مانده‌ای که باید بدهید ({cur})"],
                    "rows": [
                        [
                            rf["name"],
                            rf["role"],
                            int(ref_range_stats.get(rf["id"], {}).get("count", 0)),
                            round(ref_range_stats.get(rf["id"], {}).get("sales", 0.0)),
                            round(ref_range_stats.get(rf["id"], {}).get("comm", 0.0)),
                            round(float(rf["total_commission"])),
                            round(float(rf["paid_commission"])),
                            round(max(0.0, float(rf["total_commission"]) - float(rf["paid_commission"]))),
                        ]
                        for rf in referrers
                    ],
                    "money_cols": {3, 4, 5, 6, 7},
                    "center_cols": {1, 2},
                    "summary_row": [
                        "جمع کل",
                        f"{len(referrers)} شخص",
                        len(ref_sales_rows),
                        round(ref_sales_total),
                        round(comm),
                        round(sum(float(x["total_commission"]) for x in referrers)),
                        round(sum(float(x["paid_commission"]) for x in referrers)),
                        round(total_owed_all),
                    ],
                },
                {
                    "name": "فاکتورهای فروش",
                    "title": f"ریز فاکتورهای فروش — {shop_name}",
                    "subtitle": f"{sub_line}  |  تعداد: {len(sales)}",
                    "headers": ["شماره فاکتور", "تاریخ (شمسی)", "مشتری", "معرف", f"جمع کل ({cur})", f"سود خالص ({cur})"],
                    "rows": [
                        [
                            r["invoice_number"],
                            to_jalali(r["sale_date"]),
                            r["customer_name"],
                            r["referrer_name"] or "بدون معرف",
                            round(float(r["total_amount"])),
                            round(float(r["net_profit"])),
                        ]
                        for r in sales
                    ],
                    "money_cols": {4, 5},
                    "center_cols": {0, 1},
                    "summary_row": ["جمع کل", "", f"{len(sales)} فاکتور", "", round(sum(float(r["total_amount"]) for r in sales)), round(sum(float(r["net_profit"]) for r in sales))],
                },
                {
                    "name": "هزینه‌ها",
                    "title": f"ریز هزینه‌های مغازه — {shop_name}",
                    "subtitle": f"{sub_line}  |  تعداد: {len(exps)}",
                    "headers": ["تاریخ (شمسی)", "شرح هزینه", "دسته‌بندی", "روش پرداخت", f"مبلغ ({cur})"],
                    "rows": [
                        [to_jalali(e["expense_date"]), e["title"], e["category"], e["payment_method"], round(float(e["amount"]))]
                        for e in exps
                    ],
                    "money_cols": {4},
                    "center_cols": {0, 3},
                    "summary_row": ["جمع کل", f"{len(exps)} ردیف", "", "", round(sum(float(e["amount"]) for e in exps))],
                },
                {
                    "name": "خریدها",
                    "title": f"ریز خریدهای فروشگاه — {shop_name}",
                    "subtitle": f"{sub_line}  |  تعداد: {len(purchases)}",
                    "headers": ["شماره فاکتور خرید", "تاریخ (شمسی)", "تأمین‌کننده", f"جمع کل ({cur})", "وضعیت"],
                    "rows": [
                        [p["invoice_number"], to_jalali(p["purchase_date"]), p["supplier_name"], round(float(p["total_amount"])), p["status"]]
                        for p in purchases
                    ],
                    "money_cols": {3},
                    "center_cols": {0, 1, 4},
                    "summary_row": ["جمع کل", "", f"{len(purchases)} خرید", round(total_purchases), ""],
                },
            ]
            export_excel_workbook(self, f"easyhesab-report-{safe_tag}.xlsx", sheets)

        btn_export = QPushButton("خروجی اکسل کامل (.xlsx)")
        btn_export.setProperty("primary", True)
        btn_export.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_export.clicked.connect(do_export_full)
        lay.addLayout(
            make_page_header(
                "گزارش سود و زیان",
                f"بازه فعال: {r_label}  •  خلاصه مالی، فروش با معرف و بدهی پورسانت به زبان ساده",
                [btn_export],
            )
        )

        # Clean date filter bar
        flt_panel, flt_lay = make_panel(content_margins=(16, 12, 16, 12))
        flt_lay.setSpacing(10)

        preset_row = QHBoxLayout()
        preset_row.setSpacing(8)
        preset_lbl = QLabel("بازه زمانی:")
        preset_lbl.setStyleSheet("font-size: 12px; font-weight: 600; color: #334155; background: transparent;")
        preset_row.addWidget(preset_lbl)

        def set_preset(key: str) -> None:
            self.report_preset = key
            t = date.today()
            if key == "all":
                self.report_from_iso, self.report_to_iso = None, None
            elif key == "today":
                self.report_from_iso = self.report_to_iso = t.isoformat()
            elif key == "7d":
                self.report_from_iso = (t - timedelta(days=6)).isoformat()
                self.report_to_iso = t.isoformat()
            elif key == "this_month":
                ms, _ = jalali_month_bounds(0)
                self.report_from_iso, self.report_to_iso = ms, t.isoformat()
            elif key == "last_month":
                self.report_from_iso, self.report_to_iso = jalali_month_bounds(-1)
            elif key == "this_year":
                jy = jalali_year_now()
                sy, sm, sd = jalali_to_gregorian(jy, 1, 1)
                self.report_from_iso = date(sy, sm, sd).isoformat()
                self.report_to_iso = t.isoformat()
            self.rebuild_page(self.stack.currentIndex())

        for pkey, plabel in [
            ("all", "همه زمان‌ها"),
            ("today", "امروز"),
            ("7d", "۷ روز گذشته"),
            ("this_month", "این ماه"),
            ("last_month", "ماه گذشته"),
            ("this_year", "امسال"),
        ]:
            b = QPushButton(plabel)
            b.setProperty("chip", True)
            b.setProperty("active", "true" if self.report_preset == pkey else "false")
            b.setCursor(Qt.CursorShape.PointingHandCursor)
            b.clicked.connect(lambda _=False, k=pkey: set_preset(k))
            repolish(b)
            preset_row.addWidget(b)
        preset_row.addStretch()
        flt_lay.addLayout(preset_row)

        custom_row = QHBoxLayout()
        custom_row.setSpacing(10)
        from_e = JalaliDateEdit(self.report_from_iso or today_iso)
        from_e.setFixedWidth(180)
        to_e = JalaliDateEdit(self.report_to_iso or today_iso)
        to_e.setFixedWidth(180)

        def apply_custom() -> None:
            f_iso = from_e.iso_date()
            t_iso = to_e.iso_date()
            if f_iso > t_iso:
                f_iso, t_iso = t_iso, f_iso
            self.report_from_iso = f_iso
            self.report_to_iso = t_iso
            self.report_preset = "custom"
            self.rebuild_page(self.stack.currentIndex())

        def apply_single_day() -> None:
            d_iso = from_e.iso_date()
            self.report_from_iso = d_iso
            self.report_to_iso = d_iso
            self.report_preset = "custom"
            self.rebuild_page(self.stack.currentIndex())

        btn_range = QPushButton("اعمال بازه")
        btn_range.setProperty("primary", True)
        btn_range.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_range.clicked.connect(apply_custom)

        btn_day = QPushButton("فقط همان روز")
        btn_day.setProperty("secondary", True)
        btn_day.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_day.clicked.connect(apply_single_day)

        l_from = QLabel("از تاریخ:")
        l_from.setStyleSheet("font-size: 12px; color: #334155; font-weight: 500; background: transparent;")
        l_to = QLabel("تا تاریخ:")
        l_to.setStyleSheet("font-size: 12px; color: #334155; font-weight: 500; background: transparent;")
        custom_row.addWidget(l_from)
        custom_row.addWidget(from_e)
        custom_row.addWidget(l_to)
        custom_row.addWidget(to_e)
        custom_row.addWidget(btn_range)
        custom_row.addWidget(btn_day)
        custom_row.addStretch()
        flt_lay.addLayout(custom_row)
        lay.addWidget(flt_panel)

        # 4 clear, plain-language summary cards (no charts)
        kpi = QHBoxLayout()
        kpi.setSpacing(14)
        kpi.addWidget(make_card("فروش خالص بازه", fmt_money(net_sales, cur), f"{len(sales)} فاکتور  •  با معرف: {fmt_money(ref_sales_total)}"), 1)
        kpi.addWidget(make_card("سود فروش کالاها", fmt_money(gross_profit, cur), f"قیمت خرید کالاها: {fmt_money(cogs)}"), 1)
        kpi.addWidget(make_card("هزینه‌ها و پورسانت", fmt_money(op_exp + comm, cur), f"هزینه مغازه: {fmt_money(op_exp)}  •  پورسانت: {fmt_money(comm)}"), 1)
        kpi.addWidget(
            make_card(
                "سود خالص واقعی شما" if net_profit >= 0 else "زیان خالص",
                fmt_money(net_profit, cur),
                f"جمع خریدهای بازه: {fmt_money(total_purchases)}",
                "#059669" if net_profit >= 0 else "#dc2626",
            ),
            1,
        )
        lay.addLayout(kpi)

        tabs = QTabWidget()

        # Tab 1: Simple Plain-Language P&L Table
        t_pnl = QTableWidget(len(pnl_rows_num), 2)
        t_pnl.setHorizontalHeaderLabels(["شرح ساده درآمد و هزینه", f"مبلغ ({cur})"])
        style_table(t_pnl)
        for i, (k, v) in enumerate(pnl_rows_num):
            is_last = i == len(pnl_rows_num) - 1
            k_it = QTableWidgetItem(k)
            v_it = QTableWidgetItem(fmt_money(v, cur if is_last else ""))
            v_it.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
            if is_last:
                for it in (k_it, v_it):
                    f = it.font()
                    f.setBold(True)
                    it.setFont(f)
                    it.setBackground(QColor("#ecfdf5" if net_profit >= 0 else "#fef2f2"))
                v_it.setForeground(QColor("#059669" if net_profit >= 0 else "#dc2626"))
            elif v < 0:
                v_it.setForeground(QColor("#b91c1c"))
            t_pnl.setItem(i, 0, k_it)
            t_pnl.setItem(i, 1, v_it)
        tabs.addTab(t_pnl, "خلاصه سود و زیان")

        # Tab 2: Referrer Sales & Exact Amount Owed to Each Person
        tab_ref = QWidget()
        tr_lay = QVBoxLayout(tab_ref)
        tr_lay.setContentsMargins(0, 12, 0, 0)
        tr_lay.setSpacing(10)

        ref_bar, rb_lay = make_panel(content_margins=(14, 10, 14, 10))
        rb_row = QHBoxLayout()
        rb_row.setSpacing(14)
        lbl_r_sum = QLabel(
            f"فروش با معرف در این بازه: <b>{fmt_money(ref_sales_total, cur)}</b> ({len(ref_sales_rows)} فاکتور)"
            f"   |   فروش مستقیم (بدون معرف): <b>{fmt_money(direct_sales_total, cur)}</b> ({len(direct_sales_rows)} فاکتور)"
            f"   |   جمع بدهی باقی‌مانده به همه معرف‌ها: <b style='color:#b45309'>{fmt_money(total_owed_all, cur)}</b>"
        )
        lbl_r_sum.setStyleSheet("font-size: 12px; color: #1e293b; background: transparent;")
        rb_row.addWidget(lbl_r_sum, 1)
        btn_add_ref = QPushButton("+ افزودن معرف")
        btn_add_ref.setProperty("secondary", True)
        btn_add_ref.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add_ref.clicked.connect(lambda: (ReferrerDialog(self.db, self).exec(), self.rebuild_page(self.stack.currentIndex())))
        rb_row.addWidget(btn_add_ref)
        rb_lay.addLayout(rb_row)
        tr_lay.addWidget(ref_bar)

        r_panel, rp_lay = make_panel(content_margins=(0, 0, 0, 0))
        if referrers:
            t_ref = QTableWidget(len(referrers), 9)
            t_ref.setHorizontalHeaderLabels([
                "نام معرف", "سمت", "فاکتور (بازه)", "فروش (بازه)", "پورسانت (بازه)",
                "کل پورسانت تا امروز", "پرداخت‌شده", "مبلغی که باید بدهید", "تسویه",
            ])
            style_table(t_ref)
            t_ref.horizontalHeader().setSectionResizeMode(8, QHeaderView.ResizeMode.Fixed)
            t_ref.setColumnWidth(8, 145)
            for i, rf in enumerate(referrers):
                st_r = ref_range_stats.get(rf["id"], {"count": 0, "sales": 0.0, "comm": 0.0})
                owed = max(0.0, float(rf["total_commission"]) - float(rf["paid_commission"]))
                c2 = QTableWidgetItem(str(int(st_r["count"]))); c2.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(fmt_money(st_r["sales"])); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c4 = QTableWidgetItem(fmt_money(st_r["comm"])); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c5 = QTableWidgetItem(fmt_money(rf["total_commission"])); c5.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c6 = QTableWidgetItem(fmt_money(rf["paid_commission"])); c6.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                t_ref.setItem(i, 0, QTableWidgetItem(rf["name"]))
                t_ref.setItem(i, 1, QTableWidgetItem(rf["role"]))
                t_ref.setItem(i, 2, c2)
                t_ref.setItem(i, 3, c3)
                t_ref.setItem(i, 4, c4)
                t_ref.setItem(i, 5, c5)
                t_ref.setItem(i, 6, c6)
                t_ref.setItem(i, 7, make_status_item(fmt_money(owed, cur) if owed > 0 else "تسویه‌شده", "warn" if owed > 0 else "ok"))
                if owed > 0:
                    t_ref.setCellWidget(i, 8, make_row_actions([("پرداخت پورسانت", "default", lambda row=dict(rf), ow=owed: self.settle_referrer(row, ow))]))
                else:
                    dash = QTableWidgetItem("—")
                    dash.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                    t_ref.setItem(i, 8, dash)
            rp_lay.addWidget(t_ref, 1)
        else:
            rp_lay.addWidget(
                make_empty_state(
                    "معرفی ثبت نشده است",
                    "هنگام ثبت فاکتور فروش اگر معرفی انتخاب شود، فروش و پورسانت هر شخص در اینجا محاسبه می‌شود.",
                ),
                1,
            )
        tr_lay.addWidget(r_panel, 1)
        tabs.addTab(tab_ref, f"فروش و طلب معرف‌ها ({len(referrers)})")

        # Tab 3: Sales in range
        if sales:
            t_s = QTableWidget(len(sales), 6)
            t_s.setHorizontalHeaderLabels(["شماره فاکتور", "تاریخ", "مشتری", "معرف", "جمع کل", "سود خالص"])
            style_table(t_s)
            for i, r in enumerate(sales):
                c0 = QTableWidgetItem(r["invoice_number"]); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c0.setData(Qt.ItemDataRole.UserRole, int(r["id"]))
                c1 = QTableWidgetItem(to_jalali(r["sale_date"])); c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c4 = QTableWidgetItem(fmt_money(r["total_amount"])); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                t_s.setItem(i, 0, c0)
                t_s.setItem(i, 1, c1)
                t_s.setItem(i, 2, QTableWidgetItem(r["customer_name"]))
                t_s.setItem(i, 3, QTableWidgetItem(r["referrer_name"] or "بدون معرف"))
                t_s.setItem(i, 4, c4)
                t_s.setItem(i, 5, make_status_item(fmt_money(r["net_profit"]), "ok" if r["net_profit"] >= 0 else "danger"))
            t_s.cellDoubleClicked.connect(
                lambda row, _col: SaleDetailDialog(self.db, int(t_s.item(row, 0).data(Qt.ItemDataRole.UserRole)), self, on_print=self.print_sale_html).exec()
                if t_s.item(row, 0) and t_s.item(row, 0).data(Qt.ItemDataRole.UserRole)
                else None
            )
            tabs.addTab(t_s, f"فاکتورهای فروش ({len(sales)})")
        else:
            tabs.addTab(make_empty_state("فاکتور فروشی در این بازه ثبت نشده است"), "فاکتورهای فروش (0)")

        # Tab 4: Expenses in range
        if exps:
            t_e = QTableWidget(len(exps), 5)
            t_e.setHorizontalHeaderLabels(["تاریخ", "شرح هزینه", "دسته‌بندی", "روش پرداخت", "مبلغ"])
            style_table(t_e)
            for i, e in enumerate(exps):
                c0 = QTableWidgetItem(to_jalali(e["expense_date"])); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(e["payment_method"]); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c4 = QTableWidgetItem(fmt_money(e["amount"])); c4.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                t_e.setItem(i, 0, c0)
                t_e.setItem(i, 1, QTableWidgetItem(e["title"]))
                t_e.setItem(i, 2, QTableWidgetItem(e["category"]))
                t_e.setItem(i, 3, c3)
                t_e.setItem(i, 4, c4)
            tabs.addTab(t_e, f"هزینه‌ها ({len(exps)})")
        else:
            tabs.addTab(make_empty_state("هزینه‌ای در این بازه ثبت نشده است"), "هزینه‌ها (0)")

        # Tab 5: Purchases in range
        if purchases:
            t_p = QTableWidget(len(purchases), 5)
            t_p.setHorizontalHeaderLabels(["شماره", "تاریخ", "تأمین‌کننده", "جمع کل", "وضعیت"])
            style_table(t_p)
            for i, p in enumerate(purchases):
                c0 = QTableWidgetItem(p["invoice_number"]); c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c0.setData(Qt.ItemDataRole.UserRole, int(p["id"]))
                c1 = QTableWidgetItem(to_jalali(p["purchase_date"])); c1.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c3 = QTableWidgetItem(fmt_money(p["total_amount"])); c3.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                t_p.setItem(i, 0, c0)
                t_p.setItem(i, 1, c1)
                t_p.setItem(i, 2, QTableWidgetItem(p["supplier_name"]))
                t_p.setItem(i, 3, c3)
                t_p.setItem(i, 4, make_status_item(p["status"], "ok" if p["status"] == "تسویه‌شده" else "warn"))
            t_p.cellDoubleClicked.connect(
                lambda row, _col: PurchaseDetailDialog(self.db, int(t_p.item(row, 0).data(Qt.ItemDataRole.UserRole)), self).exec()
                if t_p.item(row, 0) and t_p.item(row, 0).data(Qt.ItemDataRole.UserRole)
                else None
            )
            tabs.addTab(t_p, f"خریدها ({len(purchases)})")
        else:
            tabs.addTab(make_empty_state("خریدی در این بازه ثبت نشده است"), "خریدها (0)")

        lay.addWidget(tabs, 1)

    # ---- 8b. TREASURY & BANKING ----
    def build_treasury(self, page: QWidget) -> None:
        lay = self.clear_layout(page)
        cur = self.currency()
        accounts = self.db.list_accounts()
        total_bal = sum(float(a["balance"]) for a in accounts)
        acc_map = {a["id"]: a["name"] for a in accounts}

        selected_acc_id = getattr(self, "_treasury_filter_acc_id", None)
        if selected_acc_id and selected_acc_id not in acc_map:
            selected_acc_id = None

        if selected_acc_id:
            txs = self.db.conn.execute(
                "SELECT * FROM treasury_tx WHERE account_id = ? ORDER BY tx_date DESC, id DESC LIMIT 300",
                (selected_acc_id,),
            ).fetchall()
        else:
            txs = self.db.conn.execute(
                "SELECT * FROM treasury_tx ORDER BY tx_date DESC, id DESC LIMIT 300"
            ).fetchall()

        def do_export_treasury() -> None:
            export_table_csv(
                self,
                f"treasury-{today_jalali().replace('/', '-')}.xlsx",
                ["تاریخ (شمسی)", "حساب / صندوق", "نوع", "دسته‌بندی", "شرح", f"مبلغ ({cur})", f"مانده پس از تراکنش ({cur})"],
                [
                    [
                        to_jalali(t["tx_date"]),
                        acc_map.get(t["account_id"], "—"),
                        t["direction"],
                        t["category"],
                        t["description"] or "—",
                        round(float(t["amount"])),
                        round(float(t["balance_after"])),
                    ]
                    for t in txs
                ],
                title=f"دفتر گردش خزانه‌داری، صندوق و بانک — {self.db.settings()['shop_name']}",
                subtitle=f"حساب: {acc_map.get(selected_acc_id, 'همه حساب‌ها')}  |  موجودی کل نقدینگی: {fmt_money(total_bal, cur)}  |  تاریخ صدور: {today_jalali()}",
                money_cols={5, 6},
                center_cols={0, 2},
                summary_row=["جمع کل نقدینگی", f"{len(accounts)} حساب", "", "", f"{len(txs)} گردش", "", round(total_bal)],
            )

        btn_pay = QPushButton("دریافت / پرداخت (F6)")
        btn_pay.setProperty("secondary", True)
        btn_pay.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_pay.clicked.connect(lambda: self.open_quick_payment("customer"))

        btn_tr = QPushButton("انتقال بین حساب‌ها")
        btn_tr.setProperty("secondary", True)
        btn_tr.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_tr.clicked.connect(self.transfer_accounts_dialog)

        btn_xlsx = QPushButton("خروجی اکسل (.xlsx)")
        btn_xlsx.setProperty("secondary", True)
        btn_xlsx.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_xlsx.clicked.connect(do_export_treasury)

        btn_add_acc = QPushButton(" افزودن حساب / صندوق")
        btn_add_acc.setIcon(make_icon("plus", "#ffffff", 15))
        btn_add_acc.setProperty("primary", True)
        btn_add_acc.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_add_acc.clicked.connect(self.add_account_dialog)

        lay.addLayout(
            make_page_header(
                "خزانه‌داری، صندوق و بانک",
                f"{len(accounts)} حساب فعال  •  مجموع کل نقدینگی: {fmt_money(total_bal, cur)}",
                [btn_pay, btn_tr, btn_xlsx, btn_add_acc],
            )
        )

        # Account balance cards grid (up to 4 per row)
        cards_grid = QGridLayout()
        cards_grid.setSpacing(12)
        for idx, acc in enumerate(accounts):
            r, c = divmod(idx, 4)
            bal = float(acc["balance"])
            sub_parts = [acc["account_type"]]
            if acc["bank_name"]:
                sub_parts.append(acc["bank_name"])
            if acc["card_number"]:
                sub_parts.append(f"کارت: {acc['card_number'][-4:]}")
            color = "#059669" if bal >= 0 else "#dc2626"
            cards_grid.addWidget(make_card(acc["name"], fmt_money(bal, cur), "  •  ".join(sub_parts), color), r, c)
        lay.addLayout(cards_grid)

        # Filter bar
        flt_panel, fp_lay = make_panel(content_margins=(14, 10, 14, 10))
        fr = QHBoxLayout()
        fr.setSpacing(10)
        fr.addWidget(QLabel("نمایش گردش حساب:"))
        acc_flt = QComboBox()
        acc_flt.addItem("همه حساب‌ها و صندوق‌ها", None)
        for a in accounts:
            acc_flt.addItem(f"{a['name']} ({fmt_money(a['balance'], cur)})", a["id"])
        if selected_acc_id is not None:
            for i in range(acc_flt.count()):
                if acc_flt.itemData(i) == selected_acc_id:
                    acc_flt.setCurrentIndex(i)
                    break

        def on_flt_changed() -> None:
            self._treasury_filter_acc_id = acc_flt.currentData()
            self.rebuild_page(self.stack.currentIndex())

        acc_flt.currentIndexChanged.connect(on_flt_changed)
        fr.addWidget(acc_flt, 1)
        tot_in = sum(float(t["amount"]) for t in txs if t["direction"] == "ورود")
        tot_out = sum(float(t["amount"]) for t in txs if t["direction"] == "خروج")
        stat_lbl = QLabel(f"مجموع ورودی: {fmt_money(tot_in, cur)}   |   مجموع خروجی: {fmt_money(tot_out, cur)}")
        stat_lbl.setStyleSheet("color: #334155; font-size: 12px; font-weight: 600; background: transparent;")
        fr.addWidget(stat_lbl)
        fp_lay.addLayout(fr)
        lay.addWidget(flt_panel)

        panel, p_lay = make_panel(content_margins=(0, 0, 0, 0))
        if txs:
            tbl = QTableWidget(len(txs), 7)
            tbl.setHorizontalHeaderLabels(["تاریخ", "حساب / صندوق", "نوع", "دسته‌بندی", "شرح", "مبلغ", "مانده حساب"])
            style_table(tbl)
            for i, t in enumerate(txs):
                is_in = t["direction"] == "ورود"
                c0 = QTableWidgetItem(to_jalali(t["tx_date"]))
                c0.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                c5 = make_status_item(("+" if is_in else "−") + fmt_money(t["amount"]), "ok" if is_in else "danger")
                c6 = QTableWidgetItem(fmt_money(t["balance_after"]))
                c6.setTextAlignment(Qt.AlignmentFlag.AlignCenter)
                tbl.setItem(i, 0, c0)
                tbl.setItem(i, 1, QTableWidgetItem(acc_map.get(t["account_id"], "—")))
                tbl.setItem(i, 2, make_status_item(t["direction"], "ok" if is_in else "danger"))
                tbl.setItem(i, 3, QTableWidgetItem(t["category"]))
                tbl.setItem(i, 4, QTableWidgetItem(t["description"] or "—"))
                tbl.setItem(i, 5, c5)
                tbl.setItem(i, 6, c6)
            p_lay.addWidget(tbl, 1)
        else:
            p_lay.addWidget(make_empty_state("تراکنش خزانه‌داری ثبت نشده است", "با ثبت فاکتور فروش، خرید، هزینه یا دریافت/پرداخت، تمام گردش‌های مالی اینجا ثبت می‌شوند."), 1)
        lay.addWidget(panel, 1)

    def add_account_dialog(self) -> None:
        cur = self.currency()
        dlg = DialogShell(
            "افزودن حساب بانکی یا صندوق جدید",
            "مدیریت مجزای صندوق نقدی، دستگاه کارتخوان (POS) و حساب‌های بانکی",
            parent=self,
            width=520,
            ok_text="ثبت حساب",
        )
        name = QLineEdit()
        name.setPlaceholderText("مثال: بانک ملت جاری مغازه")
        atype = QComboBox()
        atype.addItems(["صندوق نقدی", "کارتخوان", "حساب بانکی", "تنخواه‌گردان"])
        bank = QLineEdit()
        bank.setPlaceholderText("نام بانک (اختیاری)")
        card = QLineEdit()
        card.setPlaceholderText("شماره کارت (اختیاری)")
        card.setAlignment(Qt.AlignmentFlag.AlignLeft)
        opening = MoneyInput(cur, initial=0)
        dlg.add_field("نام حساب / صندوق *", name)
        dlg.add_two_col(("نوع حساب", atype), ("نام بانک", bank))
        dlg.add_two_col(("شماره کارت", card), (f"موجودی اولیه ({cur})", opening))
        dlg.ok_btn.clicked.connect(dlg.accept)
        dlg.finalize_height()

        if dlg.exec() == QDialog.DialogCode.Accepted and name.text().strip():
            init_bal = opening.value()
            c_cur = self.db.conn.execute(
                "INSERT INTO accounts (name, account_type, bank_name, card_number, opening_balance, balance) VALUES (?, ?, ?, ?, ?, ?)",
                (name.text().strip(), atype.currentText(), bank.text().strip(), card.text().strip(), init_bal, 0),
            )
            if init_bal > 0:
                self.db.record_treasury(
                    c_cur.lastrowid, date.today().isoformat(), "ورود", "موجودی اولیه", init_bal, "opening", c_cur.lastrowid, f"افتتاح حساب {name.text().strip()}"
                )
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    def transfer_accounts_dialog(self) -> None:
        accounts = self.db.list_accounts()
        if len(accounts) < 2:
            QMessageBox.information(self, "توجه", "برای انتقال وجه حداقل باید ۲ حساب یا صندوق فعال وجود داشته باشد.")
            return
        cur = self.currency()
        dlg = DialogShell(
            "انتقال وجه بین حساب‌ها و صندوق‌ها",
            "مثال: واریز نقدی صندوق به حساب بانکی یا جابه‌جایی بین کارتخوان و بانک",
            parent=self,
            width=520,
            ok_text="ثبت انتقال",
        )
        src_c = QComboBox()
        dst_c = QComboBox()
        for a in accounts:
            txt = f"{a['name']} ({fmt_money(a['balance'], cur)})"
            src_c.addItem(txt, (a["id"], a["name"]))
            dst_c.addItem(txt, (a["id"], a["name"]))
        dst_c.setCurrentIndex(1)
        amt = MoneyInput(cur, initial=0)
        dt_e = JalaliDateEdit(date.today().isoformat())
        note = QLineEdit()
        note.setPlaceholderText("توضیحات اختیاری...")
        dlg.add_two_col(("از حساب (مبدأ)", src_c), ("به حساب (مقصد)", dst_c))
        dlg.add_two_col((f"مبلغ انتقال ({cur}) *", amt), ("تاریخ انتقال", dt_e))
        dlg.add_field("شرح", note)
        dlg.ok_btn.clicked.connect(dlg.accept)
        dlg.finalize_height()

        if dlg.exec() == QDialog.DialogCode.Accepted:
            sid, sname = src_c.currentData()
            did, dname = dst_c.currentData()
            if sid == did:
                QMessageBox.warning(self, "خطا", "حساب مبدأ و مقصد نمی‌توانند یکسان باشند.")
                return
            if amt.value() <= 0:
                QMessageBox.warning(self, "خطا", "مبلغ انتقال باید بیشتر از صفر باشد.")
                return
            desc = note.text().strip() or f"انتقال از {sname} به {dname}"
            d_iso = dt_e.iso_date()
            self.db.record_treasury(sid, d_iso, "خروج", "انتقال بین حساب‌ها", amt.value(), "transfer", did, desc)
            self.db.record_treasury(did, d_iso, "ورود", "انتقال بین حساب‌ها", amt.value(), "transfer", sid, desc)
            self.db.conn.commit()
            self.rebuild_page(self.stack.currentIndex())

    # ---- 10. SETTINGS ----
    def build_settings(self, page: QWidget) -> None:
        outer = self.clear_layout(page)
        outer.setContentsMargins(0, 0, 0, 0)
        container = QWidget()
        container.setObjectName("TransparentWrap")
        lay = QVBoxLayout(container)
        lay.setContentsMargins(24, 20, 24, 28)
        lay.setSpacing(16)
        st = self.db.settings()

        lay.addLayout(make_page_header("تنظیمات و پشتیبان‌گیری", "مشخصات فروشگاه، امنیت ورود، پشتیبان‌گیری و پاک‌سازی اطلاعات"))

        # Shop info panel
        p1, f1_lay = make_panel("مشخصات فروشگاه", "این اطلاعات در سربرگ و پایین فاکتورهای چاپی نمایش داده می‌شود", content_margins=(20, 18, 20, 18))
        f1_lay.setSpacing(12)
        shop_e = QLineEdit(st["shop_name"] or "")
        mgr_e = QLineEdit(st["manager_name"] or "")
        mgr_e.setPlaceholderText("نام مدیر یا مسئول فروشگاه")
        phone_e = QLineEdit(st["phone"] or "")
        phone_e.setAlignment(Qt.AlignmentFlag.AlignLeft)
        addr_e = QLineEdit(st["address"] or "")
        footer_e = QLineEdit(st["invoice_footer"] or "")
        footer_e.setPlaceholderText("متن پایین فاکتور چاپی (شرایط گارانتی، پیام تشکر و...)")
        cur_c = QComboBox()
        cur_c.addItems(["تومان", "ریال"])
        cur_c.setCurrentText(st["currency"])
        row1 = QHBoxLayout()
        row1.setSpacing(14)
        row1.addWidget(make_field("نام فروشگاه", shop_e), 2)
        row1.addWidget(make_field("نام مدیر", mgr_e), 1)
        row1.addWidget(make_field("شماره تماس", phone_e), 1)
        row1.addWidget(make_field("واحد پول", cur_c), 1)
        f1_lay.addLayout(row1)
        row1b = QHBoxLayout()
        row1b.setSpacing(14)
        row1b.addWidget(make_field("آدرس فروشگاه", addr_e), 1)
        row1b.addWidget(make_field("متن پایین فاکتور چاپی", footer_e), 1)
        f1_lay.addLayout(row1b)
        btn_s = QPushButton("ذخیره مشخصات")
        btn_s.setProperty("primary", True)
        btn_s.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_s.clicked.connect(lambda: (
            self.db.conn.execute(
                "UPDATE settings SET shop_name=?, manager_name=?, phone=?, address=?, invoice_footer=?, currency=? WHERE id=1",
                (shop_e.text(), mgr_e.text(), phone_e.text(), addr_e.text(), footer_e.text(), cur_c.currentText()),
            ),
            self.db.conn.commit(),
            QMessageBox.information(self, "ذخیره شد", "تنظیمات فروشگاه ذخیره شد."),
        ))
        s_row = QHBoxLayout()
        s_row.addStretch()
        s_row.addWidget(btn_s)
        f1_lay.addLayout(s_row)
        lay.addWidget(p1)

        # Credentials panel
        p2, f2_lay = make_panel("امنیت و اطلاعات ورود", "تغییر نام کاربری و رمز عبور مدیر برنامه", content_margins=(20, 18, 20, 18))
        f2_lay.setSpacing(12)
        u_e = QLineEdit(self.db.current_username())
        u_e.setAlignment(Qt.AlignmentFlag.AlignLeft)
        old_p = QLineEdit()
        old_p.setEchoMode(QLineEdit.EchoMode.Password)
        old_p.setAlignment(Qt.AlignmentFlag.AlignLeft)
        new_p = QLineEdit()
        new_p.setEchoMode(QLineEdit.EchoMode.Password)
        new_p.setAlignment(Qt.AlignmentFlag.AlignLeft)
        row2 = QHBoxLayout()
        row2.setSpacing(14)
        row2.addWidget(make_field("نام کاربری جدید", u_e), 1)
        row2.addWidget(make_field("رمز عبور فعلی *", old_p), 1)
        row2.addWidget(make_field("رمز عبور جدید", new_p), 1)
        f2_lay.addLayout(row2)
        btn_pw = QPushButton("تغییر نام کاربری و رمز عبور")
        btn_pw.setProperty("primary", True)
        btn_pw.setCursor(Qt.CursorShape.PointingHandCursor)

        def do_pw() -> None:
            ok, msg = self.db.change_credentials(old_p.text(), u_e.text(), new_p.text())
            if ok:
                self.user_footer.setText(f"کاربر: {self.db.current_username()}")
                old_p.clear()
                new_p.clear()
                QMessageBox.information(self, "موفق", msg)
            else:
                QMessageBox.warning(self, "خطا", msg)

        btn_pw.clicked.connect(do_pw)
        pw_row = QHBoxLayout()
        pw_row.addStretch()
        pw_row.addWidget(btn_pw)
        f2_lay.addLayout(pw_row)
        lay.addWidget(p2)

        # Backup panel
        p_bak, bak_lay = make_panel("نسخه پشتیبان و بازیابی دیتابیس", "پیشنهاد می‌شود به‌صورت هفتگی یک کپی از اطلاعات خود ذخیره کنید", content_margins=(20, 16, 20, 16))
        bak_row = QHBoxLayout()
        bak_row.setSpacing(10)
        bak_lbl = QLabel(f"مسیر فایل دیتابیس محلی: {self.db.path.name}")
        bak_lbl.setStyleSheet("color: #475569; font-size: 12px; background: transparent;")
        btn_restore = QPushButton("بازیابی نسخه پشتیبان (.db)")
        btn_restore.setProperty("secondary", True)
        btn_restore.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_restore.clicked.connect(self.restore_db)
        btn_bak = QPushButton("گرفتن نسخه پشتیبان (.db)")
        btn_bak.setProperty("secondary", True)
        btn_bak.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_bak.clicked.connect(self.backup_db)
        bak_row.addWidget(bak_lbl, 1)
        bak_row.addWidget(btn_restore)
        bak_row.addWidget(btn_bak)
        bak_lay.addLayout(bak_row)
        lay.addWidget(p_bak)

        # Clear base / demo data card
        c3 = QFrame()
        c3.setObjectName("DangerCard")
        f3 = QHBoxLayout(c3)
        f3.setContentsMargins(20, 16, 20, 16)
        f3.setSpacing(14)
        w_box = QVBoxLayout()
        w_box.setSpacing(4)
        wt = QLabel("پاک‌سازی اطلاعات پایه و نمونه‌ها (شروع از صفر)")
        wt.setStyleSheet("font-size: 14px; font-weight: 700; color: #991b1b; background: transparent; border: none;")
        ws = QLabel(
            "تمام کالاها، فاکتورهای فروش و خرید، هزینه‌ها، مشتریان، معرف‌ها و چک‌ها پاک می‌شوند. "
            "نام کاربری، رمز عبور و مشخصات فروشگاه حفظ خواهند شد."
        )
        ws.setStyleSheet("color: #7f1d1d; font-size: 12px; background: transparent; border: none;")
        ws.setWordWrap(True)
        w_box.addWidget(wt)
        w_box.addWidget(ws)
        btn_clear = QPushButton("پاک کردن اطلاعات پایه")
        btn_clear.setProperty("danger", True)
        btn_clear.setCursor(Qt.CursorShape.PointingHandCursor)
        btn_clear.clicked.connect(self.confirm_clear_data)
        f3.addLayout(w_box, 1)
        f3.addWidget(btn_clear)
        lay.addWidget(c3)
        lay.addStretch()

        outer.addWidget(wrap_scroll(container))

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
        dest, _ = QFileDialog.getSaveFileName(self, "ذخیره نسخه پشتیبان", f"easyhesab-backup-{today_jalali().replace('/', '-')}.db", "SQLite DB (*.db)")
        if not dest:
            return
        self.db.conn.commit()
        dst_conn = sqlite3.connect(dest)
        try:
            self.db.conn.backup(dst_conn)
        except sqlite3.Error as exc:
            QMessageBox.warning(self, "خطا در پشتیبان‌گیری", f"تهیه نسخه پشتیبان با خطا مواجه شد:\n{exc}")
            return
        finally:
            dst_conn.close()
        QMessageBox.information(self, "موفق", "نسخه پشتیبان با موفقیت ذخیره شد.")

    def restore_db(self) -> None:
        src_path, _ = QFileDialog.getOpenFileName(
            self,
            "انتخاب فایل نسخه پشتیبان دیتابیس",
            "",
            "SQLite DB (*.db)",
        )
        if not src_path:
            return
        required_tables = {
            "users",
            "settings",
            "products",
            "customers",
            "suppliers",
            "referrers",
            "sales",
            "sale_items",
            "purchases",
            "purchase_items",
            "expenses",
            "cheques",
            "payments",
        }
        src_conn: sqlite3.Connection | None = None
        try:
            src_conn = sqlite3.connect(src_path)
            integrity = src_conn.execute("PRAGMA quick_check").fetchone()
            if not integrity or str(integrity[0]).lower() != "ok":
                QMessageBox.warning(self, "فایل نامعتبر", "فایل انتخاب‌شده یک دیتابیس سالم SQLite نیست.")
                return
            existing_tables = {
                str(r[0])
                for r in src_conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
            }
            missing = sorted(required_tables - existing_tables)
            if missing:
                QMessageBox.warning(
                    self,
                    "ساختار ناسازگار",
                    "فایل انتخاب‌شده فاقد جداول اصلی نرم‌افزار Easy حساب است و قابل بازیابی نیست.",
                )
                return
        except sqlite3.Error as exc:
            QMessageBox.warning(self, "خطا در خواندن فایل", f"خواندن فایل پشتیبان ممکن نیست:\n{exc}")
            return
        finally:
            if src_conn is not None:
                src_conn.close()

        ans = QMessageBox.question(
            self,
            "تأیید بازیابی نسخه پشتیبان",
            "با بازیابی این فایل، تمام اطلاعات فعلی برنامه جایگزین خواهد شد.\n"
            "پیش از بازیابی، یک کپی امن (.db.bak) از دیتابیس فعلی ذخیره می‌شود.\n\nآیا ادامه می‌دهید؟",
            QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No,
            QMessageBox.StandardButton.No,
        )
        if ans != QMessageBox.StandardButton.Yes:
            return

        self.db.conn.commit()
        bak_path = Path(f"{self.db.path}.bak")
        bak_conn = sqlite3.connect(str(bak_path))
        try:
            self.db.conn.backup(bak_conn)
        finally:
            bak_conn.close()

        src_conn2 = sqlite3.connect(src_path)
        try:
            src_conn2.backup(self.db.conn)
            self.db.init_schema()
        except sqlite3.Error as exc:
            QMessageBox.warning(self, "خطا در بازیابی", f"بازیابی فایل پشتیبان با خطا مواجه شد:\n{exc}")
            return
        finally:
            src_conn2.close()

        self.user_footer.setText(f"کاربر: {self.db.current_username()}")
        QMessageBox.information(
            self,
            "بازیابی موفق",
            f"اطلاعات نسخه پشتیبان با موفقیت بازیابی شد.\nکپی امن دیتابیس قبلی در «{bak_path.name}» ذخیره گردید.",
        )
        self.go_page(0)


def main() -> None:
    app = QApplication(sys.argv)
    app.setLayoutDirection(Qt.LayoutDirection.RightToLeft)
    app.setStyle("Fusion")
    font_family = pick_persian_font()
    app.setFont(QFont(font_family, 10))
    chev_url, chk_url = _ensure_ui_assets()
    app.setStyleSheet(build_stylesheet(chev_url, chk_url))

    db = Database(DB_PATH)
    login = LoginDialog(db)
    if login.exec() != QDialog.DialogCode.Accepted:
        sys.exit(0)

    win = MainWindow(db)
    win.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
