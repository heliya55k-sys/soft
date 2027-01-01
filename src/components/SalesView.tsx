import { useMemo, useState } from 'react';
import { Plus, Search, Printer, Download, Trash2, Banknote } from 'lucide-react';
import type { Referrer, Sale, SimplePaymentMethod } from '../types';
import { SIMPLE_PAYMENT_METHODS } from '../types';
import {
  exportToCSV,
  formatMoney,
  formatNumber,
  parseSafeNum,
  toJalali,
  todayISO,
} from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, JalaliDateInput, labelCls, Modal } from './ui/CommonUI';

interface SalesViewProps {
  currency: string;
  sales: Sale[];
  referrers: Referrer[];
  onOpenNewSale: () => void;
  onPrintSale: (sale: Sale) => void;
  onDeleteSale: (sale: Sale) => Promise<void>;
  onRecordPayment: (sale: Sale, amount: number, date: string, method: SimplePaymentMethod) => Promise<void>;
}

export function SalesView({
  currency,
  sales,
  referrers,
  onOpenNewSale,
  onPrintSale,
  onDeleteSale,
  onRecordPayment,
}: SalesViewProps) {
  const [search, setSearch] = useState('');
  const [referrerFilter, setReferrerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<Sale | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Payment settlement modal
  const [payTarget, setPayTarget] = useState<Sale | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(todayISO());
  const [payMethod, setPayMethod] = useState<SimplePaymentMethod>('کارتخوان');
  const [paying, setPaying] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      if (referrerFilter === 'with_ref' && !s.referrerId) return false;
      if (referrerFilter === 'no_ref' && s.referrerId) return false;
      if (referrerFilter !== 'all' && referrerFilter !== 'with_ref' && referrerFilter !== 'no_ref' && s.referrerId !== referrerFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.invoiceNumber.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        (s.referrerName || '').toLowerCase().includes(q) ||
        s.items.some((it) => it.name.toLowerCase().includes(q) || it.code.toLowerCase().includes(q))
      );
    });
  }, [sales, search, referrerFilter, statusFilter]);

  const summary = useMemo(() => ({
    totalAmount: filtered.reduce((a, s) => a + s.totalAmount, 0),
    totalCommission: filtered.reduce((a, s) => a + s.commissionAmount, 0),
    totalNetProfit: filtered.reduce((a, s) => a + s.netProfit, 0),
    totalRemaining: filtered.reduce((a, s) => a + s.remainingAmount, 0),
  }), [filtered]);

  const handleExport = () => {
    exportToCSV(
      `sales-invoices-${todayISO()}.csv`,
      ['شماره فاکتور', 'تاریخ', 'مشتری', 'معرف', 'پورسانت معرف', 'جمع کل', 'سود خالص', 'دریافت‌شده', 'مانده', 'وضعیت'],
      filtered.map((s) => [
        s.invoiceNumber,
        toJalali(s.date),
        s.customerName,
        s.referrerName || 'بدون معرف',
        s.commissionAmount,
        s.totalAmount,
        s.netProfit,
        s.paidAmount,
        s.remainingAmount,
        s.status,
      ]),
    );
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteSale(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const openPayModal = (sale: Sale) => {
    setPayTarget(sale);
    setPayAmount(String(sale.remainingAmount));
    setPayDate(todayISO());
    setPayMethod('کارتخوان');
  };

  const handleSettle = async () => {
    if (!payTarget) return;
    const amt = parseSafeNum(payAmount);
    if (amt <= 0) return;
    setPaying(true);
    try {
      await onRecordPayment(payTarget, amt, payDate, payMethod);
      setPayTarget(null);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">فاکتورهای فروش</h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {formatNumber(filtered.length)} فاکتور
            <span className="mx-2" aria-hidden="true">·</span>
            مجموع فروش: {formatMoney(summary.totalAmount, currency)}
            <span className="mx-2" aria-hidden="true">·</span>
            سود خالص: {formatMoney(summary.totalNetProfit, currency)}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={handleExport} className={btnSecondary} disabled={filtered.length === 0}>
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button onClick={onOpenNewSale} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            فاکتور فروش جدید (F2)
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی شماره فاکتور، مشتری، معرف یا نام قطعه..."
            className={`${inputCls} pr-9`}
          />
        </div>
        <div className="md:col-span-4">
          <select value={referrerFilter} onChange={(e) => setReferrerFilter(e.target.value)} className={inputCls}>
            <option value="all">همه معرف‌ها (با معرف و مستقیم)</option>
            <option value="with_ref">فقط فاکتورهای دارای معرف</option>
            <option value="no_ref">فقط فروش مستقیم (بدون معرف)</option>
            {referrers.map((r) => (
              <option key={r.id} value={r.id}>معرف: {r.name}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls}>
            <option value="all">همه وضعیت‌های تسویه</option>
            <option value="تسویه‌شده">تسویه‌شده</option>
            <option value="پرداخت جزئی">پرداخت جزئی</option>
            <option value="بدهکار">بدهکار</option>
            <option value="مرجوعی">مرجوعی</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="فاکتور فروشی یافت نشد"
          description="با کلیک روی دکمه زیر می‌توانید اولین فاکتور فروش خود را همراه با مشخص کردن معرف ثبت کنید."
          actionLabel="ثبت فاکتور فروش جدید"
          onAction={onOpenNewSale}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">شماره فاکتور</th>
                  <th className="py-3 px-3 text-right font-medium">تاریخ</th>
                  <th className="py-3 px-3 text-right font-medium">مشتری</th>
                  <th className="py-3 px-3 text-right font-medium">معرف</th>
                  <th className="py-3 px-3 text-left font-medium">مبلغ کل</th>
                  <th className="py-3 px-3 text-left font-medium">سود خالص</th>
                  <th className="py-3 px-3 text-right font-medium">وضعیت تسویه</th>
                  <th className="py-3 px-4 text-center font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs font-semibold text-slate-900">{s.invoiceNumber}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{formatNumber(s.items.length)} ردیف کالا</div>
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 tabular-nums whitespace-nowrap">{toJalali(s.date)}</td>
                    <td className="py-3 px-3">
                      <div className="text-xs font-semibold text-slate-900">{s.customerName}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{s.paymentMethod}</div>
                    </td>
                    <td className="py-3 px-3">
                      {s.referrerName ? (
                        <span className="text-xs text-slate-700">{s.referrerName}</span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-left tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {formatMoney(s.totalAmount)}
                    </td>
                    <td className={`py-3 px-3 text-left tabular-nums text-xs font-semibold whitespace-nowrap ${s.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      {formatMoney(s.netProfit)}
                    </td>
                    <td className="py-3 px-3 text-xs whitespace-nowrap">
                      <div
                        className={
                          s.status === 'تسویه‌شده'
                            ? 'text-emerald-700 font-medium'
                            : s.status === 'پرداخت جزئی'
                              ? 'text-amber-700 font-medium'
                              : s.status === 'مرجوعی'
                                ? 'text-slate-500 font-medium'
                                : 'text-red-700 font-medium'
                        }
                      >
                        {s.status}
                      </div>
                      {s.remainingAmount > 0 && (
                        <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                          مانده: {formatMoney(s.remainingAmount)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        {s.remainingAmount > 0 && (
                          <button
                            onClick={() => openPayModal(s)}
                            title="ثبت دریافت مانده"
                            className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md cursor-pointer"
                          >
                            <Banknote className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onPrintSale(s)}
                          title="چاپ فاکتور"
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(s)}
                          title="حذف و برگشت به انبار"
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
            <span className="text-slate-600">
              جمع کل فروش: <strong className="text-slate-900">{formatMoney(summary.totalAmount, currency)}</strong>
            </span>
            {summary.totalCommission > 0 && (
              <span className="text-amber-700">
                مجموع پورسانت معرف‌ها: <strong>{formatMoney(summary.totalCommission, currency)}</strong>
              </span>
            )}
            <span className="text-red-700">
              مجموع مانده بدهی: <strong>{formatMoney(summary.totalRemaining, currency)}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف فاکتور و برگشت کالا به انبار"
        description={`آیا از حذف فاکتور ${deleteTarget?.invoiceNumber || ''} مطمئن هستید؟ موجودی قطعات به انبار بازگردانده شده و حساب مشتری و پورسانت معرف به‌صورت خودکار اصلاح می‌شوند.`}
        confirmLabel="حذف و اصلاح حساب‌ها"
        danger
        loading={deleting}
      />

      {/* Settlement Modal */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={`دریافت مانده فاکتور ${payTarget?.invoiceNumber || ''}`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setPayTarget(null)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSettle} disabled={paying} className={btnPrimary}>
              {paying ? 'در حال ثبت...' : 'ثبت دریافت وجه'}
            </button>
          </>
        }
      >
        {payTarget && (
          <div className="space-y-4">
            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 tabular-nums">
              مشتری: <strong className="text-slate-900">{payTarget.customerName}</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              مانده فعلی: <strong className="text-red-700">{formatMoney(payTarget.remainingAmount, currency)}</strong>
            </div>
            <div>
              <label className={labelCls}>مبلغ دریافتی ({currency})</label>
              <input value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className={`${inputCls} tabular-nums`} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>تاریخ دریافت (شمسی)</label>
                <JalaliDateInput value={payDate} onChange={setPayDate} />
              </div>
              <div>
                <label className={labelCls}>روش پرداخت</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as SimplePaymentMethod)} className={inputCls}>
                  {SIMPLE_PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
