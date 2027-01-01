import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import type { DateRangePreset, Expense, Referrer, Sale } from '../types';
import {
  exportToCSV,
  formatMoney,
  formatNumber,
  formatPercent,
  isDateInRange,
  todayISO,
} from '../utils/format';
import { btnPrimary, btnSecondary, JalaliDateInput } from './ui/CommonUI';

interface ReportsViewProps {
  currency: string;
  sales: Sale[];
  expenses: Expense[];
  referrers: Referrer[];
}

const CHART_COLORS = ['#1d4ed8', '#059669', '#d97706', '#dc2626', '#475569', '#0284c7'];

const PRESETS: { id: DateRangePreset; label: string }[] = [
  { id: 'today', label: 'امروز' },
  { id: 'week', label: '۷ روز' },
  { id: 'month', label: '۳۰ روز' },
  { id: 'year', label: 'امسال' },
  { id: 'all', label: 'همه' },
  { id: 'custom', label: 'بازه دلخواه' },
];

export function ReportsView({ currency, sales, expenses, referrers }: ReportsViewProps) {
  const [preset, setPreset] = useState<DateRangePreset>('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState(todayISO());

  const fSales = useMemo(
    () => sales.filter((s) => s.status !== 'مرجوعی' && isDateInRange(s.date, preset, customStart, customEnd)),
    [sales, preset, customStart, customEnd],
  );
  const fExpenses = useMemo(
    () => expenses.filter((e) => !e.isCommissionPayout && isDateInRange(e.date, preset, customStart, customEnd)),
    [expenses, preset, customStart, customEnd],
  );

  const pnl = useMemo(() => {
    const grossSales = fSales.reduce((a, s) => a + s.subtotal, 0);
    const discounts = fSales.reduce((a, s) => a + s.discountAmount, 0);
    const netSales = Math.max(0, grossSales - discounts);
    const taxCollected = fSales.reduce((a, s) => a + s.taxAmount, 0);
    const cogs = fSales.reduce((a, s) => a + s.totalCost, 0);
    const grossProfit = netSales - cogs;
    const grossMargin = netSales > 0 ? (grossProfit / netSales) * 100 : 0;
    const operatingExpenses = fExpenses.reduce((a, e) => a + e.amount, 0);
    const referralCommissions = fSales.reduce((a, s) => a + s.commissionAmount, 0);
    const netProfit = grossProfit - operatingExpenses - referralCommissions;
    const netMargin = netSales > 0 ? (netProfit / netSales) * 100 : 0;
    return {
      grossSales,
      discounts,
      netSales,
      taxCollected,
      cogs,
      grossProfit,
      grossMargin,
      operatingExpenses,
      referralCommissions,
      netProfit,
      netMargin,
    };
  }, [fSales, fExpenses]);

  const expenseBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of fExpenses) {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    }
    if (pnl.referralCommissions > 0) {
      map.set('پورسانت معرف‌ها', pnl.referralCommissions);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [fExpenses, pnl.referralCommissions]);

  const comparisonData = [
    { name: 'فروش خالص', مبلغ: pnl.netSales },
    { name: 'بهای تمام‌شده', مبلغ: pnl.cogs },
    { name: pnl.referralCommissions > 0 ? 'هزینه و پورسانت' : 'هزینه‌ها', مبلغ: pnl.operatingExpenses + pnl.referralCommissions },
    { name: pnl.netProfit >= 0 ? 'سود خالص' : 'زیان خالص', مبلغ: Math.abs(pnl.netProfit) },
  ];

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; code: string; qty: number; revenue: number; profit: number }>();
    for (const s of fSales) {
      for (const it of s.items) {
        const prev = map.get(it.productId) || { name: it.name, code: it.code, qty: 0, revenue: 0, profit: 0 };
        map.set(it.productId, {
          name: it.name,
          code: it.code,
          qty: prev.qty + it.quantity,
          revenue: prev.revenue + it.lineTotal,
          profit: prev.profit + it.lineProfit,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.profit - a.profit).slice(0, 8);
  }, [fSales]);

  const referrerPerformance = useMemo(() => {
    const map = new Map<string, { name: string; count: number; sales: number; commission: number; netProfit: number }>();
    for (const s of fSales) {
      if (!s.referrerId) continue;
      const prev = map.get(s.referrerId) || {
        name: s.referrerName || referrers.find((r) => r.id === s.referrerId)?.name || 'معرف',
        count: 0,
        sales: 0,
        commission: 0,
        netProfit: 0,
      };
      map.set(s.referrerId, {
        name: prev.name,
        count: prev.count + 1,
        sales: prev.sales + s.totalAmount,
        commission: prev.commission + s.commissionAmount,
        netProfit: prev.netProfit + s.netProfit,
      });
    }
    return Array.from(map.values()).sort((a, b) => b.netProfit - a.netProfit);
  }, [fSales, referrers]);

  const handleExport = () => {
    exportToCSV(
      `profit-and-loss-${todayISO()}.csv`,
      ['شرح سرفصل', `مبلغ (${currency})`],
      [
        ['فروش ناخالص', pnl.grossSales],
        ['تخفیفات فروش', -pnl.discounts],
        ['فروش خالص', pnl.netSales],
        ['بهای تمام‌شده کالای فروش‌رفته (COGS)', -pnl.cogs],
        ['سود ناخالص', pnl.grossProfit],
        ['هزینه‌های عملیاتی مغازه', -pnl.operatingExpenses],
        ['پورسانت معرف‌ها', -pnl.referralCommissions],
        ['سود / زیان خالص واقعی', pnl.netProfit],
      ],
    );
  };

  return (
    <div className="space-y-6 print-reset">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900">گزارش جامع سود و زیان</h1>
          <p className="text-xs text-slate-500 mt-1">
            بر اساس قیمت تمام‌شده واقعی لحظه فروش و هزینه‌های ثبت‌شده
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={handleExport} className={btnSecondary}>
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button onClick={() => window.print()} className={btnPrimary}>
            <Printer className="w-4 h-4" />
            چاپ گزارش
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex flex-wrap items-center gap-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPreset(p.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                preset === p.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {preset === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">از:</span>
            <JalaliDateInput value={customStart} onChange={setCustomStart} allowEmpty showTodayButton={false} className="w-36" />
            <span className="text-slate-500">تا:</span>
            <JalaliDateInput value={customEnd} onChange={setCustomEnd} showTodayButton={false} className="w-36" />
          </div>
        )}
      </div>

      {/* Official P&L Statement */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">صورت سود و زیان فروشگاه</h2>
          <span className="text-xs text-slate-500 tabular-nums">مبالغ برحسب {currency}</span>
        </div>
        <div className="divide-y divide-slate-100 text-sm">
          <div className="px-6 py-3 flex justify-between">
            <span className="text-slate-700">فروش ناخالص ({formatNumber(fSales.length)} فاکتور)</span>
            <span className="tabular-nums font-medium text-slate-900">{formatMoney(pnl.grossSales)}</span>
          </div>
          <div className="px-6 py-3 flex justify-between">
            <span className="text-slate-600">کسر می‌شود: تخفیفات فروش</span>
            <span className="tabular-nums text-red-700">−{formatMoney(pnl.discounts)}</span>
          </div>
          <div className="px-6 py-3.5 flex justify-between bg-slate-50/70 font-semibold">
            <span className="text-slate-900">فروش خالص (بدون مالیات)</span>
            <span className="tabular-nums text-slate-900">{formatMoney(pnl.netSales)}</span>
          </div>
          <div className="px-6 py-3 flex justify-between">
            <span className="text-slate-600">کسر می‌شود: بهای تمام‌شده کالای فروش‌رفته (قیمت خرید)</span>
            <span className="tabular-nums text-red-700">−{formatMoney(pnl.cogs)}</span>
          </div>
          <div className="px-6 py-3.5 flex justify-between bg-slate-50/70 font-semibold">
            <span className="text-slate-900">سود ناخالص (حاشیه سود: {formatPercent(pnl.grossMargin)})</span>
            <span className={`tabular-nums ${pnl.grossProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              {formatMoney(pnl.grossProfit)}
            </span>
          </div>
          <div className="px-6 py-3 flex justify-between">
            <span className="text-slate-600">کسر می‌شود: هزینه‌های عملیاتی مغازه</span>
            <span className="tabular-nums text-red-700">−{formatMoney(pnl.operatingExpenses)}</span>
          </div>
          {pnl.referralCommissions > 0 && (
            <div className="px-6 py-3 flex justify-between">
              <span className="text-slate-600">کسر می‌شود: پورسانت معرف‌ها</span>
              <span className="tabular-nums text-amber-700">−{formatMoney(pnl.referralCommissions)}</span>
            </div>
          )}
          <div
            className={`px-6 py-4 flex justify-between items-center font-bold text-base ${
              pnl.netProfit >= 0 ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-900'
            }`}
          >
            <span>
              {pnl.netProfit >= 0 ? 'سود خالص واقعی دوره' : 'زیان خالص دوره'} ({formatPercent(pnl.netMargin)})
            </span>
            <span className="tabular-nums text-xl">{formatMoney(pnl.netProfit, currency)}</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">مقایسه شاخص‌های مالی</h3>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : `${Math.round(v / 1000)}k`)}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip formatter={(v: unknown) => [formatMoney(Number(v), currency), 'مبلغ']} />
                <Bar dataKey="مبلغ" radius={[6, 6, 0, 0]}>
                  {comparisonData.map((_, idx) => (
                    <Cell key={idx} fill={idx === 0 ? '#1d4ed8' : idx === 1 ? '#64748b' : idx === 2 ? '#d97706' : pnl.netProfit >= 0 ? '#059669' : '#dc2626'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">
            {pnl.referralCommissions > 0 ? 'ترکیب هزینه‌ها و پورسانت' : 'ترکیب هزینه‌ها'}
          </h3>
          {expenseBreakdown.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">در این بازه هزینه‌ای ثبت نشده است</div>
          ) : (
            <div className="h-64 flex items-center gap-4">
              <div className="flex-1 h-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={expenseBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={84} paddingAngle={2}>
                      {expenseBreakdown.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: unknown) => formatMoney(Number(v), currency)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-44 space-y-2 text-xs">
                {expenseBreakdown.slice(0, 6).map((item, i) => (
                  <div key={item.name} className="flex items-center justify-between gap-2">
                    <span className="truncate text-slate-700" style={{ color: CHART_COLORS[i % CHART_COLORS.length] }}>
                      ● {item.name}
                    </span>
                    <span className="tabular-nums font-medium text-slate-900">{formatMoney(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Top Products (+ optional Referrers if any exist) */}
      <div className={`grid grid-cols-1 ${referrerPerformance.length > 0 ? 'xl:grid-cols-2' : ''} gap-5`}>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">سودآورترین قطعات فروخته‌شده</h3>
          {topProducts.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">داده‌ای برای نمایش وجود ندارد</div>
          ) : (
            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 text-right font-medium">نام قطعه</th>
                  <th className="py-2 text-center font-medium">تعداد</th>
                  <th className="py-2 text-left font-medium">فروش</th>
                  <th className="py-2 text-left font-medium">سود ناخالص</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((p) => (
                  <tr key={p.code}>
                    <td className="py-2.5 font-medium text-slate-900">{p.name}</td>
                    <td className="py-2.5 text-center tabular-nums">{formatNumber(p.qty)}</td>
                    <td className="py-2.5 text-left tabular-nums text-slate-600">{formatMoney(p.revenue)}</td>
                    <td className="py-2.5 text-left tabular-nums font-semibold text-emerald-700">{formatMoney(p.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {referrerPerformance.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">فروش‌های دارای معرف</h3>
            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 text-right font-medium">نام معرف</th>
                  <th className="py-2 text-center font-medium">فاکتور</th>
                  <th className="py-2 text-left font-medium">پورسانت</th>
                  <th className="py-2 text-left font-medium">سود خالص شما</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {referrerPerformance.map((r) => (
                  <tr key={r.name}>
                    <td className="py-2.5 font-medium text-slate-900">{r.name}</td>
                    <td className="py-2.5 text-center tabular-nums">{formatNumber(r.count)}</td>
                    <td className="py-2.5 text-left tabular-nums text-amber-700">{formatMoney(r.commission)}</td>
                    <td className="py-2.5 text-left tabular-nums font-semibold text-emerald-700">{formatMoney(r.netProfit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
