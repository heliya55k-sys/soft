import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Download } from 'lucide-react';
import type { Expense, SimplePaymentMethod } from '../types';
import { EXPENSE_CATEGORIES, SIMPLE_PAYMENT_METHODS } from '../types';
import type { ExpenseInput } from '../services/db';
import { exportToCSV, formatMoney, formatNumber, parseSafeNum, toJalali, todayISO } from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, labelCls, Modal } from './ui/CommonUI';

interface ExpensesViewProps {
  currency: string;
  expenses: Expense[];
  openExpenseTrigger: number;
  onCreate: (input: ExpenseInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ExpensesView({
  currency,
  expenses,
  openExpenseTrigger,
  onCreate,
  onDelete,
}: ExpensesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (openExpenseTrigger > 0) setModalOpen(true);
  }, [openExpenseTrigger]);

  const [form, setForm] = useState<ExpenseInput>({
    title: '',
    category: EXPENSE_CATEGORIES[0],
    amount: 0,
    date: todayISO(),
    paymentMethod: 'کارت‌به‌کارت',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () => expenses.filter((e) => categoryFilter === 'all' || e.category === categoryFilter),
    [expenses, categoryFilter],
  );

  const totalAmount = filtered.reduce((a, e) => a + e.amount, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const handleSave = async () => {
    if (!form.title.trim() || form.amount <= 0) return;
    setSaving(true);
    try {
      await onCreate(form);
      setModalOpen(false);
      setForm({ title: '', category: EXPENSE_CATEGORIES[0], amount: 0, date: todayISO(), paymentMethod: 'کارت‌به‌کارت', notes: '' });
    } finally {
      setSaving(false);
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
          <h1 className="text-xl font-bold text-slate-900">هزینه‌های مغازه</h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {formatNumber(filtered.length)} رکورد
            <span className="mx-2" aria-hidden="true">·</span>
            مجموع: <strong className="text-red-700">{formatMoney(totalAmount, currency)}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() =>
              exportToCSV(
                `expenses-${todayISO()}.csv`,
                ['تاریخ', 'شرح هزینه', 'دسته‌بندی', 'روش پرداخت', 'مبلغ', 'توضیحات'],
                filtered.map((e) => [toJalali(e.date), e.title, e.category, e.paymentMethod, e.amount, e.notes || '']),
              )
            }
            className={btnSecondary}
            disabled={filtered.length === 0}
          >
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            ثبت هزینه جدید (F4)
          </button>
        </div>
      </div>

      {/* Category summary row */}
      {byCategory.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {byCategory.slice(0, 5).map(([cat, amt]) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(categoryFilter === cat ? 'all' : cat)}
              className={`text-right p-3.5 rounded-xl border transition-colors cursor-pointer ${
                categoryFilter === cat ? 'bg-blue-50 border-blue-400' : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="text-xs text-slate-500 truncate">{cat}</div>
              <div className="text-sm font-bold text-slate-900 tabular-nums mt-1">{formatMoney(amt, currency)}</div>
            </button>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-3">
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={`${inputCls} max-w-xs`}>
          <option value="all">همه دسته‌بندی‌های هزینه</option>
          {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        {categoryFilter !== 'all' && (
          <button onClick={() => setCategoryFilter('all')} className="text-xs text-blue-700 hover:underline cursor-pointer">
            نمایش همه
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="هزینه‌ای ثبت نشده است"
          description="اجاره، حقوق، قبوض، پیک و سایر مخارج مغازه را ثبت کنید تا سود خالص واقعی شما بدون خطا محاسبه شود."
          actionLabel="ثبت اولین هزینه"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">تاریخ</th>
                  <th className="py-3 px-3 text-right font-medium">شرح هزینه</th>
                  <th className="py-3 px-3 text-right font-medium">دسته‌بندی</th>
                  <th className="py-3 px-3 text-right font-medium">روش پرداخت</th>
                  <th className="py-3 px-3 text-left font-medium">مبلغ</th>
                  <th className="py-3 px-4 text-center font-medium">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-xs tabular-nums text-slate-600 whitespace-nowrap">{toJalali(e.date)}</td>
                    <td className="py-3 px-3">
                      <div className="text-xs font-semibold text-slate-900">{e.title}</div>
                      {e.notes && <div className="text-[11px] text-slate-500 mt-0.5">{e.notes}</div>}
                      {e.isCommissionPayout && (
                        <div className="text-[11px] text-amber-700 mt-0.5">تسویه پورسانت معرف (در سود خالص دوبار کسر نمی‌شود)</div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">{e.category}</td>
                    <td className="py-3 px-3 text-xs text-slate-600">{e.paymentMethod}</td>
                    <td className="py-3 px-3 text-left text-xs tabular-nums font-bold text-red-700 whitespace-nowrap">
                      {formatMoney(e.amount, currency)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button onClick={() => setDeleteTarget(e)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="ثبت هزینه جدید"
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSave} disabled={saving} className={btnPrimary}>
              {saving ? 'در حال ثبت...' : 'ثبت هزینه'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className={labelCls}>شرح هزینه *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثلاً اجاره آذرماه مغازه" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>دسته‌بندی</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {EXPENSE_CATEGORIES.filter((c) => c !== 'پورسانت معرف').map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>مبلغ ({currency}) *</label>
              <input value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums`} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>تاریخ</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>روش پرداخت</label>
              <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as SimplePaymentMethod })} className={inputCls}>
                {SIMPLE_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>یادداشت</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف هزینه"
        description={`آیا از حذف هزینه «${deleteTarget?.title || ''}» مطمئن هستید؟`}
        confirmLabel="حذف"
        danger
        loading={deleting}
      />
    </div>
  );
}
