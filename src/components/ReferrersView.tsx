import { useMemo, useState } from 'react';
import { Plus, Download, Pencil, Trash2, Banknote, Eye } from 'lucide-react';
import type { CommissionType, Referrer, Sale, SimplePaymentMethod } from '../types';
import { REFERRER_ROLES, SIMPLE_PAYMENT_METHODS } from '../types';
import type { ReferrerInput } from '../services/db';
import {
  commissionLabel,
  exportToCSV,
  formatMoney,
  formatNumber,
  parseSafeNum,
  toJalali,
  todayISO,
} from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, labelCls, Modal } from './ui/CommonUI';

interface ReferrersViewProps {
  currency: string;
  referrers: Referrer[];
  sales: Sale[];
  onCreate: (input: ReferrerInput) => Promise<string>;
  onUpdate: (id: string, input: ReferrerInput, current: Referrer) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onSettleCommission: (
    referrer: Referrer,
    amount: number,
    date: string,
    method: SimplePaymentMethod,
    notes: string,
  ) => Promise<void>;
}

const EMPTY_FORM: ReferrerInput = {
  name: '',
  role: REFERRER_ROLES[0],
  phone: '',
  commissionType: 'percent_sales',
  commissionValue: 5,
  notes: '',
};

export function ReferrersView({
  currency,
  referrers,
  sales,
  onCreate,
  onUpdate,
  onDelete,
  onSettleCommission,
}: ReferrersViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Referrer | null>(null);
  const [form, setForm] = useState<ReferrerInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [settleTarget, setSettleTarget] = useState<Referrer | null>(null);
  const [settleAmount, setSettleAmount] = useState('');
  const [settleDate, setSettleDate] = useState(todayISO());
  const [settleMethod, setSettleMethod] = useState<SimplePaymentMethod>('کارت‌به‌کارت');
  const [settleNotes, setSettleNotes] = useState('');
  const [settling, setSettling] = useState(false);

  const [historyTarget, setHistoryTarget] = useState<Referrer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Referrer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totals = useMemo(() => {
    const totalSales = referrers.reduce((a, r) => a + r.totalSalesAmount, 0);
    const totalComm = referrers.reduce((a, r) => a + r.totalCommission, 0);
    const totalPaid = referrers.reduce((a, r) => a + r.paidCommission, 0);
    return { totalSales, totalComm, totalPaid, totalOwed: Math.max(0, totalComm - totalPaid) };
  }, [referrers]);

  const referredSales = useMemo(() => {
    if (!historyTarget) return [];
    return sales.filter((s) => s.referrerId === historyTarget.id);
  }, [sales, historyTarget]);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (r: Referrer) => {
    setEditing(r);
    setForm({
      name: r.name,
      role: r.role,
      phone: r.phone || '',
      commissionType: r.commissionType,
      commissionValue: r.commissionValue,
      notes: r.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (editing) await onUpdate(editing.id, form, editing);
      else await onCreate(form);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSettle = async () => {
    if (!settleTarget) return;
    const amt = parseSafeNum(settleAmount);
    if (amt <= 0) return;
    setSettling(true);
    try {
      await onSettleCommission(settleTarget, amt, settleDate, settleMethod, settleNotes);
      setSettleTarget(null);
    } finally {
      setSettling(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">معرف‌ها و پورسانت (مکانیک‌ها و بازاریاب‌ها)</h1>
          <p className="text-xs text-slate-500 mt-1">
            ثبت و پیگیری تمام افرادی که مشتری به فروشگاه شما معرفی می‌کنند و تسویه دقیق پورسانت آن‌ها
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() =>
              exportToCSV(
                `referrers-${todayISO()}.csv`,
                ['نام معرف', 'سمت', 'تلفن', 'تعداد فاکتور', 'جمع فروش معرفی‌شده', 'کل پورسانت', 'پرداخت‌شده', 'مانده طلب'],
                referrers.map((r) => [
                  r.name,
                  r.role,
                  r.phone || '',
                  r.totalSalesCount,
                  r.totalSalesAmount,
                  r.totalCommission,
                  r.paidCommission,
                  Math.max(0, r.totalCommission - r.paidCommission),
                ]),
              )
            }
            className={btnSecondary}
            disabled={referrers.length === 0}
          >
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button onClick={openNew} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            افزودن معرف جدید
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">فروش از طریق معرف‌ها</div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{formatMoney(totals.totalSales, currency)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">کل پورسانت ثبت‌شده</div>
          <div className="text-xl font-bold text-slate-900 tabular-nums">{formatMoney(totals.totalComm, currency)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">پورسانت تسویه‌شده</div>
          <div className="text-xl font-bold text-emerald-700 tabular-nums">{formatMoney(totals.totalPaid, currency)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">مانده طلب پورسانت معرف‌ها</div>
          <div className="text-xl font-bold text-amber-700 tabular-nums">{formatMoney(totals.totalOwed, currency)}</div>
        </div>
      </div>

      {referrers.length === 0 ? (
        <EmptyState
          title="هنوز معرفی ثبت نشده است"
          description="نام مکانیک‌ها، جلوبندی‌سازها، برق‌کارها یا مشتریان ثابتی که مشتری به مغازه معرفی می‌کنند را ثبت کنید تا هنگام فروش با یک کلیک انتخاب شوند."
          actionLabel="ثبت اولین معرف"
          onAction={openNew}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">نام معرف / سمت</th>
                  <th className="py-3 px-3 text-right font-medium">پورسانت پیش‌فرض</th>
                  <th className="py-3 px-3 text-center font-medium">تعداد فاکتور</th>
                  <th className="py-3 px-3 text-left font-medium">جمع فروش ایجادشده</th>
                  <th className="py-3 px-3 text-left font-medium">کل پورسانت</th>
                  <th className="py-3 px-3 text-left font-medium">مانده طلب</th>
                  <th className="py-3 px-4 text-center font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {referrers.map((r) => {
                  const owed = Math.max(0, r.totalCommission - r.paidCommission);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="text-xs font-semibold text-slate-900">{r.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {r.role}
                          {r.phone && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              {r.phone}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 tabular-nums">
                        {commissionLabel(r.commissionType, r.commissionValue, currency)}
                      </td>
                      <td className="py-3 px-3 text-center text-xs tabular-nums font-medium text-slate-900">
                        {formatNumber(r.totalSalesCount)}
                      </td>
                      <td className="py-3 px-3 text-left text-xs tabular-nums font-semibold text-slate-900">
                        {formatMoney(r.totalSalesAmount)}
                      </td>
                      <td className="py-3 px-3 text-left text-xs tabular-nums text-slate-700">
                        {formatMoney(r.totalCommission)}
                      </td>
                      <td className={`py-3 px-3 text-left text-xs tabular-nums font-bold ${owed > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                        {owed > 0 ? formatMoney(owed, currency) : 'تسویه‌شده'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setHistoryTarget(r)}
                            title="مشاهده فاکتورهای معرفی‌شده"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {owed > 0 && (
                            <button
                              onClick={() => {
                                setSettleTarget(r);
                                setSettleAmount(String(owed));
                                setSettleDate(todayISO());
                                setSettleNotes('');
                              }}
                              title="پرداخت پورسانت"
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md cursor-pointer"
                            >
                              <Banknote className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => openEdit(r)} title="ویرایش" className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(r)} title="حذف" className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Referrer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'ویرایش اطلاعات معرف' : 'افزودن معرف جدید'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSave} disabled={saving} className={btnPrimary}>
              {saving ? 'در حال ذخیره...' : 'ذخیره'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className={labelCls}>نام معرف / تعمیرگاه *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثلاً استاد رضا محمدی" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>شغل / سمت</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputCls}>
                {REFERRER_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>شماره تماس</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0912..." className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>نوع پورسانت پیش‌فرض</label>
              <select
                value={form.commissionType}
                onChange={(e) => setForm({ ...form, commissionType: e.target.value as CommissionType })}
                className={inputCls}
              >
                <option value="percent_sales">درصدی از مبلغ فروش</option>
                <option value="percent_profit">درصدی از سود ناخالص</option>
                <option value="fixed">مبلغ ثابت ({currency})</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>{form.commissionType === 'fixed' ? `مبلغ (${currency})` : 'درصد (٪)'}</label>
              <input
                value={form.commissionValue}
                onChange={(e) => setForm({ ...form, commissionValue: Math.max(0, parseSafeNum(e.target.value)) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>یادداشت</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls} />
          </div>
        </div>
      </Modal>

      {/* Settle Commission Modal */}
      <Modal
        open={Boolean(settleTarget)}
        onClose={() => setSettleTarget(null)}
        title={`تسویه پورسانت ${settleTarget?.name || ''}`}
        subtitle="این پرداخت به‌صورت خودکار در فهرست پرداخت‌ها و مخارج ثبت می‌شود"
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setSettleTarget(null)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSettle} disabled={settling} className={btnPrimary}>
              {settling ? 'در حال ثبت...' : 'ثبت پرداخت پورسانت'}
            </button>
          </>
        }
      >
        {settleTarget && (
          <div className="space-y-3">
            <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 tabular-nums">
              مانده طلب پورسانت:{' '}
              <strong className="text-amber-700">
                {formatMoney(Math.max(0, settleTarget.totalCommission - settleTarget.paidCommission), currency)}
              </strong>
            </div>
            <div>
              <label className={labelCls}>مبلغ پرداختی ({currency})</label>
              <input value={settleAmount} onChange={(e) => setSettleAmount(e.target.value)} className={`${inputCls} tabular-nums`} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>تاریخ پرداخت</label>
                <input type="date" value={settleDate} onChange={(e) => setSettleDate(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>روش پرداخت</label>
                <select value={settleMethod} onChange={(e) => setSettleMethod(e.target.value as SimplePaymentMethod)} className={inputCls}>
                  {SIMPLE_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>توضیحات</label>
              <input value={settleNotes} onChange={(e) => setSettleNotes(e.target.value)} placeholder="مثلاً تسویه مهرماه" className={inputCls} />
            </div>
          </div>
        )}
      </Modal>

      {/* History Modal */}
      <Modal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={`فاکتورهای معرفی‌شده توسط ${historyTarget?.name || ''}`}
        maxWidthClass="max-w-3xl"
      >
        {referredSales.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">هنوز فاکتوری با این معرف ثبت نشده است.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-3 text-right">شماره فاکتور</th>
                  <th className="py-2.5 px-3 text-right">تاریخ</th>
                  <th className="py-2.5 px-3 text-right">مشتری</th>
                  <th className="py-2.5 px-3 text-left">مبلغ فروش</th>
                  <th className="py-2.5 px-3 text-left">پورسانت</th>
                  <th className="py-2.5 px-3 text-left">سود خالص شما</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {referredSales.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 px-3 font-mono">{s.invoiceNumber}</td>
                    <td className="py-2.5 px-3 tabular-nums">{toJalali(s.date)}</td>
                    <td className="py-2.5 px-3">{s.customerName}</td>
                    <td className="py-2.5 px-3 text-left tabular-nums font-semibold">{formatMoney(s.totalAmount)}</td>
                    <td className="py-2.5 px-3 text-left tabular-nums text-amber-700 font-medium">{formatMoney(s.commissionAmount)}</td>
                    <td className={`py-2.5 px-3 text-left tabular-nums font-semibold ${s.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      {formatMoney(s.netProfit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف معرف"
        description={`آیا از حذف «${deleteTarget?.name || ''}» مطمئن هستید؟ فاکتورهای قبلی ثبت‌شده حفظ می‌شوند.`}
        confirmLabel="حذف معرف"
        danger
        loading={deleting}
      />
    </div>
  );
}
