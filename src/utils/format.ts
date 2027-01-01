import type { DateRangePreset } from '../types';

const faNumberFormatter = new Intl.NumberFormat('fa-IR');
const jalaliDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const jalaliLongFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
const jalaliShortMonthDay = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  month: 'short',
  day: 'numeric',
});

export function formatMoney(value: number, currency?: string): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const abs = Math.abs(safe);
  const formatted = faNumberFormatter.format(abs);
  const signed = safe < 0 ? `−${formatted}` : formatted;
  return currency ? `${signed} ${currency}` : signed;
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return faNumberFormatter.format(safe);
}

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${faNumberFormatter.format(Math.round(safe * 10) / 10)}٪`;
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISODate(iso: string): Date {
  const parts = iso.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date(iso);
}

export function toJalali(iso: string): string {
  if (!iso) return '—';
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return jalaliDateFormatter.format(date);
}

export function toJalaliLong(iso: string): string {
  if (!iso) return '—';
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return jalaliLongFormatter.format(date);
}

export function toJalaliShort(iso: string): string {
  if (!iso) return '—';
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return jalaliShortMonthDay.format(date);
}

export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = days < 186 ? 1 + (days % 31) : 1 + ((days - 186) % 30);
  return [jy, jm, jd];
}

export function jalaliToGregorian(jy: number, jm: number, jd: number): [number, number, number] {
  let y = jy + 1595;
  let days =
    -355668 +
    365 * y +
    Math.floor(y / 33) * 8 +
    Math.floor(((y % 33) + 3) / 4) +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    days -= 1;
    gy += 100 * Math.floor(days / 36524);
    days %= 36524;
    if (days >= 365) days += 1;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const isLeap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  const salA = [0, 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  while (gm < 13 && gd > salA[gm]) {
    gd -= salA[gm];
    gm += 1;
  }
  return [gy, gm, gd];
}

export function isJalaliLeap(jy: number): boolean {
  const [gy, gm, gd] = jalaliToGregorian(jy, 12, 30);
  const [ry, rm, rd] = gregorianToJalali(gy, gm, gd);
  return ry === jy && rm === 12 && rd === 30;
}

export function isoToJalaliInput(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return iso;
  const [jy, jm, jd] = gregorianToJalali(parts[0], parts[1], parts[2]);
  return `${String(jy).padStart(4, '0')}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
}

export function jalaliInputToISO(input: string): string | null {
  const clean = toEnglishDigits(input).replace(/[-.]/g, '/').trim();
  const parts = clean.split('/').filter(Boolean);
  if (parts.length !== 3 || !parts.every((p) => /^\d+$/.test(p))) return null;
  const [jy, jm, jd] = parts.map(Number);
  if (jy < 1300 || jy > 1500 || jm < 1 || jm > 12 || jd < 1) return null;
  const maxDay = jm <= 6 ? 31 : jm <= 11 ? 30 : isJalaliLeap(jy) ? 30 : 29;
  if (jd > maxDay) return null;
  const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
  return `${String(gy).padStart(4, '0')}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
}

export function daysUntil(iso: string): number {
  const target = parseISODate(iso);
  const now = parseISODate(todayISO());
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function isDateInRange(
  dateISO: string,
  preset: DateRangePreset,
  customStart?: string,
  customEnd?: string,
): boolean {
  if (preset === 'all') return true;
  const today = todayISO();
  if (preset === 'today') return dateISO === today;
  if (preset === 'week') {
    const start = offsetDaysISO(-6);
    return dateISO >= start && dateISO <= today;
  }
  if (preset === 'month') {
    const start = offsetDaysISO(-29);
    return dateISO >= start && dateISO <= today;
  }
  if (preset === 'year') {
    const start = offsetDaysISO(-364);
    return dateISO >= start && dateISO <= today;
  }
  if (preset === 'custom') {
    if (customStart && dateISO < customStart) return false;
    if (customEnd && dateISO > customEnd) return false;
    return true;
  }
  return true;
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function parseSafeNum(input: string | number): number {
  if (typeof input === 'number') return Number.isFinite(input) ? input : 0;
  const cleaned = toEnglishDigits(input).replace(/[,،\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function formatInputNumber(input: number | string): string {
  const n = Math.max(0, Math.round(parseSafeNum(input)));
  return n > 0 ? n.toLocaleString('en-US') : '';
}

const FA_ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const FA_TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const FA_TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const FA_HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const FA_SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];

function threeDigitsFa(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (h) parts.push(FA_HUNDREDS[h]);
  if (rem >= 10 && rem <= 19) {
    parts.push(FA_TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t) parts.push(FA_TENS[t]);
    if (o) parts.push(FA_ONES[o]);
  }
  return parts.join(' و ');
}

export function numberToPersianWords(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  if (safe === 0) return 'صفر';
  const neg = safe < 0;
  let n = Math.abs(safe);
  const groups: string[] = [];
  let idx = 0;
  while (n > 0 && idx < FA_SCALES.length) {
    const chunk = n % 1000;
    if (chunk) {
      const words = threeDigitsFa(chunk);
      const scale = FA_SCALES[idx];
      groups.push(scale ? `${words} ${scale}` : words);
    }
    n = Math.floor(n / 1000);
    idx += 1;
  }
  const text = groups.reverse().join(' و ');
  return neg ? `منفی ${text}` : text;
}

export function clampStr(value: string | undefined | null, maxLen: number): string {
  if (!value) return '';
  return String(value).trim().slice(0, maxLen);
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number | undefined | null)[][],
): void {
  const escape = (cell: string | number | undefined | null): string => {
    if (cell === null || cell === undefined) return '""';
    let s = String(cell);
    if (typeof cell !== 'number' && (/^[=+\-@\t\r]/.test(s) || /^[=+\-@]/.test(s.trimStart()))) {
      s = `'${s}`;
    }
    const safe = s.replace(/"/g, '""');
    return `"${safe}"`;
  };
  const csvBody = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ].join('\r\n');
  // UTF-8 BOM ensures Excel on Windows displays Persian characters perfectly
  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function calculateCommission(
  type: 'none' | 'percent_sales' | 'percent_profit' | 'fixed',
  value: number,
  netSales: number,
  grossProfit: number,
): number {
  const safeVal = Math.max(0, Number.isFinite(value) ? value : 0);
  if (type === 'none' || safeVal === 0) return 0;
  if (type === 'fixed') return Math.round(safeVal);
  if (type === 'percent_sales') return Math.round((Math.max(0, netSales) * safeVal) / 100);
  if (type === 'percent_profit') return Math.round((Math.max(0, grossProfit) * safeVal) / 100);
  return 0;
}

export function commissionLabel(
  type: 'none' | 'percent_sales' | 'percent_profit' | 'fixed',
  value: number,
  currency: string,
): string {
  if (type === 'none') return 'بدون پورسانت';
  if (type === 'percent_sales') return `${formatNumber(value)}٪ از فروش`;
  if (type === 'percent_profit') return `${formatNumber(value)}٪ از سود`;
  return `${formatMoney(value, currency)} ثابت`;
}

export function nextInvoiceNumber(prefix: string, existingNumbers: string[]): string {
  const year = jalaliDateFormatter.format(new Date()).slice(0, 4);
  const enYear = toEnglishDigits(year);
  const yearPrefix = `${prefix}-${enYear}-`;
  let maxSeq = 100;
  for (const num of existingNumbers) {
    if (typeof num === 'string' && num.startsWith(yearPrefix)) {
      const suffix = toEnglishDigits(num.slice(yearPrefix.length));
      if (/^\d+$/.test(suffix)) {
        const parsed = Number.parseInt(suffix, 10);
        if (Number.isFinite(parsed) && parsed > maxSeq) {
          maxSeq = parsed;
        }
      }
    }
  }
  return `${yearPrefix}${String(maxSeq + 1).padStart(4, '0')}`;
}
