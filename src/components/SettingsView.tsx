import { useEffect, useRef, useState } from 'react';
import { Download, Upload, LogOut, Save, Keyboard, Lock, Monitor, Trash2 } from 'lucide-react';
import type { CurrencyUnit, ShopSettings } from '../types';
import type { ShopSnapshot } from '../services/db';
import { changeLocalCredentials } from '../services/localAuth';
import { parseSafeNum, todayISO } from '../utils/format';
import { PWAInstallButton } from './PWAInstallButton';
import { btnPrimary, btnSecondary, ConfirmDialog, inputCls, labelCls } from './ui/CommonUI';

interface SettingsViewProps {
  settings: ShopSettings | null;
  currentUsername: string;
  snapshot: ShopSnapshot;
  onSave: (
    input: Pick<
      ShopSettings,
      'shopName' | 'managerName' | 'phone' | 'address' | 'invoiceFooter' | 'currency' | 'defaultTaxPercent'
    >,
  ) => Promise<void>;
  onRestoreBackup: (incoming: Partial<ShopSnapshot>) => Promise<void>;
  onClearData: () => Promise<void>;
  onUsernameChanged: (newUsername: string) => void;
  onSignOut: () => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function SettingsView({
  settings,
  currentUsername,
  snapshot,
  onSave,
  onRestoreBackup,
  onClearData,
  onUsernameChanged,
  onSignOut,
  onNotify,
}: SettingsViewProps) {
  const [shopName, setShopName] = useState(settings?.shopName || 'فروشگاه لوازم یدکی خودرو');
  const [managerName, setManagerName] = useState(settings?.managerName || '');
  const [phone, setPhone] = useState(settings?.phone || '');
  const [address, setAddress] = useState(settings?.address || '');
  const [invoiceFooter, setInvoiceFooter] = useState(settings?.invoiceFooter || '');
  const [currency, setCurrency] = useState<CurrencyUnit>(settings?.currency || 'تومان');
  const [defaultTaxPercent, setDefaultTaxPercent] = useState(String(settings?.defaultTaxPercent ?? 0));
  const [saving, setSaving] = useState(false);

  // Change username / password state
  const [curPass, setCurPass] = useState('');
  const [newUser, setNewUser] = useState(currentUsername);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [authSaving, setAuthSaving] = useState(false);
  const [authMsg, setAuthMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (settings) {
      setShopName(settings.shopName);
      setManagerName(settings.managerName || '');
      setPhone(settings.phone || '');
      setAddress(settings.address || '');
      setInvoiceFooter(settings.invoiceFooter || '');
      setCurrency(settings.currency);
      setDefaultTaxPercent(String(settings.defaultTaxPercent));
    }
  }, [settings]);

  useEffect(() => {
    setNewUser(currentUsername);
  }, [currentUsername]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        shopName,
        managerName,
        phone,
        address,
        invoiceFooter,
        currency,
        defaultTaxPercent: Math.min(100, Math.max(0, parseSafeNum(defaultTaxPercent))),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCredentials = async () => {
    setAuthMsg(null);
    if (!curPass) {
      setAuthMsg({ type: 'error', text: 'رمز عبور فعلی را وارد کنید.' });
      return;
    }
    if (newPass && newPass !== confirmPass) {
      setAuthMsg({ type: 'error', text: 'رمز عبور جدید و تکرار آن یکسان نیستند.' });
      return;
    }
    setAuthSaving(true);
    try {
      const res = await changeLocalCredentials(curPass, newUser, newPass);
      if (res.ok && res.username) {
        onUsernameChanged(res.username);
        setCurPass('');
        setNewPass('');
        setConfirmPass('');
        setAuthMsg({ type: 'success', text: 'نام کاربری و رمز عبور با موفقیت تغییر کرد.' });
        onNotify('success', 'اطلاعات ورود با موفقیت به‌روزرسانی شد.');
      } else {
        setAuthMsg({ type: 'error', text: res.error || 'تغییر رمز ناموفق بود.' });
      }
    } finally {
      setAuthSaving(false);
    }
  };

  const downloadBackup = () => {
    const data = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'YadakSanj',
        ...snapshot,
      },
      null,
      2,
    );
    const blob = new Blob([data], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yadaksanj-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('success', 'فایل پشتیبان دانلود شد.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ShopSnapshot>;
      await onRestoreBackup(parsed);
    } catch {
      onNotify('error', 'فایل انتخاب‌شده معتبر نیست.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">تنظیمات فروشگاه، رمز عبور و پشتیبان‌گیری</h1>
        <p className="text-xs text-slate-500 mt-1">
          مدیریت مشخصات فاکتور، تغییر نام کاربری و رمز ورود، نصب روی ویندوز و پشتیبان‌گیری فایل
        </p>
      </div>

      {/* Shop Profile */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">مشخصات مغازه</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>نام فروشگاه (سربرگ فاکتور)</label>
            <input value={shopName} onChange={(e) => setShopName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>نام مدیریت</label>
            <input value={managerName} onChange={(e) => setManagerName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>شماره تماس مغازه</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>واحد پول</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyUnit)} className={inputCls}>
              <option value="تومان">تومان</option>
              <option value="ریال">ریال</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>آدرس مغازه</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>مالیات پیش‌فرض فاکتور (٪)</label>
            <input value={defaultTaxPercent} onChange={(e) => setDefaultTaxPercent(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>پیام پایین فاکتور چاپی</label>
            <input value={invoiceFooter} onChange={(e) => setInvoiceFooter(e.target.value)} className={inputCls} />
          </div>
        </div>
        <div className="pt-2">
          <button onClick={handleSave} disabled={saving} className={btnPrimary}>
            <Save className="w-4 h-4" />
            {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}
          </button>
        </div>
      </div>

      {/* Change Username / Password */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
          <Lock className="w-4 h-4 text-blue-700" />
          تغییر نام کاربری و رمز عبور ورود
        </div>
        {authMsg && (
          <div
            className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
              authMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {authMsg.text}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>نام کاربری جدید</label>
            <input value={newUser} onChange={(e) => setNewUser(e.target.value)} dir="ltr" className={`${inputCls} text-left font-mono`} />
          </div>
          <div>
            <label className={labelCls}>رمز عبور فعلی *</label>
            <input type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} placeholder="••••" dir="ltr" className={`${inputCls} text-left`} />
          </div>
          <div>
            <label className={labelCls}>رمز عبور جدید (اختیاری)</label>
            <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="حداقل ۴ کاراکتر" dir="ltr" className={`${inputCls} text-left`} />
          </div>
          <div>
            <label className={labelCls}>تکرار رمز عبور جدید</label>
            <input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="••••" dir="ltr" className={`${inputCls} text-left`} />
          </div>
        </div>
        <div className="pt-1">
          <button onClick={handleUpdateCredentials} disabled={authSaving} className={btnPrimary}>
            <Save className="w-4 h-4" />
            {authSaving ? 'در حال تغییر...' : 'به‌روزرسانی نام کاربری و رمز'}
          </button>
        </div>
      </div>

      {/* Windows Installation Guide */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Monitor className="w-4 h-4 text-blue-700" />
            نصب و اجرای مستقیم روی ویندوز (آفلاین)
          </div>
          <PWAInstallButton />
        </div>
        <p className="text-xs text-slate-600 leading-6">
          این نرم‌افزار قابلیت نصب مستقیم روی ویندوز را دارد تا مثل یک برنامه دسکتاپ مستقل و بدون نوار مرورگر (و حتی بدون اینترنت) باز شود.
          در مرورگر <strong>Chrome</strong> یا <strong>Edge</strong> روی آیکون نصب (یا منوی سه‌نقطه ← Apps / Install YadakSanj) کلیک کنید تا میانبر آن روی دسکتاپ ویندوز قرار بگیرد.
        </p>
      </div>

      {/* Keyboard Shortcuts */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Keyboard className="w-4 h-4 text-blue-700" />
          کلیدهای میانبر سریع (ویندوز)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">باز کردن فاکتور فروش جدید</span>
            <kbd className="font-mono px-2 py-0.5 bg-slate-100 border border-slate-200 rounded">F2</kbd>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">ثبت فاکتور خرید جدید</span>
            <kbd className="font-mono px-2 py-0.5 bg-slate-100 border border-slate-200 rounded">F3</kbd>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">ثبت هزینه جدید مغازه</span>
            <kbd className="font-mono px-2 py-0.5 bg-slate-100 border border-slate-200 rounded">F4</kbd>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-600">بستن پنجره فعال</span>
            <kbd className="font-mono px-2 py-0.5 bg-slate-100 border border-slate-200 rounded">Esc</kbd>
          </div>
        </div>
      </div>

      {/* Backup, Restore & Sign Out */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-slate-900">پشتیبان‌گیری، بازیابی و خروج</div>
          <div className="text-xs text-slate-500 mt-1">
            کاربر فعال: <span className="font-mono font-medium text-slate-700">{currentUsername}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={downloadBackup} className={btnSecondary}>
            <Download className="w-4 h-4" />
            دانلود فایل پشتیبان
          </button>
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleRestoreFile} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className={btnSecondary}>
            <Upload className="w-4 h-4" />
            بازیابی از فایل
          </button>
          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            خروج از پنل
          </button>
        </div>
      </div>

      {/* Clear Base / Demo Data */}
      <div className="bg-red-50/70 border border-red-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-lg">
          <div className="text-sm font-bold text-red-900">پاک‌سازی اطلاعات پایه و نمونه‌ها (شروع از صفر)</div>
          <p className="text-xs text-red-800 mt-1 leading-5">
            تمام کالاها، فاکتورهای فروش و خرید، هزینه‌ها، مشتریان، معرف‌ها و چک‌ها پاک می‌شوند.
            نام کاربری، رمز عبور و مشخصات فروشگاه حفظ خواهند شد. پیشنهاد می‌شود قبل از پاک‌سازی نسخه پشتیبان بگیرید.
          </p>
        </div>
        <button
          onClick={() => setClearConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          پاک کردن اطلاعات پایه
        </button>
      </div>

      <ConfirmDialog
        open={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={async () => {
          setClearing(true);
          try {
            await onClearData();
            setClearConfirmOpen(false);
          } finally {
            setClearing(false);
          }
        }}
        title="تأیید پاک‌سازی تمام اطلاعات پایه"
        description="آیا مطمئن هستید که می‌خواهید تمام کالاها، فاکتورها، خریدها، هزینه‌ها، مشتریان، معرف‌ها و چک‌ها را پاک کنید؟ این عمل قابل بازگشت نیست."
        confirmLabel="بله، همه را پاک کن"
        danger
        loading={clearing}
      />
    </div>
  );
}
