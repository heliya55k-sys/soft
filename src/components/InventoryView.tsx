import { useMemo, useState } from 'react';
import { Plus, Search, Download, Pencil, Trash2 } from 'lucide-react';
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
} from '../utils/format';
import { btnPrimary, btnSecondary, ConfirmDialog, EmptyState, inputCls, labelCls, Modal } from './ui/CommonUI';

interface InventoryViewProps {
  currency: string;
  products: Product[];
  onCreate: (input: ProductInput) => Promise<void>;
  onUpdate: (id: string, input: ProductInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_FORM: ProductInput = {
  code: '',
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (onlyLowStock && p.stock > p.minStock) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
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

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      code: p.code,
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
      ['کد فنی', 'نام قطعه', 'دسته‌بندی', 'برند', 'خودروی سازگار', 'قفسه', 'موجودی', 'حداقل', 'واحد', 'قیمت خرید میانگین', 'قیمت فروش', 'ارزش خرید موجودی'],
      filtered.map((p) => [
        p.code,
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
          <button onClick={openNew} className={btnPrimary}>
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

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام قطعه، کد فنی، برند، خودروی سازگار یا قفسه..."
            className={`${inputCls} pr-9`}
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

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="قطعه‌ای یافت نشد"
          description="قطعات لوازم یدکی خود را همراه با کد فنی، خودروی سازگار، قفسه و قیمت خرید و فروش ثبت کنید."
          actionLabel="افزودن اولین قطعه"
          onAction={openNew}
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
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثلاً لنت ترمز جلو پژو ۴۰۵" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>کد فنی / بارکد *</label>
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="BP-405" className={`${inputCls} font-mono`} />
            </div>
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

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className={labelCls}>واحد</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputCls}>
                {PRODUCT_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>موجودی فعلی</label>
              <input type="text" value={form.stock} onChange={(e) => setForm({ ...form, stock: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums`} />
            </div>
            <div>
              <label className={labelCls}>حداقل هشدار</label>
              <input type="text" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums`} />
            </div>
            <div>
              <label className={labelCls}>قیمت خرید ({currency})</label>
              <input type="text" value={form.avgBuyPrice} onChange={(e) => setForm({ ...form, avgBuyPrice: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums`} />
            </div>
            <div>
              <label className={labelCls}>قیمت فروش ({currency})</label>
              <input type="text" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: Math.max(0, parseSafeNum(e.target.value)) })} className={`${inputCls} tabular-nums`} />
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
