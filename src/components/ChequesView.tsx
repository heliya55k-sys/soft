import { useMemo, useState } from 'react';
import { Plus, Download, Trash2, Pencil } from 'lucide-react';
import type { Cheque, ChequeStatus, ChequeType } from '../types';
import { CHEQUE_STATUSES } from '../types';
import type { ChequeInput } from '../services/db';
import { daysUntil, exportToCSV, formatMoney, formatNumber, parseSafeNum, toJalali, todayISO } from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, JalaliDateInput, labelCls, Modal } from './ui/CommonUI';

interface ChequesViewProps {
  currency: string;
  cheques: Cheque[];
  onCreate: (input: ChequeInput) => Promise<void>;
  onUpdate: (id: string, input: ChequeInput) => Promise<void>;
  onUpdateStatus: (id: string, status: ChequeStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_FORM: ChequeInput = {
  type: 'دریافتی',
  chequeNumber: '',
  sayadId: '',
  bankName: 'بانک ملت',
  partyName: '',
  amount: 0,
  dueDate: todayISO(),
  status: 'در جریان',
  notes: '',
};

export function ChequesView({ currency, cheques, onCreate, onUpdate, onUpdateStatus, onDelete }: ChequesViewProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | ChequeType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Cheque | null>(null);
  const [form, setForm] = useState<ChequeInput>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Cheque | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () => cheques.filter((c) => typeFilter === 'all' || c.type === typeFilter),
    [cheques, typeFilter],
  );

  const stats = useMemo(() => {
    const rec = cheques.filter((c) => c.type === 'دریافتی' && c.status === 'در جریان').reduce((a, c) => a + c.amount, 0);
    const pay = cheques.filter((c) => c.type === 'پرداختی' && c.status === 'در جریان').reduce((a, c) => a + c.amount, 0);
    return { rec, pay };
  }, [cheques]);

  const openCreateModal = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, dueDate: todayISO() });
    setModalOpen(true);
  };

  const openEditModal = (c: Cheque) => {
    setEditing(c);
    setForm({
      type: c.type,
      chequeNumber: c.chequeNumber,
      sayadId: c.sayadId || '',
      bankName: c.bankName,
      partyName: c.partyName,
      amount: c.amount,
      dueDate: c.dueDate,
      status: c.status,
      notes: c.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.chequeNumber.trim() || !form.partyName.trim() || form.amount <= 0) return;
    if (editing) {
      await onUpdate(editing.id, form);
    } else {
      await onCreate(form);
    }
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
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
          <h1 className="text-xl font-bold text-slate-900">مدیریت چک‌ها (دریافتی و پرداختی)</h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            چک‌های دریافتی در جریان: <strong className="text-emerald-700">{formatMoney(stats.rec, currency)}</strong>
            <span className="mx-2" aria-hidden="true">·</span>
            چک‌های پرداختی در جریان: <strong className="text-red-700">{formatMoney(stats.pay, currency)}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() =>
              exportToCSV(
                `cheques-${todayISO()}.csv`,
                ['نوع', 'شماره چک', 'شناسه صیاد', 'بانک', 'طرف حساب', 'مبلغ', 'سررسید', 'وضعیت'],
                filtered.map((c) => [c.type, c.chequeNumber, c.sayadId || '', c.bankName, c.partyName, c.amount, toJalali(c.dueDate), c.status]),
              )
            }
            className={btnSecondary}
            disabled={filtered.length === 0}
          >
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button onClick={openCreateModal} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            ثبت چک جدید
          </button>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
        {(['all', 'دریافتی', 'پرداختی'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
              typeFilter === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t === 'all' ? 'همه چک‌ها' : `چک‌های ${t}`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="چکی ثبت نشده است"
          description="چک‌های صیادی دریافتی از مشتریان و پرداختی به تأمین‌کنندگان را ثبت کنید تا تاریخ سررسید آن‌ها را فراموش نکنید."
          actionLabel="ثبت اولین چک"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">نوع / شماره</th>
                  <th className="py-3 px-3 text-right font-medium">بانک / طرف حساب</th>
                  <th className="py-3 px-3 text-right font-medium">سررسید</th>
                  <th className="py-3 px-3 text-left font-medium">مبلغ</th>
                  <th className="py-3 px-3 text-right font-medium">وضعیت</th>
                  <th className="py-3 px-4 text-center font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => {
                  const days = daysUntil(c.dueDate);
                  const alertDue = c.status === 'در جریان' && days <= 7;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className={`text-xs font-semibold ${c.type === 'دریافتی' ? 'text-emerald-700' : 'text-red-700'}`}>
                          {c.type} — <span className="font-mono text-slate-900">{c.chequeNumber}</span>
                        </div>
                        {c.sayadId && <div className="text-[11px] font-mono text-slate-500 mt-0.5">صیاد: {c.sayadId}</div>}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-xs font-medium text-slate-900">{c.partyName}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{c.bankName}</div>
                      </td>
                      <td className="py-3 px-3 text-xs tabular-nums">
                        <div className="text-slate-900">{toJalali(c.dueDate)}</div>
                        {c.status === 'در جریان' && (
                          <div className={`text-[11px] mt-0.5 ${alertDue ? 'text-red-700 font-semibold' : 'text-slate-500'}`}>
                            {days < 0 ? `${formatNumber(Math.abs(days))} روز گذشته` : days === 0 ? 'سررسید امروز' : `${formatNumber(days)} روز مانده`}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-left text-xs tabular-nums font-bold text-slate-900">
                        {formatMoney(c.amount, currency)}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={c.status}
                          onChange={(e) => onUpdateStatus(c.id, e.target.value as ChequeStatus)}
                          className="text-xs border border-slate-300 rounded-md px-2 py-1 bg-white cursor-pointer"
                        >
                          {CHEQUE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditModal(c)}
                            title="ویرایش چک"
                            aria-label="ویرایش چک"
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(c)}
                            title="حذف چک"
                            aria-label="حذف چک"
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                          >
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

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? `ویرایش چک ${editing.chequeNumber}` : 'ثبت چک جدید'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              onClick={() => {
                setModalOpen(false);
                setEditing(null);
              }}
              className={btnSecondary}
            >
              انصراف
            </button>
            <button onClick={handleSave} className={btnPrimary}>
              {editing ? 'ذخیره تغییرات' : 'ثبت چک'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>نوع چک</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ChequeType })} className={inputCls}>
                <option value="دریافتی">دریافتی</option>
                <option value="پرداختی">پرداختی</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>نام بانک</label>
              <input value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>شماره چک *</label>
              <input value={form.chequeNumber} onChange={(e) => setForm({ ...form, chequeNumber: e.target.value })} className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className={labelCls}>شناسه صیاد (اختیاری)</label>
              <input value={form.sayadId} onChange={(e) => setForm({ ...form, sayadId: e.target.value })} className={`${inputCls} font-mono`} />
            </div>
          </div>
          <div>
            <label className={labelCls}>صاحب چک / طرف حساب *</label>
            <input value={form.partyName} onChange={(e) => setForm({ ...form, partyName: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>مبلغ ({currency}) *</label>
              <input value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums`} />
            </div>
            <div>
              <label className={labelCls}>تاریخ سررسید (شمسی)</label>
              <JalaliDateInput value={form.dueDate} onChange={(iso) => setForm({ ...form, dueDate: iso })} />
            </div>
          </div>
          {editing && (
            <div>
              <label className={labelCls}>وضعیت چک</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ChequeStatus })} className={inputCls}>
                {CHEQUE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className={labelCls}>یادداشت</label>
            <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف چک"
        description={`آیا از حذف چک شماره ${deleteTarget?.chequeNumber || ''} مطمئن هستید؟`}
        confirmLabel="حذف"
        danger
        loading={deleting}
      />
    </div>
  );
}
