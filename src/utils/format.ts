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
    const s = cell === null || cell === undefined ? '' : String(cell);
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

export function nextInvoiceNumber(prefix: string, existingCount: number): string {
  const year = jalaliDateFormatter.format(new Date()).slice(0, 4);
  const enYear = toEnglishDigits(year);
  const seq = String(existingCount + 101).padStart(4, '0');
  return `${prefix}-${enYear}-${seq}`;
}
