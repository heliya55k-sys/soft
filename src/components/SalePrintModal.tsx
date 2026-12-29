import { useEffect, useState } from 'react';
import { Printer, FileText, Receipt } from 'lucide-react';
import type { Sale, ShopSettings } from '../types';
import { formatMoney, formatNumber, numberToPersianWords, toJalali } from '../utils/format';
import { btnPrimary, btnSecondary, Modal } from './ui/CommonUI';

interface SalePrintModalProps {
  sale: Sale | null;
  settings: ShopSettings | null;
  onClose: () => void;
}

export function SalePrintModal({ sale, settings, onClose }: SalePrintModalProps) {
  const [printMode, setPrintMode] = useState<'a4' | 'thermal'>('a4');
  const [includeReferrer, setIncludeReferrer] = useState(false);

  useEffect(() => {
    setIncludeReferrer(sale?.showReferrerOnPrint ?? false);
  }, [sale]);

  if (!sale) return null;
  const currency = settings?.currency || 'تومان';
  const shopName = settings?.shopName || 'فروشگاه لوازم یدکی خودرو';

  return (
    <Modal
      open={Boolean(sale)}
      onClose={onClose}
      title={`پیش‌نمایش چاپ فاکتور ${sale.invoiceNumber}`}
      maxWidthClass={printMode === 'thermal' ? 'max-w-md' : 'max-w-3xl'}
      footer={
        <div className="flex flex-wrap items-center justify-between w-full gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              <button
                onClick={() => setPrintMode('a4')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  printMode === 'a4' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                A4 رسمی
              </button>
              <button
                onClick={() => setPrintMode('thermal')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  printMode === 'thermal' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                فیشی ۸ سانت
              </button>
            </div>
            {sale.referrerName && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeReferrer}
                  onChange={(e) => setIncludeReferrer(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                نمایش نام معرف روی چاپ
              </label>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className={btnSecondary}>بستن</button>
            <button onClick={() => window.print()} className={btnPrimary}>
              <Printer className="w-4 h-4" />
              چاپ فاکتور
            </button>
          </div>
        </div>
      }
    >
      <div className="bg-white border border-slate-200 rounded-lg p-6 text-slate-900 print-reset" dir="rtl">
        {/* Header */}
        <div className={`border-b border-slate-300 pb-4 mb-4 ${printMode === 'thermal' ? 'text-center' : 'flex items-start justify-between'}`}>
          <div>
            <h2 className="text-lg font-bold">{shopName}</h2>
            {settings?.phone && <div className="text-xs text-slate-600 mt-1 tabular-nums">تلفن: {settings.phone}</div>}
            {settings?.address && <div className="text-xs text-slate-600 mt-0.5">{settings.address}</div>}
          </div>
          <div className={printMode === 'thermal' ? 'mt-3 text-xs space-y-0.5' : 'text-left text-xs space-y-1'}>
            <div className="font-bold text-sm">فاکتور فروش</div>
            <div className="font-mono">شماره: {sale.invoiceNumber}</div>
            <div className="tabular-nums">تاریخ: {toJalali(sale.date)}</div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-4 bg-slate-50 p-3 rounded border border-slate-200">
          <div>
            <span className="text-slate-500">خریدار: </span>
            <span className="font-semibold">{sale.customerName}</span>
            {sale.customerPhone && <span className="mr-3 text-slate-600 tabular-nums">{sale.customerPhone}</span>}
          </div>
          {includeReferrer && sale.referrerName && (
            <div>
              <span className="text-slate-500">معرف: </span>
              <span className="font-medium">{sale.referrerName}</span>
            </div>
          )}
          <div>
            <span className="text-slate-500">روش پرداخت: </span>
            <span className="font-medium">{sale.paymentMethod}</span>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full text-xs border-collapse mb-4">
          <thead>
            <tr className="border-y border-slate-400 bg-slate-50">
              <th className="py-2 px-2 text-right font-semibold">#</th>
              <th className="py-2 px-2 text-right font-semibold">شرح قطعه</th>
              {printMode === 'a4' && <th className="py-2 px-2 text-right font-semibold">کد</th>}
              <th className="py-2 px-2 text-center font-semibold">تعداد</th>
              <th className="py-2 px-2 text-left font-semibold">فی ({currency})</th>
              <th className="py-2 px-2 text-left font-semibold">جمع ({currency})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {sale.items.map((it, idx) => (
              <tr key={`${it.productId}_${idx}`}>
                <td className="py-2 px-2 tabular-nums">{formatNumber(idx + 1)}</td>
                <td className="py-2 px-2 font-medium">{it.name}</td>
                {printMode === 'a4' && <td className="py-2 px-2 font-mono text-slate-500">{it.code}</td>}
                <td className="py-2 px-2 text-center tabular-nums">{formatNumber(it.quantity)} {it.unit}</td>
                <td className="py-2 px-2 text-left tabular-nums">{formatMoney(it.salePrice)}</td>
                <td className="py-2 px-2 text-left tabular-nums font-semibold">{formatMoney(it.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="border-t border-slate-300 pt-3 flex flex-col items-end gap-1.5 text-xs">
          <div className="w-full max-w-xs flex justify-between">
            <span className="text-slate-600">جمع کل اقلام:</span>
            <span className="tabular-nums">{formatMoney(sale.subtotal, currency)}</span>
          </div>
          {sale.discountAmount > 0 && (
            <div className="w-full max-w-xs flex justify-between text-red-700">
              <span>تخفیف:</span>
              <span className="tabular-nums">−{formatMoney(sale.discountAmount, currency)}</span>
            </div>
          )}
          {sale.taxAmount > 0 && (
            <div className="w-full max-w-xs flex justify-between">
              <span className="text-slate-600">مالیات ({formatNumber(sale.taxPercent)}٪):</span>
              <span className="tabular-nums">{formatMoney(sale.taxAmount, currency)}</span>
            </div>
          )}
          <div className="w-full max-w-xs flex justify-between font-bold text-sm border-t border-slate-300 pt-2 mt-1">
            <span>مبلغ قابل پرداخت:</span>
            <span className="tabular-nums">{formatMoney(sale.totalAmount, currency)}</span>
          </div>
          <div className="w-full max-w-xs flex justify-between">
            <span className="text-slate-600">پرداخت‌شده:</span>
            <span className="tabular-nums text-emerald-700">{formatMoney(sale.paidAmount, currency)}</span>
          </div>
          {sale.remainingAmount > 0 && (
            <div className="w-full max-w-xs flex justify-between font-semibold text-red-700">
              <span>باقیمانده (بدهی):</span>
              <span className="tabular-nums">{formatMoney(sale.remainingAmount, currency)}</span>
            </div>
          )}
          <div className="w-full mt-2 px-3 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs text-slate-700">
            مبلغ قابل پرداخت به حروف:{' '}
            <strong className="text-blue-800">{numberToPersianWords(sale.totalAmount)} {currency}</strong>
          </div>
        </div>

        {/* Footer */}
        {(sale.notes || settings?.invoiceFooter) && (
          <div className="mt-6 pt-3 border-t border-dashed border-slate-300 text-xs text-slate-600 space-y-1">
            {sale.notes && <div>توضیحات فاکتور: {sale.notes}</div>}
            {settings?.invoiceFooter && <div>{settings.invoiceFooter}</div>}
          </div>
        )}
        {printMode === 'a4' && (
          <div className="mt-10 grid grid-cols-2 gap-8 text-xs text-center text-slate-500">
            <div className="border-t border-slate-300 pt-2">امضاء و مهر فروشنده</div>
            <div className="border-t border-slate-300 pt-2">امضاء خریدار</div>
          </div>
        )}
      </div>
    </Modal>
  );
}
