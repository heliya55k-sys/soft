import { useState, type FormEvent } from 'react';
import { LogIn, ShieldCheck, BarChart3, Users, Package, Eye, EyeOff } from 'lucide-react';
import { loginLocal, type LocalSession } from '../services/localAuth';
import { inputCls, labelCls } from './ui/CommonUI';

interface LoginScreenProps {
  onLoginSuccess: (session: LocalSession) => void;
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await loginLocal(username, password);
      if (result.ok && result.session) {
        onLoginSuccess(result.session);
      } else {
        setError(result.error || 'ورود ناموفق بود.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 lg:p-10" dir="rtl">
      <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
        {/* Right Column: Local Login Form */}
        <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight mb-2">Easy حساب</div>
            <p className="text-xs text-slate-500 mb-8">
              سیستم جامع حسابداری و مدیریت فروشگاه لوازم یدکی خودرو
            </p>

            <h1 className="text-2xl font-bold text-slate-900 leading-snug mb-3 [text-wrap:balance]">
              ورود به پنل حسابداری فروشگاه
            </h1>
            <p className="text-sm text-slate-600 leading-7 mb-6">
              تمام اطلاعات فروش، انبار، معرف‌ها، چک‌ها و سود و زیان به‌صورت آفلاین و امن روی همین کامپیوتر ذخیره می‌شود.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 mb-6">
              {error && (
                <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className={labelCls}>نام کاربری</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  dir="ltr"
                  className={`${inputCls} text-left`}
                />
              </div>

              <div>
                <label className={labelCls}>رمز عبور</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••"
                    dir="ltr"
                    autoFocus
                    className={`${inputCls} text-left pl-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'مخفی کردن رمز' : 'نمایش رمز'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                {loading ? 'در حال بررسی...' : 'ورود به نرم‌افزار'}
              </button>
            </form>

            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 leading-6">
              ورود اولیه پیش‌فرض — نام کاربری: <strong className="font-mono text-slate-900">admin</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              رمز عبور: <strong className="font-mono text-slate-900">1234</strong>
              <br />
              پس از ورود می‌توانید هر دو را در بخش <strong>تنظیمات</strong> تغییر دهید.
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <BarChart3 className="w-4 h-4 text-blue-700 shrink-0" />
              <span>گزارش دقیق سود و زیان واقعی با کسر هزینه‌ها و پورسانت معرف</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Users className="w-4 h-4 text-blue-700 shrink-0" />
              <span>ثبت معرف (مکانیک / بازاریاب) روی هر فاکتور و تسویه پورسانت</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Package className="w-4 h-4 text-blue-700 shrink-0" />
              <span>انبارداری هوشمند قطعات، چک‌های صیادی و چاپ فاکتور A4</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 pt-2">
              <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
              <span>بدون نیاز به گوگل یا اینترنت دائمی — ذخیره محلی و پشتیبان‌گیری فایل</span>
            </div>
          </div>
        </div>

        {/* Left Column: Generated Studio Image */}
        <div className="lg:col-span-6 relative bg-slate-900 min-h-[280px] lg:min-h-full">
          <img
            src="/src/assets/images/auto_parts_studio_1798559759628.jpg"
            alt="قفسه‌بندی منظم لوازم یدکی خودرو"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent flex flex-col justify-end p-8">
            <div className="text-white text-lg font-bold mb-1">دقت حسابداری، سرعت صندوق‌داری</div>
            <div className="text-slate-200 text-xs leading-6">
              کلیدهای میانبر F2 فروش سریع · F3 ثبت خرید · F4 ثبت هزینه · قابل نصب روی دسکتاپ ویندوز
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
