import { useMemo, useState } from 'react';
import { Plus, Download, Pencil, Trash2, Banknote, BookOpen } from 'lucide-react';
import type { Customer, Payment, Sale, SimplePaymentMethod } from '../types';
import { SIMPLE_PAYMENT_METHODS } from '../types';
import type { CustomerInput } from '../services/db';
import { exportToCSV, formatMoney, formatNumber, parseSafeNum, toJalali, todayISO } from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, labelCls, Modal } from './ui/CommonUI';

interface CustomersViewProps {
  currency: string;
  customers: Customer[];
  sales: Sale[];
  payments: Payment[];
  onCreate: (input: CustomerInput) => Promise<string>;
  onUpdate: (id: string, input: CustomerInput, current: Customer) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onReceivePayment: (
    customer: Customer,
    amount: number,
    date: string,
    method: SimplePaymentMethod,
    notes: string,
  ) => Promise<void>;
}

const EMPTY_FORM: CustomerInput = { name: '', phone: '', carInfo: '', address: '', notes: '', balance: 0 };

export function CustomersView({
  currency,
  customers,
  sales,
  payments,
  onCreate,
  onUpdate,
  onDelete,
  onReceivePayment,
}: CustomersViewProps) {
  const [search, setSearch] = useState('');
  const [onlyDebtors, setOnlyDebtors] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerInput>(EMPTY_FORM);

  const [payTarget, setPayTarget] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(todayISO());
  const [payMethod, setPayMethod] = useState<SimplePaymentMethod>('کارتخوان');
  const [payNotes, setPayNotes] = useState('');

  const [ledgerTarget, setLedgerTarget] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (onlyDebtors && c.balance <= 0) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.phone || '').includes(q) ||
        (c.carInfo || '').toLowerCase().includes(q)
      );
    });
  }, [customers, search, onlyDebtors]);

  const totalDebt = customers.reduce((a, c) => a + Math.max(0, c.balance), 0);

  const ledgerEntries = useMemo(() => {
    if (!ledgerTarget) return [];
    const inv = sales
      .filter((s) => s.customerId === ledgerTarget.id)
      .map((s) => ({
        date: s.date,
        label: `فاکتور فروش ${s.invoiceNumber}`,
        debit: s.totalAmount,
        credit: 0,
      }));
    const pays = payments
      .filter((p) => p.partyType === 'customer' && p.partyId === ledgerTarget.id)
      .map((p) => ({
        date: p.date,
        label: p.notes || `دریافت وجه (${p.method})`,
        debit: 0,
        credit: p.amount,
      }));
    return [...inv, ...pays].sort((a, b) => b.date.localeCompare(a.date));
  }, [ledgerTarget, sales, payments]);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    if (editing) await onUpdate(editing.id, form, editing);
    else await onCreate(form);
    setModalOpen(false);
  };

  const handlePay = async () => {
    if (!payTarget) return;
    const amt = parseSafeNum(payAmount);
    if (amt <= 0) return;
    await onReceivePayment(payTarget, amt, payDate, payMethod, payNotes);
    setPayTarget(null);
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
          <h1 className="text-xl font-bold text-slate-900">مشتریان و بدهکاران</h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {formatNumber(customers.length)} مشتری
            <span className="mx-2" aria-hidden="true">·</span>
            جمع مطالبات: <strong className="text-amber-700">{formatMoney(totalDebt, currency)}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() =>
              exportToCSV(
                `customers-${todayISO()}.csv`,
                ['نام مشتری', 'تلفن', 'خودرو', 'جمع خرید', 'مانده بدهی'],
                filtered.map((c) => [c.name, c.phone || '', c.carInfo || '', c.totalPurchased, c.balance]),
              )
            }
            className={btnSecondary}
            disabled={filtered.length === 0}
          >
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setForm(EMPTY_FORM);
              setModalOpen(true);
            }}
            className={btnPrimary}
          >
            <Plus className="w-4 h-4" />
            افزودن مشتری
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی نام مشتری، شماره تماس یا خودرو..."
          className={`${inputCls} max-w-sm`}
        />
        <button
          onClick={() => setOnlyDebtors((v) => !v)}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
            onlyDebtors ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-white border-slate-300 text-slate-700'
          }`}
        >
          فقط بدهکاران
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="مشتری ثبت نشده است"
          description="با ثبت مشخصات مشتریان دفتری و نسیه، می‌توانید گردش حساب و مانده بدهی هر نفر را به‌راحتی پیگیری کنید."
          actionLabel="افزودن مشتری جدید"
          onAction={() => {
            setEditing(null);
            setForm(EMPTY_FORM);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">نام مشتری</th>
                  <th className="py-3 px-3 text-right font-medium">تلفن / خودرو</th>
                  <th className="py-3 px-3 text-left font-medium">جمع خریدها</th>
                  <th className="py-3 px-3 text-left font-medium">مانده بدهی</th>
                  <th className="py-3 px-4 text-center font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-xs font-semibold text-slate-900">{c.name}</td>
                    <td className="py-3 px-3 text-xs text-slate-600 tabular-nums">
                      {[c.phone, c.carInfo].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="py-3 px-3 text-left text-xs tabular-nums text-slate-900">
                      {formatMoney(c.totalPurchased, currency)}
                    </td>
                    <td className={`py-3 px-3 text-left text-xs tabular-nums font-bold ${c.balance > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {c.balance > 0 ? formatMoney(c.balance, currency) : c.balance < 0 ? `بستانکار: ${formatMoney(Math.abs(c.balance))}` : 'تسویه‌شده'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setLedgerTarget(c)} title="گردش حساب" className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer">
                          <BookOpen className="w-4 h-4" />
                        </button>
                        {c.balance > 0 && (
                          <button
                            onClick={() => {
                              setPayTarget(c);
                              setPayAmount(String(c.balance));
                              setPayDate(todayISO());
                              setPayNotes('');
                            }}
                            title="ثبت دریافت وجه"
                            className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md cursor-pointer"
                          >
                            <Banknote className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setEditing(c);
                            setForm({
                              name: c.name,
                              phone: c.phone || '',
                              carInfo: c.carInfo || '',
                              address: c.address || '',
                              notes: c.notes || '',
                              balance: c.balance,
                            });
                            setModalOpen(true);
                          }}
                          title="ویرایش"
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(c)} title="حذف" className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'ویرایش مشتری' : 'افزودن مشتری جدید'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSave} className={btnPrimary}>ذخیره</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className={labelCls}>نام و نام خانوادگی *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>شماره تماس</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>خودرو</label>
              <input value={form.carInfo} onChange={(e) => setForm({ ...form, carInfo: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>مانده بدهی اول‌دوره ({currency})</label>
            <input value={form.balance ?? 0} onChange={(e) => setForm({ ...form, balance: parseSafeNum(e.target.value) })} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={labelCls}>آدرس / یادداشت</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
          </div>
        </div>
      </Modal>

      {/* Receive Payment Modal */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title={`ثبت دریافت وجه از ${payTarget?.name || ''}`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setPayTarget(null)} className={btnSecondary}>انصراف</button>
            <button onClick={handlePay} className={btnPrimary}>ثبت دریافت</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className={labelCls}>مبلغ دریافتی ({currency})</label>
            <input value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>تاریخ</label>
              <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>روش</label>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as SimplePaymentMethod)} className={inputCls}>
                {SIMPLE_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>توضیحات</label>
            <input value={payNotes} onChange={(e) => setPayNotes(e.target.value)} className={inputCls} />
          </div>
        </div>
      </Modal>

      {/* Ledger Modal */}
      <Modal
        open={Boolean(ledgerTarget)}
        onClose={() => setLedgerTarget(null)}
        title={`گردش حساب: ${ledgerTarget?.name || ''}`}
        maxWidthClass="max-w-2xl"
      >
        {ledgerEntries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">گردش حسابی برای این مشتری ثبت نشده است.</div>
        ) : (
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 px-3 text-right">تاریخ</th>
                <th className="py-2 px-3 text-right">شرح</th>
                <th className="py-2 px-3 text-left">بدهکار (خرید)</th>
                <th className="py-2 px-3 text-left">بستانکار (پرداخت)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledgerEntries.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 px-3 tabular-nums">{toJalali(row.date)}</td>
                  <td className="py-2.5 px-3">{row.label}</td>
                  <td className="py-2.5 px-3 text-left tabular-nums text-red-700">{row.debit > 0 ? formatMoney(row.debit) : '—'}</td>
                  <td className="py-2.5 px-3 text-left tabular-nums text-emerald-700">{row.credit > 0 ? formatMoney(row.credit) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف مشتری"
        description={`آیا از حذف «${deleteTarget?.name || ''}» مطمئن هستید؟`}
        confirmLabel="حذف"
        danger
        loading={deleting}
      />
    </div>
  );
}
