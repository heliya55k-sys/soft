import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Database, ArrowUpLeft } from 'lucide-react';
import type {
  Cheque,
  Customer,
  DateRangePreset,
  Expense,
  NavSection,
  Product,
  Referrer,
  Sale,
} from '../types';
import {
  daysUntil,
  formatMoney,
  formatNumber,
  formatPercent,
  isDateInRange,
  offsetDaysISO,
  toJalali,
  toJalaliShort,
} from '../utils/format';
import { btnPrimary, btnSecondary } from './ui/CommonUI';

interface DashboardViewProps {
  currency: string;
  seeded: boolean;
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
  customers: Customer[];
  referrers: Referrer[];
  cheques: Cheque[];
  onOpenNewSale: () => void;
  onNavigate: (section: NavSection) => void;
  onSeedDemo: () => Promise<void>;
}

const PRESETS: { id: DateRangePreset; label: string }[] = [
  { id: 'today', label: 'امروز' },
  { id: 'week', label: '۷ روز' },
  { id: 'month', label: '۳۰ روز' },
  { id: 'year', label: 'امسال' },
  { id: 'all', label: 'همه' },
];

export function DashboardView({
  currency,
  seeded,
  products,
  sales,
  expenses,
  customers,
  referrers,
  cheques,
  onOpenNewSale,
  onNavigate,
  onSeedDemo,
}: DashboardViewProps) {
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [seeding, setSeeding] = useState(false);

  const hasNoData = products.length === 0 && sales.length === 0 && expenses.length === 0;

  const activeSales = useMemo(() => sales.filter((s) => s.status !== 'مرجوعی'), [sales]);

  const filteredSales = useMemo(
    () => activeSales.filter((s) => isDateInRange(s.date, preset)),
    [activeSales, preset],
  );
  const filteredExpenses = useMemo(
    () => expenses.filter((e) => isDateInRange(e.date, preset) && !e.isCommissionPayout),
    [expenses, preset],
  );

  const metrics = useMemo(() => {
    const netSales = filteredSales.reduce((acc, s) => acc + s.totalAmount - s.taxAmount, 0);
    const totalSalesBilled = filteredSales.reduce((acc, s) => acc + s.totalAmount, 0);
    const cogs = filteredSales.reduce((acc, s) => acc + s.totalCost, 0);
    const grossProfit = filteredSales.reduce((acc, s) => acc + s.grossProfit, 0);
    const commissions = filteredSales.reduce((acc, s) => acc + s.commissionAmount, 0);
    const operatingExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = grossProfit - operatingExpenses - commissions;
    const margin = netSales > 0 ? (netProfit / netSales) * 100 : 0;
    const collected = filteredSales.reduce((acc, s) => acc + s.paidAmount, 0);
    const totalReceivables = customers.reduce((acc, c) => acc + Math.max(0, c.balance), 0);
    const pendingCommission = referrers.reduce(
      (acc, r) => acc + Math.max(0, r.totalCommission - r.paidCommission),
      0,
    );
    return {
      netSales,
      totalSalesBilled,
      cogs,
      grossProfit,
      commissions,
      operatingExpenses,
      netProfit,
      margin,
      collected,
      totalReceivables,
      pendingCommission,
    };
  }, [filteredSales, filteredExpenses, customers, referrers]);

  const chartData = useMemo(() => {
    if (preset === 'year' || preset === 'all') {
      const monthFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'short', year: '2-digit' });
      const now = new Date();
      const map = new Map<string, { date: string; label: string; فروش: number; سود: number }>();
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        map.set(key, { date: key, label: monthFormatter.format(d), فروش: 0, سود: 0 });
      }
      for (const s of activeSales) {
        const row = map.get((s.date || '').slice(0, 7));
        if (row) {
          row.فروش += s.totalAmount;
          row.سود += s.netProfit;
        }
      }
      for (const e of expenses) {
        if (e.isCommissionPayout) continue;
        const row = map.get((e.date || '').slice(0, 7));
        if (row) {
          row.سود -= e.amount;
        }
      }
      return Array.from(map.values());
    }

    const days = preset === 'today' ? 1 : preset === 'week' ? 7 : 30;
    const map = new Map<string, { date: string; label: string; فروش: number; سود: number }>();
    for (let i = days - 1; i >= 0; i--) {
      const iso = offsetDaysISO(-i);
      map.set(iso, { date: iso, label: toJalaliShort(iso), فروش: 0, سود: 0 });
    }
    for (const s of activeSales) {
      const row = map.get(s.date);
      if (row) {
        row.فروش += s.totalAmount;
        row.سود += s.netProfit;
      }
    }
    for (const e of expenses) {
      if (e.isCommissionPayout) continue;
      const row = map.get(e.date);
      if (row) {
        row.سود -= e.amount;
      }
    }
    return Array.from(map.values());
  }, [activeSales, expenses, preset]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= p.minStock).sort((a, b) => a.stock - b.stock).slice(0, 6),
    [products],
  );

  const upcomingCheques = useMemo(
    () =>
      cheques
        .filter((c) => c.status === 'در جریان')
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 5),
    [cheques],
  );

  const recentSales = useMemo(
    () =>
      [...activeSales]
        .sort((a, b) => b.date.localeCompare(a.date) || b.invoiceNumber.localeCompare(a.invoiceNumber))
        .slice(0, 6),
    [activeSales],
  );

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedDemo();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row with Period Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">خلاصه عملکرد و سود و زیان</h1>
          <p className="text-xs text-slate-500 mt-1">
            {formatNumber(filteredSales.length)} فاکتور فروش در بازه انتخاب‌شده
            <span className="mx-2" aria-hidden="true">·</span>
            ارزش کل موجودی انبار: {formatMoney(products.reduce((a, p) => a + p.stock * p.avgBuyPrice, 0), currency)}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                preset === p.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Onboarding Banner (Only shown when brand new and not yet seeded) */}
      {hasNoData && !seeded && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-base font-bold text-slate-900 mb-1">خوش آمدید! فروشگاه شما آماده ثبت اطلاعات است</h2>
            <p className="text-sm text-slate-600 leading-6">
              می‌توانید همین الان کالاها و فاکتورهای واقعی خود را ثبت کنید، یا برای آشنایی سریع با
              امکانات و گزارش سود و زیان، یک مجموعه اطلاعات نمونه لوازم یدکی را بارگذاری کنید.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button onClick={handleSeed} disabled={seeding} className={btnSecondary}>
              <Database className="w-4 h-4" />
              {seeding ? 'در حال بارگذاری...' : 'بارگذاری اطلاعات نمونه'}
            </button>
            <button onClick={onOpenNewSale} className={btnPrimary}>
              <Plus className="w-4 h-4" />
              اولین فاکتور فروش
            </button>
          </div>
        </div>
      )}

      {/* 4 Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 mb-2">فروش خالص (بدون مالیات)</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatMoney(metrics.netSales)}
            <span className="text-xs font-normal text-slate-500 mr-1.5">{currency}</span>
          </div>
          <div className="text-xs text-slate-500 mt-2 tabular-nums">
            دریافتی ثبت‌شده: {formatMoney(metrics.collected, currency)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 mb-2">
            {metrics.netProfit >= 0 ? 'سود خالص واقعی' : 'زیان خالص دوره'}
          </div>
          <div
            className={`text-2xl font-bold tabular-nums ${
              metrics.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {formatMoney(metrics.netProfit)}
            <span className="text-xs font-normal text-slate-500 mr-1.5">{currency}</span>
          </div>
          <div className="text-xs text-slate-500 mt-2 tabular-nums">
            حاشیه سود: {formatPercent(metrics.margin)}
            <span className="mx-1.5" aria-hidden="true">·</span>
            سود ناخالص: {formatMoney(metrics.grossProfit)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 mb-2">هزینه‌های مغازه</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatMoney(metrics.operatingExpenses + metrics.commissions)}
            <span className="text-xs font-normal text-slate-500 mr-1.5">{currency}</span>
          </div>
          <div className="text-xs text-slate-500 mt-2 tabular-nums">
            {metrics.commissions > 0
              ? `هزینه مغازه: ${formatMoney(metrics.operatingExpenses)} · پورسانت: ${formatMoney(metrics.commissions)}`
              : `${formatNumber(filteredExpenses.length)} ردیف هزینه ثبت‌شده`}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 mb-2">مطالبات از مشتریان (نسیه)</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums">
            {formatMoney(metrics.totalReceivables)}
            <span className="text-xs font-normal text-slate-500 mr-1.5">{currency}</span>
          </div>
          <div className="text-xs text-slate-500 mt-2 tabular-nums">
            {metrics.pendingCommission > 0
              ? `طلب پورسانت معرف‌ها: ${formatMoney(metrics.pendingCommission, currency)}`
              : `${formatNumber(customers.filter((c) => c.balance > 0).length)} مشتری دارای مانده بدهی`}
          </div>
        </div>
      </div>

      {/* Main Chart + Top Referrers Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">روند فروش و سود خالص</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {preset === 'today'
                  ? 'امروز'
                  : preset === 'week'
                    ? '۷ روز اخیر'
                    : preset === 'month'
                      ? '۳۰ روز اخیر'
                      : '۱۲ ماه اخیر'}{' '}
                برحسب {currency}
              </p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
            >
              گزارش کامل سود و زیان
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-64 w-full mt-auto" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profitFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [formatMoney(Number(value), currency), String(name)]}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                    direction: 'rtl',
                    fontFamily: 'Vazirmatn, sans-serif',
                  }}
                />
                <Area type="monotone" dataKey="فروش" stroke="#1d4ed8" strokeWidth={2} fill="url(#salesFill)" />
                <Area type="monotone" dataKey="سود" stroke="#059669" strokeWidth={2} fill="url(#profitFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Sales */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">آخرین فاکتورهای فروش</h2>
            <button
              onClick={() => onNavigate('sales')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
            >
              مشاهده همه
            </button>
          </div>
          {recentSales.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400 py-10">
              هنوز فاکتوری ثبت نشده است
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentSales.map((s) => (
                <div key={s.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{s.customerName}</div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      <span className="font-mono">{s.invoiceNumber}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {toJalali(s.date)}
                    </div>
                  </div>
                  <div className="text-left shrink-0 tabular-nums">
                    <div className="text-sm font-semibold text-slate-900">{formatMoney(s.totalAmount)}</div>
                    <div
                      className={`text-xs mt-0.5 ${
                        s.status === 'تسویه‌شده'
                          ? 'text-emerald-700'
                          : s.status === 'پرداخت جزئی'
                            ? 'text-amber-700'
                            : 'text-red-700'
                      }`}
                    >
                      {s.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Low Stock + Upcoming Cheques */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">هشدار کمبود موجودی انبار</h2>
            <button
              onClick={() => onNavigate('inventory')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
            >
              مشاهده انبار
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              موجودی تمام قطعات بالاتر از حداقل تعیین‌شده است.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2 text-right font-medium">نام قطعه</th>
                    <th className="py-2 text-right font-medium">کد</th>
                    <th className="py-2 text-left font-medium">موجودی</th>
                    <th className="py-2 text-left font-medium">حداقل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStockProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 text-slate-900 font-medium">{p.name}</td>
                      <td className="py-2.5 text-xs font-mono text-slate-500">{p.code}</td>
                      <td className="py-2.5 text-left tabular-nums font-semibold text-red-700">
                        {formatNumber(p.stock)} {p.unit}
                      </td>
                      <td className="py-2.5 text-left tabular-nums text-slate-500">{formatNumber(p.minStock)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-900">چک‌های در پیش‌رو</h2>
            <button
              onClick={() => onNavigate('cheques')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap"
            >
              مدیریت چک‌ها
            </button>
          </div>
          {upcomingCheques.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              چک در جریانی ثبت نشده است.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingCheques.map((c) => {
                const days = daysUntil(c.dueDate);
                const urgent = days <= 7;
                return (
                  <div key={c.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {c.type} — {c.partyName}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {c.bankName}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        سررسید: {toJalali(c.dueDate)}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className={urgent ? 'text-red-700 font-medium' : 'text-slate-600'}>
                          {days < 0 ? `${formatNumber(Math.abs(days))} روز گذشته` : days === 0 ? 'امروز' : `${formatNumber(days)} روز مانده`}
                        </span>
                      </div>
                    </div>
                    <div className="text-left shrink-0 tabular-nums text-sm font-semibold text-slate-900">
                      {formatMoney(c.amount, currency)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
