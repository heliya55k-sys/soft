import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Banknote, Download } from 'lucide-react';
import type {
  PaymentMethod,
  Product,
  Purchase,
  PurchaseItem,
  SimplePaymentMethod,
  Supplier,
} from '../types';
import { PAYMENT_METHODS, SIMPLE_PAYMENT_METHODS } from '../types';
import type { CreatePurchaseInput, SupplierInput } from '../services/db';
import {
  exportToCSV,
  formatMoney,
  formatNumber,
  nextInvoiceNumber,
  parseSafeNum,
  toJalali,
  todayISO,
} from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, JalaliDateInput, labelCls, Modal } from './ui/CommonUI';

interface PurchasesViewProps {
  currency: string;
  purchases: Purchase[];
  suppliers: Supplier[];
  products: Product[];
  openPurchaseTrigger: number;
  onCreatePurchase: (input: CreatePurchaseInput) => Promise<void>;
  onDeletePurchase: (purchase: Purchase) => Promise<void>;
  onCreateSupplier: (input: SupplierInput) => Promise<string>;
  onPaySupplier: (supplier: Supplier, amount: number, date: string, method: SimplePaymentMethod, notes: string) => Promise<void>;
}

interface DraftPurchaseLine {
  productId: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  buyPrice: number;
}

export function PurchasesView({
  currency,
  purchases,
  suppliers,
  products,
  openPurchaseTrigger,
  onCreatePurchase,
  onDeletePurchase,
  onCreateSupplier,
  onPaySupplier,
}: PurchasesViewProps) {
  const [tab, setTab] = useState<'invoices' | 'suppliers'>('invoices');
  const [purchaseModal, setPurchaseModal] = useState(false);

  // Purchase form state
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(todayISO());
  const [supplierId, setSupplierId] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [lines, setLines] = useState<DraftPurchaseLine[]>([]);
  const [pickProductId, setPickProductId] = useState('');
  const [shippingCost, setShippingCost] = useState('0');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('نسیه');
  const [paidInput, setPaidInput] = useState('0');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Supplier modal
  const [supModal, setSupModal] = useState(false);
  const [supForm, setSupForm] = useState<SupplierInput>({ name: '', contactName: '', phone: '', address: '', notes: '', balance: 0 });
  const [paySupTarget, setPaySupTarget] = useState<Supplier | null>(null);
  const [paySupAmount, setPaySupAmount] = useState('');
  const [paySupDate, setPaySupDate] = useState(todayISO());
  const [paySupMethod, setPaySupMethod] = useState<SimplePaymentMethod>('کارت‌به‌کارت');
  const [paySupNotes, setPaySupNotes] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Purchase | null>(null);
  const [deleting, setDeleting] = useState(false);

  const existingPurchaseNumbers = useMemo(() => purchases.map((p) => p.invoiceNumber), [purchases]);

  const openNewPurchase = () => {
    setInvoiceNumber(nextInvoiceNumber('P', existingPurchaseNumbers));
    setDate(todayISO());
    setSupplierId('');
    setSupplierName('');
    setLines([]);
    setPickProductId('');
    setShippingCost('0');
    setDiscountAmount('0');
    setPaymentMethod('کارت‌به‌کارت');
    setPaidInput('');
    setNotes('');
    setError('');
    setPurchaseModal(true);
  };

  useEffect(() => {
    if (openPurchaseTrigger > 0) {
      setInvoiceNumber(nextInvoiceNumber('P', existingPurchaseNumbers));
      setDate(todayISO());
      setSupplierId('');
      setSupplierName('');
      setLines([]);
      setPickProductId('');
      setShippingCost('0');
      setDiscountAmount('0');
      setPaymentMethod('کارت‌به‌کارت');
      setPaidInput('');
      setNotes('');
      setError('');
      setPurchaseModal(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPurchaseTrigger]);

  const addLine = () => {
    const prod = products.find((p) => p.id === pickProductId);
    if (!prod) return;
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.productId === prod.id);
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [...prev, { productId: prod.id, code: prod.code, name: prod.name, unit: prod.unit, quantity: 1, buyPrice: prod.avgBuyPrice }];
    });
    setPickProductId('');
  };

  const subtotal = useMemo(() => lines.reduce((a, l) => a + l.quantity * l.buyPrice, 0), [lines]);
  const totalAmount = useMemo(
    () => Math.max(0, subtotal + Math.max(0, parseSafeNum(shippingCost)) - Math.max(0, parseSafeNum(discountAmount))),
    [subtotal, shippingCost, discountAmount],
  );
  const effectivePaid = paymentMethod === 'نسیه' ? 0 : paidInput === '' ? totalAmount : Math.min(totalAmount, Math.max(0, parseSafeNum(paidInput)));

  const handleSavePurchase = async () => {
    if (lines.length === 0) {
      setError('حداقل یک کالا به فاکتور خرید اضافه کنید.');
      return;
    }
    const sup = suppliers.find((s) => s.id === supplierId) || null;
    const items: PurchaseItem[] = lines.map((l) => ({
      productId: l.productId,
      code: l.code,
      name: l.name,
      unit: l.unit,
      quantity: l.quantity,
      buyPrice: l.buyPrice,
      lineTotal: l.quantity * l.buyPrice,
    }));

    setSaving(true);
    setError('');
    try {
      await onCreatePurchase({
        invoiceNumber: invoiceNumber || nextInvoiceNumber('P', existingPurchaseNumbers),
        date,
        supplier: sup,
        supplierName: sup?.name || supplierName.trim() || 'تأمین‌کننده آزاد',
        items,
        subtotal,
        shippingCost: Math.max(0, parseSafeNum(shippingCost)),
        discountAmount: Math.max(0, parseSafeNum(discountAmount)),
        totalAmount,
        paidAmount: effectivePaid,
        paymentMethod,
        notes: notes.trim(),
      });
      setPurchaseModal(false);
    } catch {
      setError('ثبت فاکتور خرید با خطا مواجه شد.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSupplier = async () => {
    if (!supForm.name.trim()) return;
    await onCreateSupplier(supForm);
    setSupModal(false);
    setSupForm({ name: '', contactName: '', phone: '', address: '', notes: '', balance: 0 });
  };

  const handlePaySupplier = async () => {
    if (!paySupTarget) return;
    const amt = parseSafeNum(paySupAmount);
    if (amt <= 0) return;
    await onPaySupplier(paySupTarget, amt, paySupDate, paySupMethod, paySupNotes);
    setPaySupTarget(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeletePurchase(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const totalDebt = suppliers.reduce((a, s) => a + Math.max(0, s.balance), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">خرید و تأمین‌کنندگان</h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {formatNumber(purchases.length)} فاکتور خرید
            <span className="mx-2" aria-hidden="true">·</span>
            جمع بدهی به تأمین‌کنندگان: <strong className="text-red-700">{formatMoney(totalDebt, currency)}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {tab === 'invoices' && (
            <button
              onClick={() =>
                exportToCSV(
                  `purchases-${todayISO()}.csv`,
                  ['شماره', 'تاریخ', 'تأمین‌کننده', 'جمع اقلام', 'باربری', 'مبلغ کل', 'پرداخت‌شده', 'مانده', 'وضعیت'],
                  purchases.map((p) => [p.invoiceNumber, toJalali(p.date), p.supplierName, p.subtotal, p.shippingCost, p.totalAmount, p.paidAmount, p.remainingAmount, p.status]),
                )
              }
              className={btnSecondary}
              disabled={purchases.length === 0}
            >
              <Download className="w-4 h-4" />
              خروجی اکسل
            </button>
          )}
          <button onClick={() => setSupModal(true)} className={btnSecondary}>
            <Plus className="w-4 h-4" />
            تأمین‌کننده جدید
          </button>
          <button onClick={openNewPurchase} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            ثبت فاکتور خرید (F3)
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
        <button
          onClick={() => setTab('invoices')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${tab === 'invoices' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
        >
          فاکتورهای خرید ({formatNumber(purchases.length)})
        </button>
        <button
          onClick={() => setTab('suppliers')}
          className={`px-4 py-1.5 text-xs font-medium rounded-md cursor-pointer ${tab === 'suppliers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
        >
          فروشندگان و بنکداران ({formatNumber(suppliers.length)})
        </button>
      </div>

      {tab === 'invoices' ? (
        purchases.length === 0 ? (
          <EmptyState
            title="فاکتور خریدی ثبت نشده است"
            description="با ثبت فاکتورهای خرید، موجودی انبار افزایش یافته و میانگین قیمت خرید (بهای تمام‌شده) هر قطعه به‌صورت خودکار محاسبه می‌شود."
            actionLabel="ثبت اولین فاکتور خرید"
            onAction={openNewPurchase}
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4 text-right font-medium">شماره فاکتور</th>
                    <th className="py-3 px-3 text-right font-medium">تاریخ</th>
                    <th className="py-3 px-3 text-right font-medium">تأمین‌کننده</th>
                    <th className="py-3 px-3 text-left font-medium">باربری / حمل</th>
                    <th className="py-3 px-3 text-left font-medium">مبلغ کل</th>
                    <th className="py-3 px-3 text-right font-medium">وضعیت</th>
                    <th className="py-3 px-4 text-center font-medium">حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchases.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">{p.invoiceNumber}</td>
                      <td className="py-3 px-3 text-xs tabular-nums text-slate-600">{toJalali(p.date)}</td>
                      <td className="py-3 px-3 text-xs font-medium text-slate-900">
                        {p.supplierName}
                        <span className="text-slate-400 mr-2">({formatNumber(p.items.length)} قلم)</span>
                      </td>
                      <td className="py-3 px-3 text-left text-xs tabular-nums text-slate-600">{formatMoney(p.shippingCost)}</td>
                      <td className="py-3 px-3 text-left text-xs tabular-nums font-semibold text-slate-900">{formatMoney(p.totalAmount, currency)}</td>
                      <td className="py-3 px-3 text-xs">
                        <span className={p.status === 'تسویه‌شده' ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>{p.status}</span>
                        {p.remainingAmount > 0 && (
                          <div className="text-[11px] text-slate-500 tabular-nums">مانده: {formatMoney(p.remainingAmount)}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button onClick={() => setDeleteTarget(p)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : suppliers.length === 0 ? (
        <EmptyState
          title="تأمین‌کننده‌ای ثبت نشده است"
          description="اطلاعات بنکداران و شرکت‌های پخش قطعات را اضافه کنید تا بدهی و خریدهای شما دقیق ثبت شود."
          actionLabel="افزودن تأمین‌کننده"
          onAction={() => setSupModal(true)}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">نام فروشنده / پخش</th>
                  <th className="py-3 px-3 text-right font-medium">شماره تماس</th>
                  <th className="py-3 px-3 text-left font-medium">جمع خریدها</th>
                  <th className="py-3 px-3 text-left font-medium">مانده بدهی ما</th>
                  <th className="py-3 px-4 text-center font-medium">تسویه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="text-xs font-semibold text-slate-900">{s.name}</div>
                      {s.contactName && <div className="text-[11px] text-slate-500 mt-0.5">{s.contactName}</div>}
                    </td>
                    <td className="py-3 px-3 text-xs tabular-nums text-slate-600">{s.phone || '—'}</td>
                    <td className="py-3 px-3 text-left text-xs tabular-nums text-slate-900">{formatMoney(s.totalSupplied, currency)}</td>
                    <td className={`py-3 px-3 text-left text-xs tabular-nums font-bold ${s.balance > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                      {s.balance > 0 ? formatMoney(s.balance, currency) : 'تسویه‌شده'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {s.balance > 0 && (
                        <button
                          onClick={() => {
                            setPaySupTarget(s);
                            setPaySupAmount(String(s.balance));
                            setPaySupDate(todayISO());
                            setPaySupNotes('');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md cursor-pointer"
                        >
                          <Banknote className="w-3.5 h-3.5" />
                          ثبت پرداخت
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Purchase Modal */}
      <Modal
        open={purchaseModal}
        onClose={() => setPurchaseModal(false)}
        title="ثبت فاکتور خرید از تأمین‌کننده"
        subtitle="هزینه باربری به‌طور خودکار در قیمت میانگین تمام‌شده قطعات سرشکن می‌شود"
        maxWidthClass="max-w-4xl"
        footer={
          <>
            <button onClick={() => setPurchaseModal(false)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSavePurchase} disabled={saving} className={btnPrimary}>
              {saving ? 'در حال ثبت...' : `ثبت خرید (${formatMoney(totalAmount, currency)})`}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {error && <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>شماره فاکتور خرید</label>
              <input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className={labelCls}>تاریخ خرید (شمسی)</label>
              <JalaliDateInput value={date} onChange={setDate} />
            </div>
            <div>
              <label className={labelCls}>تأمین‌کننده</label>
              <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className={inputCls}>
                <option value="">تأمین‌کننده آزاد</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          {!supplierId && (
            <div>
              <label className={labelCls}>نام فروشنده (اختیاری)</label>
              <input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} placeholder="مثلاً پخش چراغ‌برق" className={inputCls} />
            </div>
          )}

          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className={labelCls}>افزودن قطعه به فاکتور خرید</label>
              <select value={pickProductId} onChange={(e) => setPickProductId(e.target.value)} className={inputCls}>
                <option value="">انتخاب قطعه از انبار...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.code} — {p.name} (موجودی فعلی: {p.stock})</option>
                ))}
              </select>
            </div>
            <button type="button" onClick={addLine} className={btnSecondary}>
              <Plus className="w-4 h-4" />
              افزودن ردیف
            </button>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 px-3 text-right">قطعه</th>
                  <th className="py-2 px-2 text-center w-24">تعداد</th>
                  <th className="py-2 px-2 text-left w-36">قیمت خرید واحد</th>
                  <th className="py-2 px-2 text-left w-32">جمع</th>
                  <th className="py-2 px-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lines.length === 0 ? (
                  <tr><td colSpan={5} className="py-6 text-center text-slate-400">قطعه‌ای انتخاب نشده است</td></tr>
                ) : (
                  lines.map((l, i) => (
                    <tr key={l.productId}>
                      <td className="py-2 px-3 font-medium">{l.name}</td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={1}
                          value={l.quantity}
                          onChange={(e) => setLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, quantity: Math.max(1, Number(e.target.value)) } : x)))}
                          className="w-full px-2 py-1 text-center tabular-nums border border-slate-300 rounded"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          value={l.buyPrice}
                          onChange={(e) => setLines((prev) => prev.map((x, idx) => (idx === i ? { ...x, buyPrice: Math.max(0, parseSafeNum(e.target.value)) } : x)))}
                          className="w-full px-2 py-1 text-left tabular-nums border border-slate-300 rounded"
                        />
                      </td>
                      <td className="py-2 px-2 text-left font-semibold tabular-nums">{formatMoney(l.quantity * l.buyPrice)}</td>
                      <td className="py-2 px-2 text-center">
                        <button onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-red-600 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className={labelCls}>هزینه حمل و باربری ({currency})</label>
              <input value={shippingCost} onChange={(e) => setShippingCost(e.target.value)} className={`${inputCls} tabular-nums`} />
            </div>
            <div>
              <label className={labelCls}>تخفیف خرید ({currency})</label>
              <input value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} className={`${inputCls} tabular-nums`} />
            </div>
            <div>
              <label className={labelCls}>روش پرداخت</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className={inputCls}>
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>پرداخت‌شده الان</label>
              <input
                disabled={paymentMethod === 'نسیه'}
                value={paymentMethod === 'نسیه' ? '0' : paidInput}
                onChange={(e) => setPaidInput(e.target.value)}
                placeholder={String(totalAmount)}
                className={`${inputCls} tabular-nums disabled:bg-slate-100`}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>توضیحات</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
          </div>
        </div>
      </Modal>

      {/* Supplier Modal */}
      <Modal
        open={supModal}
        onClose={() => setSupModal(false)}
        title="افزودن تأمین‌کننده جدید"
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setSupModal(false)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSaveSupplier} className={btnPrimary}>ثبت تأمین‌کننده</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className={labelCls}>نام شرکت / بنکدار *</label>
            <input value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>نام رابط</label>
            <input value={supForm.contactName} onChange={(e) => setSupForm({ ...supForm, contactName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>شماره تماس</label>
            <input value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>آدرس</label>
            <input value={supForm.address} onChange={(e) => setSupForm({ ...supForm, address: e.target.value })} className={inputCls} />
          </div>
        </div>
      </Modal>

      {/* Pay Supplier Modal */}
      <Modal
        open={Boolean(paySupTarget)}
        onClose={() => setPaySupTarget(null)}
        title={`ثبت پرداخت به ${paySupTarget?.name || ''}`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button onClick={() => setPaySupTarget(null)} className={btnSecondary}>انصراف</button>
            <button onClick={handlePaySupplier} className={btnPrimary}>ثبت پرداخت</button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className={labelCls}>مبلغ پرداختی ({currency})</label>
            <input value={paySupAmount} onChange={(e) => setPaySupAmount(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>تاریخ (شمسی)</label>
              <JalaliDateInput value={paySupDate} onChange={setPaySupDate} />
            </div>
            <div>
              <label className={labelCls}>روش پرداخت</label>
              <select value={paySupMethod} onChange={(e) => setPaySupMethod(e.target.value as SimplePaymentMethod)} className={inputCls}>
                {SIMPLE_PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>توضیحات</label>
            <input value={paySupNotes} onChange={(e) => setPaySupNotes(e.target.value)} className={inputCls} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف فاکتور خرید"
        description={`آیا از حذف فاکتور خرید ${deleteTarget?.invoiceNumber || ''} مطمئن هستید؟ موجودی قطعات اضافه شده از انبار کسر می‌شود.`}
        confirmLabel="حذف فاکتور خرید"
        danger
        loading={deleting}
      />
    </div>
  );
}
