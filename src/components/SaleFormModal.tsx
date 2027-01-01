import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, Search, UserPlus, ScanBarcode } from 'lucide-react';
import type {
  CommissionType,
  Customer,
  PaymentMethod,
  Product,
  Referrer,
  SaleCommissionType,
  SaleItem,
} from '../types';
import { PAYMENT_METHODS, REFERRER_ROLES } from '../types';
import {
  calculateCommission,
  formatInputNumber,
  formatMoney,
  formatNumber,
  formatPercent,
  nextInvoiceNumber,
  numberToPersianWords,
  parseSafeNum,
  todayISO,
  toEnglishDigits,
} from '../utils/format';
import type { CreateSaleInput } from '../services/db';
import { btnPrimary, btnSecondary, inputCls, JalaliDateInput, labelCls, Modal, MoneyInput } from './ui/CommonUI';

interface SaleFormModalProps {
  open: boolean;
  onClose: () => void;
  currency: string;
  defaultTaxPercent: number;
  existingSaleNumbers: string[];
  products: Product[];
  customers: Customer[];
  referrers: Referrer[];
  onSaveSale: (input: CreateSaleInput) => Promise<void>;
  onQuickAddReferrer: (input: {
    name: string;
    role: string;
    phone: string;
    commissionType: CommissionType;
    commissionValue: number;
  }) => Promise<string>;
  onQuickAddCustomer: (input: { name: string; phone: string; carInfo: string }) => Promise<string>;
}

interface DraftLine {
  productId: string;
  code: string;
  name: string;
  unit: string;
  maxStock: number;
  quantity: number;
  buyPrice: number;
  salePrice: number;
  discount: number;
}

export function SaleFormModal({
  open,
  onClose,
  currency,
  defaultTaxPercent,
  existingSaleNumbers,
  products,
  customers,
  referrers,
  onSaveSale,
  onQuickAddReferrer,
  onQuickAddCustomer,
}: SaleFormModalProps) {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(todayISO());
  const [productQuery, setProductQuery] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [scanFeedback, setScanFeedback] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(null);
  const barcodeRef = useRef<HTMLInputElement>(null);
  const [lines, setLines] = useState<DraftLine[]>([]);

  // Customer
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('مشتری حضوری');
  const [customerPhone, setCustomerPhone] = useState('');
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustCar, setNewCustCar] = useState('');

  // Referrer (معرف)
  const [referrerId, setReferrerId] = useState('');
  const [referrerNote, setReferrerNote] = useState('');
  const [commissionType, setCommissionType] = useState<SaleCommissionType>('none');
  const [commissionValue, setCommissionValue] = useState(0);
  const [showReferrerOnPrint, setShowReferrerOnPrint] = useState(false);
  const [showReferrerDetails, setShowReferrerDetails] = useState(false);
  const [showAddReferrer, setShowAddReferrer] = useState(false);
  const [newRefName, setNewRefName] = useState('');
  const [newRefRole, setNewRefRole] = useState<string>(REFERRER_ROLES[0]);
  const [newRefPhone, setNewRefPhone] = useState('');
  const [newRefCommType, setNewRefCommType] = useState<CommissionType>('percent_sales');
  const [newRefCommVal, setNewRefCommVal] = useState('5');

  // Totals & Payment
  const [invoiceDiscount, setInvoiceDiscount] = useState('0');
  const [taxPercent, setTaxPercent] = useState(String(defaultTaxPercent));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('کارتخوان');
  const [paidInput, setPaidInput] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setInvoiceNumber(nextInvoiceNumber('F', existingSaleNumbers));
      setDate(todayISO());
      setProductQuery('');
      setBarcodeInput('');
      setScanFeedback(null);
      setLines([]);
      setCustomerId('');
      setCustomerName('مشتری حضوری');
      setCustomerPhone('');
      setReferrerId('');
      setReferrerNote('');
      setCommissionType('none');
      setCommissionValue(0);
      setShowReferrerOnPrint(false);
      setShowReferrerDetails(false);
      setInvoiceDiscount('0');
      setTaxPercent(String(defaultTaxPercent));
      setPaymentMethod('کارتخوان');
      setPaidInput('');
      setNotes('');
      setError('');
      setShowAddReferrer(false);
      setShowAddCustomer(false);
      setTimeout(() => barcodeRef.current?.focus(), 60);
    }
  }, [open, existingSaleNumbers, defaultTaxPercent]);

  const matchingProducts = useMemo(() => {
    const q = toEnglishDigits(productQuery).trim().toLowerCase();
    const list = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.code.toLowerCase().includes(q) ||
            toEnglishDigits(p.barcode || '').toLowerCase().includes(q) ||
            (p.carModel || '').toLowerCase().includes(q) ||
            (p.brand || '').toLowerCase().includes(q),
        )
      : products.slice(0, 8);
    return list.slice(0, 12);
  }, [products, productQuery]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === customerId) || null,
    [customers, customerId],
  );

  const selectedReferrer = useMemo(
    () => referrers.find((r) => r.id === referrerId) || null,
    [referrers, referrerId],
  );

  const handleSelectReferrer = (id: string) => {
    setReferrerId(id);
    const ref = referrers.find((r) => r.id === id);
    if (ref) {
      setCommissionType(ref.commissionType);
      setCommissionValue(ref.commissionValue);
    } else {
      setCommissionType('none');
      setCommissionValue(0);
      setReferrerNote('');
      setShowReferrerDetails(false);
    }
  };

  const handleSelectCustomer = (id: string) => {
    setCustomerId(id);
    const cust = customers.find((c) => c.id === id);
    if (cust) {
      setCustomerName(cust.name);
      setCustomerPhone(cust.phone || '');
    } else {
      setCustomerName('مشتری حضوری');
      setCustomerPhone('');
    }
  };

  const addProduct = (product: Product, fromScanner = false) => {
    const existing = lines.find((l) => l.productId === product.id);
    const currentQty = existing ? existing.quantity : 0;
    if (currentQty + 1 > product.stock) {
      if (fromScanner) {
        setScanFeedback({
          type: 'warn',
          text: `موجودی «${product.name}» کافی نیست (موجودی: ${formatNumber(product.stock)} ${product.unit}).`,
        });
      } else {
        setError(`موجودی «${product.name}» کافی نیست (موجودی فعلی: ${formatNumber(product.stock)} ${product.unit}).`);
      }
      return;
    }
    const nextQty = currentQty + 1;
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.productId === product.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          code: product.code,
          name: product.name,
          unit: product.unit,
          maxStock: product.stock,
          quantity: 1,
          buyPrice: product.avgBuyPrice,
          salePrice: product.salePrice,
          discount: 0,
        },
      ];
    });
    if (fromScanner) {
      setScanFeedback({
        type: 'ok',
        text: `افزوده شد: ${product.name} (تعداد در فاکتور: ${formatNumber(nextQty)} ${product.unit})`,
      });
    }
    setProductQuery('');
    setError('');
  };

  const handleBarcodeScan = () => {
    const code = toEnglishDigits(barcodeInput).trim().toLowerCase();
    if (!code) return;
    setBarcodeInput('');
    const found =
      products.find((p) => toEnglishDigits(p.barcode || '').trim().toLowerCase() === code && (p.barcode || '').trim() !== '') ||
      products.find((p) => p.code.trim().toLowerCase() === code);
    if (!found) {
      setScanFeedback({ type: 'err', text: `قطعه با بارکد / کد «${code}» در انبار پیدا نشد.` });
      barcodeRef.current?.focus();
      return;
    }
    addProduct(found, true);
    barcodeRef.current?.focus();
  };

  const updateLine = (index: number, patch: Partial<DraftLine>) => {
    setLines((prev) =>
      prev.map((l, i) => {
        if (i !== index) return l;
        if (patch.quantity !== undefined && patch.quantity > l.maxStock) {
          setError(`موجودی «${l.name}» حداکثر ${formatNumber(l.maxStock)} ${l.unit} است.`);
          return { ...l, ...patch, quantity: l.maxStock };
        }
        if (patch.quantity !== undefined) {
          setError('');
        }
        return { ...l, ...patch };
      }),
    );
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  const totals = useMemo(() => {
    const subtotal = lines.reduce((sum, l) => sum + Math.max(0, l.quantity * l.salePrice), 0);
    const lineDiscounts = lines.reduce((sum, l) => sum + Math.max(0, l.discount), 0);
    const extraDiscount = Math.max(0, parseSafeNum(invoiceDiscount));
    const totalDiscount = lineDiscounts + extraDiscount;
    const netBeforeTax = Math.max(0, subtotal - totalDiscount);
    const taxPct = Math.min(100, Math.max(0, parseSafeNum(taxPercent)));
    const taxAmount = Math.round((netBeforeTax * taxPct) / 100);
    const totalAmount = netBeforeTax + taxAmount;
    const totalCost = lines.reduce((sum, l) => sum + Math.max(0, l.quantity * l.buyPrice), 0);
    const grossProfit = netBeforeTax - totalCost;
    const commissionAmount = selectedReferrer
      ? calculateCommission(commissionType, commissionValue, netBeforeTax, grossProfit)
      : 0;
    const netProfit = grossProfit - commissionAmount;
    const margin = netBeforeTax > 0 ? (netProfit / netBeforeTax) * 100 : 0;

    return {
      subtotal,
      totalDiscount,
      netBeforeTax,
      taxPct,
      taxAmount,
      totalAmount,
      totalCost,
      grossProfit,
      commissionAmount,
      netProfit,
      margin,
    };
  }, [lines, invoiceDiscount, taxPercent, selectedReferrer, commissionType, commissionValue]);

  const effectivePaid = useMemo(() => {
    if (paymentMethod === 'نسیه') return 0;
    if (paidInput === '') return totals.totalAmount;
    return Math.min(totals.totalAmount, Math.max(0, parseSafeNum(paidInput)));
  }, [paymentMethod, paidInput, totals.totalAmount]);

  const remaining = Math.max(0, totals.totalAmount - effectivePaid);

  const handleQuickCreateReferrer = async () => {
    if (!newRefName.trim()) {
      setError('لطفاً نام معرف را وارد کنید.');
      return;
    }
    const id = await onQuickAddReferrer({
      name: newRefName.trim(),
      role: newRefRole,
      phone: newRefPhone.trim(),
      commissionType: newRefCommType,
      commissionValue: Math.max(0, parseSafeNum(newRefCommVal)),
    });
    setReferrerId(id);
    setCommissionType(newRefCommType);
    setCommissionValue(Math.max(0, parseSafeNum(newRefCommVal)));
    setNewRefName('');
    setNewRefPhone('');
    setShowAddReferrer(false);
    setError('');
  };

  const handleQuickCreateCustomer = async () => {
    if (!newCustName.trim()) {
      setError('لطفاً نام مشتری را وارد کنید.');
      return;
    }
    const id = await onQuickAddCustomer({
      name: newCustName.trim(),
      phone: newCustPhone.trim(),
      carInfo: newCustCar.trim(),
    });
    setCustomerId(id);
    setCustomerName(newCustName.trim());
    setCustomerPhone(newCustPhone.trim());
    setNewCustName('');
    setNewCustPhone('');
    setNewCustCar('');
    setShowAddCustomer(false);
    setError('');
  };

  const handleSubmit = async () => {
    if (lines.length === 0) {
      setError('لطفاً حداقل یک قطعه به فاکتور اضافه کنید.');
      return;
    }
    if (remaining > 0 && !selectedCustomer) {
      setError('برای فروش نسیه یا پرداخت جزئی، لطفاً یک مشتری ثبت‌شده انتخاب کنید (یا با دکمه «+ مشتری جدید» اضافه کنید).');
      return;
    }
    for (const l of lines) {
      if (l.quantity <= 0) {
        setError(`تعداد کالای «${l.name}» باید بیشتر از صفر باشد.`);
        return;
      }
      if (l.quantity > l.maxStock) {
        setError(`موجودی «${l.name}» کافی نیست (موجودی فعلی: ${formatNumber(l.maxStock)} ${l.unit}).`);
        return;
      }
    }

    const saleItems: SaleItem[] = lines.map((l) => {
      const lineTotal = Math.max(0, l.quantity * l.salePrice - l.discount);
      const lineCost = Math.max(0, l.quantity * l.buyPrice);
      return {
        productId: l.productId,
        code: l.code,
        name: l.name,
        unit: l.unit,
        quantity: l.quantity,
        buyPrice: l.buyPrice,
        salePrice: l.salePrice,
        discount: l.discount,
        lineTotal,
        lineProfit: lineTotal - lineCost,
      };
    });

    setSaving(true);
    setError('');
    try {
      await onSaveSale({
        invoiceNumber,
        date,
        customer: selectedCustomer,
        customerName: customerName.trim() || 'مشتری حضوری',
        customerPhone: customerPhone.trim(),
        referrer: selectedReferrer,
        referrerNote: referrerNote.trim(),
        commissionType: selectedReferrer ? commissionType : 'none',
        commissionValue: selectedReferrer ? commissionValue : 0,
        commissionAmount: totals.commissionAmount,
        showReferrerOnPrint,
        items: saleItems,
        subtotal: totals.subtotal,
        discountAmount: totals.totalDiscount,
        taxPercent: totals.taxPct,
        taxAmount: totals.taxAmount,
        totalAmount: totals.totalAmount,
        totalCost: totals.totalCost,
        grossProfit: totals.grossProfit,
        netProfit: totals.netProfit,
        paidAmount: effectivePaid,
        paymentMethod,
        notes: notes.trim(),
      });
      onClose();
    } catch {
      setError('ثبت فاکتور با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ثبت فاکتور فروش جدید"
      subtitle={`شماره فاکتور: ${invoiceNumber} · میانبر بستن: Esc`}
      maxWidthClass="max-w-5xl"
      footer={
        <div className="flex flex-wrap items-center justify-between w-full gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
            <span className="text-slate-600">
              سود ناخالص: <strong className="text-slate-900">{formatMoney(totals.grossProfit, currency)}</strong>
            </span>
            {totals.commissionAmount > 0 && (
              <span className="text-amber-700">
                پورسانت معرف: <strong>−{formatMoney(totals.commissionAmount, currency)}</strong>
              </span>
            )}
            <span className={totals.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}>
              {totals.netProfit >= 0 ? 'سود خالص فاکتور:' : 'زیان فاکتور:'}{' '}
              <strong className="text-sm">{formatMoney(totals.netProfit, currency)}</strong> ({formatPercent(totals.margin)})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className={btnSecondary}>انصراف</button>
            <button onClick={handleSubmit} disabled={saving} className={btnPrimary}>
              {saving ? 'در حال ثبت...' : `ثبت فاکتور (${formatMoney(totals.totalAmount, currency)})`}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        {/* Top Meta Grid: Customer + Date + Referrer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Date & Invoice */}
          <div>
            <label className={labelCls}>تاریخ فاکتور (شمسی)</label>
            <JalaliDateInput value={date} onChange={setDate} />
          </div>

          {/* Customer */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-700">خریدار / مشتری</label>
              <button
                type="button"
                onClick={() => setShowAddCustomer((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                مشتری جدید
              </button>
            </div>
            <select value={customerId} onChange={(e) => handleSelectCustomer(e.target.value)} className={inputCls}>
              <option value="">مشتری حضوری (نقدی)</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.phone ? `— ${c.phone}` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Referrer Selection (معرف) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-700">معرف (اختیاری)</label>
              <button
                type="button"
                onClick={() => setShowAddReferrer((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                معرف جدید
              </button>
            </div>
            <select
              value={referrerId}
              onChange={(e) => handleSelectReferrer(e.target.value)}
              className={inputCls}
            >
              <option value="">بدون معرف</option>
              {referrers.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Inline Quick-Add Customer */}
        {showAddCustomer && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className={labelCls}>نام مشتری *</label>
              <input value={newCustName} onChange={(e) => setNewCustName(e.target.value)} placeholder="مثلاً آقای احمدی" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>شماره تماس</label>
              <input value={newCustPhone} onChange={(e) => setNewCustPhone(e.target.value)} placeholder="0912..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>خودرو</label>
              <input value={newCustCar} onChange={(e) => setNewCustCar(e.target.value)} placeholder="پژو ۲۰۶ تیپ ۵" className={inputCls} />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={handleQuickCreateCustomer} className={`${btnPrimary} flex-1`}>ذخیره</button>
              <button type="button" onClick={() => setShowAddCustomer(false)} className={btnSecondary}>لغو</button>
            </div>
          </div>
        )}

        {/* Inline Quick-Add Referrer */}
        {showAddReferrer && (
          <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-4 space-y-3">
            <div className="text-xs font-semibold text-blue-900">افزودن سریع معرف جدید (مکانیک / برق‌کار / بازاریاب)</div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className={labelCls}>نام معرف *</label>
                <input value={newRefName} onChange={(e) => setNewRefName(e.target.value)} placeholder="مثلاً استاد رضا" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>شغل / سمت</label>
                <select value={newRefRole} onChange={(e) => setNewRefRole(e.target.value)} className={inputCls}>
                  {REFERRER_ROLES.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>شماره تماس</label>
                <input value={newRefPhone} onChange={(e) => setNewRefPhone(e.target.value)} placeholder="0912..." className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>نوع پورسانت</label>
                <select
                  value={newRefCommType}
                  onChange={(e) => setNewRefCommType(e.target.value as CommissionType)}
                  className={inputCls}
                >
                  <option value="percent_sales">درصدی از فروش</option>
                  <option value="percent_profit">درصدی از سود</option>
                  <option value="fixed">مبلغ ثابت ({currency})</option>
                </select>
              </div>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className={labelCls}>مقدار</label>
                  <input value={newRefCommVal} onChange={(e) => setNewRefCommVal(e.target.value)} className={`${inputCls} tabular-nums`} />
                </div>
                <button type="button" onClick={handleQuickCreateReferrer} className={btnPrimary}>ثبت</button>
              </div>
            </div>
          </div>
        )}

        {/* Active Referrer Commission Details (Collapsed by default) */}
        {selectedReferrer && (
          <div className="space-y-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showReferrerDetails}
                onChange={(e) => setShowReferrerDetails(e.target.checked)}
                className="rounded border-slate-300 text-blue-700"
              />
              ثبت پورسانت / یادداشت معرف
              {!showReferrerDetails && totals.commissionAmount > 0 && (
                <span className="text-amber-700 tabular-nums">({formatMoney(totals.commissionAmount, currency)})</span>
              )}
            </label>
            {showReferrerDetails && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className={labelCls}>نحوه محاسبه پورسانت</label>
              <select
                value={commissionType}
                onChange={(e) => setCommissionType(e.target.value as SaleCommissionType)}
                className={inputCls}
              >
                <option value="none">بدون پورسانت (فقط ثبت نام معرف)</option>
                <option value="percent_sales">درصدی از مبلغ فروش</option>
                <option value="percent_profit">درصدی از سود ناخالص</option>
                <option value="fixed">مبلغ ثابت ({currency})</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>
                {commissionType === 'fixed' ? `مبلغ پورسانت (${currency})` : 'درصد پورسانت (٪)'}
              </label>
              <input
                type="text"
                disabled={commissionType === 'none'}
                value={commissionValue}
                onChange={(e) => setCommissionValue(Math.max(0, parseSafeNum(e.target.value)))}
                className={`${inputCls} tabular-nums disabled:bg-slate-100`}
              />
            </div>
            <div>
              <label className={labelCls}>یادداشت معرفی</label>
              <input
                value={referrerNote}
                onChange={(e) => setReferrerNote(e.target.value)}
                placeholder="مثلاً معرفی جهت سرویس دوره"
                className={inputCls}
              />
            </div>
            <div className="flex flex-col justify-between gap-2 pb-1">
              <div className="text-xs tabular-nums text-slate-700">
                سهم پورسانت: <strong className="text-amber-700">{formatMoney(totals.commissionAmount, currency)}</strong>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showReferrerOnPrint}
                  onChange={(e) => setShowReferrerOnPrint(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                نمایش روی چاپ فاکتور
              </label>
            </div>
              </div>
            )}
          </div>
        )}

        {/* Barcode Scanner & Product Search Picker */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 shrink-0">
                <ScanBarcode className="w-4 h-4 text-blue-700" />
                اسکن با بارکدخوان:
              </div>
              <input
                ref={barcodeRef}
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleBarcodeScan();
                  }
                }}
                placeholder="بارکد را اسکن کنید یا کد فنی را وارد کرده و Enter بزنید..."
                className="flex-1 min-w-[220px] px-3 py-1.5 text-xs font-mono bg-white border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <button type="button" onClick={handleBarcodeScan} className={`${btnSecondary} py-1.5 px-3 text-xs`}>
                افزودن با بارکد
              </button>
            </div>
            {scanFeedback && (
              <div
                className={`text-xs font-medium ${
                  scanFeedback.type === 'ok'
                    ? 'text-emerald-700'
                    : scanFeedback.type === 'warn'
                      ? 'text-amber-700'
                      : 'text-red-700'
                }`}
              >
                {scanFeedback.text}
              </div>
            )}
          </div>

          <div>
            <label className={labelCls}>جستجوی دستی قطعه (نام قطعه، بارکد، کد فنی، برند یا مدل خودرو)</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="مثلاً لنت پژو ۴۰۵ یا BP-405 یا بارکد..."
                className={`${inputCls} pr-9`}
              />
            </div>
          </div>
          {products.length === 0 ? (
            <div className="text-xs text-amber-700 mt-2">
              انبار شما خالی است. ابتدا از بخش «انبار و کالاها» قطعات خود را ثبت کنید.
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {matchingProducts.map((p) => {
                const out = p.stock <= 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={out}
                    onClick={() => addProduct(p)}
                    className={`text-right p-2.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      out
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-white border-slate-200 hover:border-blue-500 hover:bg-blue-50/40'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">{p.name}</div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 tabular-nums">
                      <span>{p.code}</span>
                      <span className={p.stock <= p.minStock ? 'text-red-700 font-medium' : ''}>
                        موجودی: {formatNumber(p.stock)}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-blue-700 mt-1 tabular-nums">
                      {formatMoney(p.salePrice, currency)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart Lines */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 px-3 text-right font-medium">قطعه</th>
                <th className="py-2.5 px-2 text-center font-medium w-24">تعداد</th>
                <th className="py-2.5 px-2 text-left font-medium w-36">قیمت فروش</th>
                <th className="py-2.5 px-2 text-left font-medium w-32">تخفیف ردیف</th>
                <th className="py-2.5 px-2 text-left font-medium w-32">جمع ردیف</th>
                <th className="py-2.5 px-2 text-left font-medium w-28">سود ردیف</th>
                <th className="py-2.5 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lines.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                    هنوز قطعه‌ای به فاکتور اضافه نشده است. از کادر بالا قطعه را انتخاب کنید.
                  </td>
                </tr>
              ) : (
                lines.map((line, idx) => {
                  const lineTotal = Math.max(0, line.quantity * line.salePrice - line.discount);
                  const lineProfit = lineTotal - line.quantity * line.buyPrice;
                  return (
                    <tr key={`${line.productId}_${idx}`}>
                      <td className="py-2 px-3">
                        <div className="text-xs font-semibold text-slate-900">{line.name}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                          <span className="font-mono">{line.code}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          خرید میانگین: {formatMoney(line.buyPrice)}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          موجودی: {formatNumber(line.maxStock)}
                        </div>
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={1}
                          max={line.maxStock}
                          value={line.quantity}
                          onChange={(e) => updateLine(idx, { quantity: Math.max(0, Number(e.target.value)) })}
                          className="w-full px-2 py-1.5 text-xs text-center tabular-nums border border-slate-300 rounded-md"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          dir="ltr"
                          value={formatInputNumber(line.salePrice)}
                          onChange={(e) => updateLine(idx, { salePrice: Math.max(0, Math.round(parseSafeNum(e.target.value))) })}
                          className="w-full px-2 py-1.5 text-xs text-left tabular-nums font-semibold border border-slate-300 rounded-md"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          dir="ltr"
                          value={formatInputNumber(line.discount)}
                          placeholder="0"
                          onChange={(e) => updateLine(idx, { discount: Math.max(0, Math.round(parseSafeNum(e.target.value))) })}
                          className="w-full px-2 py-1.5 text-xs text-left tabular-nums border border-slate-300 rounded-md"
                        />
                      </td>
                      <td className="py-2 px-2 text-left text-xs font-semibold tabular-nums text-slate-900">
                        {formatMoney(lineTotal)}
                      </td>
                      <td className={`py-2 px-2 text-left text-xs font-medium tabular-nums ${lineProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                        {formatMoney(lineProfit)}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeLine(idx)}
                          aria-label="حذف ردیف"
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Summary & Payment Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>تخفیف کل فاکتور ({currency})</label>
                <MoneyInput
                  value={invoiceDiscount}
                  currency={currency}
                  onChange={(n) => setInvoiceDiscount(String(n))}
                />
              </div>
              <div>
                <label className={labelCls}>مالیات ارزش افزوده (٪)</label>
                <input
                  type="text"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>یادداشت فاکتور</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="توضیحات اختیاری درباره گارانتی، تعویض یا تسویه..."
                className={inputCls}
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>روش پرداخت</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className={inputCls}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>مبلغ دریافتی الان ({currency})</label>
                <MoneyInput
                  disabled={paymentMethod === 'نسیه'}
                  value={paymentMethod === 'نسیه' ? 0 : paidInput}
                  currency={currency}
                  placeholder={formatInputNumber(totals.totalAmount) || '0'}
                  onChange={(n) => setPaidInput(n > 0 ? String(n) : '')}
                />
              </div>
            </div>
            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span>جمع کل اقلام:</span>
                <span>{formatMoney(totals.subtotal, currency)}</span>
              </div>
              {totals.totalDiscount > 0 && (
                <div className="flex justify-between text-red-700">
                  <span>جمع تخفیفات:</span>
                  <span>−{formatMoney(totals.totalDiscount, currency)}</span>
                </div>
              )}
              {totals.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>مالیات ({formatNumber(totals.taxPct)}٪):</span>
                  <span>{formatMoney(totals.taxAmount, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-1">
                <span>جمع قابل پرداخت:</span>
                <span>{formatMoney(totals.totalAmount, currency)}</span>
              </div>
              {totals.totalAmount > 0 && (
                <div className="text-[11px] font-medium text-blue-700 leading-5">
                  به حروف: {numberToPersianWords(totals.totalAmount)} {currency}
                </div>
              )}
              <div className="flex justify-between text-xs pt-1">
                <span className="text-slate-600">مانده (بدهی مشتری):</span>
                <span className={remaining > 0 ? 'font-bold text-amber-700' : 'text-emerald-700'}>
                  {remaining > 0 ? formatMoney(remaining, currency) : 'تسویه‌شده'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
