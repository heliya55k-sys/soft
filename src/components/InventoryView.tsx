import { useMemo, useRef, useState } from 'react';
import { Plus, Search, Download, Pencil, Trash2, ScanBarcode } from 'lucide-react';
import type { Product } from '../types';
import { PRODUCT_CATEGORIES, PRODUCT_UNITS } from '../types';
import type { ProductInput } from '../services/db';
import {
  exportToCSV,
  formatMoney,
  formatNumber,
  formatPercent,
  parseSafeNum,
  todayISO,
  toEnglishDigits,
} from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, labelCls, Modal, MoneyInput } from './ui/CommonUI';

interface InventoryViewProps {
  currency: string;
  products: Product[];
  onCreate: (input: ProductInput) => Promise<void>;
  onUpdate: (id: string, input: ProductInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_FORM: ProductInput = {
  code: '',
  barcode: '',
  name: '',
  category: PRODUCT_CATEGORIES[0],
  brand: '',
  carModel: '',
  shelf: '',
  unit: 'عدد',
  stock: 0,
  minStock: 3,
  avgBuyPrice: 0,
  salePrice: 0,
  notes: '',
};

export function InventoryView({ currency, products, onCreate, onUpdate, onDelete }: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [scanNotice, setScanNotice] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = toEnglishDigits(search).trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (onlyLowStock && p.stock > p.minStock) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        toEnglishDigits(p.barcode || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.carModel || '').toLowerCase().includes(q) ||
        (p.shelf || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, onlyLowStock]);

  const stats = useMemo(() => {
    const totalCostValue = products.reduce((a, p) => a + p.stock * p.avgBuyPrice, 0);
    const totalSaleValue = products.reduce((a, p) => a + p.stock * p.salePrice, 0);
    const lowCount = products.filter((p) => p.stock <= p.minStock).length;
    return { totalCostValue, totalSaleValue, potentialProfit: totalSaleValue - totalCostValue, lowCount };
  }, [products]);

  const openNew = (prefillBarcode = '') => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, barcode: prefillBarcode, code: prefillBarcode });
    setFormError('');
    setModalOpen(true);
    if (prefillBarcode) {
      setTimeout(() => nameInputRef.current?.focus(), 60);
    }
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      code: p.code,
      barcode: p.barcode || '',
      name: p.name,
      category: p.category,
      brand: p.brand || '',
      carModel: p.carModel || '',
      shelf: p.shelf || '',
      unit: p.unit,
      stock: p.stock,
      minStock: p.minStock,
      avgBuyPrice: p.avgBuyPrice,
      salePrice: p.salePrice,
      notes: p.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleBarcodeEnter = () => {
    const raw = toEnglishDigits(search).trim();
    if (!raw) return;
    const norm = raw.toLowerCase();
    const exact =
      products.find((p) => toEnglishDigits(p.barcode || '').trim().toLowerCase() === norm && (p.barcode || '').trim() !== '') ||
      products.find((p) => p.code.trim().toLowerCase() === norm);
    if (exact) {
      setScanNotice(`کالا پیدا شد: ${exact.name}`);
      setSearch('');
      openEdit(exact);
    } else {
      setScanNotice(`بارکد «${raw}» ثبت نشده است؛ فرم افزودن قطعه جدید باز شد.`);
      setSearch('');
      openNew(raw);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setFormError('نام قطعه الزامی است.');
      return;
    }
    if (!form.code.trim()) {
      setFormError('کد فنی / کد کالا الزامی است.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await onUpdate(editing.id, form);
      } else {
        await onCreate(form);
      }
      setModalOpen(false);
    } catch {
      setFormError('ذخیره کالا با خطا مواجه شد.');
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

  const handleExport = () => {
    exportToCSV(
      `inventory-${todayISO()}.csv`,
      ['کد فنی', 'بارکد', 'نام قطعه', 'دسته‌بندی', 'برند', 'خودروی سازگار', 'قفسه', 'موجودی', 'حداقل', 'واحد', 'قیمت خرید میانگین', 'قیمت فروش', 'ارزش خرید موجودی'],
      filtered.map((p) => [
        p.code,
        p.barcode || '',
        p.name,
        p.category,
        p.brand || '',
        p.carModel || '',
        p.shelf || '',
        p.stock,
        p.minStock,
        p.unit,
        p.avgBuyPrice,
        p.salePrice,
        p.stock * p.avgBuyPrice,
      ]),
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">انبار و مدیریت قطعات</h1>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {formatNumber(products.length)} قلم کالا
            <span className="mx-2" aria-hidden="true">·</span>
            کمبود موجودی: {formatNumber(stats.lowCount)} مورد
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={handleExport} className={btnSecondary} disabled={filtered.length === 0}>
            <Download className="w-4 h-4" />
            خروجی اکسل
          </button>
          <button onClick={() => openNew()} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            افزودن قطعه جدید
          </button>
        </div>
      </div>

      {/* Valuation Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">ارزش موجودی انبار (به قیمت خرید)</div>
          <div className="text-lg font-bold text-slate-900 tabular-nums">{formatMoney(stats.totalCostValue, currency)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">ارزش فروش موجودی فعلی</div>
          <div className="text-lg font-bold text-slate-900 tabular-nums">{formatMoney(stats.totalSaleValue, currency)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500 mb-1">سود ناخالص بالقوه انبار</div>
          <div className="text-lg font-bold text-emerald-700 tabular-nums">{formatMoney(stats.potentialProfit, currency)}</div>
        </div>
      </div>

      {/* Filters & Barcode Lookup */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[260px] relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setScanNotice('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleBarcodeEnter();
                }
              }}
              placeholder="اسکن بارکدخوان (Enter) یا جستجوی نام، کد فنی، برند، خودرو، قفسه..."
              className={`${inputCls} pr-9 border-blue-300 focus:border-blue-600`}
            />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={`${inputCls} w-auto min-w-[180px]`}>
            <option value="all">همه دسته‌بندی‌ها</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            onClick={() => setOnlyLowStock((v) => !v)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
              onlyLowStock
                ? 'bg-red-50 border-red-300 text-red-700'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            فقط کمبود موجودی ({formatNumber(stats.lowCount)})
          </button>
        </div>
        {scanNotice && (
          <div className="flex items-center gap-1.5 text-xs text-blue-700 font-medium">
            <ScanBarcode className="w-3.5 h-3.5" />
            {scanNotice}
          </div>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="قطعه‌ای یافت نشد"
          description="قطعات لوازم یدکی خود را همراه با کد فنی، بارکد، خودروی سازگار، قفسه و قیمت خرید و فروش ثبت کنید."
          actionLabel="افزودن اولین قطعه"
          onAction={() => openNew()}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 px-4 text-right font-medium">نام قطعه / مشخصات</th>
                  <th className="py-3 px-3 text-right font-medium">کد / قفسه</th>
                  <th className="py-3 px-3 text-right font-medium">دسته‌بندی</th>
                  <th className="py-3 px-3 text-left font-medium">موجودی</th>
                  <th className="py-3 px-3 text-left font-medium">خرید میانگین</th>
                  <th className="py-3 px-3 text-left font-medium">قیمت فروش</th>
                  <th className="py-3 px-3 text-left font-medium">حاشیه سود</th>
                  <th className="py-3 px-4 text-center font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => {
                  const low = p.stock <= p.minStock;
                  const unitProfit = p.salePrice - p.avgBuyPrice;
                  const margin = p.salePrice > 0 ? (unitProfit / p.salePrice) * 100 : 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <div className="text-xs font-semibold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {[p.brand, p.carModel].filter(Boolean).join(' · ') || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono text-xs text-slate-900">{p.code}</div>
                        {p.barcode && <div className="font-mono text-[11px] text-blue-700 mt-0.5">{p.barcode}</div>}
                        {p.shelf && <div className="text-[11px] text-slate-500 mt-0.5">قفسه {p.shelf}</div>}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600">{p.category}</td>
                      <td className="py-3 px-3 text-left tabular-nums text-xs whitespace-nowrap">
                        <div className={low ? 'font-bold text-red-700' : 'font-semibold text-slate-900'}>
                          {formatNumber(p.stock)} {p.unit}
                        </div>
                        {low && <div className="text-[11px] text-red-600">کمبود موجودی</div>}
                      </td>
                      <td className="py-3 px-3 text-left tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {formatMoney(p.avgBuyPrice)}
                      </td>
                      <td className="py-3 px-3 text-left tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {formatMoney(p.salePrice)}
                      </td>
                      <td className="py-3 px-3 text-left tabular-nums text-xs whitespace-nowrap">
                        <div className={unitProfit >= 0 ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                          {formatPercent(margin)}
                        </div>
                        <div className="text-[11px] text-slate-500">{formatMoney(unitProfit)}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openEdit(p)} title="ویرایش" className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(p)} title="حذف" className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer">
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

      {/* Product Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'ویرایش مشخصات قطعه' : 'افزودن قطعه جدید به انبار'}
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>انصراف</button>
            <button onClick={handleSave} disabled={saving} className={btnPrimary}>
              {saving ? 'در حال ذخیره...' : editing ? 'ذخیره تغییرات' : 'ثبت قطعه'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>نام قطعه *</label>
              <input ref={nameInputRef} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثلاً لنت ترمز جلو پژو ۴۰۵" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>کد فنی *</label>
              <input ref={codeInputRef} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="BP-405" className={`${inputCls} font-mono`} />
            </div>
          </div>

          <div>
            <label className={labelCls}>بارکد کالا (اسکن با بارکدخوان — اختیاری)</label>
            <input
              value={form.barcode || ''}
              onChange={(e) => setForm({ ...form, barcode: toEnglishDigits(e.target.value) })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (!form.code.trim()) codeInputRef.current?.focus();
                  else nameInputRef.current?.focus();
                }
              }}
              placeholder="مکان‌نما را اینجا بگذارید و بارکد را اسکن کنید..."
              className={`${inputCls} font-mono border-blue-300 bg-blue-50/40`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>دسته‌بندی</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
                {PRODUCT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>برند / سازنده</label>
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="مثلاً تکستار، والئو" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>محل قفسه</label>
              <input value={form.shelf} onChange={(e) => setForm({ ...form, shelf: e.target.value })} placeholder="مثلاً A-12" className={inputCls} />
            </div>
          </div>

          <div>
            <label className={labelCls}>خودروهای سازگار</label>
            <input value={form.carModel} onChange={(e) => setForm({ ...form, carModel: e.target.value })} placeholder="مثلاً پژو ۴۰۵، پارس، سمند، تیبا، دنا..." className={inputCls} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>قیمت خرید ({currency})</label>
              <MoneyInput
                value={form.avgBuyPrice}
                currency={currency}
                onChange={(n) => setForm({ ...form, avgBuyPrice: n })}
              />
            </div>
            <div>
              <label className={labelCls}>قیمت فروش ({currency})</label>
              <MoneyInput
                value={form.salePrice}
                currency={currency}
                onChange={(n) => setForm({ ...form, salePrice: n })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>واحد</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputCls}>
                {PRODUCT_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>موجودی فعلی</label>
              <input type="text" dir="ltr" value={form.stock || ''} placeholder="0" onChange={(e) => setForm({ ...form, stock: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums text-left font-semibold`} />
            </div>
            <div>
              <label className={labelCls}>حداقل هشدار</label>
              <input type="text" dir="ltr" value={form.minStock || ''} placeholder="3" onChange={(e) => setForm({ ...form, minStock: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums text-left font-semibold`} />
            </div>
          </div>

          <div>
            <label className={labelCls}>توضیحات</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls} />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="حذف قطعه از انبار"
        description={`آیا از حذف قطعه «${deleteTarget?.name || ''}» مطمئن هستید؟ این عمل قابل بازگشت نیست.`}
        confirmLabel="حذف قطعه"
        danger
        loading={deleting}
      />
    </div>
  );
}
