/**
 * حضور و غیاب — Cloudflare Workers + D1
 * نسخهٔ 2.21.0 (جابه‌جایی جنس، نسخهٔ ۳: خروج و ورود جنس مغازه با ثبت‌کننده و کارمند از فهرست، طرف‌های بیرونی از فهرست مدیر، پرداخت یا قیمت حدودی، تا ۲۰ جنس. نسخهٔ 2.20.6 (جابه‌جایی جنس: دکمهٔ کم‌رنگ «به‌زودی» بالای فیلد عدد صفحهٔ حضور، با هاور؛ وقتی قابلیت روشن باشد نمایش داده نمی‌شود. نسخهٔ 2.20.5 (جابه‌جایی جنس: ورود بدون هیچ شناسه‌ای؛ ثبت‌کننده از فهرست کارکنان در فرم انتخاب می‌شود. نسخهٔ 2.20.4 (پاپ‌آپ تغییرات فقط برای نسخه‌هایی که صریحاً pop: true دارند نشان داده می‌شود؛ تا 2.19.13 مثل قبل. نسخهٔ 2.20.3 (جابه‌جایی جنس: ورود مستقیم از دکمه؛ شناسه داخل پاپ‌آپ گرفته می‌شود. نسخهٔ 2.20.2 (جابه‌جایی جنس: وقتی خاموش است، دکمه و بخش پنل به‌صورت کم‌رنگ «به‌زودی» نمایش داده می‌شوند. نسخهٔ 2.20.1 (جابه‌جایی جنس: روشن/خاموش با متغیر LEDGER_ENABLED؛ «تسویه شده یا نه» با کلید به‌جای تیک امانت؛ تحویل‌دهندهٔ بیرونی مثل فروشگاه؛ پیش‌فرض خاموش). نسخهٔ 2.20.0 (جابه‌جایی جنس: فرم کارمند در صفحهٔ حضور، پنل مدیر با فیلتر و خروجی CSV، ویرایش و حذف با گزارش تغییرات، اعلان تلگرام). نسخهٔ 2.19.13 (صفحهٔ حضور: دکمهٔ «جابه‌جایی جنس» به‌صورت کم‌رنگ و «به‌زودی»). نسخهٔ 2.19.12 (پشتیبان‌گیری: دستور نصب هر دستگاه با نام فایل واقعی و مسیر Downloads). نسخهٔ 2.19.11 (پیام «بازگشت ثبت نشد» برای خروج داخل بازهٔ خروج نهایی دیگر فرستاده نمی‌شود). نسخهٔ 2.19.10 (پاپ‌آپ: کاربر اولین بار همهٔ تغییرات ندیده را می‌بیند). نسخهٔ 2.19.9 (پشتیبان‌گیری: نمای کلی دستگاه‌ها و درایوهای ذخیره‌شده). نسخهٔ 2.19.8 (استثناها ساده‌تر: هر شیفت = معاف از … تا … + خروج زودتر به دقیقه؛ گام حذف شد). نسخهٔ 2.19.7 (پاپ‌آپ به‌روزرسانی هماهنگ با قالب؛ پاکسازی با بازهٔ تاریخ؛ تقویم متوسط؛ خلاصهٔ خروج زودتر در استثناها؛ تب تغییرات حذف شد). نسخهٔ 2.19.6 (پاپ‌آپ «به‌روزرسانی شد» یک‌بار در هر مرورگر؛ صفحهٔ «تغییرات»؛ استثناها: شروع معافیت و خروج زودتر مجاز با گام قابل‌انتخاب توسط مدیر؛ خروج تا ساعت معافیت جریمه ندارد جریمهٔ زودهنگام ندارد؛ پاکسازی: انتخاب تاریخ و شیفت‌ها، پاپ‌آپ تأیید، سپس پاپ‌آپ کد تلگرام؛ پشتیبان‌گیری: چند دستگاه با کلید جدا و لغو مستقل، چند مسیر (درایو) برای هر دستگاه، نتیجهٔ جدا برای هر مسیر)
 *
 * تاریخچهٔ نسخه‌ها:
 *   2.20.3 جابه‌جایی جنس: ورود مستقیم و گرفتن شناسه داخل پاپ‌آپ
 *   2.20.2 جابه‌جایی جنس: حالت «به‌زودی» کم‌رنگ وقتی خاموش است (دکمه در صفحهٔ حضور و بخش در پنل)
 *   2.20.1 جابه‌جایی جنس: کلید تسویه، تحویل‌دهندهٔ بیرونی، روشن/خاموش با متغیر، پیش‌فرض خاموش
 *   2.20.0 جابه‌جایی جنس: فرم کارمند در صفحهٔ حضور، پنل مدیر (فیلتر، CSV، ویرایش و حذف با گزارش)
 *   2.19.13 صفحهٔ حضور: دکمهٔ «جابه‌جایی جنس» (فعلاً غیرفعال و کم‌رنگ، به‌زودی)
 *   2.19.12 پشتیبان‌گیری: دستور نصب در کارت هر دستگاه با نام فایل همان دستگاه و مسیر کامل Downloads؛ دستور قبلی با «XXXX» و بدون مسیر بود
 *   2.19.11 تلگرام: خروج داخل بازهٔ «خروج نهایی» (مثلاً ۲ دقیقه قبل از پایان با خروج نهایی ۵ دقیقه) پیام «بازگشت ثبت نشد» نمی‌دهد
 *   2.19.10 پاپ‌آپ به‌روزرسانی: هر مرورگر فقط تغییرات جدیدتر از آخرین نسخهٔ دیده‌شدهٔ خودش را می‌بیند؛ مرورگر تازه همهٔ تغییرات را می‌بیند
 *   2.19.9  پشتیبان‌گیری: نمای کلی؛ هر دستگاه با درایوها (D، F، …) و مسیر فایل‌های همان درایو جدا نشان داده می‌شود
 *   2.19.8  استثناها: فرم ساده‌تر و خوانا برای هر شیفت (معاف از، تا، خروج زودتر به دقیقه)؛ کارت استثنا خلاصهٔ کامل نشان می‌دهد؛ گام و تعداد حذف شد (داده‌های قبلی خوانده می‌شوند)
 *   2.19.7  پاپ‌آپ به‌روزرسانی هماهنگ با قالب و بدون تب تغییرات؛ پاکسازی با بازهٔ «از تاریخ تا تاریخ»؛ تقویم متوسط و بالای فیلد در پاکسازی؛ خلاصهٔ خروج زودتر روی کارت استثنا
 *   2.19.6  پاپ‌آپ «پنل به‌روزرسانی شد» بعد از هر نسخه فقط یک‌بار در هر مرورگر؛ صفحهٔ «تغییرات» در منو
 *   2.19.5  استثناها: برای هر شیفت «شروع معافیت» و «خروج زودتر مجاز» (گام دلخواه ۱ تا ۶۰ دقیقه × تعداد)؛ خروج زودتر از آن جریمه می‌شود؛ غیبت و پیام خروج هم با همین قانون
 *   2.19.4  خروج تا ساعت معافیت (یا قبل از آن) جریمهٔ زودهنگام ندارد و فقط خروج بعد از آن حساب می‌شود؛ خروج بعد از خروج خودکار ثبت نمی‌شود (بدون تغییر)
 *   2.19.3  پاکسازی: فرم محدوده (سوابق قبل از تاریخ + شیفت‌ها + کارمندان)؛ پاپ‌آپ تأیید و پاپ‌آپ کد تلگرام؛ کادر کد از صفحه حذف شد؛ استثناها فقط در پاکسازی کامل حذف می‌شوند
 *   2.19.2  پیام تلگرام «بازگشت ثبت نشد» دیگر نمی‌گوید شیفت توسط سیستم بسته شده؛ برای خروج ثبت‌شدهٔ فرد سیستم هیچ خروجی اضافه نمی‌کند
 *   2.19.1  پشتیبان‌گیری: فهرست دستگاه‌ها (هر کدام کلید و مسیرهای خودش)؛ کلیدها انحصاری نیستند و جدا لغو می‌شوند؛ کلید قبلی به «دستگاه ۱» منتقل شد
 *   2.19.0  پشتیبان‌گیری اکسل: تب جدید؛ فایل تک‌شیت با ستون «نوع رکورد» (ورود/خروج، خروج وسط کار، غیبت روزانه، اضافه‌کاری، جریمه، کاربران، استثناها، تنظیمات)؛ زمان بکاپ انتخابی؛ برنامهٔ ویندوز با کلید دسترسی
 *   2.18.0  تنظیمات: «خروج نهایی» (چند دقیقه قبل از پایان شیفت) و بخش «پاکسازی داده‌ها» با کد تلگرام (۵ دقیقه، یک‌بارمصرف)
 *   2.17.1  استثنا: معافیت خروج وسط کار و ورود زودهنگام فقط تا «ساعت معافیت» همان شیفت است؛ خروجی که بعد از آن رخ دهد مثل بقیه حساب می‌شود
 *   2.17.0  استثنا: خروج وسط کار شیفتِ معاف غیبت/جریمه ندارد و ورود زودتر از شروع مجاز است؛ رفع باگ: ورود مجدد پس از خروج وسط کار دیگر تاخیر نشان داده نمی‌شود
 *   2.16.0  استثناها بر اساس شناسهٔ ثابت شیفت: تغییر ساعت شیفت استثنا را جابه‌جا نمی‌کند، هر شیفت ساعت معافیت جدا دارد، شیفت‌های جدید خودکار معاف نمی‌شوند و هشدار تغییر ساعت شیفت نمایش داده می‌شود
 *   2.15.1  استثناها: منوی کشویی برای انتخاب شیفت‌ها، پنل ساعت فشرده‌تر و فیلد ساعت همیشه قابل دیدن، نام کاربرِ ثبت‌شده کم‌رنگ
 *   2.15.0  استثناها: انتخاب شیفت(ها) یا «همه شیفت‌ها»، ساعت معافیت فقط در بازهٔ همان شیفت‌ها، و قفل نام کاربر پس از ثبت استثنا
 *   2.14.0 انتخاب‌گر ساعت سفارشی (شیفت‌ها و استثناها): کلیک روی کل فیلد، دکمه‌های ساعت/دقیقه، تایپ سریع، پنل پایین‌صفحه در موبایل
 *   2.13.0  تب «استثناها»: تا «ساعت معافیت» غیبت/تاخیر/جریمهٔ تاخیر آن فرد حساب نمی‌شود؛ بعد از آن همه‌چیز عادی
 *   2.12.0  ریسپانسیو موبایل + دکمهٔ زبان فارسی/انگلیسی کنار دکمهٔ حالت روشن/تاریک
 *   2.11.1  حالت روشن/تاریک
 *
 * متغیرهای لازم (Settings → Variables and Secrets):
 *   SECRET          رشتهٔ تصادفی برای امضای نشست (کوکی)
 *   BOT_TOKEN       توکن ربات تلگرام
 *   TG_SECRET       بخش مخفی آدرس وبهوک تلگرام (/tg/<TG_SECRET>)
 *   ADMIN_NOTICES   (اختیاری) پیام‌های دلخواه برای مدیران؛ فهرست JSON، مثلاً:
 *                   [{"id":"n1","title":"تعطیلی","text":"دفتر فردا تعطیل است.","type":"warning","from":"1405/09/10","to":"1405/09/12"}]
 *                   type: info | warning | important ؛ from/to اختیاری (تاریخ شمسی). برای نمایش دوباره، id را عوض کنید.
 * رمز پیش‌فرض پنل مدیر: Mm4357m (مدیر از «تنظیمات ← تغییر رمز» می‌تواند عوضش کند)
 * پیام تلگرام «خروج توسط سیستم»: برای ارسال سر وقت (حتی وقتی کسی وارد سایت نمی‌شود) یک Cron Trigger
 *   با مقدار  * /5 * * * *  (بدون فاصله بین * و /) در Cloudflare ← Worker ← Settings ← Triggers اضافه کنید.
 * اتصال دیتابیس: D1 با نام Binding = DB
 * جدول‌ها اولین بار خودکار ساخته می‌شوند (نیازی به اجرای SQL نیست).
 */
const APP_VERSION = '2.22.12';
const SCHEMA_VERSION = 18;
const TZ = 'Asia/Tehran';
const DEFAULT_ADMIN_PASSWORD = 'Mm4357m';

/* شناسهٔ قفل‌شدهٔ مالک: در پنل کم‌رنگ و غیرقابل تغییر است و همیشه در لیست گیرنده‌های تلگرام می‌ماند.
   فقط مالک سیستم می‌تواند با تغییر همین مقدار در کد و Deploy مجدد آن را عوض کند. */
const LOCKED_CHAT_ID = '2111599872';
const LOCKED_NAME = 'مالک سیستم';

/* ---------- ابزارهای عمومی ---------- */
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
const idiv = (a, b) => Math.trunc(a / b);
const pad2 = n => String(n).padStart(2, '0');

const ICON_PATHS = {
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
  hourglass: '<path d="M6 2h12"/><path d="M6 22h12"/><path d="M7 2v4a5 5 0 0 0 2 4l3 2-3 2a5 5 0 0 0-2 4v4"/><path d="M17 2v4a5 5 0 0 1-2 4l-3 2 3 2a5 5 0 0 1 2 4v4"/>',
  flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  'chev-r': '<path d="m9 18 6-6-6-6"/>',
  'chev-l': '<path d="m15 18-6-6 6-6"/>',
};
function icon(name, size = 22) {
  return '<svg class="ic" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
}

function normDigits(s) {
  return String(s ?? '')
    .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x06F0)
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x0660);
}

/* ---------- زمان تهران و تاریخ شمسی ---------- */
const TEH_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
/** تاریخ و ساعتِ همین لحظه به وقت تهران: {gy,gm,gd,time:'HH:MM:SS'} */
function tehranNow(ms = Date.now()) {
  const p = {};
  for (const x of TEH_FMT.formatToParts(new Date(ms))) p[x.type] = x.value;
  return { gy: +p.year, gm: +p.month, gd: +p.day, time: p.hour + ':' + p.minute + ':' + p.second };
}

function g2j(gy, gm, gd) {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + idiv(gy2 + 3, 4) - idiv(gy2 + 99, 100) + idiv(gy2 + 399, 400) + gd + gdm[gm - 1];
  let jy = -1595 + 33 * idiv(days, 12053);
  days %= 12053;
  jy += 4 * idiv(days, 1461);
  days %= 1461;
  if (days > 365) { jy += idiv(days - 1, 365); days = (days - 1) % 365; }
  let jm, jd;
  if (days < 186) { jm = 1 + idiv(days, 31); jd = 1 + (days % 31); }
  else { jm = 7 + idiv(days - 186, 30); jd = 1 + ((days - 186) % 30); }
  return [jy, jm, jd];
}
function j2g(jy, jm, jd) {
  jy += 1595;
  let days = -355668 + 365 * jy + idiv(jy, 33) * 8 + idiv((jy % 33) + 3, 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * idiv(days, 146097);
  days %= 146097;
  if (days > 36524) {
    days--;
    gy += 100 * idiv(days, 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * idiv(days, 1461);
  days %= 1461;
  if (days > 365) { gy += idiv(days - 1, 365); days = (days - 1) % 365; }
  let gd = days + 1;
  const sal = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm;
  for (gm = 0; gm < 13 && gd > sal[gm]; gm++) gd -= sal[gm];
  return [gy, gm, gd];
}
const fmtJ = (y, m, d) => String(y).padStart(4, '0') + '/' + pad2(m) + '/' + pad2(d);
function jalaliToday() { const t = tehranNow(); const [y, m, d] = g2j(t.gy, t.gm, t.gd); return fmtJ(y, m, d); }

/** تاریخ ورودی را به قالب 1405/08/05 تبدیل می‌کند؛ نامعتبر = رشته خالی */
function normJdate(s) {
  s = normDigits(String(s ?? '').trim()).replace(/[-.\\]/g, '/');
  const m = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(s);
  if (!m) return '';
  const y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  return fmtJ(y, mo, d);
}
function jalaliTs(j) {   // ثانیهٔ یونیکس (ظهر UTC همان روز)
  const [y, m, d] = j.split('/').map(Number);
  const [gy, gm, gd] = j2g(y, m, d);
  return Date.UTC(gy, gm - 1, gd, 12, 0, 0) / 1000;
}
function jalaliWeekday(j) { return new Date(jalaliTs(j) * 1000).getUTCDay(); }   // 0=یکشنبه ... 6=شنبه
function jalaliAddDays(j, n) {
  const dt = new Date((jalaliTs(j) + 86400 * n) * 1000);
  const [y, m, d] = g2j(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  return fmtJ(y, m, d);
}

/* ---------- زمان‌ها و نمایش مدت ---------- */
function t2s(t) {
  const [hh, mm, ss] = String(t ?? '').split(':').map(x => parseInt(x, 10) || 0);
  return (hh || 0) * 3600 + (mm || 0) * 60 + (ss || 0);
}
function workSeconds(inT, outT) {
  if (!inT || !outT) return null;
  const d = t2s(outT) - t2s(inT);
  return d < 0 ? d + 86400 : d;
}
const fmtHm = sec => idiv(sec, 3600) + ':' + pad2(idiv(sec % 3600, 60));
function durFa(sec) {
  const m = idiv(sec, 60);
  if (m <= 0) return 'کمتر از 1 دقیقه';
  if (m < 60) return m + ' دقیقه';
  const hh = idiv(m, 60), r = m % 60;
  return hh + ' ساعت' + (r ? ' و ' + r + ' دقیقه' : '');
}
const secToTime = s => pad2(idiv(s, 3600)) + ':' + pad2(idiv(s % 3600, 60)) + ':' + pad2(s % 60);
const money = n => Math.trunc(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ---------- لایهٔ دیتابیس (D1) ---------- */
const nn = v => (v === undefined ? null : v);
const DB = {
  async all(X, sql, ...p) { return (await X.env.DB.prepare(sql).bind(...p.map(nn)).all()).results || []; },
  one(X, sql, ...p) { return X.env.DB.prepare(sql).bind(...p.map(nn)).first(); },
  run(X, sql, ...p) { return X.env.DB.prepare(sql).bind(...p.map(nn)).run(); },
  stmt(X, sql, ...p) { return X.env.DB.prepare(sql).bind(...p.map(nn)); },
  batch(X, list) { return X.env.DB.batch(list); },
};

/* تعطیلات رسمی ایران ۱۴۰۵ تا ۱۴۱۰ (از holidays.php) — [مناسبت، تقریبی؟] */
const OFFICIAL_HOLIDAYS = {
  "1405/01/01": ["آغاز نوروز / عید سعید فطر", 0],
  "1405/01/02": ["عید نوروز / تعطیل به مناسبت عید فطر", 0],
  "1405/01/03": ["عید نوروز", 0],
  "1405/01/04": ["عید نوروز", 0],
  "1405/01/12": ["روز جمهوری اسلامی ایران", 0],
  "1405/01/13": ["روز طبیعت", 0],
  "1405/01/25": ["شهادت امام جعفر صادق (ع)", 0],
  "1405/03/06": ["عید سعید قربان", 0],
  "1405/03/14": ["رحلت امام خمینی (ره) / عید سعید غدیر خم", 0],
  "1405/03/15": ["قیام 15 خرداد", 0],
  "1405/04/03": ["تاسوعای حسینی", 0],
  "1405/04/04": ["عاشورای حسینی", 0],
  "1405/05/13": ["اربعین حسینی", 0],
  "1405/05/21": ["رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)", 0],
  "1405/05/22": ["شهادت امام رضا (ع)", 0],
  "1405/05/30": ["شهادت امام حسن عسکری (ع)", 0],
  "1405/06/08": ["ولادت پیامبر اکرم (ص) و امام جعفر صادق (ع)", 0],
  "1405/08/22": ["شهادت حضرت فاطمه زهرا (س)", 0],
  "1405/10/02": ["ولادت امام علی (ع)", 0],
  "1405/10/16": ["مبعث پیامبر اکرم (ص)", 0],
  "1405/11/04": ["ولادت امام زمان (عج)", 0],
  "1405/11/22": ["پیروزی انقلاب اسلامی", 0],
  "1405/12/09": ["شهادت امام علی (ع)", 0],
  "1405/12/19": ["عید سعید فطر", 0],
  "1405/12/20": ["تعطیل به مناسبت عید فطر", 0],
  "1405/12/29": ["روز ملی شدن صنعت نفت", 0],
  "1406/01/01": ["آغاز نوروز", 0],
  "1406/01/02": ["عید نوروز", 0],
  "1406/01/03": ["عید نوروز", 0],
  "1406/01/04": ["عید نوروز", 0],
  "1406/01/12": ["روز جمهوری اسلامی ایران", 0],
  "1406/01/13": ["روز طبیعت", 0],
  "1406/01/14": ["شهادت امام جعفر صادق (ع)", 1],
  "1406/02/27": ["عید سعید قربان", 1],
  "1406/03/04": ["عید سعید غدیر خم", 1],
  "1406/03/14": ["رحلت امام خمینی (ره)", 0],
  "1406/03/15": ["قیام 15 خرداد", 0],
  "1406/03/24": ["تاسوعای حسینی", 1],
  "1406/03/25": ["عاشورای حسینی", 1],
  "1406/05/03": ["اربعین حسینی", 1],
  "1406/05/11": ["رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)", 1],
  "1406/05/12": ["شهادت امام رضا (ع)", 1],
  "1406/05/20": ["شهادت امام حسن عسکری (ع)", 1],
  "1406/05/29": ["ولادت پیامبر اکرم (ص) و امام جعفر صادق (ع)", 1],
  "1406/08/12": ["شهادت حضرت فاطمه زهرا (س)", 1],
  "1406/09/21": ["ولادت امام علی (ع)", 1],
  "1406/10/05": ["مبعث پیامبر اکرم (ص)", 1],
  "1406/10/23": ["ولادت امام زمان (عج)", 1],
  "1406/11/22": ["پیروزی انقلاب اسلامی", 0],
  "1406/11/28": ["شهادت امام علی (ع)", 1],
  "1406/12/08": ["عید سعید فطر", 1],
  "1406/12/09": ["تعطیل به مناسبت عید فطر", 1],
  "1406/12/29": ["روز ملی شدن صنعت نفت", 0],
  "1407/01/01": ["آغاز نوروز", 0],
  "1407/01/02": ["عید نوروز", 0],
  "1407/01/03": ["عید نوروز / شهادت امام جعفر صادق (ع)", 1],
  "1407/01/04": ["عید نوروز", 0],
  "1407/01/12": ["روز جمهوری اسلامی ایران", 0],
  "1407/01/13": ["روز طبیعت", 0],
  "1407/02/16": ["عید سعید قربان", 1],
  "1407/02/24": ["عید سعید غدیر خم", 1],
  "1407/03/14": ["رحلت امام خمینی (ره) / تاسوعای حسینی", 1],
  "1407/03/15": ["قیام 15 خرداد / عاشورای حسینی", 1],
  "1407/04/23": ["اربعین حسینی", 1],
  "1407/04/31": ["رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)", 1],
  "1407/05/02": ["شهادت امام رضا (ع)", 1],
  "1407/05/10": ["شهادت امام حسن عسکری (ع)", 1],
  "1407/05/19": ["ولادت پیامبر اکرم (ص) و امام جعفر صادق (ع)", 1],
  "1407/08/01": ["شهادت حضرت فاطمه زهرا (س)", 1],
  "1407/09/10": ["ولادت امام علی (ع)", 1],
  "1407/09/24": ["مبعث پیامبر اکرم (ص)", 1],
  "1407/10/12": ["ولادت امام زمان (عج)", 1],
  "1407/11/17": ["شهادت امام علی (ع)", 1],
  "1407/11/22": ["پیروزی انقلاب اسلامی", 0],
  "1407/11/27": ["عید سعید فطر", 1],
  "1407/11/28": ["تعطیل به مناسبت عید فطر", 1],
  "1407/12/21": ["شهادت امام جعفر صادق (ع)", 1],
  "1407/12/29": ["روز ملی شدن صنعت نفت", 0],
  "1408/01/01": ["آغاز نوروز", 0],
  "1408/01/02": ["عید نوروز", 0],
  "1408/01/03": ["عید نوروز", 0],
  "1408/01/04": ["عید نوروز", 0],
  "1408/01/12": ["روز جمهوری اسلامی ایران", 0],
  "1408/01/13": ["روز طبیعت", 0],
  "1408/02/05": ["عید سعید قربان", 1],
  "1408/02/13": ["عید سعید غدیر خم", 1],
  "1408/03/03": ["تاسوعای حسینی", 1],
  "1408/03/04": ["عاشورای حسینی", 1],
  "1408/03/14": ["رحلت امام خمینی (ره)", 0],
  "1408/03/15": ["قیام 15 خرداد", 0],
  "1408/04/13": ["اربعین حسینی", 1],
  "1408/04/21": ["رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)", 1],
  "1408/04/22": ["شهادت امام رضا (ع)", 1],
  "1408/04/30": ["شهادت امام حسن عسکری (ع)", 1],
  "1408/05/08": ["ولادت پیامبر اکرم (ص) و امام جعفر صادق (ع)", 1],
  "1408/07/21": ["شهادت حضرت فاطمه زهرا (س)", 1],
  "1408/08/30": ["ولادت امام علی (ع)", 1],
  "1408/09/14": ["مبعث پیامبر اکرم (ص)", 1],
  "1408/10/01": ["ولادت امام زمان (عج)", 1],
  "1408/11/07": ["شهادت امام علی (ع)", 1],
  "1408/11/16": ["عید سعید فطر", 1],
  "1408/11/17": ["تعطیل به مناسبت عید فطر", 1],
  "1408/11/22": ["پیروزی انقلاب اسلامی", 0],
  "1408/12/10": ["شهادت امام جعفر صادق (ع)", 1],
  "1408/12/29": ["روز ملی شدن صنعت نفت", 0],
  "1409/01/01": ["آغاز نوروز", 0],
  "1409/01/02": ["عید نوروز", 0],
  "1409/01/03": ["عید نوروز", 0],
  "1409/01/04": ["عید نوروز", 0],
  "1409/01/12": ["روز جمهوری اسلامی ایران", 0],
  "1409/01/13": ["روز طبیعت", 0],
  "1409/01/24": ["عید سعید قربان", 1],
  "1409/02/01": ["عید سعید غدیر خم", 1],
  "1409/02/22": ["تاسوعای حسینی", 1],
  "1409/02/23": ["عاشورای حسینی", 1],
  "1409/03/14": ["رحلت امام خمینی (ره)", 0],
  "1409/03/15": ["قیام 15 خرداد", 0],
  "1409/04/01": ["اربعین حسینی", 1],
  "1409/04/09": ["رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)", 1],
  "1409/04/11": ["شهادت امام رضا (ع)", 1],
  "1409/04/19": ["شهادت امام حسن عسکری (ع)", 1],
  "1409/04/28": ["ولادت پیامبر اکرم (ص) و امام جعفر صادق (ع)", 1],
  "1409/07/09": ["شهادت حضرت فاطمه زهرا (س)", 1],
  "1409/08/19": ["ولادت امام علی (ع)", 1],
  "1409/09/03": ["مبعث پیامبر اکرم (ص)", 1],
  "1409/09/20": ["ولادت امام زمان (عج)", 1],
  "1409/10/25": ["شهادت امام علی (ع)", 1],
  "1409/11/05": ["عید سعید فطر", 1],
  "1409/11/06": ["تعطیل به مناسبت عید فطر", 1],
  "1409/11/22": ["پیروزی انقلاب اسلامی", 0],
  "1409/11/29": ["شهادت امام جعفر صادق (ع)", 1],
  "1409/12/29": ["روز ملی شدن صنعت نفت", 0],
  "1410/01/01": ["آغاز نوروز", 0],
  "1410/01/02": ["عید نوروز", 0],
  "1410/01/03": ["عید نوروز", 0],
  "1410/01/04": ["عید نوروز", 0],
  "1410/01/12": ["روز جمهوری اسلامی ایران", 0],
  "1410/01/13": ["روز طبیعت", 0],
  "1410/01/14": ["عید سعید قربان", 1],
  "1410/01/22": ["عید سعید غدیر خم", 1],
  "1410/02/11": ["تاسوعای حسینی", 1],
  "1410/02/12": ["عاشورای حسینی", 1],
  "1410/03/14": ["رحلت امام خمینی (ره)", 0],
  "1410/03/15": ["قیام 15 خرداد", 0],
  "1410/03/21": ["اربعین حسینی", 1],
  "1410/03/29": ["رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)", 1],
  "1410/03/31": ["شهادت امام رضا (ع)", 1],
  "1410/04/08": ["شهادت امام حسن عسکری (ع)", 1],
  "1410/04/17": ["ولادت پیامبر اکرم (ص) و امام جعفر صادق (ع)", 1],
  "1410/06/30": ["شهادت حضرت فاطمه زهرا (س)", 1],
  "1410/08/08": ["ولادت امام علی (ع)", 1],
  "1410/08/22": ["مبعث پیامبر اکرم (ص)", 1],
  "1410/09/09": ["ولادت امام زمان (عج)", 1],
  "1410/10/15": ["شهادت امام علی (ع)", 1],
  "1410/10/24": ["عید سعید فطر", 1],
  "1410/10/25": ["تعطیل به مناسبت عید فطر", 1],
  "1410/11/18": ["شهادت امام جعفر صادق (ع)", 1],
  "1410/11/22": ["پیروزی انقلاب اسلامی", 0],
  "1410/12/29": ["روز ملی شدن صنعت نفت", 0],
};

/* ===== تم روشن/تاریک + زبان (v2.12.0) ===== */
/* اسکریپت اول صفحه: حالت و زبان ذخیره‌شده را قبل از رسم صفحه اعمال می‌کند (بدون چشمک زدن) */
const THEME_INIT = `(function(){var d=document.documentElement,t=null,l=null;try{t=localStorage.getItem('theme');l=localStorage.getItem('lang');}catch(e){}if(t!=='light'&&t!=='dark'){t=(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}if(l!=='en')l='fa';d.setAttribute('data-theme',t);d.setAttribute('data-lang',l);d.setAttribute('lang',l);d.setAttribute('dir',l==='en'?'ltr':'rtl');})();`;
/* دکمه‌های شناور: زبان + تغییر حالت (متن دکمهٔ زبان را i18n.js پر می‌کند) */
const THEME_BTN = '<div class="fab-group"><button type="button" id="langToggle" class="theme-fab" aria-label="Language"></button><button type="button" id="themeToggle" class="theme-fab" aria-label="تغییر حالت نمایش"></button></div>';
/* منطق دکمه: اگر کاربر حالتی را انتخاب نکرده باشد، با تغییر حالت سیستم هم خودکار عوض می‌شود */
const THEME_JS = `(function(){
  var root=document.documentElement, btn=document.getElementById('themeToggle');
  if(!btn) return;
  var SUN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  var MOON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  function isDark(){ return root.getAttribute('data-theme')==='dark'; }
  function paint(){
    var d=isDark();
    var en=root.getAttribute('data-lang')==='en';
    btn.innerHTML = d ? SUN : MOON;
    var t = en ? (d ? 'Light mode' : 'Dark mode') : (d ? 'حالت روشن' : 'حالت تاریک');
    btn.title = t;
    btn.setAttribute('aria-label', t);
  }
  function apply(t, save){
    root.setAttribute('data-theme', t);
    if(save){ try{ localStorage.setItem('theme', t); }catch(e){} }
    paint();
  }
  btn.addEventListener('click', function(){ apply(isDark() ? 'light' : 'dark', true); });
  document.addEventListener('langchange', paint);
  try{
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onChange = function(e){
      var s=null; try{ s=localStorage.getItem('theme'); }catch(x){}
      if(s!=='light' && s!=='dark') apply(e.matches ? 'dark' : 'light', false);
    };
    if(mq.addEventListener) mq.addEventListener('change', onChange);
    else if(mq.addListener) mq.addListener(onChange);
  }catch(e){}
  paint();
})();`;

/* ===== style.css (v2.19.8 — روشن/تاریک + ریسپانسیو موبایل + LTR + استثناها + انتخاب‌گر ساعت) ===== */
const ASSET_STYLE = `/* style.css — v2.19.8 (light/dark, mobile, rtl/ltr, exceptions, timepicker) */
@font-face {
  font-family: Vazirmatn;
  src: url('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-Regular.woff2') format('woff2');
  font-weight: normal;
  font-display: swap;
}
@font-face {
  font-family: Vazirmatn;
  src: url('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-Bold.woff2') format('woff2');
  font-weight: bold;
  font-display: swap;
}

/* ---------- حالت روشن (پیش‌فرض) ---------- */
:root {
  color-scheme: light;
  --c1: #6366f1; --c2: #06b6d4; --c3: #a855f7;
  --text: #1f2937; --text-light: #4b5563; --muted: #6b7280; --faint: #94a3b8;
  --line: #e5e7eb; --line-soft: #f0f0f0; --soft: #f3f4f6; --soft-2: #f0f0f0;
  --surface: #ffffff; --surface-2: #f9fafb;
  --hover: #eef2ff; --row-hover: #fafbfe; --zebra: #fafbfe;
  --placeholder: #cbd5e1; --hol-text: #b91c1c;
  --grad: linear-gradient(135deg, #6366f1, #a855f7 60%, #ec4899);
  --ok: #10b981; --ok-bg: #d1fae5; --warn: #f59e0b; --warn-bg: #fef3c7;
  --info: #3b82f6; --info-bg: #dbeafe; --err: #ef4444; --err-bg: #fee2e2;
  --shadow: 0 10px 28px rgba(0, 0, 0, .08);
  --shadow-lg: 0 30px 80px rgba(30, 27, 75, .18);
  --card-bg: rgba(255, 255, 255, .95);
  --card-border: rgba(255, 255, 255, .8);
  --blob-op: .35;
  --pub-bg: radial-gradient(1200px 700px at 80% -10%, #c7d2fe 0, transparent 60%), radial-gradient(900px 600px at 0% 110%, #a5f3fc 0, transparent 55%), #eef2ff;
  --admin-bg: linear-gradient(180deg, #eef2ff 0, #f9fafb 300px) no-repeat, #f9fafb;
  --i1-bg: #ede9fe; --i1-fg: #6d28d9;
  --i2-bg: #d1fae5; --i2-fg: #059669;
  --i3-bg: #fef3c7; --i3-fg: #d97706;
  --i4-bg: #fce7f3; --i4-fg: #db2777;
}

/* ---------- حالت تاریک ---------- */
html[data-theme="dark"] {
  color-scheme: dark;
  --text: #e5e7eb; --text-light: #cbd5e1; --muted: #9ca3af; --faint: #64748b;
  --line: #334155; --line-soft: #1e293b; --soft: #1f2937; --soft-2: #273142;
  --surface: #111827; --surface-2: #0f172a;
  --hover: rgba(99, 102, 241, .18); --row-hover: rgba(99, 102, 241, .08); --zebra: rgba(255, 255, 255, .02);
  --placeholder: #475569; --hol-text: #fca5a5;
  --ok: #34d399; --ok-bg: rgba(16, 185, 129, .16);
  --warn: #fbbf24; --warn-bg: rgba(245, 158, 11, .16);
  --info: #60a5fa; --info-bg: rgba(59, 130, 246, .18);
  --err: #f87171; --err-bg: rgba(239, 68, 68, .16);
  --shadow: 0 10px 28px rgba(0, 0, 0, .35);
  --shadow-lg: 0 30px 80px rgba(0, 0, 0, .6);
  --card-bg: rgba(17, 24, 39, .92);
  --card-border: rgba(148, 163, 184, .18);
  --blob-op: .45;
  --pub-bg: radial-gradient(1200px 700px at 80% -10%, #4338ca 0, transparent 60%), radial-gradient(900px 600px at 0% 110%, #0e7490 0, transparent 55%), #0a0e27;
  --admin-bg: linear-gradient(180deg, #1e1b4b 0, #0b1120 300px) no-repeat, #0b1120;
  --i1-bg: rgba(109, 40, 217, .25); --i1-fg: #c4b5fd;
  --i2-bg: rgba(5, 150, 105, .25); --i2-fg: #6ee7b7;
  --i3-bg: rgba(217, 119, 6, .25); --i3-fg: #fcd34d;
  --i4-bg: rgba(219, 39, 119, .25); --i4-fg: #f9a8d4;
}

* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
html, body { margin: 0; padding: 0; }
body {
  min-height: 100vh; min-height: 100dvh; color: var(--text);
  font-family: Vazirmatn, sans-serif; line-height: 1.6; font-size: 15px;
  transition: background-color .3s, color .3s;
}
a { color: var(--c1); text-decoration: none; }

/* دکمه‌های شناور (زبان + تغییر حالت) — بالای صفحه، گوشهٔ چپ (در حالت انگلیسی: گوشهٔ راست) */
.fab-group {
  position: fixed; top: calc(12px + env(safe-area-inset-top, 0px)); left: 12px; z-index: 200;
  display: flex; gap: 8px; direction: ltr;
}
html[dir="ltr"] .fab-group { left: auto; right: 12px; }
.theme-fab {
  width: 44px; height: 44px; padding: 0; border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid var(--line); background: var(--surface); color: var(--text);
  box-shadow: var(--shadow); cursor: pointer;
  font-family: Vazirmatn, sans-serif; font-size: 13px; font-weight: bold; line-height: 1;
  -webkit-tap-highlight-color: transparent;
  transition: transform .2s, color .2s, background-color .3s, box-shadow .2s;
}
.theme-fab:hover { transform: translateY(-2px); color: var(--c1); box-shadow: 0 14px 30px rgba(99, 102, 241, .25); }
.theme-fab:active { transform: translateY(0); }
.theme-fab:focus-visible { outline: 2px solid var(--c1); outline-offset: 2px; }
.theme-fab svg { width: 22px; height: 22px; }
@media print { .fab-group { display: none; } }

/* =============== صفحه عمومی =============== */
body.public {
  display: flex; align-items: flex-start; justify-content: center; padding: 60px 16px 20px; overflow-x: hidden;
  background: var(--pub-bg);
}
.blob { position: fixed; border-radius: 50%; filter: blur(70px); opacity: var(--blob-op); pointer-events: none; animation: float 14s ease-in-out infinite; }
.b1 { width: 380px; height: 380px; background: #6366f1; top: -90px; right: -60px; }
.b2 { width: 320px; height: 320px; background: #06b6d4; bottom: -80px; left: -60px; animation-delay: -5s; }
.b3 { width: 260px; height: 260px; background: #ec4899; top: 45%; left: 55%; opacity: .25; animation-delay: -9s; }
@keyframes float { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,-35px) scale(1.12); } }

.card {
  position: relative; z-index: 1; width: 100%; max-width: 400px; margin: auto; padding: 0 26px 16px; text-align: center;
  background: var(--card-bg); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--card-border); border-radius: 32px;
  box-shadow: var(--shadow-lg);
}
.logo {
  width: 80px; height: 80px; margin: -40px auto 10px; border-radius: 26px; transform: rotate(-6deg);
  display: flex; align-items: center; justify-content: center; color: #fff; background: var(--grad);
  box-shadow: 0 16px 32px rgba(99, 102, 241, .5);
}
.logo svg { transform: rotate(6deg); animation: pulse 3s ease-in-out infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .85; } }
h1 { margin: 8px 0 0; font-size: 24px; font-weight: bold; }
.clock { font-size: 42px; font-weight: bold; letter-spacing: 1px; direction: ltr; line-height: 1.2;
  background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; margin: 2px 0; }
.date-chip { display: inline-block; margin: 6px 0 18px; padding: 4px 16px; border-radius: 99px; font-size: 13px;
  color: var(--muted); background: var(--soft); border: 1px solid var(--line); min-height: 28px; }

.code-wrap { position: relative; margin-bottom: 6px; }
.code {
  width: 100%; padding: 16px 10px 18px; font-size: 32px; letter-spacing: 14px; text-align: center; direction: ltr;
  font-family: monospace; color: var(--text); border: 2px solid var(--line); border-radius: 18px; outline: none;
  background: var(--soft);
}
.code:focus { border-color: var(--c1); background: var(--surface); box-shadow: 0 0 0 5px rgba(99, 102, 241, .16); }
.code::placeholder { letter-spacing: 10px; color: var(--placeholder); }

.btn {
  position: relative; overflow: hidden; width: 100%; margin-top: 12px; padding: 16px; font-size: 18px;
  font-family: Vazirmatn; font-weight: bold; color: #fff; border: 0; border-radius: 18px; cursor: pointer;
  background: var(--grad); box-shadow: 0 12px 28px rgba(99, 102, 241, .4); transition: .2s;
}
.btn::after { content: ""; position: absolute; top: 0; bottom: 0; width: 60px; left: -90px;
  background: linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent); transform: skewX(-20deg); }
.btn:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(99, 102, 241, .5); }
.btn:hover::after { left: 130%; transition: left .8s; }
.btn:active { transform: translateY(0); }
.btn:disabled { opacity: .6; cursor: wait; transform: none; }
.hint { color: var(--muted); font-size: 13px; margin: 14px 0 0; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-left: 6px; vertical-align: -2px; }
.dot.in { background: #10b981; } .dot.out { background: #f59e0b; }
.foot { margin-top: 14px; font-size: 11px; color: var(--faint); }

.result { display: none; position: relative; overflow: hidden; margin-top: 16px; padding: 18px 14px 22px; border-radius: 20px; }
.result.show { display: block; animation: pop .35s cubic-bezier(.2, 1.4, .4, 1); }
.result.leave { opacity: 0; transform: translateY(8px); transition: .3s; }
.result-bg { position: fixed; inset: 0; z-index: 1000; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(2, 6, 23, .6); }
.result-bg.on { display: flex; }
.result-bg .result { width: min(100%, 440px); margin-top: 0; padding: 34px 26px 36px; text-align: center; border-radius: 24px; border: 1px solid rgba(255, 255, 255, .14); box-shadow: 0 30px 80px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 255, 255, .15); background: linear-gradient(160deg, #1e293b, #0f172a); color: #fff; text-shadow: 0 1px 2px rgba(0, 0, 0, .25); }
.result-bg .result.in   { background: linear-gradient(145deg, #059669, #065f46); color: #fff; }
.result-bg .result.out  { background: linear-gradient(145deg, #f59e0b, #b45309); color: #fff; }
.result-bg .result.done { background: linear-gradient(145deg, #3b82f6, #1e3a8a); color: #fff; }
.result-bg .result.err  { background: linear-gradient(145deg, #ef4444, #991b1b); color: #fff; }
.result-bg .r-icon { width: 72px; height: 72px; margin: 0 auto 16px; padding: 0; appearance: none; color: #fff; cursor: pointer; background: rgba(255, 255, 255, .18) !important; border: 2px solid rgba(255, 255, 255, .4); box-shadow: 0 8px 22px rgba(0, 0, 0, .25); transition: transform .2s ease, background .2s ease; }
.result-bg .r-icon:hover, .result-bg .r-icon:focus-visible { transform: scale(1.08); background: rgba(255, 255, 255, .28) !important; outline: none; }
.result-bg .r-title { font-size: 20px; font-weight: 700; line-height: 1.7; }
.result-bg .r-name { font-size: 18px; font-weight: 600; margin-top: 4px; }
.result-bg .r-meta { font-size: 15px; opacity: .92; margin-top: 6px; }
.result-bg .r-note { background: rgba(255, 255, 255, .96); color: #0f172a; font-size: 14px; font-weight: 700; padding: 7px 20px; margin-top: 14px; box-shadow: 0 4px 12px rgba(0, 0, 0, .18); text-shadow: none; }
.result-bg .r-bar { background: rgba(255, 255, 255, .75); opacity: 1; height: 4px; }
.r-icon { width: 50px; height: 50px; margin: 0 auto 8px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; }
.r-title { font-weight: bold; font-size: 17px; }
.r-name { font-size: 16px; margin-top: 3px; font-weight: 500; }
.r-meta { font-size: 13px; opacity: .85; margin-top: 4px; }
.r-note { display: inline-block; margin-top: 9px; padding: 5px 18px; border-radius: 99px; font-size: 13px; font-weight: bold; background: var(--surface); }
.r-bar { position: absolute; bottom: 0; right: 0; height: 4px; width: 100%; background: currentColor; opacity: .6;
  animation: shrink var(--hide, 5000ms) linear forwards; transform-origin: right; }
.result.in   { background: var(--ok-bg);   color: var(--ok); }   .result.in .r-icon   { background: #10b981; }
.result.out  { background: var(--warn-bg); color: var(--warn); } .result.out .r-icon  { background: #f59e0b; }
.result.done { background: var(--info-bg); color: var(--info); } .result.done .r-icon { background: #3b82f6; }
.result.err  { background: var(--err-bg);  color: var(--err); }  .result.err .r-icon  { background: #ef4444; }
.r-note.late { color: var(--err); } .r-note.early { color: var(--warn); } .r-note.ontime { color: var(--ok); } .r-note.info { color: var(--info); }
@keyframes pop { from { transform: scale(.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes shrink { from { transform: scaleX(1); } to { transform: scaleX(0); } }

/* =============== پنل مدیریت =============== */
body.admin { background: var(--admin-bg); }
.topbar {
  position: sticky; top: 0; z-index: 30; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 12px; padding: 12px 24px; background: var(--surface);
  border-bottom: 1px solid var(--line); box-shadow: 0 2px 12px rgba(0, 0, 0, .05);
}
.brand { display: flex; align-items: center; gap: 12px; font-weight: bold; font-size: 17px; }
.brand .mark { width: 38px; height: 38px; border-radius: 14px; background: var(--grad); color: #fff;
  display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(99, 102, 241, .35); }
.brand small { color: var(--muted); font-weight: normal; font-size: 12px; background: var(--soft); padding: 2px 10px; border-radius: 99px; }
.nav a { color: var(--text-light); padding: 8px 16px; border-radius: 12px; margin-left: 4px; display: inline-block; font-size: 14px; transition: .15s; }
.nav a:hover { background: var(--soft); color: var(--text); }
.nav a.active { color: #fff; background: var(--grad); box-shadow: 0 6px 16px rgba(99, 102, 241, .35); }
.wrap { max-width: 1100px; margin: 28px auto; padding: 0 16px; }

.page-title { display: flex; align-items: baseline; gap: 10px; margin: 0 0 20px; }
.page-title h1 { margin: 0; font-size: 24px; font-weight: bold; }
.page-title span { color: var(--muted); font-size: 13px; }

.panel { background: var(--surface); border-radius: 22px; padding: 24px; margin-bottom: 22px; box-shadow: var(--shadow); border: 1px solid var(--line-soft); }
.panel h2 { margin: 0 0 16px; font-size: 17px; display: flex; align-items: center; gap: 10px; font-weight: bold; }
.panel h2::before { content: ""; width: 5px; height: 20px; border-radius: 4px; background: var(--grad); }

.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin-bottom: 22px; }
.stat { display: flex; align-items: center; gap: 14px; background: var(--surface); border-radius: 18px; padding: 18px;
  box-shadow: var(--shadow); border: 1px solid var(--line-soft); transition: .2s; }
.stat:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(0, 0, 0, .1); }
.stat .ico { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; flex: none; }
.ic { display: inline-block; vertical-align: middle; flex: none; }
.stat b { display: block; font-size: 28px; line-height: 1.2; font-weight: bold; }
.stat span { font-size: 12px; color: var(--muted); margin-top: 2px; }
.i1 { background: var(--i1-bg); color: var(--i1-fg); } .i2 { background: var(--i2-bg); color: var(--i2-fg); }
.i3 { background: var(--i3-bg); color: var(--i3-fg); } .i4 { background: var(--i4-bg); color: var(--i4-fg); }

.flash { padding: 14px 18px; border-radius: 16px; margin-bottom: 18px; font-weight: bold; overflow: hidden;
  animation: flashOut .5s ease 5s forwards; box-shadow: var(--shadow); }
.flash.ok  { background: var(--ok-bg);  color: var(--ok); }
.flash.err { background: var(--err-bg); color: var(--err); }
@keyframes flashOut { to { opacity: 0; max-height: 0; padding: 0 18px; margin: 0; } }

.field, select.field {
  padding: 11px 14px; font-size: 14px; font-family: Vazirmatn; border: 1.5px solid var(--line); color: var(--text);
  border-radius: 12px; outline: none; background: var(--soft); width: 100%; min-width: 0; transition: .15s;
}
.field:focus { border-color: var(--c1); background: var(--surface); box-shadow: 0 0 0 4px rgba(99, 102, 241, .12); }
.field:disabled { opacity: .5; }
.ltr { direction: ltr; text-align: center; }
.row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 10px; }
.row > * { flex: 1 1 150px; }
.row > .auto { flex: 0 0 auto; }
.radio { display: flex; gap: 6px; align-items: center; font-size: 14px; cursor: pointer; }

.btn-s {
  padding: 10px 18px; font-size: 13px; font-family: Vazirmatn; border: 0; border-radius: 12px; cursor: pointer;
  background: var(--grad); color: #fff; display: inline-block; white-space: nowrap; transition: .15s;
  box-shadow: 0 6px 16px rgba(99, 102, 241, .25);
}
.btn-s:hover { transform: translateY(-1px); filter: brightness(1.06); }
.btn-s.gray  { background: var(--soft-2); color: var(--text); box-shadow: none; }
.btn-s.green { background: linear-gradient(135deg, #10b981, #059669); box-shadow: 0 6px 16px rgba(5, 150, 105, .25); }

/* ---------- صفحهٔ کاربران: کارت هر فرد ---------- */
.ulist { display: grid; gap: 14px; }
.ucard { display: block; background: var(--surface-2); border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px; }
.ucard:hover { border-color: var(--faint); }
.ucard-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.uavatar { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; flex: 0 0 auto; background: var(--grad); color: #fff; font-weight: bold; font-size: 15px; }
.uname { flex: 1 1 180px; min-width: 0; font-weight: bold; font-size: 16px; color: var(--text); }
.uname small { display: block; font-weight: normal; font-size: 12px; color: var(--muted); margin-top: 3px; }
.uabs { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; font-size: 12px; color: var(--muted); }
.ufields { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px 14px; }
.uf { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.uf > span { font-size: 12px; color: var(--muted); font-weight: 600; }
.uf .field { width: 100%; }
.ucard-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 14px; padding-top: 14px; border-top: 1px dashed var(--line); }
.ucard-bar .ucard-del { margin-inline-start: auto; }
.uadd-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 14px; padding-top: 14px; border-top: 1px dashed var(--line); }
.uadd-bar .field { max-width: 160px; }
.uf-label { font-size: 13px; color: var(--muted); font-weight: 600; }
.uhint { font-size: 12px; color: var(--muted); }

.tbl-wrap { overflow: auto; max-height: 600px; border-radius: 14px; border: 1px solid var(--line); }
table.tbl { width: 100%; border-collapse: collapse; font-size: 14px; }
.tbl th { position: sticky; top: 0; z-index: 10; background: var(--surface-2); color: var(--muted); font-size: 12px; font-weight: bold; }
.tbl th, .tbl td { padding: 12px 14px; text-align: right; white-space: nowrap; border-bottom: 1px solid var(--line); }
.tbl tbody tr:nth-child(even) td { background: var(--zebra); }
.tbl tbody tr:hover td { background: var(--hover); }
.tbl tr:last-child td { border-bottom: 0; }
.badge { display: inline-block; padding: 3px 12px; border-radius: 99px; font-size: 12px; font-weight: bold; background: var(--info-bg); color: var(--info); }
.badge.warn { background: var(--warn-bg); color: var(--warn); }
.badge.ok   { background: var(--ok-bg);   color: var(--ok); }
.empty { text-align: center; color: var(--muted); padding: 32px 16px; }
.note { font-size: 12px; color: var(--muted); margin: 10px 0; }

.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0; }
.chip { padding: 6px 14px; border-radius: 99px; font-size: 13px; background: var(--soft); border: 1px solid var(--line); color: var(--text-light); cursor: pointer; transition: .15s; }
.chip:hover { border-color: var(--c1); background: var(--hover); color: var(--c1); font-weight: 500; }

.panel-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
.panel-head h2 { margin: 0; }
.badge.late { background: var(--err-bg); color: var(--err); }
.badge.auto { background: var(--soft); color: var(--muted); }
.dur-big { display: block; font-size: 18px; font-weight: bold; padding: 8px 0; }
.daychk { display: inline-flex; gap: 6px; align-items: center; padding: 6px 14px; border-radius: 99px; font-size: 13px; background: var(--soft); border: 1px solid var(--line); cursor: pointer; }
textarea.field { resize: vertical; font-family: Vazirmatn; }
.shift-no { width: 28px; height: 28px; border-radius: 50%; background: var(--soft); text-align: center; line-height: 28px; font-weight: bold; }
.btn-s { text-decoration: none; text-align: center; }
.lbl { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; font-weight: 500; }

@media (max-width: 760px) {
  .stats { grid-template-columns: 1fr 1fr; }
  .topbar { padding: 10px 12px; }
  .nav a { padding: 6px 10px; font-size: 13px; }
}

/* فضای دکمهٔ تغییر حالت در نوار بالای پنل */

/* =============== تقویم تعطیلات (v2.5.0) =============== */
.btn-s.red { background: linear-gradient(135deg, #ef4444, #dc2626); box-shadow: 0 6px 16px rgba(220, 38, 38, .25); display: inline-flex; align-items: center; gap: 4px; }
.jcal { max-width: 340px; }
.jcal-bar { display: flex; gap: 8px; align-items: center; margin-bottom: 12px; }
.jcal-bar .jcal-sel { flex: 1; padding: 6px 8px; font-size: 13px; }
.jcal-nav { flex: none; width: 32px; height: 32px; border: 1px solid var(--line); background: var(--soft); border-radius: 12px; cursor: pointer; color: var(--text); display: flex; align-items: center; justify-content: center; }
.jcal-nav:hover { background: var(--hover); color: var(--c1); }
.jcal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; }
.jcal-wd { text-align: center; font-size: 11px; color: var(--muted); font-weight: bold; padding: 4px 0; }
.jcal-wd.fri, .jcal-cell.fri { color: var(--err); }
.jcal-cell { position: relative; aspect-ratio: 1 / 1; min-height: 0; border: 1.5px solid transparent; border-radius: 8px; background: var(--soft); font-family: Vazirmatn; font-size: 12px; color: var(--text); cursor: pointer; padding: 0; }
.jcal-cell.blank { background: none; border: 0; cursor: default; }
.jcal-cell:not(.blank):hover { border-color: var(--c1); }
.jcal-cell.hol { background: var(--err-bg); color: var(--hol-text); font-weight: bold; }
.jcal-cell.offi { border: 1.5px dashed #f59e0b; }
.jcal-cell.today { box-shadow: 0 0 0 2px var(--c1); }
.jcal-cell.sel { outline: 2px solid var(--c3); outline-offset: 1px; }
.jcal-cell.rule::after { content: ""; position: absolute; top: 5px; left: 5px; width: 7px; height: 7px; border-radius: 50%; background: #f59e0b; }
.jcal-legend { display: flex; flex-wrap: wrap; gap: 14px; margin: 12px 0; font-size: 12px; color: var(--muted); }
.jcal-sw { display: inline-block; width: 14px; height: 14px; border-radius: 5px; vertical-align: -2px; background: var(--soft); }
.jcal-sw.hol { background: var(--err-bg); } .jcal-sw.offi { border: 1.5px dashed #f59e0b; }
.jcal-sw.today { box-shadow: 0 0 0 2px var(--c1); } .jcal-sw.rule { background: #f59e0b; border-radius: 50%; width: 9px; height: 9px; }
.jcal-day { background: var(--surface-2); border: 1px solid var(--line); border-radius: 12px; padding: 10px; font-size: 13px; margin-bottom: 12px; }
.jcal-day-t { font-weight: bold; margin-bottom: 4px; }
.jcal-day-o { font-size: 13px; color: var(--warn); margin-bottom: 8px; }
.jcal-rule { margin-top: 10px; }
.jcal-list { margin-bottom: 12px; }
.jcal-list-t { font-size: 13px; font-weight: bold; margin-bottom: 6px; }
.jcal-li { display: flex; gap: 10px; align-items: center; width: 100%; text-align: right; padding: 8px 10px; border: 0; border-top: 1px solid var(--line); background: none; color: var(--text); font-family: Vazirmatn; font-size: 13px; cursor: pointer; }
.jcal-li:hover { background: var(--hover); }
.jcal-li b { width: 24px; } .jcal-li span { flex: 1; } .jcal-li.off span { color: var(--muted); }
.jcal-none { color: var(--muted); font-size: 13px; padding: 8px 0; }
.jcal-act { display: flex; flex-wrap: wrap; gap: 8px; }

/* جریمه‌ها (v2.5.1) */
.prow { display: grid; grid-template-columns: 1.3fr 1.6fr 1fr auto; gap: 8px; align-items: center; padding: 10px 0; border-top: 1px solid var(--line); }
.prow.phead { font-size: 12px; color: var(--muted); font-weight: bold; border-top: 0; }
.prow .acts { display: flex; gap: 6px; }
.fine { color: var(--err); font-weight: bold; }
@media (max-width: 760px) { .prow { grid-template-columns: 1fr 1fr; } .prow.phead { display: none; } }

/* انتخاب‌گر تاریخ (v2.5.2) */
.jdp { position: fixed; z-index: 100; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px; box-shadow: var(--shadow-lg); direction: rtl; font-size: 13px; }
.jdp-bar { display: flex; gap: 4px; align-items: center; margin-bottom: 8px; }
.jdp-nav { flex: none; width: 32px; height: 32px; border: 1px solid var(--line); background: var(--soft); color: var(--text); border-radius: 8px; cursor: pointer; font-size: 16px; line-height: 1; font-family: Vazirmatn; }
.jdp-nav:hover { background: var(--hover); color: var(--c1); }
.jdp-sel { flex: 1; min-width: 0; padding: 4px 4px; font-family: Vazirmatn; font-size: 12px; color: var(--text); border: 1px solid var(--line); border-radius: 8px; background: var(--soft); }
.jdp-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
.jdp-wd { text-align: center; color: var(--muted); font-weight: bold; padding: 2px 0; }
.jdp-wd.fri, .jdp-c.fri { color: var(--err); }
.jdp-c { aspect-ratio: 1 / 1; border: 0; border-radius: 8px; background: none; font-family: Vazirmatn; font-size: 13px; cursor: pointer; padding: 0; color: var(--text); }
.jdp-c.blank { cursor: default; }
.jdp-c:not(.blank):hover { background: var(--hover); }
.jdp-c.today { box-shadow: inset 0 0 0 1.5px var(--c1); }
.jdp-c.sel { background: var(--c1); color: #fff; }
.jdp-foot { display: flex; justify-content: space-between; margin-top: 8px; }
.jdp-link { border: 0; background: none; color: var(--c1); font-family: Vazirmatn; font-size: 12px; cursor: pointer; }
.jdate-text { unicode-bidi: isolate; direction: rtl; }

/* =============== انتخاب‌گر ساعت (v2.14.0) =============== */
input.tpick {
  cursor: pointer; padding-left: 40px; padding-right: 14px; font-variant-numeric: tabular-nums;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: 12px center; background-size: 18px;
}
input.tpick:focus { background-color: var(--surface); }
.tp {
  position: fixed; z-index: 300; width: 292px; padding: 10px; direction: ltr; text-align: center;
  background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: 18px;
  box-shadow: var(--shadow-lg); font-family: Vazirmatn, sans-serif; animation: tpIn .15s ease-out;
}
@keyframes tpIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.tp-read { font-size: 22px; font-weight: bold; letter-spacing: 1px; line-height: 1.2; margin-bottom: 2px;
  background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.tp-lbl { direction: rtl; font-size: 12px; color: var(--muted); font-weight: bold; margin: 6px 0 4px; }
html[dir="ltr"] .tp-lbl { direction: ltr; }
.tp-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 5px; }
.tp-b {
  height: 30px; padding: 0; border: 1px solid var(--line); border-radius: 9px; background: var(--soft);
  color: var(--text); font-family: Vazirmatn, sans-serif; font-size: 14px; cursor: pointer;
  -webkit-tap-highlight-color: transparent; transition: background-color .12s, border-color .12s;
}
.tp-b:hover { border-color: var(--c1); background: var(--hover); }
.tp-b.sel { background: var(--c1); border-color: var(--c1); color: #fff; font-weight: bold; }
.tp-b:disabled { opacity: .35; cursor: not-allowed; background: var(--soft); border-color: var(--line); }
.tp-b:disabled:hover { background: var(--soft); border-color: var(--line); }
.tp-fine { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 7px; }
.tp-fine .tp-b { width: 56px; height: 28px; }
.tp-fl { direction: rtl; font-size: 12px; color: var(--muted); }
.tp-foot { display: flex; gap: 8px; margin-top: 10px; direction: rtl; }
.tp-foot .btn-s { flex: 1; padding: 10px 6px; }
.tp-back { position: fixed; inset: 0; z-index: 299; background: rgba(0, 0, 0, .4); }
.tp.sheet {
  left: 8px; right: 8px; top: auto; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); width: auto;
  border-radius: 22px; padding: 16px; animation: tpUp .2s ease-out;
}
@keyframes tpUp { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
.tp.sheet .tp-b { height: 40px; font-size: 15px; }
.tp.sheet .tp-fine .tp-b { height: 36px; }
@media print { .tp, .tp-back { display: none; } }

/* =============== استثناها (v2.13.0) =============== */
.exc-card { border: 1px solid var(--line); border-radius: 14px; padding: 14px; margin-bottom: 12px; background: var(--surface-2); }
.exc-card .chips { margin: 4px 0 10px; }
.bk-dev { border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; margin-bottom: 10px; background: var(--surface-2); }
.bk-dev-h { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.bk-dev-h b { font-size: 15px; }
.bk-drv { display: flex; align-items: flex-start; gap: 10px; margin-top: 10px; flex-wrap: wrap; }
.bk-letter { min-width: 44px; text-align: center; padding: 4px 10px; border-radius: 8px; background: var(--info-bg); color: var(--info); font-weight: bold; font-size: 13px; }
.bk-letter.net { background: var(--soft); color: var(--text-light); }
.bk-files { display: flex; flex-direction: column; gap: 4px; font-size: 12px; min-width: 0; word-break: break-all; }
.exc-card .row:last-child { margin-bottom: 0; }
.exc-time { max-width: 160px; }
.exc-locked { opacity: .5; cursor: not-allowed; }
/* منوی کشویی شیفت‌ها در فرم استثنا */
.shdd { border: 1px solid var(--line); border-radius: 12px; background: var(--soft); margin: 4px 0 10px; }
.shdd > summary { list-style: none; cursor: pointer; padding: 10px 14px; font-size: 14px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.shdd > summary::-webkit-details-marker { display: none; }
.shdd > summary::after { content: '▾'; color: var(--muted); transition: transform .15s; }
.shdd[open] > summary::after { transform: rotate(180deg); }
.shdd-body { display: flex; flex-direction: column; gap: 6px; padding: 4px 12px 12px; }
.shrow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
.shrow .exUntil { width: 130px; max-width: 100%; }
.exUntil:disabled { opacity: .4; }
@media (max-width: 760px) { .exc-time { max-width: none; } }

/* =============== حالت انگلیسی (LTR) — v2.12.0 =============== */
html[dir="ltr"] .tbl th, html[dir="ltr"] .tbl td { text-align: left; }
html[dir="ltr"] .jcal-li { text-align: left; }
html[dir="ltr"] .jdp { direction: ltr; }
html[dir="ltr"] .dot { margin-left: 0; margin-right: 6px; }
html[dir="ltr"] .nav a { margin-left: 0; margin-right: 4px; }
html[dir="ltr"] .jdp-nav, html[dir="ltr"] .jcal-nav svg { transform: scaleX(-1); }
html[dir="ltr"] .jcal-cell.rule::after { left: auto; right: 5px; }
html[dir="ltr"] .jdate-text { direction: ltr; }

/* فضای دکمه‌های شناور در نوار بالای پنل (دو دکمه) */
.topbar { padding-left: 124px; }
html[dir="ltr"] .topbar { padding-left: 24px; padding-right: 124px; }

/* =============== ریسپانسیو موبایل — v2.12.0 =============== */
@media (max-width: 760px) {
  body { font-size: 14px; }
  .fab-group { position: absolute; top: calc(10px + env(safe-area-inset-top, 0px)); left: 10px; gap: 6px; }
  html[dir="ltr"] .fab-group { left: auto; right: 10px; }
  .theme-fab { width: 40px; height: 40px; border-radius: 12px; }

  /* نوار بالای پنل: ردیف اول نام برنامه، ردیف دوم منوی قابل اسکرول افقی */
  .topbar, html[dir="ltr"] .topbar { position: static; flex-direction: column; align-items: stretch; gap: 8px; padding: 12px 12px 8px; }
  .brand { font-size: 14px; gap: 8px; max-width: calc(100% - 100px); line-height: 1.4; }
  .brand .mark { width: 32px; height: 32px; border-radius: 11px; }
  .nav { display: flex; gap: 6px; overflow-x: auto; width: 100%; padding: 2px 0 6px; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
  .nav::-webkit-scrollbar { display: none; }
  .nav a, html[dir="ltr"] .nav a { flex: none; white-space: nowrap; margin: 0; padding: 9px 14px; font-size: 13px; background: var(--soft); }
  .nav a.active { background: var(--grad); }

  .wrap { margin: 14px auto; padding: 0 12px calc(16px + env(safe-area-inset-bottom, 0px)); }
  .page-title { flex-wrap: wrap; gap: 2px 10px; margin-bottom: 14px; }
  .page-title h1 { font-size: 20px; }
  .panel { padding: 16px; border-radius: 18px; margin-bottom: 16px; }
  .panel h2 { font-size: 16px; margin-bottom: 12px; }

  /* فرم‌ها و دکمه‌ها (۱۶ پیکسل = جلوگیری از زوم خودکار iOS) */
  .field, select.field, .code { font-size: 16px; }
  .field, select.field { padding: 12px 14px; min-height: 44px; }
  .row > * { flex: 1 1 100%; }
  .row > .auto { flex: 1 1 auto; }
  .row > .radio.auto { flex: 1 1 100%; }
  .btn-s { padding: 12px 16px; min-height: 44px; font-size: 14px; }
  .daychk, .chip { padding: 10px 14px; }
  .jcal-act .btn-s { flex: 1 1 100%; white-space: normal; }

  /* کارت‌های آمار */
  .stats { gap: 10px; margin-bottom: 16px; }
  .stat { padding: 12px; gap: 10px; border-radius: 16px; }
  .stat .ico { width: 44px; height: 44px; border-radius: 13px; }
  .stat b { font-size: 22px; }

  /* جدول‌ها */
  .tbl-wrap { max-height: 70vh; }
  table.tbl { font-size: 13px; }
  .tbl th, .tbl td { padding: 10px 10px; }

  /* کارت کاربران */
  .ucard { padding: 14px; }
  .ucard-bar .btn-s { flex: 1 1 auto; text-align: center; }
  .ucard-bar .ucard-del { margin-inline-start: 0; }

  /* تقویم تعطیلات */
  .jcal { max-width: 100%; }
  .jcal-wd { font-size: 10px; overflow: hidden; }
  .jcal-cell { font-size: 13px; }
  .jcal-nav { width: 38px; height: 38px; }
  .jdp-c { min-height: 32px; }

  /* صفحهٔ ثبت ورود/خروج */
  body.public { padding: 56px 12px calc(16px + env(safe-area-inset-bottom, 0px)); }
  .card { padding: 0 18px 14px; border-radius: 26px; }
  .logo { width: 70px; height: 70px; margin-top: -35px; border-radius: 22px; }
  h1 { font-size: 21px; }
  .clock { font-size: 36px; }
  .code { font-size: 28px; letter-spacing: 10px; padding: 14px 8px 16px; }
  .code::placeholder { letter-spacing: 8px; }
  .btn { padding: 15px; font-size: 17px; border-radius: 16px; }
  .blob { filter: blur(50px); }
  .b3 { display: none; }
}
@media (max-width: 480px) {
  .prow { grid-template-columns: 1fr; }
  .brand small { display: none; }
  .code { font-size: 26px; letter-spacing: 8px; }
  .clock { font-size: 32px; }
  .panel-head { align-items: stretch; }
  .panel-head .field { max-width: none !important; }
}
@media (max-width: 360px) {
  .stat { flex-direction: column; align-items: flex-start; }
  .page-title h1 { font-size: 18px; }
}
`;

/* ===== script.js (بدون تغییر) ===== */
const ASSET_SCRIPT = `/* script.js — v2.6.0 */
const RESULT_HIDE_MS = 5000;   // مدت نمایش پیام‌ها (میلی‌ثانیه)
const INPUT_CLEAR_MS = 10000;  // پاک شدن خودکار عدد اگر تایید زده نشد (میلی‌ثانیه) — 0 = غیرفعال

const input   = document.getElementById('code');
const btn     = document.getElementById('submit');
const result  = document.getElementById('result');
const resultBg = document.getElementById('resultBg');
let hideTimer = null, leaveTimer = null, clearTimer = null, busy = false;

/* آیکون‌های SVG (جایگزین ایموجی) */
const SVG = p => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
const ICONS = {
  in:   SVG('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  out:  SVG('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
  done: SVG('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'),
  err:  SVG('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')
};

/* ساعت و تاریخ شمسی: همیشه به وقت تهران (مثل سرور) و با ارقام انگلیسی؛ قالب «جمعه / 8 آبان / 1405» */
const TZ = 'Asia/Tehran';
const J_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const J_WDAYS  = { Sunday: 'یکشنبه', Monday: 'دوشنبه', Tuesday: 'سه‌شنبه', Wednesday: 'چهارشنبه', Thursday: 'پنجشنبه', Friday: 'جمعه', Saturday: 'شنبه' };
const J_FMT  = new Intl.DateTimeFormat('en-u-ca-persian', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' });
const WD_FMT = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' });
const T_FMT  = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
function jalaliLabel(d) {
  const p = {};
  J_FMT.formatToParts(d).forEach(x => { p[x.type] = x.value; });
  const y = p.relatedYear || p.year;
  return (J_WDAYS[WD_FMT.format(d)] || '') + ' / ' + parseInt(p.day, 10) + ' ' + J_MONTHS[parseInt(p.month, 10) - 1] + ' / ' + y;
}

/* ساعت و تاریخ زنده: هر ثانیه از نو محاسبه می‌شود، پس نیمه‌شب تاریخ خودش عوض می‌شود */
const clockEl = document.getElementById('clock');
const dateEl  = document.getElementById('date');
let lastDateText = '';
function tick() {
  const now = new Date();
  clockEl.textContent = T_FMT.format(now);
  const dt = jalaliLabel(now);
  if (dt !== lastDateText) { dateEl.textContent = dt; lastDateText = dt; }
}
tick(); setInterval(tick, 1000);
/* وقتی تب دوباره دیده شد (مرورگر تایمر تب پنهان را کند می‌کند) بلافاصله به‌روز شود */
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
window.addEventListener('focus', tick);

/* پاک شدن خودکار عدد (بدون هیچ انیمیشنی) */
function stopIdle() { clearTimeout(clearTimer); }
function startIdle() {
  stopIdle();
  if (!input.value || INPUT_CLEAR_MS <= 0) return;
  clearTimer = setTimeout(() => { input.value = ''; }, INPUT_CLEAR_MS);
}

/* فقط عدد (اعداد فارسی/عربی هم به انگلیسی تبدیل می‌شود) */
input.addEventListener('input', () => {
  input.value = input.value
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/\\D/g, '');
  startIdle();
});

/* اگر پنجره/تب پنهان شد، عدد پاک شود */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { input.value = ''; stopIdle(); }
});

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const fa = s => String(s);

function hideResult() {
  clearTimeout(hideTimer); clearTimeout(leaveTimer);
  result.className = 'result'; result.replaceChildren(); resultBg.classList.remove('on');
}
resultBg.addEventListener('click', e => { if (e.target === resultBg) hideResult(); });   // کلیک روی پس‌زمینه هم پیام را می‌بندد

function show(type, title, name, meta, note, noteType) {
  clearTimeout(hideTimer); clearTimeout(leaveTimer);
  resultBg.classList.add('on');   // پیام وسط صفحه با پس‌زمینهٔ تیره
  result.className = 'result show ' + type;
  result.style.setProperty('--hide', RESULT_HIDE_MS + 'ms');
  result.replaceChildren();
  const ic = el('button', 'r-icon');   // آیکون وسط، دکمهٔ بستن پیام است
  ic.type = 'button'; ic.setAttribute('aria-label', 'بستن پیام'); ic.addEventListener('click', hideResult);
  ic.innerHTML = ICONS[type] || ICONS.done;          // رشتهٔ ثابتِ داخلی (بدون داده کاربر)
  result.append(ic, el('div', 'r-title', title));
  if (name) result.append(el('div', 'r-name', name));
  if (meta) result.append(el('div', 'r-meta', fa(meta)));
  if (note) result.append(el('div', 'r-note ' + (noteType || 'info'), fa(note)));
  result.append(el('div', 'r-bar'));
  hideTimer  = setTimeout(() => { result.classList.add('leave'); }, RESULT_HIDE_MS - 250);
  leaveTimer = setTimeout(() => { result.className = 'result'; result.replaceChildren(); resultBg.classList.remove('on'); }, RESULT_HIDE_MS);
}

function punchPost(code, reason) {
  let body = 'code=' + encodeURIComponent(code);
  if (reason !== null) body += '&reason=' + encodeURIComponent(reason);
  return fetch('api.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body
  }).then(function (r) { return r.json(); });
}

/* پنجرهٔ دلیل خروج وسط کار؛ null = انصراف */
function askReason(msg) {
  return new Promise(function (resolve) {
    const bg = el('div');
    bg.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px';
    const box = el('div');
    box.style.cssText = 'background:#fff;color:#222;border-radius:14px;padding:20px;width:100%;max-width:420px;box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.3)';
    const t = el('div', null, fa(msg));
    t.style.cssText = 'font-weight:700;margin-bottom:10px;line-height:1.8';
    const ta = document.createElement('textarea');
    ta.rows = 3; ta.maxLength = 300; ta.placeholder = 'مثلاً: مراجعه به بانک، کار اداری…';
    ta.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:10px;padding:10px;font:inherit;direction:rtl';
    const bar = el('div');
    bar.style.cssText = 'display:flex;gap:8px;margin-top:12px;justify-content:flex-end';
    const ok = el('button', null, 'ثبت خروج');
    const no = el('button', null, 'انصراف');
    ok.type = 'button'; no.type = 'button';
    ok.style.cssText = 'padding:9px 16px;border-radius:10px;border:0;font:inherit;cursor:pointer;background:#1f7a4d;color:#fff';
    no.style.cssText = 'padding:9px 16px;border-radius:10px;border:0;font:inherit;cursor:pointer;background:#e5e7eb;color:#222';
    function done(v) { bg.remove(); resolve(v); }
    ok.addEventListener('click', function () { done(ta.value.trim()); });
    no.addEventListener('click', function () { done(null); });
    bg.addEventListener('click', function (e) { if (e.target === bg) done(null); });
    bar.append(no, ok);
    box.append(t, ta, bar);
    bg.append(box);
    document.body.append(bg);
    ta.focus();
  });
}

async function send() {
  if (busy) return;                               // جلوگیری از ثبت دوباره با Enter پشت‌سرهم
  const code = input.value.trim();
  if (code.length !== 5) { show('err', 'شناسه باید 5 رقم باشد.'); return; }

  busy = true; btn.disabled = true;
  input.value = ''; stopIdle();
  try {
    let d = await punchPost(code, null);
    if (d.type === 'ask_reason') {   // خروج وسط کار: پیش از ثبت، دلیل (اختیاری) پرسیده می‌شود
      const reason = await askReason(d.message);
      if (reason === null) { busy = false; btn.disabled = false; input.focus(); return; }   // انصراف: چیزی ثبت نمی‌شود
      d = await punchPost(code, reason);
    }
    if (d.type === 'in' || d.type === 'out') {
      show(d.type, d.message, d.name, d.date + ' — ' + d.time + (d.worked ? ' — کارکرد امروز: ' + d.worked : ''), d.note, d.note_type);
    } else if (d.type === 'done') {
      show('done', d.message, d.name, d.date + ' — ' + d.time, d.note, d.note_type);
    } else if (d.type === 'info') {
      show('done', d.message);
    } else {
      show('err', d.message);
    }
  } catch (e) {
    show('err', 'خطا در ارتباط با سرور.');
  }
  busy = false; btn.disabled = false;
  input.focus();
}

btn.addEventListener('click', send);
input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); send(); } });
`;

/* ===== calendar.js (بدون تغییر) ===== */
const ASSET_CALENDAR = `/* calendar.js — تقویم شمسی تعطیلات (تنظیمات) — v2.12.0
 * بدون وابستگی؛ تاریخ‌ها به‌صورت 'YYYY/MM/DD' شمسی ذخیره می‌شوند.
 */
(function () {
  'use strict';

  /* ---------- تبدیل شمسی/میلادی (هم‌ارز core.php) ---------- */
  function g2j(gy, gm, gd) {
    var gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    var gy2 = gm > 2 ? gy + 1 : gy;
    var days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) +
               Math.floor((gy2 + 399) / 400) + gd + gdm[gm - 1];
    var jy = -1595 + 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) { jy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
    var jm, jd;
    if (days < 186) { jm = 1 + Math.floor(days / 31); jd = 1 + (days % 31); }
    else { jm = 7 + Math.floor((days - 186) / 30); jd = 1 + ((days - 186) % 30); }
    return [jy, jm, jd];
  }
  function j2g(jy, jm, jd) {
    jy += 1595;
    var days = -355668 + 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + jd +
               (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    var gy = 400 * Math.floor(days / 146097);
    days %= 146097;
    if (days > 36524) {
      days--;
      gy += 100 * Math.floor(days / 36524);
      days %= 36524;
      if (days >= 365) days++;
    }
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) { gy += Math.floor((days - 1) / 365); days = (days - 1) % 365; }
    var gd = days + 1;
    var leap = (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
    var sal = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var gm = 0;
    while (gm < 13 && gd > sal[gm]) { gd -= sal[gm]; gm++; }
    return [gy, gm, gd];
  }
  function monthLen(y, m) {
    if (m <= 6) return 31;
    if (m <= 11) return 30;
    var g = j2g(y, 12, 30), j = g2j(g[0], g[1], g[2]);
    return (j[0] === y && j[1] === 12 && j[2] === 30) ? 30 : 29;
  }
  /** ستون هفته با شنبه = 0 ... جمعه = 6 */
  function col(y, m, d) {
    var g = j2g(y, m, d);
    return (new Date(Date.UTC(g[0], g[1] - 1, g[2])).getUTCDay() + 1) % 7;
  }

  var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  var WDAYS  = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  /** قالب نمایش: «جمعه / 8 آبان / 1405» (از راست به چپ) */
  function fmt(y, m, d) { return WDAYS[col(y, m, d)] + ' / ' + d + ' ' + MONTHS[m - 1] + ' / ' + y; }

  var api = { g2j: g2j, j2g: j2g, monthLen: monthLen, col: col, MONTHS: MONTHS, WDAYS: WDAYS, fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.JCal = api;
  if (typeof window === 'undefined' || !window.CAL) return;

  /* ---------- رابط کاربری ---------- */
  var CAL = window.CAL;
  var CHEV_R = '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  var CHEV_L = '<svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';

  var root = document.getElementById('jcal');
  var hInput = document.getElementById('holidaysInput');
  var rInput = document.getElementById('rulesInput');
  if (!root || !hInput || !rInput) return;

  var OFF = CAL.official || {};
  var SHIFTS = CAL.shifts || [];
  var H = {};  (CAL.holidays || []).forEach(function (d) { H[d] = true; });
  var R = {};  var cr = CAL.rules || {};
  Object.keys(cr).forEach(function (d) { R[d] = cr[d]; });

  var todayP = CAL.today.split('/').map(Number);
  var view = { y: todayP[0], m: todayP[1] };
  var sel = CAL.today;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function key(y, m, d) { return y + '/' + pad(m) + '/' + pad(d); }
  function parse(k) { return k.split('/').map(Number); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function pretty(k) {
    var p = parse(k);
    return fmt(p[0], p[1], p[2]);
  }
  function ruleLabel(k) {
    var r = R[k];
    if (r === undefined) return null;
    if (r === 'none') return 'بدون شیفت';
    return 'فقط شیفت ' + (Number(r) + 1);
  }
  function sync() {
    hInput.value = Object.keys(H).sort().join(',');
    var clean = {};
    Object.keys(R).sort().forEach(function (d) { if (H[d]) clean[d] = R[d]; });
    rInput.value = JSON.stringify(clean);
  }
  function setHoliday(k, on) {
    if (on) H[k] = true; else { delete H[k]; delete R[k]; }
    sync(); render();
  }
  function setRule(k, v) {
    if (v === 'default') delete R[k]; else R[k] = (v === 'none') ? 'none' : Number(v);
    sync(); render();
  }

  function render() {
    root.replaceChildren();

    /* --- نوار بالا: ماه قبل، انتخاب ماه/سال، ماه بعد --- */
    var bar = el('div', 'jcal-bar');
    var prev = el('button', 'jcal-nav'); prev.type = 'button'; prev.innerHTML = CHEV_R; prev.title = 'ماه قبل';
    var next = el('button', 'jcal-nav'); next.type = 'button'; next.innerHTML = CHEV_L; next.title = 'ماه بعد';
    prev.onclick = function () { view.m--; if (view.m < 1) { view.m = 12; view.y--; } render(); };
    next.onclick = function () { view.m++; if (view.m > 12) { view.m = 1; view.y++; } render(); };
    var ms = el('select', 'field jcal-sel');
    MONTHS.forEach(function (n, i) { var o = el('option', '', n); o.value = i + 1; if (i + 1 === view.m) o.selected = true; ms.appendChild(o); });
    ms.onchange = function () { view.m = Number(ms.value); render(); };
    var ys = el('select', 'field jcal-sel');
    for (var y = todayP[0] - 1; y <= todayP[0] + 6; y++) {
      var o = el('option', '', String(y)); o.value = y; if (y === view.y) o.selected = true; ys.appendChild(o);
    }
    ys.onchange = function () { view.y = Number(ys.value); render(); };
    bar.append(prev, ms, ys, next);
    root.appendChild(bar);

    /* --- شبکهٔ روزها --- */
    var grid = el('div', 'jcal-grid');
    WDAYS.forEach(function (n, i) { grid.appendChild(el('div', 'jcal-wd' + (i === 6 ? ' fri' : ''), n.replace('‌', ''))); });
    var first = col(view.y, view.m, 1), len = monthLen(view.y, view.m);
    for (var b = 0; b < first; b++) grid.appendChild(el('div', 'jcal-cell blank'));
    for (var d = 1; d <= len; d++) {
      (function (d) {
        var k = key(view.y, view.m, d), c = (first + d - 1) % 7;
        var cls = 'jcal-cell';
        if (c === 6) cls += ' fri';
        if (H[k]) cls += ' hol';
        else if (OFF[k]) cls += ' offi';
        if (R[k] !== undefined && H[k]) cls += ' rule';
        if (k === CAL.today) cls += ' today';
        if (k === sel) cls += ' sel';
        var btn = el('button', cls, String(d)); btn.type = 'button';
        var tip = [];
        if (OFF[k]) tip.push(OFF[k][0] + (OFF[k][1] ? ' (تاریخ تقریبی)' : ''));
        if (H[k]) tip.push('تعطیل' + (ruleLabel(k) ? ' — ' + ruleLabel(k) : ''));
        if (tip.length) btn.title = tip.join(' | ');
        btn.onclick = function () { sel = k; setHoliday(k, !H[k]); };
        grid.appendChild(btn);
      })(d);
    }
    root.appendChild(grid);

    /* --- راهنما --- */
    var lg = el('div', 'jcal-legend');
    [['hol', 'تعطیل'], ['offi', 'تعطیل رسمی (انتخاب نشده)'], ['today', 'امروز'], ['rule', 'قانون ویژه برای آن روز']].forEach(function (x) {
      var i = el('span', 'jcal-lg'); i.append(el('i', 'jcal-sw ' + x[0]), document.createTextNode(' ' + x[1])); lg.appendChild(i);
    });
    root.appendChild(lg);

    /* --- پنل روز انتخاب‌شده --- */
    var pan = el('div', 'jcal-day');
    var tt = el('div', 'jcal-day-t', pretty(sel)); tt.dir = 'auto'; pan.appendChild(tt);
    if (OFF[sel]) pan.appendChild(el('div', 'jcal-day-o', OFF[sel][0] + (OFF[sel][1] ? ' (تاریخ تقریبی؛ ممکن است 1 روز تفاوت داشته باشد)' : '')));
    var lab = el('label', 'radio');
    var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!H[sel];
    cb.onchange = function () { setHoliday(sel, cb.checked); };
    lab.append(cb, document.createTextNode(' این روز تعطیل است'));
    pan.appendChild(lab);
    if (H[sel]) {
      var w = el('div', 'jcal-rule');
      w.appendChild(el('label', 'lbl', 'رفتار شیفت‌ها در این روز'));
      var rs = el('select', 'field');
      var opts = [['default', 'پیش‌فرض (طبق تنظیم «رفتار روزهای تعطیل»)'], ['none', 'هیچ شیفتی فعال نیست']];
      SHIFTS.forEach(function (t, i) { opts.push([String(i), 'فقط ' + t]); });
      opts.forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; rs.appendChild(o); });
      rs.value = R[sel] === undefined ? 'default' : String(R[sel]);
      rs.onchange = function () { setRule(sel, rs.value); };
      w.appendChild(rs);
      pan.appendChild(w);
    }
    root.appendChild(pan);

    /* --- فهرست تعطیلات ماه جاری --- */
    var list = el('div', 'jcal-list');
    list.appendChild(el('div', 'jcal-list-t', 'تعطیلات ' + MONTHS[view.m - 1] + ' ' + view.y));
    var any = false;
    for (var dd = 1; dd <= len; dd++) {
      (function (dd) {
        var k = key(view.y, view.m, dd);
        if (!H[k] && !OFF[k]) return;
        any = true;
        var row = el('button', 'jcal-li' + (H[k] ? '' : ' off')); row.type = 'button';
        row.append(el('b', '', String(dd)), el('span', '', OFF[k] ? OFF[k][0] : 'تعطیل دلخواه'));
        if (H[k] && ruleLabel(k)) row.appendChild(el('em', 'badge warn', ruleLabel(k)));
        if (!H[k]) row.appendChild(el('em', 'badge', 'کاری'));
        row.onclick = function () { sel = k; render(); };
        list.appendChild(row);
      })(dd);
    }
    if (!any) list.appendChild(el('div', 'jcal-none', 'این ماه تعطیلی ندارد.'));
    root.appendChild(list);

    /* --- دکمه‌ها --- */
    var act = el('div', 'jcal-act');
    var b1 = el('button', 'btn-s gray', 'بازگردانی تعطیلات رسمی (1405 تا 1410)'); b1.type = 'button';
    b1.onclick = function () { Object.keys(OFF).forEach(function (k) { H[k] = true; }); sync(); render(); };
    var b2 = el('button', 'btn-s gray', 'پاک کردن همهٔ تعطیلات'); b2.type = 'button';
    b2.onclick = function () { if (confirm('همهٔ تعطیلات پاک شود؟ (تا زدن «ذخیره تنظیمات» چیزی ذخیره نمی‌شود)')) { H = {}; R = {}; sync(); render(); } };
    act.append(b1, b2);
    root.appendChild(act);
  }

  /* قبل از ارسال فرم، مقدار فیلدهای مخفی به‌روز باشد */
  var form = root.closest('form');
  if (form) form.addEventListener('submit', sync);
  sync(); render();
})();
`;

/* ===== datepicker.js (بدون تغییر) ===== */
const ASSET_DATEPICKER = `/* datepicker.js — تقویم شمسی کوچک برای فیلدهای تاریخ (کلاس jdate) — v2.5.2
 * به calendar.js (window.JCal) وابسته است.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.JCal) return;
  var C = window.JCal, pop = null, cur = null, view = null, sel = null;
  var W = 320;   // اندازهٔ متوسط تقویم

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fa2en(s) {
    return s.replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
            .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }
  function parse(v) {
    var m = /^(\\d{4})[\\/\\-.](\\d{1,2})[\\/\\-.](\\d{1,2})$/.exec(fa2en(String(v || '')).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    return (mo >= 1 && mo <= 12 && d >= 1 && d <= C.monthLen(y, mo)) ? [y, mo, d] : null;
  }
  function todayJ() { var n = new Date(); return C.g2j(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function close() { if (pop) { pop.remove(); pop = null; } cur = null; }

  function place() {
    var r = cur.getBoundingClientRect(), w = pop.offsetWidth || W;
    var left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
    var h = pop.offsetHeight, top = r.bottom + 4;
    if (cur.getAttribute('data-jdp-pos') === 'top' && r.top - h - 4 > 8) top = r.top - h - 4;   // بالای فیلد (data-jdp-pos="top")
    else if (top + h > window.innerHeight - 8 && r.top - h - 4 > 8) top = r.top - h - 4;
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  function draw() {
    var t = todayJ(), tk = t[0] + '/' + pad(t[1]) + '/' + pad(t[2]);
    pop.replaceChildren();

    var bar = el('div', 'jdp-bar');
    var prev = el('button', 'jdp-nav', '›'); prev.type = 'button'; prev.title = 'ماه قبل';
    var next = el('button', 'jdp-nav', '‹'); next.type = 'button'; next.title = 'ماه بعد';
    prev.onclick = function () { view.m--; if (view.m < 1) { view.m = 12; view.y--; } draw(); };
    next.onclick = function () { view.m++; if (view.m > 12) { view.m = 1; view.y++; } draw(); };
    var ms = el('select', 'jdp-sel');
    C.MONTHS.forEach(function (n, i) { var o = el('option', '', n); o.value = i + 1; if (i + 1 === view.m) o.selected = true; ms.appendChild(o); });
    ms.onchange = function () { view.m = +ms.value; draw(); };
    var ys = el('select', 'jdp-sel');
    for (var y = view.y - 6; y <= view.y + 6; y++) { var o = el('option', '', String(y)); o.value = y; if (y === view.y) o.selected = true; ys.appendChild(o); }
    ys.onchange = function () { view.y = +ys.value; draw(); };
    bar.append(prev, ms, ys, next);
    pop.appendChild(bar);

    var grid = el('div', 'jdp-grid');
    C.WDAYS.forEach(function (n, i) { grid.appendChild(el('div', 'jdp-wd' + (i === 6 ? ' fri' : ''), n.charAt(0))); });
    var first = C.col(view.y, view.m, 1), len = C.monthLen(view.y, view.m);
    for (var b = 0; b < first; b++) grid.appendChild(el('div', 'jdp-c blank'));
    for (var d = 1; d <= len; d++) {
      (function (d) {
        var k = view.y + '/' + pad(view.m) + '/' + pad(d), col = (first + d - 1) % 7;
        var cls = 'jdp-c' + (col === 6 ? ' fri' : '') + (k === tk ? ' today' : '') + (k === sel ? ' sel' : '');
        var btn = el('button', cls, String(d)); btn.type = 'button';
        btn.onclick = function () {
          cur.value = k;
          cur.dispatchEvent(new Event('change', { bubbles: true }));
          close();
        };
        grid.appendChild(btn);
      })(d);
    }
    pop.appendChild(grid);

    var foot = el('div', 'jdp-foot');
    var bt = el('button', 'jdp-link', 'امروز'); bt.type = 'button';
    bt.onclick = function () { view = { y: t[0], m: t[1] }; draw(); };
    var bc = el('button', 'jdp-link', 'پاک کردن'); bc.type = 'button';
    bc.onclick = function () { cur.value = ''; close(); };
    foot.append(bt, bc);
    pop.appendChild(foot);
    place();
  }

  function open(input) {
    if (cur === input && pop) return;
    close();
    cur = input;
    var p = parse(input.value);
    sel = p ? p[0] + '/' + pad(p[1]) + '/' + pad(p[2]) : null;
    p = p || todayJ();
    view = { y: p[0], m: p[1] };
    pop = el('div', 'jdp');
    pop.style.width = Math.min(W, window.innerWidth - 16) + 'px';
    pop.addEventListener('mousedown', function (e) { if (e.target.tagName !== 'SELECT') e.preventDefault(); });
    document.body.appendChild(pop);
    draw();
  }

  function init() {
    document.querySelectorAll('input.jdate').forEach(function (i) {
      i.setAttribute('autocomplete', 'off');
      i.addEventListener('focus', function () { open(i); });
      i.addEventListener('click', function () { open(i); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Tab') close(); });
    });
    document.addEventListener('mousedown', function (e) {
      if (pop && !pop.contains(e.target) && e.target !== cur) close();
    });
    window.addEventListener('resize', close);
    window.addEventListener('scroll', function (e) { if (pop && !pop.contains(e.target)) close(); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
`;


/* ===== timepicker.js (جدید در v2.14.0): انتخاب‌گر ساعت برای فیلدهای ساعت (کلاس tpick) ===== */
const ASSET_TIMEPICKER = String.raw`/* timepicker.js — انتخاب‌گر ساعت (کلاس tpick) — v2.19.8
 * با کلیک روی هر نقطهٔ فیلد (یا فوکوس) باز می‌شود؛ تایپ دستی هم ممکن است (مثلاً 1830 ← 18:30).
 * در موبایل به‌صورت پنل پایین صفحه نمایش داده می‌شود. مقدار نهایی همیشه به شکل HH:MM است.
 * اگر روی فیلد data-min و data-max (HH:MM) باشد، فقط ساعت‌های داخل همین بازه قابل انتخاب‌اند.
 */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var pop = null, back = null, cur = null, H = null, M = 0, sheet = false;
  var NOW = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function fa2en(s) {
    return String(s == null ? '' : s)
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  /* «18:30» ← [18, 30] یا null */
  function parse(v) {
    var m = /^(\d{1,2}):(\d{1,2})$/.exec(fa2en(v).trim());
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    return (h < 24 && mi < 60) ? [h, mi] : null;
  }
  /* متن تایپ‌شده ← 'HH:MM' | '' | null (نامعتبر) */
  function norm(v) {
    var raw = fa2en(v).trim();
    if (raw === '') return '';
    var h, mi, p;
    if (raw.indexOf(':') > -1) {
      p = raw.split(':');
      h = parseInt(p[0], 10); mi = parseInt(p[1] || '0', 10);
    } else {
      var s = raw.replace(/\D/g, '');
      if (!s) return null;
      if (s.length <= 2) { h = +s; mi = 0; }
      else if (s.length === 3) { h = +s.charAt(0); mi = +s.slice(1); }
      else { h = +s.slice(0, 2); mi = +s.slice(2, 4); }
    }
    if (isNaN(h) || isNaN(mi) || h < 0 || h > 23 || mi < 0 || mi > 59) return null;
    return pad(h) + ':' + pad(mi);
  }
  /* قالب‌بندی هنگام تایپ: 1830 ← 18:30 ، 930 ← 9:30 */
  function typing(v) {
    var s = fa2en(v).replace(/\D/g, '').slice(0, 4);
    if (s.length < 3) return s;
    return (+s.slice(0, 2) > 23) ? s.charAt(0) + ':' + s.slice(1) : s.slice(0, 2) + ':' + s.slice(2);
  }
  function fire(i) {
    i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new Event('change', { bubbles: true }));
  }
  /* بازهٔ مجاز (دقیقه از نیمه‌شب) از روی data-min / data-max */
  function rng(i) {
    var a = parse(i.getAttribute('data-min')), b = parse(i.getAttribute('data-max'));
    return [a ? a[0] * 60 + a[1] : 0, b ? b[0] * 60 + b[1] : 1439];
  }
  function clampT(i, t) { var r = rng(i); return Math.min(r[1], Math.max(r[0], t)); }
  function apply() {
    if (!cur || H === null) return;
    var t = clampT(cur, H * 60 + M); H = Math.floor(t / 60); M = t % 60;
    cur.value = pad(H) + ':' + pad(M);
    cur.setAttribute('data-ok', cur.value);
    fire(cur);
  }
  function close() {
    if (pop) { pop.remove(); pop = null; }
    if (back) { back.remove(); back = null; }
    cur = null;
  }

  function place() {
    if (!pop || sheet || !cur) return;
    pop.style.maxHeight = ''; pop.style.overflowY = '';
    var r = cur.getBoundingClientRect(), w = pop.offsetWidth || 292, vh = window.innerHeight;
    var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8));
    var h = pop.offsetHeight, below = vh - r.bottom - 14, up = r.top - 14, top;
    if (h <= below) top = r.bottom + 6;                       // زیر فیلد
    else if (h <= up) top = r.top - h - 6;                    // بالای فیلد
    else if (below >= up) {                                   // فضا کم است: زیر فیلد با پیمایش، فیلد همیشه دیده شود
      top = r.bottom + 6; pop.style.maxHeight = below + 'px'; pop.style.overflowY = 'auto';
    } else {                                                  // بالای فیلد با پیمایش
      top = 8; pop.style.maxHeight = up + 'px'; pop.style.overflowY = 'auto';
    }
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }

  function draw() {
    pop.replaceChildren();
    var read = el('div', 'tp-read', H === null ? '--:--' : pad(H) + ':' + pad(M));
    pop.appendChild(read);

    pop.appendChild(el('div', 'tp-lbl', 'ساعت را انتخاب کنید'));
    var r0 = rng(cur);
    var gh = el('div', 'tp-grid');
    for (var h = 0; h < 24; h++) {
      (function (h) {
        var b = el('button', 'tp-b' + (H === h ? ' sel' : ''), pad(h)); b.type = 'button';
        if (h * 60 + 59 < r0[0] || h * 60 > r0[1]) b.disabled = true;
        b.onclick = function () { H = h; apply(); draw(); };
        gh.appendChild(b);
      })(h);
    }
    pop.appendChild(gh);

    pop.appendChild(el('div', 'tp-lbl', 'دقیقه را انتخاب کنید'));
    var gm = el('div', 'tp-grid');
    for (var m = 0; m < 60; m += 5) {
      (function (m) {
        var b = el('button', 'tp-b' + (H !== null && M === m ? ' sel' : ''), pad(m)); b.type = 'button';
        if (H !== null && (H * 60 + m < r0[0] || H * 60 + m > r0[1])) b.disabled = true;
        b.onclick = function () { if (H === null) H = 9; M = m; apply(); close(); };
        gm.appendChild(b);
      })(m);
    }
    pop.appendChild(gm);

    var fine = el('div', 'tp-fine');
    function step(d) {
      return function () {
        if (H === null) H = 9;
        var t = clampT(cur, Math.max(0, Math.min(1439, H * 60 + M + d)));
        H = Math.floor(t / 60); M = t % 60; apply(); draw();
      };
    }
    var mi = el('button', 'tp-b', '−1'); mi.type = 'button'; mi.onclick = step(-1);
    var pl = el('button', 'tp-b', '+1'); pl.type = 'button'; pl.onclick = step(1);
    fine.append(mi, el('span', 'tp-fl', 'دقیقه'), pl);
    pop.appendChild(fine);

    var foot = el('div', 'tp-foot');
    var bn = el('button', 'btn-s gray', 'اکنون'); bn.type = 'button';
    bn.onclick = function () {
      var p = NOW.format(new Date()).split(':');
      H = +p[0]; M = +p[1]; apply(); draw();
    };
    var bc = el('button', 'btn-s gray', 'پاک کردن'); bc.type = 'button';
    bc.onclick = function () { if (cur) { cur.value = ''; cur.setAttribute('data-ok', ''); fire(cur); } close(); };
    var bo = el('button', 'btn-s', 'تأیید'); bo.type = 'button';
    bo.onclick = function () { if (H === null) { H = 9; M = 0; } apply(); close(); };
    foot.append(bn, bc, bo);
    pop.appendChild(foot);
    place();
  }

  function open(input) {
    if (cur === input && pop) return;
    close();
    cur = input;
    var p = parse(input.value);
    H = p ? p[0] : null; M = p ? p[1] : 0;
    sheet = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
    if (sheet) { back = el('div', 'tp-back'); document.body.appendChild(back); }
    pop = el('div', 'tp' + (sheet ? ' sheet' : ''));
    pop.setAttribute('role', 'dialog');
    pop.addEventListener('mousedown', function (e) { e.preventDefault(); });   // فوکوس فیلد نپرد
    document.body.appendChild(pop);
    draw();
    if (!sheet) {
      var rr = input.getBoundingClientRect();
      if (pop.offsetHeight > Math.max(rr.top, window.innerHeight - rr.bottom) - 14) { try { input.scrollIntoView({ block: 'center' }); } catch (e) {} }   // فضا کم است: فیلد را به وسط صفحه ببر
      place();
    }
  }

  function settle(input) {   // پایان تایپ: مقدار را به HH:MM تبدیل کن؛ اگر نامعتبر بود به آخرین مقدار درست برگرد؛ خارج از بازه به نزدیک‌ترین مقدار مجاز
    var v = norm(input.value);
    if (v === null) v = input.getAttribute('data-ok') || '';
    if (v !== '') { var p = parse(v), t = clampT(input, p[0] * 60 + p[1]); v = pad(Math.floor(t / 60)) + ':' + pad(t % 60); }
    input.value = v;
    input.setAttribute('data-ok', v);
  }

  function isTp(t) { return t && t.nodeType === 1 && t.matches && t.matches('input.tpick'); }

  /* delegation: روی فیلدهایی که بعداً ساخته/کپی می‌شوند (مثل «افزودن شیفت») هم کار می‌کند */
  document.addEventListener('focusin', function (e) { if (isTp(e.target)) { prep(e.target); open(e.target); } });
  document.addEventListener('click', function (e) { if (isTp(e.target)) { prep(e.target); open(e.target); } });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!isTp(t) || e.isTrusted === false) return;
    var f = typing(t.value);
    if (f !== t.value) t.value = f;
    var p = parse(f);
    if (p && cur === t) { H = p[0]; M = p[1]; if (pop) draw(); }
  });
  document.addEventListener('focusout', function (e) { if (isTp(e.target)) settle(e.target); });
  document.addEventListener('keydown', function (e) {
    if (!isTp(e.target)) return;
    if (e.key === 'Escape' || e.key === 'Tab') close();
    else if (e.key === 'Enter' && pop) { e.preventDefault(); settle(e.target); close(); }
  });
  document.addEventListener('mousedown', function (e) { if (pop && !pop.contains(e.target) && e.target !== cur) close(); });
  document.addEventListener('touchstart', function (e) { if (pop && !pop.contains(e.target) && e.target !== cur) close(); }, { passive: true });
  window.addEventListener('resize', function () { var c = cur; if (pop) { close(); if (c && !sheet) open(c); } });
  window.addEventListener('scroll', place, true);

  function prep(i) {   // در گوشی کیبورد سیستم روی پنل نیفتد؛ مقدار اولیه را به‌خاطر بسپار
    if (i.__tp) return;
    i.__tp = 1;
    i.setAttribute('data-ok', norm(i.value) || '');
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) i.setAttribute('inputmode', 'none');
  }
  document.querySelectorAll('input.tpick').forEach(prep);
})();
`;

/* ===== i18n.js (جدید در v2.12.0): دکمهٔ زبان + ترجمهٔ فارسی ← انگلیسی سمت مرورگر ===== */
const ASSET_I18N = String.raw`/* i18n.js — v2.19.8
 * ترجمهٔ سمت مرورگر (فارسی ↔ انگلیسی). متن‌هایی که اینجا نباشند همان فارسی می‌مانند.
 * هنگام مقایسه، نیم‌فاصله (ZWNJ) و فاصله‌های اضافه نادیده گرفته می‌شود.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'fa';

  var D = {
    /* عمومی / صفحهٔ ثبت */
    'حضور و غیاب': 'Attendance',
    'مدیریت حضور و غیاب': 'Attendance Admin',
    'تایید': 'Confirm',
    'بار اول ورود': '1st scan: check-in',
    'بار دوم خروج': '2nd scan: check-out',
    '(خروج وسط کار و بازگشت هم ثبت می‌شود)': '(mid-shift exit and return are also logged)',
    'شناسه 5 رقمی': '5-digit ID',
    'شناسه باید 5 رقم باشد.': 'ID must be 5 digits.',
    'شناسه باید یک عدد 5 رقمی باشد.': 'ID must be a 5-digit number.',
    'خطا در ارتباط با سرور.': 'Server connection error.',
    'شناسه‌ای با این عدد پیدا نشد.': 'No ID found with this number.',
    'تعداد تلاش‌های ناموفق زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.': 'Too many failed attempts; try again in a few minutes.',
    'خروج شما همین الان ثبت شد.': 'Your check-out was just recorded.',
    'ورود شما همین الان ثبت شد.': 'Your check-in was just recorded.',
    'خروج شما ثبت شد.': 'Check-out recorded.',
    'امروز تعطیل رسمی است؛ ثبت ورود انجام نمی‌شود.': 'Today is an official holiday; check-in is disabled.',
    'در حال حاضر خارج از ساعت کاری هستید.': 'You are currently outside working hours.',
    'خطا در ارتباط با پایگاه داده.': 'Database connection error.',
    'کارکرد امروز': 'Worked today',

    /* روزها و ماه‌ها */
    'شنبه': 'Saturday', 'یکشنبه': 'Sunday', 'دوشنبه': 'Monday', 'سه‌شنبه': 'Tuesday',
    'چهارشنبه': 'Wednesday', 'پنجشنبه': 'Thursday', 'جمعه': 'Friday',
    'فروردین': 'Farvardin', 'اردیبهشت': 'Ordibehesht', 'خرداد': 'Khordad', 'تیر': 'Tir',
    'مرداد': 'Mordad', 'شهریور': 'Shahrivar', 'مهر': 'Mehr', 'آبان': 'Aban', 'آذر': 'Azar',
    'دی': 'Dey', 'بهمن': 'Bahman', 'اسفند': 'Esfand',
    'ش': 'Sa', 'ی': 'Su', 'د': 'Mo', 'س': 'Tu', 'چ': 'We', 'پ': 'Th', 'ج': 'Fr',

    /* ورود مدیر */
    'ورود مدیر': 'Admin Login',
    'رمز عبور': 'Password',
    'ورود به پنل': 'Sign in',
    'ورود با کد یکبارمصرف (ارسال به تلگرام)': 'Sign in with a one-time code (sent to Telegram)',
    'ورود با کد یکبارمصرف': 'One-time code sign-in',
    'کد 6 رقمی ارسال‌شده در تلگرام': '6-digit code sent to Telegram',
    'بازگشت به ورود با رمز': 'Back to password sign-in',
    'رمز عبور اشتباه است.': 'Wrong password.',
    'نشست شما بسته شد؛ دوباره وارد شوید.': 'Your session was closed; please sign in again.',

    /* منوی بالا */
    'پنل مدیریت حضور و غیاب': 'Attendance Admin Panel',
    'داشبورد': 'Dashboard', 'کاربران': 'Users', 'گزارش کارکرد': 'Work Report',
    'شیفت‌ها': 'Shifts', 'اضافه‌کاری': 'Overtime', 'جریمه‌ها': 'Penalties',
    'تنظیمات': 'Settings', 'تلگرام': 'Telegram', 'صفحه ثبت': 'Punch page', 'خروج از پنل': 'Logout', 'استثناها': 'Exceptions',

    /* داشبورد */
    'شیفت کاری هنوز تنظیم نشده.': 'Work shift is not configured yet.',
    'تنظیم شیفت‌ها': 'Configure shifts',
    'تعداد کاربران': 'Users', 'حاضرین امروز': 'Present today',
    'هنوز داخل هستند': 'Still inside', 'خروج زده‌اند': 'Checked out',
    'وضعیت امروز': 'Today status',
    'امروز هنوز کسی ورود نزده است.': 'No one has checked in today yet.',
    'نام': 'Name', 'نام خانوادگی': 'Last name', 'شناسه': 'ID', 'شیفت': 'Shift',
    'ورود': 'Check-in', 'خروج': 'Check-out', 'تاخیر': 'Late',
    'وضعیت / مدت': 'Status / Duration', 'سیستم': 'System',
    'ثبت‌شده توسط سیستم': 'Recorded by the system',

    /* کاربران */
    'کاربران و شناسه‌ها': 'Users & IDs',
    'افزودن کاربر جدید': 'Add new user',
    'شناسه تصادفی': 'Random ID', 'شناسه دلخواه': 'Custom ID', '5 رقم': '5 digits',
    'ثبت کاربر': 'Add user', 'لیست کاربران': 'User list',
    'جستجو نام یا شناسه…': 'Search name or ID…',
    'هنوز کاربری ثبت نشده است.': 'No users yet.',
    'غیبت این ماه': 'Absence this month',
    'ذخیره': 'Save', 'گزارش': 'Report', 'حذف': 'Delete', 'حذف پرسنل': 'Delete user',
    'یک شناسه تصادفی جدید جایگزین شود؟': 'Replace with a new random ID?',

    /* گزارش */
    'تحلیل حضور و غیاب': 'Attendance analysis',
    'فیلتر': 'Filter', 'کاربر': 'User', 'همه': 'All',
    'از تاریخ': 'From date', 'تا تاریخ': 'To date',
    'اعمال فیلتر': 'Apply filter', 'بازنشانی': 'Reset',
    'رکوردی یافت نشد.': 'No records found.',
    'خلاصه': 'Summary', 'جزئیات': 'Details', 'دانلود اکسل': 'Download Excel',
    'روز حضور': 'Days present', 'جمع کارکرد': 'Total worked', 'غیبت': 'Absence',
    'تاخیر کل': 'Total lateness', 'جریمه کل (تومان)': 'Total fines (Toman)',
    'خروج وسط کار': 'Mid-shift exits', 'بدون خروج': 'No check-out',
    'خروج خودکار (سیستم)': 'Auto exit (system)',
    'جمع جریمه (تومان)': 'Total fines (Toman)', 'جمع کل': 'Grand total',
    'خروج‌های وسط کار': 'Mid-shift exits',
    'در این بازه خروج وسط کاری ثبت نشده است.': 'No mid-shift exits in this period.',
    'تاریخ': 'Date', 'ساعت خروج': 'Exit time', 'ساعت بازگشت': 'Return time',
    'مدت نبودن': 'Time away', 'وضعیت': 'Status', 'برگشت': 'Returned',
    'بدون بازگشت (تا پایان شیفت)': 'Did not return (until end of shift)',
    '🔖 استثنا': '🔖 Exception',
    'مدت': 'Duration', 'جریمه (تومان)': 'Fine (Toman)', 'توضیح': 'Notes',
    'ثبت نشده': 'Not recorded', 'خروج خودکار': 'Auto exit', 'دستی': 'Manual',

    /* شیفت‌ها */
    'برای همه کارمندان یکسان است': 'Same for all employees',
    'ساعت شروع و پایان هر شیفت': 'Start and end time of each shift',
    'نام شیفت (اختیاری)': 'Shift name (optional)',
    'مثلاً بعدازظهر': 'e.g. Afternoon',
    'شروع': 'Start', 'پایان': 'End',
    '+ افزودن شیفت': '+ Add shift', 'ذخیره شیفت‌ها': 'Save shifts',
    'شیفت‌ها ذخیره شدند.': 'Shifts saved.',

    /* اضافه‌کاری */
    'ثبت دستی ساعت اضافه‌کاری': 'Manual overtime entry',
    'ثبت اضافه‌کاری': 'Add overtime',
    'انتخاب کاربر…': 'Select user…',
    'ساعت (مثلا 2.5)': 'Hours (e.g. 2.5)',
    'توضیح (اختیاری)': 'Notes (optional)',
    'ثبت': 'Add', 'ساعت': 'Hours',
    'آخرین اضافه‌کاری‌ها': 'Recent overtime',
    'موردی ثبت نشده است.': 'Nothing recorded yet.',
    'اضافه‌کاری ثبت شد.': 'Overtime recorded.',
    'حذف شود؟': 'Delete?',
    'حذف شد.': 'Deleted.',

    /* جریمه‌ها */
    'سیاست جریمه': 'Penalty Policy',
    'مبلغ‌ها به تومان — قوانین مستقل از هم‌اند و هر کدام قابل ویرایش و حذف است': 'Amounts in Toman — rules are independent; each can be edited or deleted',
    'افزودن قانون جدید': 'Add new rule',
    'عنوان': 'Title', 'نوع': 'Type', 'مبلغ (تومان)': 'Amount (Toman)',
    'مثلا: جریمه تاخیر': 'e.g. Late penalty',
    'افزودن': 'Add',
    'قوانین ثبت‌شده': 'Saved rules',
    'قانونی ثبت نشده است.': 'No rules yet.',
    'این قانون جریمه حذف شود؟': 'Delete this penalty rule?',
    'تاخیر ورود (به‌ازای هر دقیقه)': 'Late arrival (per minute)',
    'خروج زودهنگام (به‌ازای هر دقیقه)': 'Early departure (per minute)',
    'غیبت (به‌ازای هر ساعت)': 'Absence (per hour)',
    'غیبت کامل (به‌ازای هر روز)': 'Full-day absence (per day)',
    'خروج خودکار سیستم (به‌ازای هر بار)': 'System auto exit (per occurrence)',
    'قانون جریمه اضافه شد.': 'Penalty rule added.',
    'قانون جریمه ذخیره شد.': 'Penalty rule saved.',
    'قانون جریمه حذف شد.': 'Penalty rule deleted.',

    /* تنظیمات */
    'روزهای کاری، تعطیلات و خروج خودکار (ساعت شیفت‌ها در صفحه «شیفت‌ها»)': 'Work days, holidays and auto check-out (shift hours are on the "Shifts" page)',
    'خروج فراموش‌شده': 'Forgotten check-out',
    'ثبت خودکار خروج در ساعت پایان شیفت (با برچسب «سیستم»)': 'Automatically record check-out at shift end (labeled "System")',
    'مهلت بعد از پایان شیفت (دقیقه)': 'Grace period after shift end (minutes)',
    'ثبت ورود قبل از شروع شیفت': 'Check-in before shift start',
    'چند دقیقه قبل از ساعت شروع هر شیفت، ثبت ورود مجاز باشد؟ (0 = فقط از لحظهٔ شروع)': 'How many minutes before each shift starts is check-in allowed? (0 = only from the start time)',
    'روزهای کاری': 'Work days',
    'رفتار روزهای تعطیل': 'Holiday behavior',
    'در روزهای تعطیل (پیش‌فرض)': 'On holidays (default)',
    'هیچ شیفتی فعال نیست (کارمندان نیایند)': 'No shift is active (employees stay home)',
    'تقویم تعطیلات': 'Holiday calendar',
    'ذخیره تنظیمات': 'Save settings',
    'تنظیمات ذخیره شد.': 'Settings saved.',
    'تغییر رمز ورود مدیر': 'Change admin password',
    'ارسال کد تأیید به تلگرام': 'Send verification code to Telegram',
    'کد 6 رقمی تأیید': '6-digit verification code',
    'رمز جدید (حداقل 8 نویسه)': 'New password (at least 8 characters)',
    'تکرار رمز جدید': 'Repeat new password',
    'تغییر رمز': 'Change password',

    /* انتخاب‌گر ساعت (v2.14.0) */
    'ساعت را انتخاب کنید': 'Select hour',
    'دقیقه را انتخاب کنید': 'Select minute',
    'دقیقه': 'minute',
    'اکنون': 'Now',
    'تأیید': 'OK',

    /* استثناها (v2.13.0) */
    'تاخیر و غیبت این افراد تا ساعت تعیین‌شده حساب نمی‌شود؛ بعد از آن همه‌چیز عادی است': 'Lateness and absence of these people are not counted until the set time; after that everything is normal',
    'افزودن استثنای جدید': 'Add new exception',
    'استثناهای ثبت‌شده': 'Saved exceptions',
    'معاف تا ساعت': 'Exempt until',
    'روزهای هفته (خالی = همهٔ روزها)': 'Weekdays (empty = every day)',
    'از تاریخ (اختیاری)': 'From date (optional)',
    'تا تاریخ (اختیاری)': 'To date (optional)',
    'استثنایی ثبت نشده است.': 'No exceptions yet.',
    'این استثنا حذف شود؟': 'Delete this exception?',
    'استثنا': 'Exception',
    'استثنا اضافه شد.': 'Exception added.',
    'استثنا ذخیره شد.': 'Exception saved.',
    'استثنا حذف شد.': 'Exception deleted.',
    'کاربر را انتخاب کنید.': 'Select a user.',
    'ساعت معافیت نامعتبر است.': 'Invalid exemption time.',
    'تاریخ شروع/پایان نامعتبر است.': 'Invalid start/end date.',
    'تاریخ شروع باید قبل از پایان باشد.': 'Start date must be before end date.',
    'همه شیفت‌ها': 'All shifts',
    'انتخاب شیفت‌ها': 'Select shifts',
    'انتخاب همه': 'Select all',
    'شیفت‌های معاف و ساعت معافیت هر شیفت (ساعت هر شیفت فقط داخل بازهٔ همان شیفت)': 'Exempt shifts and exemption time of each shift (each time must be inside its own shift)',
    'ساعت خارج از بازهٔ این شیفت است؛ ویرایش کنید': 'Time is outside this shift; please edit',
    'حداقل یک شیفت را انتخاب کنید.': 'Select at least one shift.',
    'کاربر (پس از ثبت قابل تغییر نیست)': 'User (cannot be changed after saving)',
    'شیفت‌های معاف (فقط ساعت معافیت داخل بازهٔ همین شیفت‌ها قابل انتخاب است)': 'Exempt shifts (the exemption time can only be picked within these shifts)',
    'شیفت کاری هنوز تنظیم نشده است.': 'Work shift is not configured yet.',
    'حداقل یک شیفت را انتخاب کنید یا «همه شیفت‌ها» را علامت بزنید.': 'Select at least one shift or tick "All shifts".',

    /* تقویم */
    'تعطیل': 'Holiday',
    'تعطیل رسمی (انتخاب نشده)': 'Official holiday (not selected)',
    'امروز': 'Today',
    'قانون ویژه برای آن روز': 'Special rule for that day',
    'این روز تعطیل است': 'This day is a holiday',
    'رفتار شیفت‌ها در این روز': 'Shift behavior on this day',
    'پیش‌فرض (طبق تنظیم «رفتار روزهای تعطیل»)': 'Default (per the "Holiday behavior" setting)',
    'هیچ شیفتی فعال نیست': 'No shift is active',
    'بدون شیفت': 'No shift',
    'کاری': 'Working', 'تعطیل دلخواه': 'Custom holiday',
    'این ماه تعطیلی ندارد.': 'No holidays this month.',
    'بازگردانی تعطیلات رسمی (1405 تا 1410)': 'Restore official holidays (1405 to 1410)',
    'پاک کردن همهٔ تعطیلات': 'Clear all holidays',
    'ماه قبل': 'Previous month', 'ماه بعد': 'Next month',
    'پاک کردن': 'Clear',
    'همهٔ تعطیلات پاک شود؟ (تا زدن «ذخیره تنظیمات» چیزی ذخیره نمی‌شود)': 'Clear all holidays? (nothing is saved until you press "Save settings")',

    /* تلگرام */
    'گیرنده‌های پیام ورود/خروج، کد یکبارمصرف و گزارش': 'Recipients of check-in/out messages, one-time codes and reports',
    'اطلاع‌رسانی تلگرام': 'Telegram notifications',
    'ارسال پیام ورود، بازگشت و خروج هر نفر در تلگرام (همراه با مدت تاخیر)': 'Send each person check-in, return and check-out to Telegram (with lateness)',
    'مالک سیستم': 'System owner',
    'شما اجازه تغییر را ندارید': 'You are not allowed to change this',
    'مدیر فروشگاه': 'Store manager', 'معاون فروشگاه': 'Deputy manager',
    'عنوان (اختیاری)': 'Title (optional)',
    'شناسهٔ عددی چت تلگرام': 'Telegram numeric chat ID',
    'عنوان فرد جدید برای اتصال با کد (مثلا معاون فروشگاه)': 'Title of the new person to link by code (e.g. Deputy manager)',
    'ساخت کد اتصال': 'Create link code',
    'ارسال پیام آزمایشی': 'Send test message',
    'تنظیمات تلگرام ذخیره شد.': 'Telegram settings saved.',

    /* پیام‌های عمومی عملیات */
    'نشست منقضی شده؛ دوباره تلاش کنید.': 'Session expired; please try again.',
    'کاربر پیدا نشد.': 'User not found.',
    'نام و نام خانوادگی را وارد کنید.': 'Enter first and last name.',
    'نام و نام خانوادگی نباید خالی باشد.': 'First and last name must not be empty.',
    'شناسه دلخواه باید دقیقا 5 رقم باشد.': 'Custom ID must be exactly 5 digits.',
    'شناسه باید دقیقا 5 رقم باشد.': 'ID must be exactly 5 digits.',
    'این شناسه قبلا به شخص دیگری داده شده.': 'This ID is already assigned to someone else.',
    'رمز ورود مدیر تغییر کرد. نشست سایر دستگاه‌ها بسته شد.': 'Admin password changed. Sessions on other devices were closed.',
    'حداقل یک روز کاری انتخاب کنید.': 'Select at least one work day.'
  };

  var SHORT = { 'شنبه': 'Sat', 'یکشنبه': 'Sun', 'دوشنبه': 'Mon', 'سهشنبه': 'Tue', 'چهارشنبه': 'Wed', 'پنجشنبه': 'Thu', 'جمعه': 'Fri' };
  var UNIT = { 'دقیقه': 'min', 'ساعت': 'h', 'روز': 'day', 'بار': 'time' };

  function nz(s) { return String(s).replace(/\u200c/g, '').replace(/\s+/g, ' ').trim(); }
  var N = {};
  Object.keys(D).forEach(function (k) { N[nz(k)] = D[k]; });

  /* جایگزینی ساده برای مدت‌ها و شیفت‌ها (آخرین راه‌حل) */
  function loose(s) {
    return s
      .replace(/کمتر از 1 دقیقه/g, 'less than 1 min')
      .replace(/(\d+) ساعت و (\d+) دقیقه/g, '$1 h $2 min')
      .replace(/(\d+) ساعت/g, '$1 h')
      .replace(/(\d+) دقیقه/g, '$1 min')
      .replace(/شیفت (?=\d)/g, 'Shift ')
      .replace(/(\d\d:\d\d) تا (\d\d:\d\d)/g, '$1 to $2')
      .replace(/ \(قدیمی\)/g, ' (old)');
  }
  function nm(s) { return N[nz(s)] !== undefined ? N[nz(s)] : s; }

  /* الگوها برای متن‌های پویا و یادداشت‌های بلند (روی متن بدون نیم‌فاصله اجرا می‌شوند) */
  var P = [
    [/^(\d+) کاربر — «غیبت این ماه» = کسری ساعت کاری ماه جاری$/, function (m) { return m[1] + ' users — "Absence this month" = shortfall of working hours in the current month'; }],
    [/^امروز (\S+) — این صفحه هر 30 ثانیه خودکار بهروز میشود$/, function (m) { return 'Today (Jalali): ' + m[1] + ' — this page auto-refreshes every 30 seconds'; }],
    [/^امروز تعطیل است(?: — (.+?))?\. (?:فقط شیفت (.+) فعال است|هیچ شیفتی فعال نیست و ثبت ورود انجام نمیشود)\.$/, function (m) {
      return 'Today is a holiday' + (m[1] ? ' — ' + m[1] : '') + '. ' + (m[2] ? 'Only shift ' + loose(m[2]) + ' is active.' : 'No shift is active and check-in is disabled.');
    }],
    [/^امروز تعطیل است و فقط شیفت (.+) فعال است\.$/, function (m) { return 'Today is a holiday and only shift ' + m[1] + ' is active.'; }],
    [/^در حال حاضر خارج از ساعت کاری هستید؛ ثبت ورود شیفت (.+) از ساعت (\S+) ممکن است\.$/, function (m) { return 'You are outside working hours; check-in for shift ' + m[1] + ' opens at ' + m[2] + '.'; }],
    [/^داخل — (.+)$/, function (m) { return 'Inside — ' + m[1]; }],
    [/^(\S+) \((\d+) روز\)$/, function (m) { return m[1] + ' (' + m[2] + ' days)'; }],
    [/^(\d+) بار \((.+)\)$/, function (m) { return m[1] + ' times (' + m[2] + ')'; }],
    [/^(\d+) بار$/, function (m) { return m[1] + ' times'; }],
    [/^(\d+) روز$/, function (m) { return m[1] + ' days'; }],
    [/^([\d,]+) تومان \/ (\S+)$/, function (m) { return m[1] + ' Toman / ' + (UNIT[m[2]] || m[2]); }],
    [/^((?:\d|کمتر).+) تاخیر$/, function (m) { return loose(m[1]) + ' late'; }],
    [/^((?:\d|کمتر).+) زودتر از شروع$/, function (m) { return loose(m[1]) + ' before shift start'; }],
    [/^((?:\d|کمتر).+) زودتر از پایان$/, function (m) { return loose(m[1]) + ' before shift end'; }],
    [/^((?:\d|کمتر).+) بعد از پایان$/, function (m) { return loose(m[1]) + ' after shift end'; }],
    [/^مدت خروج: (.+)$/, function (m) { return 'Time away: ' + loose(m[1]); }],
    [/^(ورود|بازگشت) شما ثبت شد \((.+)\)\.$/, function (m) { return (m[1] === 'ورود' ? 'Check-in recorded' : 'Return recorded') + ' (' + loose(m[2]) + ').'; }],
    [/^(.*) — کارکرد امروز: (.+)$/, function (m) { return m[1] + ' — Worked today: ' + m[2]; }],
    [/^نسخه (.+)$/, function (m) { return 'Version ' + m[1]; }],
    [/^استثنا تا (\d\d:\d\d)$/, function (m) { return 'Exception until ' + m[1]; }],
    [/^(\S+) \/ (\d+) (\S+) \/ (\d+)$/, function (m) { return nm(m[1]) + ', ' + m[2] + ' ' + nm(m[3]) + ' ' + m[4]; }],
    [/^تعطیلات (\S+) (\d+)$/, function (m) { return 'Holidays — ' + nm(m[1]) + ' ' + m[2]; }],
    [/^فقط شیفت (.+) فعال است \((.+) تا (.+)\)$/, function (m) { return 'Only shift ' + m[1] + ' is active (' + m[2] + ' to ' + m[3] + ')'; }],
    [/^فقط (شیفت .+) \((.+) تا (.+)\)$/, function (m) { return 'Only ' + loose(m[1]) + ' (' + m[2] + ' to ' + m[3] + ')'; }],
    [/^فقط شیفت (.+)$/, function (m) { return 'Only shift ' + m[1]; }],
    [/^(\d+) شیفت انتخاب شده$/, function (m) { return m[1] + ' shift(s) selected'; }],
    [/^شیفت حذف‌شده: (.+)$/, function (m) { return 'Deleted shift: ' + m[1]; }],
    [/^شیفت حذف‌شده \((.+)\)$/, function (m) { return 'Deleted shift (' + m[1] + ')'; }],
    [/^ساعت معافیت شیفت (.+) نامعتبر است\.$/, function (m) { return 'Invalid exemption time for shift ' + m[1] + '.'; }],
    [/^ساعت معافیت شیفت (.+) باید بین (\d\d:\d\d) و (\d\d:\d\d) باشد\.$/, function (m) { return 'Exemption time for shift ' + m[1] + ' must be between ' + m[2] + ' and ' + m[3] + '.'; }],
    [/^شیفت‌ها ذخیره شدند\. توجه: (\d+) استثنا به شیفت\(های\) تغییرکرده وابسته است؛ ساعت معافیت آن‌ها را در صفحهٔ استثناها بررسی کنید\.$/, function (m) { return 'Shifts saved. Note: ' + m[1] + ' exception(s) depend on a changed shift; review their exemption times on the Exceptions page.'; }],
    [/^شیفت (.+?) \((\d\d:\d\d) تا (\d\d:\d\d)\)$/, function (m) { return 'Shift ' + m[1] + ' (' + m[2] + ' to ' + m[3] + ')'; }],
    [/^ساعت معافیت باید بین (\d\d:\d\d) و (\d\d:\d\d) \(بازهٔ شیفت‌های انتخابی\) باشد\.$/, function (m) { return 'Exemption time must be between ' + m[1] + ' and ' + m[2] + ' (the range of the selected shifts).'; }],
    [/^کد اشتباه است \((\d+) تلاش دیگر باقی مانده\)\.$/, function (m) { return 'Wrong code (' + m[1] + ' attempts left).'; }],
    [/^ثبت شد — شناسه (.+): (\d+)$/, function (m) { return 'Added — ID of ' + m[1] + ': ' + m[2]; }],
    [/^ذخیره شد — شناسه جدید (.+): (\d+)$/, function (m) { return 'Saved — new ID of ' + m[1] + ': ' + m[2]; }],
    [/^کاربر «(.+)» حذف شد.*$/, function (m) { return 'User "' + m[1] + '" deleted.'; }],
    [/^«(.+)» حذف شود؟$/, function (m) { return 'Delete "' + m[1] + '"?'; }],
    [/^سوابق حضور و اضافهکاری «(.+)» هم برای همیشه پاک شود.*$/, function (m) { return 'Also permanently delete all attendance and overtime records of "' + m[1] + '"?\n\nOK = delete everything\nCancel = delete only the user; attendance records stay in reports (overtime entries are deleted).'; }],
    [/^پیام آزمایشی برای (\d+) نفر ارسال شد\.$/, function (m) { return 'Test message sent to ' + m[1] + ' people.'; }],
    [/^کد برای (\d+) نفر در تلگرام ارسال شد \((\d+) دقیقه اعتبار دارد\)/, function (m) { return 'Code sent to ' + m[1] + ' people on Telegram (valid for ' + m[2] + ' minutes). Enter it in the "verification code" box.'; }],

    /* یادداشتهای بلند */
    [/^توجه: شیفتها بر اساس ساعت شروع مرتب/, 'Note: shifts are sorted by start time and numbered from 1; the name is optional and shown next to the number. Each check-in/out stores its own shift start and end, so changing or deleting shifts does not alter past records (a shift no longer in the list is labeled "(old)").'],
    [/^مثال: «تاخیر ورود» با مبلغ/, 'Example: "Late arrival" with 20000 means 20,000 Toman per minute of lateness. Once added, a rule applies immediately in the report and Excel export.'],
    [/^مثلاً با عدد 15 و شروع شیفت/, 'For example, with 15 and a shift starting at 08:00, check-in works from 07:45. Lateness is still counted from the shift start, so arriving early is never late. This time counts as worked time (actual presence).'],
    [/^برای هر روز.{0,2} تعطیل میتوانید/, 'You can change this behavior for each holiday separately in the calendar below. If only one shift is active, check-in is accepted only for that shift, and absence/lateness is counted only for it.'],
    [/^روی هر روز کلیک کنید تا تعطیل یا کاری شود/, 'Click a day to toggle it between holiday and working. Official holidays 1405–1410 are selected by default. Lunar holidays from 1406 onward are astronomical calculations and may differ by 1 day from the official announcement (moon sighting); adjust them in this calendar.'],
    [/^تاخیر و غیبت با تنظیمات فعلی محاسبه میشوند/, 'Lateness and absence are calculated with the current settings; changing them also recalculates past reports.'],
    [/^مرحله.{0,3}۱: «ارسال کد/, 'Step 1: press "Send verification code" to send a 6-digit code to the registered Telegram recipients (Telegram tab). Step 2: enter that code together with the new password.'],
    [/^بعد از تغییر رمز، نشست سایر دستگاه/, 'After changing the password, sessions on other devices are closed and Telegram recipients are notified. If you forgot the password, sign in with a "one-time code" on the login page and set a new one here.'],
    [/^کد ورود یکبارمصرف پنل و کد تأیید/, 'The one-time sign-in code and the password-change verification code are sent to everyone in this list, and all of them can get reports by sending /report to the bot.'],
    [/^راه آسان: عنوان فرد را/, 'Easy way: type the person title in the "new person" box, press "Create link code", and have that person send /start with the code to the bot; they are added automatically. Second way: type the numeric chat ID directly in the rows (they must have messaged the bot once). To remove someone, empty the row and press save.'],
    [/^پیام ورود و خروج برای کسانی ارسال.*حداکثر (\d+) نفر/, function (m) { return 'Check-in/out messages go to the people registered here (max ' + m[1] + ', including the locked recipient). Empty rows are ignored.'; }],
    [/^تا «ساعت معافیت» برای این افراد/, 'Until the "exempt until" time, absence, lateness and late-arrival fines are not counted for these people, and their expected working hours start from that time. After that time everything is normal: lateness is counted from that time, and early exit, mid-shift exit, auto exit, overtime and the other penalties apply. Check-in before the exemption time is also allowed. You can add several exceptions for one person (e.g. for different weekdays); if several apply at once, the latest exemption time is used.'],
    [/^مبلغها به تومان — زیر هر مبلغ/, 'Amounts in Toman — under each amount, the quantity of lateness/absence the fine is based on is shown'],
    [/^هر بار که کسی وسط شیفت خروج زده/, 'Every time someone exits mid-shift: exit time, return time and time away'],
    [/^هنوز قانون جریمهای فعال نیست/, 'No penalty rule is active yet. On the'],
    [/^یک قانون اضافه کنید؛ به محض افزودن/, 'page, add a rule; it takes effect here immediately.'],
    [/^متغیر BOT_TOKEN در Cloudflare/, 'The BOT_TOKEN variable is not set in Cloudflare; Telegram messages cannot be sent without it.']
  ];

  function tr(v, el) {
    var core = nz(v);
    if (!core || !/[\u0600-\u06FF]/.test(core)) return v;
    var t;
    if (el && el.classList && el.classList.contains('jcal-wd') && SHORT[core]) t = SHORT[core];
    if (t === undefined) t = N[core];
    if (t === undefined) {
      for (var i = 0; i < P.length; i++) {
        var m = P[i][0].exec(core);
        if (m) { t = typeof P[i][1] === 'function' ? P[i][1](m) : P[i][1]; break; }
      }
    }
    if (t === undefined) { t = loose(core); if (t === core) return v; }
    return v.match(/^\s*/)[0] + t + v.match(/\s*$/)[0];
  }

  var ATTRS = ['placeholder', 'title', 'aria-label'];
  function skipEl(e) { return e.id === 'themeToggle' || e.id === 'langToggle'; }

  function txt(n) {
    var v = n.nodeValue;
    if (n.__en === v) return;
    var t = tr(v, n.parentNode);
    if (t !== v) { n.__fa = v; n.__en = t; n.nodeValue = t; }
  }
  function attrsEn(e) {
    if (e.nodeType !== 1 || skipEl(e)) return;
    ATTRS.forEach(function (a) {
      var cur = e.getAttribute(a);
      if (cur === null || cur === '') return;
      if (e['__en_' + a] === cur) return;
      var t = tr(cur);
      if (t !== cur) { e['__fa_' + a] = cur; e['__en_' + a] = t; e.setAttribute(a, t); }
    });
  }
  function applyEn(scope) {
    if (!scope) return;
    if (scope.nodeType === 3) { txt(scope); return; }
    if (scope.nodeType !== 1) return;
    if (scope.nodeName === 'SCRIPT' || scope.nodeName === 'STYLE') return;
    attrsEn(scope);
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) {
        var p = n.parentNode;
        if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE')) continue;
        txt(n);
      } else attrsEn(n);
    }
  }
  function restore() {
    var w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) {
        if (n.__en !== undefined && n.nodeValue === n.__en) n.nodeValue = n.__fa;
        n.__en = undefined; n.__fa = undefined;
      } else {
        ATTRS.forEach(function (a) {
          if (n['__en_' + a] !== undefined && n.getAttribute(a) === n['__en_' + a]) n.setAttribute(a, n['__fa_' + a]);
          n['__en_' + a] = undefined; n['__fa_' + a] = undefined;
        });
      }
    }
  }

  var titleFa = document.title;
  var lb = document.getElementById('langToggle');
  function paintBtn() {
    if (!lb) return;
    lb.textContent = lang === 'en' ? 'فا' : 'EN';
    var t = lang === 'en' ? 'فارسی' : 'English';
    lb.title = t; lb.setAttribute('aria-label', t);
  }

  function setLang(l, save) {
    var was = lang;
    lang = l;
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    root.setAttribute('dir', l === 'en' ? 'ltr' : 'rtl');
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
    if (l === 'en') { applyEn(document.body); document.title = tr(titleFa); }
    else if (was === 'en') { restore(); document.title = titleFa; }
    paintBtn();
    try { document.dispatchEvent(new Event('langchange')); } catch (e) {}
  }

  if (lb) lb.addEventListener('click', function () { setLang(lang === 'en' ? 'fa' : 'en', true); });

  /* متن‌های ساخته‌شده بعداً (نتیجهٔ ثبت، تقویم، انتخاب‌گر تاریخ) */
  try {
    new MutationObserver(function (ms) {
      if (lang !== 'en') return;
      ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) applyEn(m.addedNodes[i]); });
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}

  /* confirm() هم به زبان انتخاب‌شده نمایش داده شود */
  var oc = window.confirm;
  window.confirm = function (m) { return oc.call(window, lang === 'en' ? tr(String(m)) : m); };

  setLang(lang, false);
})();
`;


/* ---------- ساخت/به‌روزرسانی خودکار جدول‌ها ---------- */
let BOOTED = false;

const DEFAULT_SETTINGS = [
  ['work_start', '09:00'], ['work_end', '14:00'], ['grace_min', '60'], ['auto_close', '1'],
  ['work_days', '6,0,1,2,3'], ['holidays', ''], ['holiday_shift', 'none'], ['holiday_rules', '{}'],
  ['shifts_json', '[{"start":"09:00","end":"14:00"}]'], ['tg_enabled', '1'],
  ['sms_enabled', '0'], ['sms_provider', ''], ['sms_staff_copy', '0'], ['sms_codes', '0'],
];

/**
 * ساخت و به‌روزرسانی جدول‌ها.
 * force = true → بدون توجه به schema_version، همه‌چیز (حتی ستون‌های گمشده) بررسی و اصلاح می‌شود.
 */
/** شناسهٔ ثابت به شیفت‌ها می‌دهد و استثناهای قدیمی (یک ساعت برای چند شیفت) را به قانون‌های «شیفت + ساعت» تبدیل می‌کند (idempotent) */
async function migrateShiftsV16(D) {
  const get = async k => { const r = await D.prepare('SELECT v FROM settings WHERE k = ?').bind(k).first(); return r ? r.v : null; };
  const put = (k, v) => D.prepare("INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, v).run();
  let sh = [];
  try { sh = JSON.parse((await get('shifts_json')) || '[]'); } catch (e) { sh = []; }
  if (!Array.isArray(sh)) return;
  const used = new Set();
  let shCh = false;
  for (const x of sh) {
    if (!x || typeof x !== 'object') continue;
    const sid = String(x.id ?? '');
    if (!SID_RE.test(sid) || used.has(sid)) { x.id = newSid(used); shCh = true; }
    used.add(String(x.id));
  }
  if (shCh) await put('shifts_json', JSON.stringify(sh));
  let ex = [];
  try { ex = JSON.parse((await get('exceptions_json')) || '[]'); } catch (e) { ex = []; }
  if (!Array.isArray(ex)) return;
  let exCh = false;
  const out = [];
  for (const r of ex) {
    if (!r || typeof r !== 'object') { exCh = true; continue; }
    if (Array.isArray(r.rules)) { out.push(r); continue; }
    exCh = true;
    const keys = Array.isArray(r.shifts) ? r.shifts.map(String) : [];
    const until = String(r.until ?? '');
    const targets = keys.length ? sh.filter(x => x && keys.includes(x.start + '-' + x.end)) : sh.filter(Boolean);
    const rules = EXC_TIME_RE.test(until) ? targets.map(x => ({ sid: String(x.id), until })) : [];
    const rest = { ...r }; delete rest.until; delete rest.shifts;
    out.push({ ...rest, rules });
  }
  if (exCh) await put('exceptions_json', JSON.stringify(out));
}

/* جدول‌های تسویه با جدا از شمارهٔ نسخه ساخته می‌شوند: دیتابیسی که نسخهٔ بالاتر دارد مهاجرت را رد می‌کند */
const FINE_TABLES_DDL = [
  'CREATE TABLE IF NOT EXISTS tg_users (user_id INTEGER PRIMARY KEY, chat_id TEXT NOT NULL)',   // چت تلگرام هر کارمند (مدیر وارد می‌کند)
  'CREATE TABLE IF NOT EXISTS user_channels (user_id INTEGER PRIMARY KEY, tg_on INTEGER NOT NULL DEFAULT 1, bale TEXT, bale_on INTEGER NOT NULL DEFAULT 0, rubika TEXT, rubika_on INTEGER NOT NULL DEFAULT 0, sms_on INTEGER NOT NULL DEFAULT 0)',   // کانال‌های پیام هر پرسنل: بله، روبیکا، پیامک (تلگرام از tg_users)
  'CREATE TABLE IF NOT EXISTS chan_seen (channel TEXT NOT NULL, chat_id TEXT NOT NULL, name TEXT, seen_at TEXT NOT NULL, PRIMARY KEY (channel, chat_id))',   // شناسه‌های عددی که از بله و روبیکا به ربات پیام داده‌اند
  'CREATE TABLE IF NOT EXISTS fine_settlements (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, from_date TEXT NOT NULL, through_date TEXT NOT NULL, by_label TEXT NOT NULL, total INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS fine_settlement_items (settlement_id INTEGER NOT NULL, user_id INTEGER, first_name TEXT NOT NULL, last_name TEXT NOT NULL, amount INTEGER NOT NULL DEFAULT 0, detail TEXT, PRIMARY KEY (settlement_id, user_id))',
  'CREATE TABLE IF NOT EXISTS fine_settled_days (user_id INTEGER NOT NULL, work_date TEXT NOT NULL, settlement_id INTEGER NOT NULL, amount INTEGER NOT NULL, PRIMARY KEY (user_id, work_date))',
  'CREATE TABLE IF NOT EXISTS fine_settled_lines (id INTEGER PRIMARY KEY AUTOINCREMENT, settlement_id INTEGER NOT NULL, user_id INTEGER NOT NULL, work_date TEXT NOT NULL, label TEXT NOT NULL, qty TEXT, amount INTEGER NOT NULL DEFAULT 0, shift TEXT)',
  'CREATE TABLE IF NOT EXISTS fine_partial_actions (id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, work_date TEXT NOT NULL, work_time TEXT NOT NULL, by_label TEXT NOT NULL, kind TEXT NOT NULL, total INTEGER NOT NULL DEFAULT 0, note TEXT, reverses INTEGER UNIQUE)',
  'CREATE TABLE IF NOT EXISTS fine_partial_items (action_id INTEGER NOT NULL, user_id INTEGER NOT NULL, first_name TEXT NOT NULL, last_name TEXT NOT NULL, amount INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (action_id, user_id))',
  'CREATE TABLE IF NOT EXISTS fine_partial_alloc (id INTEGER PRIMARY KEY AUTOINCREMENT, action_id INTEGER NOT NULL, user_id INTEGER NOT NULL, work_date TEXT NOT NULL, amount INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS users_archive (id INTEGER PRIMARY KEY, first_name TEXT NOT NULL, last_name TEXT NOT NULL, code TEXT NOT NULL, phone TEXT, tg_chat TEXT, archived_at TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS user_del_pending (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, mode TEXT NOT NULL, code TEXT NOT NULL, expires_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS tg_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL DEFAULT \'pending\', attempts INTEGER NOT NULL DEFAULT 0, next_try_at INTEGER NOT NULL, created_at INTEGER NOT NULL, sent_at INTEGER, last_error TEXT)',
  'CREATE INDEX IF NOT EXISTS tg_outbox_due ON tg_outbox (status, next_try_at)',
  'CREATE INDEX IF NOT EXISTS fine_partial_alloc_ud ON fine_partial_alloc (user_id, work_date)',
  'CREATE TABLE IF NOT EXISTS fine_lock (id INTEGER PRIMARY KEY CHECK (id = 1), token TEXT NOT NULL, until INTEGER NOT NULL)',
];

async function migrate(env, force = false) {
  const D = env.DB;
  if (!force) {
    try {
      const r = await D.prepare("SELECT v FROM settings WHERE k = 'schema_version'").first();
      if (r && +r.v >= SCHEMA_VERSION) return;
    } catch (e) { /* جدول تنظیمات هنوز نیست یا مالِ نسخهٔ قدیمی است */ }
  }

  const cols = async t => ((await D.prepare('PRAGMA table_info(' + t + ')').all()).results || []).map(c => c.name);
  const stamp = Date.now();

  // جدول‌های سیستم قبلی (همین نام‌ها با ستون‌های دیگر) حذف نمی‌شوند؛ فقط تغییر نام می‌دهند
  const sc = await cols('settings');
  if (sc.length && !sc.includes('k')) await D.prepare('ALTER TABLE settings RENAME TO settings_old_' + stamp).run();
  const ac = await cols('attendance');
  if (ac.length && !ac.includes('work_date')) await D.prepare('ALTER TABLE attendance RENAME TO attendance_old_' + stamp).run();

  // اتصال تلگرامِ سیستم قبلی (اگر بود) به‌طور خودکار منتقل می‌شود
  let oldChats = [];
  try {
    const r = await D.prepare('SELECT chat_id FROM owners WHERE chat_id IS NOT NULL').all();
    oldChats = (r.results || []).map(x => String(x.chat_id)).filter(x => /^-?\d+$/.test(x));
  } catch (e) { /* جدول owners وجود ندارد */ }

  const st = [
    'CREATE TABLE IF NOT EXISTS settings (k TEXT NOT NULL PRIMARY KEY, v TEXT)',
    'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT NOT NULL, last_name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
    'CREATE TABLE IF NOT EXISTS attendance (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, first_name TEXT NOT NULL, last_name TEXT NOT NULL, code TEXT NOT NULL, work_date TEXT NOT NULL, shift_idx INTEGER NOT NULL DEFAULT 0, shift_start TEXT, shift_end TEXT, in_time TEXT, out_time TEXT, out_auto INTEGER NOT NULL DEFAULT 0, sys_notified INTEGER NOT NULL DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
    'CREATE TABLE IF NOT EXISTS overtime (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, work_date TEXT NOT NULL, hours_count REAL NOT NULL, notes TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
    'CREATE TABLE IF NOT EXISTS login_fails (k TEXT NOT NULL PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL DEFAULT 0)',
    'CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, work_date TEXT NOT NULL, work_time TEXT NOT NULL, by_user_id INTEGER NOT NULL, kind TEXT NOT NULL, is_borrow INTEGER NOT NULL DEFAULT 0, from_user_id INTEGER NOT NULL, to_user_id INTEGER NOT NULL, items_json TEXT NOT NULL, paid INTEGER, account TEXT, item_value INTEGER, note TEXT, edited_at TEXT, edited_by TEXT)',
    'CREATE TABLE IF NOT EXISTS ledger_log (id INTEGER PRIMARY KEY AUTOINCREMENT, entry_id INTEGER NOT NULL, at TEXT NOT NULL, action TEXT NOT NULL, before_json TEXT, after_json TEXT)',
    'CREATE TABLE IF NOT EXISTS ledger_parties (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL)',
    'CREATE TABLE IF NOT EXISTS moves (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, work_date TEXT NOT NULL, work_time TEXT NOT NULL, recorder_id INTEGER NOT NULL, direction TEXT NOT NULL, employee_id INTEGER NOT NULL, party_id INTEGER NOT NULL, party_name TEXT NOT NULL, items_json TEXT NOT NULL, paid INTEGER, account TEXT, approx_price INTEGER, note TEXT, edited_at TEXT, edited_by TEXT)',
    'CREATE TABLE IF NOT EXISTS move_log (id INTEGER PRIMARY KEY AUTOINCREMENT, entry_id INTEGER NOT NULL, at TEXT NOT NULL, action TEXT NOT NULL, before_json TEXT, after_json TEXT)',
    'CREATE TABLE IF NOT EXISTS sms_outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, kind TEXT NOT NULL, to_phone TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL)',
    'CREATE TABLE IF NOT EXISTS face_profiles (user_id INTEGER NOT NULL PRIMARY KEY, samples TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)',
    ...FINE_TABLES_DDL,
  ].map(s => D.prepare(s));
  // همهٔ مقدارهای پیش‌فرض با «یک» دستور (کمتر شدن تعداد کوئری‌ها در پلن رایگان)
  const defs = DEFAULT_SETTINGS.slice();
  if (oldChats.length) defs.push(['tg_chats', oldChats.join(',')]);
  st.push(D.prepare('INSERT OR IGNORE INTO settings (k, v) VALUES ' + defs.map(() => '(?, ?)').join(', ')).bind(...defs.flat()));
  await D.batch(st);

  // ستون‌های لازم جدول attendance (برای دیتابیس‌هایی که از قبل ساخته شده‌اند ولی ستون ندارند)
  const NEED = [
    ['shift_idx', 'INTEGER NOT NULL DEFAULT 0'],
    ['shift_start', 'TEXT'],
    ['shift_end', 'TEXT'],
    ['out_auto', 'INTEGER NOT NULL DEFAULT 0'],
    ['sys_notified', 'INTEGER NOT NULL DEFAULT 0'],
    ['shift_id', 'TEXT'],
    ['out_reason', 'TEXT'],
    ['out_reason_ok', 'INTEGER NOT NULL DEFAULT 0'],
  ];
  const have = await cols('attendance');
  const uHave = await cols('users');
  if (!uHave.includes('phone')) await D.prepare('ALTER TABLE users ADD COLUMN phone TEXT').run();
  if (!uHave.includes('trainee')) await D.prepare('ALTER TABLE users ADD COLUMN trainee INTEGER NOT NULL DEFAULT 0').run();
  let addedNotified = false;
  for (const [c, def] of NEED) {
    if (have.includes(c)) continue;
    await D.prepare('ALTER TABLE attendance ADD COLUMN ' + c + ' ' + def).run();
    if (c === 'sys_notified') addedNotified = true;
  }
  if (addedNotified) {
    const T0 = tehranNow();
    const [y0, m0, d0] = g2j(T0.gy, T0.gm, T0.gd);
    // رکوردهای روزهای گذشته پیام قدیمی نمی‌گیرند؛ فقط از امروز به بعد
    await D.prepare('UPDATE attendance SET sys_notified = 1 WHERE work_date < ?').bind(fmtJ(y0, m0, d0)).run();
  }

  // v2.20.1: ستون نام تحویل‌دهندهٔ بیرونی (برای جدول امانت که با نسخهٔ قبلی ساخته شده)
  const lcols = await cols('ledger').catch(() => []);
  if (lcols.length && !lcols.includes('from_name')) await D.prepare('ALTER TABLE ledger ADD COLUMN from_name TEXT').run();

  // v2.19.1: شناسهٔ ثابت شیفت‌ها و تبدیل استثناهای قدیمی به «ساعت معافیت هر شیفت»
  await migrateShiftsV16(D);

  // ایندکس‌ها بعد از اطمینان از وجود ستون‌ها ساخته می‌شوند
  await D.batch([
    'CREATE INDEX IF NOT EXISTS idx_att_code ON attendance (code)',
    'CREATE INDEX IF NOT EXISTS idx_att_user_date ON attendance (user_id, work_date)',
    'CREATE INDEX IF NOT EXISTS idx_att_date ON attendance (work_date)',
    'CREATE INDEX IF NOT EXISTS idx_ot_user_date ON overtime (user_id, work_date)',
  ].map(s => D.prepare(s)));

  await D.prepare("INSERT INTO settings (k, v) VALUES ('schema_version', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(SCHEMA_VERSION)).run();
}

/** اگر کوئری به‌خاطر نبودن ستون/جدول خطا داد، یک بار دیتابیس را اجباری به‌روز می‌کند و دوباره تلاش می‌کند */
async function healRetry(X, fn) {
  try { return await fn(); }
  catch (e) {
    if (/no such (column|table)/i.test(String((e && e.message) || e))) {
      await migrate(X.env, true);
      BOOTED = true;
      return await fn();
    }
    throw e;
  }
}

/** دستور خروج خودکار (تنظیمات را خودش داخل SQL می‌خواند تا بتواند در همان batch اجرا شود) */
function autoCloseStmt(X, today, nowS, skipIds = []) {
  return DB.stmt(X,
    `UPDATE attendance
        SET out_time = CASE WHEN in_time > shift_end || ':00' THEN in_time ELSE shift_end || ':00' END, out_auto = 1
      WHERE out_time IS NULL AND shift_end IS NOT NULL AND shift_end <> ''
        AND COALESCE((SELECT v FROM settings WHERE k = 'auto_close'), '1') = '1'
        AND id NOT IN (SELECT value FROM json_each(?3))
        AND (work_date < ?1 OR (work_date = ?1 AND (CAST(substr(shift_end, 1, 2) AS INTEGER) * 3600 + CAST(substr(shift_end, 4, 2) AS INTEGER) * 60
             + COALESCE(CAST((SELECT v FROM settings WHERE k = 'grace_min') AS INTEGER), 60) * 60) <= ?2))`,
    today, nowS, JSON.stringify(skipIds));
}
/** رکوردهای هنوز اطلاع‌داده‌نشده (قبل از اجرای خروج خودکار خوانده می‌شود تا رکوردهای باز را هم ببیند) */
function autoCloseCandStmt(X, today) {
  return DB.stmt(X,
    `SELECT id, user_id, first_name, last_name, code, work_date, shift_id, shift_idx, shift_start, shift_end, in_time, out_time, out_auto
       FROM attendance
      WHERE sys_notified = 0 AND shift_end IS NOT NULL AND shift_end <> '' AND work_date <= ?`, today);
}

/** ردیف‌های باز (برای تشخیص استثنا قبل از خروج خودکار) */
function openRowsStmt(X, today) {
  return DB.stmt(X,
    `SELECT id, user_id, work_date, shift_id, shift_idx, shift_start, shift_end, in_time, out_time
       FROM attendance
      WHERE out_time IS NULL AND shift_end IS NOT NULL AND shift_end <> '' AND work_date <= ?`, today);
}
/** ساعت پایان استثنای شیفت همان ردیف (ثانیه)؛ 0 = استثنا ندارد */
function rowExcUntil(r, sch) {
  if ((+r.user_id || 0) <= 0) return 0;
  const sid = rowSid(r, sch);
  return sid === null ? 0 : (excRules(sch, r.user_id, r.work_date).get(sid) || 0);
}
/** خروج خودکار با رعایت استثنا: ردیف امروزیِ دارای استثنای شیفت، نه بسته و نه اعلام می‌شود */
async function autoCloseApply(X, openRows, today, nowS) {
  const blocked = new Set();
  if (!openRows || !openRows.length) return blocked;
  const sch = await schedule(X);
  // استثنای همان شیفت در روز جاری: تا پایان همان روز خروج خودکار نمی‌بندد؛ روزهای قبل مثل همیشه بسته و اعلام می‌شوند
  for (const r of openRows) if (r.out_time === null && r.work_date === today && rowExcUntil(r, sch) > 0) blocked.add(+r.id);
  await autoCloseStmt(X, today, nowS, [...blocked]).run();
  return blocked;
}

/** پیام تلگرام برای مدیر: خروج توسط سیستم ثبت شد / پس از خروج وسط کار بازگشتی ثبت نشد */
async function processAutoClose(X, cands, blocked = new Set()) {
  const s = X._s || {};
  if ((s.auto_close ?? '1') !== '1' || !cands || !cands.length) return;
  const gr = parseInt(s.grace_min ?? '60', 10);
  const grace = Number.isNaN(gr) ? 60 : gr;
  const T = tehranNow();
  const [jy, jm, jd] = g2j(T.gy, T.gm, T.gd);
  const today = fmtJ(jy, jm, jd), nowS = t2s(T.time);

  const sch = await schedule(X);
  const groups = new Map();
  for (const r of cands) {
    const k = (r.user_id ?? ('c' + r.code)) + '|' + r.work_date + '|' + r.shift_start + '-' + r.shift_end;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  for (const list of groups.values()) {
    const f = list[0];
    if (list.some(r => blocked.has(+r.id))) continue;   // استثنای همین شیفت هنوز فعال است: نه بسته می‌شود نه اعلام
    const endS = t2s(f.shift_end + ':00');
    const due = f.work_date < today || (f.work_date === today && endS + grace * 60 <= nowS);
    if (!due) continue;
    list.sort(cmpIn);
    const ids = list.map(r => +r.id);
    // «قفل» اتمی: فقط یک درخواست پیام را می‌فرستد
    const claim = await DB.run(X, 'UPDATE attendance SET sys_notified = 1 WHERE sys_notified = 0 AND id IN (' + ids.map(() => '?').join(',') + ')', ...ids);
    if (!claim.meta || claim.meta.changes === 0 || (+f.user_id || 0) <= 0) continue;

    const last = list[list.length - 1];
    const prev = list.length > 1 ? list[list.length - 2] : null;
    const sysClosed = last.out_time === null || +last.out_auto === 1;
    const shEndT = f.shift_end + ':00';
    const lastOut = last.out_time !== null ? String(last.out_time) : (String(last.in_time) > shEndT ? String(last.in_time) : shEndT);
    let worked = 0;
    for (const r of list) worked += workSeconds(r.in_time, r === last ? lastOut : r.out_time) || 0;
    const name = f.first_name + ' ' + f.last_name;
    const head = ['تاریخ : ' + tgDate(f.work_date), 'شیفت : ' + (f.shift_start || '؟') + ' تا ' + f.shift_end];
    if (list.some(r => rowExcUntil(r, sch) > 0)) head.push('🔖 این شیفت استثنا داشته');

    let text;
    if (sysClosed) {
      const lines = ['⚠️ خروج توسط سیستم ثبت شد : ' + name, ...head, 'آخرین ورود : ' + hhmm(last.in_time)];
      if (prev && prev.out_time !== null) lines.push('آخرین خروج ثبت‌شده قبل از آن : ' + hhmm(prev.out_time));
      lines.push('ساعت خروج ثبت‌شده توسط سیستم : ' + hhmm(lastOut), 'کارکرد : ' + fmtHm(worked));
      text = lines.join('\n');
    } else {
      const left = endS - t2s(String(last.out_time));
      const schF = await schedule(X);
      if (left < 60 || left <= (schF.finalMin || 0) * 60) continue;   // خروج عادی نزدیک پایان شیفت یا داخل بازهٔ خروج نهایی: پیامی لازم نیست
      text = ['⚠️ پس از خروج وسط کار بازگشتی ثبت نشد : ' + name, ...head,
        'آخرین خروج ثبت‌شده : ' + hhmm(last.out_time) + ' (' + durFa(left) + ' قبل از پایان شیفت)',
        'بازگشت ثبت نشد. خروج ثبت‌شده همان خروج خود فرد است و سیستم خروج دیگری ثبت نکرده است.', 'کارکرد : ' + fmtHm(worked)].join('\n');
    }
    await tgNotify(X, text);
  }
}

function setSettingsFrom(X, rows) {
  const s = {};
  for (const r of rows || []) s[r.k] = r.v;
  X._s = s; X._sch = null;
}
async function ensureMigrated(X) {
  if (!BOOTED) {
    await migrate(X.env);
    const D = X.env.DB;
    await D.batch(FINE_TABLES_DDL.map(s => D.prepare(s)));
    // تسویه‌های قدیمی (پیش از بازه‌ای شدن) ستون kind ندارند؛ آن‌ها «قدیمی» علامت می‌خورند و داده‌شان دست نمی‌خورد
    const fsc = ((await D.prepare('PRAGMA table_info(fine_settlements)').all()).results || []).map(c => c.name);
    if (fsc.length && !fsc.includes('kind')) await D.prepare("ALTER TABLE fine_settlements ADD COLUMN kind TEXT NOT NULL DEFAULT 'old'").run();
    const flc = ((await D.prepare('PRAGMA table_info(fine_settled_lines)').all()).results || []).map(c => c.name);
    if (flc.length && !flc.includes('shift')) await D.prepare('ALTER TABLE fine_settled_lines ADD COLUMN shift TEXT').run();
    BOOTED = true;
  }
}
/** آماده‌سازی هر درخواست: خروج خودکار + خواندن تنظیمات، با «یک» رفت‌وبرگشت به دیتابیس */
async function boot(X) {
  await ensureMigrated(X);
  const T = tehranNow();
  const [y, m, d] = g2j(T.gy, T.gm, T.gd);
  const today = fmtJ(y, m, d);
  const res = await healRetry(X, () => DB.batch(X, [autoCloseCandStmt(X, today), openRowsStmt(X, today), DB.stmt(X, 'SELECT k, v FROM settings')]));
  setSettingsFrom(X, res[2].results);
  if (!X._s.holidays_seeded) await seedHolidays(X);
  const cands = res[0].results;
  const blocked = await autoCloseApply(X, res[1].results, today, t2s(T.time));
  if (cands && cands.length) X.ctx.waitUntil(processAutoClose(X, cands, blocked).catch(e => console.error('auto close notify', e && e.stack || e)));
}

/* ======================= ماژول استثناها (v2.19.1) =======================
 * هر استثنا: یک فرد + روزهای هفته/بازهٔ تاریخ + لیست «قانون»ها.
 * هر قانون = یک شیفت (با شناسهٔ ثابت sid) + ساعت معافیت همان شیفت (until).
 * تا ساعت معافیتِ هر شیفت، غیبت/تاخیر/جریمهٔ تاخیرِ همان شیفت حساب نمی‌شود؛ بعد از آن همه‌چیز عادی.
 * شناسهٔ شیفت با تغییر ساعت عوض نمی‌شود، پس استثنا به همان شیفت وصل می‌ماند.
 * ذخیره در تنظیمات (exceptions_json).
 */
const EXC_NOTE_MAX = 80;
const EXC_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const EXC_MAX_EARLY = 240;   // حداکثر دقیقهٔ خروج زودتر مجاز
const SID_RE = /^[0-9a-zA-Z]{4,16}$/;

/** شناسهٔ تازه‌ای که در used نیست */
function newSid(used) {
  for (;;) {
    const x = [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, '0')).join('');
    if (!used.has(x)) return x;
  }
}

/** رشتهٔ JSON ذخیره‌شده → لیست استثناهای معتبر */
function excParse(raw) {
  let dec = null;
  try { dec = JSON.parse(raw || '[]'); } catch (e) { dec = null; }
  const out = [];
  if (!Array.isArray(dec)) return out;
  for (const r of dec) {
    if (!r || typeof r !== 'object') continue;
    const uid = parseInt(r.uid, 10) || 0;
    if (uid <= 0) continue;
    const rules = [];
    for (const x of (Array.isArray(r.rules) ? r.rules : [])) {
      const sid = String(x?.sid ?? ''), until = String(x?.until ?? '');
      if (SID_RE.test(sid) && EXC_TIME_RE.test(until) && !rules.some(y => y.sid === sid)) {
        const fromR = EXC_TIME_RE.test(String(x?.from ?? '')) ? String(x.from) : '';
        const from = fromR !== '' && fromR < until ? fromR : '';   // معاف از (خالی = شروع شیفت)
        // اجازهٔ خروج زودتر (دقیقه)؛ نسخه‌های قدیمی (گام × تعداد) هم خوانده می‌شوند
        const legacy = (+x?.step || 0) * (+x?.count || 0);
        const e0 = Number.isInteger(+x?.early) ? +x.early : legacy;
        const early = from !== '' && e0 >= 0 && e0 <= EXC_MAX_EARLY ? e0 : 0;
        rules.push({ sid, until, from, early });
      }
    }
    if (!rules.length) continue;
    const days = [];
    for (const d of (Array.isArray(r.days) ? r.days : [])) {
      if (Number.isInteger(+d) && +d >= 0 && +d <= 6 && !days.includes(+d)) days.push(+d);
    }
    out.push({
      id: String(r.id ?? ''), uid, rules, days: days.sort((a, b) => a - b),
      from: normJdate(r.from), to: normJdate(r.to),
      note: [...String(r.note ?? '').replace(/\s+/gu, ' ').trim()].slice(0, EXC_NOTE_MAX).join(''),
    });
  }
  return out;
}
async function excRulesAll(X) { return excParse((await loadSettings(X)).exceptions_json); }

/** ساعت معافیت هر شیفت (sid → ثانیه) برای این کاربر در این روز؛ اگر چند استثنا باشد، دیرترین ساعت همان شیفت اعمال می‌شود */
function excRules(sch, uid, date) {
  const m = new Map();
  const list = sch.excByUser && sch.excByUser[+uid];
  if (!list || !date) return m;
  let wd = null;
  for (const e of list) {
    if (e.from && date < e.from) continue;
    if (e.to && date > e.to) continue;
    if (e.days.length) {
      if (wd === null) wd = jalaliWeekday(date);
      if (!e.days.includes(wd)) continue;
    }
    for (const x of e.rules) {
      const t = t2s(x.until + ':00');
      if (t > (m.get(x.sid) || 0)) m.set(x.sid, t);
    }
  }
  return m;
}

/** خروج زودتر مجاز برای هر شیفت: {f: شروع معافیت (ثانیه), n: مجاز خروج زودتر (ثانیه)}؛ فقط برای قانون‌هایی که شروع معافیت دارند */
function excEarlyMap(sch, uid, date) {
  const m = new Map();
  const list = sch.excByUser && sch.excByUser[+uid];
  if (!list || !date) return m;
  let wd = null;
  for (const e of list) {
    if (e.from && date < e.from) continue;
    if (e.to && date > e.to) continue;
    if (e.days.length) {
      if (wd === null) wd = jalaliWeekday(date);
      if (!e.days.includes(wd)) continue;
    }
    for (const x of e.rules) {
      if (!x.from) continue;
      const f = t2s(x.from + ':00'), n = (x.early || 0) * 60;
      const cur = m.get(x.sid);
      if (!cur) m.set(x.sid, { f, n });
      else { cur.f = Math.min(cur.f, f); cur.n = Math.max(cur.n, n); }
    }
  }
  return m;
}
/** خروج زودتر مجاز همان شیفتِ این رکورد */
function rowEarly(r, sch) {
  const sid = rowSid(r, sch);
  return sid === null ? null : (excEarlyMap(sch, r.user_id, r.work_date).get(sid) || null);
}
/** بخشی از بازهٔ خروج–پایان که معاف است. اگر خروج زودتر از مجاز باشد، فقط بازهٔ «شروع معافیت تا ساعت معافیت» معاف است */
function exitCovered(a, end, U, W, ex) {
  if (!ex || !ex.f || a >= ex.f - ex.n) return coveredSecs(a, end, U, W);
  return coveredSecs(ex.f, end, U, W);
}

/** ساعت معافیت (ثانیه) برای یک شیفت؛ 0 = معافیت ندارد */
function excUntil(sch, uid, date, sid) { return excRules(sch, uid, date).get(sid) || 0; }

/** نیاز کاری یک روز ({secs,start,end,segs:[[شروع,پایان,sid]]}) را با معافیت هر شیفت تنظیم می‌کند؛ بدون استثنا همان ورودی برمی‌گردد */
function excNeed(nd, rules) {
  if (!rules.size) return nd;
  let secs = 0, start = null;
  for (const [a, b, sid] of nd.segs) {
    const aa = Math.max(a, rules.get(sid) || 0);
    if (b > aa) { secs += b - aa; if (start === null) start = aa; }
  }
  return { secs, start: start === null ? nd.end : start, end: nd.end, segs: nd.segs };
}

/** حذف استثناهای یک کاربر (هنگام حذف کاربر) */
async function excDropUser(X, uid) {
  const list = await excRulesAll(X);
  if (list.some(e => e.uid === +uid)) await setSetting(X, 'exceptions_json', JSON.stringify(list.filter(e => e.uid !== +uid)));
}
/* ======================= پایان ماژول استثناها ======================= */

/* ---------- تنظیمات ---------- */
async function loadSettings(X) {
  if (X._s) return X._s;
  const s = {};
  for (const r of await DB.all(X, 'SELECT k, v FROM settings')) s[r.k] = r.v;
  X._s = s;
  return s;
}
async function setSetting(X, k, v) {
  await DB.run(X, 'INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(v));
  if (X._s) X._s[k] = String(v);
  X._sch = null;
}

/** چند تنظیم با هم و به‌صورت اتمی */
async function setSettings(X, obj) {
  const list = Object.entries(obj).map(([k, v]) => DB.stmt(X, 'INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(v)));
  await DB.batch(X, list);
  if (X._s) for (const [k, v] of Object.entries(obj)) X._s[k] = String(v);
  X._sch = null;
}

/** بار اول: تعطیلات رسمی ۱۴۰۵ تا ۱۴۱۰ را به‌صورت پیش‌فرض انتخاب می‌کند */
async function seedHolidays(X) {
  const s = await loadSettings(X);
  if (s.holidays_seeded) return;
  if ((s.holidays || '').trim() === '') await setSetting(X, 'holidays', Object.keys(OFFICIAL_HOLIDAYS).join(','));
  await setSetting(X, 'holidays_seeded', '1');
}

/** شناسهٔ شیفت: اگر ذخیره شده باشد همان؛ وگرنه یک شناسهٔ قطعی از ساعت‌ها (تا پیش از اجرای مهاجرت) */
function shiftId(x) {
  const id = String(x.id ?? '');
  return SID_RE.test(id) ? id : 'x' + String(x.start).replace(':', '') + String(x.end).replace(':', '');
}

async function schedule(X) {
  if (X._sch) return X._sch;
  const s = await loadSettings(X);
  const ok = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t ?? ''));
  let shifts = [];
  let dec = null;
  try { dec = JSON.parse(s.shifts_json || ''); } catch (e) { dec = null; }
  if (Array.isArray(dec)) {
    for (const x of dec) {
      if (x && typeof x === 'object' && ok(x.start) && ok(x.end) && x.start < x.end) {
        shifts.push({ id: shiftId(x), start: x.start, end: x.end, name: [...String(x.name ?? '').trim()].slice(0, 40).join('') });
      }
    }
    shifts.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  }
  if (!shifts.length && s.work_start && s.work_end && ok(s.work_start) && ok(s.work_end) && s.work_start < s.work_end) {
    shifts.push({ id: 'x' + s.work_start.replace(':', '') + s.work_end.replace(':', ''), start: s.work_start, end: s.work_end });
  }
  const configured = shifts.length > 0;
  const start = configured ? shifts[0].start : '09:00';
  const end = configured ? shifts.map(x => x.end).reduce((a, b) => (a > b ? a : b)) : '14:00';
  let total = 0;
  for (const sh of shifts) total += t2s(sh.end + ':00') - t2s(sh.start + ':00');
  const days = [];
  for (const d of String(s.work_days ?? '6,0,1,2,3').split(',')) {
    if (/^\d+$/.test(d) && +d <= 6) days.push(+d);
  }
  const hol = [];
  for (const x of String(s.holidays ?? '').split(/[\s,،;]+/u).filter(Boolean)) {
    const n = normJdate(x);
    if (n !== '') hol.push(n);
  }
  const hd = String(s.holiday_shift ?? 'none');
  const hdef = /^\d+$/.test(hd) && shifts[+hd] ? +hd : 'none';
  const hr = {};
  let decR = null;
  try { decR = JSON.parse(s.holiday_rules || '{}'); } catch (e) { decR = null; }
  if (decR && typeof decR === 'object' && !Array.isArray(decR)) {
    for (const [d, v] of Object.entries(decR)) {
      const n = normJdate(d);
      if (n === '') continue;
      if (v === 'none') hr[n] = 'none';
      else if ((Number.isInteger(v) || (typeof v === 'string' && /^\d+$/.test(v))) && shifts[+v]) hr[n] = +v;
    }
  }
  const exceptions = excParse(s.exceptions_json);
  const excByUser = {};
  for (const e of exceptions) (excByUser[e.uid] = excByUser[e.uid] || []).push(e);
  X._sch = {
    configured, start, end, shifts, holiday_default: hdef, holiday_rules: hr, exceptions, excByUser,
    secs: configured ? total : t2s(end + ':00') - t2s(start + ':00'),
    grace: parseInt(s.grace_min ?? '60', 10) || 0,
    early: Math.max(0, Math.min(240, parseInt(s.early_min ?? '0', 10) || 0)),   // چند دقیقه قبل از شروع شیفت ثبت ورود مجاز است
    lateGrace: Math.max(0, Math.min(120, parseInt(s.late_grace_min ?? '0', 10) || 0)),   // مهلت مجاز تاخیر بعد از شروع شیفت (دقیقه)
    auto: (s.auto_close ?? '1') === '1',
    finalMin: Math.max(0, Math.min(720, parseInt(s.final_exit_min ?? '0', 10) || 0)),   // خروج نهایی: چند دقیقه قبل از پایان شیفت
    days, holidays: hol,
  };
  return X._sch;
}

/** open = null → همهٔ شیفت‌ها (روز عادی) | [] → هیچ شیفتی | [i] → فقط شیفت i */
function dayRule(sch, jdate) {
  if (!sch.holidays.includes(jdate)) return { holiday: false, open: null };
  // تعطیلی در روز غیرکاری (مثلاً جمعه): کلاً بسته است، بدون توجه به «شیفت فعال در تعطیلی»
  if (!sch.days.includes(jalaliWeekday(jdate))) return { holiday: true, open: [] };
  const r = sch.holiday_rules[jdate] ?? sch.holiday_default;
  if (r === 'none' || !sch.shifts[+r]) return { holiday: true, open: [] };
  return { holiday: true, open: [+r] };
}

/* ---------- شیفت رکوردها ---------- */
function rowShiftHours(r, sch) {
  const st = String(r.shift_start ?? ''), en = String(r.shift_end ?? '');
  if (st !== '' && en !== '') return { start: st, end: en };
  const cfg = sch.shifts[+(r.shift_idx ?? 0)] ?? null;
  return { start: cfg?.start ?? null, end: cfg?.end ?? null };
}
function shiftLabel(sch, idx) {
  const name = String(sch.shifts[idx]?.name ?? '').trim();
  return String(idx + 1) + (name !== '' ? ' - ' + name : '');
}
function rowShiftLabel(r, sch) {
  const hh = rowShiftHours(r, sch);
  if (hh.start !== null) {
    for (let i = 0; i < sch.shifts.length; i++) {
      if (sch.shifts[i].start === hh.start && sch.shifts[i].end === hh.end) return shiftLabel(sch, i);
    }
    return (+(r.shift_idx ?? 0) + 1) + ' (قدیمی)';
  }
  return shiftLabel(sch, +(r.shift_idx ?? 0));
}
/** شناسهٔ شیفتِ یک رکورد حضور: از شناسهٔ ذخیره‌شده، یا برای رکوردهای قدیمی از روی ساعت‌ها */
function rowSid(r, sch) {
  if (r.shift_id) return String(r.shift_id);
  const hh = rowShiftHours(r, sch);
  if (hh.start === null) return null;
  const sh = sch.shifts.find(x => x.start === hh.start && x.end === hh.end);
  return sh ? sh.id : null;
}
/** کلید گروه‌بندی رکورد (برای جفت‌کردن ورود/خروج) */
function rowShiftKey(r, sch) {
  const sid = rowSid(r, sch);
  if (sid !== null) return sid;
  const hh = rowShiftHours(r, sch);
  return hh.start === null ? 'i' + +(r.shift_idx ?? 0) : hh.start + '-' + hh.end;
}
function rowLateSecs(r, sch) {
  if (!r.in_time) return 0;
  const hh = rowShiftHours(r, sch);
  const st = t2s((hh.start ?? sch.start) + ':00');
  const ex = excUntil(sch, r.user_id, r.work_date, rowSid(r, sch));   // استثنا: تاخیر از ساعت معافیت همان شیفت حساب می‌شود
  if (ex > 0 && hh.end && ex >= t2s(hh.end + ':00')) return 0;   // کل شیفت معاف است
  const base = Math.max(st + (sch.lateGrace || 0) * 60, ex);   // مهلت مجاز بعد از شروع شیفت (تنظیم مدیر): تاخیر فقط از بعد از این ساعت حساب می‌شود
  return Math.max(0, t2s(r.in_time) - base);
}

/* ---------- کاربران و شناسه ---------- */
async function codeTaken(X, code, exceptId = 0) {
  return !!(await DB.one(X, 'SELECT 1 AS x FROM users WHERE code = ? AND id <> ?', code, exceptId));
}
async function randomCode(X) {
  const used = new Set((await DB.all(X, 'SELECT code FROM users')).map(r => String(r.code)));
  for (let i = 0; i < 5000; i++) {
    const c = String(10000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000));
    if (!used.has(c)) return c;
  }
  throw new Error('شناسه آزاد برای ساخت پیدا نشد.');
}
async function deleteUser(X, id, purge) {
  const u = await DB.one(X, 'SELECT first_name, last_name FROM users WHERE id = ?', id);
  if (!u) return '';
  const list = [];
  if (purge) list.push(DB.stmt(X, 'DELETE FROM attendance WHERE user_id = ?', id));
  else list.push(DB.stmt(X, 'UPDATE attendance SET user_id = NULL WHERE user_id = ?', id));
  list.push(DB.stmt(X, 'DELETE FROM overtime WHERE user_id = ?', id));
  list.push(DB.stmt(X, 'DELETE FROM face_profiles WHERE user_id = ?', id));
  FACE_CACHE = null;
  list.push(DB.stmt(X, 'DELETE FROM users WHERE id = ?', id));
  await DB.batch(X, list);
  await excDropUser(X, id);
  return u.first_name + ' ' + u.last_name;
}

/* ---------- ارشیو و حذف پرسنل ----------
   «انتقال به ارشیو»: پرسنل از لیست کاربران می‌رود، اما سوابق حضور، اضافه‌کاری، جریمه‌ها و تسویه‌ها سر جای خودشان می‌مانند
   و با همان شناسه برمی‌گردند. «حذف کامل»: همهٔ سوابق او پاک می‌شود. هر دو فقط با کد تلگرام انجام می‌شوند. */
const DEL_CODE_MS = 5 * 60 * 1000;
const DEL_MAX_TRIES = 5;
const newDelCode = () => String(10000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000));
/** پرسنل فعال یا ارشیوشده: {name, archived} یا null */
async function delTarget(X, id) {
  if (!(id > 0)) return null;
  const u = await DB.one(X, 'SELECT first_name, last_name FROM users WHERE id = ?', id);
  if (u) return { name: String(u.first_name) + ' ' + String(u.last_name), archived: false };
  const a = await DB.one(X, 'SELECT first_name, last_name FROM users_archive WHERE id = ?', id);
  return a ? { name: String(a.first_name) + ' ' + String(a.last_name), archived: true } : null;
}
/** کد تایید را به همهٔ گیرنده‌های مدیر می‌فرستد؛ تعداد موفق و کل */
async function sendDelCode(X, name, mode, code) {
  const rec = getRecipients(await loadSettings(X));
  const what = mode === 'purge' ? 'حذف کامل (همهٔ سوابق پاک می‌شود)' : 'انتقال به ارشیو (سوابق می‌ماند)';
  const text = '🔐 کد تایید حذف پرسنل\nپرسنل : ' + name + '\nعملیات : ' + what + '\nکد : ' + code + '\nاعتبار : ۵ دقیقه';
  let ok = 0;
  for (const r of rec) { const res = await tgSend(X.env, r.id, text); if (res && res.ok) ok++; }
  return { ok, total: rec.length };
}
/** انتقال به ارشیو: ردیف کاربر به جدول ارشیو می‌رود؛ هیچ سابقه‌ای پاک نمی‌شود */
async function archiveUser(X, id) {
  const u = await DB.one(X, 'SELECT first_name, last_name, code, phone FROM users WHERE id = ?', id);
  if (!u) return '';
  const tg = await DB.one(X, 'SELECT chat_id FROM tg_users WHERE user_id = ?', id);
  await DB.batch(X, [
    DB.stmt(X, 'INSERT OR REPLACE INTO users_archive (id, first_name, last_name, code, phone, tg_chat, archived_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id, u.first_name, u.last_name, String(u.code), u.phone || null, tg ? String(tg.chat_id) : null, jalaliToday()),
    DB.stmt(X, 'DELETE FROM tg_users WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM users WHERE id = ?', id),
  ]);
  return u.first_name + ' ' + u.last_name;
}
/** حذف کامل: همهٔ سوابق این پرسنل (فعال یا ارشیوشده) پاک می‌شود */
async function purgeUser(X, id) {
  const t = await delTarget(X, id);
  if (!t) return '';
  await DB.batch(X, [
    DB.stmt(X, 'DELETE FROM attendance WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM overtime WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM face_profiles WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM fine_settled_days WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM fine_settled_lines WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM fine_partial_alloc WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM fine_partial_items WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM tg_users WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM users_archive WHERE id = ?', id),
    DB.stmt(X, 'DELETE FROM user_channels WHERE user_id = ?', id),
    DB.stmt(X, 'DELETE FROM users WHERE id = ?', id),
  ]);
  FACE_CACHE = null;
  await excDropUser(X, id);
  return t.name;
}
/** بازیابی از ارشیو با همان شناسه؛ اگر شناسه حالا مال کس دیگری است، شناسهٔ تازه داده می‌شود */
async function restoreUser(X, id) {
  const a = await DB.one(X, 'SELECT * FROM users_archive WHERE id = ?', id);
  if (!a) return null;
  let code = String(a.code), newCode = false;
  if (await codeTaken(X, code)) { code = await randomCode(X); newCode = true; }
  const tgFree = !!a.tg_chat && !(await DB.one(X, 'SELECT user_id FROM tg_users WHERE chat_id = ?', String(a.tg_chat)));
  const list = [
    DB.stmt(X, 'INSERT INTO users (id, first_name, last_name, code, phone) VALUES (?, ?, ?, ?, ?)', id, a.first_name, a.last_name, code, a.phone || ''),
    DB.stmt(X, 'DELETE FROM users_archive WHERE id = ?', id),
  ];
  if (tgFree) list.push(DB.stmt(X, 'INSERT INTO tg_users (user_id, chat_id) VALUES (?, ?)', id, String(a.tg_chat)));
  await DB.batch(X, list);
  return { name: a.first_name + ' ' + a.last_name, code, newCode, tgLost: !!a.tg_chat && !tgFree };
}

/* ---------- صفحهٔ حذف پرسنل (سه مرحله: روش، تایید، کد) ---------- */
async function viewUserDel(X) {
  const sp = X.url.searchParams;
  const id = parseInt(sp.get('id') || '0', 10) || 0;
  const token = sp.get('t') || '';
  const mode = sp.get('mode') || '';
  const head = '<div class="page-title"><h1>حذف پرسنل</h1><span>انتخاب روش حذف و تایید با کد تلگرام</span></div>';
  const t = await delTarget(X, id);
  if (!t) return head + '<section class="panel"><div class="empty">پرسنل پیدا نشد.</div><a class="btn-s gray" href="/admin?page=users">بازگشت به کاربران</a></section>';
  const csrf = h(X.csrf);
  const back = t.archived ? 'archive' : 'users';
  const who = '<p class="note">پرسنل: <b>' + h(t.name) + '</b>' + (t.archived ? ' (در ارشیو)' : '') + '</p>';
  if (token) {
    const p = await DB.one(X, 'SELECT * FROM user_del_pending WHERE token = ?', token);
    if (!p || +p.user_id !== id) return head + '<section class="panel">' + who + '<div class="empty">این درخواست منقضی شده یا پیدا نشد. دوباره از اول شروع کنید.</div><a class="btn-s gray" href="/admin?page=' + back + '">بازگشت</a></section>';
    return head + '<section class="panel">' + who + `
      <h2>کد تایید را وارد کنید</h2>
      <p class="note">کد ۵ رقمی به تلگرام مدیران ارسال شد و ۵ دقیقه اعتبار دارد. روش انتخابی: <b>${p.mode === 'purge' ? 'حذف کامل (همهٔ سوابق پاک می‌شود)' : 'انتقال به ارشیو (سوابق می‌ماند)'}</b></p>
      <form method="post" action="/admin?page=userdel" autocomplete="off" style="margin-top:12px">
        <input type="hidden" name="csrf" value="${csrf}">
        <input type="hidden" name="action" value="del_confirm">
        <input type="hidden" name="token" value="${h(token)}">
        <div class="ufields"><label class="uf"><span>کد تایید</span><input class="field ltr" name="code" inputmode="numeric" maxlength="5" autocomplete="one-time-code" required></label></div>
        <div class="ucard-bar"><button class="btn-s red" type="submit">تایید و انجام حذف</button><a class="btn-s gray" href="/admin?page=${back}">انصراف</a></div>
      </form></section>`;
  }
  const allowed = t.archived ? ['purge'] : ['archive', 'purge'];
  if (mode && allowed.includes(mode)) {
    const warn = mode === 'purge'
      ? 'با حذف کامل، همهٔ سوابق حضور، اضافه‌کاری، جریمه‌ها و تسویه‌های این فرد برای همیشه پاک می‌شود و قابل بازیابی نیست.'
      : 'پرسنل از لیست حذف می‌شود، اما سوابق حضور، جریمه‌ها و تسویه‌ها باقی می‌ماند و بعداً از ارشیو قابل بازیابی است.';
    return head + '<section class="panel">' + who + `
      <h2>آیا از این کار مطمئن هستید؟</h2>
      <p class="note">${warn}</p>
      <p class="note">بعد از تایید، کد ۵ رقمی به تلگرام همهٔ مدیران ثبت‌شده فرستاده می‌شود و عملیات فقط با وارد کردن همان کد انجام می‌شود.</p>
      <form method="post" action="/admin?page=userdel" style="margin-top:12px">
        <input type="hidden" name="csrf" value="${csrf}">
        <input type="hidden" name="action" value="del_send">
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="mode" value="${h(mode)}">
        <div class="ucard-bar"><button class="btn-s red" type="submit">بله، کد تایید را به تلگرام بفرست</button><a class="btn-s gray" href="/admin?page=${back}">انصراف</a></div>
      </form></section>`;
  }
  const radios = allowed.map((m, i) => '<label class="radio auto"><input type="radio" name="mode" value="' + m + '"' + (i === 0 ? ' checked' : '') + '> ' + (m === 'archive' ? 'فقط از لیست پرسنل حذف شود و سوابق در ارشیو بماند' : 'همهٔ اطلاعاتش برای همیشه پاک شود') + '</label>').join('');
  return head + '<section class="panel">' + who + `
    <h2>روش حذف را انتخاب کنید</h2>
    <form method="get" action="/admin" style="margin-top:12px">
      <input type="hidden" name="page" value="userdel">
      <input type="hidden" name="id" value="${id}">
      <div style="display:flex;flex-direction:column;gap:10px">${radios}</div>
      <div class="ucard-bar"><button class="btn-s" type="submit">ادامه</button><a class="btn-s gray" href="/admin?page=${back}">انصراف</a></div>
    </form></section>`;
}

/* ---------- صفحهٔ ارشیو ---------- */
async function viewArchive(X) {
  const rows = await DB.all(X, 'SELECT * FROM users_archive ORDER BY archived_at DESC, id DESC');
  const csrf = h(X.csrf);
  let html = `
    <div class="page-title"><h1>ارشیو پرسنل</h1><span>${rows.length} نفر — سوابق این افراد حفظ شده و در گزارش‌های عمومی دیده نمی‌شوند</span></div>
    <section class="panel">`;
  if (!rows.length) html += '\n      <div class="empty">ارشیوی وجود ندارد.</div>';
  else {
    html += '\n      <div class="ulist">';
    for (const r of rows) {
      const ini = ((r.first_name || '').trim().charAt(0) + (r.last_name || '').trim().charAt(0)) || '•';
      html += `
        <div class="ucard">
          <div class="ucard-head">
            <div class="uavatar">${h(ini)}</div>
            <div class="uname"><span>${h(r.first_name)} ${h(r.last_name)}</span><small>شناسهٔ ${h(r.code)} — به ارشیو رفته: ${h(r.archived_at)}</small></div>
          </div>
          <div class="ucard-bar">
            <form method="post" action="/admin?page=archive" style="margin:0">
              <input type="hidden" name="csrf" value="${csrf}">
              <input type="hidden" name="action" value="restore_user">
              <input type="hidden" name="id" value="${+r.id}">
              <button class="btn-s green" type="submit">بازیابی به لیست پرسنل</button>
            </form>
            <a class="btn-s red ucard-del" href="/admin?page=userdel&id=${+r.id}&mode=purge">حذف کامل</a>
          </div>
        </div>`;
    }
    html += '\n      </div>';
  }
  return html + '\n    </section>';
}

/* ---------- گزارش ---------- */
async function fetchReport(X, uid, from, to, limit = 0) {
  let sql = 'SELECT id, user_id, first_name, last_name, code, work_date, shift_idx, shift_id, shift_start, shift_end, in_time, out_time, out_auto, out_reason, out_reason_ok FROM attendance WHERE 1=1';
  const p = [];
  if (uid > 0) { sql += ' AND user_id = ?'; p.push(uid); }
  else sql += ' AND (user_id IS NULL OR user_id NOT IN (SELECT id FROM users_archive))';   // پرسنل ارشیوشده در گزارش عمومی نیستند؛ سوابقشان می‌ماند
  if (from !== '') { sql += ' AND work_date >= ?'; p.push(from); }
  if (to !== '') { sql += ' AND work_date <= ?'; p.push(to); }
  sql += ' ORDER BY work_date DESC, id DESC';
  if (limit > 0) sql += ' LIMIT ' + (limit | 0);
  return DB.all(X, sql, ...p);
}

function summarize(rows) {
  const out = new Map();
  for (const r of rows) {
    const k = r.user_id || ('c' + r.code);
    if (!out.has(k)) out.set(k, { uid: +r.user_id || 0, first: r.first_name, last: r.last_name, code: r.code, dates: new Set(), secs: 0, open: 0, auto: 0 });
    const o = out.get(k);
    o.dates.add(r.work_date);
    const w = workSeconds(r.in_time, r.out_time);
    if (w === null) o.open++; else o.secs += w;
    if (r.out_auto) o.auto++;
  }
  return [...out.values()].map(o => { o.days = o.dates.size; delete o.dates; return o; });
}

async function absenceReport(X, from, to, uid = 0, haveRows = null, detail = false) {
  const sch = await schedule(X);
  if (!sch.configured) return {};
  const today = jalaliToday();
  if (from === '') from = (await DB.one(X, 'SELECT MIN(work_date) AS m FROM attendance'))?.m || today;
  if (to === '' || to > today) to = today;
  if (from > to) return {};

  // سه کوئری مستقل هم‌زمان اجرا می‌شوند (و اگر ردیف‌ها از قبل داریم دوباره خوانده نمی‌شوند)
  const [rowsAll, firstRows, idRows] = await Promise.all([
    haveRows ? Promise.resolve(haveRows.filter(r => r.work_date >= from && r.work_date <= to)) : fetchReport(X, uid, from, to),
    DB.all(X, 'SELECT user_id, MIN(work_date) AS m FROM attendance WHERE user_id IS NOT NULL GROUP BY user_id'),
    uid > 0 ? Promise.resolve([{ id: uid }]) : DB.all(X, 'SELECT id FROM users'),
  ]);

  const by = {};
  for (const r of rowsAll) {
    const u = +r.user_id || 0;
    if (u <= 0) continue;
    by[u] = by[u] || {};
    const c = by[u][r.work_date] || { secs: 0, open: false, first: null, iv: [] };
    const w = workSeconds(r.in_time, r.out_time);
    if (w === null) c.open = true; else c.secs += w;
    if (r.in_time !== null && (c.first === null || r.in_time < c.first)) c.first = r.in_time;
    if (r.in_time !== null) c.iv.push([t2s(String(r.in_time)), r.out_time === null ? Infinity : t2s(String(r.out_time))]);
    by[u][r.work_date] = c;
  }
  const excused = excusedAway(rowsAll, sch);
  const firstMap = {};
  for (const r of firstRows) firstMap[+r.user_id] = r.m;

  // روزهای کاری بازه: روزهای غیرکاری و تعطیلاتِ «بدون شیفت» حذف می‌شوند
  const need = new Map();
  let day = from;
  for (let i = 0; i < 1100 && day <= to; i++) {
    if (sch.days.includes(jalaliWeekday(day))) {
      const rule = dayRule(sch, day);
      if (rule.open === null) {
        need.set(day, { secs: sch.secs, start: t2s(sch.start + ':00'), end: t2s(sch.end + ':00'), segs: sch.shifts.map(sh => [t2s(sh.start + ':00'), t2s(sh.end + ':00'), sh.id]) });
      } else if (rule.open.length) {
        const sh = sch.shifts[rule.open[0]];
        const a = t2s(sh.start + ':00'), b = t2s(sh.end + ':00');
        need.set(day, { secs: b - a, start: a, end: b, segs: [[a, b, sh.id]] });
      }
    }
    day = jalaliAddDays(day, 1);
  }
  const nowS = t2s(tehranNow().time);

  const ids = idRows.map(r => +r.id);
  const out = {};
  for (const u of ids) {
    const o = { absent: 0, absent_days: 0, late: 0, late_days: 0 };
    const first = firstMap[u] ?? null;
    if (first !== null) {
      for (const [d, nd0] of need) {
        if (d < first) continue;
        if (d === today && nowS < nd0.end) continue;   // امروز هنوز تمام نشده
        const rules = excRules(sch, u, d);               // استثنا: ساعت‌های قبل از ساعت معافیت (در شیفت‌های معاف) لازم نیست
        const nd = excNeed(nd0, rules);
        if (nd.secs <= 0) continue;
        const c = by[u]?.[d] ?? null;
        if (c === null) { o.absent += nd.secs; o.absent_days++; if (detail) (o.list ||= []).push({ d, full: true, secs: nd.secs }); continue; }
        if (c.open && c.secs === 0) continue;         // خروج ثبت نشده: قابل محاسبه نیست
        // فقط شیفتی که هیچ حضوری در آن نیست غیبت است؛ دیر آمدن یا خروج وسط کار غیبت حساب نمی‌شود
        let miss = 0;
        for (const [a, b, sid] of nd0.segs) {
          const aa = Math.max(a, rules.get(sid) || 0);
          if (b <= aa) continue;
          if ((c.iv || []).some(([x, y]) => Math.min(y, b) - Math.max(x, aa) > 0)) continue;
          miss += b - aa;
        }
        if (miss > 0) { o.absent += miss; if (detail) (o.list ||= []).push({ d, full: false, secs: miss }); }
      }
    }
    for (const [d, c] of Object.entries(by[u] || {})) {
      if (need.has(d) && c.first !== null) {
        const nd = excNeed(need.get(d), excRules(sch, u, d));
        if (nd.secs <= 0) continue;
        const l = t2s(c.first) - (nd.start + (sch.lateGrace || 0) * 60);   // مهلت مجاز تاخیر (تنظیم مدیر) از جمع تاخیر کم می‌شود
        if (l >= 60) { o.late += l; o.late_days++; }
      }
    }
    out[u] = o;
  }
  return out;
}

/* ---------- سیاست جریمه ---------- */
const PENALTY_TYPES = {
  late: 'تاخیر ورود (به‌ازای هر دقیقه)',
  early: 'خروج زودهنگام (به‌ازای هر دقیقه)',
  absent_hour: 'غیبت (به‌ازای هر ساعت)',
  absent_day: 'غیبت کامل (به‌ازای هر روز)',
  auto_exit: 'خروج خودکار سیستم (به‌ازای هر بار)',
};
const PENALTY_UNITS = { late: 'دقیقه', early: 'دقیقه', absent_hour: 'ساعت', absent_day: 'روز', auto_exit: 'بار' };

async function penaltyRulesAll(X) {
  const s = await loadSettings(X);
  let dec = null;
  try { dec = JSON.parse(s.penalties_json || '[]'); } catch (e) { dec = null; }
  const out = [];
  if (Array.isArray(dec)) {
    for (const r of dec) {
      if (!r || typeof r !== 'object' || !PENALTY_TYPES[r.type ?? '']) continue;
      out.push({ id: String(r.id ?? ''), name: String(r.name ?? ''), type: r.type, amount: Math.max(0, parseInt(r.amount ?? 0, 10) || 0), grace: Math.max(0, parseInt(r.grace ?? 0, 10) || 0), on: true });
    }
  }
  return out;
}
const penaltyLabel = ru => (ru.name !== '' ? ru.name : PENALTY_TYPES[ru.type]);
async function penaltyActive(X) { return (await penaltyRulesAll(X)).filter(r => r.on && r.amount > 0); }

const cmpIn = (a, b) => {
  const x = String(a.in_time ?? ''), y = String(b.in_time ?? '');
  return x < y ? -1 : x > y ? 1 : (+a.id) - (+b.id);
};

/** برای هر ردیف: آیا اولین ورود / آخرین خروجِ همان شیفتِ همان روز است؟ → Map(id → {first,last}) */
function rowFlags(rows, sch) {
  const g = new Map();
  for (const r of rows) {
    const k = r.user_id + '|' + r.work_date + '|' + rowShiftKey(r, sch);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  }
  const out = new Map();
  for (const list of g.values()) {
    list.sort(cmpIn);
    const n = list.length;
    list.forEach((r, i) => out.set(+r.id, { first: i === 0, last: i === n - 1 }));
  }
  return out;
}

/** اندازهٔ بخشی از بازهٔ [a,b] (ثانیه) که یا تا U (ساعت معافیت) است، یا از W (شروع بازهٔ خروج نهایی) به بعد */
function coveredSecs(a, b, U, W) {
  if (b <= a) return 0;
  const i1 = Math.max(0, Math.min(b, U) - a);
  const i2 = Math.max(0, b - Math.max(a, W));
  const both = Math.max(0, Math.min(b, U) - Math.max(a, W));
  return i1 + i2 - both;
}

/** ساعت معافیتِ شیفتِ این رکورد برای این کاربر در این روز (ثانیه)؛ 0 = معافیت ندارد */
function rowUntil(r, sch) {
  const sid = rowSid(r, sch);
  return sid === null ? 0 : (excRules(sch, r.user_id, r.work_date).get(sid) || 0);
}

/** زمان خروج‌های وسط کار که «قبل از ساعت معافیت» شیفت رخ داده (ثانیه)، به تفکیک «uid|تاریخ».
 *  بازه = از خروج تا بازگشت (یا تا پایان شیفت اگر برنگشت)؛ فقط بخشی که تا ساعت معافیت است معاف می‌شود.
 *  خروج‌های بعد از ساعت معافیت و خروج سیستمی کاملاً عادی حساب می‌شوند. */
function excusedAway(rows, sch) {
  const g = new Map();
  for (const r of rows) {
    if ((+r.user_id || 0) <= 0) continue;
    const sid = rowSid(r, sch);
    if (sid === null) continue;
    const U = excRules(sch, r.user_id, r.work_date).get(sid) || 0;
    const k = r.user_id + '|' + r.work_date + '|' + sid;
    if (!g.has(k)) g.set(k, { U, ex: rowEarly(r, sch), list: [] });
    g.get(k).list.push(r);
  }
  const out = new Map();
  for (const [k, { U, ex, list }] of g) {
    const uk = k.slice(0, k.lastIndexOf('|'));
    list.sort(cmpIn);
    list.forEach((r, i) => {
      if (r.out_time === null) return;
      const a = t2s(String(r.out_time));
      let end, W = Infinity;
      if (i < list.length - 1) end = t2s(String(list[i + 1].in_time));   // خروج و بازگشت: فقط معافیت تا ساعت معافیت
      else if (!r.out_auto) {                                              // خروج بدون بازگشت: خروج نهایی هم معاف است
        const en = rowShiftHours(r, sch).end; if (en === null) return;
        end = t2s(en + ':00');
        if (a >= end - (sch.finalMin || 0) * 60) W = a;                   // فقط اگر خروج داخل بازهٔ خروج نهایی باشد، کل دنبالهٔ آن غیبت حساب نمی‌شود
      } else return;
      const secs = exitCovered(a, end, U, W, ex);
      if (secs >= 60) out.set(uk, (out.get(uk) || 0) + secs);
    });
  }
  return out;
}

/** خروج‌های وسط کار */
function midExits(rows, sch) {
  const g = new Map();
  for (const r of rows) {
    if ((+r.user_id || 0) <= 0) continue;
    const k = r.user_id + '|' + r.work_date + '|' + rowShiftKey(r, sch);
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  }
  const out = [];
  for (const list of g.values()) {
    list.sort(cmpIn);
    const n = list.length;
    list.forEach((r, i) => {
      if (r.out_time === null) return;
      const base = { uid: +r.user_id, id: +r.id, first: r.first_name, last: r.last_name, code: r.code, date: r.work_date, shift: rowShiftLabel(r, sch), from: String(r.out_time), reason: r.out_reason || '', ok: +r.out_reason_ok === 1 };
      if (i < n - 1) {
        const secs = t2s(String(list[i + 1].in_time)) - t2s(String(r.out_time));
        if (secs >= 60) out.push({ ...base, to: String(list[i + 1].in_time), secs, returned: true });
      } else if (!r.out_auto) {
        const en = rowShiftHours(r, sch).end;
        if (en !== null) {
          const endS = t2s(en + ':00'), outS = t2s(String(r.out_time));
          const inFinal = outS >= endS - (sch.finalMin || 0) * 60;   // خروج نهایی مجاز: در گزارش وسط کار ثبت نمی‌شود
          const secs = endS - outS;
          if (secs >= 60 && !inFinal) out.push({ ...base, to: en + ':00', secs, returned: false, exc: rowExcUntil(r, sch) > 0 });   // استثنای همان شیفت در همان روز
        }
      }
    });
  }
  out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.from < b.from ? -1 : a.from > b.from ? 1 : 0)));
  return out;
}
function midExitTotals(exits) {
  const t = {};
  for (const e of exits) {
    t[e.uid] = t[e.uid] || { n: 0, secs: 0 };
    t[e.uid].n++; t[e.uid].secs += e.secs;
  }
  return t;
}

function rowPenaltyMinutes(r, sch, flags) {
  if (!sch.configured || (+r.user_id || 0) <= 0) return [0, 0];
  const f = (flags && flags.get(+(r.id || 0))) || { first: true, last: true };
  const late = f.first ? idiv(rowLateSecs(r, sch), 60) : 0;
  let early = 0;
  // خروج وسط شیفتی (بدون بازگشت) که دلیلش را مدیر تأیید کرده، جریمهٔ زودتر رفتن ندارد
  if (f.last && r.out_time !== null && !r.out_auto && +r.out_reason_ok !== 1) {
    const en = rowShiftHours(r, sch).end;
    if (en !== null) {
      const os = t2s(String(r.out_time)), ee = t2s(en + ':00');
      const finalFrom = ee - (sch.finalMin || 0) * 60;                  // خروج در بازهٔ خروج نهایی: جریمه ندارد
      const U = rowUntil(r, sch), ex = rowEarly(r, sch);
      let e;
      if (ex && ex.f && os < ex.f - ex.n) e = (ee - os) - Math.max(0, Math.min(ee, U) - ex.f);   // زودتر از مجاز: فقط بازهٔ معافیت بخشیده می‌شود
      else e = os <= U ? 0 : ee - os;   // تا ساعت معافیت (یا از ساعت مجاز): جریمه ندارد؛ بعد از آن عادی
      if (os < finalFrom && e >= 60) early = idiv(e, 60);
    }
  }
  return [late, early];
}
function rowFine(r, sch, rules, flags) {
  if (!rules.length) return 0;
  const [late, early] = rowPenaltyMinutes(r, sch, flags);
  let tot = 0;
  for (const ru of rules) {
    if (ru.type === 'late') tot += late * ru.amount;
    else if (ru.type === 'early') tot += early * ru.amount;
    else if (ru.type === 'auto_exit' && r.out_auto) tot += ru.amount;
  }
  return tot;
}

async function applyPenalties(X, sum, rows) {
  for (const s of sum) { s.fine = 0; s.fine_items = []; s.fine_map = {}; }
  const rules = await penaltyActive(X);
  if (!rules.length) return;
  const sch = await schedule(X);
  const late = {}, early = {};
  const flags = rowFlags(rows, sch);
  for (const r of rows) {
    const u = +r.user_id || 0;
    if (u <= 0) continue;
    const [l, e] = rowPenaltyMinutes(r, sch, flags);
    late[u] = (late[u] || 0) + l;
    early[u] = (early[u] || 0) + e;
  }
  for (const s of sum) {
    const u = +s.uid;
    for (const ru of rules) {
      let amt = 0, qty = '';
      switch (ru.type) {
        case 'late': { const m = late[u] || 0; amt = m * ru.amount; qty = m + ' دقیقه'; break; }
        case 'early': { const m = early[u] || 0; amt = m * ru.amount; qty = m + ' دقیقه'; break; }
        case 'absent_hour': { const sec = +(s.absent || 0); amt = Math.round(sec / 3600 * ru.amount); qty = fmtHm(sec) + ' ساعت'; break; }
        case 'absent_day': { const d = +(s.absent_days || 0); amt = d * ru.amount; qty = d + ' روز'; break; }
        case 'auto_exit': { const k = +(s.auto || 0); amt = k * ru.amount; qty = k + ' بار'; break; }
      }
      s.fine_map[ru.id] = { amt, qty };
      if (amt > 0) { s.fine += amt; s.fine_items.push([penaltyLabel(ru), amt]); }
    }
  }
  // کارآموز: جریمه‌ای حساب نمی‌شود؛ مبلغ «اگر کارآموز نبود» فقط برای نمایش در پنل نگه داشته می‌شود
  const trainees = new Set((await DB.all(X, 'SELECT id FROM users WHERE trainee = 1')).map(r => +r.id));
  for (const s of sum) {
    if (!trainees.has(+s.uid)) continue;
    s.trainee = true;
    s.shadow = s.fine;
    for (const v of Object.values(s.fine_map)) { v.shadow = v.amt; v.amt = 0; }
    s.fine = 0; s.fine_items = [];
  }
}

async function buildSummary(X, rows, uid, from, to, withAbsence) {
  const sum = summarize(rows);
  let abs = {};
  if (withAbsence) {
    const usersP = uid > 0
      ? DB.all(X, 'SELECT id, first_name, last_name, code, phone FROM users WHERE id = ? ORDER BY last_name, first_name', uid)
      : DB.all(X, 'SELECT id, first_name, last_name, code, phone FROM users ORDER BY last_name, first_name');
    const [a, users] = await Promise.all([absenceReport(X, from, to, uid, rows), usersP]);
    abs = a;
    const have = new Set(sum.map(s => s.uid));
    for (const u of users) {
      if (!have.has(+u.id)) sum.push({ uid: +u.id, first: u.first_name, last: u.last_name, code: u.code, days: 0, secs: 0, open: 0, auto: 0 });
    }
  }
  for (const s of sum) {
    const a = abs[s.uid] || {};
    s.absent = +(a.absent || 0); s.absent_days = +(a.absent_days || 0);
    s.late = +(a.late || 0); s.late_days = +(a.late_days || 0);
  }
  await applyPenalties(X, sum, rows);
  return sum;
}


/* ---------- تسویه جریمه با حقوق (بازه‌ای) ----------
   مدیر یک بازه (از تا) را انتخاب می‌کند. برای هر نفر و هر روزِ بازه، جریمهٔ آن روز محاسبه می‌شود؛
   روزهایی که قبلاً تسویه شده‌اند دوباره حساب نمی‌شوند (کلید یکتای روز و نفر در دیتابیس این را تضمین می‌کند).
   هیچ داده‌ای پاک نمی‌شود: حضور، قانون‌ها و تاریخچهٔ تسویه‌ها دست‌نخورده می‌مانند. */
const FINE_MAX_DAYS = 92;
/** اطلاعات جریمه برای پیام ورود با تاخیر: فقط اگر امروز همان فرد غیبت داشته باشد؛ وگرنه null */
async function lateFineForMessage(X, uid, day, lateSecs = 0) {
  const rows = await fetchReport(X, uid, day, day);
  // غیبت همان روز در همین لحظه: شیفت‌های تمام‌شده‌ای که ردیف ندارند
  const sch = await schedule(X);
  const nowS = t2s(tehranNow().time);
  const a = absenceOfDay(sch, rows, day, true, nowS);
  const absent = a.shifts.map(shiftNameFa);   // خالی یعنی غیبتی نیست؛ جریمهٔ تاخیر در هر حال محاسبه می‌شود
  const sum = await buildSummary(X, rows, uid, day, day, true);
  const me = sum.find(s => +s.uid === +uid);
  if (!me) return null;
  const rules = await penaltyActive(X);
  // جریمهٔ «همین تاخیر» = دقیقه‌های همین ورود × نرخ قانون‌های تاخیر؛ فقط به همان دقیقه‌ای که در پیام نوشته می‌شود وابسته است
  const entryMin = idiv(Math.max(0, +lateSecs || 0), 60);
  let late = 0;
  for (const ru of rules) {
    if (ru.type !== 'late') continue;
    late += entryMin * ru.amount;
  }
  // مانده بدهی کل: همان تابعِ صفحهٔ جریمه‌ها (تا امروز، با احتساب تسویه‌ها)؛ پس پیام و پنل همیشه یک عدد دارند
  const owed = (await unsettledMap(X)).get(+uid) || 0;
  return { late: me.trainee ? 0 : late, owed, absent, trainee: !!me.trainee };
}
function jalaliRangeDays(from, to) {
  const out = [];
  if (!from || !to || from > to) return out;
  let d = from;
  while (d <= to && out.length <= FINE_MAX_DAYS) { out.push(d); d = jalaliAddDays(d, 1); }
  return out;
}
/** مانده هر نفر در بازه: فقط جریمهٔ روزهایی که قبلاً تسویه نشده‌اند */
/** جریمهٔ کامل هر نفر به تفکیک ماه شمسی (تسویه‌شده‌ها هم در جمع ماه می‌آیند؛ ماه بدون جریمه = صفر) */
async function fineByMonth(X, from, to) {
  let f = from || '', t = to || '';
  if (!f || !t) {
    const mm = await DB.one(X, 'SELECT MIN(work_date) AS a, MAX(work_date) AS b FROM attendance');
    if (!f) f = (mm && mm.a) || '';
    if (!t) t = (mm && mm.b) || '';
  }
  const days = f && t && f <= t ? jalaliRangeDays(f, t) : [];
  const months = [...new Set(days.map(d => d.slice(0, 7)))];
  const sch = await schedule(X);
  const byDay = new Map();
  if (days.length) {
    for (const r of await fetchReport(X, 0, f, t)) {
      if (!byDay.has(r.work_date)) byDay.set(r.work_date, []);
      byDay.get(r.work_date).push(r);
    }
  }
  const people = new Map();
  for (const day of days) {
    const sum = await buildSummary(X, byDay.get(day) || [], 0, day, day, sch.configured);
    const mk = day.slice(0, 7);
    for (const s of sum) {
      const uid = +s.uid;
      if (!people.has(uid)) people.set(uid, { uid, first: s.first, last: s.last, code: s.code, byMonth: new Map(), total: 0 });
      const p = people.get(uid);
      const amt = Math.trunc(+s.fine || 0);
      p.byMonth.set(mk, (p.byMonth.get(mk) || 0) + amt);
      p.total += amt;
    }
  }
  const list = [...people.values()].sort((a, b) => (a.last + a.first).localeCompare(b.last + b.first, 'fa'));
  return { months, people: list };
}
/** نام ماه‌های شمسی برای بخش سرور (فهرست صفحهٔ کلاینت جداست) */
const FA_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
/** «آبان ۱۴۰۸» از کلید «۱۴۰۸/۰۸» */
function monthLabel(k) { const [y, m] = String(k).split('/'); return (FA_MONTHS[(+m || 1) - 1] || m) + ' ' + y; }
/** جدول جریمه به تفکیک ماه: برای هر نفر ردیف هر ماه و بعد جمع همان نفر (ماه بدون جریمه = صفر) */
function fineMonthlyHtml(mo, uid = 0) {
  const list = mo.people.filter(p => uid <= 0 || p.uid === uid);
  if (!list.length || !mo.months.length) return '';
  let body = '';
  for (const p of list) {
    const nm = h(p.first + ' ' + p.last);
    for (const k of mo.months) body += '<tr><td>' + nm + '</td><td>' + h(monthLabel(k)) + '</td><td class="ltr">' + money(p.byMonth.get(k) || 0) + '</td></tr>';
    body += '<tr><td><b>' + nm + '</b></td><td><b>جمع</b></td><td class="ltr"><b>' + money(p.total) + '</b></td></tr>';
  }
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>نام</th><th>ماه</th><th>جریمه (تومان)</th></tr></thead><tbody>' + body + '</tbody></table></div>';
}

async function fineRangeOutstanding(X, from, to) {
  const days = jalaliRangeDays(from, to);
  if (!days.length) return { days, people: [], total: 0 };
  const sch = await schedule(X);
  const rules = await penaltyActive(X);
  const ruleOf = {};
  for (const r of rules) ruleOf[String(r.id)] = r;
  const [marks, olds] = await Promise.all([
    DB.all(X, 'SELECT user_id, work_date FROM fine_settled_days WHERE work_date >= ? AND work_date <= ?', from, to),
    DB.all(X, "SELECT from_date, through_date FROM fine_settlements WHERE kind = 'old' AND through_date >= ? AND from_date <= ?", from, to),
  ]);
  const done = new Set(marks.map(m => m.user_id + '|' + m.work_date));
  // تسویه‌های دلخواه: خالص مبلغ کم‌شده برای هر نفر و هر روز (لغوها با مقدار منفی ثبت شده‌اند)
  const partial = new Map((await DB.all(X, 'SELECT user_id, work_date, SUM(amount) AS s FROM fine_partial_alloc WHERE work_date >= ? AND work_date <= ? GROUP BY user_id, work_date', from, to)).map(m => [m.user_id + '|' + m.work_date, +m.s || 0]));
  // متن شیفت برای نمایش: «شیفت ۱ - نام (۰۸:۰۰–۱۲:۰۰)»
  const shiftTxt = idx => {
    const sh = sch.shifts[+idx];
    if (!sh) return '';
    return 'ش' + (+idx + 1) + ' (' + sh.start + '–' + sh.end + ')';
  };
  const people = new Map();
  for (const day of days) {
    // تسویه‌های قدیمی (پیش از بازه‌ای شدن) کل آن بازه را برای همه صاف کرده‌اند
    if (olds.some(o => o.from_date <= day && day <= o.through_date)) continue;
    const rows = await fetchReport(X, 0, day, day);
    const flags = rowFlags(rows, sch);
    // شیفت‌هایی که هر نوع جریمه را در این روز ساخته‌اند (برای هر نفر)
    const why = new Map();
    const addWhy = (uid, type, txt) => {
      const k = uid + '|' + type;
      if (!why.has(k)) why.set(k, new Set());
      if (txt) why.get(k).add(txt);
    };
    for (const r of rows) {
      const uid = +r.user_id || 0;
      if (uid <= 0) continue;
      const [l, e] = rowPenaltyMinutes(r, sch, flags);
      const txt = shiftTxt(r.shift_idx);
      if (l > 0) addWhy(uid, 'late', txt);
      if (e > 0) addWhy(uid, 'early', txt);
      if (+r.out_auto === 1) addWhy(uid, 'auto_exit', txt);
    }
    // غیبت به شیفت‌های باز همان روز مربوط است
    const dr = dayRule(sch, day);
    const absIdx = dr && dr.open ? dr.open : sch.shifts.map((_, i) => i);
    const absTxt = absIdx.map(shiftNameFa).join('، ');
    const sum = await buildSummary(X, rows, 0, day, day, sch.configured);
    for (const s of sum) {
      const uid = +s.uid, pn = partial.get(uid + '|' + day) || 0, amt = (+s.fine || 0) - pn;
      if (amt <= 0 || done.has(uid + '|' + day)) continue;
      if (!people.has(uid)) people.set(uid, { uid, first: s.first, last: s.last, amount: 0, items: [], perDay: [] });
      const p = people.get(uid);
      p.amount += amt;
      p.perDay.push({ d: day, amt });
      for (const [rid, v] of Object.entries(s.fine_map || {})) {
        if (!v || !(v.amt > 0)) continue;
        const ru = ruleOf[rid];
        const type = ru ? ru.type : '';
        let shift = '';
        if (type === 'absent_hour' || type === 'absent_day') shift = absTxt;
        else { const set = why.get(uid + '|' + type); shift = set ? [...set].join('، ') : ''; }
        p.items.push({ uid, d: day, label: ru ? penaltyLabel(ru) : rid, qty: v.qty || '', amount: v.amt, shift });
      }
      if (pn > 0) p.items.push({ uid, d: day, label: 'کسر از مبلغ (تسویهٔ دلخواه)', qty: '', amount: -pn, shift: '' });
    }
  }
  const list = [...people.values()].sort((a, b) => (a.last + a.first).localeCompare(b.last + b.first, 'fa'));
  const total = list.reduce((a, p) => a + p.amount, 0);
  return { days, people: list, total };
}

/* ---------- قفل تسویه ----------
   تسویهٔ دلخواه، لغو و تسویهٔ بازه‌ای همه مانده را می‌خوانند و بعد می‌نویسند؛ اگر همزمان اجرا شوند
   ممکن است یک روز دوبار کم شود. با این قفل فقط یک عملیات در هر لحظه اجرا می‌شود. */
async function withFineLock(X, fn) {
  const token = crypto.randomUUID();
  const now = Date.now();
  let got = false;
  try {
    await DB.run(X, 'INSERT INTO fine_lock (id, token, until) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET token = excluded.token, until = excluded.until WHERE fine_lock.until < ?', token, now + 20000, now);
    const cur = await DB.one(X, 'SELECT token FROM fine_lock WHERE id = 1');
    got = !!cur && cur.token === token;
    if (!got) return { err: 'همین حالا یک تسویه در حال ثبت است؛ چند ثانیه صبر کنید و دوباره تلاش کنید.' };
    return await fn();
  } finally {
    if (got) await DB.run(X, 'DELETE FROM fine_lock WHERE id = 1 AND token = ?', token).catch(e => console.error('fine lock release', e && e.message));
  }
}

/* ---------- تسویهٔ مبلغ دلخواه (کم‌کردن بخشی از بدهی) ----------
   مبلغ از قدیمی‌ترین روزهای بدهی کم می‌شود (FIFO) و برای هر روز ثبت می‌شود.
   هیچ ردیفی پاک نمی‌شود؛ لغو یک تسویه با ردیف‌های منفی و ثبت «لغو» انجام می‌شود. */
/** مانده تسویه‌نشدهٔ هر روز هر نفر در کل تاریخچه: Map<uid, [{d, amt}]> به ترتیب تاریخ */
async function remainingDaysAll(X) {
  const acc = new Map();
  const first = await DB.one(X, 'SELECT MIN(work_date) AS d FROM attendance');
  const to = jalaliToday();
  if (!first || !first.d || first.d > to) return acc;
  let cur = first.d;
  while (cur <= to) {
    let endC = jalaliAddDays(cur, FINE_MAX_DAYS - 1);
    if (endC > to) endC = to;
    const r = await fineRangeOutstanding(X, cur, endC);
    for (const p of r.people) {
      if (!acc.has(+p.uid)) acc.set(+p.uid, []);
      for (const x of p.perDay) if (x.amt > 0) acc.get(+p.uid).push({ d: x.d, amt: x.amt });
    }
    cur = jalaliAddDays(endC, 1);
  }
  for (const v of acc.values()) v.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  return acc;
}
/** کم‌کردن amount از روزهای مرتب (قدیمی‌ترین اول) */
function allocFifo(days, amount) {
  let left = amount;
  const allocs = [];
  for (const x of days) {
    if (left <= 0) break;
    const take = Math.min(left, x.amt);
    if (take > 0) allocs.push({ d: x.d, amt: take });
    left -= take;
  }
  return allocs;
}
/** rows: [{uid, amt}] — kind: 'one' | 'group' */
async function partialSettleRun(X, kind, rows, note, by, token) {
  if (kind !== 'one' && kind !== 'group') return { err: 'نوع تسویه نامعتبر است.' };
  if (!token) return { err: 'درخواست نامعتبر است؛ صفحه را تازه کنید.' };
  if (await DB.one(X, 'SELECT id FROM fine_partial_actions WHERE token = ?', token)) return { err: 'این ثبت قبلاً انجام شده است.' };
  if (!rows.length) return { err: kind === 'one' ? 'کارمند و مبلغ را وارد کنید.' : 'حداقل یک نفر را تیک بزنید و مبلغش را بنویسید.' };
  const rem = await remainingDaysAll(X);
  const people = [], allocs = [];
  for (const r of rows) {
    if (!(r.uid > 0)) return { err: 'کارمند انتخاب‌شده معتبر نیست.' };
    const u = await DB.one(X, 'SELECT id, first_name, last_name FROM users WHERE id = ?', r.uid);
    if (!u) return { err: 'کارمند انتخاب‌شده پیدا نشد.' };
    const name = (String(u.first_name) + ' ' + String(u.last_name)).trim();
    if (!(r.amt > 0)) return { err: 'مبلغ ' + name + ' باید عددی بیشتر از صفر باشد.' };
    const days = rem.get(+u.id) || [];
    const bal = days.reduce((a, x) => a + x.amt, 0);
    if (!bal) return { err: name + ' بدهی تسویه‌نشده‌ای ندارد.' };
    if (r.amt > bal) return { err: 'مبلغ ' + name + ' (' + money(r.amt) + ' تومان) از بدهی او (' + money(bal) + ' تومان) بیشتر است.' };
    for (const a of allocFifo(days, r.amt)) allocs.push({ uid: +u.id, d: a.d, amt: a.amt });
    people.push({ uid: +u.id, fn: String(u.first_name), ln: String(u.last_name), amt: r.amt });
  }
  const total = people.reduce((a, p) => a + p.amt, 0);
  const T = tehranNow();
  try {
    await DB.batch(X, [
      DB.stmt(X, 'INSERT INTO fine_partial_actions (token, created_at, work_date, work_time, by_label, kind, total, note, reverses) VALUES (?,?,?,?,?,?,?,?,NULL)',
        token, new Date().toISOString(), jalaliToday(), T.time.slice(0, 5), by, kind, total, note || null),
      DB.stmt(X, 'INSERT INTO fine_partial_items (action_id, user_id, first_name, last_name, amount) SELECT a.id, json_extract(j.value, \'$.uid\'), json_extract(j.value, \'$.fn\'), json_extract(j.value, \'$.ln\'), json_extract(j.value, \'$.amt\') FROM fine_partial_actions a, json_each(?) j WHERE a.token = ?',
        JSON.stringify(people), token),
      DB.stmt(X, 'INSERT INTO fine_partial_alloc (action_id, user_id, work_date, amount) SELECT a.id, json_extract(j.value, \'$.uid\'), json_extract(j.value, \'$.d\'), json_extract(j.value, \'$.amt\') FROM fine_partial_actions a, json_each(?) j WHERE a.token = ?',
        JSON.stringify(allocs), token),
    ]);
  } catch (e) {
    console.error('partial settle', e && e.message);
    return { err: 'ثبت انجام نشد؛ صفحه را تازه کنید و دوباره تلاش کنید.' };
  }
  return { total, people: people.length };
}
/** لغو یک تسویهٔ دلخواه: فقط اگر روزهایش هنوز در تسویهٔ بازه‌ای صاف نشده باشند */
async function partialReverseRun(X, id, by, token) {
  if (!token) return { err: 'درخواست نامعتبر است؛ صفحه را تازه کنید.' };
  if (await DB.one(X, 'SELECT id FROM fine_partial_actions WHERE token = ?', token)) return { err: 'این لغو قبلاً انجام شده است.' };
  const orig = await DB.one(X, 'SELECT * FROM fine_partial_actions WHERE id = ?', id);
  if (!orig) return { err: 'این تسویهٔ دلخواه پیدا نشد.' };
  if (orig.kind === 'reversal') return { err: 'لغو یک لغو ممکن نیست.' };
  if (await DB.one(X, 'SELECT id FROM fine_partial_actions WHERE reverses = ?', id)) return { err: 'این تسویه قبلاً لغو شده است.' };
  const al = await DB.all(X, 'SELECT user_id, work_date, amount FROM fine_partial_alloc WHERE action_id = ?', id);
  for (const a of al) {
    const settled = await DB.one(X, 'SELECT 1 AS x FROM fine_settled_days WHERE user_id = ? AND work_date = ?', a.user_id, a.work_date);
    const old = await DB.one(X, "SELECT 1 AS x FROM fine_settlements WHERE kind = 'old' AND from_date <= ? AND through_date >= ?", a.work_date, a.work_date);
    if (settled || old) return { err: 'روز ' + tgDate(a.work_date) + ' بعداً در تسویهٔ بازه‌ای صاف شده است؛ این تسویهٔ دلخواه دیگر قابل لغو نیست.' };
  }
  const T = tehranNow();
  try {
    await DB.batch(X, [
      DB.stmt(X, 'INSERT INTO fine_partial_actions (token, created_at, work_date, work_time, by_label, kind, total, note, reverses) VALUES (?,?,?,?,?,?,?,?,?)',
        token, new Date().toISOString(), jalaliToday(), T.time.slice(0, 5), by, 'reversal', orig.total, 'لغو تسویهٔ دلخواه شمارهٔ ' + id, id),
      DB.stmt(X, 'INSERT INTO fine_partial_items (action_id, user_id, first_name, last_name, amount) SELECT a.id, i.user_id, i.first_name, i.last_name, i.amount FROM fine_partial_actions a, fine_partial_items i WHERE a.token = ? AND i.action_id = ?', token, id),
      DB.stmt(X, 'INSERT INTO fine_partial_alloc (action_id, user_id, work_date, amount) SELECT a.id, l.user_id, l.work_date, -l.amount FROM fine_partial_actions a, fine_partial_alloc l WHERE a.token = ? AND l.action_id = ?', token, id),
    ]);
  } catch (e) {
    console.error('partial reverse', e && e.message);
    return { err: 'لغو انجام نشد؛ صفحه را تازه کنید و دوباره تلاش کنید.' };
  }
  return { total: +orig.total };
}

async function fineSettleRun(X, from, to, by) {
  if (!from || !to) return { err: 'تاریخ شروع و پایان را درست وارد کنید (مثلاً ۱۴۰۵/۰۸/۰۱).' };
  if (from > to) return { err: 'تاریخ شروع باید قبل از تاریخ پایان باشد.' };
  if (to > jalaliToday()) return { err: 'تاریخ پایان نمی‌تواند بعد از امروز باشد.' };
  if (jalaliRangeDays(from, to).length > FINE_MAX_DAYS) return { err: 'بازه بیشتر از ' + FINE_MAX_DAYS + ' روز است؛ بازه را کوچک‌تر کنید.' };
  const open = await DB.one(X, 'SELECT COUNT(*) AS c FROM attendance WHERE out_time IS NULL AND work_date >= ? AND work_date <= ?', from, to);
  if (+open.c > 0) return { err: 'ردیف(های) بدون ثبت خروج در این بازه وجود دارد (' + open.c + ' مورد). ابتدا آن‌ها را اصلاح کنید، بعد تسویه کنید.' };
  const out = await fineRangeOutstanding(X, from, to);
  if (!out.total) return { err: 'در این بازه مانده‌ای برای تسویه نیست.' };

  const token = crypto.randomUUID();
  const people = out.people.map(p => ({ uid: p.uid, fn: p.first, ln: p.last, amt: p.amount }));
  const lines = [], dayMap = new Map();
  for (const p of out.people) for (const it of p.items) {
    lines.push({ uid: it.uid, d: it.d, label: it.label, qty: it.qty, amt: it.amount, shift: it.shift || '' });
    const k = it.uid + '|' + it.d;
    dayMap.set(k, { uid: it.uid, d: it.d, amt: (dayMap.get(k) ? dayMap.get(k).amt : 0) + it.amount });
  }
  const days = [...dayMap.values()];
  try {
    await DB.batch(X, [
      DB.stmt(X, "INSERT INTO fine_settlements (token, created_at, from_date, through_date, by_label, total, kind) VALUES (?, ?, ?, ?, ?, ?, 'range')",
        token, new Date().toISOString(), from, to, by, out.total),
      DB.stmt(X, 'INSERT INTO fine_settlement_items (settlement_id, user_id, first_name, last_name, amount, detail) SELECT s.id, json_extract(j.value, \'$.uid\'), json_extract(j.value, \'$.fn\'), json_extract(j.value, \'$.ln\'), json_extract(j.value, \'$.amt\'), \'\' FROM fine_settlements s, json_each(?) j WHERE s.token = ?',
        JSON.stringify(people), token),
      DB.stmt(X, 'INSERT INTO fine_settled_days (user_id, work_date, settlement_id, amount) SELECT json_extract(j.value, \'$.uid\'), json_extract(j.value, \'$.d\'), s.id, json_extract(j.value, \'$.amt\') FROM fine_settlements s, json_each(?) j WHERE s.token = ?',
        JSON.stringify(days), token),
      DB.stmt(X, 'INSERT INTO fine_settled_lines (settlement_id, user_id, work_date, label, qty, amount, shift) SELECT s.id, json_extract(j.value, \'$.uid\'), json_extract(j.value, \'$.d\'), json_extract(j.value, \'$.label\'), json_extract(j.value, \'$.qty\'), json_extract(j.value, \'$.amt\'), json_extract(j.value, \'$.shift\') FROM fine_settlements s, json_each(?) j WHERE s.token = ?',
        JSON.stringify(lines), token),
    ]);
  } catch (e) {
    console.error('fine settle', e && e.message);
    // اگر وسط کار خطا داد، فقط همین تسویهٔ ناقص برداشته می‌شود (داده‌های قبلی دست‌نخورده‌اند)
    try {
      await DB.batch(X, [
        DB.stmt(X, 'DELETE FROM fine_settled_lines WHERE settlement_id IN (SELECT id FROM fine_settlements WHERE token = ?)', token),
        DB.stmt(X, 'DELETE FROM fine_settled_days WHERE settlement_id IN (SELECT id FROM fine_settlements WHERE token = ?)', token),
        DB.stmt(X, 'DELETE FROM fine_settlement_items WHERE settlement_id IN (SELECT id FROM fine_settlements WHERE token = ?)', token),
        DB.stmt(X, 'DELETE FROM fine_settlements WHERE token = ?', token),
      ]);
    } catch (e2) { console.error('fine settle cleanup', e2 && e2.message); }
    return { err: 'این بازه همین حالا تسویه شده یا با تسویهٔ دیگری تداخل دارد. صفحه را تازه کنید.' };
  }
  return { total: out.total, from, to, people: out.people.length };
}

/* ---------- خروجی اکسل (xlsx واقعی، بدون کتابخانه) ---------- */
const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
function colLetter(i) {
  let s = ''; i++;
  while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = idiv(i - 1, 26); }
  return s;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c >>> 0; }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
/** ساخت فایل zip (بدون فشرده‌سازی) — برای xlsx کافی است */
function zipStore(files) {
  const enc = new TextEncoder();
  const chunks = [], central = [];
  let offset = 0;
  const u16 = n => [n & 255, (n >>> 8) & 255];
  const u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  for (const [name, content] of files) {
    const nameB = enc.encode(name), data = enc.encode(content), crc = crc32(data);
    const local = Uint8Array.from([0x50, 0x4B, 0x03, 0x04, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameB.length), ...u16(0)]);
    chunks.push(local, nameB, data);
    central.push(Uint8Array.from([0x50, 0x4B, 0x01, 0x02, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameB.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nameB);
    offset += local.length + nameB.length + data.length;
  }
  let cdSize = 0; for (const c of central) cdSize += c.length;
  const end = Uint8Array.from([0x50, 0x4B, 0x05, 0x06, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
  const all = [...chunks, ...central, end];
  let total = 0; for (const c of all) total += c.length;
  const out = new Uint8Array(total); let p = 0;
  for (const c of all) { out.set(c, p); p += c.length; }
  return out;
}

function xlsxBytes(sheets, opts = {}) {
  const names = [], sheetXml = [];
  for (let [name, rows] of Object.entries(sheets)) {
    name = String(name).replace(/[\\\/\?\*\[\]:]/gu, '');
    name = [...name].slice(0, 31).join('') || 'Sheet';
    names.push(name);
    let x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
      + '<sheetViews><sheetView rightToLeft="1" workbookViewId="0">' + (opts.freeze ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews>'
      + '<cols><col min="1" max="30" width="20" customWidth="1"/></cols><sheetData>';
    rows.forEach((row, ri) => {
      x += '<row r="' + (ri + 1) + '">';
      row.forEach((val, ci) => {
        const ref = colLetter(ci) + (ri + 1);
        if (ri > 0 && typeof val === 'number' && Number.isFinite(val)) {   // عدد واقعی: صحیح با جداکنندهٔ هزارگان، اعشاری با دو رقم
          x += '<c r="' + ref + '" s="' + (Number.isInteger(val) ? 2 : 3) + '"><v>' + val + '</v></c>';
          return;
        }
        const style = ri === 0 ? ' s="1"' : '';
        x += '<c r="' + ref + '" t="inlineStr"' + style + '><is><t xml:space="preserve">' + xmlEsc(val) + '</t></is></c>';
      });
      x += '</row>';
    });
    sheetXml.push(x + '</sheetData></worksheet>');
  }
  const XH = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  let ct = XH + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';
  let wb = XH + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>';
  let rel = XH + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
  names.forEach((n, i) => {
    const id = i + 1;
    ct += '<Override PartName="/xl/worksheets/sheet' + id + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    wb += '<sheet name="' + xmlEsc(n) + '" sheetId="' + id + '" r:id="rId' + id + '"/>';
    rel += '<Relationship Id="rId' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + id + '.xml"/>';
  });
  ct += '</Types>';
  wb += '</sheets></workbook>';
  rel += '<Relationship Id="rId' + (names.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';

  const styles = XH + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><name val="Tahoma"/></font></fonts>'
    + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
    + '<fill><patternFill patternType="solid"><fgColor rgb="FFDCE6FF"/><bgColor indexed="64"/></patternFill></fill></fills>'
    + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
    + '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>'
    + '<xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'
    + '<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>'
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  const root = XH + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';

  const files = [['[Content_Types].xml', ct], ['_rels/.rels', root], ['xl/workbook.xml', wb], ['xl/_rels/workbook.xml.rels', rel], ['xl/styles.xml', styles]];
  sheetXml.forEach((x, i) => files.push(['xl/worksheets/sheet' + (i + 1) + '.xml', x]));
  return zipStore(files);
}
function xlsxResponse(filename, sheets) {
  const body = xlsxBytes(sheets);
  return new Response(body, { headers: {
    'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'content-disposition': 'attachment; filename="' + filename + '"',
    'content-length': String(body.length),
    'cache-control': 'no-store',
  } });
}


/* ======================= پشتیبان‌گیری اکسل روی ویندوز (v2.19.1) ======================= */
// سرور فقط داده و فایل xlsx را آماده می‌کند. برنامهٔ PowerShell روی کامپیوتر مدیر (Task Scheduler) هر ۵ دقیقه
// می‌پرسد «نوبت بکاپ است؟»؛ اگر بود فایل را می‌گیرد و در مسیر انتخاب‌شده می‌نویسد و نتیجه را گزارش می‌دهد.
const BK_MODES = ['shift', 'day', 'd3', 'week'];
const BK_MODE_LABEL = { shift: 'پایان هر شیفت', day: 'پایان هر روز کاری', d3: 'هر ۳ روز', week: 'هر یک هفته' };
const BK_TYPES = [
  ['punch', 'ورود و خروج'], ['mid', 'خروج وسط کار'], ['absent', 'غیبت'], ['ot', 'اضافه‌کاری'],
  ['fine', 'جریمه'], ['user', 'کاربران و خلاصهٔ کارکرد'], ['exc', 'استثناها'], ['settings', 'تنظیمات و قوانین'],
];
const BK_COLS = [
  ['type', 'نوع رکورد'], ['first', 'نام'], ['last', 'نام خانوادگی'], ['code', 'شناسه'], ['date', 'تاریخ'],
  ['shift', 'شیفت'], ['in', 'ساعت ورود'], ['out', 'ساعت خروج'], ['back', 'ساعت بازگشت'], ['dur', 'مدت (ساعت:دقیقه)'],
  ['late', 'تاخیر (دقیقه)'], ['early', 'زودرفتن (دقیقه)'], ['absent', 'غیبت (ساعت:دقیقه)'], ['ot', 'اضافه‌کاری (ساعت)'],
  ['fine', 'جریمه (تومان)'], ['status', 'وضعیت'], ['detail', 'جزئیات'],
];
const BK_ALL_TYPES = BK_TYPES.map(x => x[0]);
const BK_ALL_COLS = BK_COLS.map(x => x[0]);
const BK_TYPE_LABEL = Object.fromEntries(BK_TYPES);
const BK_DAY_MS = 86400000;
const BK_DAYS_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];
const bkPick = (v, all) => (v === undefined || v === null) ? all : String(v).split(',').filter(x => all.includes(x));
const bkStamp = ms => { if (!ms) return ''; const t = tehranNow(ms); const [y, m, d] = g2j(t.gy, t.gm, t.gd); return fmtJ(y, m, d) + ' ' + t.time.slice(0, 5); };
/** میلی‌ثانیهٔ یک ساعت مشخص (ثانیه از نیمه‌شب) در یک روز جلالی، به وقت تهران */
const bkEpochMs = (j, secs) => (jalaliTs(j) - 43200 + secs - 12600) * 1000;

/** آیا برای این دستگاه نوبت بکاپ است؟ «پایان شیفت/روز» = پایان شیفت + مهلت خروج خودکار تا خروج‌های فراموش‌شده هم ثبت شوند */
function bkDueInfo(sch, s, nowMs, dev) {
  if (dev.force) return { due: true, reason: 'manual' };
  const mode = BK_MODES.includes(s.backup_mode) ? s.backup_mode : 'day';
  const last = +(dev.last || 0);
  if (mode === 'd3' || mode === 'week') {
    const need = (mode === 'd3' ? 3 : 7) * BK_DAY_MS;
    if (last === 0) return { due: true, reason: 'first' };
    return nowMs - last >= need ? { due: true, reason: mode } : { due: false, next: last + need };
  }
  const graceMs = Math.max(0, sch.grace) * 60000;
  let point = 0;
  let j = jalaliToday();
  for (let i = 0; i < 14 && point === 0; i++, j = jalaliAddDays(j, -1)) {
    if (!sch.days.includes(jalaliWeekday(j))) continue;
    const rule = dayRule(sch, j);
    const idx = rule.open === null ? sch.shifts.map((_, k) => k) : rule.open;
    const ends = idx.map(k => sch.shifts[k]).filter(Boolean).map(sh => bkEpochMs(j, t2s(sh.end + ':00')) + graceMs);
    if (!ends.length) continue;
    if (mode === 'shift') {
      const passed = ends.filter(ms => ms <= nowMs);
      if (passed.length) point = Math.max(...passed);
    } else {
      const lastEnd = Math.max(...ends);
      if (lastEnd <= nowMs) point = lastEnd;
    }
  }
  if (point === 0) return { due: false, reason: 'none' };
  return point > last ? { due: true, reason: mode, point } : { due: false, reason: 'done' };
}

/** فهرست دستگاه‌ها (در یک تنظیم JSON). اگر هنوز فقط کلید قدیمی بود، به‌عنوان «دستگاه ۱» ادامه پیدا می‌کند و کلیدش دست‌نخورده می‌ماند */
function bkDevices(s) {
  if (s.backup_devices !== undefined && s.backup_devices !== null) {
    try { const arr = JSON.parse(s.backup_devices); return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
  }
  if (s.backup_key_hash) return [{ id: 'd1', name: 'دستگاه ۱', hash: s.backup_key_hash, at: +(s.backup_key_at || 0), paths: s.backup_path ? [s.backup_path] : [], last: +(s.backup_last || 0), status: s.backup_status || '', msg: s.backup_msg || '', msg_at: +(s.backup_msg_at || 0), force: s.backup_force === '1', try: +(s.backup_try || 0) }];
  return [];
}
async function bkSaveDevices(X, list) { await setSettings(X, { backup_devices: JSON.stringify(list) }); }
async function bkPatchDevice(X, id, patch) {
  const list = bkDevices(X._s);
  const d = list.find(x => x.id === id);
  if (!d) return;
  Object.assign(d, patch);
  await bkSaveDevices(X, list);
}
const bkId = () => b64url(crypto.getRandomValues(new Uint8Array(5)));
const bkSafeName = n => String(n ?? '').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
/** مسیرها: هر خط یک فایل .xlsx روی ویندوز (حداکثر ۱۰) */
function bkParsePaths(text) {
  const arr = String(text ?? '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  const bad = arr.filter(p => p.length > 250 || !/^([A-Za-z]:\\|\\\\)[^"<>|?*\r\n]+\.xlsx$/i.test(p));
  return { list: [...new Set(arr)].slice(0, 10), bad, count: arr.length };
}

/** گروه‌بندی مسیرها بر اساس درایو: «D:» یا «NET» برای مسیر شبکه (UNC) */
function bkDriveGroups(paths) {
  const g = new Map();
  for (const p of paths || []) {
    const m = /^([A-Za-z]):/.exec(String(p).trim());
    const k = m ? m[1].toUpperCase() + ':' : 'NET';
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(p);
  }
  return [...g.entries()].sort((a, b) => a[0] === 'NET' ? 1 : b[0] === 'NET' ? -1 : a[0].localeCompare(b[0]));
}
function bkDriveNames(paths) { return bkDriveGroups(paths).map(([k]) => k === 'NET' ? 'شبکه' : k); }
function bkDriveHTML(paths) {
  const groups = bkDriveGroups(paths);
  if (!groups.length) return '<p class="note" style="margin:6px 0 0">هنوز مسیری ثبت نشده است.</p>';
  return groups.map(([k, files]) => `<div class="bk-drv"><span class="bk-letter${k === 'NET' ? ' net' : ''}">${k === 'NET' ? 'شبکه' : h(k)}</span><div class="bk-files">${files.map(f => `<code class="ltr">${h(f)}</code>`).join('')}</div></div>`).join('');
}

/** کلید هر دستگاه جداگانه است؛ کلیدها انحصاری نیستند و هر دستگاه را می‌توان جدا لغو کرد */
async function bkAuth(X) {
  const m = /^Bearer\s+([A-Za-z0-9_-]{20,})$/.exec(X.req.headers.get('authorization') || '');
  if (!m) return null;
  const hash = await hmacB64(X.env.SECRET, 'bk|' + m[1]);
  for (const d of bkDevices(X._s)) if (d.hash && safeEq(hash, d.hash)) return d;
  return null;
}

/** همهٔ داده‌ها به صورت رکورد؛ انتخاب نوع‌ها و ستون‌ها بعداً روی همین رکوردها اعمال می‌شود */
async function bkRecords(X, types) {
  const sch = await schedule(X);
  const rows = await fetchReport(X, 0, '', '');
  const users = await DB.all(X, 'SELECT id, first_name, last_name, code, phone FROM users ORDER BY last_name, first_name');
  const names = new Map(users.map(u => [+u.id, u]));
  const flags = rowFlags(rows, sch);
  const fineRules = await penaltyActive(X);
  const sum = await buildSummary(X, rows, 0, '', '', sch.shifts.length > 0);
  const byUid = new Map(sum.map(x => [+x.uid, x]));
  const blank = { secs: 0, days: 0, absent: 0, absent_days: 0, late: 0, late_days: 0, auto: 0, open: 0, fine: 0, fine_map: {} };
  const mids = midExitTotals(midExits(rows, sch));
  const ovTot = new Map((await DB.all(X, 'SELECT user_id, SUM(hours_count) AS h FROM overtime GROUP BY user_id')).map(r => [+r.user_id, +r.h]));
  const out = [];
  const add = (type, o) => out.push({ type: BK_TYPE_LABEL[type], _k: type, ...o });

  if (types.includes('punch')) for (const r of rows) {
    const w = workSeconds(r.in_time, r.out_time);
    const [late, early] = rowPenaltyMinutes(r, sch, flags);
    add('punch', {
      first: r.first_name, last: r.last_name, code: r.code, date: r.work_date, shift: rowShiftLabel(r, sch),
      in: String(r.in_time ?? ''), out: r.out_time === null ? '' : String(r.out_time), back: '',
      dur: w === null ? '' : fmtHm(w), late, early, absent: '', ot: '', fine: rowFine(r, sch, fineRules, flags),
      status: r.out_auto ? 'خروج خودکار (سیستم)' : (r.out_time === null ? 'بدون خروج' : ''),
    });
  }
  if (types.includes('mid')) for (const e of midExits(rows, sch)) {
    add('mid', {
      first: e.first, last: e.last, code: e.code, date: e.date, shift: e.shift, out: e.from, back: e.to,
      dur: fmtHm(e.secs), status: (e.returned ? 'برگشت' : 'بدون بازگشت (تا پایان شیفت)') + (e.exc ? ' — استثنا' : ''),
    });
  }
  if (types.includes('absent')) {
    const ab = await absenceReport(X, '', '', 0, rows, true);
    for (const [uid, o] of Object.entries(ab)) {
      const u = names.get(+uid);
      if (!u) continue;
      for (const it of o.list || []) {
        add('absent', { first: u.first_name, last: u.last_name, code: u.code, date: it.d, absent: fmtHm(it.secs),
          status: it.full ? 'غیبت کامل (بدون ورود)' : 'شیفت بدون حضور' });
      }
    }
  }
  if (types.includes('ot')) {
    const ov = await DB.all(X, 'SELECT user_id, work_date, hours_count, notes FROM overtime ORDER BY work_date DESC, id DESC');
    for (const o of ov) {
      const u = names.get(+o.user_id);
      if (!u) continue;
      add('ot', { first: u.first_name, last: u.last_name, code: u.code, date: o.work_date, ot: +o.hours_count, detail: String(o.notes ?? '') });
    }
  }
  const per = users.map(u => ({ u, s: byUid.get(+u.id) || blank }));
  if (types.includes('fine')) for (const { u, s: x } of per) {
    for (const ru of fineRules) {
      const fm = x.fine_map?.[ru.id] || { amt: 0, qty: '' };
      add('fine', { first: u.first_name, last: u.last_name, code: u.code, detail: penaltyLabel(ru), status: fm.qty, fine: fm.amt });
    }
  }
  if (types.includes('user')) for (const { u, s: x } of per) {
    add('user', {
      first: u.first_name, last: u.last_name, code: u.code, dur: fmtHm(x.secs), late: idiv(x.late, 60),
      absent: fmtHm(x.absent), ot: Math.round((ovTot.get(+u.id) || 0) * 100) / 100, fine: x.fine,
      status: 'روزهای حضور: ' + x.days + ' | روزهای غیبت: ' + x.absent_days,
      detail: 'روزهای تاخیر: ' + x.late_days + ' | خروج خودکار: ' + x.auto + ' بار | خروج وسط کار: ' + (mids[+u.id]?.n ?? 0) + ' بار',
    });
  }
  if (types.includes('exc')) for (const e of sch.exceptions) {
    const u = names.get(e.uid);
    const rulesTxt = e.rules.map(x => {
      const sh = sch.shifts.find(z => z.id === x.sid);
      return (sh ? sh.start + ' تا ' + sh.end + (sh.name ? ' (' + sh.name + ')' : '') : 'شیفت حذف‌شده') + ' — معاف تا ' + x.until;
    }).join(' | ');
    const range = e.from && e.to ? e.from + ' تا ' + e.to : (e.from ? 'از ' + e.from : (e.to ? 'تا ' + e.to : ''));
    add('exc', {
      first: u?.first_name ?? '', last: u?.last_name ?? '', code: u?.code ?? '', date: range, status: rulesTxt,
      detail: 'روزها: ' + (e.days.length ? e.days.map(d => BK_DAYS_FA[d]).join('، ') : 'همهٔ روزها') + (e.note ? ' | یادداشت: ' + e.note : ''),
    });
  }
  if (types.includes('settings')) {
    add('settings', { detail: 'زمان ساخت این بکاپ', status: bkStamp(Date.now()) });
    sch.shifts.forEach((sh, i) => add('settings', { detail: 'شیفت ' + (i + 1) + (sh.name ? ' (' + sh.name + ')' : ''), status: sh.start + ' تا ' + sh.end }));
    add('settings', { detail: 'روزهای کاری', status: sch.days.slice().sort((a, b) => a - b).map(d => BK_DAYS_FA[d]).join('، ') });
    add('settings', { detail: 'تعطیلات', status: sch.holidays.join('، ') });
    add('settings', { detail: 'مهلت ثبت خروج خودکار (دقیقه بعد از پایان شیفت)', status: sch.grace });
    add('settings', { detail: 'ثبت خروج خودکار', status: sch.auto ? 'فعال' : 'غیرفعال' });
    add('settings', { detail: 'ورود زودتر مجاز (دقیقه)', status: sch.early });
    add('settings', { detail: 'خروج نهایی (دقیقه قبل از پایان شیفت)', status: sch.finalMin });
    for (const ru of await penaltyRulesAll(X)) {
      add('settings', { detail: 'قانون جریمه: ' + penaltyLabel(ru), status: PENALTY_TYPES[ru.type] + ' — ' + ru.amount + ' تومان' + (ru.grace ? ' — مهلت ' + ru.grace + ' دقیقه' : '') });
    }
  }
  const key = r => [BK_ALL_TYPES.indexOf(r._k), r.last ?? '', r.first ?? '', r.date ?? '', r.in ?? r.out ?? ''];
  out.sort((a, b) => {
    const ka = key(a), kb = key(b);
    for (let i = 0; i < ka.length; i++) { if (ka[i] < kb[i]) return -1; if (ka[i] > kb[i]) return 1; }
    return 0;
  });
  return out;
}

/** فایل xlsx تک‌شیت: ستون‌ها و نوع رکوردها طبق انتخاب مدیر */
async function bkXlsx(X, types, cols) {
  const recs = await bkRecords(X, types);
  const sel = BK_COLS.filter(([k]) => cols.includes(k));
  const header = sel.map(([, lab]) => lab);
  const body = recs.map(r => sel.map(([k]) => (r[k] ?? '')));
  return xlsxBytes({ 'پشتیبان': [header, ...body] }, { freeze: true });
}

/** مرحلهٔ ۱ برنامهٔ ویندوز: آیا این دستگاه نوبت دارد؟ و مسیرهایش */
async function bkPoll(X, dev) {
  const paths = (dev.paths || []).map(p => String(p).trim()).filter(Boolean);
  if (!paths.length) return jsonRes({ ok: true, due: false, message: 'برای این دستگاه مسیری تنظیم نشده است' });
  const info = bkDueInfo(await schedule(X), X._s, Date.now(), dev);
  if (!info.due) return jsonRes({ ok: true, due: false });
  await bkPatchDevice(X, dev.id, { try: Date.now() });
  return jsonRes({ ok: true, due: true, reason: info.reason, paths });
}

/** نتیجهٔ برنامهٔ ویندوز برای هر مسیر. اگر همه نوشته شد، زمان آخرین بکاپ ثبت می‌شود؛ وگرنه بکاپ همان دستگاه دوباره در نوبت می‌ماند و هشدار تلگرام فقط یک بار در هر خطا */
async function bkAck(X, dev) {
  let b = null;
  try { b = await X.req.json(); } catch (e) { b = null; }
  const res = (Array.isArray(b?.results) ? b.results : []).slice(0, 20).map(r => ({
    path: String(r?.path ?? '').slice(0, 260), ok: r?.ok === true, message: String(r?.message ?? '').replace(/\s+/gu, ' ').trim().slice(0, 200),
  }));
  const now = Date.now();
  const allOk = res.length > 0 && res.every(r => r.ok);
  const msg = res.map(r => (r.ok ? '✔ ' : '✖ ') + r.path + (r.ok ? '' : ' — ' + r.message)).join('\n').slice(0, 900);
  if (allOk) {
    await bkPatchDevice(X, dev.id, { last: now, status: 'ok', msg, msg_at: now, force: false });
  } else {
    const was = dev.status;
    const text = msg || 'نتیجه‌ای ثبت نشد';
    await bkPatchDevice(X, dev.id, { status: 'error', msg: text, msg_at: now });
    if (was !== 'error') tgToRecipients(X, '⚠️ بکاپ «' + dev.name + '» کامل انجام نشد\n' + text + '\nزمان : ' + nowStamp());
  }
  return jsonRes({ ok: true });
}

/** مسیرهای /backup/* (با کلید دستگاه، بدون ورود به پنل) */
async function backupApi(X, path) {
  try { await boot(X); } catch (e) { console.error('backup boot', e && e.stack || e); return jsonRes({ ok: false, message: 'خطا در دیتابیس' }, 500); }
  const m = X.req.method;
  const dev = await bkAuth(X);
  if (!dev) return jsonRes({ ok: false, message: 'کلید دسترسی نامعتبر است' }, 401);
  if (path === '/backup/poll' && m === 'POST') return await bkPoll(X, dev);
  if (path === '/backup/ack' && m === 'POST') return await bkAck(X, dev);
  if (path === '/backup/file' && m === 'GET') {
    const bytes = await bkXlsx(X, bkPick(X._s.backup_types, BK_ALL_TYPES), bkPick(X._s.backup_cols, BK_ALL_COLS));
    return new Response(bytes, { headers: {
      'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-length': String(bytes.length), 'cache-control': 'no-store',
    } });
  }
  return new Response('not found', { status: 404 });
}

/** افزودن دستگاه جدید، یا ساخت کلید جدید برای یک دستگاه؛ برنامهٔ آمادهٔ همان دستگاه دانلود می‌شود. کلید قبلی فقط همان دستگاه را باطل می‌کند */
async function backupScriptResponse(X, fd) {
  const deny = (msg, status = 403) => new Response(msg, { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  if (!safeEq(fv(fd, 'csrf'), X.csrf)) return deny('نشست منقضی شده است؛ صفحه را دوباره باز کنید.');
  const list = bkDevices(X._s);
  let dev;
  if (fv(fd, 'action') === 'backup_dev_add') {
    if (list.length >= 20) return deny('حداکثر ۲۰ دستگاه مجاز است.', 400);
    const pp = bkParsePaths(fv(fd, 'paths'));
    if (!pp.count) return deny('حداقل یک مسیر وارد کنید.', 400);
    if (pp.bad.length) return deny('این مسیرها معتبر نیستند (نمونه: D:\\Backup\\hozour.xlsx): ' + pp.bad.join(' ، '), 400);
    dev = { id: bkId(), name: bkSafeName(fv(fd, 'name')) || ('دستگاه ' + (list.length + 1)), hash: '', at: 0, paths: pp.list, last: 0, status: '', msg: '', msg_at: 0, force: false, try: 0 };
    list.push(dev);
  } else {
    dev = list.find(d => d.id === fv(fd, 'id'));
    if (!dev) return deny('دستگاه پیدا نشد.', 404);
  }
  const key = b64url(crypto.getRandomValues(new Uint8Array(24)));
  dev.hash = await hmacB64(X.env.SECRET, 'bk|' + key);
  dev.at = Date.now();
  await bkSaveDevices(X, list);
  const script = BK_PS.split('__BASE__').join(X.url.origin).split('__KEY__').join(key).split('__NAME__').join(dev.name);
  return new Response('\uFEFF' + script, { headers: {
    'content-type': 'text/plain; charset=utf-8',
    'content-disposition': 'attachment; filename="hozour-backup-' + dev.id + '.ps1"',
    'cache-control': 'no-store',
  } });
}

/** برنامهٔ PowerShell (Windows PowerShell 5.1 و بالاتر؛ بدون نصب ماژول اضافه). هر دستگاه فایل جدا با کلید خودش دارد */
const BK_PS = String.raw`# hozour-backup.ps1 — بکاپ خودکار حضور و غیاب به فایل(های) اکسل روی همین کامپیوتر
# دستگاه: __NAME__   (ساخته‌شده توسط پنل مدیر، نسخهٔ 2.19.8). کلید دسترسی داخل همین فایل است؛ آن را امن نگه دارید.
#
# نصب (یک‌بار):  powershell -NoProfile -ExecutionPolicy Bypass -File hozour-backup.ps1 -Install
# حذف:           powershell -NoProfile -ExecutionPolicy Bypass -File hozour-backup.ps1 -Uninstall
# اجرای دستی:    powershell -NoProfile -ExecutionPolicy Bypass -File hozour-backup.ps1
param([switch]$Install, [switch]$Uninstall)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$BaseUrl    = '__BASE__'
$ApiKey     = '__KEY__'
$DeviceName = '__NAME__'
$Tag        = $ApiKey.Substring(0, 6)
$TaskName   = 'HozourBackup-' + $Tag
$DataDir    = Join-Path $env:LOCALAPPDATA 'HozourBackup'
$LogFile    = Join-Path $DataDir 'backup.log'
$ScriptCopy = Join-Path $DataDir ('hozour-backup-' + $Tag + '.ps1')
New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
$Headers    = @{ Authorization = 'Bearer ' + $ApiKey }

function Write-Log([string]$Message) {
  Add-Content -LiteralPath $LogFile -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  [' + $DeviceName + ']  ' + $Message) -Encoding UTF8
}

function Send-Ack($Results) {
  try {
    $json = ConvertTo-Json -InputObject @{ results = @($Results) } -Depth 4 -Compress
    Invoke-RestMethod -Method Post -Uri ($BaseUrl + '/backup/ack') -Headers $Headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($json)) -TimeoutSec 60 | Out-Null
  } catch {
    Write-Log ('ثبت نتیجه در سایت انجام نشد: ' + $_.Exception.Message)
  }
}

if ($Install) {
  Copy-Item -LiteralPath $MyInvocation.MyCommand.Path -Destination $ScriptCopy -Force
  $action   = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $ScriptCopy + '"')
  $trigger  = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5) -RepetitionDuration (New-TimeSpan -Days 3650)
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 15)
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description ('بکاپ اکسل حضور و غیاب - ' + $DeviceName) -Force | Out-Null
  Write-Output ('برنامهٔ بکاپ «' + $DeviceName + '» نصب شد. هر ۵ دقیقه نوبت بکاپ بررسی می‌شود.')
  exit 0
}
if ($Uninstall) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $ScriptCopy -Force -ErrorAction SilentlyContinue
  Write-Output ('برنامهٔ بکاپ «' + $DeviceName + '» حذف شد.')
  exit 0
}

# مرحلهٔ ۱: آیا این دستگاه نوبت بکاپ دارد؟
try {
  $poll = Invoke-RestMethod -Method Post -Uri ($BaseUrl + '/backup/poll') -Headers $Headers -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes('{}')) -TimeoutSec 60
} catch {
  Write-Log ('اتصال به سایت برقرار نشد: ' + $_.Exception.Message)
  exit 1
}
if (-not $poll.ok) { Write-Log ('پاسخ سایت: ' + $poll.message); exit 1 }
if (-not $poll.due) { exit 0 }

# مرحلهٔ ۲: یک بار فایل را بگیر و در همهٔ مسیرها بنویس؛ اگر یک مسیر نشد، بقیه نوشته می‌شوند
$paths   = @($poll.paths)
$results = @()
$tmp     = Join-Path $DataDir ('backup-' + [guid]::NewGuid().ToString('N') + '.xlsx')
try {
  Invoke-WebRequest -Uri ($BaseUrl + '/backup/file') -Headers $Headers -OutFile $tmp -TimeoutSec 300 -UseBasicParsing | Out-Null
  foreach ($target in $paths) {
    try {
      $dir = Split-Path -Parent $target
      if ($dir -and -not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
      Copy-Item -LiteralPath $tmp -Destination $target -Force
      $results += @{ path = $target; ok = $true; message = 'ok' }
      Write-Log ('نوشته شد: ' + $target)
    } catch {
      $results += @{ path = $target; ok = $false; message = $_.Exception.Message }
      Write-Log ('نوشته نشد: ' + $target + ' — ' + $_.Exception.Message)
    }
  }
} catch {
  $err = $_.Exception.Message
  Write-Log ('دریافت فایل از سایت ناموفق: ' + $err)
  foreach ($target in $paths) { $results += @{ path = $target; ok = $false; message = ('دریافت فایل ناموفق: ' + $err) } }
} finally {
  Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue
}
Send-Ack $results
$failed = @($results | Where-Object { -not $_.ok }).Count
if ($results.Count -gt 0 -and $failed -eq 0) { exit 0 } else { exit 1 }
`;

/* ======================= پشتیبان JSON کامل: خروجی و ورود (v2.22.0) =======================
 * خروجی: همهٔ داده‌هایی که در سایت دیده می‌شود. رمز، توکن، کلید دستگاه‌ها و کدهای یکبارمصرف هرگز خارج نمی‌شوند.
 * ورود «افزودن ردیف‌های جدید»: فقط ردیف‌هایی که در این سیستم نیستند اضافه می‌شوند؛ ارجاع‌ها با «کد کارمند» بازنگاشت می‌شوند.
 * ورود «جایگزینی کامل»: کل داده‌ها از فایل ساخته می‌شود؛ با دو تأیید و پشتیبان خودکار (در مرورگر، قبل از ورود).
 */
const JSON_FORMAT = 'hozour-json';
const JSON_FORMAT_VERSION = 1;
const JSON_MAX_BYTES = 30 * 1024 * 1024;
const JSON_REPLACE_PHRASE = 'جایگزین کن';
const JSON_TABLES = ['users', 'users_archive', 'tg_users', 'user_channels', 'ledger_parties', 'attendance', 'overtime', 'ledger', 'ledger_log', 'moves', 'move_log', 'fine_settlements', 'fine_settlement_items', 'fine_settled_days', 'fine_settled_lines', 'fine_partial_actions', 'fine_partial_items', 'fine_partial_alloc'];
/** جدول‌هایی که در حالت «افزودن» وارد می‌شوند؛ بقیه فقط در «جایگزینی کامل» */
const JSON_MERGE_TABLES = ['users', 'ledger_parties', 'tg_users', 'user_channels', 'attendance', 'overtime', 'ledger', 'moves'];
/** تنظیماتی که هرگز خروجی گرفته یا وارد نمی‌شوند (رمز، توکن، کلید، نشست، کدهای موقت، تنظیمات مخصوص هر دستگاه) */
const JSON_SECRET_SETTING = /pass|pwc|otp|tok|secret|hash|epoch|sess|link_code|link_exp|_exp|_tries|csrf|backup_devices|backup_key|^sync_/i;
const JSON_GROUPS = [
  ['کارکنان', ['users', 'users_archive']],
  ['حضور و غیاب', ['attendance']],
  ['اضافه‌کار', ['overtime']],
  ['دفتر بدهی و طلب', ['ledger', 'ledger_parties', 'ledger_log']],
  ['جابه‌جایی‌ها', ['moves', 'move_log']],
  ['جریمه‌ها و تسویه', ['fine_settlements', 'fine_settlement_items', 'fine_settled_days', 'fine_settled_lines', 'fine_partial_actions', 'fine_partial_items', 'fine_partial_alloc']],
  ['گیرندگان پیام', ['tg_users', 'user_channels']],
];
const JSON_MERGE_NAMES = { users: 'کارکنان', ledger_parties: 'گیرندگان دفتر', tg_users: 'تلگرام', user_channels: 'کانال‌ها', attendance: 'حضور و غیاب', overtime: 'اضافه‌کار', ledger: 'دفتر', moves: 'جابه‌جایی' };

const jsStr = v => (v === null || v === undefined ? '' : String(v));

/* ----- خروجی ----- */
async function jsonExportPayload(X) {
  const s = await loadSettings(X);
  const tables = {}, counts = {};
  for (const t of JSON_TABLES) {
    const rows = await DB.all(X, 'SELECT * FROM ' + t);
    tables[t] = rows;
    counts[t] = rows.length;
  }
  const settings = {};
  for (const [k, v] of Object.entries(s)) if (!JSON_SECRET_SETTING.test(k)) settings[k] = v;
  return { format: JSON_FORMAT, format_version: JSON_FORMAT_VERSION, app_version: APP_VERSION, exported_at: new Date().toISOString(), counts, settings, tables };
}

async function jsonExportResponse(X) {
  const payload = await jsonExportPayload(X);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  return new Response(JSON.stringify(payload), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="hozour-backup-' + stamp + '.json"', 'cache-control': 'no-store' },
  });
}

/* ----- ورود: اعتبارسنجی ----- */
function jsonParseFile(text) {
  let p;
  try { p = JSON.parse(text); } catch (e) { throw new Error('فایل JSON معتبر نیست.'); }
  if (!p || p.format !== JSON_FORMAT || !p.tables || typeof p.tables !== 'object') throw new Error('این فایل، پشتیبان معتبر این برنامه نیست.');
  if (Number(p.format_version) > JSON_FORMAT_VERSION) throw new Error('نسخهٔ این فایل جدیدتر از برنامهٔ فعلی است.');
  for (const t of Object.keys(p.tables)) {
    if (!JSON_TABLES.includes(t)) throw new Error('جدول ناشناخته در فایل: ' + t);
    if (!Array.isArray(p.tables[t])) throw new Error('ساختار جدول ' + t + ' درست نیست.');
  }
  return p;
}

async function jsonCols(X, t) {
  X._jc = X._jc || {};
  if (!JSON_TABLES.includes(t)) throw new Error('جدول ناشناخته: ' + t);   // نام جدول فقط از فهرست مجاز
  if (!X._jc[t]) X._jc[t] = (await DB.all(X, 'PRAGMA table_info(' + t + ')')).map(r => r.name);
  return X._jc[t];
}

/** هر ستون و هر ردیف باید با ساختار جدول این سیستم بخواند؛ در غیر این صورت هیچ‌چیز نوشته نمی‌شود */
async function jsonValidate(X, p) {
  for (const t of Object.keys(p.tables)) {
    const rows = p.tables[t];
    if (!rows.length) continue;
    const known = await jsonCols(X, t);
    for (const row of rows) {
      if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('ردیف نامعتبر در جدول ' + t + '.');
      for (const c of Object.keys(row)) {
        if (!known.includes(c)) throw new Error('ستون ناشناخته «' + c + '» در جدول ' + t + '؛ نسخهٔ فایل با این برنامه سازگار نیست.');
        if (row[c] !== null && typeof row[c] === 'object') throw new Error('مقدار نامعتبر در ' + t + '.' + c + '.');
      }
    }
  }
}

function jsonInsert(X, t, row, omitId) {
  const cols = Object.keys(row).filter(c => !(omitId && c === 'id'));
  if (!cols.length) return null;
  return DB.stmt(X, 'INSERT INTO ' + t + ' (' + cols.join(', ') + ') VALUES (' + cols.map(() => '?').join(', ') + ')', ...cols.map(c => (row[c] === undefined ? null : row[c])));
}

/** اجرای دسته‌ای نوشتن‌ها (هر دسته یک تراکنش) */
async function jsonRun(X, stmts) {
  const list = stmts.filter(Boolean);
  for (let i = 0; i < list.length; i += 100) await DB.batch(X, list.slice(i, i + 100));
  return list.length;
}

/* ----- جایگزینی کامل ----- */
async function jsonReplace(X, p) {
  for (const t of JSON_TABLES) if (!Array.isArray(p.tables[t])) throw new Error('جدول «' + t + '» در فایل نیست؛ فایل کامل نیست و جایگزینی انجام نشد.');
  await jsonValidate(X, p);
  const stmts = [];
  for (const t of [...JSON_TABLES].reverse()) stmts.push(DB.stmt(X, 'DELETE FROM ' + t));
  let total = 0;
  for (const t of JSON_TABLES) for (const row of p.tables[t]) { stmts.push(jsonInsert(X, t, row, false)); total++; }
  for (const [k, v] of Object.entries(p.settings || {})) {
    if (JSON_SECRET_SETTING.test(k) || v === null || typeof v === 'object') continue;
    stmts.push(DB.stmt(X, 'INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(v)));
  }
  await jsonRun(X, stmts);
  return 'جایگزینی کامل انجام شد: ' + total + ' ردیف از فایل نوشته شد.';
}

/* ----- افزودن ردیف‌های جدید (بدون تکرار) ----- */
async function jsonMerge(X, p) {
  await jsonValidate(X, p);
  const T = {};
  for (const t of JSON_TABLES) T[t] = Array.isArray(p.tables[t]) ? p.tables[t] : [];
  const rep = {};
  const bump = (t, k) => { rep[t] = rep[t] || { added: 0, skipped: 0 }; rep[t][k]++; };
  const pick = (row, omit) => { const o = {}; for (const [k, v] of Object.entries(row)) if (!omit.includes(k)) o[k] = v; return o; };

  // ۱) کارکنان: کلید = کد کارمند
  const codeToId = new Map((await DB.all(X, 'SELECT id, code FROM users')).map(u => [jsStr(u.code), +u.id]));
  const srcCode = new Map();
  const uAdd = [];
  for (const u of T.users) {
    const code = jsStr(u.code).trim();
    srcCode.set(String(u.id), code);
    if (!code || codeToId.has(code)) { bump('users', 'skipped'); continue; }
    codeToId.set(code, 0);
    uAdd.push(jsonInsert(X, 'users', pick(u, ['id']), false));
    bump('users', 'added');
  }
  await jsonRun(X, uAdd);
  const userByCode = new Map((await DB.all(X, 'SELECT id, code FROM users')).map(u => [jsStr(u.code), +u.id]));
  const srcToLocal = new Map();
  for (const [sid, code] of srcCode) if (userByCode.has(code)) srcToLocal.set(sid, userByCode.get(code));
  const userLocal = (sid, code) => srcToLocal.get(String(sid)) ?? userByCode.get(jsStr(code)) ?? null;

  // ۲) گیرندگان دفتر: کلید = نام
  const nameSet = new Set((await DB.all(X, 'SELECT name FROM ledger_parties')).map(x => jsStr(x.name)));
  const pAdd = [];
  for (const x of T.ledger_parties) {
    const nm = jsStr(x.name).trim();
    if (!nm || nameSet.has(nm)) { bump('ledger_parties', 'skipped'); continue; }
    nameSet.add(nm);
    pAdd.push(jsonInsert(X, 'ledger_parties', pick(x, ['id']), false));
    bump('ledger_parties', 'added');
  }
  await jsonRun(X, pAdd);
  const partyByName = new Map((await DB.all(X, 'SELECT id, name FROM ledger_parties')).map(x => [jsStr(x.name), +x.id]));

  // ۳) پیام‌رسان‌ها: هر کارمند یک چت تلگرام و یک ردیف کانال
  const tgUsers = new Set(), tgChats = new Set();
  for (const r of await DB.all(X, 'SELECT user_id, chat_id FROM tg_users')) { tgUsers.add(+r.user_id); tgChats.add(jsStr(r.chat_id)); }
  const tgAdd = [];
  for (const r of T.tg_users) {
    const uid = srcToLocal.get(String(r.user_id)), chat = jsStr(r.chat_id).trim();
    if (uid == null || !chat || tgUsers.has(uid) || tgChats.has(chat)) { bump('tg_users', 'skipped'); continue; }
    tgUsers.add(uid); tgChats.add(chat);
    tgAdd.push(jsonInsert(X, 'tg_users', { user_id: uid, chat_id: chat }, false));
    bump('tg_users', 'added');
  }
  await jsonRun(X, tgAdd);
  const chUsers = new Set((await DB.all(X, 'SELECT user_id FROM user_channels')).map(r => +r.user_id));
  const chAdd = [];
  for (const r of T.user_channels) {
    const uid = srcToLocal.get(String(r.user_id));
    if (uid == null || chUsers.has(uid)) { bump('user_channels', 'skipped'); continue; }
    chUsers.add(uid);
    chAdd.push(jsonInsert(X, 'user_channels', { ...pick(r, ['user_id']), user_id: uid }, false));
    bump('user_channels', 'added');
  }
  await jsonRun(X, chAdd);

  // ۴) حضور و غیاب: کلید = کارمند + تاریخ + شیفت
  const attKeys = new Set((await DB.all(X, 'SELECT user_id, work_date, shift_idx FROM attendance')).map(r => [r.user_id, r.work_date, r.shift_idx].map(jsStr).join('|')));
  const aAdd = [];
  for (const r of T.attendance) {
    // ردیفِ بدون کارمند (user_id خالی) همان‌طور که هست وارد می‌شود؛ اگر کد به کارمندی وصل باشد به او وصل می‌شود
    const uid = r.user_id == null ? (userByCode.get(jsStr(r.code)) ?? null) : userLocal(r.user_id, r.code);
    if (uid == null && r.user_id != null) { bump('attendance', 'skipped'); continue; }
    const key = [uid, r.work_date, r.shift_idx].map(jsStr).join('|');
    if (attKeys.has(key)) { bump('attendance', 'skipped'); continue; }
    attKeys.add(key);
    aAdd.push(jsonInsert(X, 'attendance', { ...pick(r, ['id', 'user_id']), user_id: uid }, true));
    bump('attendance', 'added');
  }
  await jsonRun(X, aAdd);

  // ۵) اضافه‌کار
  const otKeys = new Set((await DB.all(X, 'SELECT user_id, work_date, hours_count, notes FROM overtime')).map(r => [r.user_id, r.work_date, Number(r.hours_count), jsStr(r.notes)].join('|')));
  const oAdd = [];
  for (const r of T.overtime) {
    const uid = userLocal(r.user_id, null);
    if (uid == null) { bump('overtime', 'skipped'); continue; }
    const key = [uid, r.work_date, Number(r.hours_count), jsStr(r.notes)].join('|');
    if (otKeys.has(key)) { bump('overtime', 'skipped'); continue; }
    otKeys.add(key);
    oAdd.push(jsonInsert(X, 'overtime', { ...pick(r, ['id', 'user_id']), user_id: uid }, true));
    bump('overtime', 'added');
  }
  await jsonRun(X, oAdd);

  // ۶) دفتر بدهی و طلب
  const lgKeys = new Set((await DB.all(X, 'SELECT created_at, work_date, work_time, kind, from_user_id, to_user_id, by_user_id, items_json FROM ledger')).map(r => [r.created_at, r.work_date, r.work_time, r.kind, r.from_user_id, r.to_user_id, r.by_user_id, r.items_json].map(jsStr).join('|')));
  const lAdd = [];
  for (const r of T.ledger) {
    const from = userLocal(r.from_user_id, null), to = userLocal(r.to_user_id, null), by = userLocal(r.by_user_id, null);
    if (from == null || to == null || by == null) { bump('ledger', 'skipped'); continue; }
    const key = [r.created_at, r.work_date, r.work_time, r.kind, from, to, by, r.items_json].map(jsStr).join('|');
    if (lgKeys.has(key)) { bump('ledger', 'skipped'); continue; }
    lgKeys.add(key);
    lAdd.push(jsonInsert(X, 'ledger', { ...pick(r, ['id', 'from_user_id', 'to_user_id', 'by_user_id']), from_user_id: from, to_user_id: to, by_user_id: by }, true));
    bump('ledger', 'added');
  }
  await jsonRun(X, lAdd);

  // ۷) جابه‌جایی‌ها
  const mvKeys = new Set((await DB.all(X, 'SELECT created_at, work_date, work_time, direction, employee_id, party_name, items_json FROM moves')).map(r => [r.created_at, r.work_date, r.work_time, r.direction, r.employee_id, r.party_name, r.items_json].map(jsStr).join('|')));
  const mAdd = [];
  for (const r of T.moves) {
    const emp = userLocal(r.employee_id, null), rec = userLocal(r.recorder_id, null);
    const pname = jsStr(r.party_name).trim(), pid = partyByName.get(pname);
    if (emp == null || rec == null || pid == null) { bump('moves', 'skipped'); continue; }
    const key = [r.created_at, r.work_date, r.work_time, r.direction, emp, pname, r.items_json].map(jsStr).join('|');
    if (mvKeys.has(key)) { bump('moves', 'skipped'); continue; }
    mvKeys.add(key);
    mAdd.push(jsonInsert(X, 'moves', { ...pick(r, ['id', 'recorder_id', 'employee_id', 'party_id']), recorder_id: rec, employee_id: emp, party_id: pid }, true));
    bump('moves', 'added');
  }
  await jsonRun(X, mAdd);

  const parts = JSON_MERGE_TABLES.filter(t => rep[t]).map(t => JSON_MERGE_NAMES[t] + ': ' + rep[t].added + ' جدید / ' + rep[t].skipped + ' تکراری');
  return 'افزودن انجام شد. ' + (parts.join('، ') || 'موردی برای افزودن نبود.') + ' (تنظیمات، لاگ‌ها و تسویه‌های جریمه فقط در «جایگزینی کامل» وارد می‌شوند.)';
}

/* ----- بخش پشتیبان JSON در صفحهٔ پشتیبان‌گیری ----- */
async function jsonSection(X) {
  const cnt = {};
  for (const t of JSON_TABLES) {
    try { const row = await DB.one(X, 'SELECT COUNT(*) AS n FROM ' + t); cnt[t] = Number(row && row.n) || 0; } catch (e) { cnt[t] = 0; }
  }
  const total = Object.values(cnt).reduce((a, b) => a + b, 0);
  const cards = JSON_GROUPS.map(([label, tables]) => {
    const n = tables.reduce((a, t) => a + (cnt[t] || 0), 0);
    return '<div class="jb-card"><span>' + h(label) + '</span><b>' + String(n) + '</b></div>';
  }).join('');
  return `
    <style>${JSON_CSS}</style>
    <section class="panel jb">
      <div class="jb-hero">
        <div class="jb-hero-t">
          <h2>پشتیبان کامل (JSON)</h2>
          <p>همهٔ اطلاعاتی که در سایت دیده می‌شود، در یک فایل. همین فایل را می‌توان روی سرور دیگری وارد کرد.</p>
        </div>
        <a class="jb-dl" id="jb-dl-url" href="/admin?page=backup&amp;dl=json">دانلود پشتیبان JSON</a>
      </div>
      <div class="jb-total"><span>مجموع ردیف‌ها</span><b>${String(total)}</b></div>
      <div class="jb-grid">${cards}</div>

      <div class="jb-sep"></div>
      <h3>ورود پشتیبان</h3>
      <form method="post" enctype="multipart/form-data" id="jb-form" class="jb-form">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="json_import">
        <label class="jb-drop">
          <input type="file" name="file" id="jb-file" accept=".json,application/json">
          <span class="jb-drop-i">⬆</span>
          <span id="jb-drop-label">فایل JSON را انتخاب کنید</span>
        </label>
        <div class="jb-modes">
          <label class="jb-mode on"><input type="radio" name="mode" value="merge" checked>
            <b>افزودن ردیف‌های جدید</b>
            <small>فقط ردیف‌هایی که در این سیستم نیستند اضافه می‌شوند. اطلاعات فعلی دست‌نخورده می‌ماند و تکرار این کار بی‌خطر است.</small></label>
          <label class="jb-mode danger"><input type="radio" name="mode" value="replace">
            <b>جایگزینی کامل</b>
            <small>کل اطلاعات فعلی پاک و از فایل ساخته می‌شود. قبل از آن، پشتیبان خودکار از وضعیت فعلی دانلود می‌شود.</small></label>
        </div>
        <div class="jb-confirm" id="jb-confirm" hidden>
          <label>برای تأیید، عبارت <b>جایگزین کن</b> را دقیق تایپ کنید
            <input class="field" name="confirm_phrase" id="jb-phrase" autocomplete="off"></label>
        </div>
        <div><button class="jb-go" id="jb-submit" type="submit">ورود پشتیبان</button></div>
      </form>
      <p class="note">فایل پشتیبان شامل همهٔ اطلاعات کارکنان است؛ آن را فقط روی دستگاه امن نگه دارید.</p>
    </section>
    <script>${JSON_JS}</script>`;
}

const JSON_CSS = `
.jb{padding:0;overflow:hidden}
.jb-hero{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:22px 24px;background:linear-gradient(135deg,#0f766e 0%,#0e7490 55%,#1d4ed8 100%);color:#fff}
.jb-hero h2{margin:0 0 4px;font-size:20px;color:#fff}
.jb-hero p{margin:0;opacity:.92;font-size:13px;line-height:1.8;max-width:620px}
.jb-dl{background:#fff;color:#0e7490;font-weight:700;border-radius:12px;padding:10px 18px;text-decoration:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.15)}
.jb-total{display:flex;justify-content:space-between;align-items:center;margin:18px 24px 0;padding:12px 16px;border-radius:12px;background:rgba(14,116,144,.08)}
.jb-total b{font-size:22px}
.jb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:16px 24px 6px}
.jb-card{border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:6px}
.jb-card span{font-size:12px;opacity:.75}
.jb-card b{font-size:20px}
.jb-sep{height:1px;background:rgba(127,127,127,.25);margin:18px 24px 0}
.jb h3{margin:16px 24px 8px;font-size:16px}
.jb-form{padding:0 24px 8px;display:flex;flex-direction:column;gap:14px}
.jb-drop{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px;border:2px dashed #14b8a6;border-radius:16px;cursor:pointer;background:rgba(20,184,166,.06);text-align:center}
.jb-drop input[type=file]{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.jb-drop-i{font-size:26px}
.jb-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.jb-mode{position:relative;display:flex;flex-direction:column;gap:6px;padding:14px 16px;border:1px solid rgba(127,127,127,.3);border-radius:14px;cursor:pointer}
.jb-mode input{position:absolute;opacity:0;pointer-events:none}
.jb-mode small{opacity:.8;line-height:1.7}
.jb-mode.on{border-color:#0e7490;box-shadow:0 0 0 3px rgba(14,116,144,.15)}
.jb-mode.danger.on{border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.15)}
.jb-confirm{padding:12px 14px;border-radius:12px;background:rgba(220,38,38,.07);border:1px solid rgba(220,38,38,.25)}
.jb-confirm label{display:flex;flex-direction:column;gap:6px}
.jb-go{background:#0e7490;color:#fff;border:0;border-radius:12px;padding:11px 22px;font-weight:700;cursor:pointer}
.jb-go:disabled{opacity:.6;cursor:wait}
`;

const JSON_JS = `
(function () {
  var form = document.getElementById('jb-form'); if (!form) return;
  var file = document.getElementById('jb-file'), label = document.getElementById('jb-drop-label');
  var box = document.getElementById('jb-confirm'), phrase = document.getElementById('jb-phrase');
  var dl = document.getElementById('jb-dl-url'), btn = document.getElementById('jb-submit');
  function mode() { var r = form.querySelector('input[name=mode]:checked'); return r ? r.value : 'merge'; }
  function sync() {
    box.hidden = mode() !== 'replace';
    form.querySelectorAll('.jb-mode').forEach(function (l) { l.classList.toggle('on', !!l.querySelector('input').checked); });
  }
  form.querySelectorAll('input[name=mode]').forEach(function (r) { r.addEventListener('change', sync); });
  file.addEventListener('change', function () {
    label.textContent = file.files && file.files[0] ? file.files[0].name : 'فایل JSON را انتخاب کنید';
  });
  form.addEventListener('submit', function (e) {
    if (!file.files || !file.files[0]) { e.preventDefault(); alert('ابتدا فایل پشتیبان را انتخاب کنید.'); return; }
    if (mode() !== 'replace') return;
    e.preventDefault();
    if (phrase.value.trim() !== 'جایگزین کن') { alert('برای جایگزینی کامل، عبارت «جایگزین کن» را دقیق تایپ کنید.'); phrase.focus(); return; }
    if (!confirm('همهٔ اطلاعات فعلی پاک و با فایل جایگزین می‌شود. ادامه می‌دهید؟')) return;
    if (!confirm('تأیید نهایی: ابتدا پشتیبان خودکار از وضعیت فعلی دانلود می‌شود و سپس جایگزینی انجام می‌شود.')) return;
    btn.disabled = true; btn.textContent = 'در حال تهیهٔ پشتیبان خودکار…';
    fetch(dl.getAttribute('href'), { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.blob();
    }).then(function (b) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'hozour-before-replace.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { form.submit(); }, 800);
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'ورود پشتیبان';
      alert('تهیهٔ پشتیبان خودکار انجام نشد؛ جایگزینی متوقف شد و اطلاعاتی تغییر نکرد.');
    });
  });
  sync();
})();
`;

/* ----- گیرندگان تلگرام: افزودن و حذف دلخواه در پنل ----- */
const TG_CARDS_JS = `
(function () {
  var g = document.getElementById('tg-grid'), add = document.getElementById('tg-add'), tpl = document.getElementById('tg-tpl');
  if (!g || !add || !tpl) return;
  add.addEventListener('click', function () {
    var n = tpl.content.firstElementChild.cloneNode(true);
    g.appendChild(n);
    var f = n.querySelector('input[name="tg_name[]"]'); if (f) f.focus();
  });
  g.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.tg-del') : null; if (!b) return;
    var card = b.closest('.tgx-card');
    if (card && confirm('این گیرنده از لیست حذف شود؟ با ذخیرهٔ فرم اعمال می‌شود.')) card.remove();
  });
  var form = g.closest('form');
  if (form) form.addEventListener('submit', function () {
    g.querySelectorAll('.tgx-card').forEach(function (c, i) {
      c.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.value = String(i); });
    });
  });
})();
`;


/* ======================= همگام‌سازی یک‌طرفه: سرور → Cloudflare (v2.22.1) =======================
 * فقط روی سرور اجرا می‌شود (syncInit / syncTick). هر تغییر در جدول‌های اصلی، با تریگر SQLite
 * همان لحظه و در همان تراکنش در sync_log ثبت می‌شود. فرایند ارسال، آخرین وضعیت هر ردیف را می‌خواند
 * و با امضای HMAC به /sync/apply روی Cloudflare می‌فرستد. Cloudflare فقط دریافت می‌کند.
 * اگر ارسال ناکام شود، صف سر جایش می‌ماند؛ ارسال دوباره بی‌خطر است (ردیف‌ها با کلید اصلی جایگزین می‌شوند).
 */
const SYNC_TABLES = [...JSON_TABLES, 'settings'];
const SYNC_MAX_ITEMS = 500;
const SYNC_ID_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** ستون‌های یک جدول همگام‌سازی (فقط از فهرست مجاز) */
async function syncCols(X, t) {
  if (!SYNC_TABLES.includes(t)) throw new Error('جدول همگام‌سازی ناشناخته: ' + t);
  X._sc = X._sc || {};
  if (!X._sc[t]) X._sc[t] = (await DB.all(X, 'PRAGMA table_info(' + t + ')')).map(c => ({ name: c.name, pk: Number(c.pk) || 0 }));
  return X._sc[t];
}
function syncPkNames(cols) { return cols.filter(c => c.pk > 0).sort((a, b) => a.pk - b.pk).map(c => c.name); }

/** صف تغییرات و تریگرهای هر جدول (idempotent) */
async function syncSetup(X) {
  await DB.run(X, 'CREATE TABLE IF NOT EXISTS sync_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, tbl TEXT NOT NULL, pk TEXT NOT NULL)');
  for (const t of SYNC_TABLES) {
    const pk = syncPkNames(await syncCols(X, t));
    if (!pk.length) throw new Error('جدول بدون کلید اصلی: ' + t);
    const ins = ref => `INSERT INTO sync_log (tbl, pk) VALUES ('${t}', json_object(${pk.map(p => "'" + p + "', " + ref + '.' + p).join(', ')}));`;
    await DB.run(X, `CREATE TRIGGER IF NOT EXISTS sync_${t}_i AFTER INSERT ON ${t} BEGIN ${ins('NEW')} END`);
    await DB.run(X, `CREATE TRIGGER IF NOT EXISTS sync_${t}_u AFTER UPDATE ON ${t} BEGIN ${ins('NEW')} ${ins('OLD')} END`);
    await DB.run(X, `CREATE TRIGGER IF NOT EXISTS sync_${t}_d AFTER DELETE ON ${t} BEGIN ${ins('OLD')} END`);
  }
}

/** ثبت اولیهٔ همهٔ ردیف‌های موجود در صف (یک‌بار) */
async function syncSeed(X) {
  for (const t of SYNC_TABLES) {
    const pk = syncPkNames(await syncCols(X, t));
    await DB.run(X, `INSERT INTO sync_log (tbl, pk) SELECT '${t}', json_object(${pk.map(p => "'" + p + "', " + p).join(', ')}) FROM ${t}`);
  }
}

async function syncInit(env) {
  const X = { env, ctx: null, req: null, url: null, _s: null, _sch: null, csrf: '' };
  await syncSetup(X);
  const done = await DB.one(X, "SELECT v FROM settings WHERE k = 'sync_seeded'");
  if (done) return { seeded: false };
  await syncSeed(X);
  await DB.run(X, "INSERT OR REPLACE INTO settings (k, v) VALUES ('sync_seeded', '1')");
  return { seeded: true };
}

async function syncSign(key, body) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(String(key)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', k, enc.encode(body));
  return [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/** سمت Cloudflare: بررسی امضا و اعمال ردیف‌ها */
async function syncApply(X, body, sig) {
  const key = String(X.env.SYNC_KEY || '');
  if (!key) return { status: 503, msg: 'SYNC_KEY روی این برنامه تنظیم نشده است.' };
  if (!safeEq(await syncSign(key, body), String(sig || ''))) return { status: 403, msg: 'امضا معتبر نیست.' };
  let p;
  try { p = JSON.parse(body); } catch (e) { return { status: 400, msg: 'JSON نامعتبر است.' }; }
  if (!p || !Array.isArray(p.items)) return { status: 400, msg: 'ساختار درخواست درست نیست.' };
  const stmts = [];
  for (const it of p.items) {
    const t = it && it.t;
    if (!SYNC_TABLES.includes(t)) return { status: 400, msg: 'جدول ناشناخته: ' + t };
    const cols = await syncCols(X, t);
    if (!cols.length) return { status: 500, msg: 'جدول ' + t + ' روی مقصد وجود ندارد؛ ارسال تکرار می‌شود.' };
    if (it.op === 'd') {
      const pkCols = syncPkNames(cols);
      if (!it.pk || typeof it.pk !== 'object' || !pkCols.every(c => c in it.pk)) return { status: 400, msg: 'کلید ردیف ناقص است.' };
      stmts.push(DB.stmt(X, 'DELETE FROM ' + t + ' WHERE ' + pkCols.map(c => c + ' = ?').join(' AND '), ...pkCols.map(c => it.pk[c])));
    } else if (it.op === 'u') {
      if (!it.row || typeof it.row !== 'object' || Array.isArray(it.row)) return { status: 400, msg: 'ردیف ناقص است.' };
      if (t === 'settings' && JSON_SECRET_SETTING.test(String(it.row.k))) continue;
      for (const c of Object.keys(it.row)) if (it.row[c] !== null && typeof it.row[c] === 'object') return { status: 400, msg: 'مقدار نامعتبر در ' + t + '.' + c };
      const known = cols.map(c => c.name);
      const names = Object.keys(it.row).filter(c => known.includes(c));
      if (!names.length) continue;
      stmts.push(DB.stmt(X, 'INSERT OR REPLACE INTO ' + t + ' (' + names.join(', ') + ') VALUES (' + names.map(() => '?').join(', ') + ')', ...names.map(c => it.row[c] ?? null)));
    } else return { status: 400, msg: 'عملیات ناشناخته.' };
  }
  await jsonRun(X, stmts);
  return { status: 200, msg: 'ok', applied: stmts.length };
}

async function syncApplyRoute(X) {
  if (X.req.method !== 'POST') return new Response('روش مجاز نیست', { status: 405 });
  const r = await syncApply(X, await X.req.text(), X.req.headers.get('x-sync-sig'));
  return new Response(r.msg, { status: r.status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

/** سمت سرور: یک دور ارسال صف. ردیف‌ها با آخرین وضعیت فعلی خوانده می‌شوند (تغییرات تکراری یک‌بار فرستاده می‌شوند). */
async function syncTick(env, cfg) {
  const X = { env, ctx: null, req: null, url: null, _s: null, _sch: null, csrf: '' };
  const pending = await DB.all(X, 'SELECT seq, tbl, pk FROM sync_log ORDER BY seq LIMIT ' + SYNC_MAX_ITEMS);
  if (!pending.length) return { sent: 0, pending: 0, ok: true, error: '' };
  const maxSeq = Math.max(...pending.map(r => Number(r.seq)));
  const uniq = new Map();
  for (const r of pending) uniq.set(r.tbl + '\u0001' + r.pk, r);
  const items = [];
  for (const r of uniq.values()) {
    if (!SYNC_TABLES.includes(r.tbl)) continue;
    let pkObj;
    try { pkObj = JSON.parse(r.pk); } catch (e) { continue; }
    const pkCols = Object.keys(pkObj);
    if (!pkCols.length || !pkCols.every(c => SYNC_ID_RE.test(c))) continue;
    if (r.tbl === 'settings' && JSON_SECRET_SETTING.test(String(pkObj.k))) continue;
    const row = await DB.one(X, 'SELECT * FROM ' + r.tbl + ' WHERE ' + pkCols.map(c => c + ' = ?').join(' AND '), ...pkCols.map(c => pkObj[c]));
    items.push(row ? { t: r.tbl, op: 'u', row } : { t: r.tbl, op: 'd', pk: pkObj });
  }
  const body = JSON.stringify({ v: 1, seq: maxSeq, items });
  let ok = false, error = '';
  try {
    const sig = await syncSign(cfg.key, body);
    const res = await fetch(cfg.url, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8', 'x-sync-sig': sig }, body, signal: AbortSignal.timeout(20000) });
    const txt = await res.text();
    ok = res.ok;
    if (!ok) error = 'پاسخ Cloudflare: ' + res.status + ' ' + txt.slice(0, 160);
  } catch (e) {
    error = 'ارتباط با Cloudflare برقرار نشد: ' + (e && e.message);
  }
  if (ok) await DB.run(X, 'DELETE FROM sync_log WHERE seq <= ?', maxSeq);
  const left = await DB.one(X, 'SELECT COUNT(*) AS n FROM sync_log');
  return { sent: items.length, pending: Number(left && left.n) || 0, ok, error };
}

export { syncInit, syncTick, syncApply, syncSign, syncSetup, syncSeed };


/* ---------- تب پشتیبان‌گیری در پنل ---------- */
async function viewBackup(X) {
  const sch = await schedule(X), s = X._s;
  const types = bkPick(s.backup_types, BK_ALL_TYPES), cols = bkPick(s.backup_cols, BK_ALL_COLS);
  const mode = BK_MODES.includes(s.backup_mode) ? s.backup_mode : 'day';
  const chk = (name, list, sel) => list.map(([k, lab]) => `<label class="radio auto"><input type="checkbox" name="${name}" value="${k}" ${sel.includes(k) ? 'checked' : ''}> ${h(lab)}</label>`).join('');
  const devs = bkDevices(s);
  const devOverview = devs.length ? `
    <section class="panel">
      <h2>دستگاه‌ها و درایوهای ذخیرهٔ بکاپ</h2>
      <p class="note" style="margin-top:0">هر دستگاه با درایوهایی که فایل بکاپ آن‌ها نوشته می‌شود.</p>
      ${devs.map(d => {
        const names = bkDriveNames(d.paths);
        const st = d.status === 'ok' ? 'موفق' : d.status === 'error' ? 'ناموفق' : 'هنوز اجرا نشده';
        const cls = d.status === 'ok' ? 'ok' : d.status === 'error' ? 'warn' : 'auto';
        return `<div class="bk-dev">
          <div class="bk-dev-h"><b>${h(d.name)}</b><span class="badge ${cls}">${st}</span><span class="note" style="margin:0">${names.length} درایو</span></div>
          ${bkDriveHTML(d.paths)}
        </div>`;
      }).join('')}
    </section>` : '';
  const devCards = devs.length ? devs.map(d => {
    const info = bkDueInfo(sch, s, Date.now(), d);
    const st = d.status === 'ok' ? 'موفق' : d.status === 'error' ? 'ناموفق' : 'هنوز اجرا نشده';
    return `
    <section class="panel">
      <h2>${h(d.name)}</h2>
      <div class="row"><div class="auto">درایوهای ذخیره‌شده: <strong class="ltr">${h(bkDriveNames(d.paths).join('  ،  ') || '—')}</strong></div></div>
      <div class="row"><div class="auto">آخرین بکاپ موفق: <strong>${h(bkStamp(+d.last || 0) || 'هنوز نشده')}</strong></div></div>
      <div class="row"><div class="auto">آخرین تلاش: <strong>${st}</strong>${d.msg_at ? ' (' + h(bkStamp(+d.msg_at)) + ')' : ''}</div></div>
      ${d.msg ? `<p class="note" style="white-space:pre-line">${h(d.msg)}</p>` : ''}
      <div class="row"><div class="auto">نوبت در ۵ دقیقهٔ آینده: <strong>${info.due ? 'بله' : 'خیر'}</strong> — کلید این دستگاه: ${d.hash ? h(bkStamp(+d.at)) : 'ساخته نشده'}</div></div>
      <form method="post">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="backup_dev_save">
        <input type="hidden" name="id" value="${h(d.id)}">
        <div class="row"><div class="auto"><label class="lbl">نام دستگاه</label><input class="field" name="name" value="${h(d.name)}"></div></div>
        <div class="row"><div class="auto"><label class="lbl">مسیرهای فایل اکسل (هر خط یک مسیر، مثلاً D:\\Backup\\hozour.xlsx و F:\\Backup\\hozour.xlsx)</label>
          <textarea class="field ltr" name="paths" rows="3">${h(d.paths.join('\n'))}</textarea></div></div>
        <div class="row"><button class="btn-s auto">ذخیرهٔ دستگاه</button></div>
      </form>
      <div class="row">
        <form method="post" style="display:inline"><input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="backup_dev_now"><input type="hidden" name="id" value="${h(d.id)}"><button class="btn-s auto">بکاپ فوری این دستگاه</button></form>
        <form method="post" style="display:inline" action="/admin?page=backup" onsubmit="return confirm('کلید قبلی همین دستگاه باطل می‌شود. ادامه می‌دهید؟')"><input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="backup_dev_key"><input type="hidden" name="id" value="${h(d.id)}"><button class="btn-s auto">ساخت کلید جدید و دانلود برنامهٔ این دستگاه</button></form>
        <form method="post" style="display:inline" onsubmit="return confirm('این دستگاه حذف شود؟ کلیدش دیگر کار نمی‌کند.')"><input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="backup_dev_del"><input type="hidden" name="id" value="${h(d.id)}"><button class="btn-s red auto">حذف دستگاه</button></form>
      </div>
      ${d.hash ? `<div class="row"><div class="auto"><label class="lbl">دستور نصب این دستگاه (کل خط را کپی و در PowerShell اجرا کنید)</label>
        <code class="ltr" style="display:block;white-space:pre-wrap;word-break:break-all;user-select:all;padding:10px;background:var(--soft);border-radius:8px;font-size:12px" id="inst-${h(d.id)}">powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\\Downloads\\hozour-backup-${h(d.id)}.ps1" -Install</code>
        <p class="note">فایل را ابتدا با دکمهٔ بالا دانلود کنید. اگر مرورگر نام فایل را به شکل «(1)» تغییر داد، همان نام را در دستور اصلاح کنید.</p></div></div>`
        : '<p class="note">برای نصب، ابتدا «ساخت کلید جدید و دانلود برنامهٔ این دستگاه» را بزنید.</p>'}
    </section>`;
  }).join('') : '<section class="panel"><p class="note" style="margin:0">هنوز دستگاهی ثبت نشده است. از فرم زیر یک دستگاه اضافه کنید.</p></section>';
  const jsonSec = await jsonSection(X);
  return `
    <div class="page-title"><h1>پشتیبان‌گیری</h1><span>نسخهٔ کامل JSON و بکاپ خودکار اکسل</span></div>
    ${jsonSec}
    <div class="page-title"><h1>بکاپ خودکار اکسل</h1><span>فایل روی کامپیوتر(های) شما نوشته می‌شود؛ سرور به دیسک ویندوز دسترسی ندارد</span></div>

    <section class="panel">
      <h2>تنظیمات مشترک بکاپ (برای همهٔ دستگاه‌ها)</h2>
      <form method="post">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="save_backup">
        <div class="row"><div class="auto"><label class="lbl">زمان بکاپ</label></div></div>
        <div class="row">${BK_MODES.map(m => `<label class="radio auto"><input type="radio" name="backup_mode" value="${m}" ${mode === m ? 'checked' : ''}> ${BK_MODE_LABEL[m]}</label>`).join('')}</div>
        <div class="row"><div class="auto"><label class="lbl">نوع رکوردها (کدام داده‌ها در فایل باشد)</label></div></div>
        <div class="row">${chk('types[]', BK_TYPES, types)}</div>
        <div class="row"><div class="auto"><label class="lbl">ستون‌ها (کدام فیلدها در فایل باشد)</label></div></div>
        <div class="row">${chk('cols[]', BK_COLS, cols)}</div>
        <div class="row"><button class="btn-s auto">ذخیرهٔ تنظیمات مشترک</button></div>
      </form>
      <form method="post" style="margin-top:12px">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="backup_now">
        <div class="row"><button class="btn-s auto">بکاپ فوری همهٔ دستگاه‌ها</button></div>
      </form>
    </section>

    ${devOverview}
    ${devCards}

    <section class="panel">
      <h2>افزودن دستگاه جدید</h2>
      <p class="note" style="margin-top:0">برای هر کامپیوتر یک دستگاه بسازید. برنامهٔ همان دستگاه دانلود می‌شود و داخلش کلید اختصاصی همان دستگاه است. مسیرها را می‌توانید از کامپیوترهای مختلف یا درایوهای مختلف یک کامپیوتر وارد کنید.</p>
      <form method="post" action="/admin?page=backup">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="backup_dev_add">
        <div class="row"><div class="auto"><label class="lbl">نام دستگاه (مثلاً دفتر مدیر)</label><input class="field" name="name" placeholder="دفتر مدیر"></div></div>
        <div class="row"><div class="auto"><label class="lbl">مسیرهای فایل اکسل (هر خط یک مسیر)</label>
          <textarea class="field ltr" name="paths" rows="3" placeholder="D:\\Backup\\hozour.xlsx"></textarea></div></div>
        <div class="row"><button class="btn-s auto">ساخت دستگاه و دانلود برنامهٔ ویندوز</button></div>
      </form>
      <p class="note">نصب: فایل دانلودشده را در PowerShell اجرا کنید. کامپیوتر باید روشن و کاربر وارد ویندوز شده باشد. حذف: همان فایل با <code class="ltr">-Uninstall</code>.</p>
      <p class="note">دستور نصب هر دستگاه، با نام فایل و مسیر Downloads همان دستگاه، داخل کارت همان دستگاه بالا نشان داده می‌شود.</p>
    </section>`;
}

/* ---------- ربات تلگرام ---------- */
function parseChatIds(v) {
  const out = [];
  for (const x of String(v ?? '').split(/[\s,،;]+/u).filter(Boolean)) {
    const n = normDigits(x);
    if (/^-?\d+$/.test(n) && !out.includes(n)) out.push(n);
  }
  return out;
}

/** آیا ارسال تلگرام ممکن است؟ در حالت سرور (صف) توکن روی سرور لازم نیست، پیام به رله می‌رود */
function tgReady(env) { return !!env.BOT_TOKEN || (env.OUTBOX_MODE === '1' && !!env.DB); }
/* ----- پیام‌رسان‌های اضافه (بله، روبیکا): هر مدیر برای هر کدام شناسهٔ چت و کلید روشن/خاموش دارد ----- */
const ID_RE = /^-?\d+$/;
const RUB_ID_RE = /^[A-Za-z0-9_\-:]{3,64}$/;

/** مقصدهای فعال برای یک گیرندهٔ تلگرام: { tg: آیا تلگرام فرستاده شود، targets: [{channel, id, token}] } */
async function deliveryFor(env, chatId) {
  const out = { tg: true, targets: [] };
  if (!env.DB) return out;
  try {
    const rs = await env.DB.prepare("SELECT v FROM settings WHERE k = 'tg_recipients'").all();
    const raw = (rs.results && rs.results[0] && rs.results[0].v) || '[]';
    const rec = readRecipients({ tg_recipients: raw }).find(r => r.id === String(chatId));
    if (!rec) return out;   // پرسنل یا گیرندهٔ ناشناس: فقط تلگرام
    out.tg = rec.tg_on !== false;
    // توکن بله و روبیکا فقط از فایل .env سرور می‌آید (هرگز در پایگاه داده یا پنل نیست)
    const bt = String(env.BALE_TOKEN || '').trim(), rt = String(env.RUBIKA_TOKEN || '').trim();
    if (rec.bale_on && rec.bale && bt) out.targets.push({ channel: 'bale', id: rec.bale, token: bt });
    if (rec.rubika_on && rec.rubika && rt) out.targets.push({ channel: 'rubika', id: rec.rubika, token: rt });
  } catch (e) { /* خطا: پیش‌فرض یعنی فقط تلگرام */ }
  return out;
}

/** ارسال به بله/روبیکا: این دو سرویس داخل ایراناند و فقط از سرور داخلی (صف) فرستاده می‌شوند، نه از Cloudflare */
async function chanSend(env, t, text) {
  if (env.OUTBOX_MODE === '1' && env.DB) {
    const now = Date.now();
    await env.DB.prepare('INSERT INTO tg_outbox (chat_id, payload, status, attempts, next_try_at, created_at) VALUES (?, ?, ?, 0, ?, ?)')
      .bind(t.channel + ':' + t.id, JSON.stringify({ chat_id: t.id, text }), 'pending', now, now).run();
    return;
  }
  console.log(t.channel + ': ارسال فقط از سرور داخلی انجام می‌شود؛ در Cloudflare ارسال نشد.');
}

/** ارسال به یک گیرنده: تلگرام (اگر کلیدش روشن باشد) و بله/روبیکا (اگر برای همین مدیر روشن باشند) */
async function tgSend(env, chatId, text, extra = {}) {
  const d = await deliveryFor(env, chatId);
  for (const t of d.targets) await chanSend(env, t, text);
  if (!d.tg) return { ok: true, skipped: true };
  return tgSendTelegram(env, chatId, text, extra);
}

async function tgSendTelegram(env, chatId, text, extra = {}) {
  // حالت سرور (OUTBOX_MODE=1): پیام فقط در صف ذخیره می‌شود؛ کارگر سرور در پس‌زمینه آن را به رِلهٔ Cloudflare می‌فرستد
  if (env.OUTBOX_MODE === '1' && env.DB) {
    const now = Date.now();
    await env.DB.prepare('INSERT INTO tg_outbox (chat_id, payload, status, attempts, next_try_at, created_at) VALUES (?, ?, ?, 0, ?, ?)')
      .bind(String(chatId), JSON.stringify({ chat_id: String(chatId), text, ...extra }), 'pending', now, now).run();
    return { ok: true, queued: true };
  }
  if (!env.BOT_TOKEN) return { ok: false, error: 'BOT_TOKEN تنظیم نشده است.' };
  try {
    const r = await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/sendMessage', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, ...extra }),
    });
    if (!r.ok) {
      const body = await r.text().catch(() => '');
      console.error('telegram sendMessage failed', chatId, r.status, body);
      let desc = ''; try { desc = JSON.parse(body).description || ''; } catch (e) {}
      return { ok: false, error: desc || ('خطای تلگرام ' + r.status) };
    }
    return { ok: true };
  } catch (e) {
    console.error('telegram error', e && e.message);
    return { ok: false, error: 'ارتباط با تلگرام برقرار نشد.' };
  }
}

const TG_MAX = 50;  // سقف امنیتی تعداد گیرنده‌ها (شامل مالک سیستم)

/** لیست خام گیرنده‌ها از تنظیمات (بدون قفل) */
function readRecipients(s) {
  if (s.tg_recipients !== undefined) {
    try {
      const a = JSON.parse(s.tg_recipients);
      if (Array.isArray(a)) return a.filter(x => x && ID_RE.test(String(x.id))).map(x => {
        const bale = ID_RE.test(String(x.bale ?? '')) ? String(x.bale) : '';
        const rub = RUB_ID_RE.test(String(x.rubika ?? '')) ? String(x.rubika) : '';
        const phone = smsPhone(x.phone);
        return { id: String(x.id), name: String(x.name ?? '').slice(0, 40), phone, tg_on: x.tg_on !== false, sms_on: !!phone && x.sms_on !== false,
          bale, bale_on: !!bale && x.bale_on !== false, rubika: rub, rubika_on: !!rub && x.rubika_on !== false, report_all: x.report_all !== false };
      }).slice(0, TG_MAX);
    } catch (e) { /* خراب بود */ }
    return [];
  }
  return parseChatIds(s.tg_chats).slice(0, TG_MAX).map(id => ({ id, name: '' }));
}

/** گیرندهٔ قفل‌شدهٔ مالک همیشه اولین ردیف است و هیچ‌کس نمی‌تواند حذفش کند یا شناسه‌اش را عوض کند */
function withLocked(list) {
  const own = (list || []).find(r => r && String(r.id) === LOCKED_CHAT_ID) || {};
  const rest = (list || []).filter(r => r && String(r.id) !== LOCKED_CHAT_ID);
  return [{ ...own, id: LOCKED_CHAT_ID, name: LOCKED_NAME, tg_on: true }, ...rest].slice(0, TG_MAX);
}

/** گیرنده‌ها: [{id, name}] — همیشه شامل گیرندهٔ قفل‌شده */
function getRecipients(s) {
  return withLocked(readRecipients(s));
}
const saveRecipients = (X, list) => setSetting(X, 'tg_recipients', JSON.stringify(withLocked(list)));

/* ===== پیامک (زیرساخت؛ فعلاً هیچ سرویسی متصل نیست و هیچ پیامکی به بیرون فرستاده نمی‌شود) ===== */
const SMS_PROVIDERS = {};   // هر سرویس بعداً اینجا اضافه می‌شود؛ فعلاً خالی است
/** شمارهٔ موبایل ایرانی به شکل 09xxxxxxxxx؛ اگر معتبر نباشد '' */
function smsPhone(raw) {
  let p = normDigits(String(raw ?? '')).replace(/[\s\-()]/g, '');
  if (p.startsWith('+98')) p = '0' + p.slice(3);
  else if (p.startsWith('0098')) p = '0' + p.slice(4);
  else if (p.length === 12 && p.startsWith('98')) p = '0' + p.slice(2);
  return /^09\d{9}$/.test(p) ? p : '';
}
/** ثبت پیامک در صف. اگر پیامک خاموش باشد هیچ‌چیز ثبت یا ارسال نمی‌شود (هیچ کوئری اضافه هم زده نمی‌شود). */
async function smsSend(X, s, phones, body, kind) {
  if (!s || s.sms_enabled !== '1' || !body) return;
  const list = [...new Set((phones || []).map(smsPhone).filter(Boolean))];
  if (!list.length) return;
  const status = SMS_PROVIDERS[s.sms_provider || ''] ? 'queued' : 'no_provider';
  const at = new Date().toISOString();
  await DB.batch(X, list.map(p => DB.stmt(X, 'INSERT INTO sms_outbox (created_at, kind, to_phone, body, status) VALUES (?,?,?,?,?)', at, kind, p, body, status)));
}
/** پیامک به گیرندهٔ مدیریتی (همان فهرست تلگرام؛ شمارهٔ هر کدام) */
const smsManagers = (X, s, text, kind = 'manager') => (s && s.sms_enabled === '1' ? smsSend(X, s, getRecipients(s).filter(r => r.sms_on).map(r => r.phone), text, kind) : null);

/** ارسال پیام به همهٔ گیرنده‌ها (بدون معطل‌کردن پاسخ به کارمند) */
async function tgNotify(X, text, opt = {}) {
  const s = await loadSettings(X);
  const jobs = [];
  if ((s.tg_enabled ?? '1') === '1') {
    const rec = getRecipients(s);
    if (rec.length && tgReady(X.env)) jobs.push(...rec.map(r => tgSend(X.env, r.id, text)));
  }
  if (s.sms_enabled === '1') {   // پیامک همان متن تلگرام است (مگر گزارش که نسخهٔ بدون جزئیات دارد)
    jobs.push(smsManagers(X, s, opt.smsText ?? text));
  }
  if (jobs.length) X.ctx.waitUntil(Promise.all(jobs));
}

/** تاریخ شمسی 1405/08/08 با ترتیبی که از راست خوانده می‌شود: روز، ماه، سال (همان قالب فیلتر صفحه) */
function tgDate(j) { const [y, m, d] = j.split('/'); return y + '/' + m + '/' + d; }
const hhmm = t => String(t).slice(0, 5);

const TG_CFG_KEYS = ['emp_in', 'emp_out', 'emp_late', 'emp_fine', 'emp_owed', 'emp_ledger'];
function tgCfg(s) {
  let o = {};
  try { o = JSON.parse((s && s.tg_msg_cfg) || '{}') || {}; } catch (e) { o = {}; }
  const c = {};
  for (const k of TG_CFG_KEYS) c[k] = o[k] === undefined ? true : !!o[k];   // پیش‌فرض: همه روشن
  return c;
}
/** پیام به یک پرسنل از همهٔ کانال‌های روشنِ همان فرد: تلگرام (چت + کلید)، بله، روبیکا (شناسه + کلید)، پیامک (شماره + کلید) */
async function staffSendNow(X, uid, text) {
  const row = await DB.one(X, `SELECT u.phone AS phone, t.chat_id AS chat, c.tg_on AS tg_on, c.bale AS bale, c.bale_on AS bale_on,
      c.rubika AS rubika, c.rubika_on AS rubika_on, c.sms_on AS sms_on
    FROM users u LEFT JOIN tg_users t ON t.user_id = u.id LEFT JOIN user_channels c ON c.user_id = u.id WHERE u.id = ?`, +uid);
  if (!row) return;
  const s = await loadSettings(X);
  const jobs = [];
  if (row.chat && row.tg_on !== 0 && tgReady(X.env)) jobs.push(tgSendTelegram(X.env, String(row.chat), text));
  if (row.bale && row.bale_on === 1 && String(X.env.BALE_TOKEN || '').trim()) jobs.push(chanSend(X.env, { channel: 'bale', id: String(row.bale) }, text));
  if (row.rubika && row.rubika_on === 1 && String(X.env.RUBIKA_TOKEN || '').trim()) jobs.push(chanSend(X.env, { channel: 'rubika', id: String(row.rubika) }, text));
  if (row.sms_on === 1 && row.phone) jobs.push(smsSend(X, s, [row.phone], text, 'staff'));
  await Promise.all(jobs);
}
/** ارسال به پرسنل در پس‌زمینه (پاسخ ثبت ورود/خروج معطل نمی‌شود) */
function staffSend(X, uid, text) {
  X.ctx.waitUntil(staffSendNow(X, uid, text).catch(e => console.error('staff send', e && e.message)));
}
/** کارهایی که مانده بدهی را تغییر می‌دهند؛ بعد از هرکدام، مانده همهٔ کسانی که عدد‌شان عوض شده برایشان فرستاده می‌شود */
const DEBT_ACTIONS = new Set(['fine_settle', 'partial_settle', 'partial_reverse', 'penalty_save', 'penalty_delete', 'exc_save', 'exc_delete', 'save_shifts', 'save_settings', 'delete', 'del_confirm', 'update_user', 'mid_reason']);
async function notifyDebtChanges(X, before) {
  try {
    const cfg = tgCfg(await loadSettings(X));
    if (!cfg.emp_owed) return;   // همان تنظیم «مانده بدهی کل» پیام‌های پرسنل
    const after = await unsettledMap(X);
    const ids = new Set([...before.keys(), ...after.keys()]);
    const tr = new Set((await DB.all(X, 'SELECT id FROM users WHERE trainee = 1')).map(r => String(r.id)));
    for (const uid of ids) {
      if (tr.has(String(uid))) continue;   // کارآموز: هیچ پیام جریمه یا بدهی ندارد
      const b = before.get(uid) || 0, a = after.get(uid) || 0;
      if (a === b) continue;
      const text = a > 0
        ? 'به‌روزرسانی بدهی\nمانده بدهی کل : ' + money(a) + ' تومان'
        : 'بدهی شما تسویه شد\nمانده بدهی کل : 0 تومان';
      staffSend(X, +uid, text);
    }
  } catch (e) { console.error('debt notify', e && e.message); }
}
async function empEntryText(X, uid, date, time, lateSecs, cfg, fine) {
  const L = ['✅ ورود شما ثبت شد', 'تاریخ : ' + tgDate(date), 'ساعت ورود : ' + hhmm(time)];
  if (lateSecs >= 60) {
    if (cfg.emp_late) L.push('مدت زمان تاخیر : ' + durFa(lateSecs));
    if (cfg.emp_fine && fine && fine.late > 0) L.push('جریمهٔ این تاخیر : ' + money(fine.late) + ' تومان');
    if (cfg.emp_owed && !(fine && fine.trainee)) {
      const bal = (await unsettledMap(X)).get(+uid) || 0;   // همان مانده‌ای که در پنل جریمه‌ها نشان داده می‌شود
      L.push('مانده بدهی کل : ' + money(bal) + ' تومان');
    }
  }
  return L.join('\n');
}
function empLedgerText(row) {
  const out = row.direction === 'out';
  const L = ['📦 ثبت جابه‌جایی جنس به نام شما', out ? 'جنس از مغازه خارج شد (داده‌شده توسط شما)' : 'جنس به مغازه وارد شد (آورده‌شده توسط شما)', (out ? 'تحویل‌گیرنده : ' : 'از : ') + row.party_name, 'اقلام :'];
  for (const it of row.items) L.push('• ' + it.name + ' × ' + it.qty);
  if (row.paid !== null) L.push('پرداخت شده : ' + lgMoney(row.paid) + ' تومان');
  L.push('زمان : ' + nowStamp());
  return L.join('\n');
}
async function tgStaffCfgHtml(X, s) {
  const cfg = tgCfg(s);
  const chk = (k, label) => '<label class="radio auto"><input type="checkbox" name="mc_' + k + '" value="1" ' + (cfg[k] ? 'checked' : '') + '> ' + label + '</label>';
  return '<form method="post" class="panel">'
    + '<input type="hidden" name="csrf" value="' + h(X.csrf) + '">'
    + '<input type="hidden" name="action" value="tg_staff_cfg_save">'
    + '<h2>پیام‌های ارسالی به پرسنل</h2>'
    + '<p class="note">این تنظیم برای همهٔ پرسنل یکسان است. کانال‌های پیام هر نفر (تلگرام، بله، روبیکا، پیامک) روی کارت همان فرد در تب «کاربران» تنظیم می‌شود. مدیران همهٔ پیام‌ها را کامل دریافت می‌کنند.</p>'
    + '<div class="row">' + chk('emp_in', 'ورود و بازگشت') + chk('emp_out', 'خروج') + chk('emp_late', 'مدت تاخیر') + chk('emp_fine', 'جریمهٔ همان تاخیر') + chk('emp_owed', 'مانده بدهی کل') + chk('emp_ledger', 'جابه‌جایی جنس') + '</div>'
    + '<div class="row"><button class="btn-s auto" name="do" value="save">ذخیره</button></div>'
    + '</form>';
}

function tgMsgIn(name, date, time, lateSecs, fine, excepted = false) {
  let t = '✅ ورود : ' + name + '\nتاریخ : ' + tgDate(date) + '\nساعت ورود : ' + hhmm(time);
  if (lateSecs >= 60) t += '\nمدت زمان تاخیر : ' + durFa(lateSecs);
  if (excepted) t += '\nدارای استثنا';
  if (lateSecs >= 60 && fine) {
    if (fine.absent && fine.absent.length) t += '\nغایب در ' + fine.absent.join(' و ');
    if (fine.late > 0) t += '\nجریمهٔ این تاخیر : ' + money(fine.late) + ' تومان';
    if (!fine.trainee && fine.owed !== null && fine.owed !== undefined) t += '\nمانده بدهی کل : ' + money(fine.owed) + ' تومان';
  }
  return t;
}
function tgMsgReturn(name, date, time, awaySecs) {
  let t = '🔄 بازگشت : ' + name + '\nتاریخ : ' + tgDate(date) + '\nساعت بازگشت : ' + hhmm(time);
  if (awaySecs >= 60) t += '\nمدت خروج : ' + durFa(awaySecs);
  return t;
}
function tgMsgOut(name, date, time, worked, exc = false) {
  return '🚪 خروج : ' + name + '\nتاریخ : ' + tgDate(date) + '\nساعت خروج : ' + hhmm(time) + '\nکارکرد : ' + worked + (exc ? '\n🔖 این شیفت استثنا داشته' : '');
}

/* ---------- گزارش از طریق ربات: /report ---------- */
const TG_CHUNK = 3800;   // حد پیام تلگرام 4096 نویسه است
async function tgSendLong(env, chatId, text) {
  const chunks = []; let cur = '';
  for (const line of text.split('\n')) {
    if (cur && cur.length + line.length + 1 > TG_CHUNK) { chunks.push(cur); cur = ''; }
    cur += (cur ? '\n' : '') + line;
  }
  if (cur) chunks.push(cur);
  for (const c of chunks) await tgSendTelegram(env, chatId, c);
}

/** گزارش امروز: حاضرین، ساعت ورود/خروج، تاخیر، کارکرد و کسانی که هنوز نیامده‌اند */
async function reportToday(X, detail = true) {
  const sch = await schedule(X);
  const today = jalaliToday();
  const nowT = tehranNow().time;
  const [rows, users] = await Promise.all([
    fetchReport(X, 0, today, today),
    DB.all(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name'),
  ]);
  const flags = rowFlags(rows, sch);
  const rulesT = detail ? await penaltyActive(X) : [];
  const shiftsT = detail ? shiftDetailLines(rows, sch, rulesT) : new Map();
  const midsT = detail ? midExitTotals(midExits(rows, sch)) : {};
  const unsetT = detail ? await unsettledMap(X) : new Map();
  const groups = new Map();
  for (const r of rows) {
    const k = r.user_id || ('c' + r.code);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  const dr = dayRule(sch, today);
  const workDay = sch.days.includes(jalaliWeekday(today)) && !(dr.holiday && !dr.open.length);
  let inside = 0;
  const body = [];
  for (const list of groups.values()) {
    list.sort(cmpIn);
    let worked = 0, late = 0, open = false;
    const parts = list.map(r => {
      const w = workSeconds(r.in_time, r.out_time);
      if (w === null) { open = true; worked += workSeconds(r.in_time, nowT) || 0; } else worked += w;
      if (sch.configured && flags.get(+r.id)?.first) late += rowLateSecs(r, sch);
      return hhmm(r.in_time) + ' تا ' + (r.out_time ? hhmm(r.out_time) + (r.out_auto ? ' (خودکار)' : '') : 'الان');
    });
    if (open) inside++;
    body.push('👤 ' + list[0].first_name + ' ' + list[0].last_name + (open ? ' — داخل' : ''));
    body.push('   ' + parts.join(' | '));
    body.push('   کارکرد : ' + fmtHm(worked) + (late >= 60 ? ' | تاخیر : ' + durFa(late) : ''));
    const uidT = +list[0].user_id || 0;
    if (uidT > 0 && detail) {
      const absT = absenceLine(sch, list, today, true, t2s(tehranNow().time));
      const lines = (shiftsT.get(uidT) || []).concat(absT ? [absT] : []);
      for (const line of byDateLines(lines)) body.push('   📅 ' + line);
      const miT = midsT[uidT]?.n || 0;
      if (miT > 0) body.push('   خروج وسط کار : ' + miT + ' بار');
      const uqT = unsetT.get(uidT) || 0;
      if (uqT > 0) body.push('   مانده بدهی کل : ' + money(uqT) + ' تومان');
    }
    body.push('');
  }
  const here = new Set(rows.map(r => +r.user_id || 0));
  const notYet = users.filter(u => !here.has(+u.id)).map(u => u.first_name + ' ' + u.last_name);
  let nyList = notYet;
  if (detail && workDay) {
    const nowTS = t2s(tehranNow().time);
    nyList = [];
    for (const u of users) {
      if (here.has(+u.id)) continue;
      const name = u.first_name + ' ' + u.last_name;
      const a = absenceOfDay(sch, [], today, true, nowTS);
      const txt = a.whole ? 'غایب کل روز' : (a.shifts.length ? absentShiftsTxt(a.shifts) : '');
      if (txt) body.push('👤 ' + name, '   📅 ' + tgDate(today) + ' · ' + txt, '');
      else nyList.push(name);
    }
  }
  const out = ['📋 گزارش امروز : ' + tgDate(today)];
  if (!workDay) out.push('ℹ️ امروز روز کاری نیست.');
  out.push('✅ حاضر : ' + groups.size + ' از ' + Math.max(users.length, groups.size) + ' نفر | 🟢 داخل : ' + inside + ' نفر', '');
  if (!groups.size) out.push('هنوز کسی ورود نزده است.', '');
  out.push(...body);
  if (workDay && nyList.length) out.push('⏳ هنوز ورود نزده‌اند : ' + nyList.join('، '));
  return out.join('\n').trim();
}

/** مانده تسویه‌نشدهٔ هر نفر تا امروز (کل تاریخچه؛ روزهای تسویه‌شده و بازه‌های قدیمی حذف می‌شوند) */
async function unsettledMap(X, upTo) {
  const m = new Map();
  const first = await DB.one(X, 'SELECT MIN(work_date) AS d FROM attendance');
  const to = upTo || jalaliToday();
  if (!first || !first.d || first.d > to) return m;
  let cur = first.d;
  while (cur <= to) {
    let endC = jalaliAddDays(cur, FINE_MAX_DAYS - 1);
    if (endC > to) endC = to;
    const r = await fineRangeOutstanding(X, cur, endC);
    for (const p of r.people) m.set(+p.uid, (m.get(+p.uid) || 0) + (+p.amount || 0));
    cur = jalaliAddDays(endC, 1);
  }
  return m;
}
const unsetSum = m => [...m.values()].reduce((a, b) => a + b, 0);
/** جزئیات هر شیفت (تاخیر و جریمه) برای گزارش: فقط ردیف‌هایی که تاخیر یا جریمه دارند */
function shiftDetailLines(rows, sch, rules) {
  const out = new Map();
  if (!sch.configured) return out;
  const flags = rowFlags(rows, sch);
  for (const r of rows) {
    const uid = +r.user_id || 0;
    if (uid <= 0) continue;
    const late = flags.get(+r.id)?.first ? rowLateSecs(r, sch) : 0;
    const fine = rowFine(r, sch, rules, flags);
    if (late < 60 && !(fine > 0)) continue;
    const sh = sch.shifts[+r.shift_idx];
    const parts = [tgDate(r.work_date), 'ش' + (+r.shift_idx + 1) + (sh ? ' (' + sh.start + '–' + sh.end + ')' : '')];
    const autoAmt = +r.out_auto === 1 ? rules.filter(ru => ru.type === 'auto_exit').reduce((a, ru) => a + ru.amount, 0) : 0;
    if (late >= 60) parts.push('تاخیر ' + durFa(late));
    if (fine - autoAmt > 0) parts.push('جریمه ' + money(fine - autoAmt) + ' تومان');
    if (autoAmt > 0) parts.push('خروج خودکار : ' + money(autoAmt) + ' تومان');
    if (!out.has(uid)) out.set(uid, []);
    out.get(uid).push(parts.join(' · '));
  }
  return out;
}

/** غیبت یک نفر در یک روز: «روز» اگر هیچ ردیفی نباشد و همهٔ شیفت‌ها تمام شده باشند؛ «شیفت» برای شیفت‌های تمام‌شده‌ای که ردیف ندارند */
function absenceOfDay(sch, rowsUD, day, isToday, nowS) {
  if (!sch.configured || !sch.days.includes(jalaliWeekday(day))) return { whole: false, shifts: [] };
  const rule = dayRule(sch, day);
  const idxs = rule.open === null ? sch.shifts.map((_, i) => i) : (rule.open || []);
  if (!idxs.length) return { whole: false, shifts: [] };
  const ended = i => { const sh = sch.shifts[i]; return !!sh && (!isToday || t2s(sh.end + ':00') <= nowS); };
  const got = new Set(rowsUD.map(r => +r.shift_idx));
  const whole = rowsUD.length === 0 && idxs.every(ended);
  return { whole, shifts: whole ? [] : idxs.filter(i => ended(i) && !got.has(i)) };
}
const shiftTag = (sch, i) => { const sh = sch.shifts[i]; return 'ش' + (i + 1) + (sh ? ' (' + sh.start + '–' + sh.end + ')' : ''); };
/** نام شیفت بدون ساعت برای متن غیبت: «شیفت ۱» */
const shiftNameFa = i => 'شیفت ' + String(i + 1).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]);
/** متن صریح غیبت: «غایب در شیفت ۱ و ۲» (idxs = شمارهٔ شیفت‌ها از صفر) */
const absentShiftsTxt = idxs => 'غایب در ' + idxs.map(shiftNameFa).join(' و ');
/** متن غیبت یک روز (با تاریخ) یا null */
function absenceLine(sch, rowsUD, day, isToday, nowS) {
  const a = absenceOfDay(sch, rowsUD, day, isToday, nowS);
  if (a.whole) return tgDate(day) + ' · غایب کل روز';
  if (a.shifts.length) return tgDate(day) + ' · ' + absentShiftsTxt(a.shifts);
  return null;
}
const byDateLines = arr => arr.sort((a, b) => { const x = a.slice(0, 10), y = b.slice(0, 10); return x < y ? -1 : x > y ? 1 : 0; });

/** گزارش بازه (ماه جاری یا از تاریخ تا تاریخ): روز حضور، کارکرد، غیبت، تاخیر، اضافه‌کاری، جریمه */
async function reportRange(X, from, to, detail = true, ownUid = 0) {
  const sch = await schedule(X);
  const [rows, ovRows] = await Promise.all([
    fetchReport(X, ownUid, from, to),
    DB.all(X, 'SELECT user_id, SUM(hours_count) AS h FROM overtime WHERE work_date >= ? AND work_date <= ? GROUP BY user_id', from, to),
  ]);
  const sum = await buildSummary(X, rows, ownUid, from, to, sch.configured);
  const moR = await fineByMonth(X, from, to);
  const monthR = new Map(moR.people.map(p => [p.uid, p]));
  const rulesR = detail ? await penaltyActive(X) : [];
  const shiftsR = detail ? shiftDetailLines(rows, sch, rulesR) : new Map();
  const midsR = detail ? midExitTotals(midExits(rows, sch)) : {};
  const unsetR = detail && !ownUid ? await unsettledMap(X) : new Map();   // کارمند: مانده بدهی کل همه را نمی‌بیند
  const firstR = new Map((await DB.all(X, 'SELECT user_id, MIN(work_date) AS m FROM attendance WHERE user_id IS NOT NULL GROUP BY user_id')).map(r => [+r.user_id, r.m]));
  const byUD = new Map();
  for (const r of rows) { const k = r.user_id + '|' + r.work_date; if (!byUD.has(k)) byUD.set(k, []); byUD.get(k).push(r); }
  const daysR = jalaliRangeDays(from, to), todayR = jalaliToday(), nowSR = t2s(tehranNow().time);
  const absR = uid => {
    const res = [];
    if (!firstR.has(uid)) return res;
    for (const d of daysR) {
      if (d < firstR.get(uid)) continue;
      const t = absenceLine(sch, byUD.get(uid + '|' + d) || [], d, d === todayR, nowSR);
      if (t) res.push(t);
    }
    return res;
  };
  const out = ['📊 گزارش از ' + tgDate(from) + ' تا ' + tgDate(to), ''];
  if (!sum.length) { out.push('رکوردی یافت نشد.'); return out.join('\n'); }
  const ov = {};
  for (const o of ovRows) ov[+o.user_id] = +o.h;
  for (const s of sum) {
    out.push('👤 ' + s.first + ' ' + s.last);
    out.push('   روز حضور : ' + s.days + ' | کارکرد : ' + fmtHm(s.secs));
    if (sch.configured) out.push('   غیبت : ' + fmtHm(s.absent) + ' (' + s.absent_days + ' روز) | تاخیر کل : ' + fmtHm(s.late) + ' (' + s.late_days + ' روز)');
    const o = Math.round((ov[+s.uid] || 0) * 100) / 100;
    if (o > 0) out.push('   اضافه‌کاری : ' + o + ' ساعت');
    if (s.open > 0) out.push('   بدون ثبت خروج : ' + s.open + ' بار');
    if (s.auto > 0) out.push('   خروج خودکار سیستم : ' + s.auto + ' بار');
    const mbR = monthR.get(+s.uid);
    if (mbR && mbR.total > 0) {
      out.push('   جریمه به تفکیک ماه:');
      for (const k of moR.months) out.push('      ' + monthLabel(k) + ' : ' + money(mbR.byMonth.get(k) || 0) + ' تومان');
      out.push('      جمع جریمه این بازه : ' + money(mbR.total) + ' تومان');
    } else if (s.fine > 0) out.push('   جریمه این بازه (کل، شامل تسویه‌شده) : ' + money(s.fine) + ' تومان');
    if (s.trainee) out.push('   کارآموز — جریمه حساب نمی‌شود' + (s.shadow > 0 ? ' (اگر کارآموز نبود: ' + money(s.shadow) + ' تومان)' : ''));
    const mi = midsR[+s.uid]?.n || 0;
    if (mi > 0) out.push('   خروج وسط کار : ' + mi + ' بار');
    if (detail) for (const line of byDateLines((shiftsR.get(+s.uid) || []).concat(absR(+s.uid)))) out.push('   📅 ' + line);
    const uq = unsetR.get(+s.uid) || 0;
    if (uq > 0) out.push('   مانده بدهی کل : ' + money(uq) + ' تومان');
    out.push('');
  }
  return out.join('\n').trim();
}

const REPORT_HELP = 'راهنمای گزارش:\n/report — انتخاب بازه با دکمه‌ها (امروز، دیروز، ۳ روزه، یک هفته، یک ماه)\n/report today — گزارش امروز\n/report yesterday — گزارش دیروز\n/report month — گزارش ماه جاری\n/report 1405/08/01 1405/08/09 — گزارش بین دو تاریخ';

/** دکمه‌های انتخاب بازهٔ گزارش در /report (کلیدهای شیشه‌ای) */
const REPORT_PERIODS = [
  { key: 'today', label: 'امروز' },
  { key: 'yesterday', label: 'دیروز' },
  { key: '3d', label: '۳ روزه' },
  { key: '7d', label: 'یک هفته' },
  { key: '1m', label: 'یک ماه' },
];
const REPORT_MENU_TEXT = 'گزارش چه مدتی را می‌خواهید؟';
/** دکمه‌های بازه؛ اگر کد کارمند داده شود، برای همان کارمند است */
const reportMenuMarkup = (code = '') => {
  const btn = p => ({ text: code ? p.label + ' (' + code + ')' : p.label, callback_data: 'rep:' + p.key + (code ? ':' + code : '') });
  return { inline_keyboard: [REPORT_PERIODS.slice(0, 2).map(btn), REPORT_PERIODS.slice(2).map(btn)] };
};
/** فهرست کارمندان برای مدیر: اول «همه کارکنان»، بعد هر کارمند با کدش */
async function employeeMenuMarkup(X) {
  const list = await DB.all(X, 'SELECT first_name, last_name, code FROM users ORDER BY first_name, last_name');
  const rows = [[{ text: 'همه کارکنان', callback_data: 'emp:all' }]];
  const emp = list.map(u => ({ text: u.first_name + ' ' + u.last_name + ' (' + u.code + ')', callback_data: 'emp:' + u.code }));
  for (let i = 0; i < emp.length; i += 2) rows.push(emp.slice(i, i + 2));
  return { inline_keyboard: rows };
}
async function uidForCode(X, code) {
  const row = await DB.one(X, 'SELECT id FROM users WHERE code = ?', String(code));
  return row ? +row.id : 0;
}

/** پاسخ به دکمه‌ها (تا علامت انتظار تلگرام از روی دکمه برداشته شود؛ هیچ‌وقت خطا نمی‌اندازد) */
async function tgAnswerCallback(env, callbackId, text) {
  if (!env.BOT_TOKEN || !callbackId) return;
  try {
    await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/answerCallbackQuery', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ callback_query_id: callbackId, text: text || '' }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (e) { /* مهم نیست */ }
}

/** گزارش بر اساس بازهٔ انتخاب‌شده: امروز، ۳ روز (امروز و دو روز قبل)، یک هفته (امروز و شش روز قبل)، ماه جاری */
async function reportForPeriod(X, key, detail = true, ownUid = 0) {
  const today = jalaliToday();
  if (key === 'today') return ownUid ? reportRange(X, today, today, detail, ownUid) : reportToday(X, detail);
  if (key === 'yesterday') { const y = jalaliAddDays(today, -1); return reportRange(X, y, y, detail, ownUid); }
  if (key === '3d') return reportRange(X, jalaliAddDays(today, -2), today, detail, ownUid);
  if (key === '7d') return reportRange(X, jalaliAddDays(today, -6), today, detail, ownUid);
  if (key === '1m') return reportRange(X, today.slice(0, 8) + '01', today, detail, ownUid);
  return REPORT_HELP;
}
/** بازهٔ تاریخ هر دکمهٔ بازه */
function periodDates(key) {
  const today = jalaliToday();
  if (key === 'yesterday') { const y = jalaliAddDays(today, -1); return [y, y]; }
  if (key === '3d') return [jalaliAddDays(today, -2), today];
  if (key === '7d') return [jalaliAddDays(today, -6), today];
  if (key === '1m') return [today.slice(0, 8) + '01', today];
  return [today, today];
}
/** داده‌های گزارش خلاصه (همان ستون‌های برگهٔ «خلاصه» اکسل) برای هر کارمند؛ ownUid=0 یعنی همه */
async function summaryPeople(X, from, to, ownUid = 0) {
  const sch = await schedule(X);
  const [rows, ovRows] = await Promise.all([
    fetchReport(X, ownUid, from, to),
    DB.all(X, 'SELECT user_id, SUM(hours_count) AS h FROM overtime WHERE work_date >= ? AND work_date <= ? GROUP BY user_id', from, to),
  ]);
  const sum = await buildSummary(X, rows, ownUid, from, to, sch.configured);
  const rules = await penaltyActive(X);
  const mids = midExitTotals(midExits(rows, sch));
  const ov = {}; for (const o of ovRows) ov[+o.user_id] = +o.h;
  const debt = ownUid ? null : await unsettledMap(X);
  const people = sum.map(s => {
    const mt = mids[+s.uid] || { n: 0, secs: 0 };
    return {
      uid: +s.uid, first: s.first, last: s.last, code: s.code,
      days: s.days, secs: s.secs, absent: s.absent, absent_days: s.absent_days, late: s.late, late_days: s.late_days,
      overtime: Math.round((ov[+s.uid] || 0) * 100) / 100, open: s.open, auto: s.auto, mid_n: mt.n, mid_secs: mt.secs,
      fine: Math.trunc(s.fine), trainee: !!s.trainee,
      fines: rules.map(ru => { const fm = s.fine_map[ru.id] || { amt: 0, qty: '' }; return { label: penaltyLabel(ru), qty: fm.qty, amt: Math.trunc(fm.amt || 0) }; }),
      debt: ownUid ? null : Math.trunc(debt.get(+s.uid) || 0),
    };
  });
  return { configured: sch.configured, people };
}
/** متن خلاصه برای پیام‌رسان‌ها: هر کارمند یک بلوک، با جمع جریمه و مانده بدهی */
function summaryText(from, to, data) {
  const out = ['🧾 خلاصهٔ گزارش از ' + tgDate(from) + ' تا ' + tgDate(to), ''];
  if (!data.people.length) { out.push('رکوردی یافت نشد.'); return out.join('\n'); }
  for (const p of data.people) {
    out.push('👤 ' + p.first + ' ' + p.last + ' (' + p.code + ')');
    out.push('   روز حضور: ' + p.days + ' | جمع کارکرد: ' + fmtHm(p.secs));
    if (data.configured) out.push('   غیبت: ' + fmtHm(p.absent) + ' (' + p.absent_days + ' روز) | تاخیر کل: ' + fmtHm(p.late) + ' (' + p.late_days + ' روز)');
    out.push('   اضافه‌کاری: ' + p.overtime + ' ساعت | بدون ثبت خروج: ' + p.open + ' بار | خروج خودکار: ' + p.auto + ' بار');
    out.push('   خروج وسط کار: ' + p.mid_n + ' بار (' + fmtHm(p.mid_secs) + ')');
    for (const f of p.fines.filter(f => f.amt > 0 || f.qty !== '')) out.push('   • ' + f.label + (f.qty !== '' ? ' (' + f.qty + ')' : '') + ': ' + money(f.amt) + ' تومان');
    if (p.trainee) out.push('   کارآموز — جریمه حساب نمی‌شود');
    out.push('   💰 جمع جریمهٔ بازه: ' + money(p.fine) + ' تومان');
    if (p.debt !== null && p.debt > 0) out.push('   📌 مانده بدهی کل: ' + money(p.debt) + ' تومان');
    out.push('');
  }
  return out.join('\n');
}
/** داده‌های PDF به شکل آماده برای نمایش (ساعت‌ها و مبلغ‌ها متن‌اند) */
function pdfDataFrom(from, to, sp, title) {
  const now = tehranNow();
  return {
    title, from: tgDate(from), to: tgDate(to),
    generated: jalaliToday() + ' ساعت ' + String(now.time || '').slice(0, 5),
    configured: sp.configured, overview: true,
    people: sp.people.map(p => ({
      first: p.first, last: p.last, code: p.code, days: p.days, work: fmtHm(p.secs),
      absent: fmtHm(p.absent), absent_days: p.absent_days, late: fmtHm(p.late), late_days: p.late_days,
      overtime: p.overtime, open: p.open, auto: p.auto, mid_n: p.mid_n, mid_secs: fmtHm(p.mid_secs),
      fine: p.fine, trainee: p.trainee, fines: p.fines, debt: p.debt,
    })),
  };
}
/** سند PDF را در صف می‌گذارد (فقط در حالت سرور؛ بله و تلگرام؛ روبیکا فعلاً فایل ندارد) */
async function enqueueDoc(env, chatId, caption, doc) {
  if (env.OUTBOX_MODE !== '1' || !env.DB) return;
  const now = Date.now();
  const payload = JSON.stringify({ chat_id: String(chatId), text: caption, doc });
  await env.DB.prepare('INSERT INTO tg_outbox (chat_id, payload, status, attempts, next_try_at, created_at) VALUES (?, ?, ?, 0, ?, ?)')
    .bind(String(chatId), payload, 'pending', now, now).run();
}
/** دکمه‌های نوع گزارش بعد از انتخاب بازه */
const reportTypeMarkup = (key, code = '') => {
  const pl = (REPORT_PERIODS.find(p => p.key === key) || {}).label || key;
  const sfx = code ? ' (' + code + ')' : '';
  const c = code ? ':' + code : '';
  return { inline_keyboard: [[
    { text: pl + ' - با جزئیات' + sfx, callback_data: 'rt:' + key + ':d' + c },
    { text: pl + ' - بدون جزئیات' + sfx, callback_data: 'rt:' + key + ':s' + c },
    { text: pl + ' - خلاصه' + sfx, callback_data: 'rt:' + key + ':x' + c },
  ]] };
};

/** جواب دستور /report (فقط برای گیرنده‌های ثبت‌شده در پنل) */
async function tgReportCommand(X, chatId, arg, ownUid = 0) {
  const a = normDigits(String(arg || '')).trim().toLowerCase();
  if (a === '' || a === 'today' || a === 'امروز') return ownUid ? reportRange(X, jalaliToday(), jalaliToday(), true, ownUid) : reportToday(X);
  const today = jalaliToday();
  if (a === 'yesterday' || a === 'دیروز') { const y = jalaliAddDays(today, -1); return reportRange(X, y, y, true, ownUid); }
  if (a === 'month' || a === 'ماه' || a === 'این ماه') return reportRange(X, today.slice(0, 8) + '01', today, true, ownUid);
  const m = a.split(/\s+/).map(normJdate);
  if (m.length === 2 && m[0] && m[1]) {
    if (m[0] > m[1]) return 'تاریخ شروع باید قبل از تاریخ پایان باشد.\n\n' + REPORT_HELP;
    return reportRange(X, m[0], m[1], true, ownUid);
  }
  return REPORT_HELP;
}

/** منوی دستورها در تلگرام (بهترین تلاش؛ خطا مهم نیست) */
async function tgSetCommands(env) {
  if (!env.BOT_TOKEN) return;
  try {
    await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/setMyCommands', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ commands: [{ command: 'report', description: 'گزارش کارمندان' }] }),
      signal: AbortSignal.timeout(3000),
    });
  } catch (e) { /* مهم نیست */ }
}

const TG_INBOX_DDL = 'CREATE TABLE IF NOT EXISTS tg_inbox (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL, created_at INTEGER NOT NULL)';
const isTgChat = c => !/^(bale|rubika):/.test(String(c));
/** دسترسی گزارش: تلگرام با شناسهٔ چت؛ بله و روبیکا با شناسهٔ همان گیرنده در کارت او (فعال باشد) */
function reportAllowed(rec, chatId) {
  const c = String(chatId);
  if (c.startsWith('bale:')) return rec.some(r => r.bale_on && r.bale === c.slice(5) && r.report_all);
  if (c.startsWith('rubika:')) return rec.some(r => r.rubika_on && r.rubika === c.slice(7) && r.report_all);
  return rec.some(r => r.id === c && r.report_all);
}
/** کارمندی که چتش ثبت شده (تلگرام: tg_users با کانال تلگرام روشن؛ بله و روبیکا: user_channels با کانال روشن). 0 = کارمند شناخته‌شده نیست */
async function staffUidForChat(X, chatId) {
  const c = String(chatId);
  let row = null;
  if (c.startsWith('bale:')) row = await DB.one(X, 'SELECT c.user_id AS uid FROM user_channels c JOIN users u ON u.id = c.user_id WHERE c.bale = ? AND c.bale_on = 1', c.slice(5));
  else if (c.startsWith('rubika:')) row = await DB.one(X, 'SELECT c.user_id AS uid FROM user_channels c JOIN users u ON u.id = c.user_id WHERE c.rubika = ? AND c.rubika_on = 1', c.slice(7));
  else row = await DB.one(X, 'SELECT t.user_id AS uid FROM tg_users t JOIN users u ON u.id = t.user_id LEFT JOIN user_channels c ON c.user_id = t.user_id WHERE t.chat_id = ? AND (c.tg_on IS NULL OR c.tg_on <> 0)', c);
  return row ? +row.uid : 0;
}
function sameSig(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
/** سرور داخلی هر چند ثانیه این‌جا را می‌پرسد و به‌روزرسانی‌های تلگرام را برمی‌دارد؛ امضا با RELAY_SECRET */
async function tgInboxPull(X) {
  const { env, req } = X;
  const reply = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8' } });
  const body = await req.text().catch(() => '');
  const ts = req.headers.get('x-ts') || '', sig = req.headers.get('x-sig') || '';
  if (!env.RELAY_SECRET || !env.DB) return reply({ ok: false, error: 'not configured', debug_relay_secret_set: !!env.RELAY_SECRET, debug_db_bound: !!env.DB }, 500);
  if (!/^\d+$/.test(ts) || Math.abs(Date.now() - Number(ts)) > 5 * 60 * 1000) return reply({ ok: false, error: 'stale' }, 401);
  if (!sameSig(sig, await syncSign(env.RELAY_SECRET, ts + '.' + body))) return reply({ ok: false, error: 'bad signature' }, 401);
  let q = {}; try { q = JSON.parse(body || '{}'); } catch (e) { q = {}; }
  const ack = Math.max(0, Math.floor(Number(q.ack) || 0));
  const limit = Math.min(50, Math.max(1, Math.floor(Number(q.limit) || 50)));
  await DB.run(X, TG_INBOX_DDL);
  await DB.run(X, 'DELETE FROM tg_inbox WHERE id <= ?', ack);
  const items = await DB.all(X, 'SELECT id, body FROM tg_inbox WHERE id > ? ORDER BY id LIMIT ?', ack, limit);
  return reply({ ok: true, items });
}

/** وبهوک: /start <کد اتصال> از پنل مدیر */
async function handleTelegram(X) {
  const { env, req, url } = X;
  if (!env.TG_SECRET || url.pathname !== '/tg/' + env.TG_SECRET) return new Response('forbidden', { status: 403 });
  const raw = await req.text().catch(() => '');
  if (env.OUTBOX_MODE !== '1') {
    // Cloudflare فقط به‌روزرسانی را در صف می‌گذارد؛ سرور داخلی (داده‌های واقعی و دسترسی به صف رِله) آن را برمی‌دارد و پاسخ می‌دهد
    if (raw.length > 65536) return new Response('ok');
    await DB.run(X, TG_INBOX_DDL);
    await DB.run(X, 'INSERT INTO tg_inbox (body, created_at) VALUES (?, ?)', raw, Date.now());
    return new Response('ok');
  }
  let u = {};
  try { u = JSON.parse(raw || '{}'); } catch (e) { u = {}; }
  const cb = u.callback_query;
  if (cb && cb.message && cb.message.chat) {
    const chatId = String(cb.message.chat.id);
    const mk = /^rep:(today|yesterday|3d|7d|1m)(?::([0-9A-Za-z_-]+))?$/.exec(String(cb.data || ''));
    const me = /^emp:(all|[0-9A-Za-z_-]+)$/.exec(String(cb.data || ''));
    const mt = /^rt:(today|yesterday|3d|7d|1m):([dsx])(?::([0-9A-Za-z_-]+))?$/.exec(String(cb.data || ''));
    try {
      await boot(X);
      const rec = getRecipients(await loadSettings(X));
      const ownUidCb = reportAllowed(rec, chatId) ? 0 : await staffUidForChat(X, chatId);   // کارمند: فقط گزارش خودش
      if (!reportAllowed(rec, chatId) && !ownUidCb) {
        await tgAnswerCallback(env, cb.id, 'شما دسترسی دریافت گزارش را ندارید.');
      } else if (mk) {
        await tgAnswerCallback(env, cb.id, '');
        const label = (REPORT_PERIODS.find(p => p.key === mk[1]) || {}).label || '';
        await tgSendTelegram(env, chatId, 'نوع گزارش «' + label + '» را انتخاب کنید:', { reply_markup: reportTypeMarkup(mk[1], mk[2] || '') });
      } else if (me) {
        await tgAnswerCallback(env, cb.id, '');
        await tgSendTelegram(env, chatId, REPORT_MENU_TEXT, { reply_markup: reportMenuMarkup(me[1] === 'all' ? '' : me[1]) });
      } else if (mt) {
        await tgAnswerCallback(env, cb.id, 'در حال ساخت گزارش…');
        const isMgrT = reportAllowed(rec, chatId);
        const uidT = mt[3] ? await uidForCode(X, mt[3]) : 0;
        if (mt[3] && (!uidT || (!isMgrT && uidT !== ownUidCb))) await tgSendTelegram(env, chatId, '⛔ کارمندی با این کد پیدا نشد یا دسترسی ندارید.');
        else if (mt[2] === 'x') {
          const [df, dt] = periodDates(mt[1]);
          const sp = await summaryPeople(X, df, dt, mt[3] ? uidT : ownUidCb);
          await tgSendLong(env, chatId, summaryText(df, dt, sp));
          if (!/^rubika:/.test(chatId)) await enqueueDoc(env, chatId, 'خلاصهٔ گزارش (PDF)', { kind: 'pdf', filename: 'khulase-' + (mt[3] || 'all') + '-' + df.replace(/\//g, '') + '-' + dt.replace(/\//g, '') + '.pdf', data: pdfDataFrom(df, dt, sp, 'خلاصهٔ حضور و غیاب') });
        }
        else await tgSendLong(env, chatId, await reportForPeriod(X, mt[1], mt[2] === 'd', mt[3] ? uidT : ownUidCb));
        { const ss = await loadSettings(X); if (ss.sms_enabled === '1' && !ownUidCb && !mt[3]) await smsSend(X, ss, getRecipients(ss).filter(r => r.id === String(chatId) && r.sms_on).map(r => r.phone), await reportForPeriod(X, mt[1], false), 'report'); }
      } else {
        await tgAnswerCallback(env, cb.id, '');
      }
    } catch (e) {
      console.error('tg report callback', e && e.stack || e);
      await tgAnswerCallback(env, cb.id, '');
      await tgSendTelegram(env, chatId, '❌ خطا در ساخت گزارش. دوباره تلاش کنید.');
    }
    return new Response('ok');
  }
  const msg = u.message;
  if (msg && typeof msg.text === 'string' && msg.chat) {
    const chatId = String(msg.chat.id);
    const txt = msg.text.trim();
    const mr = /^\/report(?:@\w+)?(?:\s+([\s\S]*))?$/i.exec(txt);
    if (mr) {
      try {
        await boot(X);
        const rec = getRecipients(await loadSettings(X));
        const ownUidMsg = reportAllowed(rec, chatId) ? 0 : await staffUidForChat(X, chatId);   // کارمند: فقط گزارش خودش
        if (!reportAllowed(rec, chatId) && !ownUidMsg) {
          await tgSendTelegram(env, chatId, '⛔ شما دسترسی دریافت گزارش را ندارید. مدیر باید شما را در پنل (تب تلگرام) ثبت کند.');
        } else {
          if (!String(mr[1] || '').trim()) {
            if (reportAllowed(rec, chatId)) await tgSendTelegram(env, chatId, 'کدام کارمند را می‌خواهید؟', { reply_markup: await employeeMenuMarkup(X) });
            else await tgSendTelegram(env, chatId, REPORT_MENU_TEXT, { reply_markup: reportMenuMarkup() });
          } else {
            await tgSendLong(env, chatId, await tgReportCommand(X, chatId, mr[1], ownUidMsg));
          }
        }
      } catch (e) {
        console.error('tg report', e && e.stack || e);
        await tgSendTelegram(env, chatId, '❌ خطا در ساخت گزارش. دوباره تلاش کنید.');
      }
      return new Response('ok');
    }
    const m = /^\/start(?:@\w+)?(?:\s+(\d{8}))?\s*$/.exec(txt);
    if (m) {
      try {
        await boot(X);
        if (m[1]) {
          const s = await loadSettings(X);
          const exp = +(s.tg_link_exp || 0);
          if (s.tg_link_code && s.tg_link_code === m[1] && exp > Date.now()) {
            const rec = readRecipients(s).filter(r => r.id !== LOCKED_CHAT_ID);
            const i = rec.findIndex(r => r.id === chatId);
            const nm = String(s.tg_link_name || '').slice(0, 40);
            if (i >= 0) { if (nm) rec[i].name = nm; }
            else if (rec.length + 1 >= TG_MAX) {
              await tgSend(env, chatId, '❌ ظرفیت گیرنده‌ها (' + TG_MAX + ' نفر) پر است. ابتدا یکی را از پنل مدیریت حذف کنید.');
              return new Response('ok');
            } else rec.push({ id: chatId, name: nm });
            await saveRecipients(X, rec);
            await setSetting(X, 'tg_link_code', '');
            await setSetting(X, 'tg_link_exp', '0');
            await setSetting(X, 'tg_link_name', '');
            await tgSend(env, chatId, '✅ ' + (nm ? nm + '، ' : '') + 'شما به سیستم حضور و غیاب متصل شدید.\nاز این پس پیام ورود و خروج کارمندان برای شما ارسال می‌شود.');
          } else {
            await tgSend(env, chatId, '❌ کد اتصال نامعتبر یا منقضی است. از پنل مدیریت (تب تلگرام) کد جدید بگیرید.');
          }
        } else if (!getRecipients(await loadSettings(X)).some(r => r.id === chatId)) {
          const tu = await DB.one(X, 'SELECT user_id FROM tg_users WHERE chat_id = ?', chatId);
          await tgSend(env, chatId, tu ? 'شما قبلاً ثبت شده‌اید. پیام‌های ورود، خروج و جابه‌جایی جنس برای شما ارسال می‌شود.' : 'شناسهٔ تلگرام شما: ' + chatId + '\nاین عدد را به مدیر بدهید تا در سیستم ثبت شود.');
        } else {
          await tgSend(env, chatId, 'برای اتصال، در پنل مدیریت (تب تلگرام) «ساخت کد اتصال» را بزنید و پیام /start کد را اینجا بفرستید.\nگیرنده‌های ثبت‌شده با فرستادن /report گزارش کارمندان را می‌گیرند.\nشناسه چت شما: ' + chatId);
        }
      } catch (e) { console.error('tg webhook', e && e.message); }
    }
  }
  return new Response('ok');
}


/* ======================= صفحهٔ ثبت ورود / خروج ======================= */

// ──────────── ورود با چهره (دمو) ────────────
// دمو: هیچ ورود یا خروجی ثبت نمی‌شود؛ فقط «ثبت شد» + نام پرسنل نشان داده می‌شود.
// تشخیص چهره در مرورگر انجام می‌شود و سرور فقط فاصلهٔ دو بردار چهره را می‌سنجد.
const FACE_DEMO = true;
const FACE_MATCH_MAX = 0.6;    // حداکثر فاصلهٔ دو چهره برای تطابق (کمتر = سخت‌گیرانه‌تر؛ ۰٫۶ مقدار استاندارد کتابخانه است)
const FACE_SAMPLES_MAX = 12;   // حداکثر نمونه‌ها برای هر پرسنل
const CHALLENGE_IDS = ['front', 'left', 'right', 'updown', 'blink'];
const FACE_LIB_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
const FACE_MODELS_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights';

const FACE_CSS = `
#face{display:block;width:100%;height:52px;margin-top:10px;border-radius:16px;border:1.5px solid #2f6fed;background:transparent;color:#2f6fed;font:inherit;font-size:16px;font-weight:700;cursor:pointer}
.face-ov{position:fixed;inset:0;background:rgba(10,14,22,.72);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;z-index:200;overflow-y:auto}
.face-ov[hidden]{display:none}
.face-box{background:#fff;color:#1d2433;width:100%;max-width:400px;border-radius:24px;padding:18px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.face-banner{font-weight:800;text-align:center;font-size:16px;padding:12px 14px;border-radius:16px;background:#eef4ff;color:#1d4fb8}
.face-cam{position:relative;border-radius:20px;overflow:hidden;background:#0f1420;aspect-ratio:3/4}
.face-cam video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}
.face-oval{position:absolute;inset:12% 18%;border:3px dashed rgba(255,255,255,.85);border-radius:50%;pointer-events:none}
.face-timer{height:8px;border-radius:8px;background:#d7dee9;overflow:hidden}
.face-timer span{display:block;height:100%;width:100%;background:#2f6fed;border-radius:8px}
@keyframes face-bar{from{width:100%}to{width:0}}
.face-msg{min-height:22px;text-align:center;font-size:14px;line-height:1.7}
.face-dbg{font-size:12px;color:#7a8394;text-align:center;direction:ltr;min-height:16px}
.face-msg.ok{color:#1f9d55;font-weight:700}
.face-msg.err{color:#d6453d;font-weight:700}
.face-acts{display:flex;gap:10px}
.face-acts>button{flex:1}
.face-acts [hidden]{display:none !important}
.face-banner.ok{background:#e8f7ee;color:#1f7a45;font-size:20px}
.face-banner.err{background:#fdecea;color:#b3261e}
.face-box.done{min-height:280px;justify-content:center}
.face-box.done .face-cam,.face-box.done .face-timer,.face-box.done .face-acts,.face-box.done #faceDbg{display:none}
.face-box.done .face-banner{font-size:24px;padding:30px 14px}
  .face-soon-wrap { position: relative; display: flex; justify-content: center; margin-top: 10px; }
  .face-soon { font: inherit; font-size: 13px; padding: 9px 18px; border-radius: 12px; border: 1px dashed var(--line, #d4dbe6); background: transparent; color: var(--muted, #7a8394); opacity: .5; cursor: not-allowed; }
  .face-soon-tag { font-size: 11px; margin-right: 6px; padding: 2px 8px; border-radius: 99px; background: var(--soft, #eef1f5); }
  .face-tip { display: none; position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); white-space: nowrap; background: #1d2433; color: #fff; font-size: 12px; padding: 7px 12px; border-radius: 10px; z-index: 5; }
  .face-soon-wrap:hover .face-tip, .face-soon-wrap:focus-within .face-tip, .face-soon-wrap.open .face-tip { display: block; }
`;
const FACE_STYLE_TAG = `<style>${FACE_CSS}</style>`;
const FACE_SCRIPT_TAG = `<script src="/face.js?v=${APP_VERSION}" data-face-lib="/face-assets/face-api.min.js" data-face-models="/face-assets" defer></script>`;
/* روشن/خاموش با متغیر FACE_ENABLED در تنظیمات Worker (on/off)؛ پیش‌فرض خاموش */
const FACE_DEFAULT = false;
const faceOn = env => { const v = env && env.FACE_ENABLED; if (v === undefined || v === null || String(v).trim() === '') return FACE_DEFAULT; return String(v).trim().toLowerCase() === 'on'; };
const FACE_BUTTON_ON = `    <button id="face" type="button">ورود با چهره</button>\n`;
const FACE_BUTTON_SOON = `    <div class="face-soon-wrap" onclick="this.classList.toggle('open')">
      <button type="button" id="faceSoon" class="face-soon" aria-disabled="true">ورود با چهره <span class="face-soon-tag">به‌زودی</span></button>
      <div class="face-tip" role="tooltip">اشتراک شما این بخش را شامل نمی‌شود</div>
    </div>\n`;
const faceButton = on => (FACE_DEMO ? (on ? FACE_BUTTON_ON : FACE_BUTTON_SOON) : '');
const FACE_OVERLAY_MARKUP = `
<div id="faceOv" class="face-ov" hidden role="dialog" aria-modal="true" aria-label="ورود با چهره">
  <div class="face-box">
    <div id="faceBanner" class="face-banner">در حال آماده‌سازی دوربین…</div>
    <div class="face-cam"><video id="faceVid" playsinline muted></video><div class="face-oval"></div></div>
    <div class="face-timer"><span id="faceBar"></span></div>
    <div id="faceMsg" class="face-msg" role="status" aria-live="polite"></div>
    <div id="faceDbg" class="face-dbg"></div>
    <div class="face-acts">
      <button id="faceRetry" class="btn-s" type="button" hidden>تلاش مجدد</button>
      <button id="faceCancel" class="btn-s gray" type="button">انصراف</button>
    </div>
  </div>
</div>`;
const FACE_ENROLL_MARKUP = `
<div id="enrOv" class="face-ov" hidden role="dialog" aria-modal="true" aria-label="ثبت چهره">
  <div class="face-box">
    <div id="enrTitle" class="face-banner">ثبت چهره</div>
    <div class="face-cam"><video id="enrVid" playsinline muted></video><div class="face-oval"></div></div>
    <div id="enrMsg" class="face-msg" role="status" aria-live="polite"></div>
    <div class="face-acts">
      <button id="enrStart" class="btn-s" type="button" hidden>شروع (۵ عکس)</button>
      <button id="enrClose" class="btn-s gray" type="button">بستن</button>
    </div>
  </div>
</div>`;

/* فایل‌های کتابخانه و مدل‌های چهره: Worker آن‌ها را از CDN می‌گیرد و از همین دامنه به مرورگر می‌دهد
   (مرورگر دیگر مستقیم به CDN وصل نمی‌شود). فقط نام‌های مجاز پذیرفته می‌شوند. */
const FACE_ASSET_RE = /^(face-api\.min\.js|(tiny_face_detector_model|face_landmark_68_tiny_model|face_recognition_model)-(weights_manifest\.json|shard\d+))$/;
async function faceAsset(req, name) {
  if (!FACE_DEMO || !FACE_ASSET_RE.test(name)) return new Response('not found', { status: 404 });
  const upstream = name === 'face-api.min.js' ? FACE_LIB_URL : FACE_MODELS_URL + '/' + name;
  let up = null;
  try { up = await fetch(upstream, { cf: { cacheEverything: true, cacheTtl: 604800 } }); } catch (e) { up = null; }
  if (!up || !up.ok) return new Response('upstream unavailable', { status: 502, headers: { 'cache-control': 'no-store' } });
  const type = name.endsWith('.json') ? 'application/json; charset=utf-8' : name.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'application/octet-stream';
  return new Response(up.body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=604800', 'x-content-type-options': 'nosniff' } });
}

/* face.js: منطق دوربین، چالش‌ها و ثبت چهره (در مرورگر اجرا می‌شود) */
const ASSET_FACE = String.raw`/* face.js — ورود با چهره و ثبت چهره (بدون حرکت) — v2.21.47 */
(function () {
  'use strict';
  var tag = document.querySelector('script[data-face-lib]');
  var LIB = tag ? tag.getAttribute('data-face-lib') : '';
  var MODELS = tag ? tag.getAttribute('data-face-models') : '';
  var LOAD_MS = 20000, FRAME_MS = 150, MIN_SCORE = 0.5, TURN = 0.08, PITCH = 0.08;
  var ENROLL_MS = 15000, OK_CLOSE_MS = 3500;
  var faceapi = null, loading = null;

  function $(id) { return document.getElementById(id); }
  function loadScript(src) {
    return new Promise(function (ok, bad) {
      if (window.faceapi) return ok();
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { ok(); };
      s.onerror = function () { bad(new Error('lib')); };
      document.head.appendChild(s);
    });
  }
  /* مهلت زمانی: اگر CDN پاسخ ندهد، صفحه تا ابد «در حال بارگذاری» نمی‌ماند */
  function withTimeout(p, what) {
    return new Promise(function (ok, bad) {
      var t = setTimeout(function () { var e = new Error('timeout'); e.stage = what; bad(e); }, LOAD_MS);
      p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); if (e) e.stage = e.stage || what; bad(e); });
    });
  }
  function loadModels() {
    if (!loading) {
      loading = withTimeout(loadScript(LIB), 'lib').then(function () {
        faceapi = window.faceapi;
        if (!faceapi) { var ne = new Error('nolib'); ne.stage = 'lib'; throw ne; }
        return withTimeout(Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODELS),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODELS),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODELS)
        ]), 'models');
      }).catch(function (e) { loading = null; throw e; });
    }
    return loading;
  }
  function loadMsg(e) {
    console.error('face', e);
    if (e && e.name === 'NotAllowedError') return 'اجازهٔ استفاده از دوربین داده نشد.';
    if (e && e.stage === 'lib') return 'کتابخانهٔ تشخیص چهره بارگذاری نشد. اتصال به cdn.jsdelivr.net را بررسی کنید.';
    if (e && e.stage === 'models') return 'مدل‌های تشخیص چهره بارگذاری نشد. اتصال به cdn.jsdelivr.net را بررسی کنید.';
    return 'دوربین در دسترس نیست. با کد ۵ رقمی وارد شوید.';
  }
  function detect(video) {
    return faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: MIN_SCORE }))
      .withFaceLandmarks(true).withFaceDescriptor();
  }
  function getCam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('nocam'));
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  }
  function attachCam(video, stream) { video.srcObject = stream; var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  function stopStream(stream) { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function yawOf(p) { var w = p[16].x - p[0].x; return w > 0 ? (p[30].x - (p[0].x + p[16].x) / 2) / w : 0; }
  function pitchOf(p) { var d = p[8].y - p[27].y; return d > 0 ? (p[30].y - p[27].y) / d : 0.5; }
  function eyeOpen(p) {
    var l = (dist(p[37], p[41]) + dist(p[38], p[40])) / (2 * dist(p[36], p[39]));
    var r = (dist(p[43], p[47]) + dist(p[44], p[46])) / (2 * dist(p[42], p[45]));
    return (l + r) / 2;
  }

  /* گرفتن چند عکس پشت‌سرهم از چهرهٔ جلوی دوربین (بدون هیچ حرکتی) */
  function captureRun(video, opt) {
    var sc = { run: true, got: [], loop: 0, toT: 0 };
    function stop() { sc.run = false; clearTimeout(sc.loop); clearTimeout(sc.toT); }
    sc.stop = stop;
    sc.toT = setTimeout(function () {
      if (!sc.run) return;
      stop();
      opt.onTimeout(sc.got);
    }, opt.timeoutMs);
    function loop() {
      if (!sc.run) return;
      detect(video).then(function (res) {
        if (!sc.run) return;
        if (res) {
          sc.got.push(Array.from(res.descriptor));
          if (opt.onCount) opt.onCount(sc.got.length, opt.n);
          if (sc.got.length >= opt.n) { stop(); opt.onDone(sc.got); return; }
        } else if (opt.onNoFace) {
          opt.onNoFace();
        }
        if (sc.run) sc.loop = setTimeout(loop, opt.gapMs);
      }).catch(function () { if (sc.run) sc.loop = setTimeout(loop, opt.gapMs); });
    }
    loop();
    return sc;
  }

  /* ---------- ورود با چهره (صفحهٔ ثبت) ---------- */
  var ov = $('faceOv'), vid = $('faceVid'), banner = $('faceBanner'), msg = $('faceMsg');
  var btnRetry = $('faceRetry'), btnCancel = $('faceCancel'), btnFace = $('face');
  var box = ov ? ov.querySelector('.face-box') : null;
  var SCAN_MS = 10000, SEND_GAP_MS = 400, WIN = 5, CLOSE_MS = 2500, RESULT_MS = 3500;
  var S = null;

  function setBanner(t, cls) { if (banner) { banner.textContent = t; banner.className = 'face-banner' + (cls ? ' ' + cls : ''); } }
  function setMsg(t, kind) { if (msg) { msg.textContent = t || ''; msg.className = 'face-msg' + (kind ? ' ' + kind : ''); } }
  function releaseCam(s) {
    if (s) { s.run = false; clearTimeout(s.loop); stopStream(s.stream); }
    if (vid) vid.srcObject = null;
  }
  function hideOv() { if (ov) ov.hidden = true; if (box) box.classList.remove('done'); }
  function closeCheckin() { var s = S; S = null; releaseCam(s); hideOv(); }
  /* خطای فنی (دوربین، مدل، سرور): پیام و دکمهٔ تلاش مجدد */
  function fail(text) {
    var s = S; S = null; releaseCam(s);
    setBanner('ورود با چهره انجام نشد', 'err');
    setMsg(text, 'err');
    if (btnRetry) btnRetry.hidden = false;
  }
  /* مهلت تمام شد و تطابقی نبود: پیام و بستن صفحه */
  function notMatched(s) {
    var t = s.seen ? 'چهره مطابقت ندارد' : 'چهره‌ای دیده نشد';
    S = null; releaseCam(s);
    setBanner(t, 'err');
    setMsg('');
    setTimeout(function () { if (!S) hideOv(); }, CLOSE_MS);
  }
  /* تطابق شد: دوربین بسته و «ثبت با موفقیت انجام شد» وسط کادر */
  function success(s, name) {
    S = null; releaseCam(s);
    if (box) box.classList.add('done');
    setBanner('ثبت با موفقیت انجام شد', 'ok');
    setMsg(name, 'ok');
    setTimeout(function () { if (!S) hideOv(); }, RESULT_MS);
  }
  function sendFrames(s, ds) {
    s.busy = true; s.lastSent = Date.now();
    fetch('/api/face/match', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ds: ds }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (S !== s) return;
        s.busy = false;
        var dg = document.getElementById('faceDbg');
        if (dg && j && j.dbg) dg.textContent = j.dbg;
        if (j && j.ok && j.matched) return success(s, String(j.name || ''));
        if (j && /هنوز هیچ چهره/.test(j.message || '')) return fail(j.message);
      })
      .catch(function () { if (S === s) s.busy = false; });
  }
  /* هر فریم دارای چهره به بافر می‌رود؛ از پنج فریم آخر، دو فریم کافی است که به یک نفر تطابق داشته باشند */
  function matchLoop(s) {
    if (S !== s || !s.run) return;
    if (Date.now() > s.deadline) { notMatched(s); return; }
    detect(vid).then(function (res) {
      if (S !== s || !s.run) return;
      if (res) {
        s.seen = true;
        s.buf.push(Array.from(res.descriptor));
        if (s.buf.length > WIN) s.buf.shift();
        if (!s.busy && s.buf.length >= 2 && Date.now() - s.lastSent > SEND_GAP_MS) sendFrames(s, s.buf.slice());
        setMsg('');
      } else {
        setMsg('چهره‌تان را در کادر قرار دهید');
      }
      if (S === s && s.run) s.loop = setTimeout(function () { matchLoop(s); }, FRAME_MS);
    }).catch(function () { if (S === s && s.run) s.loop = setTimeout(function () { matchLoop(s); }, FRAME_MS); });
  }
  function openCheckin() {
    var old = S; S = null; releaseCam(old);
    if (!ov) return;
    ov.hidden = false;
    if (box) box.classList.remove('done');
    if (btnRetry) btnRetry.hidden = true;
    setMsg('');
    setBanner('در حال آماده‌سازی دوربین…');
    var s = { stream: null, run: true, loop: 0, buf: [], busy: false, lastSent: 0, deadline: 0, seen: false };
    S = s;
    getCam().then(function (stream) {
      if (S !== s) { stopStream(stream); return; }
      s.stream = stream;
      attachCam(vid, stream);
      setBanner('در حال بارگذاری مدل‌ها… (چند ثانیه)');
      return loadModels().then(function () {
        if (S !== s) return;
        s.deadline = Date.now() + SCAN_MS;
        setBanner('چهره‌تان را به دوربین نشان دهید');
        matchLoop(s);
      });
    }).catch(function (e) { if (S !== s) return; fail(loadMsg(e)); });
  }
  if (btnFace) btnFace.addEventListener('click', openCheckin);
  if (btnRetry) btnRetry.addEventListener('click', openCheckin);
  if (btnCancel) btnCancel.addEventListener('click', closeCheckin);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov && !ov.hidden) closeCheckin(); });

  /* ---------- ثبت چهره توسط مدیر: چند عکس از چهره، بدون حرکت ---------- */
  var eOv = $('enrOv'), eVid = $('enrVid'), eTitle = $('enrTitle'), eMsg = $('enrMsg'), eStart = $('enrStart'), eClose = $('enrClose');
  var E = null;
  var ENROLL_N = 5, ENROLL_GAP_MS = 500, ENROLL_TIMEOUT_MS = 25000, ENROLL_MIN = 3, ENROLL_SPREAD = 0.6;
  function eSay(t, kind) { if (eMsg) { eMsg.textContent = t; eMsg.className = 'face-msg' + (kind ? ' ' + kind : ''); } }
  function closeEnroll() {
    if (E) { if (E.scan) E.scan.stop(); stopStream(E.stream); }
    if (eVid) eVid.srcObject = null;
    E = null;
    if (eOv) eOv.hidden = true;
  }
  /* بیشترین فاصلهٔ دو نمونه از هم؛ اگر زیاد باشد، عکس‌ها از یک چهره نیستند یا حرکت زیاد بوده */
  function spread(ds) {
    var m = 0;
    for (var i = 0; i < ds.length; i++) for (var j = i + 1; j < ds.length; j++) {
      var t = 0; for (var k = 0; k < ds[i].length; k++) { var x = ds[i][k] - ds[j][k]; t += x * x; }
      t = Math.sqrt(t); if (t > m) m = t;
    }
    return m;
  }
  function finishEnroll(me, ds) {
    if (spread(ds) > ENROLL_SPREAD) {
      eSay('عکس‌ها با هم نمی‌خوانند (احتمالاً حرکت یا چند نفر). جلوی دوربین ثابت بمانید و دوباره ثبت کنید.', 'err');
      if (eStart) eStart.disabled = false;
      me.scan = null;
      return;
    }
    eSay('در حال ذخیره…');
    fetch('/api/face/enroll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ csrf: me.csrf, id: me.id, samples: ds }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok) { eSay('چهره ثبت شد.', 'ok'); setTimeout(function () { location.reload(); }, 900); }
        else { eSay((j && j.message) || 'ذخیره نشد.', 'err'); if (eStart) eStart.disabled = false; me.scan = null; }
      })
      .catch(function () { eSay('خطا در ارتباط با سرور.', 'err'); if (eStart) eStart.disabled = false; me.scan = null; });
  }
  window.faceEnroll = function (id, btn) {
    if (!eOv) return;
    closeEnroll();
    var f = btn.closest('form');
    var nm = (f.querySelector('[name=first_name]').value + ' ' + f.querySelector('[name=last_name]').value).trim();
    var me = { id: id, csrf: f.querySelector('[name=csrf]').value, stream: null, scan: null };
    E = me;
    if (eTitle) eTitle.textContent = 'ثبت چهره: ' + nm;
    eOv.hidden = false;
    if (eStart) { eStart.hidden = true; eStart.disabled = false; }
    eSay('در حال آماده‌سازی دوربین…');
    getCam().then(function (stream) {
      if (E !== me) { stopStream(stream); return; }
      me.stream = stream;
      attachCam(eVid, stream);
      eSay('در حال بارگذاری مدل‌ها… (چند ثانیه)');
      return loadModels().then(function () {
        if (E !== me) return;
        if (eStart) eStart.hidden = false;
        eSay('روی «شروع» بزنید؛ ' + ENROLL_N + ' عکس گرفته می‌شود. جلوی دوربین بمانید.');
      });
    }).catch(function (e) {
      if (E !== me) return;
      eSay(loadMsg(e), 'err');
    });
  };
  if (eStart) eStart.addEventListener('click', function () {
    var me = E;
    if (!me || me.scan) return;
    eStart.disabled = true;
    eSay('در حال گرفتن عکس…', 'ok');
    me.scan = captureRun(eVid, {
      n: ENROLL_N, gapMs: ENROLL_GAP_MS, timeoutMs: ENROLL_TIMEOUT_MS,
      onCount: function (k, n) { if (E === me) eSay('عکس ' + k + ' از ' + n, 'ok'); },
      onNoFace: function () { if (E === me) eSay('چهره‌ای دیده نشد؛ جلوی دوربین بمانید', 'err'); },
      onDone: function (ds) { if (E === me) finishEnroll(me, ds); },
      onTimeout: function (got) {
        if (E !== me) return;
        if (got.length >= ENROLL_MIN) finishEnroll(me, got);
        else { eSay('چهره کافی دیده نشد؛ دوباره تلاش کنید.', 'err'); me.scan = null; eStart.disabled = false; }
      }
    });
  });
  if (eClose) eClose.addEventListener('click', closeEnroll);
})();
`;

function pageIndex(on = false, faceEnabled = false) {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>حضور و غیاب</title>
  <script>${THEME_INIT}</script>
  <link rel="stylesheet" href="/style.css?v=${APP_VERSION}">
${FACE_DEMO ? FACE_STYLE_TAG : ''}
</head>
<body class="public">
  <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
  <main class="card">
    <div class="logo" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
    </div>
    <h1>حضور و غیاب</h1>
    <div class="clock" id="clock">--:--:--</div>
    <div class="date-chip" id="date" dir="auto">&nbsp;</div>

${on ? '' : LEDGER_PUNCH_TOP}
    <div class="code-wrap">
      <input type="text" id="code" class="code" inputmode="numeric" maxlength="5"
             placeholder="•••••" autocomplete="off" autofocus aria-label="شناسه 5 رقمی">
    </div>
    <button id="submit" class="btn">تایید</button>
${faceButton(faceEnabled)}${on ? LEDGER_PUNCH_BTN : ''}
    <p class="hint"><span class="dot in"></span> بار اول ورود &nbsp;&nbsp; <span class="dot out"></span> بار دوم خروج &nbsp;&nbsp; (خروج وسط کار و بازگشت هم ثبت می‌شود)</p>

    <div class="foot">نسخه ${APP_VERSION}</div>
  </main>
  <div id="resultBg" class="result-bg" aria-hidden="true"><div id="result" class="result" role="status" aria-live="polite"></div></div>
${on ? LEDGER_PUNCH_POP : ''}
  ${THEME_BTN}
${FACE_DEMO ? FACE_OVERLAY_MARKUP + FACE_SCRIPT_TAG : ''}
  <script src="/script.js?v=${APP_VERSION}"></script>
  <script>${THEME_JS}</script>
  <script src="/i18n.js?v=${APP_VERSION}"></script>
</body>
</html>`;
}

/* ======================= پنل مدیریت ======================= */
const safeJson = o => JSON.stringify(o)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const SCRIPT_MONEY = String.raw`
/* فیلد مبلغ: هنگام تایپ، از 4 رقم به بالا با کاما جدا می‌شود (ارقام فارسی/عربی هم به انگلیسی تبدیل می‌شوند) */
(function () {
  function norm(v) {
    return v.replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
            .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }
  function fmt(v) {
    v = norm(v).replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    return v.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  document.querySelectorAll('input.money').forEach(function (i) {
    i.addEventListener('input', function () {
      var pos = i.selectionStart == null ? i.value.length : i.selectionStart;
      var digitsBefore = norm(i.value.slice(0, pos)).replace(/\D/g, '').length;
      var f = fmt(i.value);
      i.value = f;
      var p = 0, c = 0;
      while (p < f.length && c < digitsBefore) { if (/\d/.test(f.charAt(p))) c++; p++; }
      try { i.setSelectionRange(p, p); } catch (e) {}
    });
  });
})();
`;

const SCRIPT_USERS = String.raw`
      document.querySelectorAll('input[name=mode]').forEach(function (r) {
        r.addEventListener('change', function () {
          var custom = document.querySelector('input[name=mode]:checked').value === 'custom';
          var f = document.getElementById('customCode');
          f.disabled = !custom; if (custom) f.focus();
        });
      });
      document.querySelectorAll('form.ucard').forEach(function (f) {
        var t = f.querySelector('.uname-txt'), av = f.querySelector('.uavatar');
        var a = f.querySelector('[name=first_name]'), b = f.querySelector('[name=last_name]');
        function sync() {
          t.textContent = (a.value + ' ' + b.value).trim();
          av.textContent = (a.value.trim().charAt(0) + b.value.trim().charAt(0)) || '•';
        }
        a.addEventListener('input', sync); b.addEventListener('input', sync);
      });
      var q = document.getElementById('q');
      if (q) q.addEventListener('input', function () {
        var v = q.value.trim().toLowerCase();
        document.querySelectorAll('form.ucard').forEach(function (f) {
          f.style.display = (!v || f.dataset.s.indexOf(v) > -1) ? '' : 'none';
        });
      });
`;

const SCRIPT_SHIFTS = String.raw`
      function renum() { document.querySelectorAll('.shift-no').forEach(function (e, i) { e.textContent = i + 1; }); }
      function rmShift(b) {
        if (document.querySelectorAll('.shift-row').length < 2) return;
        b.closest('.shift-row').remove(); renum();
      }
      function addShift() {
        var rows = document.querySelectorAll('.shift-row');
        var c = rows[rows.length - 1].cloneNode(true);
        c.querySelectorAll('input').forEach(function (i) { i.value = ''; });
        document.getElementById('shiftRows').appendChild(c); renum();
      }
`;

const LOCK_SVG = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

/** msg = [نوع، متن]؛ نوع: err یا done */
function adminLogin(msg, opts = {}) {
  if (typeof msg === 'string') msg = msg ? ['err', msg] : null;
  return `
  <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
  <main class="card">
    <div class="logo" aria-hidden="true">
      ${LOCK_SVG}
    </div>
    <h1>ورود مدیر</h1>
    <form method="post" style="margin-top:16px">
      <input type="password" name="password" class="field" placeholder="رمز عبور" autofocus>
      <button class="btn">ورود به پنل</button>
    </form>
    ${opts.noOtp ? '' : `<form method="post" style="margin-top:6px">
      <input type="hidden" name="action" value="otp_send">
      <button class="btn-s gray" style="width:100%;margin-top:6px">ورود با کد یکبارمصرف (ارسال به تلگرام)</button>
    </form>`}
    ${msg ? `<div class="result show ${msg[0] === 'ok' || msg[0] === 'done' ? 'done' : 'err'}"><div class="r-icon">${icon(msg[0] === 'err' ? 'x' : 'info', 26)}</div><div class="r-title">${h(msg[1])}</div></div>` : ''}
    <div class="foot">نسخه ${APP_VERSION}</div>
  </main>`;
}

/** فرم ورود با کد یکبارمصرفی که به تلگرام آمده؛ msg = [نوع، متن] */
function adminOtpForm(msg) {
  return `
  <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
  <main class="card">
    <div class="logo" aria-hidden="true">
      ${LOCK_SVG}
    </div>
    <h1>ورود با کد یکبارمصرف</h1>
    <form method="post" style="margin-top:16px">
      <input type="hidden" name="action" value="otp_login">
      <input type="text" name="code" class="field ltr" inputmode="numeric" maxlength="6" placeholder="کد 6 رقمی ارسال‌شده در تلگرام" autocomplete="one-time-code" autofocus>
      <button class="btn">ورود به پنل</button>
    </form>
    <p class="hint" style="margin-top:10px"><a href="/admin">بازگشت به ورود با رمز</a></p>
    ${msg ? `<div class="result show ${msg[0] === 'err' ? 'err' : 'done'}"><div class="r-icon">${icon(msg[0] === 'err' ? 'x' : 'info', 26)}</div><div class="r-title">${h(msg[1])}</div></div>` : ''}
    <div class="foot">نسخه ${APP_VERSION}</div>
  </main>`;
}

function adminTopbar(page) {
  const a = (p, href, label) => `<a href="${href}" class="${page === p ? 'active' : ''}">${label}</a>`;
  return `
  <header class="topbar">
    <div class="brand">
      <div class="mark"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
      پنل مدیریت حضور و غیاب <small>v${APP_VERSION}</small>
    </div>
    <nav class="nav">
      ${a('dashboard', '/admin', 'داشبورد')}
      ${a('users', '/admin?page=users', 'کاربران')}
      ${a('archive', '/admin?page=archive', 'ارشیو')}
      ${a('report', '/admin?page=report', 'گزارش کارکرد')}
      ${a('shifts', '/admin?page=shifts', 'شیفت‌ها')}
      ${a('overtime', '/admin?page=overtime', 'اضافه‌کاری')}
      ${a('penalties', '/admin?page=penalties', 'جریمه‌ها')}
      ${a('exceptions', '/admin?page=exceptions', 'استثناها')}
      ${a('settings', '/admin?page=settings', 'تنظیمات')}
      ${a('telegram', '/admin?page=telegram', 'تلگرام')}
      ${a('backup', '/admin?page=backup', 'پشتیبان‌گیری')}
      ${a('ledger', '/admin?page=ledger', 'جابه‌جایی جنس')}
      <a href="/" target="_blank">صفحه ثبت</a>
      <a href="/admin?logout=1">خروج از پنل</a>
    </nav>
  </header>`;
}

/* ---------- داشبورد ---------- */
async function viewDashboard(X) {
  const today = jalaliToday();
  const sch = await schedule(X);
  const nowT = tehranNow().time;
  const [rows, cnt] = await Promise.all([fetchReport(X, 0, today, today), DB.one(X, 'SELECT COUNT(*) AS c FROM users')]);
  const nUsers = +cnt.c;
  const present = new Set(rows.map(r => r.user_id)).size;
  const inside = rows.filter(r => r.out_time === null).length;
  const dr = dayRule(sch, today);
  const oh = OFFICIAL_HOLIDAYS;
  let html = `
    <div class="page-title"><h1>داشبورد</h1><span>امروز ${h(today)} — این صفحه هر 30 ثانیه خودکار به‌روز می‌شود</span></div>
    ${!sch.configured ? '<div class="flash err" style="animation:none">شیفت کاری هنوز تنظیم نشده. <a href="/admin?page=shifts">تنظیم شیفت‌ها</a></div>' : ''}
    ${dr.holiday ? `<div class="flash ok" style="animation:none">امروز تعطیل است${oh[today] ? ' — ' + h(oh[today][0]) : ''}.
        ${dr.open.length ? 'فقط شیفت ' + shiftLabel(sch, +dr.open[0]) + ' فعال است.' : 'هیچ شیفتی فعال نیست و ثبت ورود انجام نمی‌شود.'}</div>` : ''}
    <div class="stats">
      <div class="stat"><div class="ico i1">${icon('users', 26)}</div><div><b>${nUsers}</b><span>تعداد کاربران</span></div></div>
      <div class="stat"><div class="ico i2">${icon('check', 26)}</div><div><b>${present}</b><span>حاضرین امروز</span></div></div>
      <div class="stat"><div class="ico i3">${icon('hourglass', 26)}</div><div><b>${inside}</b><span>هنوز داخل هستند</span></div></div>
      <div class="stat"><div class="ico i4">${icon('flag', 26)}</div><div><b>${rows.length - inside}</b><span>خروج زده‌اند</span></div></div>
    </div>
    <section class="panel">
      <h2>وضعیت امروز</h2>`;
  if (!rows.length) {
    html += `
        <div class="empty">امروز هنوز کسی ورود نزده است.</div>`;
  } else {
    html += `
        <div class="tbl-wrap"><table class="tbl">
          <tr><th>نام</th><th>نام خانوادگی</th><th>شناسه</th><th>شیفت</th><th>ورود</th><th>خروج</th><th>تاخیر</th><th>وضعیت / مدت</th></tr>`;
    const dashFlags = rowFlags(rows, sch);
    for (const r of rows) {
      const w = workSeconds(r.in_time, r.out_time);
      const lt = sch.configured && dashFlags.get(+r.id)?.first ? rowLateSecs(r, sch) : 0;   // تاخیر فقط برای ورودِ اولِ هر شیفت؛ ورود مجدد بعد از خروج وسط کار تاخیر نیست
      const exU = excUntil(sch, r.user_id, r.work_date, rowSid(r, sch));
      const exBadge = exU > 0 ? ' <span class="badge" title="استثنا">استثنا تا ' + secToTime(exU).slice(0, 5) + '</span>' : '';
      html += `
            <tr>
              <td>${h(r.first_name)}</td><td>${h(r.last_name)}</td><td>${h(r.code)}</td>
              <td>${h(rowShiftLabel(r, sch))}</td>
              <td>${h(r.in_time)}</td>
              <td>${r.out_time ? h(r.out_time) + (r.out_auto ? ' <span class="badge auto" title="ثبت‌شده توسط سیستم">سیستم</span>' : '') : '—'}</td>
              <td>${lt >= 60 ? '<span class="badge late">' + h(durFa(lt)) + '</span>' : '—'}${exBadge}</td>
              <td>${w === null
                ? '<span class="badge warn">داخل — ' + h(fmtHm(workSeconds(r.in_time, nowT) || 0)) + '</span>'
                : '<span class="badge ok">' + h(fmtHm(w)) + '</span>'}</td>
            </tr>`;
    }
    html += `
        </table></div>`;
  }
  html += `
    </section>
    <script>setTimeout(function () { location.reload(); }, 30000);</script>`;
  return html;
}

/* ---------- کاربران ---------- */
/** پیام‌رسان‌های یک پرسنل: در کارت فقط نشان‌های کوچک دیده می‌شوند و تنظیمات در یک مدال باز می‌شود. توکن‌ها هرگز نمایش داده نمی‌شوند. */
function chanBlockHtml(u, c, tgId, st) {
  const on = { tg: c.tg_on === undefined || c.tg_on === null ? true : !!c.tg_on, bale: c.bale_on === 1, rubika: c.rubika_on === 1, sms: c.sms_on === 1 };
  const pill = (k, label, color) => `<span class="chn-pill${on[k] ? ' on' : ''}" style="--c:${color}"><i></i>${label}</span>`;
  const pills = pill('tg', 'تلگرام', '#229ED9') + pill('bale', 'بله', '#00A884') + pill('rubika', 'روبیکا', '#F04E7A') + pill('sms', 'پیامک', '#7C3AED');
  const row = (name, checked, label, color, field, hint = '', warn = false) => `
          <div class="chn-row">
            <label class="tgx-sw"><input type="checkbox" name="${name}" value="1" ${checked ? 'checked' : ''}><span class="tgx-knob"></span></label>
            <span class="chn-name"><i class="tgx-dot" style="background:${color}"></i>${label}</span>
            <div class="chn-field">${field}${hint ? `<small class="chn-hint${warn ? ' warn' : ''}">${hint}</small>` : ''}</div>
          </div>`;
  // راهنمای زیر هر فیلد: اگر کانال روی سرور وصل نیست یا توکنش تنظیم نشده، همان را نشان می‌دهد
  const chanHint = (info, id, emptyText) => (info.state === 'off' || info.state === 'err')
    ? [info.state === 'off' ? 'توکن این پیام‌رسان روی سرور تنظیم نشده' : info.detail, true]
    : [id ? '' : emptyText, false];
  const [bH, bW] = chanHint(st.bale, c.bale, 'خالی؛ یک پیام به ربات بدهید تا شناسه‌اش برایتان بیاید');
  const [rH, rW] = chanHint(st.rubika, c.rubika, 'خالی؛ یک پیام به ربات بدهید تا شناسه‌اش برایتان بیاید');
  const tgHint = tgId ? [st.tg.state === 'ok' ? '' : 'توکن تلگرام روی سرور تنظیم نشده', st.tg.state !== 'ok'] : ['بدون شناسه پیامی نمی‌رود', false];
  const smsHint = u.phone ? [] : ['شمارهٔ موبایل را وارد کنید', true];
  const initials = ((u.first_name || '').trim().charAt(0) + (u.last_name || '').trim().charAt(0)) || '•';
  return `
          <div class="chn-bar">${pills}<button type="button" class="btn-s gray auto" onclick="this.closest('.ucard').querySelector('dialog').showModal()">پیام‌رسان‌ها</button></div>
          <dialog class="chn-dlg" aria-label="پیام‌رسان‌های ${h(u.first_name)} ${h(u.last_name)}">
            <div class="chn-dlg-head">
              <span class="uavatar">${h(initials)}</span>
              <div><b>پیام‌رسان‌های این پرسنل</b><small>${h(u.first_name)} ${h(u.last_name)}</small></div>
            </div>
            <div class="chn-dlg-body">${row('tg_on', on.tg, 'تلگرام', '#229ED9',
              `<input class="field ltr" name="tg" value="${h(tgId)}" inputmode="numeric" maxlength="20" placeholder="شناسهٔ چت تلگرام">`, tgHint[0], tgHint[1])}${row('bale_on', on.bale, 'بله', '#00A884',
              `<input class="field ltr" name="bale" value="${h(c.bale ?? '')}" inputmode="numeric" maxlength="20" placeholder="شناسهٔ چت بله">`, bH, bW)}${row('rubika_on', on.rubika, 'روبیکا', '#F04E7A',
              `<input class="field ltr" name="rubika" value="${h(c.rubika ?? '')}" maxlength="64" placeholder="شناسهٔ چت روبیکا">`, rH, rW)}${row('sms_on', on.sms, 'پیامک', '#7C3AED',
              `<input class="field ltr" name="phone" value="${h(u.phone || '')}" maxlength="20" inputmode="tel" placeholder="شمارهٔ موبایل 09…">`, smsHint[0], smsHint[1])}
            </div>
            <div class="chn-dlg-foot">
              <button type="button" class="btn-s" onclick="this.closest('dialog').close()">بستن</button>
              <small>تغییرات با دکمهٔ «ذخیره» همین کارت ثبت می‌شود.</small>
            </div>
          </dialog>`;
}

/** خانهٔ جریمه در جدول‌ها: کارآموز مبلغ صفر دارد و مبلغ «اگر کارآموز نبود» کنارش دیده می‌شود */
function fineCellHtml(s) {
  if (s.trainee) return '<span style="color:var(--muted,#888);font-size:12px">کارآموز' + (s.shadow > 0 ? ' · اگر نبود: ' + h(money(s.shadow)) : '') + '</span>';
  return s.fine > 0 ? h(money(s.fine)) : '—';
}
async function viewUsers(X) {
  const sch = await schedule(X);
  const tdy = jalaliToday();
  const faceSet = FACE_DEMO ? new Set((await DB.all(X, 'SELECT user_id FROM face_profiles')).map(r => +r.user_id)) : new Set();
  const [users, absM] = await Promise.all([
    DB.all(X, 'SELECT * FROM users ORDER BY id DESC'),
    sch.configured ? absenceReport(X, tdy.slice(0, 8) + '01', tdy) : Promise.resolve({}),
  ]);
  const tgMap = new Map((await DB.all(X, 'SELECT user_id, chat_id FROM tg_users')).map(r => [+r.user_id, String(r.chat_id)]));
  const chMap = new Map((await DB.all(X, 'SELECT * FROM user_channels')).map(r => [+r.user_id, r]));
  const chSet = await loadSettings(X);
  const chSt = { tg: { state: tgReady(X.env) ? 'ok' : 'off' }, bale: chanStatusInfo(X.env, chSet, 'bale'), rubika: chanStatusInfo(X.env, chSet, 'rubika') };
  const archN = (await DB.one(X, 'SELECT COUNT(*) AS c FROM users_archive')).c;
  let html = `
    <style>${CHAN_CSS}</style>
    <div class="page-title"><h1>کاربران و شناسه‌ها</h1><span>${users.length} کاربر — «غیبت این ماه» = کسری ساعت کاری ماه جاری</span></div>

    <section class="panel">
      <h2>افزودن کاربر جدید</h2>
      <form method="post" class="uadd">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="add_user">
        <div class="ufields">
          <label class="uf"><span>نام *</span><input class="field" name="first_name" required></label>
          <label class="uf"><span>نام خانوادگی *</span><input class="field" name="last_name" required></label>
          <label class="uf"><span>موبایل (اختیاری)</span><input class="field ltr" name="phone" maxlength="20" inputmode="tel" placeholder="09…"></label>
        </div>
        <div class="uadd-bar">
          <span class="uf-label">شناسه:</span>
          <label class="radio auto"><input type="radio" name="mode" value="random" checked> شناسه تصادفی</label>
          <label class="radio auto"><input type="radio" name="mode" value="custom"> شناسه دلخواه</label>
          <input class="field ltr" id="customCode" name="code" maxlength="5" inputmode="numeric" placeholder="۵ رقم" disabled>
          <button class="btn-s auto" style="margin-inline-start:auto">ثبت کاربر</button>
        </div>
      </form>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>لیست کاربران</h2>
        ${FACE_DEMO && faceSet.size ? `<form method="post" class="face-wipe" onsubmit="return confirm('همهٔ چهره‌های ثبت‌شده پاک شود؟')"><input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="face_wipe"><button class="btn-s red">پاک کردن همهٔ چهره‌ها (${faceSet.size})</button></form>` : ''}
        <a class="btn-s gray" href="/admin?page=archive">ارشیو (${+archN || 0})</a>
        <input class="field" id="q" placeholder="جستجو نام یا شناسه…" style="max-width:240px">
      </div>`;
  if (!users.length) {
    html += `
        <div class="empty">هنوز کاربری ثبت نشده است.</div>`;
  } else {
    html += `
      <div class="ulist">`;
    for (const u of users) {
      const ab = +(absM[+u.id]?.absent || 0);
      const ini = ((u.first_name || '').trim().charAt(0) + (u.last_name || '').trim().charAt(0)) || '•';
      const fullName = ((u.first_name || '') + ' ' + (u.last_name || '')).trim();
      const chanHtml = chanBlockHtml(u, chMap.get(+u.id) || {}, tgMap.get(+u.id) || '', chSt);
      html += `
          <form method="post" class="ucard" data-s="${h((u.first_name + ' ' + u.last_name + ' ' + u.code).toLowerCase())}">
            <input type="hidden" name="csrf" value="${h(X.csrf)}">
            <input type="hidden" name="action" value="update_user">
            <input type="hidden" name="id" value="${+u.id}">
            <input type="hidden" name="purge" value="0">
            <div class="ucard-head">
              <div class="uavatar">${h(ini)}</div>
              <div class="uname"><span class="uname-txt">${h(fullName)}</span><small>شناسهٔ ${h(u.code)}</small>${+u.trainee ? ' <span class="badge ok">کارآموز</span>' : ''}</div>
              <div class="uabs"><span>غیبت این ماه</span>${sch.configured ? `<span class="badge ${ab > 0 ? 'warn' : 'ok'}">${h(fmtHm(ab))} ساعت</span>` : '<span>—</span>'}</div>
            </div>
            <div class="ufields">
              <label class="uf"><span>نام</span><input class="field" name="first_name" value="${h(u.first_name)}" required></label>
              <label class="uf"><span>نام خانوادگی</span><input class="field" name="last_name" value="${h(u.last_name)}" required></label>
              <label class="uf"><span>شناسهٔ ۵ رقمی</span><input class="field ltr" name="code" value="${h(u.code)}" maxlength="5" inputmode="numeric"></label>
            </div>
            ${chanHtml}
            <div class="ucard-bar">
              <button class="btn-s" name="do" value="save">ذخیره</button>
              <button class="btn-s ${+u.trainee ? 'green' : 'gray'}" name="do" value="${+u.trainee ? 'trainee_off' : 'trainee_on'}" formnovalidate>${+u.trainee ? 'کارآموز: روشن (خاموش کردن)' : 'کارآموز: خاموش (روشن کردن)'}</button>
              <button class="btn-s gray" name="do" value="random" onclick="return confirm('یک شناسه تصادفی جدید جایگزین شود؟')">شناسه تصادفی</button>
              <a class="btn-s green" href="/admin?page=report&user=${+u.id}">گزارش</a>
              ${FACE_DEMO && !faceOn(X.env) ? `<button type="button" class="btn-s gray" disabled aria-disabled="true" title="اشتراک شما این بخش را شامل نمی‌شود" style="opacity:.5;cursor:not-allowed">${faceSet.has(+u.id) ? 'بازثبت چهره' : 'ثبت چهره'} <span style="font-size:11px">(به‌زودی)</span></button>${faceSet.has(+u.id) ? '<button class="btn-s gray" name="do" value="face_del" onclick="return confirm(\'چهرهٔ این پرسنل حذف شود؟\')">حذف چهره</button>' : ''}` : ''}
              ${FACE_DEMO && faceOn(X.env) ? `<button type="button" class="btn-s green" onclick="faceEnroll(${+u.id}, this)">${faceSet.has(+u.id) ? 'بازثبت چهره' : 'ثبت چهره'}</button>${faceSet.has(+u.id) ? '<button class="btn-s gray" name="do" value="face_del" onclick="return confirm(\'چهرهٔ این پرسنل حذف شود؟\')">حذف چهره</button>' : ''}` : ''}
              <a class="btn-s red ucard-del" href="/admin?page=userdel&id=${+u.id}" title="حذف یا انتقال به ارشیو">${icon('trash', 15)} حذف</a>
            </div>
          </form>`;
    }
    html += `
      </div>`;
  }
  html += `
    </section>

    ${FACE_DEMO ? FACE_ENROLL_MARKUP : ''}
    <script>${SCRIPT_USERS}</script>`;
  return html;
}

/* ---------- گزارش کارکرد ---------- */
async function viewReport(X) {
  const sp = X.url.searchParams;
  const uid = parseInt(sp.get('user') || '0', 10) || 0;
  const from = normJdate(sp.get('from') || '');
  const to = normJdate(sp.get('to') || '');
  const showDetail = sp.get('detail') === '1';

  let sqlO = 'SELECT user_id, SUM(hours_count) AS h FROM overtime WHERE 1=1'; const pO = [];
  if (uid > 0) { sqlO += ' AND user_id = ?'; pO.push(uid); }
  if (from !== '') { sqlO += ' AND work_date >= ?'; pO.push(from); }
  if (to !== '') { sqlO += ' AND work_date <= ?'; pO.push(to); }
  const [users, rows, ovRows] = await Promise.all([
    DB.all(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name'),
    fetchReport(X, uid, from, to),
    DB.all(X, sqlO + ' GROUP BY user_id', ...pO),
  ]);
  const sch = await schedule(X);
  const summary = await buildSummary(X, rows, uid, from, to, sch.configured);
  const fineRules = await penaltyActive(X);
  const fineOn = fineRules.length > 0;
  const flags = rowFlags(rows, sch);
  const exits = midExits(rows, sch);
  const monthlyX = fineOn ? fineMonthlyHtml(await fineByMonth(X, from, to), uid) : '';
  const debtV = fineOn ? await unsettledMap(X) : new Map();   // مانده بدهی کل تا امروز؛ همان عددی که در پیام‌ها می‌آید
  const midTot = midExitTotals(exits);
  let fineTotal = 0; for (const s0 of summary) fineTotal += +(s0.fine || 0);

  const ovTot = {};
  for (const o of ovRows) ovTot[+o.user_id] = +o.h;
  const qs = 'user=' + uid + '&from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to);
  const r2 = v => Math.round((+v || 0) * 100) / 100;

  let html = `
    <div class="page-title"><h1>گزارش کارکرد</h1><span>تحلیل حضور و غیاب</span></div>

    <div class="panel">
      <h2>فیلتر</h2>
      <form method="get" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr));gap:12px;align-items:end">
        <input type="hidden" name="page" value="report">
        <div>
          <label class="lbl">کاربر</label>
          <select name="user" class="field">
            <option value="0">همه</option>
            ${users.map(u => `<option value="${+u.id}" ${uid === +u.id ? 'selected' : ''}>${h(u.first_name + ' ' + u.last_name)}</option>`).join('\n            ')}
          </select>
        </div>
        <div><label class="lbl">از تاریخ</label><input type="text" name="from" class="field ltr jdate" placeholder="1405/08/01" value="${h(from)}"></div>
        <div><label class="lbl">تا تاریخ</label><input type="text" name="to" class="field ltr jdate" placeholder="1405/08/30" value="${h(to)}"></div>
        <button class="btn-s">اعمال فیلتر</button>
        <a href="/admin?page=report" class="btn-s gray" style="text-align:center">بازنشانی</a>
      </form>
    </div>

    <script src="/calendar.js?v=${APP_VERSION}"></script>
    <script src="/datepicker.js?v=${APP_VERSION}"></script>`;

  if (!summary.length) {
    html += `
      <div class="panel"><div class="empty">رکوردی یافت نشد.</div></div>`;
    return html;
  }

  html += `
      <div class="panel">
        <div class="panel-head">
          <h2>خلاصه</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a href="/admin?page=report&${qs}&detail=${showDetail ? '0' : '1'}" class="btn-s ${showDetail ? 'green' : 'gray'}">جزئیات</a>
            <a href="/export?${qs}" class="btn-s green">دانلود اکسل</a>
          </div>
        </div>
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr>
              <th>نام</th><th>شناسه</th><th>روز حضور</th><th>جمع کارکرد</th>
              ${sch.configured ? '<th>غیبت</th><th>تاخیر کل</th>' : ''}
              <th>اضافه‌کاری</th>${fineOn ? '<th>جریمه کل (تومان)</th>' : ''}<th>خروج وسط کار</th><th>بدون خروج</th><th>خروج خودکار (سیستم)</th>
            </tr></thead>
            <tbody>`;
  for (const s of summary) {
    const tip = s.fine_items.map(x => x[0] + ': ' + money(x[1])).join(' | ');
    const mt = midTot[+s.uid] || null;
    html += `
                <tr>
                  <td><strong>${h(s.first + ' ' + s.last)}</strong></td>
                  <td>${h(s.code)}</td>
                  <td>${+s.days}</td>
                  <td>${h(fmtHm(s.secs))}</td>
                  ${sch.configured ? `<td style="color:var(--warn)">${h(fmtHm(s.absent))} (${+s.absent_days} روز)</td>
                    <td>${h(fmtHm(s.late))} (${+s.late_days} روز)</td>` : ''}
                  <td style="color:var(--ok)">${r2(ovTot[+s.uid] || 0)} ساعت</td>
                  ${fineOn ? `<td class="fine" title="${h(tip)}">${fineCellHtml(s)}</td>` : ''}
                  <td>${mt ? +mt.n + ' بار (' + h(fmtHm(+mt.secs)) + ')' : '—'}</td>
                  <td>${+s.open}</td>
                  <td style="${+s.auto > 0 ? 'color:var(--warn);font-weight:bold' : 'color:var(--muted)'}">${+s.auto} بار</td>
                </tr>`;
  }
  html += `
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <h2>جریمه‌ها</h2>
          <span class="note" style="margin:0">مبلغ‌ها به تومان — زیر هر مبلغ، مقدار تاخیر/غیبت که جریمه روی آن حساب شده نوشته شده است</span>
        </div>`;
  if (!fineRules.length) {
    html += `
          <div class="empty">هنوز قانون جریمه‌ای فعال نیست. از صفحهٔ <a href="/admin?page=penalties">جریمه‌ها</a> یک قانون اضافه کنید؛ به محض افزودن در همین‌جا اعمال می‌شود.</div>`;
  } else {
    html += `
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr>
              <th>نام</th><th>شناسه</th>
              ${fineRules.map(ru => `<th>${h(penaltyLabel(ru))}<br><small style="font-weight:normal;color:var(--muted)">${h(money(ru.amount))} تومان / ${h(PENALTY_UNITS[ru.type])}</small></th>`).join('')}
              <th>جمع جریمهٔ بازه (شامل تسویه‌شده)</th><th>مانده بدهی کل تا امروز</th>
            </tr></thead>
            <tbody>`;
    for (const s of summary) {
      html += `
                <tr>
                  <td><strong>${h(s.first + ' ' + s.last)}</strong></td>
                  <td>${h(s.code)}</td>
                  ${fineRules.map(ru => {
                    const fm = s.fine_map[ru.id] || { amt: 0, qty: '' };
                    return `<td>
                      ${fm.amt > 0 ? `<span class="fine">${h(money(fm.amt))}</span><br><small style="color:var(--muted)">${h(fm.qty)}</small>` : '—'}
                    </td>`;
                  }).join('')}
                  <td class="fine">${fineCellHtml(s)}</td>
                  <td class="fine">${h(money(debtV.get(+s.uid) || 0))}</td>
                </tr>`;
    }
    html += `
              <tr>
                <td colspan="${2 + fineRules.length}"><strong>جمع کل</strong></td>
                <td class="fine">${h(money(fineTotal))}</td>
                <td class="fine">${h(money(summary.reduce((a, s) => a + (debtV.get(+s.uid) || 0), 0)))}</td>
              </tr>
            </tbody>
          </table>
        </div>`;
  }
  html += `
      </div>

      ${monthlyX ? '<div class="panel"><div class="panel-head"><h2>جریمه به تفکیک ماه</h2></div>' + monthlyX + '</div>' : ''}
      <div class="panel">
        <div class="panel-head">
          <h2>خروج‌های وسط کار</h2>
          <span class="note" style="margin:0">هر بار که کسی وسط شیفت خروج زده؛ ساعت خروج، ساعت بازگشت و مدتی که نبوده</span>
        </div>`;
  if (!exits.length) {
    html += `
          <div class="empty">در این بازه خروج وسط کاری ثبت نشده است.</div>`;
  } else {
    html += `
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr><th>نام</th><th>تاریخ</th><th>شیفت</th><th>ساعت خروج</th><th>ساعت بازگشت</th><th>مدت نبودن</th><th>وضعیت</th><th>دلیل خروج</th><th>تأیید مدیر</th></tr></thead>
            <tbody>
              ${exits.map(e => `<tr>
                  <td><strong>${h(e.first + ' ' + e.last)}</strong></td>
                  <td>${h(e.date)}</td>
                  <td>${h(e.shift)}</td>
                  <td>${h(e.from.slice(0, 5))}</td>
                  <td>${h(e.to.slice(0, 5))}</td>
                  <td style="color:var(--warn)">${h(fmtHm(+e.secs))}</td>
                  <td><span class="badge ${e.returned ? '' : 'warn'}">${e.returned ? 'برگشت' : 'بدون بازگشت (تا پایان شیفت)'}</span>${e.exc ? ' <span class="badge">🔖 استثنا</span>' : ''}</td>
                  <td>${e.reason ? h(e.reason) : '<span class="note" style="margin:0">—</span>'}</td>
                  <td>${e.reason ? '<form method="post" style="display:inline"><input type="hidden" name="csrf" value="' + h(X.csrf) + '"><input type="hidden" name="action" value="mid_reason"><input type="hidden" name="id" value="' + e.id + '"><input type="hidden" name="do" value="' + (e.ok ? 'off' : 'on') + '"><input type="hidden" name="back" value="report&' + h(qs) + '"><button class="btn-s ' + (e.ok ? 'green' : 'gray') + '" formnovalidate>' + (e.ok ? 'تأییدشده (لغو)' : 'تأیید دلیل: بخشیدن جریمه') + '</button></form>' : ''}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
  }
  html += `
      </div>`;

  if (showDetail && rows.length) {
    html += `
        <div class="panel">
          <h2>جزئیات</h2>
          <div class="tbl-wrap">
            <table class="tbl">
              <thead><tr><th>نام</th><th>تاریخ</th><th>شیفت</th><th>ورود</th><th>خروج</th><th>مدت</th>${fineOn ? '<th>جریمه (تومان)</th>' : ''}<th>توضیح</th></tr></thead>
              <tbody>
                ${rows.map(r => {
                  const w = workSeconds(r.in_time, r.out_time);
                  const rf = fineOn ? rowFine(r, sch, fineRules, flags) : 0;
                  return `<tr>
                    <td>${h(r.first_name + ' ' + r.last_name)}</td>
                    <td>${h(r.work_date)}</td>
                    <td>${h(rowShiftLabel(r, sch))}</td>
                    <td>${h(r.in_time)}</td>
                    <td>${h(r.out_time ?? '—')}</td>
                    <td>${w === null ? 'ثبت نشده' : h(fmtHm(w))}</td>
                    ${fineOn ? `<td class="fine">${rf > 0 ? h(money(rf)) : '—'}</td>` : ''}
                    <td><span class="badge ${r.out_auto ? 'warn' : ''}">${r.out_auto ? 'خروج خودکار' : 'دستی'}</span></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
  }
  return html;
}

/* ---------- شیفت‌ها ---------- */
async function viewShifts(X) {
  const sch = await schedule(X);
  const list = sch.shifts.length ? sch.shifts : [{ start: '09:00', end: '14:00' }];
  return `
    <div class="page-title"><h1>شیفت‌ها</h1><span>برای همه کارمندان یکسان است</span></div>
    <form method="post" class="panel">
      <input type="hidden" name="csrf" value="${h(X.csrf)}">
      <input type="hidden" name="action" value="save_shifts">
      <h2>ساعت شروع و پایان هر شیفت</h2>
      <div id="shiftRows">
        ${list.map((sh, i) => `<div class="row shift-row">
            <input type="hidden" name="shift_id[]" value="${h(sh.id ?? '')}">
            <span class="auto shift-no">${i + 1}</span>
            <div><label class="lbl">نام شیفت (اختیاری)</label><input class="field" type="text" name="shift_name[]" maxlength="40" placeholder="مثلاً بعدازظهر" value="${h(sh.name ?? '')}"></div>
            <div><label class="lbl">شروع</label><input class="field ltr tpick" type="text" inputmode="numeric" maxlength="5" placeholder="--:--" autocomplete="off" name="shift_start[]" value="${h(sh.start)}" required></div>
            <div><label class="lbl">پایان</label><input class="field ltr tpick" type="text" inputmode="numeric" maxlength="5" placeholder="--:--" autocomplete="off" name="shift_end[]" value="${h(sh.end)}" required></div>
            <button type="button" class="btn-s gray auto" onclick="rmShift(this)">حذف</button>
          </div>`).join('\n        ')}
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn-s gray" onclick="addShift()">+ افزودن شیفت</button>
        <button class="btn-s">ذخیره شیفت‌ها</button>
      </div>
      <p class="note">توجه: شیفت‌ها بر اساس ساعت شروع مرتب و به ترتیب از ۱ شماره‌گذاری می‌شوند؛ نام شیفت اختیاری است و کنار شماره نمایش داده می‌شود. هر ورود/خروج، ساعت شروع و پایان شیفتِ خودش را همراه خودش ذخیره دارد؛ پس با تغییر یا حذف شیفت‌ها، رکوردهای قبلی همچنان ساعت درست شیفتشان را نشان می‌دهند (اگر آن شیفت دیگر در لیست نباشد، با برچسب «(قدیمی)» نمایش داده می‌شود).</p>
    </form>
    <script src="/timepicker.js?v=${APP_VERSION}"></script>
    <script>${SCRIPT_SHIFTS}</script>`;
}

/* ---------- اضافه‌کاری ---------- */
async function viewOvertime(X) {
  const [users, ovs] = await Promise.all([
    DB.all(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name'),
    DB.all(X, `SELECT o.id, o.work_date, o.hours_count, o.notes, u.first_name, u.last_name
                        FROM overtime o LEFT JOIN users u ON u.id = o.user_id
                        ORDER BY o.work_date DESC, o.id DESC LIMIT 200`),
  ]);
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  let html = `
    <div class="page-title"><h1>اضافه‌کاری</h1><span>ثبت دستی ساعت اضافه‌کاری</span></div>
    <script src="/calendar.js?v=${APP_VERSION}"></script>
    <script src="/datepicker.js?v=${APP_VERSION}"></script>
    <section class="panel">
      <h2>ثبت اضافه‌کاری</h2>
      <form method="post">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="add_overtime">
        <div class="row">
          <select name="user_id" class="field" required>
            <option value="">انتخاب کاربر…</option>
            ${users.map(u => `<option value="${+u.id}">${h(u.first_name + ' ' + u.last_name)}</option>`).join('')}
          </select>
          <input class="field ltr jdate" name="date" placeholder="1405/08/01" value="${h(jalaliToday())}" required>
          <input class="field ltr" name="hours" placeholder="ساعت (مثلا 2.5)" required>
        </div>
        <div class="row">
          <input class="field" name="note" placeholder="توضیح (اختیاری)" maxlength="255">
          <button class="btn-s auto">ثبت</button>
        </div>
      </form>
    </section>
    <section class="panel">
      <h2>آخرین اضافه‌کاری‌ها</h2>`;
  if (!ovs.length) {
    html += `<div class="empty">موردی ثبت نشده است.</div>`;
  } else {
    html += `
        <div class="tbl-wrap"><table class="tbl">
          <tr><th>نام</th><th>تاریخ</th><th>ساعت</th><th>توضیح</th><th></th></tr>
          ${ovs.map(o => `<tr>
              <td>${h(((o.first_name ?? '') + ' ' + (o.last_name ?? '')).trim())}</td>
              <td>${h(o.work_date)}</td>
              <td>${h(r2(o.hours_count))}</td>
              <td>${h(o.notes ?? '')}</td>
              <td>
                <form method="post" onsubmit="return confirm('حذف شود؟')" style="margin:0">
                  <input type="hidden" name="csrf" value="${h(X.csrf)}">
                  <input type="hidden" name="action" value="del_overtime">
                  <input type="hidden" name="id" value="${+o.id}">
                  <button class="btn-s gray">حذف</button>
                </form>
              </td>
            </tr>`).join('')}
        </table></div>`;
  }
  html += `
    </section>`;
  return html;
}

/* ---------- جریمه‌ها ---------- */
async function viewPenalties(X) {
  const rules = await penaltyRulesAll(X);
  const typeOpts = sel => Object.entries(PENALTY_TYPES).map(([k, v]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${h(v)}</option>`).join('');
  let html = `
    <div class="page-title"><h1>سیاست جریمه</h1><span>مبلغ‌ها به تومان — قوانین مستقل از هم‌اند و هر کدام قابل ویرایش و حذف است</span></div>
    <script src="/datepicker.js?v=${APP_VERSION}"></script>

    <section class="panel">
      <h2>افزودن قانون جدید</h2>
      <form method="post">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="penalty_save">
        <input type="hidden" name="id" value="">
        <div class="prow phead"><div>عنوان</div><div>نوع</div><div>مبلغ (تومان)</div><div></div></div>
        <div class="prow" style="border-top:0">
          <input class="field" name="name" placeholder="مثلا: جریمه تاخیر">
          <select class="field" name="type">${typeOpts('late')}</select>
          <input class="field ltr money" name="amount" inputmode="numeric" placeholder="20,000" autocomplete="off" required>
          <button class="btn-s">افزودن</button>
        </div>
      </form>
      <p class="note">مثال: «تاخیر ورود» با مبلغ 20000 یعنی به‌ازای هر دقیقه تاخیر 20,000 تومان جریمه می‌شود. بعد از افزودن، قانون فوراً در گزارش و اکسل اعمال می‌شود.</p>
    </section>

    <section class="panel">
      <h2>قوانین ثبت‌شده</h2>`;
  if (!rules.length) {
    html += `<div class="empty">قانونی ثبت نشده است.</div>`;
  } else {
    html += `
        <div class="prow phead"><div>عنوان</div><div>نوع</div><div>مبلغ (تومان)</div><div></div></div>
        ${rules.map(r => `<form method="post" class="prow" onsubmit="return true">
            <input type="hidden" name="csrf" value="${h(X.csrf)}">
            <input type="hidden" name="action" value="penalty_save">
            <input type="hidden" name="id" value="${h(r.id)}">
            <input class="field" name="name" value="${h(r.name)}">
            <select class="field" name="type">${typeOpts(r.type)}</select>
            <input class="field ltr money" name="amount" inputmode="numeric" autocomplete="off" value="${h(money(+r.amount))}">
            <div class="acts">
              <button class="btn-s">ذخیره</button>
              <button class="btn-s red" type="submit" formaction="/admin?page=penalties" name="action" value="penalty_delete" onclick="return confirm('این قانون جریمه حذف شود؟')">${icon('trash', 15)}</button>
            </div>
          </form>`).join('')}`;
  }
  html += `
    </section>`;
  // ---- تسویه با حقوق (بازه‌ای) و تاریخچه ----
  {
    const qp = X.url.searchParams;
    const today = jalaliToday();
    const fromQ = normJdate(qp.get('sfrom') || '') || today.slice(0, 8) + '01';
    const toQ = normJdate(qp.get('sto') || '') || today;
    let warn = '';
    if (fromQ > toQ) warn = 'تاریخ شروع باید قبل از تاریخ پایان باشد.';
    else if (toQ > today) warn = 'تاریخ پایان نمی‌تواند بعد از امروز باشد.';
    else if (jalaliRangeDays(fromQ, toQ).length > FINE_MAX_DAYS) warn = 'بازه بیشتر از ' + FINE_MAX_DAYS + ' روز است؛ بازه را کوچک‌تر کنید.';
    const out = warn ? { people: [], total: 0 } : await fineRangeOutstanding(X, fromQ, toQ);
    const monthlyTbl = warn ? '' : fineMonthlyHtml(await fineByMonth(X, fromQ, toQ));
    // مانده بدهی کل تا امروز برای همه: همان عددی که در پیام‌های ورود و گزارش می‌آید (بدون وابستگی به بازهٔ انتخابی)
    const debtPen = await unsettledMap(X);
    const debtPenList = (await DB.all(X, 'SELECT id, first_name, last_name, code FROM users'))
      .map(u => ({ n: u.first_name + ' ' + u.last_name, c: u.code, v: debtPen.get(+u.id) || 0 }))
      .filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const debtPenTbl = debtPenList.length
      ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>نام</th><th>شناسه</th><th>مانده بدهی کل تا امروز (تومان)</th></tr></thead><tbody>' + debtPenList.map(x => '<tr><td>' + h(x.n) + '</td><td>' + h(x.c) + '</td><td class="fine">' + h(money(x.v)) + '</td></tr>').join('') + '<tr><td colspan="2"><strong>جمع کل</strong></td><td class="fine">' + h(money(debtPenList.reduce((a, x) => a + x.v, 0))) + '</td></tr></tbody></table></div>'
      : '<div class="empty">هیچ مانده بدهی‌ای تا امروز وجود ندارد.</div>';

    // متن کوتاه در ردیف: «۰۳/۰۸ · خروج خودکار · ش۱ · ۵٬۰۰۰». جزئیات کامل در پنجره با جمع کل.
    const shortDate = d => (d ? String(d).slice(5) : '');
    const shortShift = s => { const m = /^ش(\d+)/.exec(s || ''); return m ? 'ش' + m[1] : ''; };
    const fmtItem = it => [
      shortDate(it.d),
      it.label,
      shortShift(it.shift),
      it.amount != null ? money(it.amount) : '',
    ].filter(Boolean).map(h).join(' · ');
    const modals = [];
    let mid = 0;
    const itemsCell = (items, key, who) => {
      if (!items.length) return '—';
      if (items.length === 1) return '<div class="fine-cell"><span class="fine-one">' + fmtItem(items[0]) + '</span></div>';
      const id = 'fm' + (++mid) + '_' + key;
      const sum = items.reduce((a, it) => a + (+it.amount || 0), 0);
      modals.push('<div class="fine-modal" id="' + id + '" hidden role="dialog" aria-modal="true" aria-label="جریمه‌ها">'
        + '<div class="fine-box"><div class="fine-head"><b>جریمه‌های ' + h(who || '') + '</b><button type="button" class="fine-x" data-fine-close aria-label="بستن">×</button></div>'
        + '<table class="fine-table"><thead><tr><th>ردیف</th><th>تاریخ</th><th>دلیل</th><th>شیفت</th><th>مقدار</th><th>مبلغ (تومان)</th></tr></thead><tbody>'
        + items.map((it, n) => '<tr><td>' + (n + 1) + '</td><td>' + h(it.d ? tgDate(it.d) : '—') + '</td><td>' + h(it.label) + '</td><td>' + h(it.shift || '—') + '</td><td>' + h(it.qty || '—') + '</td><td class="ltr money">' + (it.amount != null ? money(it.amount) : '—') + '</td></tr>').join('')
        + '</tbody><tfoot><tr><td colspan="5"><b>جمع</b></td><td class="ltr money"><b>' + money(sum) + '</b></td></tr></tfoot></table></div></div>');
      return '<div class="fine-cell"><span class="fine-one">' + fmtItem(items[0]) + '</span><button type="button" class="fine-more" data-fine-open="' + id + '">+' + (items.length - 1) + ' مورد</button></div>';
    };

    html += `
    <style>
      .fine-cell { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .fine-one { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; font-size: 13px; }
      .fine-more { flex: none; font: inherit; font-size: 12px; padding: 2px 10px; border-radius: 99px; border: 1px solid var(--line, #d1d5db); background: transparent; color: var(--c1); cursor: pointer; }
      .fine-more:hover { background: var(--soft, #f3f4f6); }
      .fine-modal { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 100; }
      .fine-modal[hidden] { display: none; }
      .fine-box { background: var(--surface); color: var(--text); border-radius: 14px; padding: 16px; max-width: 580px; width: 100%; max-height: 80vh; overflow: auto; box-shadow: 0 10px 30px rgba(0,0,0,.25); }
      .fine-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
      .fine-x { border: 0; background: transparent; font-size: 22px; line-height: 1; cursor: pointer; color: inherit; }
      .fine-table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .fine-table th, .fine-table td { padding: 7px 6px; border-bottom: 1px solid var(--line, #e5e7eb); text-align: right; }
      .fine-table th { color: var(--muted, #6b7280); font-weight: 600; }
      .fine-hist { margin-bottom: 6px; }
      .fine-hist > summary { cursor: pointer; padding: 8px 0; }
      .fine-tbl .prow { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 2.4fr) minmax(0, .2fr); }
      .fine-amt { text-align: right; direction: ltr; font-variant-numeric: tabular-nums; }
      .fine-amt-h { text-align: right; }
      .fine-total { border-top: 2px solid var(--line, #e5e7eb); }
      .fine-tbl .fine-cell { justify-content: flex-end; }
      .fine-tbl .prow.phead > div:nth-child(3) { text-align: left; }
      @media (max-width: 760px) { .fine-tbl .prow { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
    </style>
    <section class="panel">
      <h2>تسویه با حقوق</h2>
      <p class="note">بازه‌ای را انتخاب کنید. «مشاهدهٔ مانده» فقط نشان می‌دهد چه چیزی تسویه می‌شود؛ با «تسویه این بازه» جریمه‌ها ثبت و صاف می‌شوند.</p>
      <form method="get" action="/admin" class="prow" style="margin-bottom:12px">
        <input type="hidden" name="page" value="penalties">
        <input class="field ltr jdate" name="sfrom" value="${h(fromQ)}" placeholder="از تاریخ" data-jdp-pos="top" autocomplete="off">
        <input class="field ltr jdate" name="sto" value="${h(toQ)}" placeholder="تا تاریخ" data-jdp-pos="top" autocomplete="off">
        <button class="btn-s gray auto" type="submit">مشاهدهٔ مانده این بازه</button>
      </form>
      ${warn ? `<div class="empty">${h(warn)}</div>` : ''}
      ${!warn && out.people.length
        ? `<div class="fine-tbl"><div class="prow phead"><div>نفر</div><div class="fine-amt-h">مانده (تومان)</div><div>جریمه‌ها</div><div></div></div>${out.people.map((p, i) => `<div class="prow"><div>${h(p.first + ' ' + p.last)}</div><div class="fine-amt">${money(p.amount)}</div><div>${itemsCell(p.items, 'o' + i, p.first + ' ' + p.last)}</div><div></div></div>`).join('')}<div class="prow fine-total"><div><b>جمع</b></div><div class="fine-amt"><b>${money(out.total)}</b></div><div></div><div></div></div></div>`
        : (!warn ? '<div class="empty">در این بازه مانده‌ای برای تسویه نیست.</div>' : '')}
      <h3 style="margin:16px 0 6px">مانده بدهی کل تا امروز (همان عددی که در پیام‌ها می‌آید)</h3>
      ${debtPenTbl}
      ${monthlyTbl ? '<h3 style="margin:16px 0 6px">جریمه به تفکیک ماه (شامل تسویه‌شده‌ها)</h3>' + monthlyTbl : ''}
      <form method="post" id="fineSettleForm" class="prow" style="margin-top:12px">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="fine_settle">
        <input type="hidden" name="confirm" value="0">
        <input type="hidden" name="from" value="${h(fromQ)}">
        <input type="hidden" name="to" value="${h(toQ)}">
        <button type="button" class="btn-s red auto" id="fineSettleBtn" ${(!warn && out.total > 0) ? '' : 'disabled'}>تسویه این بازه</button>
      </form>
      <div class="fine-modal" id="fineConfirm" hidden role="dialog" aria-modal="true" aria-label="تأیید تسویه">
        <div class="fine-box" style="max-width:460px">
          <div class="fine-head"><b>تأیید تسویه</b><button type="button" class="fine-x" data-fine-close aria-label="بستن">×</button></div>
          <p style="line-height:1.9;margin:0 0 8px">شما در حال تسویه این بازه هستید: از <b class="ltr">${h(tgDate(fromQ))}</b> تا <b class="ltr">${h(tgDate(toQ))}</b>.</p>
          <p style="line-height:1.9;margin:0 0 8px">${out.people.length} نفر، جمع <b class="ltr">${money(out.total)}</b> تومان.</p>
          <p style="line-height:1.9;margin:0 0 14px"><b>آیا در انجام این کار مطمئن هستید؟</b><br><span class="note">این کار برگشت ندارد و در تاریخچه ثبت می‌شود.</span></p>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <button type="button" class="btn-s gray" data-fine-cancel>انصراف</button>
            <button type="button" class="btn-s red" id="fcYes">بله، تسویه کن</button>
          </div>
        </div>
      </div>
    </section>`;

    // ---- تسویهٔ مبلغ دلخواه (کم‌کردن بخشی از بدهی) و تاریخچه ----
    {
      const balMap = await unsettledMap(X);
      const us = await DB.all(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name');
      const owing = us.map(u => ({ id: +u.id, name: (String(u.first_name) + ' ' + String(u.last_name)).trim(), bal: balMap.get(+u.id) || 0 })).filter(p => p.bal > 0);
      const tok1 = crypto.randomUUID(), tok2 = crypto.randomUUID(), tokR = crypto.randomUUID();
      const pacts = await DB.all(X, 'SELECT * FROM fine_partial_actions ORDER BY id DESC LIMIT 100');
      const pIds = pacts.map(a => a.id);
      const pph = pIds.map(() => '?').join(',');
      const pItems = pIds.length ? await DB.all(X, 'SELECT * FROM fine_partial_items WHERE action_id IN (' + pph + ')', ...pIds) : [];
      const pAlloc = pIds.length ? await DB.all(X, 'SELECT * FROM fine_partial_alloc WHERE action_id IN (' + pph + ') ORDER BY work_date, id', ...pIds) : [];
      const reversed = new Set((await DB.all(X, 'SELECT reverses FROM fine_partial_actions WHERE reverses IS NOT NULL')).map(r => +r.reverses));
      const KIND = { one: 'یک نفر', group: 'بخش (گروه)', reversal: 'لغو' };
      html += `
    <section class="panel">
      <h2>تسویه مبلغ دلخواه</h2>
      <p class="note">بخشی از بدهی را کم می‌کنید. مبلغ از قدیمی‌ترین جریمه‌ها کم می‌شود و در تاریخچه می‌ماند که از کدام روز چقدر کم شده است. پیام‌های بعدی کارمند، بدهی باقی‌مانده را نشان می‌دهند.</p>
      ${owing.length ? `
      <h3>تسویه برای یک یا چند نفر</h3>
      <p class="note">برای یک نفر، فقط همان فرد را تیک بزنید و مبلغ او را بنویسید. برای چند نفر، همه را تیک بزنید. مبلغ هر نفر جداگانه یا با دکمهٔ «یک مبلغ برای همه» تعیین می‌شود.</p>
      <form method="post" id="pGroupForm" onsubmit="return confirm('مبلغ‌های این بخش از بدهی افراد انتخاب‌شده کم می‌شود. ادامه می‌دهید؟')">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="partial_settle">
        <input type="hidden" name="kind" value="group">
        <input type="hidden" name="token" value="${tok2}">
        <div class="prow" style="margin-bottom:8px">
          <input class="field ltr" id="pAll" inputmode="numeric" placeholder="مبلغ برای همه (تومان)" autocomplete="off">
          <button type="button" class="btn-s gray auto" id="pAllBtn">یک مبلغ برای همهٔ تیک‌خورده‌ها</button>
        </div>
        <div class="fine-tbl">
          <div class="prow phead"><div>نفر (تیک بزنید)</div><div class="fine-amt-h">بدهی (تومان)</div><div>مبلغ کم‌شده (تومان)</div><div></div></div>
          ${owing.map(p => `<div class="prow"><div><label><input type="checkbox" name="pick" value="${p.id}"> ${h(p.name)}</label></div><div class="fine-amt">${money(p.bal)}</div><div><input class="field ltr" name="amt_${p.id}" inputmode="numeric" autocomplete="off" style="max-width:180px"></div><div></div></div>`).join('')}
        </div>
        <div class="note" id="pSum" style="margin-top:10px">هنوز کسی تیک نخورده است.</div>
        <div class="prow" style="margin-top:8px">
          <input class="field" name="note" placeholder="یادداشت (اختیاری)" maxlength="200">
          <button class="btn-s auto" type="submit">ثبت تسویه بخش</button>
        </div>
      </form>
      <script>
        (function () {
          var b = document.getElementById('pAllBtn'), v = document.getElementById('pAll'), f = document.getElementById('pGroupForm');
          if (b && v && f) b.addEventListener('click', function () {
            f.querySelectorAll('input[name=pick]').forEach(function (c) {
              if (!c.checked) return;
              var t = f.querySelector('input[name="amt_' + c.value + '"]');
              if (t) t.value = v.value;
            });
            f.dispatchEvent(new Event('input'));
          });
        })();
        (function () {
          var f = document.getElementById('pGroupForm'), out = document.getElementById('pSum');
          if (!f || !out) return;
          function num(v) { return parseInt(String(v || '').replace(/[^0-9]/g, ''), 10) || 0; }
          function upd() {
            var n = 0, sum = 0;
            f.querySelectorAll('input[name=pick]').forEach(function (c) {
              if (!c.checked) return;
              n++;
              var t = f.querySelector('input[name="amt_' + c.value + '"]');
              sum += num(t && t.value);
            });
            out.textContent = n ? (n + ' نفر تیک خورده — جمع مبلغ تسویه: ' + sum.toLocaleString('en-US') + ' تومان') : 'هنوز کسی تیک نخورده است.';
          }
          f.addEventListener('input', upd);
          f.addEventListener('change', upd);
          upd();
        })();
      </script>` : '<div class="empty">هیچ کسی بدهی تسویه‌نشده ندارد.</div>'}
      <h3>تاریخچهٔ تسویه‌های دلخواه</h3>
      ${pacts.length ? pacts.map(a => {
        const its = pItems.filter(i => +i.action_id === +a.id);
        const isRevd = reversed.has(+a.id);
        const canRev = a.kind !== 'reversal' && !isRevd;
        return `<details class="fine-hist"><summary>${h(tgDate(a.work_date))} ${h(a.work_time)} — ${h(KIND[a.kind] || a.kind)} — جمع ${money(+a.total)} تومان — ثبت‌کننده: ${h(a.by_label)}${a.note ? ' — ' + h(a.note) : ''}${isRevd ? ' — (لغو شد)' : ''}</summary>
        <div class="fine-tbl">
          <div class="prow phead"><div>نفر</div><div class="fine-amt-h">مبلغ (تومان)</div><div>از کدام روزها کم شد</div><div></div></div>
          ${its.map(i => {
            const al = pAlloc.filter(x => +x.action_id === +a.id && +x.user_id === +i.user_id);
            return `<div class="prow"><div>${h(i.first_name + ' ' + i.last_name)}</div><div class="fine-amt">${money(+i.amount)}</div><div>${al.map(x => h(tgDate(x.work_date)) + ': ' + money(+x.amount)).join(' · ') || '—'}</div><div></div></div>`;
          }).join('')}
        </div>
        ${canRev ? `<form method="post" style="margin-top:8px" onsubmit="return confirm('این تسویه لغو می‌شود و مبلغ به بدهی برمی‌گردد. ادامه می‌دهید؟')">
          <input type="hidden" name="csrf" value="${h(X.csrf)}">
          <input type="hidden" name="action" value="partial_reverse">
          <input type="hidden" name="id" value="${+a.id}">
          <input type="hidden" name="token" value="${tokR}-${+a.id}">
          <button class="btn-s red auto" type="submit">لغو این تسویه</button>
        </form>` : ''}
      </details>`;
      }).join('') : '<div class="empty">هنوز تسویهٔ دلخواهی ثبت نشده است.</div>'}
    </section>`;
    }

    // ---- تاریخچه (هیچ‌وقت پاک نمی‌شود) ----
    const hist = await DB.all(X, 'SELECT * FROM fine_settlements ORDER BY id DESC LIMIT 200');
    const ids = hist.map(x => x.id);
    const ph = ids.map(() => '?').join(',');
    const histPeople = ids.length ? await DB.all(X, 'SELECT * FROM fine_settlement_items WHERE settlement_id IN (' + ph + ') ORDER BY last_name, first_name', ...ids) : [];
    const histLines = ids.length ? await DB.all(X, 'SELECT * FROM fine_settled_lines WHERE settlement_id IN (' + ph + ') ORDER BY work_date, id', ...ids) : [];
    html += `
    <section class="panel">
      <h2>تاریخچهٔ تسویه‌ها</h2>
      ${hist.length
        ? hist.map(x => {
            const ppl = histPeople.filter(i => +i.settlement_id === +x.id);
            const lns = histLines.filter(l => +l.settlement_id === +x.id);
            const body = ppl.map((i, k) => {
              const mine = lns.filter(l => +l.user_id === +i.user_id).map(l => ({ d: l.work_date, label: l.label, qty: l.qty, shift: l.shift || '', amount: +l.amount }));
              const items = mine.length ? mine : (i.detail ? [{ d: '', label: i.detail, qty: '', amount: null }] : []);
              return `<div class="prow"><div>${h(i.first_name + ' ' + i.last_name)}</div><div class="ltr money">${money(+i.amount)}</div><div>${itemsCell(items, 'h' + x.id + '_' + k, i.first_name + ' ' + i.last_name)}</div><div></div></div>`;
            }).join('');
            return `<details class="fine-hist"><summary>از ${h(tgDate(x.from_date))} تا ${h(tgDate(x.through_date))} — جمع ${money(+x.total)} تومان — ثبت‌کننده: ${h(x.by_label)}${x.kind === 'old' ? ' — تسویهٔ قدیمی' : ''}</summary>
        <div class="prow phead"><div>نفر</div><div>مبلغ (تومان)</div><div>جریمه‌ها</div><div></div></div>
        ${body || '<div class="empty">جزئیاتی ثبت نشده است.</div>'}
      </details>`;
          }).join('')
        : '<div class="empty">هنوز تسویه‌ای ثبت نشده است.</div>'}
    </section>`;

    html += modals.join('') + `
    <script>
      (function () {
        var sb = document.getElementById('fineSettleBtn'), sf = document.getElementById('fineSettleForm'), dlg = document.getElementById('fineConfirm');
        if (sb && sf && dlg) {
          sb.addEventListener('click', function () { dlg.hidden = false; });
          var yes = document.getElementById('fcYes');
          if (yes) yes.addEventListener('click', function () { dlg.hidden = true; sf.querySelector('[name=confirm]').value = '1'; sf.submit(); });
          dlg.querySelectorAll('[data-fine-cancel]').forEach(function (b) { b.addEventListener('click', function () { dlg.hidden = true; }); });
        }
        document.addEventListener('click', function (e) {
          var t = e.target;
          var o = t.closest ? t.closest('[data-fine-open]') : null;
          if (o) { document.getElementById(o.getAttribute('data-fine-open')).hidden = false; return; }
          var c = t.closest ? t.closest('[data-fine-close]') : null;
          if (c) { c.closest('.fine-modal').hidden = true; return; }
          if (t.classList && t.classList.contains('fine-modal')) t.hidden = true;
        });
        document.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') document.querySelectorAll('.fine-modal').forEach(function (m) { m.hidden = true; });
        });
      })();
    </script>`;
  }
  return html;
}

/* ---------- استثناها (v2.13.0) ---------- */
const SCRIPT_EXC = String.raw`(function () {
  document.querySelectorAll('form.exc-f').forEach(function (f) {
    f.querySelectorAll('.exc-shift').forEach(function (row) {
      var cb = row.querySelector('.exSh');
      function sync() {
        row.classList.toggle('on', cb.checked);
        row.querySelectorAll('.exc-fields input').forEach(function (i) { i.disabled = !cb.checked; });
      }
      cb.addEventListener('change', sync);
      sync();
    });
  });
})();`;

/* ---------- استثناها (v2.19.8): هر شیفت = معاف از ساعت … تا ساعت … + چند دقیقه خروج زودتر بدون جریمه ---------- */
const EXC_HINT = 'برای هر شیفت: «معاف از» و «تا» بازهٔ معافیت است. «خروج زودتر» یعنی این‌قدر قبل از ساعت «معاف از» می‌تواند خارج شود و جریمه نمی‌شود.';
const EXC_CSS = `
  .exc-card { border: 1px solid var(--line); border-radius: 14px; padding: 14px; margin-bottom: 12px; background: var(--surface); }
  .exc-head { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: baseline; }
  .exc-user { border: 1px solid var(--line); border-radius: 14px; margin-bottom: 12px; background: var(--surface-2); }
  .exc-user > summary { cursor: pointer; padding: 14px; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: baseline; list-style: none; }
  .exc-user > summary::-webkit-details-marker { display: none; }
  .exc-user-body { padding: 0 14px 14px; }
  .exc-user-body .exc-card { background: var(--surface); }
  .exc-sum { margin-top: 10px; padding: 10px 12px; border-radius: 10px; background: var(--soft); font-size: 13px; line-height: 2; }
  .exc-edit { margin-top: 10px; }
  .exc-edit > summary { cursor: pointer; color: var(--c1); font-size: 14px; padding: 4px 0; }
  .exc-shift { border: 1px solid var(--line); border-radius: 12px; padding: 10px 12px; margin-bottom: 8px; background: var(--surface); }
  .exc-shift.on { border-color: var(--c1); background: var(--hover); }
  .exc-toggle { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; }
  .exc-toggle .muted { color: var(--muted); font-size: 12px; }
  .exc-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 10px; }
  .exc-fields .lbl { display: block; margin-bottom: 4px; }
  .exc-shift:not(.on) .exc-fields { opacity: .45; }
  .exc-help { font-size: 12px; color: var(--muted); margin: 8px 0 12px; line-height: 1.8; }
`;
function excDaysText(days) {
  const names = { 6: 'شنبه', 0: 'یکشنبه', 1: 'دوشنبه', 2: 'سه‌شنبه', 3: 'چهارشنبه', 4: 'پنجشنبه', 5: 'جمعه' };
  return days.length ? days.map(d => names[d]).join('، ') : 'همهٔ روزهای هفته';
}
async function viewExceptions(X) {
  const [users, list, sch] = await Promise.all([
    DB.all(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name'),
    excRulesAll(X),
    schedule(X),
  ]);
  const DAYS = [[6, 'شنبه'], [0, 'یکشنبه'], [1, 'دوشنبه'], [2, 'سه‌شنبه'], [3, 'چهارشنبه'], [4, 'پنجشنبه'], [5, 'جمعه']];
  const userName = uid => { const u = users.find(x => +x.id === +uid); return u ? u.first_name + ' ' + u.last_name : '(کاربر حذف شده)'; };
  const userOpts = sel => '<option value="">انتخاب کاربر…</option>' + users.map(u => `<option value="${+u.id}"${+u.id === +sel ? ' selected' : ''}>${h(u.first_name + ' ' + u.last_name)}</option>`).join('');
  const shOf = sid => sch.shifts.findIndex(x => x.id === sid);
  const shName = sid => { const i = shOf(sid); return i < 0 ? 'شیفت حذف‌شده' : shiftLabel(sch, i) + ' (' + sch.shifts[i].start + ' تا ' + sch.shifts[i].end + ')'; };
  const dateText = r => (r.from || r.to) ? ((r.from || 'ابتدا') + ' تا ' + (r.to || 'انتها')) : 'همهٔ تاریخ‌ها';
  const ruleLine = x => {
    const i = shOf(x.sid), from = x.from || (i < 0 ? '' : sch.shifts[i].start);
    return `<div>${h(shName(x.sid))}: معاف از <b>${h(from)}</b> تا <b>${h(x.until)}</b>` +
      (x.early > 0 ? `، خروج تا <b>${x.early}</b> دقیقه زودتر از ${h(from)} بدون جریمه` : '، خروج زودتر جریمه دارد') + '</div>';
  };

  const form = (r, isNew) => {
    const byId = new Map(r.rules.map(x => [x.sid, x]));
    const shiftRows = sch.shifts.map((sh, i) => {
      const rule = byId.get(sh.id), on = !!rule;
      const from = rule ? (rule.from || sh.start) : sh.start;
      const until = rule ? rule.until : sh.end;
      const early = rule ? (rule.early || 0) : 0;
      const dis = on ? '' : ' disabled';
      return `
        <div class="exc-shift${on ? ' on' : ''}">
          <label class="exc-toggle"><input type="checkbox" class="exSh" name="shift_on[]" value="${h(sh.id)}"${on ? ' checked' : ''}> <b>${h(shiftLabel(sch, i))}</b> <span class="muted">${h(sh.start)} تا ${h(sh.end)}</span></label>
          <div class="exc-fields">
            <div><span class="lbl">معاف از ساعت</span><input class="field ltr tpick" type="text" inputmode="numeric" maxlength="5" placeholder="--:--" autocomplete="off" name="from_${h(sh.id)}" data-min="${h(sh.start)}" data-max="${h(sh.end)}" value="${h(from)}"${dis}></div>
            <div><span class="lbl">تا ساعت</span><input class="field ltr tpick" type="text" inputmode="numeric" maxlength="5" placeholder="--:--" autocomplete="off" name="until_${h(sh.id)}" data-min="${h(sh.start)}" data-max="${h(sh.end)}" value="${h(until)}"${dis}></div>
            <div><span class="lbl">خروج زودتر مجاز (دقیقه)</span><input class="field ltr" type="number" min="0" max="${EXC_MAX_EARLY}" step="1" inputmode="numeric" name="early_${h(sh.id)}" value="${early}"${dis}></div>
          </div>
        </div>`;
    }).join('');
    const orphans = r.rules.filter(x => shOf(x.sid) < 0);
    return `
      <form method="post" class="exc-f">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="exc_save">
        <input type="hidden" name="id" value="${h(r.id)}">
        <div class="row">
          ${isNew
            ? `<div><label class="lbl">کاربر</label><select class="field" name="user_id" required>${userOpts(r.uid)}</select></div>`
            : `<div><label class="lbl">کاربر</label><input class="field" type="text" value="${h(userName(r.uid))}" readonly><input type="hidden" name="user_id" value="${+r.uid}"></div>`}
        </div>
        <label class="lbl">شیفت‌ها</label>
        ${sch.shifts.length ? shiftRows : '<p class="note">شیفت کاری هنوز تنظیم نشده است.</p>'}
        ${orphans.length ? `<p class="note">${orphans.length} شیفت حذف شده؛ با ذخیره، از این استثنا جدا می‌شود.</p>` : ''}
        <p class="exc-help">${h(EXC_HINT)}</p>
        <div class="row">
          <div><label class="lbl">روزهای هفته (خالی = همهٔ روزها)</label>
          <div class="chips">${DAYS.map(([n, l]) => `<label class="daychk"><input type="checkbox" name="days[]" value="${n}"${r.days.includes(n) ? ' checked' : ''}> ${h(l)}</label>`).join('')}</div></div>
        </div>
        <div class="row">
          <div><label class="lbl">از تاریخ (اختیاری)</label><input class="field ltr jdate" name="from" placeholder="1405/08/01" value="${h(r.from)}"></div>
          <div><label class="lbl">تا تاریخ (اختیاری)</label><input class="field ltr jdate" name="to" placeholder="1405/12/29" value="${h(r.to)}"></div>
          <div><label class="lbl">توضیح (اختیاری)</label><input class="field" name="note" maxlength="${EXC_NOTE_MAX}" value="${h(r.note)}" autocomplete="off"></div>
        </div>
        <div class="row">
          <button class="btn-s auto">${isNew ? 'افزودن استثنا' : 'ذخیره تغییرات'}</button>
          ${isNew ? '' : `<button class="btn-s red auto" type="submit" name="action" value="exc_delete" onclick="return confirm('این استثنا حذف شود؟')">${icon('trash', 15)} حذف استثنا</button>`}
        </div>
      </form>`;
  };
  const card = (r, inUser = false) => `
    <div class="exc-card">
      <div class="exc-head">${inUser ? '' : `<b>${h(userName(r.uid))}</b>`}<span class="muted">${h(excDaysText(r.days))} · ${h(dateText(r))}</span></div>
      ${r.note ? `<div class="note">${h(r.note)}</div>` : ''}
      <div class="exc-sum">${r.rules.map(ruleLine).join('') || '<div class="muted">شیفتی انتخاب نشده</div>'}</div>
      <details class="exc-edit"><summary>ویرایش یا حذف</summary>${form(r, false)}</details>
    </div>`;

  let html = `
    <div class="page-title"><h1>استثناها</h1><span>برای هر شخص و هر شیفت، بازهٔ معافیت و خروج زودتر را تعیین کنید</span></div>
    <style>${EXC_CSS}</style>
    <script src="/calendar.js?v=${APP_VERSION}"></script>
    <script src="/datepicker.js?v=${APP_VERSION}"></script>
    <script src="/timepicker.js?v=${APP_VERSION}"></script>

    <section class="panel">
      <h2>افزودن استثنا</h2>
      ${form({ id: '', uid: 0, rules: [], days: [], from: '', to: '', note: '' }, true)}
    </section>

    <section class="panel">
      <h2>استثناهای ثبت‌شده</h2>`;
  const byUser = new Map();
  for (const r of list) { const k = +r.uid; if (!byUser.has(k)) byUser.set(k, []); byUser.get(k).push(r); }
  const groups = [...byUser.entries()].sort((a, b) => userName(a[0]).localeCompare(userName(b[0]), 'fa'));
  html += groups.length ? groups.map(([uid, items]) => `
      <details class="exc-user">
        <summary><b>${h(userName(uid))}</b><span class="muted">${items.length} استثنا · برای دیدن و ویرایش باز کنید</span></summary>
        <div class="exc-user-body">${items.map(r => card(r, true)).join('')}</div>
      </details>`).join('') : `<div class="empty">استثنایی ثبت نشده است.</div>`;
  html += `
    </section>
    <script>${SCRIPT_EXC}</script>`;
  return html;
}

/* ---------- تنظیمات ---------- */
async function viewSettings(X) {
  const sch = await schedule(X);
  const purgeScope = parsePurgeScope(X._s?.purge_scope);
  const purgePending = (X._s?.purge_tok && +(X._s?.purge_exp || 0) > Date.now() && purgeScope) ? purgeDesc(purgeScope, sch) : '';
  const names = [[6, 'شنبه'], [0, 'یکشنبه'], [1, 'دوشنبه'], [2, 'سه‌شنبه'], [3, 'چهارشنبه'], [4, 'پنجشنبه'], [5, 'جمعه']];
  const calData = {
    today: jalaliToday(),
    holidays: [...sch.holidays],
    official: OFFICIAL_HOLIDAYS,
    rules: sch.holiday_rules,
    shifts: sch.shifts.map((x, i) => 'شیفت ' + shiftLabel(sch, i) + ' (' + x.start + ' تا ' + x.end + ')'),
  };

  return `
    <div class="page-title"><h1>تنظیمات</h1><span>روزهای کاری، تعطیلات و خروج خودکار (ساعت شیفت‌ها در صفحه «شیفت‌ها»)</span></div>

    <form method="post" class="panel">
      <input type="hidden" name="csrf" value="${h(X.csrf)}">
      <input type="hidden" name="action" value="save_settings">

      <h2>خروج فراموش‌شده</h2>
      <div class="row">
        <label class="radio auto"><input type="checkbox" name="auto_close" value="1" ${sch.auto ? 'checked' : ''}> ثبت خودکار خروج در ساعت پایان شیفت (با برچسب «سیستم»)</label>
      </div>
      <div class="row">
        <div class="auto"><label class="lbl">مهلت بعد از پایان شیفت (دقیقه)</label>
          <input class="field ltr" type="number" min="0" max="720" name="grace_min" value="${+sch.grace}" style="max-width:140px"></div>
      </div>
      <div class="row">
        <div class="auto"><label class="lbl">خروج نهایی: چند دقیقه قبل از پایان شیفت، خروج زدن نهایی حساب شود؟ (0 = فقط از لحظهٔ پایان)</label>
          <input class="field ltr" type="number" min="0" max="720" name="final_exit_min" value="${+sch.finalMin}" style="max-width:140px"></div>
      </div>
      <p class="note">خروجی که در این بازه زده شود نهایی است: جریمهٔ زودرفتن ندارد، زمان باقی‌مانده تا پایان شیفت غیبت حساب نمی‌شود و سیستم دیگر خروج خودکار ثبت نمی‌کند. خروج زودتر از این بازه مثل قبل حساب می‌شود.</p>

      <h2 style="margin-top:22px">ثبت ورود قبل از شروع شیفت</h2>
      <div class="row">
        <div class="auto"><label class="lbl">چند دقیقه قبل از ساعت شروع هر شیفت، ثبت ورود مجاز باشد؟ (0 = فقط از لحظهٔ شروع)</label>
          <input class="field ltr" type="number" min="0" max="240" name="early_min" value="${+sch.early}" style="max-width:140px"></div>
      </div>
      <div class="row">
        <div class="auto"><label class="lbl">مهلت مجاز تاخیر بعد از شروع شیفت (دقیقه): تا این مدت تاخیر حساب نمی‌شود</label>
          <input class="field ltr" type="number" min="0" max="120" name="late_grace_min" value="${+sch.lateGrace}" style="max-width:140px"></div>
      </div>
      <p class="note">مثلاً با عدد 15 و شروع شیفت ساعت 08:00، از 07:45 به بعد ورود ثبت می‌شود. تاخیر از ساعت شروع شیفت به‌علاوهٔ مهلت مجاز (زیر) حساب می‌شود و ورود زودتر تاخیر ندارد. این زمان در کارکرد روز هم حساب می‌شود (ساعت واقعی حضور).</p>

      <h2 style="margin-top:22px">روزهای کاری</h2>
      <div class="chips" style="margin-bottom:6px">
        ${names.map(([n, label]) => `<label class="daychk"><input type="checkbox" name="days[]" value="${n}" ${sch.days.includes(n) ? 'checked' : ''}> ${h(label)}</label>`).join('\n        ')}
      </div>

      <h2 style="margin-top:22px">رفتار روزهای تعطیل</h2>
      <div class="row">
        <div class="auto" style="max-width:100%">
          <label class="lbl">در روزهای تعطیل (پیش‌فرض)</label>
          <select class="field" name="holiday_default" style="min-width:min(280px,100%)">
            <option value="none" ${sch.holiday_default === 'none' ? 'selected' : ''}>هیچ شیفتی فعال نیست (کارمندان نیایند)</option>
            ${sch.shifts.map((sh, i) => `<option value="${i}" ${sch.holiday_default === i ? 'selected' : ''}>فقط شیفت ${h(shiftLabel(sch, i))} فعال است (${h(sh.start)} تا ${h(sh.end)})</option>`).join('\n            ')}
          </select>
        </div>
      </div>
      <p class="note">برای هر روزِ تعطیل می‌توانید در تقویم زیر این رفتار را جداگانه عوض کنید. اگر فقط یک شیفت فعال باشد، ثبت ورود فقط در همان شیفت پذیرفته می‌شود و غیبت/تاخیر هم فقط برای همان شیفت حساب می‌شود.</p>

      <h2 style="margin-top:22px">تقویم تعطیلات</h2>
      <p class="note" style="margin-top:0">روی هر روز کلیک کنید تا تعطیل یا کاری شود. تعطیلات رسمی 1405 تا 1410 به‌صورت پیش‌فرض انتخاب شده‌اند. تعطیلات قمری از 1406 به بعد محاسبه‌ی نجومی هستند و ممکن است تا 1 روز با اعلام رسمی (رؤیت هلال) فرق کنند؛ در همین تقویم اصلاح کنید.</p>
      <input type="hidden" name="holidays" id="holidaysInput" value="${h(sch.holidays.join(','))}">
      <input type="hidden" name="holiday_rules" id="rulesInput" value="${h(JSON.stringify(sch.holiday_rules))}">
      <div id="jcal" class="jcal"></div>
      <script>window.CAL = ${safeJson(calData)};</script>
      <script src="/calendar.js?v=${APP_VERSION}"></script>
    <script src="/datepicker.js?v=${APP_VERSION}"></script>

      <p class="note">تاخیر و غیبت با تنظیمات فعلی محاسبه می‌شوند؛ با تغییر آن‌ها گزارش روزهای گذشته هم دوباره محاسبه می‌شود.</p>
      <div style="margin-top:14px"><button class="btn-s">ذخیره تنظیمات</button></div>
    </form>

    <section class="panel">
      <h2>تغییر رمز ورود مدیر</h2>
      <p class="note" style="margin-top:0">مرحلهٔ ۱: «ارسال کد تأیید» را بزنید تا یک کد 6 رقمی به تلگرام گیرنده‌های ثبت‌شده (تب تلگرام) برود. مرحلهٔ ۲: همان کد را همراه رمز جدید وارد کنید.</p>
      <form method="post" class="row">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="pw_send_code">
        <button class="btn-s gray auto">ارسال کد تأیید به تلگرام</button>
      </form>
      <form method="post">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="change_password">
        <div class="row">
          <input class="field ltr" name="code" maxlength="6" inputmode="numeric" placeholder="کد 6 رقمی تأیید" autocomplete="one-time-code">
        </div>
        <div class="row">
          <input class="field" type="password" name="new_pw" placeholder="رمز جدید (حداقل 8 نویسه)" autocomplete="new-password">
          <input class="field" type="password" name="new_pw2" placeholder="تکرار رمز جدید" autocomplete="new-password">
        </div>
        <div class="row"><button class="btn-s auto">تغییر رمز</button></div>
      </form>
      <p class="note">بعد از تغییر رمز، نشست سایر دستگاه‌ها بسته می‌شود و پیام اطلاع به گیرنده‌های تلگرام می‌رود. اگر رمز را فراموش کرده‌اید، در صفحهٔ ورود با «کد یکبارمصرف» وارد شوید و از همین‌جا رمز جدید بگذارید.</p>
    </section>

    <section class="panel" id="purgePanel">
      <h2>پاکسازی داده‌ها</h2>
      <p class="note" style="margin-top:0">محدوده را مشخص کنید و «پاک کردن» را بزنید. بعد از تأیید، کدی به تلگرام مدیران می‌رود و فقط با وارد کردن همان کد، موارد انتخابی پاک می‌شوند.</p>
      <form id="purgeForm" method="post">
        <input type="hidden" name="csrf" value="${h(X.csrf)}">
        <input type="hidden" name="action" value="purge_send_code">
        <div class="row">
          <div><label class="lbl">بازهٔ تاریخ سوابقی که پاک می‌شوند (خالی = همهٔ تاریخ‌ها؛ هر دو روز جزو بازه‌اند)</label>
          <div class="purge-range">
            <input type="text" name="purge_from" class="field ltr jdate" placeholder="از تاریخ" data-jdp-pos="top" autocomplete="off">
            <span class="note">تا</span>
            <input type="text" name="purge_to" class="field ltr jdate" placeholder="تا تاریخ" data-jdp-pos="top" autocomplete="off">
          </div></div>
        </div>
        <div class="row">
          <div><label class="lbl">شیفت‌هایی که پاک می‌شوند</label>
          <div>${sch.shifts.map((sh, i) => `<label class="radio auto"><input type="checkbox" name="purge_shift" value="${h(sh.id)}" checked> ${h(shiftLabel(sch, i))} (${h(sh.start)} تا ${h(sh.end)})</label>`).join(' ')}</div></div>
        </div>
        <div class="row">
          <label class="radio auto"><input type="checkbox" name="purge_users" value="1"> همراه کارمندان (کاربران) هم پاک شوند</label>
        </div>
        <p class="note">بدون تیک کارمندان، فقط سوابق کارکرد پاک می‌شود: ورود و خروج، تاخیر، غیبت، اضافه‌کاری و گزارش‌های محاسبه‌شده. حذف کارمندان فقط وقتی ممکن است که تاریخ خالی و همهٔ شیفت‌ها انتخاب شده باشند. استثناها فقط در پاکسازی کامل پاک می‌شوند؛ نام کارمندان (بدون تیک)، شیفت‌ها، تنظیمات، قوانین جریمه و تنظیمات تلگرام همیشه باقی می‌مانند.</p>
        <div class="row"><button type="button" class="btn-s red auto" id="purgeBtn">پاک کردن</button></div>
      </form>

      <div class="pmodal" id="purgeAsk" hidden role="dialog" aria-modal="true">
        <div class="pbox">
          <h3>آیا از پاک کردن مطمئن هستید؟</h3>
          <p id="purgeSummary"></p>
          <p class="note">اطلاعات پاک‌شده قابل برگشت نیست.</p>
          <div class="prow">
            <button type="button" class="btn-s red auto" id="purgeYes">بله، مطمئنم</button>
            <button type="button" class="btn-s gray auto" data-pclose>انصراف</button>
          </div>
        </div>
      </div>

      <div class="pmodal" id="purgeCode" ${purgePending ? '' : 'hidden'} role="dialog" aria-modal="true">
        <div class="pbox">
          <h3>کد تلگرام ارسال شد</h3>
          <p>کد ۶ رقمی به تلگرام مدیران فرستاده شد (۵ دقیقه معتبر است). کد را وارد کنید تا این موارد پاک شوند:</p>
          <p class="note">${h(purgePending || '')}</p>
          <form method="post" class="prow">
            <input type="hidden" name="csrf" value="${h(X.csrf)}">
            <input type="hidden" name="action" value="purge_run">
            <input class="field ltr" name="code" maxlength="6" inputmode="numeric" placeholder="کد 6 رقمی" autocomplete="one-time-code">
            <button class="btn-s red auto">تأیید و پاک کردن</button>
          </form>
          <form method="post" class="prow">
            <input type="hidden" name="csrf" value="${h(X.csrf)}">
            <input type="hidden" name="action" value="purge_cancel">
            <button class="btn-s gray auto">انصراف</button>
          </form>
        </div>
      </div>
      <style>
        .pmodal { position: fixed; inset: 0; background: rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 100; }
        .pmodal[hidden] { display: none; }
        .pbox { background: var(--surface); color: var(--text); border-radius: 14px; padding: 18px; max-width: 460px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,.25); }
        .pbox h3 { margin: 0 0 8px; }
        .prow { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 12px; }
        .pbox form.prow { margin-top: 10px; }
        .purge-range { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
        .purge-range .field { flex: 1; min-width: 150px; }
      </style>
      <script>
        (function () {
          var f = document.getElementById('purgeForm'), btn = document.getElementById('purgeBtn');
          var ask = document.getElementById('purgeAsk');
          var boxes = [].slice.call(f.querySelectorAll('input[name=purge_shift]'));
          btn.onclick = function () {
            var on = boxes.filter(function (b) { return b.checked; });
            var from = f.querySelector('[name=purge_from]').value.trim();
            var to = f.querySelector('[name=purge_to]').value.trim();
            var users = f.querySelector('[name=purge_users]').checked;
            var dated = from !== '' || to !== '';
            if (!on.length) { alert('حداقل یک شیفت را برای پاکسازی انتخاب کنید.'); return; }
            if (users && (dated || on.length !== boxes.length)) { alert('برای پاک کردن کارمندان، بازهٔ تاریخ را خالی بگذارید و همهٔ شیفت‌ها را انتخاب کنید.'); return; }
            document.getElementById('purgeSummary').textContent =
              (dated ? 'بازهٔ ' + (from || 'ابتدا') + ' تا ' + (to || 'انتها') : 'همهٔ تاریخ‌ها') + ' | ' +
              (on.length === boxes.length ? 'همهٔ شیفت‌ها' : 'شیفت‌ها: ' + on.map(function (b) { return b.parentNode.textContent.trim(); }).join('، ')) + ' | ' +
              (users ? 'همراه کارمندان' : 'بدون حذف کارمندان');
            ask.hidden = false;
          };
          document.getElementById('purgeYes').onclick = function () { f.submit(); };
          [].forEach.call(document.querySelectorAll('[data-pclose]'), function (b) {
            b.onclick = function () { b.closest('.pmodal').hidden = true; };
          });
        })();
      </script>
    </section>`;
}

/* ---------- پاکسازی: محدوده (بازهٔ تاریخ + شیفت + کارمندان) ---------- */
/** از فرم می‌خواند؛ اگر خطا باشد متن خطا را برمی‌گرداند */
function purgeScopeFromForm(fd, sch) {
  const from = normJdate(fv(fd, 'purge_from').trim()), to = normJdate(fv(fd, 'purge_to').trim());
  if (fv(fd, 'purge_from').trim() !== '' && from === '') return 'تاریخ «از» را به شکل ۱۴۰۵/۰۸/۰۱ وارد کنید.';
  if (fv(fd, 'purge_to').trim() !== '' && to === '') return 'تاریخ «تا» را به شکل ۱۴۰۵/۰۸/۰۱ وارد کنید.';
  if (from && to && from > to) return 'تاریخ «از» باید قبل از «تا» یا برابر آن باشد.';
  const valid = sch.shifts.map(x => x.id);
  const picked = [...new Set(fd.getAll('purge_shift').map(String).filter(id => valid.includes(id)))];
  if (!picked.length) return 'حداقل یک شیفت را برای پاکسازی انتخاب کنید.';
  const shifts = picked.length === valid.length ? 'all' : picked;
  const users = fd.has('purge_users');
  if (users && ((from || to) || shifts !== 'all')) return 'برای پاک کردن کارمندان، بازهٔ تاریخ را خالی بگذارید و همهٔ شیفت‌ها را انتخاب کنید.';
  return { from, to, shifts, users };
}
/** محدودهٔ ذخیره‌شده را (در تنظیمات) می‌خواند؛ نامعتبر = null */
function parsePurgeScope(str) {
  if (!str) return null;
  try {
    const o = JSON.parse(str);
    if (!o || typeof o !== 'object') return null;
    const from = typeof o.from === 'string' ? o.from : '', to = typeof o.to === 'string' ? o.to : '';
    const shifts = o.shifts === 'all' ? 'all' : (Array.isArray(o.shifts) && o.shifts.length ? o.shifts.map(String) : null);
    if (shifts === null) return null;
    return { from, to, shifts, users: o.users === true };
  } catch (e) { return null; }
}
/** متن خوانا برای پیام و پاپ‌آپ */
function purgeDesc(scope, sch) {
  const lab = id => {
    const i = sch.shifts.findIndex(x => x.id === id);
    return i < 0 ? '؟' : shiftLabel(sch, i) + ' (' + sch.shifts[i].start + ' تا ' + sch.shifts[i].end + ')';
  };
  let dates = 'همهٔ تاریخ‌ها';
  if (scope.from && scope.to) dates = 'از ' + scope.from + ' تا ' + scope.to;
  else if (scope.from) dates = 'از ' + scope.from + ' به بعد';
  else if (scope.to) dates = 'تا ' + scope.to;
  return [
    dates,
    scope.shifts === 'all' ? 'همهٔ شیفت‌ها' : 'شیفت: ' + scope.shifts.map(lab).join('، '),
    scope.users ? 'همراه کارمندان' : 'بدون حذف کارمندان',
  ].join(' | ');
}
/** حذف واقعی با محدودهٔ تأییدشده؛ تعداد رکوردهای حذف‌شده را برمی‌گرداند */
async function purgeRun(X, scope) {
  const bind = [];
  let where = '1=1';
  if (scope.from) { where += ' AND work_date >= ?'; bind.push(scope.from); }
  if (scope.to) { where += ' AND work_date <= ?'; bind.push(scope.to); }
  if (scope.shifts !== 'all') { where += ' AND shift_id IN (' + scope.shifts.map(() => '?').join(',') + ')'; bind.push(...scope.shifts); }
  const ob = [], ow = [];
  if (scope.from) { ow.push('work_date >= ?'); ob.push(scope.from); }
  if (scope.to) { ow.push('work_date <= ?'); ob.push(scope.to); }
  const stmts = [DB.stmt(X, 'DELETE FROM attendance WHERE ' + where, ...bind)];
  if (scope.shifts === 'all') stmts.push(DB.stmt(X, 'DELETE FROM overtime' + (ow.length ? ' WHERE ' + ow.join(' AND ') : ''), ...ob));
  if (scope.users) stmts.push(DB.stmt(X, 'DELETE FROM users'));
  const res = await DB.batch(X, stmts);
  if (!scope.from && !scope.to && scope.shifts === 'all') await setSettings(X, { exceptions_json: '[]' });   // استثناها فقط در پاکسازی کامل
  return (res[0] && res[0].meta && res[0].meta.changes) || 0;
}

/* ---------- تلگرام ---------- */
const CHAN_CSS = `
.tgx-tokens{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:10px 0 16px}
.tgx-tok{border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:12px;background:rgba(127,127,127,.06);display:flex;flex-direction:column;gap:8px}
.tgx-tok small{opacity:.7;font-size:12px;line-height:1.7}
.tgx-tokhead{display:flex;align-items:center;gap:8px}
.tgx-badge{margin-inline-start:auto;font-size:11px;padding:2px 9px;border-radius:999px;white-space:nowrap}
.tgx-badge.ok{background:rgba(22,163,74,.15);color:#16a34a}
.tgx-badge.off{background:rgba(127,127,127,.18);opacity:.85}
.tgx-dot{display:inline-block;width:10px;height:10px;border-radius:50%;flex:0 0 10px}
.tgx-master{display:flex;align-items:center;gap:14px;border:1px solid rgba(127,127,127,.25);border-radius:14px;padding:14px;margin:6px 0 18px}
.tgx-master small{display:block;opacity:.7;margin-top:4px;line-height:1.7}
.tgx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin:12px 0 22px}
.tgx-card{border:1px solid rgba(127,127,127,.25);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;background:rgba(127,127,127,.04);transition:box-shadow .2s,transform .2s}
.tgx-card:hover{box-shadow:0 6px 20px rgba(0,0,0,.08);transform:translateY(-1px)}
.tgx-lock{border-color:rgba(99,102,241,.45)}
.tgx-head{display:flex;align-items:center;gap:12px}
.tgx-avatar{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:linear-gradient(135deg,#6366f1,#22d3ee);color:#fff;flex:0 0 44px}
.tgx-title{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}
.tgx-sub{font-size:12px;opacity:.65}
.tgx-chan{display:flex;align-items:center;gap:10px}
.tgx-lbl{display:flex;align-items:center;gap:6px;min-width:70px;font-size:14px;white-space:nowrap}
.tgx-chan .field{flex:1;min-width:0}
.tgx-sw{position:relative;display:inline-block;width:46px;height:26px;flex:0 0 46px;cursor:pointer}
.tgx-sw.big{width:56px;height:32px;flex-basis:56px}
.tgx-sw input{position:absolute;opacity:0;width:0;height:0;margin:0}
.tgx-knob{position:absolute;inset:0;border-radius:999px;background:rgba(127,127,127,.4);transition:background .25s}
.tgx-knob::after{content:'';position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .25s}
.tgx-sw.big .tgx-knob::after{width:26px;height:26px}
.tgx-sw input:checked + .tgx-knob{background:linear-gradient(135deg,#22c55e,#16a34a)}
.tgx-sw input:checked + .tgx-knob::after{transform:translateX(-20px)}
.tgx-sw.big input:checked + .tgx-knob::after{transform:translateX(-24px)}
.tgx-sw input:focus-visible + .tgx-knob{outline:2px solid #6366f1;outline-offset:2px}
.tgx-sw input:disabled + .tgx-knob{opacity:.45;cursor:not-allowed}
@media (max-width:480px){.tgx-lbl{min-width:58px}.tgx-grid{grid-template-columns:1fr}}
.chn{margin:6px 0 2px;border:1px solid rgba(127,127,127,.22);border-radius:14px;padding:10px 12px 4px;background:linear-gradient(180deg,rgba(127,127,127,.07),rgba(127,127,127,.02))}
.chn-title{font-size:13px;font-weight:700;margin:0 0 2px;opacity:.85}
.chn-row{display:grid;grid-template-columns:auto minmax(74px,96px) minmax(0,1fr);align-items:center;gap:10px;padding:9px 0;border-top:1px dashed rgba(127,127,127,.22)}
.chn-title + .chn-row{border-top:0}
.chn-name{display:inline-flex;align-items:center;gap:6px;font-size:14px;white-space:nowrap}
.chn-row:has(input:not(:checked)) .chn-name{opacity:.55}
.chn-field{min-width:0;display:flex;flex-direction:column;gap:4px}
.chn-field .field{width:100%;min-width:0;text-align:start}
.chn-hint{font-size:11.5px;line-height:1.5;opacity:.7}
.chn-hint.warn{color:#d97706;opacity:1}
@media (max-width:520px){.chn-row{grid-template-columns:auto 1fr;row-gap:6px}.chn-row .chn-field{grid-column:1 / -1}}
.tgx-badge.err{background:rgba(220,38,38,.14);color:#dc2626}
.tgx-badge.wait{background:rgba(245,158,11,.16);color:#b45309}
.tgx-badge.off{background:rgba(127,127,127,.18);opacity:.85}
.chn-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.chn-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:12px;border:1px solid rgba(127,127,127,.3);opacity:.55;white-space:nowrap}
.chn-pill i{width:8px;height:8px;border-radius:50%;background:var(--c)}
.chn-pill.on{opacity:1;background:color-mix(in srgb,var(--c) 14%,transparent);border-color:color-mix(in srgb,var(--c) 45%,transparent)}
.chn-bar .btn-s{margin-inline-start:auto}
.chn-dlg{border:0;border-radius:18px;padding:0;width:min(480px,calc(100vw - 32px));max-height:88vh;overflow:auto;background:Canvas;color:CanvasText;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.chn-dlg::backdrop{background:rgba(15,23,42,.45);backdrop-filter:blur(3px)}
.chn-dlg-head{display:flex;align-items:center;gap:12px;padding:18px 20px 8px}
.chn-dlg-head small{display:block;opacity:.65;font-size:12px;margin-top:2px}
.chn-dlg-body{padding:4px 20px}
.chn-dlg-foot{display:flex;align-items:center;gap:12px;padding:14px 20px 18px;border-top:1px solid rgba(127,127,127,.2);margin-top:8px}
.chn-dlg-foot small{opacity:.7;font-size:12px}
.chn-seen-row{display:grid;grid-template-columns:auto auto minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 12px;border:1px solid rgba(127,127,127,.22);border-radius:12px;margin-bottom:6px;font-size:14px}
.chn-seen-row code{font-size:13px;background:rgba(127,127,127,.12);padding:2px 8px;border-radius:8px}
.chn-seen-row small{opacity:.6;font-size:11.5px}
.chn-seen-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chn-empty{font-size:13px;opacity:.7;padding:10px;border:1px dashed rgba(127,127,127,.3);border-radius:12px;margin-bottom:8px}
@media (max-width:560px){.chn-seen-row{grid-template-columns:auto 1fr;row-gap:4px}.chn-seen-row code,.chn-seen-name,.chn-seen-row small{grid-column:1 / -1}}
`;

/** وضعیت یک پیام‌رسان برای نمایش: فقط «فعال / وصل نیست / تنظیم نشده» و دلیل کوتاه؛ توکن هرگز نمایش داده نمی‌شود */
function chanStatusInfo(env, s, ch) {
  const tok = String(env[ch.toUpperCase() + '_TOKEN'] || '').trim();
  if (!tok) return { state: 'off', label: 'تنظیم نشده', detail: 'توکن در فایل .env روی سرور نوشته نشده است. توکن از این پنل تنظیم نمی‌شود.' };
  let st = {};
  try { st = (JSON.parse(s.chan_status || '{}') || {})[ch] || {}; } catch (e) { st = {}; }
  if (st.ok === true) return { state: 'ok', label: 'فعال', detail: 'پیام‌ها از این کانال فرستاده می‌شوند.' };
  if (st.ok === false) return { state: 'err', label: 'وصل نیست', detail: st.err ? 'دلیل: ' + st.err : 'ارتباط با سرور پیام‌رسان برقرار نشد.' };
  return { state: 'wait', label: 'در حال بررسی', detail: 'چند ثانیهٔ دیگر وضعیت مشخص می‌شود.' };
}

async function viewTelegram(X) {
  const s = await loadSettings(X);
  const rec = getRecipients(s);
  const others = rec.filter(r => r.id !== LOCKED_CHAT_ID);
  const owner = rec.find(r => r.id === LOCKED_CHAT_ID) || { id: LOCKED_CHAT_ID, name: LOCKED_NAME };
  const tgOn = (s.tg_enabled ?? '1') === '1';
  const smsOn = s.sms_enabled === '1';
  const tgOk = tgReady(X.env);
  const linkActive = !!s.tg_link_code && +(s.tg_link_exp || 0) > Date.now();
  let botName = '';
  if (linkActive && X.env.BOT_TOKEN) {
    try {
      const r = await fetch('https://api.telegram.org/bot' + X.env.BOT_TOKEN + '/getMe', { signal: AbortSignal.timeout(2500) });
      const j = await r.json();
      if (j && j.ok && j.result && j.result.username) botName = '@' + j.result.username;
    } catch (e) { /* مهم نیست */ }
  }
  const tgWarn = !tgOk ? '<div class="flash err" style="animation:none">متغیر BOT_TOKEN در Cloudflare تنظیم نشده است؛ بدون آن پیام تلگرام ارسال نمی‌شود.</div>' : '';
  const tgUsersForm = await tgStaffCfgHtml(X, s);
  const tgInfo = tgOk ? { state: 'ok', label: 'فعال', detail: 'پیام‌ها از تلگرام فرستاده می‌شوند.' } : { state: 'off', label: 'تنظیم نشده', detail: 'توکن تلگرام (BOT_TOKEN) تنظیم نشده است.' };
  const stCard = (title, color, info) => `
        <div class="tgx-tok">
          <div class="tgx-tokhead"><i class="tgx-dot" style="background:${color}"></i><b>${title}</b><span class="tgx-badge ${info.state}">${info.label}</span></div>
          <small>${h(info.detail)}</small>
        </div>`;
  const seenRows = await DB.all(X, 'SELECT channel, chat_id, name, seen_at FROM chan_seen ORDER BY seen_at DESC LIMIT 30');
  const seenHtml = seenRows.length ? seenRows.map(r => `
        <div class="chn-seen-row">
          <i class="tgx-dot" style="background:${r.channel === 'bale' ? '#00A884' : '#F04E7A'}"></i>
          <span>${r.channel === 'bale' ? 'بله' : 'روبیکا'}</span>
          <code dir="ltr">${h(r.chat_id)}</code>
          <span class="chn-seen-name">${h(r.name || '—')}</span>
          <small>${h(String(r.seen_at || '').slice(0, 16).replace('T', ' '))}</small>
        </div>`).join('') : '<div class="chn-empty">هنوز پیامی از بله یا روبیکا دریافت نشده است.</div>';
  const blankRec = { id: '', name: '', phone: '', tg_on: true, bale: '', bale_on: false, rubika: '', rubika_on: false, sms_on: false, report_all: true };
  const rows = [
    { locked: true, r: owner },
    ...others.map(r => ({ locked: false, r })),
    ...[0, 1].map(() => ({ locked: false, r: blankRec })),
  ];
  const cardOf = (x, idx) => {
    const r = x.r, L = x.locked;
    const name = r.name || '';
    const initial = h((name.trim() || '?').charAt(0));
    const roKey = L ? 'readonly tabindex="-1"' : '';   // نام و شناسهٔ تلگرام مالک قفل است؛ بقیه قابل ویرایش
    return `<section class="tgx-card${L ? ' tgx-lock' : ''}">
        <div class="tgx-head">
          <span class="tgx-avatar">${initial}</span>
          <div class="tgx-title">
            <input class="field" name="tg_name[]" maxlength="40" placeholder="${idx === 1 ? 'مدیر فروشگاه' : idx === 2 ? 'معاون فروشگاه' : 'عنوان (اختیاری)'}" value="${h(name)}" autocomplete="off" ${roKey}>
            <span class="tgx-sub">${L ? 'مالک سیستم (قفل شده)' : 'گیرندهٔ پیام‌ها'}</span>
          </div>
        </div>
        <div class="tgx-chan">
          <label class="tgx-sw"><input type="checkbox" name="tg_on[]" value="${idx}" ${(L || r.tg_on !== false) ? 'checked' : ''} ${L ? 'disabled' : ''}><span class="tgx-knob"></span></label>
          <span class="tgx-lbl"><i class="tgx-dot" style="background:#229ED9"></i>تلگرام</span>
          <input class="field ltr" name="tg_id[]" maxlength="20" inputmode="numeric" placeholder="شناسهٔ تلگرام" value="${h(r.id)}" autocomplete="off" ${roKey}>
        </div>
        <div class="tgx-chan">
          <label class="tgx-sw"><input type="checkbox" name="rep_all[]" value="${idx}" ${(L || r.report_all !== false) ? 'checked' : ''} ${L ? 'disabled' : ''}><span class="tgx-knob"></span></label>
          <span class="tgx-lbl">گزارش کلی (همهٔ کارکنان)</span>
        </div>
        <div class="tgx-chan">
          <label class="tgx-sw"><input type="checkbox" name="bale_on[]" value="${idx}" ${(L || r.bale_on) ? 'checked' : ''}><span class="tgx-knob"></span></label>
          <span class="tgx-lbl"><i class="tgx-dot" style="background:#00A884"></i>بله</span>
          <input class="field ltr" name="tg_bale[]" maxlength="20" inputmode="numeric" placeholder="شناسهٔ بله" value="${h(r.bale ?? '')}" autocomplete="off">
        </div>
        <div class="tgx-chan">
          <label class="tgx-sw"><input type="checkbox" name="rubika_on[]" value="${idx}" ${(L || r.rubika_on) ? 'checked' : ''}><span class="tgx-knob"></span></label>
          <span class="tgx-lbl"><i class="tgx-dot" style="background:#F04E7A"></i>روبیکا</span>
          <input class="field ltr" name="tg_rubika[]" maxlength="64" placeholder="شناسهٔ روبیکا" value="${h(r.rubika ?? '')}" autocomplete="off">
        </div>
        <div class="tgx-chan">
          <label class="tgx-sw"><input type="checkbox" name="sms_on[]" value="${idx}" ${r.sms_on ? 'checked' : ''}><span class="tgx-knob"></span></label>
          <span class="tgx-lbl"><i class="tgx-dot" style="background:#7C3AED"></i>پیامک</span>
          <input class="field ltr" name="tg_phone[]" maxlength="20" inputmode="tel" placeholder="شمارهٔ موبایل" value="${h(r.phone ?? '')}" autocomplete="off">
        </div>
        ${L ? '' : '<div class="tgx-del" style="padding:0 4px 8px"><button type="button" class="btn-s red auto tg-del">حذف این گیرنده</button></div>'}
      </section>`;
  };
  const cards = rows.map(cardOf).join('\n');
  const tplCard = cardOf({ locked: false, r: blankRec }, 0);
  return `
    <style>${CHAN_CSS}</style>
    <div class="page-title"><h1>تلگرام و پیام‌رسان‌ها</h1><span>گیرنده‌ها، کانال‌های ارسال و کد یکبارمصرف</span></div>

    <form method="post" class="panel">
      <input type="hidden" name="csrf" value="${h(X.csrf)}">
      <input type="hidden" name="action" value="tg_save">
      <h2>کانال‌های ارسال</h2>
      ${tgWarn}
      <div class="tgx-tokens">
        ${stCard('تلگرام', '#229ED9', tgInfo)}
        ${stCard('بله', '#00A884', chanStatusInfo(X.env, s, 'bale'))}
        ${stCard('روبیکا', '#F04E7A', chanStatusInfo(X.env, s, 'rubika'))}
      </div>
      <p class="note">توکن بله و روبیکا در فایل <span dir="ltr">.env</span> روی سرور نوشته می‌شود و از این پنل دیده یا تغییر داده نمی‌شود.</p>

      <div class="tgx-master">
        <label class="tgx-sw big"><input type="checkbox" name="tg_enabled" value="1" ${tgOn ? 'checked' : ''}><span class="tgx-knob"></span></label>
        <div><b>اعلان ورود و خروج (تلگرام)</b><small>پیام ورود، بازگشت و خروج هر نفر (همراه با مدت تاخیر) برای گیرندگانی فرستاده می‌شود که کلید تلگرامشان روشن است.</small></div>
      </div>
      <div class="tgx-master">
        <label class="tgx-sw big"><input type="checkbox" name="sms_enabled" value="1" ${smsOn ? 'checked' : ''}><span class="tgx-knob"></span></label>
        <div><b>پیامک</b><small>کانال پیامک. تا وقتی سرویس پیامکی وصل نشده، پیام‌ها در صف پیامک ثبت می‌شوند و فرستاده نمی‌شوند.</small></div>
      </div>

      <h2>شناسه‌های عددی دریافتی از بله و روبیکا</h2>
      <p class="note">هر کس به ربات بله یا روبیکا پیام بدهد، خودش شناسه‌اش را در پاسخ می‌گیرد و اینجا هم ظاهر می‌شود. شناسه را کپی کنید و در کارت همان فرد وارد کنید.</p>
      ${seenHtml}

      <h2>گیرندگان</h2>
      <p class="note">مالک سیستم همیشه گیرنده است و کلیدهایش روشن‌اند. برای هر مدیر، کلید هر پیام‌رسانی را که می‌خواهد روشن کنید؛ کلید خاموش یعنی آن کانال هیچ پیامی برای آن نفر نمی‌فرستد. (تعداد گیرندگان محدود نیست؛ مالک سیستم همیشه اولین کارت است.)</p>
      <div class="tgx-grid" id="tg-grid">${cards}</div>
      <div class="row"><button type="button" class="btn-s auto" id="tg-add">+ افزودن گیرنده</button><span class="note" style="margin:0">هر تعداد گیرنده که لازم دارید اضافه کنید. برای حذف، «حذف این گیرنده» را بزنید و ذخیره کنید.</span></div>
      <template id="tg-tpl">${tplCard}</template>
      <script>${TG_CARDS_JS}</script>

      <h2>پیامک‌های تکمیلی</h2>
      <div class="row"><label class="radio auto"><input type="checkbox" name="sms_codes" value="1" ${s.sms_codes === '1' ? 'checked' : ''}> کدهای ورود و تأیید را هم با پیامک بفرست</label></div>
      <p class="note">پیامک همان متن تلگرام است؛ گزارش‌ها فقط نسخهٔ بدون جزئیات را می‌گیرند.</p>

      <h2>افزودن گیرندهٔ جدید</h2>
      <div class="row">
        <input class="field" name="tg_link_name" maxlength="40" placeholder="عنوان فرد جدید برای اتصال با کد (مثلا معاون فروشگاه)" value="${h(s.tg_link_name ?? '')}" autocomplete="off">
      </div>
      <div class="row">
        <button class="btn-s auto" name="do" value="save">ذخیره</button>
        <button class="btn-s gray auto" name="do" value="link">ساخت کد اتصال</button>
        <button class="btn-s green auto" name="do" value="test">ارسال پیام آزمایشی به همه</button>
      </div>
      ${linkActive ? `<div class="flash ok" style="animation:none">کد اتصال${s.tg_link_name ? ' برای «' + h(s.tg_link_name) + '»' : ''}: <span dir="ltr">${h(s.tg_link_code)}</span> — در تلگرام به ربات${botName ? ' <span dir="ltr">' + h(botName) + '</span>' : ''} این پیام را بفرستید: <span dir="ltr">/start ${h(s.tg_link_code)}</span> (تا 10 دقیقه معتبر است)</div>` : ''}
      <p class="note">کد ورود یکبارمصرف پنل و کد تأیید تغییر رمز برای همهٔ گیرنده‌های همین لیست ارسال می‌شود، و همهٔ آن‌ها می‌توانند با فرستادن /report در ربات گزارش بگیرند.</p>
      <p class="note">راه آسان: عنوان فرد را در کادر «فرد جدید» بنویسید، «ساخت کد اتصال» را بزنید و آن فرد پیام /start همراه کد را برای ربات بفرستد؛ خودش به لیست اضافه می‌شود. راه دوم: شناسهٔ عددی چت را مستقیم در کارت بنویسید (آن فرد باید یک بار به ربات پیام داده باشد). برای حذف، دکمهٔ «حذف این گیرنده» را بزنید و ذخیره کنید.</p>
    </form>
    ${tgUsersForm}`;
}

/* ---------- قاب کلی ---------- */
function adminDocument(bodyClass, inner) {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>مدیریت حضور و غیاب</title>
  <script>${THEME_INIT}</script>
  <link rel="stylesheet" href="/style.css?v=${APP_VERSION}">
${FACE_DEMO ? FACE_STYLE_TAG : ''}
</head>
<body class="${bodyClass}">
${inner}
${THEME_BTN}
<script>${THEME_JS}</script>
<script>${SCRIPT_MONEY}</script>
${FACE_DEMO ? FACE_SCRIPT_TAG : ''}
<script src="/i18n.js?v=${APP_VERSION}"></script>
</body>
</html>`;
}

/* ---------- پاپ‌آپ «به‌روزرسانی شد» (v2.19.7): فقط یک‌بار در هر مرورگر برای هر نسخه ---------- */
/** تغییرات هر نسخه؛ جدیدترین اول. پاپ‌آپ فقط تغییرات نسخهٔ جاری را نشان می‌دهد */
const CHANGELOG = [
  { v: '2.21.91', items: [
    'توکن بله و روبیکا فقط در فایل .env سرور نوشته می‌شود و در پنل دیده یا تغییر داده نمی‌شود؛ تب تلگرام فقط «فعال / وصل نیست» را نشان می‌دهد. شناسهٔ عددی بله و روبیکا: هر کس به ربات پیام بدهد، شناسه‌اش در پاسخ می‌آید و در فهرست همان تب ظاهر می‌شود. تنظیمات پیام‌رسان‌های هر پرسنل در مدال کوچکی باز می‌شود.',
  ] },
  { v: '2.21.90', items: [
    'کانال‌های پیام هر پرسنل (تلگرام، بله، روبیکا، پیامک) روی کارت همان فرد تنظیم می‌شود و هر کدام کلید روشن/خاموش جدا دارد. پیام ورود، خروج، بازگشت و جابه‌جایی جنس به همهٔ کانال‌های روشنِ همان فرد می‌رود. کلید عمومی «کپی به کارمند» حذف شد و کلید پیامک هر پرسنل جایش را گرفت.',
  ] },
  { v: '2.21.89', items: [
    'مالک سیستم هر سه پیام‌رسان را روشن دارد و شناسه‌ها و شمارهٔ او قابل ویرایش است. ظرفیت گیرندگان به ۷ نفر رسید. هر گیرنده کلید پیامک دارد. پیام آزمایشی به همهٔ کانال‌های روشن (تلگرام، بله، روبیکا و پیامک) می‌رود.',
  ] },
  { v: '2.21.88', items: [
    'بله و روبیکا فقط از سرور داخلی ارسال می‌شوند (مستقیم به سرویس خودشان، بدون رله و Cloudflare). در نسخهٔ Cloudflare این دو پیام‌رسان ارسال نمی‌شوند.',
  ] },
  { v: '2.21.87', items: [
    'روبیکا به‌عنوان پیام‌رسان سوم اضافه شد؛ هر مدیر برای تلگرام، بله و روبیکا یک کلید روشن/خاموش دارد و پیام فقط به کانال‌های روشن می‌رود. تب تلگرام به صورت کارت‌های مرتب برای هر مدیر بازطراحی شد.',
  ] },
  { v: '2.21.86', items: [
    'پشتیبانی از بله: در تب تلگرام، توکن ربات بله و برای هر مدیر «شناسهٔ بله» ثبت می‌شود؛ پیام‌ها همزمان در تلگرام و بله می‌آیند. پیام بله مستقیم از سرور داخلی فرستاده می‌شود.',
  ] },
  { v: '2.21.85', items: [
    'هشدار «BOT_TOKEN تنظیم نشده است» روی سرور داخلی نمایش داده نمی‌شود؛ در حالت صف، پیام‌ها بدون توکن محلی به رله سپرده می‌شوند.',
  ] },
  { v: '2.21.84', items: [
    'دسترسی مستقیم از شبکهٔ داخلی (HTTP) به پنل مدیر: کوکی ورود روی HTTP ذخیره می‌شد. حالا با متغیر COOKIE_SECURE=0 پرچم Secure خاموش می‌شود؛ روی Cloudflare (HTTPS) همچنان روشن است.',
  ] },
  { v: '2.21.83', items: [
    'پیام‌های تلگرام در حالت سرور اول در صف دیتابیس ذخیره می‌شوند و بلافاصله پاسخ داده می‌شود؛ ارسال به Cloudflare در پس‌زمینه انجام می‌شود و در صورت قطع بودن، دوباره تلاش می‌شود.',
  ] },
  { v: '2.21.82', items: [
    'حذف پرسنل دو روش دارد: انتقال به ارشیو (فقط از لیست می‌رود و سوابق می‌ماند) یا حذف کامل. هر دو فقط با کد ۵ رقمی که به تلگرام مدیران می‌رسد انجام می‌شوند. صفحهٔ ارشیو، بازیابی پرسنل را ممکن می‌کند.',
  ] },
  { v: '2.21.81', items: [
    'پاپ‌آپ مدیر فقط یک پیام دارد: قابلیت دریافت پیام برای پرسنل فراهم شده است. پاپ‌آپ تغییرات نسخه‌ها حذف شد.',
  ] },
  { v: '2.21.80', items: [
    'پاپ‌آپ تغییرات: وقتی مدیر وارد پنل می‌شود، تغییرات نسخه‌های جدیدی را که این مرورگر ندیده، یک بار نشان داده می‌شود. بعد از «متوجه شدم» دیگر تکرار نمی‌شود.',
  ] },
  { v: '2.21.79', items: [
    'در تسویهٔ مبلغ دلخواه، زیر فهرست افراد خلاصه‌ای زنده نشان داده می‌شود: چند نفر تیک خورده‌اند و جمع مبلغ تسویه چقدر است.',
  ] },
  { v: '2.21.78', items: [
    'بخش «یک نفر» در تسویهٔ مبلغ دلخواه حذف شد. برای تسویهٔ یک نفر فقط همان فرد را تیک بزنید و مبلغ را بنویسید؛ فرم یکپارچه و ساده‌تر شد.',
  ] },
  { v: '2.21.77', items: [
    'پیام ورود با تاخیر، برای مدیر و پرسنل یک ساختار دارد: جریمهٔ همین تاخیر، و جمع جریمه‌های بدهکاری روزهای قبل (بدون جریمهٔ امروز). قبلاً پیام مدیر به‌جای جمع روزهای قبل، جمع کل از جمله امروز را نشان می‌داد.',
  ] },
  { v: '2.21.76', items: [
    'صفحهٔ کاربران بازطراحی شد: هر فرد یک کارت جدا با آواتار، برچسب‌های روشن برای هر فیلد، نوار عملیات پایین کارت و غیبت این ماه بالای کارت است. هیچ قابلیتی حذف نشده و همهٔ دکمه‌ها و فیلدهای قبلی سر جای خودشان هستند.',
  ] },
  { v: '2.21.75', items: [
    'پیام ورود و نشانهٔ ورود، تاخیر را بعد از مهلت مجاز تنظیم‌شدهٔ مدیر و معافیت حساب می‌کنند؛ جریمه هم با قانون جریمهٔ تنظیم‌شدهٔ مدیر محاسبه می‌شود. همان عددی که در گزارش است.',
  ] },
  { v: '2.21.74', items: [
    'پیام ورود تاخیرکننده حالا جریمهٔ همان تاخیر را نشان می‌دهد (مثلاً ۲ دقیقه × ۳۰٬۰۰۰ = ۶۰٬۰۰۰)، حتی وقتی غیبتی در کار نیست. قبلاً این مبلغ فقط در صورت غیبت نشان داده می‌شد.',
  ] },
  { v: '2.21.73', items: [
    'شناسهٔ تلگرام هر کارمند حالا در مشخصات همان فرد (تب کاربران) ثبت می‌شود و از تب تلگرام حذف شد.',
    'مدیران همهٔ پیام‌ها را کامل دریافت می‌کنند (بدون تنظیم). تنظیم پیام‌ها فقط برای پرسنل است و یک تنظیم کلی برای همه دارد.',
  ] },
  { v: '2.21.72', items: [
    'پیام‌های دلخواه برای مدیران: متن را در داشبورد Cloudflare در متغیر ADMIN_NOTICES می‌نویسید (بدون ساخت در سایت). هر پیام با تاریخ شروع و پایان اختیاری، یک‌بار برای هر مرورگر نشان داده می‌شود؛ اگر JSON خراب باشد، هشدار قرمز بالای پنل نشان داده می‌شود.',
  ] },
  { v: '2.21.71', items: [
    'قفل تسویه: تسویهٔ دلخواه، لغو آن و تسویهٔ بازه‌ای فقط یکی‌یکی اجرا می‌شوند تا اگر دو نفر همزمان ثبت کنند، یک روز دوبار کم نشود. اگر عملیات دیگری در حال انجام باشد، پیام «چند ثانیه صبر کنید» نشان داده می‌شود.',
  ] },
  { v: '2.21.70', items: [
    'تسویه مبلغ دلخواه در سیاست جریمه: مدیر می‌تواند بخشی از بدهی یک نفر، یا بخشی از بدهی چند نفر را با مبلغ جدا برای هر نفر (یا یک مبلغ برای همه) کم کند. مبلغ از قدیمی‌ترین جریمه‌ها کم می‌شود و در تاریخچه ثبت می‌شود که از کدام روز چقدر کم شده است.',
    'پیام‌های ورود کارمند و مبلغ «مانده بدهی کل» بعد از هر تسویهٔ دلخواه، بدهی باقی‌مانده را نشان می‌دهند. تسویه‌های دلخواه با ثبت لغو، برگشت‌پذیرند و هیچ ردیفی پاک نمی‌شود.',
  ] },
  { v: '2.21.69', items: [
    'پیام‌های تلگرام به کارمندان: ورود، بازگشت، خروج، تاخیر (مدت، جریمهٔ همان تاخیر، مانده بدهی کل) و جابه‌جایی جنس؛ شناسهٔ تلگرام هر کارمند در بخش تلگرام ثبت می‌شود و هر نوع پیام و قالب آن از پنل مدیر روشن/خاموش می‌شود.',
  ] },
  { v: '2.21.68', items: [
    'مهلت مجاز تاخیر: مدیر در تنظیمات تعیین می‌کند چند دقیقه بعد از شروع شیفت هنوز تاخیر حساب نشود؛ فقط زمان بیشتر از این مهلت تاخیر و جریمه می‌شود (برای همهٔ شیفت‌ها یکسان).',
  ] },
  { v: '2.21.67', items: [
    'پیام وسط صفحه: متن و آیکون وسط‌چین شدند؛ آیکون وسط کارت دکمهٔ بستن است و کلیک روی پس‌زمینه هم پیام را می‌بندد.',
  ] },
  { v: '2.21.66', items: [
    'پیام وسط صفحه: پس‌زمینهٔ تیرهٔ نیمه‌شفاف روی کل صفحه؛ کارت با گرادیان رنگی، حاشیهٔ ظریف، آیکون شیشه‌ای، عنوان و یادداشت خواناتر و سایه‌های حرفه‌ای‌تر.',
  ] },
  { v: '2.21.65', items: [
    'پیام وسط صفحه دیگر داخل کارت اصلی قرار ندارد؛ پس‌زمینهٔ آن کل صفحه را می‌پوشاند و به‌خاطر فیلتر بلور کارت، سیاه و محدود به کارت دیده نمی‌شود.',
  ] },
  { v: '2.21.64', items: [
    'کارت پیام‌های وسط صفحه بزرگ‌تر شد، پس‌زمینهٔ تیره کاملاً مات است و کارت رنگ یکنواخت با متن سفید دارد تا پیام‌ها خوانا باشند.',
  ] },
  { v: '2.21.63', items: [
    'پیام‌های ورود، خروج و خطا (مثل «شناسه‌ای با این عدد پیدا نشد») حالا وسط صفحه با پس‌زمینهٔ تیره نمایش داده می‌شوند، نه زیر فرم.',
  ] },
  { v: '2.21.62', items: [
    'کارت‌های «جمع تاخیر امروز» و «جمع خروج از مجموعه (وسط کار)» از داشبورد حذف شدند.',
  ] },
  { v: '2.21.61', items: [
    'کاربری که خروجش ثبت نشده (مثلاً با استثنا که خروج خودکار نمی‌گیرد) و شیفت بعدی را ثبت ورود می‌کند: ردیف شیفت قبلی در پایان همان شیفت بسته می‌شود (خروج خودکار) و ورود شیفت بعدی ثبت می‌شود؛ دیگر ورود به‌عنوان خروج با ساعت ورود ثبت نمی‌شود.',
  ] },
  { v: '2.21.60', items: [
    'غیبت فقط برای شیفتی ثبت می‌شود که هیچ حضوری در آن نبوده (یا کل روز)؛ دیر آمدن و خروج وسط کار دیگر به‌عنوان غیبت حساب نمی‌شوند.',
    'داشبورد مدیر: دو کارت جدید «جمع تاخیر امروز» و «جمع خروج از مجموعه (وسط کار)» اضافه شد.',
  ] },
  { v: '2.21.59', items: [
    'غیبت صریح‌تر نوشته می‌شود: «غایب در شیفت ۱» یا «غایب در شیفت ۱ و ۲» و برای کل روز «غایب کل روز»؛ بدون ذکر ساعت شیفت، در گزارش تلگرام، پیام ورود و تسویه.',
  ] },
  { v: '2.21.58', items: [
    'گزارش‌گیری تلگرام: گزینهٔ «دیروز» به دکمه‌های /report و دستور /report yesterday اضافه شد.',
  ] },
  { v: '2.21.57', items: [
    'پنل مدیر: پنجرهٔ «همهٔ طرف‌های بیرونی» پهن‌تر شد و هر طرف به‌صورت کارت نمایش داده می‌شود (۳ ستون در دسکتاپ، ۲ ستون در تبلت، ۱ ستون در موبایل) تا بدون اسکرولر دیده شود.',
  ] },
  { v: '2.21.56', items: [
    'جابه‌جایی جنس: فرم در دو پنل چیده شد (اطلاعات ثبت سمت چپ، اقلام و دکمه‌ها سمت راست) و پنجره پهن‌تر شد تا بدون اسکرولر دیده شود.',
  ] },
  { v: '2.21.55', items: [
    'جابه‌جایی جنس: پنجرهٔ فرم پهن‌تر شد و فیلدها در دو ستون چیده شدند تا در دسکتاپ نیازی به اسکرول نباشد؛ در موبایل تک‌ستونه می‌ماند.',
  ] },
  { v: '2.21.54', items: [
    'جابه‌جایی جنس: هیچ فیلدی مقدار پیش‌فرض ندارد (ثبت‌کننده، جهت، کارمند، تحویل‌گیرنده و تعداد خالی هستند و باید انتخاب یا وارد شوند).',
  ] },
  { v: '2.21.53', items: [
    'پنل مدیر: وقتی ورود با چهره خاموش است، دکمهٔ «ثبت چهره» قفل و کم‌رنگ است و سرور هم ثبت چهره را نمی‌پذیرد. حذف چهره همچنان ممکن است.',
  ] },
  { v: '2.21.52', items: [
    'ورود با چهره: با متغیر FACE_ENABLED (on/off) روشن یا خاموش می‌شود؛ پیش‌فرض خاموش است.',
    'ورود با چهره: وقتی خاموش است، دکمه کم‌رنگ و «به‌زودی» است و با نشانگر موس یا لمس، پیام «اشتراک شما این بخش را شامل نمی‌شود» نشان داده می‌شود. سرور هم تطابق را نمی‌پذیرد.',
  ] },
  { v: '2.21.51', items: [
    'ورود با چهره: باگ دو بار باز شدن دوربین (شنونده‌های تکراری دکمه) برطرف شد؛ دیگر نتیجهٔ تصادفی نمی‌دهد.',
    'ثبت چهره: اگر ۵ عکس با هم نمی‌خوانند (چند نفر یا حرکت)، ذخیره نمی‌شود و دوباره گرفته می‌شود.',
    'ورود با چهره: چهره‌های ثبت‌شده در حافظهٔ سرور کش می‌شوند تا تطابق سریع‌تر انجام شود.',
  ] },
  { v: '2.21.50', items: [
    'ورود با چهره: خط تشخیصی (نزدیک‌ترین پرسنل، فاصله، تعداد رأی و آستانه) زیر کادر نمایش داده می‌شود.',
  ] },
  { v: '2.21.49', items: [
    'ورود با چهره: کتابخانه و مدل‌های تشخیص چهره از همین دامنه به مرورگر داده می‌شوند و دیگر مستقیم از CDN خوانده نمی‌شوند (مشکل اتصال به CDN در برخی شبکه‌ها).',
  ] },
  { v: '2.21.48', items: [
    'ورود با چهره: ورود و خروج پشت‌سرهم پایدارتر شد؛ تطابق از پنج فریم آخر بررسی می‌شود و مهلت اسکن به ۱۰ ثانیه رسید.',
  ] },
  { v: '2.21.47', items: [
    'ورود با چهره: اگر چهره در حدود ۷ ثانیه تطابق نداشت، پیام «چهره مطابقت ندارد» نشان داده می‌شود و صفحه بسته می‌شود.',
    'ورود با چهره: تطابق پایدارتر شد (آستانهٔ استاندارد ۰٫۶ و تأیید با دو فریم از سه فریم آخر). خطای بارگذاری کتابخانه پیام درست می‌دهد.',
  ] },
  { v: '2.21.46', items: [
    'ثبت چهره (پنل مدیر): حرکت‌ها برداشته شد. کاربر جلوی دوربین می‌ایستد و چند عکس گرفته می‌شود.',
    'ورود با چهره: حرکت‌ها برداشته شد؛ به محض تطابق، ثبت انجام می‌شود.',
  ] },
  { v: '2.21.45', items: [
    'ورود با چهره: تشخیص زنده (حرکت) از صفحهٔ ثبت حذف شد. به محض تطابق چهره با چهرهٔ ثبت‌شده، ثبت انجام می‌شود، دوربین بسته می‌شود و پیام «ثبت با موفقیت انجام شد» نشان داده می‌شود.',
  ] },
  { v: '2.21.44', items: [
    'ورود با چهره: در ثبت مدیر، برای هر حرکت (روبه‌رو، چپ، راست، بالا/پایین، پلک) یک عکس گرفته می‌شود. در صفحهٔ ثبت، فقط یک حرکت تصادفی خواسته می‌شود و با عکس همان حرکت تطابق داده می‌شود.',
  ] },
  { v: '2.21.43', items: [
    'ورود با چهره: به‌جای چالش‌های سخت‌گیرانه، اسکن مرحله‌ای (روبه‌رو، چپ، راست، بالا و پایین، پلک) انجام می‌شود و هیچ مرحله‌ای باعث خطای کل کار نمی‌شود. تطابق با چند فریم انجام می‌شود.',
    'مدیر: ثبت چهره هم با همین مراحل انجام می‌شود و تا ۱۲ نمونه ذخیره می‌شود.',
  ] },
  { v: '2.21.42', items: [
    'ورود با چهره: تشخیص پلک و سر چرخاندن نسبی شد (بر اساس حالت اولیهٔ همان چهره) و مهلت هر چالش به ۸ ثانیه رسید. زیر پیام، مقدار سر و چشم نشان داده می‌شود.',
  ] },
  { v: '2.21.41', items: [
    'ورود با چهره: اگر کتابخانه یا مدل‌های چهره بارگذاری نشوند، بعد از ۲۰ ثانیه پیام مشخص خطا نشان داده می‌شود (قبلاً صفحه بی‌پایان «در حال بارگذاری» می‌ماند).',
  ] },
  { v: '2.21.40', items: [
    'ورود با چهره (دمو): دکمهٔ «ورود با چهره» زیر «تایید» اضافه شد. تشخیص چهره روی دستگاه خود کاربر انجام می‌شود و سرور فقط مقایسه می‌کند. با چالش‌های سر چرخاندن و پلک زدن، و در صورت تطابق فقط «ثبت شد» + نام نمایش داده می‌شود؛ هیچ ورود یا خروجی ثبت نمی‌شود.',
    'مدیر: در فهرست کاربران، دکمهٔ «ثبت چهره» برای هر پرسنل (۵ عکس)، «حذف چهره» و «پاک کردن همهٔ چهره‌ها» اضافه شد.',
  ] },
  { v: '2.21.39', items: [
    'پیام ورود در تلگرام: برای کسی که با تاخیر آمده و استثنا دارد، خط «دارای استثنا» اضافه می‌شود.',
  ] },
  { v: '2.21.38', items: [
    'جابه‌جایی جنس (صفحهٔ ثبت): دکمه‌های «ثبت» و «انصراف» همیشه پایین صفحه دیده می‌شوند و بزرگ‌تر شدند.',
  ] },
  { v: '2.21.37', items: [
    'جابه‌جایی جنس (صفحهٔ ثبت): اسکرولر داخلی بخش اجناس حذف شد؛ همهٔ اقلام یک‌جا دیده می‌شوند و در صورت نیاز کل صفحه پایین می‌رود.',
  ] },
  { v: '2.21.36', items: [
    'جابه‌جایی جنس: فرم کارمند فوری باز می‌شود؛ فهرست از قبل در پس‌زمینه گرفته می‌شود و سرور هم برای فرم فقط یک رفت‌وآمد به دیتابیس دارد (قبلاً سه بار).',
  ] },
  { v: '2.21.35', items: [
    'زیرساخت پیامک (غیرفعال): شمارهٔ موبایل مدیران و کارمندان، گزینه‌های ارسال پیامک و صف پیامک اضافه شد. هیچ سرویسی متصل نیست و هیچ پیامکی ارسال نمی‌شود.',
  ] },
  { v: '2.21.34', items: [
    'جابه‌جایی جنس: صفحه خیلی سریع‌تر باز می‌شود؛ فرم ویرایش هر ثبت فقط وقتی باز شود بارگذاری می‌شود.',
  ] },
  { v: '2.21.33', items: [
    'جابه‌جایی جنس: فیلدهای «از تاریخ» و «تا تاریخ» در فیلتر، تقویم شمسی همان صفحه‌های دیگر را باز می‌کنند.',
  ] },
  { v: '2.21.32', items: [
    'جابه‌جایی جنس: پنجرهٔ همهٔ طرف‌های بیرونی گوشه‌های گرد و ظاهر نرم‌تری دارد.',
  ] },
  { v: '2.21.31', items: [
    'جابه‌جایی جنس: پنجرهٔ همهٔ طرف‌های بیرونی حدود ۲۰ درصد بزرگ‌تر شد.',
  ] },
  { v: '2.21.30', items: [
    'جابه‌جایی جنس: پنجرهٔ همهٔ طرف‌های بیرونی کوچک‌تر شد و سرستون‌های «نام / وضعیت / عملیات» هنگام اسکرول ثابت می‌مانند.',
  ] },
  { v: '2.21.29', items: [
    'جابه‌جایی جنس: وقتی پنجرهٔ همهٔ طرف‌های بیرونی باز است، صفحهٔ پشت آن ثابت می‌ماند.',
  ] },
  { v: '2.21.28', items: [
    'جابه‌جایی جنس: پنجرهٔ همهٔ طرف‌های بیرونی بدون اسکرولر است و تمام نام‌ها بدون جابه‌جایی دیده می‌شوند.',
  ] },
  { v: '2.21.27', items: [
    'جابه‌جایی جنس: با زدن «نمایش بیشتر»، همهٔ طرف‌های بیرونی در پنجرهٔ جداگانه از بالای فهرست نمایش داده می‌شوند.',
  ] },
  { v: '2.21.26', items: [
    'جابه‌جایی جنس: فهرست طرف‌های بیرونی ابتدا فقط دو نفر را نشان می‌دهد؛ با «نمایش بیشتر» بقیه دیده می‌شوند.',
  ] },
  { v: '2.21.25', items: [
    'تعطیلی رسمی در روزی که کاری نیست (مثلاً جمعه) کلاً تعطیل است: ورود ثبت نمی‌شود و غیبت یا رکورد دیگری برای کارمندان ثبت نمی‌شود، حتی اگر «شیفت ۲ فعال» انتخاب شده باشد.',
  ] },
  { v: '2.21.24', pop: true, items: [
    'تسویه جریمه به صورت بازه‌ای در دسترس است: یک بازهٔ تاریخ را انتخاب کنید، مانده را ببینید و سپس تسویه کنید.',
    'قسمت جابه‌جایی جنس (اجناس) باز شده و آماده استفاده است.',
    'فیلدهای تاریخ صفحهٔ سیاست جریمه حالا تقویم شمسی باز می‌کنند، مثل بقیهٔ صفحه‌ها.',
  ] },
  { v: '2.21.23', items: [
    'گزارش /report: «جمع جریمه‌ها» حذف شد و فقط جریمهٔ هر نفر می‌ماند. در گزارش امروز، کسانی که اصلاً نیامده‌اند و شیفت‌هایشان تمام شده، غیبت روز یا شیفت دارند.',
  ] },
  { v: '2.21.22', items: [
    'گزارش /report: مدیر بعد از انتخاب بازه، نوع گزارش را انتخاب می‌کند: «با جزئیات» (ریز شیفت، غیبت، خروج وسط کار و مبلغ کل) یا «بدون جزئیات» (ساختار قبلی).',
  ] },
  { v: '2.21.21', items: [
    'غیبت در گزارش‌ها و پیام ورود: «غیبت روز» (هیچ ردیفی نباشد) و «غیبت شیفت» (شیفت تمام‌شده‌ای بدون ردیف) جدا نشان داده می‌شوند، با تاریخ هر روز.',
  ] },
  { v: '2.21.20', items: [
    'گزارش /report و پیام ورود: جمع کل انتهای پیام حذف شد؛ متن «مبلغ کل جریمه‌ها» به «مبلغ کل جریمه‌ها» تغییر کرد.',
    'جریمهٔ خروج خودکار سیستم در ریز شیفت، کنار مبلغش با عنوان «خروج خودکار» نشان داده می‌شود.',
  ] },
  { v: '2.21.19', items: [
    'گزارش /report: در هر گزارش برای هر شیفت هر روز، مدت تاخیر و مبلغ جریمهٔ همان شیفت و تعداد خروج وسط کار و مبلغ کل جریمه‌هأ تا الان اضافه شد.',
  ] },
  { v: '2.21.18', items: [
    'پیام ورود با تاخیر: اگر همان روز غیبت هم ثبت شده باشد، مبلغ جریمهٔ این تاخیر و مبلغ کل جریمه‌هأ فرد هم در پیام می‌آید. بدون غیبت، پیام مثل قبل است.',
  ] },
  { v: '2.21.17', items: [
    'تسویه با حقوق: ستون «جریمه‌ها» به سمت چپ جدول چسبیده شد؛ ترتیب نفر، مانده و جریمه‌ها بدون تغییر است.',
  ] },
  { v: '2.21.16', items: [
    'تسویه با حقوق: ستون مبلغ‌ها کاملاً زیر هم و راست‌چین شد؛ دکمه‌های مرتب‌سازی حذف شدند.',
    'تسویه با حقوق: پیش از تسویه، پنجرهٔ تأیید نشان داده می‌شود (بازه، تعداد نفرات و جمع کل). تا وقتی «بله، تسویه کن» زده نشود، هیچ چیزی ثبت نمی‌شود.',
  ] },
  { v: '2.21.15', items: [
    'تاریخ‌ها با ترتیب خوانش راست‌به‌چپ (روز، ماه، سال) نمایش داده می‌شوند؛ در ردیف‌ها و متن‌های کوتاه به‌صورت ماه/روز (مثل ۰۸/۱۶).',
    'تسویه با حقوق: در پنجرهٔ جزئیات ستون «ردیف» اضافه شد؛ مبلغ‌ها هم‌تراز شدند و با کلیک روی عنوان ستون‌های نفر، مانده و جریمه‌ها می‌توان جدول را مرتب کرد.',
  ] },
  { v: '2.21.14', items: [
    'تسویه با حقوق: متن ردیف‌ها کوتاه شد (تاریخ، دلیل، شیفت و مبلغ)؛ در پنجرهٔ جزئیات هر نفر جمع کل جریمه‌ها و یک ردیف «جمع» اضافه شد.',
  ] },
  { v: '2.21.13', items: [
    'تسویه با حقوق: هر جریمه شیفتی که آن را ساخته (تاخیر، خروج زودهنگام، خروج خودکار یا غیبت) کنارش نشان داده می‌شود؛ رنگ پنجره‌ها با تم روشن و تاریک سایت هماهنگ شد.',
  ] },
  { v: '2.21.12', items: [
    'تسویه با حقوق: نمایش جریمه‌ها ساده‌تر شد؛ در هر ردیف یک جریمه با تاریخ و دلیل، و دکمهٔ «+N مورد» برای دیدن بقیه در جدول.',
  ] },
  { v: '2.21.11', items: [
    'تسویه با حقوق حالا بازه‌ای است: مدیر از تا هر تاریخ را انتخاب و مانده را ببیند؛ جریمه‌ها با تاریخ و دلیل نمایش داده می‌شوند و هیچ داده‌ای پاک نمی‌شود.',
  ] },
  { v: '2.21.10', items: [
    'رفع خطای «جدول تسویه پیدا نشد» روی دیتابیس‌هایی که از نسخهٔ قبلی (با شمارهٔ نسخهٔ بالاتر) مانده‌اند.',
  ] },
  { v: '2.21.9', items: [
    'تسویه جریمه با حقوق: در سیاست جریمه، مدیر می‌تواند جریمه‌های تا یک تاریخ را تسویه کند؛ مانده بعد از آن تاریخ دوباره از صفر جمع می‌شود و تاریخچهٔ تسویه‌ها پاک نمی‌شود.',
  ] },
  { v: '2.21.8', items: [
    'ربات تلگرام: /report حالا دکمه‌های امروز، ۳ روزه، یک هفته و یک ماه نشان می‌دهد؛ گزارش همان بازهٔ انتخاب‌شده را می‌فرستد.',
  ] },
  { v: '2.21.7', items: [
    'نام «امانت و معامله» به «جابه‌جایی جنس» تغییر کرد؛ قابلیت حالا به‌صورت پیش‌فرض روشن است (با متغیر LEDGER_ENABLED=off می‌شود خاموشش کرد).',
    'خروجی CSV: مقدارهایی که با = + - @ شروع شوند دیگر در Excel به‌عنوان فرمول اجرا نمی‌شوند.',
  ] },
  { v: '2.21.6', items: [
    'نسخهٔ پایدار: بدون پنل ویژه؛ بخش‌های قبلی پنل مدیر بدون تغییر.',
  ] },
  { v: '2.21.5', items: [
    'پیام خروج لحظه‌ای برای کسی که استثنای همان روز دارد، با تگ «🔖 این شیفت استثنا داشته» ارسال می‌شود.',
  ] },
  { v: '2.21.4', items: [
    'خروجی که داخل بازهٔ «خروج نهایی» شیفت باشد دیگر در جدول «خروج‌های وسط کار» (گزارش، اکسل و بکاپ) ثبت نمی‌شود؛ پیام تلگرامش هم ارسال نمی‌شود.',
  ] },
  { v: '2.21.3', pop: true, items: [
    'صفحهٔ استثناها: هر نفر یک کارت دارد؛ با زدن روی اسمش همهٔ استثناهایش باز می‌شود و هر کدام را می‌توانید جدا ببینید و ویرایش کنید.',
  ] },
  { v: '2.21.2', pop: true, items: [
    'گزارش «خروج‌های وسط کار»: خروج بدون بازگشتِ کسی که در استثنای همان شیفت است، با برچسب «🔖 استثنا» نشان داده می‌شود؛ بقیهٔ ردیف‌ها بدون تغییر.',
    'برگهٔ اکسل و بکاپ هم همین برچسب را دارند.',
  ] },
  { v: '2.21.1', items: [
    'خروج خودکار برای کسی که استثنای همان شیفتش هنوز فعال است انجام نمی‌شود؛ بعد از پایان استثنا مثل قبل عمل می‌شود.',
    'پیام «خروج توسط سیستم» برای کسی که در استثنا بوده ارسال نمی‌شود؛ خروج خود فرد همان‌طور که زده ثبت می‌شود.',
    'در پیام‌های تلگرام، اگر شخص در آن شیفت استثنا داشته، خط «🔖 این شیفت استثنا داشته» اضافه می‌شود.',
  ] },
  { v: '2.21.0', items: [
    'جابه‌جایی جنس (نسخهٔ ۳): ثبت خروج یا ورود جنس مغازه؛ کارمند مسئول و طرف بیرونی از فهرست؛ اگر پرداخت شده باشد مبلغ ثبت می‌شود، وگرنه قیمت حدودی اختیاری است.',
    'پنل مدیر: مدیریت طرف‌های بیرونی، فیلتر، خروجی CSV، ویرایش و حذف با گزارش تغییرات.' ] },
  { v: '2.20.6', items: [
    'جابه‌جایی جنس: دکمهٔ کم‌رنگ «به‌زودی» بالای فیلد وارد کردن عدد نمایش داده می‌شود.' ] },
  { v: '2.20.5', items: [
    'جابه‌جایی جنس: ورود به فرم بدون شناسه؛ ثبت‌کننده در فرم از فهرست کارکنان انتخاب می‌شود.' ] },
  { v: '2.20.4', items: [
    'پاپ‌آپ تغییرات: دیگر برای هر نسخهٔ جدید نشان داده نمی‌شود؛ فقط برای نسخه‌هایی که صریحاً اعلام شده‌اند.' ] },
  { v: '2.20.3', items: [
    'جابه‌جایی جنس: دیگر لازم نیست شناسه را بالای صفحه وارد کنید. دکمه مستقیم پاپ‌آپ را باز می‌کند و شناسه ۵ رقمی داخل همان پاپ‌آپ گرفته می‌شود.' ] },
  { v: '2.20.2', items: [
    'جابه‌جایی جنس: وقتی قابلیت خاموش است، دکمهٔ «جابه‌جایی جنس» در صفحهٔ حضور و بخش «جابه‌جایی جنس» در پنل کم‌رنگ و با نوشتهٔ «به‌زودی» نمایش داده می‌شوند. با روشن شدن متغیر LEDGER_ENABLED، بخش کامل فعال می‌شود.' ] },
  { v: '2.20.1', items: [
    'جابه‌جایی جنس: به‌جای تیک «امانت است»، کلید «تسویه شده یا نه؟» آمد. اگر تسویه شده باشد فیلد مبلغ و حساب باز می‌شود؛ اگر نه، سیستم خودش ثبت را امانت در نظر می‌گیرد.',
    'تحویل‌دهنده می‌تواند بیرونی (مثلاً فروشگاه) باشد؛ نام آن نوشته می‌شود و در پنل و تلگرام با «(بیرونی)» نشان داده می‌شود.',
    'قابلیت با متغیر LEDGER_ENABLED (on/off) در تنظیمات Worker روشن یا خاموش می‌شود؛ بدون تغییر کد. پیش‌فرض: خاموش.' ] },
  { v: '2.20.0', items: [
    'جابه‌جایی جنس: دکمهٔ «جابه‌جایی جنس» در صفحهٔ حضور فعال شد؛ کارمند با شناسهٔ ۵ رقمی، چند جنس را در یک ثبت (خرید، امانت یا پس دادن) می‌فرستد.',
    'پنل مدیر: صفحهٔ «جابه‌جایی جنس» با فیلتر کارمند، نوع، جستجوی جنس و بازهٔ تاریخ؛ خروجی CSV برای Excel؛ ویرایش و حذف هر ثبت با گزارش تغییرات.',
    'هر ثبت جدید به تلگرام مدیران فرستاده می‌شود. هیچ وضعیت یا حسابداری ندارد و ثبت‌ها به هم وصل نمی‌شوند.' ] },
  { v: '2.19.13', items: [
    'صفحهٔ حضور و غیاب: دکمهٔ «جابه‌جایی جنس» اضافه شد؛ فعلاً کم‌رنگ است و نوشتهٔ «به‌زودی» دارد.' ] },
  { v: '2.19.12', items: [
    'پشتیبان‌گیری: دستور نصب هر دستگاه در کارت خودش است؛ نام فایل و مسیر Downloads از قبل پر شده و با یک کلیک کپی می‌شود.' ] },
  { v: '2.19.11', items: [
    'تلگرام: اگر خروج فرد داخل بازهٔ «خروج نهایی» باشد، پیام «پس از خروج وسط کار بازگشتی ثبت نشد» دیگر فرستاده نمی‌شود.' ] },
  { v: '2.19.10', items: [
    'پاپ‌آپ به‌روزرسانی: کسی که برای اولین بار وارد می‌شود، همهٔ تغییرات قبلی را که ندیده می‌بیند.',
    'کسی که قبلاً آمده، فقط تغییرات جدیدتر از آخرین نسخه‌ای که دیده را می‌بیند.' ] },
  { v: '2.19.9', items: [
    'پشتیبان‌گیری: در بالای صفحه، هر دستگاه با درایوهای ذخیره‌شده‌اش (مثلاً درایو D و F) و مسیر فایل هر درایو نمایش داده می‌شود.',
    'کارت هر دستگاه هم فهرست درایوهایش را نشان می‌دهد.' ] },
  { v: '2.19.8', items: [
    'استثناها ساده‌تر شد: برای هر شیفت فقط «معاف از ساعت»، «تا ساعت» و «خروج زودتر مجاز (دقیقه)» تعیین می‌شود.',
    'گام و تعداد گام حذف شد؛ کارت هر استثنا خلاصهٔ کامل را نشان می‌دهد.' ] },
  { v: '2.19.7', items: [
    'پاپ‌آپ به‌روزرسانی با رنگ‌ها و قالب پنل هماهنگ شد و متن آن واضح‌تر است؛ تب «تغییرات» حذف شد.',
    'پاکسازی داده‌ها: انتخاب «بازهٔ تاریخ» (از تاریخ تا تاریخ) به جای یک تاریخ.',
    'تقویم انتخاب تاریخ متوسط‌تر شد و در پاکسازی بالای فیلد باز می‌شود.',
    'استثناها: خروج زودتر مجاز (شروع معافیت، گام و تعداد) برای هر شخص و هر شیفت، حالا روی کارت استثنا خلاصه می‌شود.' ] },
  { v: '2.19.6', items: [
    'پاپ‌آپ «پنل به‌روزرسانی شد» بعد از هر نسخهٔ جدید فقط یک‌بار در هر مرورگر نمایش داده می‌شود.' ] },
  { v: '2.19.5', items: [
    'استثناها: برای هر شیفت «شروع معافیت» و «خروج زودتر مجاز» (گام ۱ تا ۶۰ دقیقه × تعداد، انتخاب مدیر).',
    'خروج زودتر از مجاز جریمه می‌شود؛ غیبت و پیام خروج هم با همین قانون حساب می‌شوند.' ] },
  { v: '2.19.4', items: [
    'خروج تا ساعت معافیت جریمهٔ زودهنگام ندارد؛ فقط خروج بعد از ساعت معافیت حساب می‌شود.' ] },
  { v: '2.19.3', items: [
    'پاکسازی: انتخاب سوابق و شیفت‌ها، پاپ‌آپ تأیید و پاپ‌آپ کد تلگرام.',
    'کادر وارد کردن کد از صفحه حذف شد.' ] },
  { v: '2.19.2', items: [
    'پیام تلگرام «بازگشت ثبت نشد» دیگر نمی‌گوید شیفت توسط سیستم بسته شده است.' ] },
  { v: '2.19.1', items: [
    'پشتیبان‌گیری: چند دستگاه با کلید جدا و چند مسیر برای هر دستگاه، با نتیجهٔ جدا برای هر مسیر.' ] },
];
/** پاپ‌آپ یک‌باره برای مدیران: فقط یک پیام. با تغییر POPUP_ID، پیام برای همهٔ مرورگرها دوباره نشان داده می‌شود */
const POPUP_ID = 'staff_msg_v1';
const POPUP_KEY = 'admin_seen_popup';   // در localStorage مرورگر: شناسهٔ آخرین پاپ‌آپ دیده‌شده
const POPUP_TEXT = 'قابلیت دریافت پیام برای پرسنل فراهم گردید.';

/** پاپ‌آپ: فقط اگر این مرورگر این پیام را هنوز ندیده باشد نشان داده می‌شود */
function updatePopup() {
  return `
  <div id="updPop" class="upd-pop" hidden role="dialog" aria-modal="true">
    <div class="upd-box">
      <div class="upd-head">
        <div class="upd-ico">${icon('info', 22)}</div>
        <p class="upd-text">${h(POPUP_TEXT)}</p>
      </div>
      <div class="upd-row"><button type="button" class="btn-s auto" id="updClose">متوجه شدم</button></div>
    </div>
  </div>
  <style>
    .upd-pop { position: fixed; inset: 0; background: rgba(15, 23, 42, .5); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 200; }
    .upd-pop[hidden] { display: none; }
    .upd-box { background: var(--surface, #fff); color: var(--text); border: 1px solid var(--line); border-radius: 18px; padding: 20px; width: 100%; max-width: 420px; box-shadow: var(--shadow-lg); }
    .upd-head { display: flex; align-items: center; gap: 12px; }
    .upd-ico { flex: none; width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--hover); color: var(--c1); }
    .upd-text { margin: 0; font-size: 15px; line-height: 1.9; color: var(--text); }
    .upd-row { display: flex; justify-content: flex-end; margin-top: 18px; }
  </style>
  <script>
    (function () {
      var K = '${POPUP_KEY}', ID = '${POPUP_ID}';
      var box = document.getElementById('updPop');
      var seen;
      try { seen = localStorage.getItem(K); } catch (e) { return; }   // مرورگر حافظه ندارد: پاپ‌آپ نشان داده نمی‌شود
      if (seen === ID) return;   // این مرورگر قبلاً دیده است
      box.hidden = false;
      function seenNow() { try { localStorage.setItem(K, ID); } catch (e) {} box.hidden = true; }
      document.getElementById('updClose').onclick = seenNow;
      box.addEventListener('click', function (e) { if (e.target === box) seenNow(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) seenNow(); });
    })();
  </script>`;
}

/* ---------- پیام‌های دلخواه برای مدیران (متغیر ADMIN_NOTICES در تنظیمات Worker) ----------
   متن را در داشبورد Cloudflare می‌نویسید؛ نیازی به ساخت آن داخل سایت نیست. هر پیام یک‌بار برای هر مرورگر نشان داده می‌شود. */
const NOTICE_TYPES = { info: 1, warning: 1, important: 1 };
const NOTICE_MAX = 20;
/** تاریخ شمسی معتبر (سال بین ۱۳۰۰ و ۱۵۰۰) یا '' ؛ تاریخ میلادی مثل 2026-11-30 رد می‌شود */
function jalaliNoticeDate(v) {
  const n = normJdate(String(v));
  const y = n ? +n.slice(0, 4) : 0;
  return y >= 1300 && y <= 1500 ? n : '';
}
/** وضعیت پیام‌ها برای امروز: فهرست پیام‌های فعال و خطا (اگر متغیر خراب باشد) */
function adminNoticeState(env, today) {
  const raw = env && env.ADMIN_NOTICES;
  if (raw === undefined || String(raw).trim() === '') return { list: [], error: '' };
  let arr;
  try { arr = JSON.parse(String(raw)); } catch (e) { return { list: [], error: 'JSON معتبر نیست (' + e.message + ')' }; }
  if (!Array.isArray(arr)) return { list: [], error: 'باید یک فهرست [ ... ] باشد' };
  const list = [];
  for (const x of arr.slice(0, NOTICE_MAX)) {
    if (!x || typeof x !== 'object') continue;
    const id = String(x.id ?? '').trim().slice(0, 60);
    if (!id) continue;
    const from = x.from ? jalaliNoticeDate(x.from) : '';
    const to = x.to ? jalaliNoticeDate(x.to) : '';
    if ((x.from && !from) || (x.to && !to)) return { list: [], error: 'تاریخ from/to باید شمسی و مثل 1405/09/10 باشد (پیام ' + id + ')' };
    if (from && today < from) continue;
    if (to && today > to) continue;
    list.push({ id, title: String(x.title ?? '').slice(0, 120), text: String(x.text ?? '').slice(0, 2000), type: NOTICE_TYPES[x.type] ? x.type : 'info' });
  }
  return { list, error: '' };
}
/** پاپ‌آپ پیام‌ها: متن با textContent ساخته می‌شود (بدون تزریق HTML) */
function adminNoticesPopup(list) {
  return `
  <div id="ntcPop" class="ntc-pop" hidden role="dialog" aria-modal="true" aria-labelledby="ntcTitle">
    <div class="ntc-box">
      <h3 id="ntcTitle">پیام برای مدیران</h3>
      <div id="ntcList"></div>
      <div class="upd-row"><button type="button" class="btn-s auto" id="ntcClose">متوجه شدم</button></div>
    </div>
  </div>
  <style>
    .ntc-pop { position: fixed; inset: 0; background: rgba(15, 23, 42, .5); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 210; }
    .ntc-pop[hidden] { display: none; }
    .ntc-box { background: var(--surface, #fff); color: var(--text); border: 1px solid var(--line); border-radius: 18px; padding: 20px; width: 100%; max-width: 440px; max-height: 86vh; overflow: auto; box-shadow: var(--shadow-lg); }
    .ntc-box h3 { margin: 0; font-size: 17px; color: var(--text); }
    .ntc-item { border-right: 4px solid var(--c1); padding: 8px 12px; margin-top: 10px; background: var(--hover); border-radius: 10px; }
    .ntc-item.warning { border-right-color: #d97706; }
    .ntc-item.important { border-right-color: #dc2626; }
    .ntc-t { font-weight: bold; font-size: 14px; margin-bottom: 4px; color: var(--text); }
    .ntc-x { font-size: 13px; line-height: 1.9; color: var(--text-light); white-space: pre-wrap; }
    .ntc-box .upd-row { display: flex; justify-content: flex-end; margin-top: 18px; }
  </style>
  <script>
    (function () {
      var K = 'admin_notices_seen', items = ${safeJson(list)};
      var box = document.getElementById('ntcPop'), wrap = document.getElementById('ntcList');
      var seen = [];
      try { seen = JSON.parse(localStorage.getItem(K) || '[]') || []; } catch (e) { seen = []; }
      var fresh = items.filter(function (it) { return seen.indexOf(it.id) < 0; });
      if (!fresh.length) return;
      fresh.forEach(function (it) {
        var d = document.createElement('div'); d.className = 'ntc-item ' + it.type;
        if (it.title) { var t = document.createElement('div'); t.className = 'ntc-t'; t.textContent = it.title; d.appendChild(t); }
        var x = document.createElement('div'); x.className = 'ntc-x'; x.textContent = it.text; d.appendChild(x);
        wrap.appendChild(d);
      });
      box.hidden = false;
      function close() {
        var all = seen.concat(fresh.map(function (it) { return it.id; }));
        try { localStorage.setItem(K, JSON.stringify(all.slice(-200))); } catch (e) {}
        box.hidden = true;
      }
      document.getElementById('ntcClose').onclick = close;
      box.addEventListener('click', function (e) { if (e.target === box) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
    })();
  </script>`;
}

async function renderAdmin(X, page, flash, fatal) {
  let content = '';
  if (!fatal) {
    try {
      if (page === 'users') content = await viewUsers(X);
      else if (page === 'report') content = await viewReport(X);
      else if (page === 'shifts') content = await viewShifts(X);
      else if (page === 'overtime') content = await viewOvertime(X);
      else if (page === 'penalties') content = await viewPenalties(X);
      else if (page === 'exceptions') content = await viewExceptions(X);
      else if (page === 'settings') content = await viewSettings(X);
      else if (page === 'archive') content = await viewArchive(X);
      else if (page === 'userdel') content = await viewUserDel(X);
      else if (page === 'telegram') content = await viewTelegram(X);
      else if (page === 'backup') content = await viewBackup(X);
      else if (page === 'ledger') content = await viewLedger(X);
      else content = await viewDashboard(X);
    } catch (e) {
      console.error('admin view error', e && e.stack || e);
      fatal = 'خطا: ' + (e && e.message || e);
    }
  }
  const nst = adminNoticeState(X.env, jalaliToday());
  const inner = adminTopbar(page) + `

  <div class="wrap">
  ${flash ? `<div class="flash ${h(flash[0])}">${h(flash[1])}</div>` : ''}
  ${fatal ? `<div class="flash err" style="animation:none">${h(fatal)}</div>` : ''}
  ${nst.error ? `<div class="flash err" style="animation:none">${h('پیام‌های مدیران نمایش داده نمی‌شود: متغیر ADMIN_NOTICES ' + nst.error + '.')}</div>` : ''}
${fatal ? '' : content}
  </div>
  ${updatePopup()}
  ${nst.list.length ? adminNoticesPopup(nst.list) : ''}`;
  return adminDocument('admin', inner);
}


/* ======================= نشست مدیر، CSRF و محدودیت تلاش ======================= */
const ENC = new TextEncoder();
const b64url = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmacB64(secret, data) {
  const key = await crypto.subtle.importKey('raw', ENC.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, ENC.encode(data))));
}
function safeEq(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
function getCookie(req, name) {
  for (const part of (req.headers.get('cookie') || '').split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return null;
}
let COOKIE_SECURE = true;   // روی Cloudflare (HTTPS) روشن؛ روی سرور داخلی با COOKIE_SECURE=0 خاموش می‌شود
const cookieStr = (name, val, maxAge) => name + '=' + val + '; Path=/; HttpOnly;' + (COOKIE_SECURE ? ' Secure;' : '') + ' SameSite=Strict; Max-Age=' + maxAge;
const SESSION_MS = 12 * 3600 * 1000;

async function makeSession(env, ep = '') {
  const rnd = crypto.getRandomValues(new Uint8Array(8));
  const payload = b64url(ENC.encode(JSON.stringify({ e: Date.now() + SESSION_MS, r: b64url(rnd), ep })));
  return payload + '.' + await hmacB64(env.SECRET, payload);
}
/** نشست معتبر؟ در صورت معتبر بودن X.csrf هم پر می‌شود */
async function readSession(X) {
  const raw = getCookie(X.req, 'sid');
  if (!raw || !X.env.SECRET) return false;
  const [payload, sig] = raw.split('.');
  if (!payload || !sig || !safeEq(sig, await hmacB64(X.env.SECRET, payload))) return false;
  try {
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    if (!(d.e > Date.now())) return false;
    X.sessEp = String(d.ep ?? '');
  } catch (e) { return false; }
  // توکن CSRF فقط به «نسل نشست» وابسته است (نه به بخش تصادفی کوکی)؛
  // چون کوکی با هر بار نمایش صفحه تمدید می‌شود و اگر توکن به آن وابسته بود، ذخیره‌ها «نشست منقضی شده» می‌دادند.
  X.csrf = (await hmacB64(X.env.SECRET, 'csrf|' + X.sessEp)).slice(0, 32);
  return true;
}

async function isThrottled(X, key, max, windowMs) {
  const r = await DB.one(X, 'SELECT n, t FROM login_fails WHERE k = ?', key);
  return { blocked: !!(r && r.n >= max && Date.now() - r.t < windowMs), has: !!r };
}
async function noteFail(X, key, windowMs) {
  const now = Date.now();
  await DB.batch(X, [
    DB.stmt(X, 'INSERT INTO login_fails (k, n, t) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ?2 - t > ?3 THEN 1 ELSE n + 1 END, t = ?2', key, now, windowMs),
    DB.stmt(X, 'DELETE FROM login_fails WHERE t < ?', now - 86400000),
  ]);
}
const clearFail = (X, key) => DB.run(X, 'DELETE FROM login_fails WHERE k = ?', key);

const jsonRes = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const htmlRes = (body, extra = {}) => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });

/* ======================= API ثبت ورود / خروج ======================= */
async function apiPunch(X) {
  const out = (ok, type, message, extra = {}, status = 200) => jsonRes({ ok, type, message, ...extra }, status);
  let fd = null;
  try { fd = await X.req.formData(); } catch (e) { fd = null; }
  const code = normDigits(String((fd && fd.get('code')) ?? '').trim());
  if (!/^\d{5}$/.test(code)) return out(false, 'err', 'شناسه باید یک عدد 5 رقمی باشد.');

  try {
    await ensureMigrated(X);
    const ip = X.req.headers.get('cf-connecting-ip') || 'x';
    const fkey = 'p:' + ip;
    const T = tehranNow();
    const [jy, jm, jd] = g2j(T.gy, T.gm, T.gd);
    const date = fmtJ(jy, jm, jd);
    const time = T.time;
    const nowS = t2s(time);

    // رفت‌وبرگشت اول: خروج خودکار + تنظیمات + محدودیت تلاش + کاربر + آخرین رکورد امروز
    const r1 = await healRetry(X, () => DB.batch(X, [
      autoCloseCandStmt(X, date),
      openRowsStmt(X, date),
      DB.stmt(X, 'SELECT k, v FROM settings'),
      DB.stmt(X, 'SELECT n, t FROM login_fails WHERE k = ?', fkey),
      DB.stmt(X, 'SELECT id, first_name, last_name FROM users WHERE code = ?', code),
    ]));
    setSettingsFrom(X, r1[2].results);
    if (!X._s.holidays_seeded) await seedHolidays(X);
    const acBlocked = await autoCloseApply(X, r1[1].results, date, nowS);
    if (r1[0].results && r1[0].results.length) X.ctx.waitUntil(processAutoClose(X, r1[0].results, acBlocked).catch(e => console.error('auto close notify', e && e.stack || e)));
    const fr = r1[3].results[0] || null;
    if (fr && fr.n >= 20 && Date.now() - fr.t < 600000) return out(false, 'err', 'تعداد تلاش‌های ناموفق زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.', {}, 429);

    const user = r1[4].results[0] || null;
    if (!user) { X.ctx.waitUntil(noteFail(X, fkey, 600000).catch(() => {})); return out(false, 'err', 'شناسه‌ای با این عدد پیدا نشد.'); }
    if (fr) X.ctx.waitUntil(clearFail(X, fkey).catch(() => {}));

    const sch = await schedule(X);
    const name = user.first_name + ' ' + user.last_name;
    const rule = dayRule(sch, date);   // روز تعطیل؟ کدام شیفت‌ها مجازند؟

    // تشخیص شیفت فعلی (در روز تعطیل فقط شیفت‌های مجاز حساب می‌شوند)
    let currentShift = null, blocked = false;
    const exR = excRules(sch, user.id, date);   // شیفت‌های معاف امروز: ورود زودهنگام آزاد است
    for (let idx = 0; idx < sch.shifts.length; idx++) {
      const sh = sch.shifts[idx];
      const openFrom = (exR.get(sh.id) || 0) > nowS ? 0 : t2s(sh.start + ':00') - sch.early * 60;   // ورود زودهنگام فقط تا ساعت معافیت
      if (nowS >= openFrom && nowS < t2s(sh.end + ':00')) {   // sch.early: ورود زودتر از شروع شیفت
        if (rule.open === null || rule.open.includes(idx)) currentShift = idx; else blocked = true;
        break;
      }
    }

    let row = (await DB.all(X, 'SELECT id, shift_idx, shift_id, shift_start, shift_end, in_time, out_time FROM attendance WHERE user_id = (SELECT id FROM users WHERE code = ?) AND work_date = ? ORDER BY id DESC LIMIT 1', code, date))[0] || null;

    // ورود شیفت بعدی وقتی ردیف شیفت قبلی هنوز باز است (خروج فراموش‌شده یا معاف از خروج خودکار):
    // ردیف قبلی در پایان «همان شیفت» بسته می‌شود (با همان قاعدهٔ خروج خودکار) و ورود تازه ثبت می‌شود؛ ورود به‌جای خروج ثبت نمی‌شود
    if (row && row.out_time === null && currentShift !== null && row.shift_idx !== null && +row.shift_idx !== currentShift && row.shift_end && t2s(row.shift_end + ':00') <= nowS) {
      await DB.run(X, `UPDATE attendance SET out_time = CASE WHEN in_time > shift_end || ':00' THEN in_time ELSE shift_end || ':00' END, out_auto = 1 WHERE id = ? AND out_time IS NULL`, row.id);
      row = null;   // از این به بعد ورود جدید است
    }

    // خروج: اگر ورودِ بازی وجود دارد، در هر ساعتی می‌شود خروج زد
    if (row && row.out_time === null) {
      // خروج وسط شیفت: پیش از ثبت، دلیل پرسیده می‌شود (اختیاری). ارسال فیلد reason یعنی پاسخ داده شده است
      const endMid = rowShiftHours(row, sch).end;
      const midExit = endMid !== null && nowS < t2s(endMid + ':00') - (sch.finalMin || 0) * 60;
      const reasonRaw = fd ? fd.get('reason') : null;
      if (midExit && reasonRaw === null) return out(false, 'ask_reason', 'دلیل خروج وسط کار را بنویسید (اختیاری).', { code });
      const reason = midExit ? (String(reasonRaw ?? '').replace(/\s+/g, ' ').trim().slice(0, 300) || null) : null;
      const r2 = await DB.batch(X, [
        DB.stmt(X, 'UPDATE attendance SET out_time = ?, out_reason = ? WHERE id = ? AND out_time IS NULL', time, reason, row.id),
        DB.stmt(X, 'SELECT in_time, out_time FROM attendance WHERE user_id = ? AND work_date = ?', user.id, date),
      ]);
      if (!r2[0].meta || r2[0].meta.changes === 0) return out(false, 'info', 'خروج شما همین الان ثبت شد.');

      // جمع کارکرد امروز (با احتساب چند بار ورود و خروج)
      let dayTotal = 0;
      for (const x of r2[1].results) dayTotal += workSeconds(x.in_time, x.out_time) || 0;

      let note = null;
      const enD = rowShiftHours(row, sch).end;   // پایان شیفتِ همان رکورد
      if (enD !== null) {
        const enS = t2s(enD + ':00');
        const earlyMin = rowPenaltyMinutes({ ...row, user_id: user.id, work_date: date, out_time: time, out_auto: 0 }, sch)[1];   // همان منطق جریمه: بدون جریمه، پیام زودتر هم نیست
        if (earlyMin >= 1) note = ['early', durFa(earlyMin * 60) + ' زودتر از پایان'];
        else if (nowS - enS >= 60) note = ['late', durFa(nowS - enS) + ' بعد از پایان'];
      }
      const tgcO = tgCfg(X._s || await loadSettings(X));
      const outMsg = tgMsgOut(name, date, time, fmtHm(dayTotal), rowExcUntil({ ...row, user_id: user.id, work_date: date }, sch) > 0);
      await tgNotify(X, reason ? outMsg + '\nدلیل خروج : ' + reason : outMsg);
      if (tgcO.emp_out) staffSend(X, user.id, 'خروج شما ثبت شد\nتاریخ : ' + tgDate(date) + '\nساعت خروج : ' + hhmm(time) + '\nمدت کار امروز : ' + fmtHm(dayTotal));   // استثنای همان روز: تگ در پیام
      return out(true, 'out', 'خروج شما ثبت شد.', { name, date, time, worked: fmtHm(dayTotal), note: note ? note[1] : null, note_type: note ? note[0] : null });
    }

    // ورود جدید
    if (currentShift === null) {
      if (rule.holiday && (blocked || !rule.open.length)) {
        return out(false, 'info', rule.open.length
          ? 'امروز تعطیل است و فقط شیفت ' + shiftLabel(sch, +rule.open[0]) + ' فعال است.'
          : 'امروز تعطیل رسمی است؛ ثبت ورود انجام نمی‌شود.');
      }
      if (sch.early > 0) {   // اگر شیفتی بعداً امروز شروع می‌شود، ساعت مجاز شدن ثبت ورود را بگوییم
        const nextIdx = sch.shifts.findIndex((sh, i) => t2s(sh.start + ':00') > nowS && (rule.open === null || rule.open.includes(i)));
        if (nextIdx >= 0) return out(false, 'info', 'در حال حاضر خارج از ساعت کاری هستید؛ ثبت ورود شیفت ' + shiftLabel(sch, nextIdx) + ' از ساعت ' + secToTime(t2s(sch.shifts[nextIdx].start + ':00') - sch.early * 60).slice(0, 5) + ' ممکن است.');
      }
      return out(false, 'info', 'در حال حاضر خارج از ساعت کاری هستید.');
    }
    // خروج وسط شیفت و بازگشت: اگر آخرین رکورد امروز در همین شیفت بسته شده، ورود مجدد مجاز است
    const curSh = sch.shifts[currentShift];
    const returning = !!row && +row.shift_idx === currentShift && (row.shift_start === null || row.shift_start === curSh.start);
    const shLabel = 'شیفت ' + shiftLabel(sch, currentShift);

    const ins = await DB.run(X,
      `INSERT INTO attendance (user_id, first_name, last_name, code, work_date, shift_idx, shift_start, shift_end, in_time, shift_id)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10
        WHERE NOT EXISTS (SELECT 1 FROM attendance WHERE user_id = ?1 AND work_date = ?5 AND out_time IS NULL)`,
      user.id, user.first_name, user.last_name, code, date, currentShift, curSh.start, curSh.end, time, curSh.id);
    if (!ins.meta || ins.meta.changes === 0) return out(false, 'info', 'ورود شما همین الان ثبت شد.');

    let note = null;
    if (returning) {
      const away = nowS - t2s(String(row.out_time));
      if (away >= 60) note = ['info', 'مدت خروج: ' + durFa(away)];
      const tgcR = tgCfg(X._s || await loadSettings(X));
      await tgNotify(X, tgMsgReturn(name, date, time, away));
      if (tgcR.emp_in) staffSend(X, user.id, 'بازگشت شما ثبت شد\nتاریخ : ' + tgDate(date) + '\nساعت بازگشت : ' + hhmm(time) + (away >= 60 ? '\nمدت خروج : ' + durFa(away) : ''));
      return out(true, 'in', 'بازگشت شما ثبت شد (' + shLabel + ').', { name, date, time, note: note ? note[1] : null, note_type: note ? note[0] : null });
    }
    const exU = excUntil(sch, user.id, date, curSh.id);   // استثنا: تاخیر از ساعت معافیت همین شیفت
    const waived = exU > 0 && exU >= t2s(curSh.end + ':00');           // کل شیفت معاف است
    const realS = t2s(curSh.start + ':00');
    const stS = Math.max(realS, exU);                                  // تاخیر از ساعت معافیت (یا شروع شیفت)
    const lgS = Math.max(realS + (sch.lateGrace || 0) * 60, exU);      // همان مهلت گزارش: مهلت مجاز تاخیر (تنظیم مدیر) و معافیت
    if (waived) note = null;
    else if (nowS - lgS >= 60) note = ['late', durFa(nowS - lgS) + ' تاخیر'];
    else if (realS - nowS >= 60) note = ['ontime', durFa(realS - nowS) + ' زودتر از شروع'];   // زودتر بودن نسبت به شروع واقعی شیفت
    const lateMsg = waived ? 0 : Math.max(0, nowS - lgS);   // دقیقه‌های قابل‌محاسبه برای جریمه (بعد از مهلت)
    const fineMsg = lateMsg >= 60 ? await lateFineForMessage(X, user.id, date, lateMsg).catch(() => null) : null;
    const tgcI = tgCfg(X._s || await loadSettings(X));
    await tgNotify(X, tgMsgIn(name, date, time, lateMsg, fineMsg, exU > 0 && nowS - realS >= 60));
    if (tgcI.emp_in) staffSend(X, user.id, await empEntryText(X, user.id, date, time, lateMsg, tgcI, fineMsg));
    return out(true, 'in', 'ورود شما ثبت شد (' + shLabel + ').', { name, date, time, note: note ? note[1] : null, note_type: note ? note[0] : null });
  } catch (e) {
    console.error('punch error', e && e.stack || e);
    return out(false, 'err', 'خطا در ارتباط با پایگاه داده.');   // جزئیات خطا فقط در لاگ (نه برای مرورگر)
  }
}

/* ======================= رمز مدیر (ذخیره در دیتابیس به‌صورت هش، بازیابی با تلگرام) ======================= */
/** تا وقتی مدیر رمز را عوض نکرده، رمز پیش‌فرض (DEFAULT_ADMIN_PASSWORD) معتبر است */
async function checkAdminPassword(X, pw) {
  const s = X._s || {};
  if (s.admin_pw_hash && s.admin_pw_salt) return safeEq(await hmacB64(X.env.SECRET, 'pw|' + s.admin_pw_salt + '|' + pw), s.admin_pw_hash);
  return safeEq(pw, DEFAULT_ADMIN_PASSWORD);
}
/** رمز جدید را ذخیره می‌کند و «نسل نشست» را عوض می‌کند (نشست‌های قبلی بسته می‌شوند). نسل جدید را برمی‌گرداند. */
async function setAdminPassword(X, pw) {
  const salt = b64url(crypto.getRandomValues(new Uint8Array(12)));
  const ep = b64url(crypto.getRandomValues(new Uint8Array(9)));
  await setSettings(X, { admin_pw_salt: salt, admin_pw_hash: await hmacB64(X.env.SECRET, 'pw|' + salt + '|' + pw), sess_epoch: ep, ...clearCode('pwc'), ...clearCode('otp') });
  return ep;
}
/** پیام به همهٔ گیرنده‌های تلگرام (حداکثر ۵ نفر) */
function tgToRecipients(X, text) {
  if (!tgReady(X.env)) return;
  for (const r of getRecipients(X._s || {})) X.ctx.waitUntil(tgSend(X.env, r.id, text));
  if ((X._s || {}).sms_enabled === '1') X.ctx.waitUntil(smsSend(X, X._s, getRecipients(X._s).filter(r => r.sms_on).map(r => r.phone), text, 'alert'));
}
const nowStamp = () => tgDate(jalaliToday()) + ' ' + tehranNow().time.slice(0, 5);
const CODE_TRIES = 5;
const clearCode = kind => ({ [kind + '_tok']: '', [kind + '_exp']: '0', [kind + '_tries']: '0' });

/** کد ۶ رقمی می‌سازد؛ فقط هش آن در دیتابیس می‌ماند. kind: otp (ورود) یا pwc (تأیید تغییر رمز) */
async function issueCode(X, kind, minutes) {
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await setSettings(X, { [kind + '_tok']: await hmacB64(X.env.SECRET, kind + '|' + code), [kind + '_exp']: String(Date.now() + minutes * 60000), [kind + '_tries']: '0' });
  return code;
}
/** بررسی کد؛ {st:'ok'|'none'|'bad'|'locked', left} — هر کد اشتباه یک تلاش مصرف می‌کند و بعد از ۵ بار کد باطل می‌شود */
async function checkCode(X, kind, code) {
  const s = X._s || {};
  if (!s[kind + '_tok'] || !(+s[kind + '_exp'] > Date.now())) return { st: 'none' };
  const tries = +(s[kind + '_tries'] || 0);
  if (tries >= CODE_TRIES) return { st: 'locked' };
  if (/^\d{6}$/.test(code) && safeEq(await hmacB64(X.env.SECRET, kind + '|' + code), s[kind + '_tok'])) return { st: 'ok' };
  const t = tries + 1;
  if (t >= CODE_TRIES) { await setSettings(X, clearCode(kind)); return { st: 'locked' }; }
  await setSettings(X, { [kind + '_tries']: String(t) });
  return { st: 'bad', left: CODE_TRIES - t };
}
const codeMsg = (r, again) => r.st === 'bad' ? 'کد اشتباه است (' + r.left + ' تلاش دیگر باقی مانده).'
  : r.st === 'locked' ? 'تعداد تلاش‌های اشتباه زیاد بود و کد باطل شد؛ ' + again
  : 'کد فعالی وجود ندارد یا منقضی شده است؛ ' + again;

/** کد را به تلگرام همهٔ گیرنده‌های ثبت‌شده می‌فرستد (با محدودیت تعداد درخواست) */
async function sendCode(X, kind, minutes, title, prefix) {
  const { env } = X;
  const ip = X.req.headers.get('cf-connecting-ip') || 'x';
  const k1 = prefix + ':' + ip, k2 = prefix + ':all', W = 1800000;
  const [a, b] = await Promise.all([isThrottled(X, k1, 3, W), isThrottled(X, k2, 6, W)]);
  if (a.blocked || b.blocked) return { ok: false, msg: 'تعداد درخواست کد زیاد بود؛ حدود نیم ساعت بعد دوباره امتحان کنید.' };
  const rec = getRecipients(X._s || {});
  if (!tgReady(env) || !rec.length) return { ok: false, msg: 'ارسال کد ممکن نیست؛ هنوز گیرنده‌ای در تنظیمات تلگرام ثبت نشده است.' };
  const code = await issueCode(X, kind, minutes);
  await Promise.all([noteFail(X, k1, W), noteFail(X, k2, W)]);
  const text = '🔐 ' + title + ' : ' + code + '\n\nتا ' + minutes + ' دقیقه معتبر است و فقط یک بار قابل استفاده است.\nاگر خودتان این درخواست را نداده‌اید، این پیام را نادیده بگیرید و کد را به کسی ندهید.';
  const res = await Promise.all(rec.map(r => tgSend(env, r.id, text)));
  if ((X._s || {}).sms_codes === '1') await smsSend(X, X._s, rec.filter(r => r.sms_on).map(r => r.phone), text, 'code');
  const n = res.filter(r => r.ok).length;
  if (!n) return { ok: false, msg: 'ارسال کد به تلگرام انجام نشد: ' + res[0].error };
  return { ok: true, n, msg: 'کد برای ' + n + ' نفر در تلگرام ارسال شد (' + minutes + ' دقیقه اعتبار دارد).' };
}

/* ======================= جابه‌جایی جنس (v3: خروج و ورود جنس مغازه) =======================
 * ثبت جابه‌جایی جنس: «خروج از مغازه» یا «ورود به مغازه».
 * ثبت‌کننده و کارمند مسئول از فهرست کارکنان؛ طرف بیرونی (همکار صنفی یا مغازهٔ دیگر) از فهرستی که مدیر می‌سازد.
 * پرداخت: اگر پرداخت شده باشد مبلغ الزامی است؛ اگر نه، قیمت حدودی اختیاری است.
 * روشن/خاموش با متغیر LEDGER_ENABLED (on/off)؛ پیش‌فرض LEDGER_DEFAULT.
 */
const LG_DIR = { out: 'خروج از مغازه', in: 'ورود به مغازه' };
const LG_MAX_ITEMS = 20;
const LG_MONEY_RE = /^[0-9]{1,13}$/;
const LEDGER_DEFAULT = true;
const ledgerOn = env => {
  const v = env && env.LEDGER_ENABLED;
  if (v === undefined || v === null || String(v).trim() === '') return LEDGER_DEFAULT;
  return String(v).trim().toLowerCase() === 'on';
};

/** کارکنان؛ فقط نام، بدون شناسه */
async function ledgerPeople(X) {
  const rows = await DB.all(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name');
  return rows.map(u => ({ id: +u.id, name: (String(u.first_name) + ' ' + String(u.last_name)).trim() }));
}
/** طرف‌های بیرونی: کارمند فقط فعال‌ها را می‌بیند؛ مدیر همه را */
async function ledgerParties(X, onlyActive) {
  const rows = await DB.all(X, onlyActive
    ? 'SELECT id, name, active FROM ledger_parties WHERE active = 1 ORDER BY name'
    : 'SELECT id, name, active FROM ledger_parties ORDER BY active DESC, name');
  return rows.map(p => ({ id: +p.id, name: String(p.name), active: +p.active === 1 }));
}
const lgMoney = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const lgEmpName = (id, people) => (people.find(p => p.id === +id) || { name: '؟' }).name;

/**
 * اعتبارسنجی یک ثبت. خروجی: { err } یا { row }
 * جهت out: employee = داده‌شده توسط، party = تحویل‌گیرنده
 * جهت in:  employee = آورده‌شده توسط، party = از کدام همکار/مغازه
 */
function ledgerParse(fd, people, parties) {
  const ids = new Set(people.map(p => p.id));
  const pmap = new Map(parties.map(p => [p.id, p.name]));
  const dir = fv(fd, 'direction');
  if (!LG_DIR[dir]) return { err: 'جهت را انتخاب کنید: خروج از مغازه یا ورود به مغازه.' };
  const emp = +normDigits(fv(fd, 'employee_id')).trim();
  if (!ids.has(emp)) return { err: 'کارمند مسئول را از فهرست انتخاب کنید.' };
  const party = +normDigits(fv(fd, 'party_id')).trim();
  if (!pmap.has(party)) return { err: 'طرف بیرونی را از فهرست انتخاب کنید.' };

  const names = fd.getAll('item_name[]'), qtys = fd.getAll('item_qty[]');
  const items = [];
  for (let i = 0; i < names.length; i++) {
    const name = String(names[i] ?? '').trim();
    if (!name) continue;
    if (name.length > 80) return { err: 'نام جنس نباید بیشتر از ۸۰ نویسه باشد.' };
    const q = parseInt(normDigits(String(qtys[i] ?? '')).replace(/[,\s]/g, ''), 10);
    if (!(q >= 1 && q <= 999)) return { err: 'تعداد هر جنس باید عددی بین ۱ تا ۹۹۹ باشد (جنس: ' + name + ').' };
    items.push({ name, qty: q });
  }
  if (!items.length) return { err: 'حداقل یک جنس وارد کنید.' };
  if (items.length > LG_MAX_ITEMS) return { err: 'حداکثر ۲۰ جنس در یک ثبت مجاز است.' };

  const paidOn = fv(fd, 'paid_on') === '1';
  let paid = null, account = null, approx = null;
  if (paidOn) {
    const m = normDigits(fv(fd, 'paid')).replace(/[,\s٬]/g, '');
    if (!LG_MONEY_RE.test(m) || +m <= 0) return { err: 'برای ثبت پرداخت، مبلغ را به‌صورت عدد (بیشتر از صفر) وارد کنید.' };
    paid = +m;
    account = String(fv(fd, 'account')).trim().slice(0, 80) || null;
  } else {
    const a = normDigits(fv(fd, 'approx')).replace(/[,\s٬]/g, '');
    if (a !== '') {
      if (!LG_MONEY_RE.test(a)) return { err: 'قیمت حدودی باید عدد باشد.' };
      approx = +a;
    }
  }
  const note = String(fv(fd, 'note')).trim().slice(0, 200);
  return { row: { direction: dir, employee_id: emp, party_id: party, party_name: pmap.get(party), items, paid, account, approx_price: approx, note: note || null } };
}

async function ledgerInsert(X, row, recorderId) {
  const T = tehranNow();
  const [jy, jm, jd] = g2j(T.gy, T.gm, T.gd);
  await DB.run(X,
    'INSERT INTO moves (created_at, work_date, work_time, recorder_id, direction, employee_id, party_id, party_name, items_json, paid, account, approx_price, note) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',
    new Date().toISOString(), fmtJ(jy, jm, jd), T.time.slice(0, 5), recorderId, row.direction, row.employee_id, row.party_id, row.party_name,
    JSON.stringify(row.items), row.paid, row.account, row.approx_price, row.note);
}

function ledgerTgText(row, people, recName) {
  const out = row.direction === 'out';
  const lines = [out ? '📦 خروج جنس از مغازه' : '📥 ورود جنس به مغازه', 'ثبت‌کننده : ' + recName];
  lines.push((out ? 'داده‌شده توسط : ' : 'آورده‌شده توسط : ') + lgEmpName(row.employee_id, people));
  lines.push((out ? 'تحویل‌گیرنده : ' : 'از (همکار یا مغازه) : ') + row.party_name);
  lines.push('اقلام :');
  for (const it of row.items) lines.push('• ' + it.name + ' × ' + it.qty);
  if (row.paid !== null) lines.push('پرداخت شده : ' + lgMoney(row.paid) + ' تومان' + (row.account ? ' (' + row.account + ')' : ''));
  else lines.push('پرداخت : نشده' + (row.approx_price !== null ? ' — قیمت حدودی ' + lgMoney(row.approx_price) + ' تومان' : ''));
  if (row.note) lines.push('یادداشت : ' + row.note);
  lines.push('زمان : ' + nowStamp());
  return lines.join('\n');
}

/** مسیرهای عمومی /api/ledger/form و /api/ledger/save — بدون شناسه */
/* ======================= ورود با چهره (دمو) — API ======================= */
const faceVec = v => (Array.isArray(v) && v.length === 128 && v.every(x => typeof x === 'number' && Number.isFinite(x))) ? v : null;
function faceDist(a, b) { let t = 0; for (let i = 0; i < a.length; i++) { const d = a[i] - b[i]; t += d * d; } return Math.sqrt(t); }

/* چهره‌های ثبت‌شده برای ۳۰ ثانیه در حافظهٔ Worker نگه داشته می‌شوند؛ با ثبت/حذف چهره پاک می‌شوند */
let FACE_CACHE = null, FACE_CACHE_AT = 0;
const FACE_CACHE_MS = 30000;
const FACE_SPREAD_MAX = 0.6;
function faceSpread(ds) {
  let m = 0;
  for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) m = Math.max(m, faceDist(ds[i], ds[j]));
  return m;
}
async function faceProfiles(X) {
  if (FACE_CACHE && Date.now() - FACE_CACHE_AT < FACE_CACHE_MS) return FACE_CACHE;
  const rows = await DB.all(X, 'SELECT f.user_id, f.samples, u.first_name, u.last_name FROM face_profiles f JOIN users u ON u.id = f.user_id');
  FACE_CACHE = rows.map(r => {
    let list = [];
    try { list = JSON.parse(String(r.samples)); } catch (e) { list = []; }
    const items = (Array.isArray(list) ? list : [])
      .map(x => (Array.isArray(x) ? { d: x } : (x || {})))
      .filter(x => faceVec(x.d))
      .map(x => ({ c: x.c, d: faceVec(x.d) }));
    return { id: +r.user_id, name: (String(r.first_name) + ' ' + String(r.last_name)).trim(), items };
  });
  FACE_CACHE_AT = Date.now();
  return FACE_CACHE;
}

async function apiFace(X, mode) {
  const out = (ok, message, extra = {}, status = 200) => jsonRes({ ok, message, ...extra }, status);
  if (!FACE_DEMO) return out(false, 'این قابلیت فعال نیست.', {}, 404);
  let body = null;
  try { body = await X.req.json(); } catch (e) { return out(false, 'درخواست نامعتبر است.', {}, 400); }
  if ((mode === 'match' || mode === 'enroll') && !faceOn(X.env)) return out(false, 'اشتراک شما این بخش را شامل نمی‌شود.', {}, 403);
  await ensureMigrated(X);

  if (mode === 'match') {
    // فقط مقایسه: هیچ ورود یا خروجی‌ای ثبت نمی‌شود (حالت دمو)
    const c = CHALLENGE_IDS.includes(body && body.c) ? body.c : '';
    let ds = Array.isArray(body && body.ds) ? body.ds.map(faceVec).filter(Boolean).slice(0, 20) : [];
    if (!ds.length && faceVec(body && body.d)) ds = [faceVec(body.d)];
    if (!ds.length) return out(false, 'چهره‌ای تشخیص داده نشد؛ دوباره تلاش کنید.', {}, 400);
    const all = await faceProfiles(X);
    if (!all.length) return out(false, 'هنوز هیچ چهره‌ای برای پرسنل ثبت نشده است.', { matched: false });
    // فقط عکس‌های همان حرکتی که کاربر انجام داده با فریم‌ها مقایسه می‌شوند (ورود بدون حرکت، c خالی است)
    const people = all.map(p => ({ id: p.id, name: p.name, vecs: p.items.filter(x => !c || !x.c || x.c === c).map(x => x.d) }));
    if (!people.some(p => p.vecs.length)) return out(false, 'برای این حرکت هنوز چهره‌ای ثبت نشده است؛ مدیر باید چهره را ثبت کند.', { matched: false });
    // هر فریم به نزدیک‌ترین پرسنل رأی می‌دهد؛ برای تأیید، چند فریم باید به یک نفر رأی دهند
    const votes = new Map();
    let minD = Infinity, minName = '';
    for (const d of ds) {
      let bestId = 0, bestD = Infinity;
      for (const pz of people) for (const v of pz.vecs) { const dd = faceDist(d, v); if (dd < bestD) { bestD = dd; bestId = pz.id; } }
      if (bestD < minD) { minD = bestD; minName = ((people.find(p => p.id === bestId) || {}).name) || ''; }
      if (bestId && bestD <= FACE_MATCH_MAX) votes.set(bestId, (votes.get(bestId) || 0) + 1);
    }
    let win = null;
    for (const [id, n] of votes) if (!win || n > win[1]) win = [id, n];
    const need = Math.min(2, ds.length);
    // خط تشخیصی برای تنظیم دقیق: نزدیک‌ترین پرسنل، فاصله، تعداد رأی و آستانه
    const dbg = 'نزدیک‌ترین: ' + (minName || '—') + ' · فاصله ' + minD.toFixed(3) + ' · رأی ' + (win ? win[1] : 0) + '/' + ds.length + ' (لازم ' + need + ') · آستانه ' + FACE_MATCH_MAX;
    if (win && win[1] >= need) {
      const pz = people.find(p => p.id === win[0]);
      return out(true, 'ثبت شد', { matched: true, name: pz.name, dbg });
    }
    return out(false, 'چهره شناخته نشد.', { matched: false, dbg });
  }

  // ثبت چهره توسط مدیر: فقط با ورود مدیر و توکن CSRF
  if (!(await readSession(X))) return out(false, 'ورود مدیر لازم است.', {}, 401);
  if (!safeEq(String((body && body.csrf) || ''), X.csrf || '')) return out(false, 'نشست منقضی شده؛ صفحه را تازه کنید.', {}, 403);
  const id = parseInt(body && body.id, 10) || 0;
  const list = (Array.isArray(body && body.samples) ? body.samples : [])
    .map(x => (Array.isArray(x) ? { d: faceVec(x) } : { c: CHALLENGE_IDS.includes(x && x.c) ? x.c : undefined, d: faceVec(x && x.d) }))
    .filter(x => x.d).slice(0, FACE_SAMPLES_MAX);
  if (id <= 0 || !(await DB.one(X, 'SELECT id FROM users WHERE id = ?', id))) return out(false, 'پرسنل پیدا نشد.', {}, 404);
  if (list.length < 3) return out(false, 'حداقل ۳ عکس معتبر لازم است.', {}, 400);
  const now = new Date().toISOString();
  if (faceSpread(list.map(x => x.d)) > FACE_SPREAD_MAX) return out(false, 'عکس‌ها با هم نمی‌خوانند؛ جلوی دوربین ثابت بمانید و دوباره ثبت کنید.', {}, 400);
  await DB.run(X, 'INSERT INTO face_profiles (user_id, samples, created_at, updated_at) VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET samples = excluded.samples, updated_at = excluded.updated_at', id, JSON.stringify(list), now, now);
  FACE_CACHE = null;
  return out(true, 'چهره ثبت شد.');
}

async function ledgerApi(X, mode) {
  const out = (ok, message, extra = {}, status = 200) => jsonRes({ ok, message, ...extra }, status);
  if (!ledgerOn(X.env)) return out(false, 'این قابلیت فعال نیست.', {}, 404);
  try {
    if (mode === 'form') {
      // فرم فقط فهرست را می‌خواهد: بدون پردازش خودکار روز، و هر دو فهرست در یک رفت‌وآمد
      await ensureMigrated(X);
      const [pr, pa] = await DB.batch(X, [
        DB.stmt(X, 'SELECT id, first_name, last_name FROM users ORDER BY last_name, first_name'),
        DB.stmt(X, 'SELECT id, name, active FROM ledger_parties WHERE active = 1 ORDER BY name'),
      ]);
      const people = (pr.results || []).map(u => ({ id: +u.id, name: (String(u.first_name) + ' ' + String(u.last_name)).trim() }));
      const parties = (pa.results || []).map(p => ({ id: +p.id, name: String(p.name), active: +p.active === 1 }));
      return out(true, '', { people, parties });
    }
    await boot(X);
    const people = await ledgerPeople(X);
    const parties = await ledgerParties(X, true);
    let fd = null;
    try { fd = await X.req.formData(); } catch (e) { fd = null; }
    if (!fd) return out(false, 'درخواست نامعتبر است.', {}, 400);
    const rec = people.find(p => p.id === +normDigits(fv(fd, 'recorder_id')).trim());
    if (!rec) return out(false, 'ثبت‌کننده را از فهرست انتخاب کنید.', {}, 400);
    const parsed = ledgerParse(fd, people, parties);
    if (parsed.err) return out(false, parsed.err, {}, 400);
    await ledgerInsert(X, parsed.row, rec.id);
    const tgcL = tgCfg(X._s || await loadSettings(X));
    await tgNotify(X, ledgerTgText(parsed.row, people, rec.name));
    if (tgcL.emp_ledger) staffSend(X, parsed.row.employee_id, empLedgerText(parsed.row));
    return out(true, 'ثبت شد. ممنون.');
  } catch (e) {
    console.error('ledger api', e && e.stack || e);
    return out(false, 'خطا در ثبت؛ دوباره تلاش کنید.', {}, 500);
  }
}

/** فیلترها: کارمند (ثبت‌کننده یا مسئول)، جهت، طرف بیرونی، جستجوی جنس، بازهٔ تاریخ شمسی */
function ledgerWhere(f) {
  const w = [], b = [];
  if (/^[0-9]+$/.test(f.emp)) { w.push('(recorder_id = ? OR employee_id = ?)'); b.push(+f.emp, +f.emp); }
  if (f.dir === 'out' || f.dir === 'in') { w.push('direction = ?'); b.push(f.dir); }
  if (/^[0-9]+$/.test(f.party)) { w.push('party_id = ?'); b.push(+f.party); }
  if (f.q) { w.push('items_json LIKE ?'); b.push('%' + f.q.replace(/[%_]/g, '') + '%'); }
  if (/^[0-9]{4}\/[0-9]{2}\/[0-9]{2}$/.test(f.from)) { w.push('work_date >= ?'); b.push(f.from); }
  if (/^[0-9]{4}\/[0-9]{2}\/[0-9]{2}$/.test(f.to)) { w.push('work_date <= ?'); b.push(f.to); }
  return { where: w.length ? 'WHERE ' + w.join(' AND ') : '', binds: b };
}
function ledgerFilters(sp) {
  return {
    emp: normDigits(sp.get('emp') || '').trim(),
    dir: sp.get('dir') || '',
    party: normDigits(sp.get('party') || '').trim(),
    q: String(sp.get('q') || '').trim().slice(0, 80),
    from: normDigits(sp.get('from') || '').trim(),
    to: normDigits(sp.get('to') || '').trim(),
  };
}
const ledgerItems = r => { try { const a = JSON.parse(r.items_json); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const ledgerPriceTxt = r => r.paid != null
  ? 'پرداخت: ' + lgMoney(r.paid) + (r.account ? ' (' + r.account + ')' : '')
  : (r.approx_price != null ? 'قیمت حدودی: ' + lgMoney(r.approx_price) : '—');

/** فرم ویرایش/حذف یک ثبت؛ فقط وقتی کاربر آن ردیف را باز می‌کند ساخته می‌شود */
function ledgerEditBody(X, r, peopleOpts, partyOptsAll, dirOpts) {
  const opt = (list, cur, first) => first + list.map(o => '<option value="' + h(o.v) + '"' + (String(cur) === String(o.v) ? ' selected' : '') + '>' + h(o.t) + '</option>').join('');
  const items = ledgerItems(r);
  const itemRows = items.map(i => `<div class="row"><input class="field" name="item_name[]" value="${h(i.name)}"><input class="field ltr" name="item_qty[]" value="${i.qty}" inputmode="numeric" style="max-width:110px"></div>`).join('')
      + `<div class="row"><input class="field" name="item_name[]" placeholder="جنس تازه (اختیاری)"><input class="field ltr" name="item_qty[]" value="" inputmode="numeric" placeholder="تعداد" style="max-width:110px"></div>`;
  return `          <form method="post" action="/admin?page=ledger" style="margin-top:10px">
            <input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="ledger_save"><input type="hidden" name="id" value="${r.id}">
            <div class="row">
              <select class="field" name="direction">${opt(dirOpts, r.direction, '')}</select>
              <select class="field" name="employee_id">${opt(peopleOpts, r.employee_id, '')}</select>
            </div>
            <div class="row"><select class="field" name="party_id">${opt(partyOptsAll, r.party_id, '')}</select></div>
            <div class="row"><label class="radio auto"><input type="checkbox" name="paid_on" value="1" ${r.paid != null ? 'checked' : ''}> پرداخت شده</label></div>
            <div class="row">
              <input class="field ltr" name="paid" value="${r.paid != null ? r.paid : ''}" placeholder="مبلغ پرداختی" inputmode="numeric">
              <input class="field" name="account" value="${h(r.account || '')}" placeholder="حساب پرداخت">
              <input class="field ltr" name="approx" value="${r.approx_price != null ? r.approx_price : ''}" placeholder="قیمت حدودی" inputmode="numeric">
            </div>
            ${itemRows}
            <div class="row"><input class="field" name="note" value="${h(r.note || '')}" placeholder="یادداشت"></div>
            <div class="row"><button class="btn-s">ذخیرهٔ اصلاح</button></div>
          </form>
          <form method="post" action="/admin?page=ledger" onsubmit="return confirm('این ثبت حذف شود؟ (در گزارش تغییرات می‌ماند)')" style="margin-top:6px">
            <input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="ledger_del"><input type="hidden" name="id" value="${r.id}">
            <button class="btn-s red">حذف این ثبت</button>
          </form>
`;
}
async function ledgerEditFrag(X) {
  const id = +X.url.searchParams.get('id') || 0;
  const r = await DB.one(X, 'SELECT * FROM moves WHERE id = ?', id);
  if (!r) return htmlRes('<p class="note">این ثبت پیدا نشد.</p>');
  const people = await ledgerPeople(X);
  const parties = await ledgerParties(X, false);
  const peopleOpts = people.map(p => ({ v: p.id, t: p.name }));
  const partyOptsAll = parties.map(p => ({ v: p.id, t: p.name + (p.active ? '' : ' (غیرفعال)') }));
  const dirOpts = Object.keys(LG_DIR).map(k => ({ v: k, t: LG_DIR[k] }));
  return htmlRes(ledgerEditBody(X, r, peopleOpts, partyOptsAll, dirOpts));
}
async function ledgerCsv(X) {
  const f = ledgerFilters(X.url.searchParams);
  const people = await ledgerPeople(X);
  const { where, binds } = ledgerWhere(f);
  const rows = await DB.all(X, 'SELECT * FROM moves ' + where + ' ORDER BY id', ...binds);
  const esc = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [['شناسه', 'تاریخ', 'ساعت', 'ثبت‌کننده', 'جهت', 'کارمند مسئول (داده/آورده)', 'طرف بیرونی', 'اقلام', 'پرداخت شده (تومان)', 'حساب پرداخت', 'قیمت حدودی (تومان)', 'یادداشت', 'آخرین اصلاح'].map(esc).join(',')];
  for (const r of rows) {
    lines.push([r.id, r.work_date, r.work_time, lgEmpName(r.recorder_id, people), LG_DIR[r.direction] || r.direction, lgEmpName(r.employee_id, people),
      r.party_name, ledgerItems(r).map(i => i.name + ' × ' + i.qty).join('، '), r.paid ?? '', r.account ?? '', r.approx_price ?? '', r.note ?? '',
      r.edited_at ? r.edited_at + ' ' + (r.edited_by || '') : ''].map(esc).join(','));
  }
  return new Response('﻿' + lines.join('\r\n'), { headers: {
    'content-type': 'text/csv; charset=utf-8',
    'content-disposition': 'attachment; filename="moves.csv"',
    'cache-control': 'no-store',
  } });
}

async function ledgerLog(X, entryId, action, before, after) {
  await DB.run(X, 'INSERT INTO move_log (entry_id, at, action, before_json, after_json) VALUES (?,?,?,?,?)',
    entryId, new Date().toISOString(), action, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null);
}

async function viewLedger(X) {
  if (!ledgerOn(X.env)) {
    return `
    <div class="page-title"><h1>جابه‌جایی جنس</h1></div>
    <section class="panel" aria-disabled="true" style="opacity:.45;filter:saturate(.6);user-select:none">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <h2 style="margin:0">جابه‌جایی جنس</h2>
        <span style="font-size:12px;padding:4px 12px;border-radius:99px;background:var(--soft);color:var(--muted);border:1px dashed var(--line)">به‌زودی</span>
      </div>
      <p class="note" style="margin-bottom:0">این بخش به‌زودی فعال می‌شود.</p>
    </section>`;
  }
  const f = ledgerFilters(X.url.searchParams);
  const people = await ledgerPeople(X);
  const parties = await ledgerParties(X, false);
  const nameOf = id => lgEmpName(id, people);
  const { where, binds } = ledgerWhere(f);
  const rows = await DB.all(X, 'SELECT * FROM moves ' + where + ' ORDER BY id DESC LIMIT 300', ...binds);
  const logs = await DB.all(X, 'SELECT * FROM move_log ORDER BY id DESC LIMIT 20');
  const opt = (list, cur, first) => first + list.map(o => '<option value="' + h(o.v) + '"' + (String(cur) === String(o.v) ? ' selected' : '') + '>' + h(o.t) + '</option>').join('');
  const peopleOpts = people.map(p => ({ v: p.id, t: p.name }));
  const partyOptsAll = parties.map(p => ({ v: p.id, t: p.name + (p.active ? '' : ' (غیرفعال)') }));
  const dirOpts = Object.keys(LG_DIR).map(k => ({ v: k, t: LG_DIR[k] }));
  const csvQs = new URLSearchParams({ emp: f.emp, dir: f.dir, party: f.party, q: f.q, from: f.from, to: f.to }).toString();

  const partyRows = parties.map(p => `<tr><td>${h(p.name)}</td><td>${p.active ? '<span style="color:#15803d">فعال</span>' : '<span style="color:var(--muted)">غیرفعال</span>'}</td><td>
      <form method="post" action="/admin?page=ledger" style="margin:0">
        <input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="party_toggle"><input type="hidden" name="id" value="${p.id}">
        <button class="btn-s gray">${p.active ? 'غیرفعال کردن' : 'فعال کردن'}</button>
      </form></td></tr>`);

  const body = rows.map(r => {
    const items = ledgerItems(r);
    const itemsTxt = items.map(i => h(i.name) + ' (' + i.qty + ')').join('، ');
    return `<tr>
      <td style="white-space:nowrap">${h(r.work_date)} ${h(r.work_time)}</td>
      <td>${h(nameOf(r.recorder_id))}</td>
      <td>${h(LG_DIR[r.direction] || r.direction)}</td>
      <td>${h(nameOf(r.employee_id))}</td>
      <td>${h(r.party_name)}</td>
      <td>${itemsTxt}</td>
      <td>${h(ledgerPriceTxt(r))}</td>
      <td>${h(r.note || '—')}</td>
      <td style="white-space:normal;min-width:260px">
        <details data-lg="${r.id}">
          <summary class="btn-s gray" style="display:inline-block;cursor:pointer">ویرایش / حذف</summary>
          <div class="lg-slot"></div>
        </details>
      </td>
    </tr>`;
  }).join('');
  const logRows = logs.map(l => {
    const b = l.before_json ? JSON.parse(l.before_json) : null;
    const who = b ? (LG_DIR[b.direction] + ' — ' + nameOf(b.employee_id) + ' ↔ ' + b.party_name + ' — ' + ledgerItems(b).map(i => i.name + ' × ' + i.qty).join('، ')) : '';
    return `<tr><td style="white-space:nowrap">${h(bkStamp(new Date(l.at).getTime()))}</td><td>${l.action === 'delete' ? 'حذف' : 'اصلاح'}</td><td>#${l.entry_id}</td><td style="white-space:normal">${h(who)}</td></tr>`;
  }).join('');

  return `
    <div class="page-title"><h1>جابه‌جایی جنس</h1><span>ثبت خروج و ورود جنس مغازه؛ بدون وضعیت و حسابداری.</span></div>
    <script src="/calendar.js?v=${APP_VERSION}"></script>
    <script defer src="/datepicker.js?v=${APP_VERSION}"></script>

    <section class="panel">
      <h2>طرف‌های بیرونی (همکار صنفی یا مغازهٔ دیگر)</h2>
      <p class="note">کارمندان فقط از این فهرست انتخاب می‌کنند. نام جدید را فقط مدیر اضافه می‌کند.</p>
      <form method="post" action="/admin?page=ledger">
        <input type="hidden" name="csrf" value="${h(X.csrf)}"><input type="hidden" name="action" value="party_add">
        <div class="row"><input class="field" name="name" placeholder="نام فرد یا مغازه" maxlength="80"><button class="btn-s auto">افزودن</button></div>
      </form>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>نام</th><th>وضعیت</th><th>عملیات</th></tr></thead>
        <tbody>${partyRows.slice(0, 2).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--muted)">هنوز طرفی ثبت نشده است.</td></tr>'}</tbody>
      </table></div>
      ${partyRows.length > 2 ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn-s gray auto" id="partyMoreBtn">نمایش بیشتر (${partyRows.length - 2})</button></div>
      <div class="pl-modal" id="partyModal" hidden role="dialog" aria-modal="true" aria-label="همهٔ طرف‌های بیرونی">
        <div class="pl-box">
          <div class="pl-head"><b>همهٔ طرف‌های بیرونی (${partyRows.length})</b><button type="button" class="pl-x" id="partyClose" aria-label="بستن">×</button></div>
          <div class="tbl-wrap"><table class="tbl">
            <thead><tr><th>نام</th><th>وضعیت</th><th>عملیات</th></tr></thead>
            <tbody>${partyRows.join('')}</tbody>
          </table></div>
        </div>
      </div>
      <style>
        .pl-modal{position:fixed;inset:0;background:rgba(15,23,42,.5);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:20px;z-index:100;animation:plFade .2s ease}
        .pl-modal[hidden]{display:none}
        .pl-box{background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:22px;padding:20px 22px;width:100%;max-width:1040px;max-height:calc(100vh - 40px);box-sizing:border-box;box-shadow:0 24px 60px rgba(0,0,0,.35);display:flex;flex-direction:column;animation:plUp .25s cubic-bezier(.2,.9,.3,1.05)}
        .pl-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--line)}
        .pl-head b{font-size:18px;font-weight:800}
        .pl-x{border:1px solid var(--line);background:var(--surface-2);width:36px;height:36px;border-radius:12px;font-size:20px;line-height:1;cursor:pointer;color:inherit}
        .pl-box .tbl-wrap{border:0;border-radius:0;max-height:none;overflow:visible;background:none;flex:1 1 auto;min-height:0}
        .pl-box table.tbl{display:block;width:100%;font-size:15px}
        .pl-box table.tbl thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
        .pl-box table.tbl tbody{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
        .pl-box table.tbl tr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 8px;padding:14px 16px;border:1px solid var(--line);border-radius:16px;background:var(--surface-2);transition:border-color .2s ease,transform .2s ease,box-shadow .2s ease}
        .pl-box table.tbl tr:hover{border-color:var(--c1);transform:translateY(-1px);box-shadow:0 8px 20px rgba(0,0,0,.08)}
        .pl-box table.tbl td{display:block;padding:0;border:0;background:none;font-weight:600;min-width:0;overflow-wrap:anywhere}
        .pl-box table.tbl td:nth-child(1){grid-column:1 / -1;font-size:16px}
        .pl-box table.tbl td:nth-child(2){grid-column:1;font-size:13px}
        .pl-box table.tbl td:nth-child(3){grid-column:2;text-align:end}
        .pl-box table.tbl td:nth-child(3) form{margin:0}
        .pl-box table.tbl td:nth-child(3) button{white-space:nowrap}
        @media (max-width:860px){.pl-box table.tbl tbody{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (max-width:560px){
          .pl-modal{padding:0;align-items:flex-end}
          .pl-box{border-radius:22px 22px 0 0;max-height:92vh;padding:16px 14px 14px;border-inline:0;border-bottom:0}
          .pl-box .tbl-wrap{overflow-y:auto}
          .pl-box table.tbl tbody{grid-template-columns:1fr}
        }
        @keyframes plFade{from{opacity:0}to{opacity:1}}
        @keyframes plUp{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:reduce){.pl-modal,.pl-box{animation:none}}
      </style>
      <script>(function(){var b=document.getElementById('partyMoreBtn'),m=document.getElementById('partyModal'),x=document.getElementById('partyClose');if(!b||!m)return;function open(){m.hidden=false;document.body.style.overflow='hidden';}function close(){m.hidden=true;document.body.style.overflow='';}b.addEventListener('click',open);if(x)x.addEventListener('click',close);m.addEventListener('click',function(e){if(e.target===m)close();});document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});})();</script>
      <script>document.addEventListener('toggle',function(e){var t=e.target;if(!t||t.tagName!=='DETAILS'||!t.open||!t.hasAttribute('data-lg'))return;var slot=t.querySelector('.lg-slot');if(!slot||slot.getAttribute('data-ok'))return;slot.setAttribute('data-ok','1');slot.textContent='در حال بارگذاری…';fetch('/admin?page=ledger&frag=edit&id='+encodeURIComponent(t.getAttribute('data-lg')),{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('http');return r.text();}).then(function(x){slot.innerHTML=x;}).catch(function(){slot.removeAttribute('data-ok');slot.textContent='بارگذاری نشد؛ دوباره باز کنید.';});},true);</script>` : ''}
    </section>

    <section class="panel">
      <div class="panel-head"><h2>فیلتر ثبت‌ها</h2><a class="btn-s green" href="/admin?page=ledger&export=csv&${csvQs}">خروجی (فایل CSV برای Excel)</a></div>
      <form method="get" action="/admin">
        <input type="hidden" name="page" value="ledger">
        <div class="row">
          <select class="field" name="emp">${opt(peopleOpts, f.emp, '<option value="">همهٔ کارکنان</option>')}</select>
          <select class="field" name="dir">${opt(dirOpts, f.dir, '<option value="">خروج و ورود</option>')}</select>
          <select class="field" name="party">${opt(partyOptsAll, f.party, '<option value="">همهٔ طرف‌ها</option>')}</select>
          <input class="field" name="q" value="${h(f.q)}" placeholder="جستجوی جنس (مثلاً RTX)">
          <input class="field ltr jdate" name="from" value="${h(f.from)}" placeholder="از تاریخ ۱۴۰۵/۰۸/۰۱" data-jdp-pos="top" autocomplete="off">
          <input class="field ltr jdate" name="to" value="${h(f.to)}" placeholder="تا تاریخ" data-jdp-pos="top" autocomplete="off">
          <button class="btn-s auto">اعمال فیلتر</button>
        </div>
      </form>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr><th>زمان ثبت</th><th>ثبت‌کننده</th><th>جهت</th><th>کارمند مسئول</th><th>طرف بیرونی</th><th>اقلام</th><th>پرداخت / قیمت</th><th>یادداشت</th><th>عملیات</th></tr></thead>
          <tbody>${body || '<tr><td colspan="9" style="text-align:center;color:var(--muted)">هنوز ثبتی نیست یا با این فیلتر موردی پیدا نشد.</td></tr>'}</tbody>
        </table>
      </div>
      <p class="note">هر ثبت یادداشت دائمی است. کارمند نمی‌تواند تغییر دهد؛ مدیر می‌تواند اصلاح یا حذف کند و هر کار در گزارش زیر ثبت می‌شود. ${rows.length >= 300 ? 'فقط ۳۰۰ ثبت آخر نمایش داده شد؛ با فیلتر محدودتر کنید.' : ''}</p>
    </section>

    <section class="panel">
      <h2>گزارش تغییرات (۲۰ مورد آخر)</h2>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr><th>زمان</th><th>کار</th><th>شناسه</th><th>خلاصهٔ ثبت قبل از تغییر</th></tr></thead>
          <tbody>${logRows || '<tr><td colspan="4" style="text-align:center;color:var(--muted)">تغییری ثبت نشده است.</td></tr>'}</tbody>
        </table>
      </div>
    </section>`;
}


const LEDGER_PUNCH_BTN = `
    <div class="lg-entry">
      <button type="button" id="ledgerOpen" class="lg-open">جابه‌جایی جنس</button>
      <p class="lg-entry-note">ثبت خرید، امانت یا پس دادن جنس — ابتدا شناسه ۵ رقمی خود را بالا وارد کنید</p>
    </div>`;
const LEDGER_PUNCH_TOP = `
    <div class="lg-soon-top">
      <button type="button" class="lg-soon-top-btn" disabled aria-disabled="true" title="به‌زودی">جابه‌جایی جنس <span class="lg-soon-tag">به‌زودی</span></button>
    </div>
    <style>
      .lg-soon-top { display: flex; justify-content: center; margin: 0 0 14px; }
      .lg-soon-top-btn { font: inherit; font-size: 13px; padding: 9px 18px; border-radius: 12px; border: 1px dashed var(--line); background: transparent; color: var(--muted); opacity: .55; cursor: not-allowed; transition: opacity .25s ease, border-color .25s ease, color .25s ease, transform .25s ease; }
      .lg-soon-top-btn:hover { opacity: .95; border-color: var(--c1); color: var(--c1); transform: translateY(-1px); }
      .lg-soon-tag { font-size: 11px; margin-right: 6px; padding: 2px 8px; border-radius: 99px; background: var(--soft); }
      @media (prefers-reduced-motion: reduce) { .lg-soon-top-btn { transition: none !important; transform: none !important; } }
    </style>`;
const LEDGER_PUNCH_POP = `
  <div id="lgPop" class="lg-pop" hidden role="dialog" aria-modal="true" aria-labelledby="lgTitle">
    <div class="lg-box">
      <div class="lg-head"><h2 id="lgTitle">جابه‌جایی جنس</h2><button type="button" id="lgX" class="lg-x" aria-label="بستن">✕</button></div>
      <div id="lgLoad" class="lg-note">در حال بارگذاری…</div>
      <form id="lgForm" hidden>
        <div class="lg-left">
          <div class="lg-cell">
            <label class="lg-lbl" for="lgRec">ثبت‌کننده (شما)</label>
            <select id="lgRec" name="recorder_id" class="lg-in"></select>
          </div>
          <div class="lg-cell">
            <span class="lg-lbl">جهت</span>
            <div class="lg-seg">
              <label><input type="radio" name="direction" value="out"><span>خروج از مغازه</span></label>
              <label><input type="radio" name="direction" value="in"><span>ورود به مغازه</span></label>
            </div>
          </div>
          <div class="lg-cell">
            <label class="lg-lbl" id="lgEmpLbl" for="lgEmp">داده‌شده توسط (کارمند)</label>
            <select id="lgEmp" name="employee_id" class="lg-in"></select>
          </div>
          <div class="lg-cell">
            <label class="lg-lbl" id="lgPartyLbl" for="lgParty">تحویل‌گیرنده (بیرونی)</label>
            <select id="lgParty" name="party_id" class="lg-in"></select>
          </div>
          <p id="lgNoParty" class="lg-note" hidden>هنوز طرف بیرونی‌ای در فهرست نیست؛ از مدیر بخواهید اضافه کند.</p>

          <div class="lg-settle">
            <button type="button" id="lgSettle" class="lg-switch" role="switch" aria-checked="false" aria-labelledby="lgSettleTitle"><span class="lg-knob"></span></button>
            <div class="lg-settle-txt">
              <b id="lgSettleTitle">پرداخت شده است؟</b>
              <span id="lgSettleTxt">پرداخت نشده — قیمت حدودی را (اختیاری) بنویسید</span>
            </div>
          </div>
          <input type="hidden" name="paid_on" id="lgPaidOn" value="0">

          <div class="lg-collapse" id="lgPayWrap"><div class="lg-collapse-in lg-pay-grid">
            <div><label class="lg-lbl" for="lgPaid">مبلغ پرداختی (تومان)</label>
            <input id="lgPaid" name="paid" inputmode="numeric" class="lg-in" placeholder="مثلاً ۴۸۰۰۰۰۰۰" disabled></div>
            <div><label class="lg-lbl" for="lgAcc">حساب پرداخت (اختیاری)</label>
            <input id="lgAcc" name="account" class="lg-in" placeholder="مثلاً صندوق یا کارت شخصی" disabled></div>
          </div></div>
          <div class="lg-collapse" id="lgApproxWrap"><div class="lg-collapse-in">
            <label class="lg-lbl" for="lgApprox">قیمت حدودی (تومان، اختیاری)</label>
            <input id="lgApprox" name="approx" inputmode="numeric" class="lg-in">
          </div></div>
        </div>

        <div class="lg-right">
          <div class="lg-items-head"><span class="lg-lbl">اقلام</span></div>
          <div id="lgItems"></div>
          <button type="button" id="lgAdd" class="lg-ghost">+ افزودن جنس دیگر</button>

          <label class="lg-lbl" for="lgNote">یادداشت (اختیاری)</label>
          <input id="lgNote" name="note" class="lg-in" placeholder="توضیح کوتاه">
          <p class="lg-note">ثبت نهایی است و کارمند امکان ویرایش ندارد.</p>
          <div id="lgMsg" class="lg-msg" role="status"></div>
          <div class="lg-acts"><button type="button" id="lgCancel" class="lg-ghost">انصراف</button><button type="submit" id="lgSave" class="lg-go">ثبت</button></div>
        </div>
      </form>
    </div>
  </div>
  <style>
    .lg-entry { margin-top: 16px; text-align: center; }
    .lg-open { font: inherit; font-size: 14px; padding: 10px 20px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); color: var(--text); cursor: pointer; transition: transform .2s ease, border-color .2s ease, color .2s ease; }
    .lg-open:hover { border-color: var(--c1); color: var(--c1); transform: translateY(-1px); }
    .lg-entry-note { margin: 6px 0 0; font-size: 12px; color: var(--muted); }
    .lg-pop { position: fixed; inset: 0; background: rgba(15, 23, 42, .5); display: flex; align-items: flex-start; justify-content: center; padding: 16px; overflow-y: auto; z-index: 300; animation: lgFade .2s ease; }
    .lg-pop[hidden], #lgForm[hidden], #lgLoad[hidden] { display: none; }
    .lg-box { margin: auto; background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: 18px; padding: 20px 24px; width: 100%; max-width: 960px; max-height: calc(100vh - 32px); display: flex; flex-direction: column; box-sizing: border-box; text-align: right; box-shadow: var(--shadow-lg); font-size: 14px; animation: lgUp .28s cubic-bezier(.2,.9,.3,1.1); }
    .lg-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    .lg-head h2 { margin: 0; font-size: 20px; font-weight: 800; }
    .lg-x { width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); color: var(--text); cursor: pointer; font: inherit; }
    .lg-who { font-size: 13px; color: var(--muted); margin-bottom: 10px; }
    .lg-lbl { display: block; font-size: 13px; color: var(--muted); margin: 10px 0 6px; }
    .lg-seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; background: var(--soft); padding: 4px; border-radius: 14px; }
    .lg-seg label { position: relative; text-align: center; }
    .lg-seg input { position: absolute; opacity: 0; pointer-events: none; }
    .lg-seg span { display: block; padding: 9px 4px; border-radius: 10px; cursor: pointer; color: var(--text-light); transition: background .25s ease, color .25s ease, box-shadow .25s ease; }
    .lg-seg label:has(input:checked) span { background: var(--surface); color: var(--c1); font-weight: bold; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .lg-seg label:has(input:focus-visible) span { outline: 2px solid var(--c1); outline-offset: 2px; }
    .lg-collapse { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .35s ease, opacity .25s ease; opacity: 0; }
    .lg-collapse.open { grid-template-rows: 1fr; opacity: 1; }
    .lg-collapse-in { overflow: hidden; min-height: 0; }
    .lg-settle { display: flex; align-items: center; gap: 12px; margin: 12px 0 2px; padding: 12px 14px; border: 1px solid var(--line); border-radius: 14px; background: var(--surface-2); }
    .lg-settle-txt { display: flex; flex-direction: column; gap: 3px; }
    .lg-settle-txt span { font-size: 12px; color: var(--muted); transition: color .3s ease; }
    .lg-switch { position: relative; width: 56px; height: 32px; border-radius: 999px; border: 0; background: var(--soft-2); cursor: pointer; padding: 0; flex: 0 0 auto; transition: background .35s ease, box-shadow .35s ease; }
    .lg-switch:focus-visible { outline: 2px solid var(--c1); outline-offset: 3px; }
    .lg-knob { position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.2); transition: transform .4s cubic-bezier(.34,1.45,.55,1); }
    .lg-switch[aria-checked="true"] { background: linear-gradient(135deg, #10b981, #059669); box-shadow: 0 6px 16px rgba(5, 150, 105, .28); }
    .lg-switch[aria-checked="true"] .lg-knob { transform: translateX(-24px); }
    .lg-switch.pulse { animation: lgPulse .4s ease; }
    .lg-in { width: 100%; box-sizing: border-box; height: 42px; padding: 0 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--surface-2); color: var(--text); font: inherit; transition: border-color .2s ease, box-shadow .2s ease; }
    .lg-in:disabled { opacity: .45; }
    .lg-in:focus { outline: none; border-color: var(--c1); box-shadow: 0 0 0 4px rgba(99, 102, 241, .12); }
    .lg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .lg-row { display: grid; grid-template-columns: 1fr 120px auto; gap: 8px; margin-bottom: 8px; }
    .lg-del { border: 1px solid #fecaca; background: var(--surface); color: #b91c1c; border-radius: 10px; padding: 0 10px; font: inherit; cursor: pointer; }
    .lg-ghost { font: inherit; font-size: 13px; padding: 8px 14px; border-radius: 12px; border: 1px dashed var(--line); background: transparent; color: var(--c1); cursor: pointer; margin-top: 2px; }
    .lg-note { font-size: 12px; color: var(--muted); margin: 10px 0; }
    .lg-msg { min-height: 20px; font-size: 13px; margin-top: 8px; }
    .lg-msg.ok { color: var(--ok); }
    .lg-msg.err { color: var(--err); }
    .lg-acts { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
    .lg-go { font: inherit; padding: 10px 22px; border-radius: 12px; border: 0; background: var(--c1); color: #fff; cursor: pointer; font-weight: bold; transition: transform .2s ease, filter .2s ease; }
    .lg-go:hover { transform: translateY(-1px); filter: brightness(1.05); }
    .lg-acts { position: sticky; bottom: 0; z-index: 5; display: flex; gap: 10px; justify-content: space-between; align-items: center; background: var(--surface); padding: 12px 0 2px; margin-top: 10px; border-top: 1px solid var(--line); }
    .lg-acts .lg-go, .lg-acts .lg-ghost { font-size: 15px; padding: 12px 24px; min-width: 110px; }
    #lgForm { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 24px; align-items: stretch; flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 2px 2px 0 0; }
    .lg-left, .lg-right { display: flex; flex-direction: column; min-width: 0; }
    .lg-right { padding-inline-start: 24px; border-inline-start: 1px solid var(--line); }
    .lg-pay-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .lg-pay-grid > div { min-width: 0; }
    .lg-items-head { margin-top: 0; }
    .lg-settle { margin: 8px 0 4px; padding: 10px 14px; }
    .lg-right .lg-acts { margin-top: auto; position: static; background: none; border-top: 0; padding: 14px 0 0; }
    .lg-right .lg-note { margin: 4px 0; }
    .lg-box .lg-in { height: 44px; border-radius: 14px; }
    .lg-box .lg-go, .lg-box .lg-ghost { border-radius: 14px; }
    .lg-box .lg-seg { padding: 5px; }
    .lg-box .lg-msg { min-height: 0; margin: 2px 0; }
    .lg-box .lg-lbl { margin: 8px 0 5px; }
    .lg-box .lg-head { margin-bottom: 6px; }
    @media (max-width: 640px) {
      .lg-pop { padding: 0; align-items: flex-end; }
      .lg-box { padding: 16px 14px 14px; max-height: 92vh; border-radius: 22px 22px 0 0; max-width: 100%; border-inline: 0; border-bottom: 0; }
      #lgForm { grid-template-columns: 1fr; row-gap: 8px; }
      .lg-right { padding-inline-start: 0; border-inline-start: 0; border-top: 1px solid var(--line); padding-top: 12px; }
      .lg-pay-grid { grid-template-columns: 1fr; gap: 0; }
      .lg-row { grid-template-columns: 1fr 96px auto; }
    }
    @keyframes lgFade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes lgUp { from { opacity: 0; transform: translateY(14px) scale(.98); } to { opacity: 1; transform: none; } }
    @keyframes lgPulse { 0% { transform: scale(1); } 50% { transform: scale(1.06); } 100% { transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) {
      .lg-pop, .lg-box, .lg-switch.pulse, .lg-collapse, .lg-knob, .lg-switch, .lg-seg span, .lg-open, .lg-go { animation: none !important; transition: none !important; }
    }
  </style>
  <script>
    (function () {
      var pop = document.getElementById('lgPop'), form = document.getElementById('lgForm'), load = document.getElementById('lgLoad');
      var msg = document.getElementById('lgMsg'), items = document.getElementById('lgItems');
      var rec = document.getElementById('lgRec'), emp = document.getElementById('lgEmp'), party = document.getElementById('lgParty');
      var empLbl = document.getElementById('lgEmpLbl'), partyLbl = document.getElementById('lgPartyLbl'), noParty = document.getElementById('lgNoParty');
      var settleBtn = document.getElementById('lgSettle'), settleTxt = document.getElementById('lgSettleTxt'), paidOn = document.getElementById('lgPaidOn');
      var payWrap = document.getElementById('lgPayWrap'), paid = document.getElementById('lgPaid'), acc = document.getElementById('lgAcc');
      var approxWrap = document.getElementById('lgApproxWrap'), approx = document.getElementById('lgApprox');
      var saveBtn = document.getElementById('lgSave');
      function setOpen(el, open) { el.classList.toggle('open', !!open); }
      function dirVal() { var r = form.querySelector('input[name="direction"]:checked'); return r ? r.value : ''; }
      function syncForm() {
        var isOut = dirVal() !== 'in';
        empLbl.textContent = isOut ? 'داده‌شده توسط (کارمند)' : 'آورده‌شده توسط (کارمند)';
        partyLbl.textContent = isOut ? 'تحویل‌گیرنده (بیرونی)' : 'از (همکار یا مغازهٔ بیرونی)';
        var on = paidOn.value === '1';
        setOpen(payWrap, on); setOpen(approxWrap, !on);
        paid.disabled = !on; acc.disabled = !on; approx.disabled = on;
        settleTxt.textContent = on ? 'پرداخت شده — مبلغ را وارد کنید' : 'پرداخت نشده — قیمت حدودی را (اختیاری) بنویسید';
        var none = party.options.length === 0;
        noParty.hidden = !none; saveBtn.disabled = none;
      }
      function setPaid(on) {
        paidOn.value = on ? '1' : '0';
        settleBtn.setAttribute('aria-checked', on ? 'true' : 'false');
        settleBtn.classList.remove('pulse'); void settleBtn.offsetWidth; settleBtn.classList.add('pulse');
        syncForm();
      }
      settleBtn.addEventListener('click', function () { setPaid(paidOn.value !== '1'); });
      form.addEventListener('change', syncForm);
      function addRow(name, qty) {
        var r = document.createElement('div'); r.className = 'lg-row';
        var a = document.createElement('input'); a.className = 'lg-in'; a.name = 'item_name[]'; a.placeholder = 'نام جنس'; a.value = name || '';
        var b = document.createElement('input'); b.className = 'lg-in'; b.name = 'item_qty[]'; b.inputMode = 'numeric'; b.placeholder = 'تعداد'; b.value = qty || '';
        var c = document.createElement('button'); c.type = 'button'; c.className = 'lg-del'; c.textContent = 'حذف';
        c.onclick = function () { if (items.children.length > 1) r.remove(); };
        r.appendChild(a); r.appendChild(b); r.appendChild(c); items.appendChild(r);
      }
      function fill(people, parties) {
        var ph = '<option value="" selected disabled>— انتخاب کنید —</option>';
        rec.innerHTML = ph; emp.innerHTML = ph; party.innerHTML = ph;
        people.forEach(function (p) {
          [rec, emp].forEach(function (sel) { var o = document.createElement('option'); o.value = p.id; o.textContent = p.name; sel.appendChild(o); });
        });
        parties.forEach(function (p) { var o = document.createElement('option'); o.value = p.id; o.textContent = p.name; party.appendChild(o); });
      }
      function resetForm() {
        form.reset(); setPaid(false); items.innerHTML = ''; addRow('', '');
        msg.textContent = ''; msg.className = 'lg-msg'; syncForm();
      }
      function showLoad(text) { pop.hidden = false; form.hidden = true; load.hidden = false; load.textContent = text; }
      function closePop() { pop.hidden = true; }
      var lgCache = null, lgCacheAt = 0, lgInflight = null;
      function lgFetch() {
        if (lgInflight) return lgInflight;
        lgInflight = fetch('/api/ledger/form', { method: 'POST', body: new FormData() }).then(function (r) { return r.json(); }).then(function (j) {
          lgInflight = null;
          if (!j.ok) throw new Error(j.message || 'خطا در بارگذاری.');
          lgCache = j; lgCacheAt = Date.now(); return j;
        }, function (e) { lgInflight = null; throw e; });
        return lgInflight;
      }
      function openPop() {
        pop.hidden = false;
        if (lgCache && Date.now() - lgCacheAt < 300000) {
          fill(lgCache.people, lgCache.parties); resetForm(); load.hidden = true; form.hidden = false;
          lgFetch().catch(function () {});
          return;
        }
        showLoad('در حال بارگذاری…');
        lgFetch().then(function (j) {
          fill(j.people, j.parties); resetForm(); load.hidden = true; form.hidden = false;
        }).catch(function (e) { showLoad((e && e.message) || 'اتصال برقرار نشد؛ دوباره تلاش کنید.'); });
      }
      document.getElementById('ledgerOpen').addEventListener('click', openPop);
      lgFetch().catch(function () {});   // پیش‌بارگذاری: وقتی کاربر دکمه را بزند، فهرست آماده است
      document.getElementById('lgAdd').addEventListener('click', function () { addRow('', ''); });
      document.getElementById('lgX').addEventListener('click', closePop);
      document.getElementById('lgCancel').addEventListener('click', closePop);
      pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) closePop(); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        msg.className = 'lg-msg'; msg.textContent = 'در حال ثبت…';
        fetch('/api/ledger/save', { method: 'POST', body: fd }).then(function (r) { return r.json(); }).then(function (j) {
          msg.textContent = j.message || (j.ok ? 'ثبت شد.' : 'خطا.');
          msg.className = 'lg-msg ' + (j.ok ? 'ok' : 'err');
          if (j.ok) resetForm();
        }).catch(function () { msg.className = 'lg-msg err'; msg.textContent = 'اتصال برقرار نشد؛ دوباره تلاش کنید.'; });
      });
    })();
  </script>
`;

/* ======================= پنل مدیر: عملیات (POST) ======================= */
const fv = (fd, k, def = '') => { const a = fd.getAll(k); return a.length ? String(a[a.length - 1]) : def; };   // مثل PHP: آخرین مقدار

async function adminAction(X, fd) {
  const action = fv(fd, 'action');
  let back = 'users';
  let flash = null;
  let newEpoch = null;
  const F = (type, msg) => { flash = [type, msg]; };

  if (!safeEq(fv(fd, 'csrf'), X.csrf)) {
    F('err', 'نشست منقضی شده؛ دوباره تلاش کنید.');
  } else if (action === 'party_add') {
    back = 'ledger';
    const name = String(fv(fd, 'name')).trim().slice(0, 80);
    if (!ledgerOn(X.env)) {
      F('err', 'این قابلیت فعال نیست (متغیر LEDGER_ENABLED را on کنید).');
    } else if (!name) {
      F('err', 'نام طرف بیرونی را بنویسید.');
    } else if (await DB.one(X, 'SELECT id FROM ledger_parties WHERE name = ?', name)) {
      F('err', 'این نام قبلاً در فهرست است.');
    } else {
      await DB.run(X, 'INSERT INTO ledger_parties (name, active, created_at) VALUES (?, 1, ?)', name, new Date().toISOString());
      F('ok', '«' + name + '» به فهرست اضافه شد.');
    }
  } else if (action === 'party_toggle') {
    back = 'ledger';
    const pid = +normDigits(fv(fd, 'id'));
    const p = pid > 0 ? await DB.one(X, 'SELECT id, name, active FROM ledger_parties WHERE id = ?', pid) : null;
    if (!ledgerOn(X.env)) {
      F('err', 'این قابلیت فعال نیست.');
    } else if (!p) {
      F('err', 'این طرف پیدا نشد.');
    } else {
      const na = +p.active === 1 ? 0 : 1;
      await DB.run(X, 'UPDATE ledger_parties SET active = ? WHERE id = ?', na, pid);
      F('ok', '«' + p.name + '» ' + (na ? 'فعال شد.' : 'غیرفعال شد؛ در ثبت‌های قبلی می‌ماند.'));
    }
  } else if (action === 'ledger_save' || action === 'ledger_del') {
    back = 'ledger';
    const id = +normDigits(fv(fd, 'id'));
    const old = id > 0 ? await DB.one(X, 'SELECT * FROM moves WHERE id = ?', id) : null;
    if (!ledgerOn(X.env)) {
      F('err', 'این قابلیت فعال نیست (متغیر LEDGER_ENABLED را on کنید).');
    } else if (!old) {
      F('err', 'این ثبت پیدا نشد.');
    } else if (action === 'ledger_del') {
      await ledgerLog(X, id, 'delete', old, null);
      await DB.run(X, 'DELETE FROM moves WHERE id = ?', id);
      F('ok', 'ثبت #' + id + ' حذف شد (در گزارش تغییرات می‌ماند).');
    } else {
      const parsed = ledgerParse(fd, await ledgerPeople(X), await ledgerParties(X, false));
      if (parsed.err) {
        F('err', parsed.err);
      } else {
        const r = parsed.row;
        await DB.run(X, 'UPDATE moves SET direction = ?, employee_id = ?, party_id = ?, party_name = ?, items_json = ?, paid = ?, account = ?, approx_price = ?, note = ?, edited_at = ?, edited_by = ? WHERE id = ?',
          r.direction, r.employee_id, r.party_id, r.party_name, JSON.stringify(r.items), r.paid, r.account, r.approx_price, r.note, new Date().toISOString(), 'مدیر', id);
        await ledgerLog(X, id, 'edit', old, { direction: r.direction, employee_id: r.employee_id, party_id: r.party_id, party_name: r.party_name, items_json: JSON.stringify(r.items), paid: r.paid, account: r.account, approx_price: r.approx_price, note: r.note });
        F('ok', 'ثبت #' + id + ' اصلاح شد.');
      }
    }
  } else if (action === 'add_user') {
    const fn = fv(fd, 'first_name').trim(), ln = fv(fd, 'last_name').trim();
    let code = '';
    const phRaw = fv(fd, 'phone').trim();
    if (fn === '' || ln === '' || (phRaw !== '' && !smsPhone(phRaw))) {
      F('err', fn === '' || ln === '' ? 'نام و نام خانوادگی را وارد کنید.' : 'شمارهٔ موبایل معتبر نیست (مثلاً 09121234567).');
    } else {
      if (fv(fd, 'mode', 'random') === 'custom') {
        code = normDigits(fv(fd, 'code').trim());
        if (!/^\d{5}$/.test(code)) { F('err', 'شناسه دلخواه باید دقیقا 5 رقم باشد.'); code = ''; }
        else if (await codeTaken(X, code)) { F('err', 'این شناسه قبلا به شخص دیگری داده شده.'); code = ''; }
      } else {
        code = await randomCode(X);
      }
      if (code !== '') {
        await DB.run(X, 'INSERT INTO users (first_name, last_name, code, phone) VALUES (?,?,?,?)', fn, ln, code, smsPhone(phRaw) || null);
        F('ok', `ثبت شد — شناسه ${fn} ${ln}: ${code}`);
      }
    }
  } else if (action === 'mid_reason') {
    const bk = String(fv(fd, 'back', ''));
    back = /^report(&(user|from|to)=[0-9A-Za-z%._-]*)*$/.test(bk) ? bk : 'report';
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    const on = fv(fd, 'do') === 'on' ? 1 : 0;
    const a = id > 0 ? await DB.one(X, 'SELECT out_reason, out_auto FROM attendance WHERE id = ?', id) : null;
    if (!a || !a.out_reason || +a.out_auto === 1) F('err', 'این خروج دلیل ثبت‌شده ندارد و تأیید نمی‌شود.');
    else {
      await DB.run(X, 'UPDATE attendance SET out_reason_ok = ? WHERE id = ?', on, id);
      F('ok', on ? 'دلیل خروج تأیید شد؛ جریمهٔ این خروج حذف شد.' : 'تأیید دلیل لغو شد؛ جریمهٔ این خروج دوباره حساب می‌شود.');
    }
  } else if (action === 'update_user' && (fv(fd, 'do') === 'trainee_on' || fv(fd, 'do') === 'trainee_off')) {
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    const on = fv(fd, 'do') === 'trainee_on' ? 1 : 0;
    const who = id > 0 ? await DB.one(X, 'SELECT first_name, last_name FROM users WHERE id = ?', id) : null;
    if (!who) F('err', 'کاربر پیدا نشد.');
    else {
      await DB.run(X, 'UPDATE users SET trainee = ? WHERE id = ?', on, id);
      const nm = who.first_name + ' ' + who.last_name;
      F('ok', on
        ? 'کارآموز روشن شد: ' + nm + '. از این پس برای این فرد جریمه حساب و اعلام نمی‌شود؛ مبلغ «اگر کارآموز نبود» فقط در پنل دیده می‌شود.'
        : 'کارآموز خاموش شد: ' + nm + '. جریمه‌های این فرد دوباره حساب می‌شود.');
    }
  } else if (action === 'update_user' && fv(fd, 'do') === 'face_del') {
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    await DB.run(X, 'DELETE FROM face_profiles WHERE user_id = ?', id);
    FACE_CACHE = null;
    F('ok', 'چهرهٔ پرسنل حذف شد.');
  } else if (action === 'face_wipe') {
    await DB.run(X, 'DELETE FROM face_profiles');
    FACE_CACHE = null;
    F('ok', 'همهٔ چهره‌های ثبت‌شده پاک شد.');
  } else if (action === 'del_send') {
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    const mode = fv(fd, 'mode');
    const t = await delTarget(X, id);
    if (!t) F('err', 'پرسنل پیدا نشد.');
    else if (!['archive', 'purge'].includes(mode) || (mode === 'archive' && t.archived)) F('err', 'این روش برای این پرسنل مجاز نیست.');
    else {
      const code = newDelCode(), token = crypto.randomUUID();
      await DB.run(X, 'DELETE FROM user_del_pending WHERE user_id = ?', id);
      await DB.run(X, 'INSERT INTO user_del_pending (token, user_id, mode, code, expires_at, tries) VALUES (?, ?, ?, ?, ?, 0)', token, id, mode, code, Date.now() + DEL_CODE_MS);
      const sent = await sendDelCode(X, t.name, mode, code);
      if (!sent.ok) {
        await DB.run(X, 'DELETE FROM user_del_pending WHERE token = ?', token);
        F('err', sent.total ? 'کد به هیچ مدیری ارسال نشد؛ تلگرام را بررسی کنید.' : 'هیچ گیرنده‌ای در تنظیمات تلگرام ثبت نشده است.');
      } else {
        back = 'userdel&id=' + id + '&t=' + token;
        F('ok', 'کد تایید به ' + sent.ok + ' گیرنده ارسال شد. کد را وارد کنید.');
      }
    }
  } else if (action === 'del_confirm') {
    const token = fv(fd, 'token');
    const typed = normDigits(fv(fd, 'code')).trim();
    const p = token ? await DB.one(X, 'SELECT * FROM user_del_pending WHERE token = ?', token) : null;
    if (!p) F('err', 'درخواست حذف پیدا نشد یا منقضی شده است.');
    else if (+p.expires_at < Date.now()) {
      await DB.run(X, 'DELETE FROM user_del_pending WHERE token = ?', token);
      F('err', 'کد منقضی شده است؛ دوباره درخواست بدهید.');
    } else if (!safeEq(typed, String(p.code))) {
      const tries = +p.tries + 1;
      if (tries >= DEL_MAX_TRIES) {
        await DB.run(X, 'DELETE FROM user_del_pending WHERE token = ?', token);
        F('err', 'کد چند بار اشتباه بود و درخواست باطل شد.');
      } else {
        await DB.run(X, 'UPDATE user_del_pending SET tries = ? WHERE token = ?', tries, token);
        back = 'userdel&id=' + p.user_id + '&t=' + token;
        F('err', 'کد اشتباه است. ' + (DEL_MAX_TRIES - tries) + ' تلاش دیگر باقی است.');
      }
    } else {
      await DB.run(X, 'DELETE FROM user_del_pending WHERE token = ?', token);
      const id = +p.user_id;
      if (p.mode === 'purge') {
        const nm = await purgeUser(X, id);
        back = 'archive';
        F(nm ? 'ok' : 'err', nm ? 'پرسنل «' + nm + '» و همهٔ سوابقش برای همیشه پاک شد.' : 'پرسنل پیدا نشد.');
      } else {
        const nm = await archiveUser(X, id);
        back = 'users';
        F(nm ? 'ok' : 'err', nm ? 'پرسنل «' + nm + '» به ارشیو منتقل شد؛ سوابقش باقی است.' : 'پرسنل پیدا نشد.');
      }
    }
  } else if (action === 'restore_user') {
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    const r = await restoreUser(X, id);
    back = 'archive';
    if (!r) F('err', 'پرسنل در ارشیو پیدا نشد.');
    else {
      let msg = 'پرسنل «' + r.name + '» به لیست برگشت.';
      if (r.newCode) msg += ' شناسهٔ قبلی مال فرد دیگری شده بود و شناسهٔ جدید ' + r.code + ' داده شد.';
      if (r.tgLost) msg += ' شناسهٔ تلگرام او حالا مال فرد دیگری است و دوباره ثبت نشد.';
      F('ok', msg);
    }
  } else if (action === 'update_user' && fv(fd, 'do') === 'delete') {
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    const purge = fv(fd, 'purge', '0') === '1';
    const nm = id > 0 ? await deleteUser(X, id, purge) : '';
    if (nm !== '') await DB.run(X, 'DELETE FROM tg_users WHERE user_id = ?', id);
    if (nm === '') F('err', 'کاربر پیدا نشد.');
    else F('ok', 'کاربر «' + nm + '» حذف شد' + (purge ? ' (همراه با همهٔ سوابق).' : ' (سوابق حضور او در گزارش‌ها باقی ماند).'));
  } else if (action === 'update_user') {
    const id = parseInt(fv(fd, 'id', '0'), 10) || 0;
    const fn = fv(fd, 'first_name').trim(), ln = fv(fd, 'last_name').trim();
    const code = fv(fd, 'do') === 'random' ? await randomCode(X) : normDigits(fv(fd, 'code').trim());
    const tgTouch = fd.has('tg');
    const tgRaw = tgTouch ? normDigits(fv(fd, 'tg')).trim() : '';
    const baleRaw = normDigits(fv(fd, 'bale')).trim();
    const rubRaw = fv(fd, 'rubika').trim();
    if (id <= 0 || fn === '' || ln === '') F('err', 'نام و نام خانوادگی نباید خالی باشد.');
    else if (!/^\d{5}$/.test(code)) F('err', 'شناسه باید دقیقا 5 رقم باشد.');
    else if (fv(fd, 'phone').trim() !== '' && !smsPhone(fv(fd, 'phone'))) F('err', 'شمارهٔ موبایل معتبر نیست (مثلاً 09121234567).');
    else if (await codeTaken(X, code, id)) F('err', 'این شناسه قبلا به شخص دیگری داده شده.');
    else if (tgRaw !== '' && !/^-?\d+$/.test(tgRaw)) F('err', 'شناسهٔ تلگرام باید فقط عدد باشد.');
    else if (baleRaw !== '' && !/^-?\d+$/.test(baleRaw)) F('err', 'شناسهٔ بله باید فقط عدد باشد.');
    else if (rubRaw !== '' && !RUB_ID_RE.test(rubRaw)) F('err', 'شناسهٔ روبیکا معتبر نیست (حروف انگلیسی، عدد، - و _).');
    else if (tgRaw !== '' && (await DB.one(X, 'SELECT user_id FROM tg_users WHERE chat_id = ? AND user_id <> ?', tgRaw, id))) F('err', 'این شناسهٔ تلگرام قبلاً برای فرد دیگری ثبت شده است.');
    else {
      const ub = [
        DB.stmt(X, 'UPDATE users SET first_name=?, last_name=?, code=?, phone=? WHERE id=?', fn, ln, code, smsPhone(fv(fd, 'phone')) || null, id),
        DB.stmt(X, 'UPDATE attendance SET first_name=?, last_name=?, code=? WHERE user_id=?', fn, ln, code, id),
      ];
      if (tgTouch) { ub.push(DB.stmt(X, 'DELETE FROM tg_users WHERE user_id = ?', id)); if (tgRaw !== '') ub.push(DB.stmt(X, 'INSERT INTO tg_users (user_id, chat_id) VALUES (?, ?)', id, tgRaw)); }
      const phoneN = smsPhone(fv(fd, 'phone'));
      ub.push(DB.stmt(X, `INSERT INTO user_channels (user_id, tg_on, bale, bale_on, rubika, rubika_on, sms_on) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET tg_on = excluded.tg_on, bale = excluded.bale, bale_on = excluded.bale_on, rubika = excluded.rubika, rubika_on = excluded.rubika_on, sms_on = excluded.sms_on`,
        id, fd.has('tg_on') ? 1 : 0, baleRaw || null, baleRaw && fd.has('bale_on') ? 1 : 0, rubRaw || null, rubRaw && fd.has('rubika_on') ? 1 : 0, phoneN && fd.has('sms_on') ? 1 : 0));
      await DB.batch(X, ub);
      F('ok', `ذخیره شد — شناسه جدید ${fn} ${ln}: ${code}`);
    }
  } else if (action === 'save_shifts') {
    back = 'shifts';
    const oldSch = await schedule(X);
    const list = [];
    const tOk = /^([01]\d|2[0-3]):[0-5]\d$/;
    const starts = fd.getAll('shift_start[]'), ends = fd.getAll('shift_end[]'), names = fd.getAll('shift_name[]'), sids = fd.getAll('shift_id[]');
    const used = new Set();
    starts.forEach((st, i) => {
      st = String(st).trim(); const en = String(ends[i] ?? '').trim();
      if (tOk.test(st) && tOk.test(en) && st < en) {
        const nm = [...String(names[i] ?? '').replace(/\s+/gu, ' ').trim()].slice(0, 40).join('');
        let sid = String(sids[i] ?? '').trim();
        if (!SID_RE.test(sid) || used.has(sid)) sid = newSid(used);   // شناسهٔ شیفت قدیمی حفظ می‌شود؛ شیفت جدید شناسهٔ تازه می‌گیرد
        used.add(sid);
        list.push({ id: sid, start: st, end: en, name: nm });
      }
    });
    list.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    let overlap = false;
    for (let i = 1; i < list.length; i++) if (list[i].start < list[i - 1].end) overlap = true;
    if (!list.length) F('err', 'حداقل یک شیفت معتبر درج کنید (پایان باید بعد از شروع باشد).');
    else if (overlap) F('err', 'شیفت‌ها نباید هم‌پوشانی داشته باشند.');
    else {
      await setSetting(X, 'shifts_json', JSON.stringify(list));
      // شیفتی که ساعتش عوض شده یا حذف شده: استثناهایی که به آن وصل‌اند را برای بررسی مدیر نشان می‌دهیم
      const now = new Map(list.map(x => [x.id, x]));
      const changed = new Set(oldSch.shifts.filter(x => { const n = now.get(x.id); return !n || n.start !== x.start || n.end !== x.end; }).map(x => x.id));
      const affected = changed.size ? (await excParse((await loadSettings(X)).exceptions_json)).filter(e => e.rules.some(x => changed.has(x.sid))).length : 0;
      F('ok', 'شیفت‌ها ذخیره شدند.' + (affected ? ' توجه: ' + affected + ' استثنا به شیفت(های) تغییرکرده وابسته است؛ ساعت معافیت آن‌ها را در صفحهٔ استثناها بررسی کنید.' : ''));
    }
  } else if (action === 'add_overtime') {
    back = 'overtime';
    const uid = parseInt(fv(fd, 'user_id', '0'), 10) || 0;
    const date = normJdate(fv(fd, 'date'));
    const hrs = parseFloat(normDigits(fv(fd, 'hours', '0')).replace(',', '.')) || 0;
    const note = fv(fd, 'note').trim();
    if (uid <= 0 || date === '' || hrs <= 0 || hrs > 24) F('err', 'کاربر، تاریخ و ساعات معتبری درج کنید.');
    else {
      await DB.run(X, 'INSERT INTO overtime (user_id, work_date, hours_count, notes) VALUES (?,?,?,?)', uid, date, hrs, note !== '' ? note : null);
      F('ok', 'اضافه‌کاری ثبت شد.');
    }
  } else if (action === 'del_overtime') {
    back = 'overtime';
    await DB.run(X, 'DELETE FROM overtime WHERE id = ?', parseInt(fv(fd, 'id', '0'), 10) || 0);
    F('ok', 'حذف شد.');
  } else if (action === 'partial_settle') {
    back = 'penalties';
    const kind = fv(fd, 'kind');
    const note = String(fv(fd, 'note')).trim().slice(0, 200);
    const rowsIn = [];
    if (kind === 'one') {
      rowsIn.push({ uid: +normDigits(fv(fd, 'uid')).trim(), amt: parseInt(normDigits(fv(fd, 'amount')).replace(/\D/g, '') || '0', 10) });
    } else {
      for (const v of fd.getAll('pick')) {
        const uid = +normDigits(String(v)).trim();
        rowsIn.push({ uid, amt: parseInt(normDigits(fv(fd, 'amt_' + uid)).replace(/\D/g, '') || '0', 10) });
      }
    }
    const res = await withFineLock(X, () => partialSettleRun(X, kind, rowsIn, note, 'مدیر', fv(fd, 'token').trim()));
    if (res.err) F('err', res.err);
    else F('ok', 'تسویهٔ دلخواه ثبت شد: ' + res.people + ' نفر، جمع ' + money(res.total) + ' تومان.');
  } else if (action === 'partial_reverse') {
    back = 'penalties';
    const res = await withFineLock(X, () => partialReverseRun(X, +normDigits(fv(fd, 'id')).trim(), 'مدیر', fv(fd, 'token').trim()));
    if (res.err) F('err', res.err);
    else F('ok', 'تسویهٔ دلخواه لغو شد؛ مبلغ به بدهی برگشت.');
  } else if (action === 'fine_settle') {
    back = 'penalties';
    const from = normJdate(fv(fd, 'from').trim());
    const to = normJdate(fv(fd, 'to').trim());
    if (fv(fd, 'confirm') !== '1') {
      F('err', 'برای تسویه باید تأیید کنید.');
    } else {
      const res = await withFineLock(X, () => fineSettleRun(X, from, to, 'مدیر'));
      if (res.err) F('err', res.err);
      else F('ok', 'تسویه انجام شد: ' + res.people + ' نفر، جمع ' + money(res.total) + ' تومان (از ' + tgDate(res.from) + ' تا ' + tgDate(res.to) + ').');
    }
  } else if (action === 'penalty_save') {
    back = 'penalties';
    const type = fv(fd, 'type');
    // مبلغ دقیقاً همان عددی ذخیره می‌شود که مدیر وارد کرده است: فقط جداکنندهٔ هزارگان (، و ٬) حذف می‌شود؛
    // هر چیز دیگر (مثلاً 6.5 یا 1-2) رد می‌شود، نه اینکه بی‌صدا به عدد دیگری تبدیل شود (6.5 → 65)
    const amtRaw = normDigits(fv(fd, 'amount', '0')).replace(/[,\u060C\u066C\s]/g, '');
    const amtValid = /^\d{1,12}$/.test(amtRaw);
    const amt = amtValid ? parseInt(amtRaw, 10) : 0;
    const name = fv(fd, 'name').trim();
    const id = fv(fd, 'id');
    if (!PENALTY_TYPES[type]) F('err', 'نوع جریمه نامعتبر است.');
    else if (!amtValid) F('err', 'مبلغ جریمه فقط باید عدد صحیح باشد (بدون اعشار و بدون علامت).');
    else if (amt <= 0) F('err', 'مبلغ جریمه باید بیشتر از صفر باشد.');
    else {
      const list = await penaltyRulesAll(X); let found = false;
      const rule = { id, name, type, amount: amt, grace: 0, on: true };
      list.forEach((r, i) => { if (id !== '' && r.id === id) { list[i] = rule; found = true; } });
      if (!found) { rule.id = [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, '0')).join(''); list.push(rule); }
      await setSetting(X, 'penalties_json', JSON.stringify(list));
      F('ok', found ? 'قانون جریمه ذخیره شد.' : 'قانون جریمه اضافه شد.');
    }
  } else if (action === 'penalty_delete') {
    back = 'penalties';
    const id = fv(fd, 'id');
    const list = (await penaltyRulesAll(X)).filter(r => r.id !== id);
    await setSetting(X, 'penalties_json', JSON.stringify(list));
    F('ok', 'قانون جریمه حذف شد.');
  } else if (action === 'exc_save') {
    back = 'exceptions';
    const id = fv(fd, 'id');
    const list = await excRulesAll(X);
    const old = id !== '' ? list.find(r => r.id === id) : null;   // ویرایش: کاربر قبلی حفظ می‌شود
    const uid = old ? old.uid : (parseInt(fv(fd, 'user_id', '0'), 10) || 0);
    const days = [];
    for (const d of fd.getAll('days[]')) if (/^\d+$/.test(String(d)) && +d <= 6 && !days.includes(+d)) days.push(+d);
    const fromRaw = fv(fd, 'from').trim(), toRaw = fv(fd, 'to').trim();
    const from = normJdate(fromRaw), to = normJdate(toRaw);
    const note = [...fv(fd, 'note').replace(/\s+/gu, ' ').trim()].slice(0, EXC_NOTE_MAX).join('');
    const sch = await schedule(X);
    const on = new Set(fd.getAll('shift_on[]').map(String));
    const rules = [];
    let err = '';
    for (let i = 0; i < sch.shifts.length && err === ''; i++) {
      const x = sch.shifts[i];
      if (!on.has(x.id)) continue;
      const lab = shiftLabel(sch, i);
      const fromT = normDigits(fv(fd, 'from_' + x.id)).trim() || x.start, untilT = normDigits(fv(fd, 'until_' + x.id)).trim();   // «معاف از» خالی = شروع شیفت
      const earlyRaw = normDigits(fv(fd, 'early_' + x.id, '0')).trim();
      if (!EXC_TIME_RE.test(fromT)) err = 'ساعت «معاف از» شیفت ' + lab + ' را درست وارد کنید.';
      else if (!EXC_TIME_RE.test(untilT)) err = 'ساعت معافیت شیفت ' + lab + ' نامعتبر است.';
      else if (fromT < x.start || untilT < x.start || untilT > x.end) err = 'ساعت معافیت شیفت ' + lab + ' باید بین ' + x.start + ' و ' + x.end + ' باشد.';
      else if (fromT >= untilT) err = 'در شیفت ' + lab + '، ساعت «معاف از» باید قبل از «تا» باشد.';
      else if (!/^\d+$/.test(earlyRaw) || +earlyRaw > EXC_MAX_EARLY) err = 'اجازهٔ خروج زودتر شیفت ' + lab + ' باید عددی بین ۰ تا ' + EXC_MAX_EARLY + ' دقیقه باشد.';
      else if (t2s(fromT + ':00') - (+earlyRaw) * 60 < t2s(x.start + ':00')) err = 'اجازهٔ خروج زودتر شیفت ' + lab + ' از ساعت شروع شیفت جلوتر می‌رود.';
      else rules.push({ sid: x.id, until: untilT, from: fromT, early: +earlyRaw });
    }
    if (err === '' && !old && (uid <= 0 || !(await DB.one(X, 'SELECT 1 AS x FROM users WHERE id = ?', uid)))) err = 'کاربر را انتخاب کنید.';
    if (err === '' && !rules.length) err = sch.shifts.length ? 'حداقل یک شیفت را انتخاب کنید.' : 'شیفت کاری هنوز تنظیم نشده است.';
    if (err === '' && ((fromRaw !== '' && from === '') || (toRaw !== '' && to === ''))) err = 'تاریخ شروع/پایان نامعتبر است.';
    if (err === '' && from && to && from > to) err = 'تاریخ شروع باید قبل از پایان باشد.';
    if (err !== '') F('err', err);
    else {
      let found = false;
      const rule = { id, uid, rules, days: days.sort((a, b) => a - b), from, to, note };
      list.forEach((r, i) => { if (id !== '' && r.id === id) { list[i] = rule; found = true; } });
      if (!found) { rule.id = [...crypto.getRandomValues(new Uint8Array(4))].map(b => b.toString(16).padStart(2, '0')).join(''); list.push(rule); }
      await setSetting(X, 'exceptions_json', JSON.stringify(list));
      F('ok', found ? 'استثنا ذخیره شد.' : 'استثنا اضافه شد.');
    }
  } else if (action === 'exc_delete') {
    back = 'exceptions';
    const id = fv(fd, 'id');
    const list = (await excRulesAll(X)).filter(r => r.id !== id);
    await setSetting(X, 'exceptions_json', JSON.stringify(list));
    F('ok', 'استثنا حذف شد.');
  } else if (action === 'save_settings') {
    back = 'settings';
    const grace = Math.max(0, Math.min(720, parseInt(fv(fd, 'grace_min', '60'), 10) || 0));
    const finalMin = Math.max(0, Math.min(720, parseInt(normDigits(fv(fd, 'final_exit_min', '0')), 10) || 0));
    const days = [];
    for (const d of fd.getAll('days[]')) if (/^\d+$/.test(String(d)) && +d <= 6 && !days.includes(+d)) days.push(+d);
    const hol = {}; const badHol = [];
    for (const x of normDigits(fv(fd, 'holidays')).split(/[\s,،;]+/u).filter(Boolean)) {
      const n = normJdate(x);
      if (n !== '') hol[n] = n; else badHol.push(x);
    }
    // رفتار روزهای تعطیل: none = هیچ شیفتی، عدد = فقط همان شیفت
    const shCount = (await schedule(X)).shifts.length;
    let hdef = fv(fd, 'holiday_default', 'none');
    if (hdef !== 'none' && !(/^\d+$/.test(hdef) && +hdef < shCount)) hdef = 'none';
    const rules = {};
    let decR = null;
    try { decR = JSON.parse(fv(fd, 'holiday_rules', '{}')); } catch (e) { decR = null; }
    if (decR && typeof decR === 'object' && !Array.isArray(decR)) {
      for (const [d, v] of Object.entries(decR)) {
        const n = normJdate(d);
        if (n === '' || !hol[n]) continue;
        if (v === 'none') rules[n] = 'none';
        else if ((Number.isInteger(v) || (typeof v === 'string' && /^\d+$/.test(v))) && +v < shCount) rules[n] = +v;
      }
    }
    if (!days.length) F('err', 'حداقل یک روز کاری انتخاب کنید.');
    else if (badHol.length) F('err', 'تاریخ تعطیلی نامعتبر: ' + badHol.join('، '));
    else {
      const sortedObj = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
      days.sort((a, b) => a - b);
      const early = Math.max(0, Math.min(240, parseInt(normDigits(fv(fd, 'early_min', '0')), 10) || 0));
      const lateGrace = Math.max(0, Math.min(120, parseInt(normDigits(fv(fd, 'late_grace_min', '0')), 10) || 0));
      await setSettings(X, {
        grace_min: String(grace), early_min: String(early), late_grace_min: String(lateGrace), auto_close: fd.has('auto_close') ? '1' : '0', final_exit_min: String(finalMin),
        work_days: days.join(','), holidays: Object.keys(hol).sort().join(','), holiday_shift: hdef,
        holiday_rules: JSON.stringify(sortedObj(rules)), holidays_seeded: '1',
      });
      F('ok', 'تنظیمات ذخیره شد.');
    }
  } else if (action === 'json_import') {
    back = 'backup';
    const mode = fv(fd, 'mode', 'merge');
    const file = fd.get('file');
    const phrase = fv(fd, 'confirm_phrase').trim();
    if (!['merge', 'replace'].includes(mode)) F('err', 'حالت ورود نامعتبر است.');
    else if (!file || typeof file === 'string' || !file.size) F('err', 'فایل پشتیبان انتخاب نشده است.');
    else if (file.size > JSON_MAX_BYTES) F('err', 'حجم فایل بیشتر از حد مجاز (۳۰ مگابایت) است.');
    else if (mode === 'replace' && phrase !== JSON_REPLACE_PHRASE) F('err', 'برای جایگزینی کامل، عبارت «جایگزین کن» را دقیق وارد کنید.');
    else {
      try {
        const p = jsonParseFile(await file.text());
        F('ok', mode === 'replace' ? await jsonReplace(X, p) : await jsonMerge(X, p));
      } catch (e) {
        console.error('json import', e && e.stack || e);
        F('err', 'ورود ناموفق: ' + (e && e.message || e) + (mode === 'replace' ? ' — اگر خطا در میانهٔ کار بود، پشتیبان خودکار را دوباره وارد کنید.' : ''));
      }
    }
  } else if (action === 'save_backup') {
    back = 'backup';
    const mode = fv(fd, 'backup_mode', 'day');
    const types = fd.getAll('types[]').map(String).filter(x => BK_ALL_TYPES.includes(x));
    const cols = fd.getAll('cols[]').map(String).filter(x => BK_ALL_COLS.includes(x));
    if (!BK_MODES.includes(mode)) F('err', 'زمان بکاپ نامعتبر است.');
    else if (!types.length) F('err', 'حداقل یک نوع رکورد انتخاب کنید.');
    else if (!cols.length) F('err', 'حداقل یک ستون انتخاب کنید.');
    else {
      await setSettings(X, { backup_mode: mode, backup_types: types.join(','), backup_cols: cols.join(',') });
      F('ok', 'تنظیمات مشترک بکاپ ذخیره شد.');
    }
  } else if (action === 'backup_now') {
    back = 'backup';
    const list = bkDevices(X._s).map(d => ({ ...d, force: true }));
    await bkSaveDevices(X, list);
    F('ok', 'بکاپ فوری همهٔ دستگاه‌ها ثبت شد؛ حداکثر ۵ دقیقهٔ دیگر اجرا می‌شود.');
  } else if (action === 'backup_dev_now') {
    back = 'backup';
    await bkPatchDevice(X, fv(fd, 'id'), { force: true });
    F('ok', 'بکاپ فوری این دستگاه ثبت شد؛ حداکثر ۵ دقیقهٔ دیگر اجرا می‌شود.');
  } else if (action === 'backup_dev_save') {
    back = 'backup';
    const list = bkDevices(X._s);
    const dev = list.find(d => d.id === fv(fd, 'id'));
    const pp = bkParsePaths(fv(fd, 'paths'));
    const name = bkSafeName(fv(fd, 'name'));
    if (!dev) F('err', 'دستگاه پیدا نشد.');
    else if (!name) F('err', 'نام دستگاه را وارد کنید.');
    else if (!pp.count) F('err', 'حداقل یک مسیر وارد کنید.');
    else if (pp.bad.length) F('err', 'این مسیرها معتبر نیستند: ' + pp.bad.join(' ، '));
    else {
      dev.name = name; dev.paths = pp.list;
      await bkSaveDevices(X, list);
      F('ok', 'دستگاه «' + name + '» ذخیره شد. برای اعمال مسیرهای جدید نیازی به کلید جدید نیست.');
    }
  } else if (action === 'backup_dev_del') {
    back = 'backup';
    const list = bkDevices(X._s);
    const id = fv(fd, 'id');
    if (!list.some(d => d.id === id)) F('err', 'دستگاه پیدا نشد.');
    else {
      await bkSaveDevices(X, list.filter(d => d.id !== id));
      F('ok', 'دستگاه حذف شد و کلیدش دیگر کار نمی‌کند.');
    }
  } else if (action === 'purge_send_code') {   // مرحلهٔ ۱: محدوده ثبت می‌شود و کد تلگرام می‌رود
    back = 'settings';
    const sch = await schedule(X);
    const scope = purgeScopeFromForm(fd, sch);
    if (typeof scope === 'string') F('err', scope);
    else {
      const r = await sendCode(X, 'purge', 5, 'کد تأیید پاکسازی: ' + purgeDesc(scope, sch), 'p');
      if (r.ok) await setSettings(X, { purge_scope: JSON.stringify(scope) });
      F(r.ok ? 'ok' : 'err', r.ok ? r.msg + ' کد را در پنجرهٔ «کد تلگرام» وارد کنید.' : r.msg);
    }
  } else if (action === 'purge_run') {   // مرحلهٔ ۲: فقط با کد درست پاک می‌شود؛ محدودهٔ ذخیره‌شده همان است که کد برایش صادر شده
    back = 'settings';
    const code = normDigits(fv(fd, 'code')).trim();
    const sch = await schedule(X);
    const scope = parsePurgeScope(X._s?.purge_scope);
    if (code === '') F('err', 'کد تلگرام را وارد کنید.');
    else if (!scope) F('err', 'محدوده‌ای برای پاکسازی ثبت نشده؛ دوباره «پاک کردن» را بزنید.');
    else {
      const chk = await checkCode(X, 'purge', code);
      if (chk.st !== 'ok') F('err', codeMsg(chk, 'دوباره «پاک کردن» را بزنید.'));
      else {
        await setSettings(X, { ...clearCode('purge'), purge_scope: '' });   // یک‌بارمصرف
        const n = await purgeRun(X, scope);
        tgToRecipients(X, '🧹 پاکسازی داده‌های حضور و غیاب انجام شد\n' + purgeDesc(scope, sch) + '\nتعداد رکورد حذف‌شده : ' + n + '\nزمان : ' + nowStamp());
        F('ok', 'پاکسازی انجام شد (' + n + ' رکورد حذف شد).');
      }
    }
  } else if (action === 'purge_cancel') {
    back = 'settings';
    await setSettings(X, { ...clearCode('purge'), purge_scope: '' });
    F('ok', 'پاکسازی لغو شد.');
  } else if (action === 'pw_send_code') {
    back = 'settings';
    const r = await sendCode(X, 'pwc', 10, 'کد تأیید تغییر رمز پنل مدیریت حضور و غیاب', 'c');
    F(r.ok ? 'ok' : 'err', r.ok ? r.msg + ' همان را در کادر «کد تأیید» وارد کنید.' : r.msg);
  } else if (action === 'change_password') {
    back = 'settings';
    const code = normDigits(fv(fd, 'code')).trim(), n1 = fv(fd, 'new_pw'), n2 = fv(fd, 'new_pw2');
    if (code === '') F('err', 'ابتدا «ارسال کد تأیید» را بزنید و کد دریافتی را وارد کنید.');
    else {
      const chk = await checkCode(X, 'pwc', code);
      if (chk.st !== 'ok') F('err', codeMsg(chk, 'دوباره «ارسال کد تأیید» را بزنید.'));
      else if ([...n1].length < 8) F('err', 'رمز جدید باید حداقل 8 نویسه باشد (کد هنوز معتبر است).');
      else if (n1 !== n2) F('err', 'تکرار رمز جدید با رمز جدید یکسان نیست (کد هنوز معتبر است).');
      else {
        newEpoch = await setAdminPassword(X, n1);
        tgToRecipients(X, '🔐 رمز ورود پنل مدیریت حضور و غیاب تغییر کرد.\nزمان : ' + nowStamp() + '\nاگر این تغییر از طرف شما یا همکارتان نبوده، فوراً با «ورود با کد یکبارمصرف» وارد شوید و رمز را دوباره عوض کنید.');
        F('ok', 'رمز ورود مدیر تغییر کرد. نشست سایر دستگاه‌ها بسته شد.');
      }
    }
  } else if (action === 'tg_staff_cfg_save') {
    back = 'telegram';
    const cfg = {}; for (const k of TG_CFG_KEYS) cfg[k] = fd.has('mc_' + k);
    await setSetting(X, 'tg_msg_cfg', JSON.stringify(cfg));
    F('ok', 'تنظیم پیام‌های پرسنل ذخیره شد.');
  } else if (action === 'tg_save') {
    back = 'telegram';
    const idsIn = fd.getAll('tg_id[]'), namesIn = fd.getAll('tg_name[]'), phonesIn = fd.getAll('tg_phone[]'), baleIn = fd.getAll('tg_bale[]'), rubIn = fd.getAll('tg_rubika[]');
    const onRep = new Set(fd.getAll('rep_all[]').map(String)), onTg = new Set(fd.getAll('tg_on[]').map(String)), onBale = new Set(fd.getAll('bale_on[]').map(String)), onRub = new Set(fd.getAll('rubika_on[]').map(String)), onSms = new Set(fd.getAll('sms_on[]').map(String));
    const list = []; let bad = '';
    idsIn.forEach((raw, i) => {
      const id = normDigits(String(raw)).trim();
      if (id === '') return;
      const isOwner = id === LOCKED_CHAT_ID;   // مالک سیستم: شناسهٔ تلگرامش قفل است، ولی کانال‌ها و شمارهٔ او قابل ویرایش‌اند
      if (!isOwner && !/^-?\d+$/.test(id)) { bad = 'شناسهٔ چت باید فقط عدد باشد: ' + id; return; }
      if (!isOwner && list.some(r => r.id === id)) { bad = bad || 'یک شناسه دو بار نوشته شده: ' + id; return; }
      const rawPh = String(phonesIn[i] ?? '').trim(), ph = smsPhone(rawPh);
      if (rawPh !== '' && !ph) { bad = bad || 'شمارهٔ موبایل معتبر نیست (مثلاً 09121234567): ' + rawPh; return; }
      const bRaw = normDigits(String(baleIn[i] ?? '')).trim();
      if (bRaw !== '' && !/^-?\d+$/.test(bRaw)) { bad = bad || 'شناسهٔ بله باید فقط عدد باشد: ' + bRaw; return; }
      const rRaw = String(rubIn[i] ?? '').trim();
      if (rRaw !== '' && !RUB_ID_RE.test(rRaw)) { bad = bad || 'شناسهٔ روبیکا معتبر نیست: ' + rRaw; return; }
      list.push({ id, name: isOwner ? LOCKED_NAME : String(namesIn[i] ?? '').replace(/\s+/gu, ' ').trim().slice(0, 40), phone: ph,
        tg_on: isOwner ? true : onTg.has(String(i)), report_all: isOwner ? true : onRep.has(String(i)), bale: bRaw, bale_on: bRaw !== '' && onBale.has(String(i)),
        rubika: rRaw, rubika_on: rRaw !== '' && onRub.has(String(i)), sms_on: ph !== '' && onSms.has(String(i)) });
    });
    const nOthers = list.filter(r => r.id !== LOCKED_CHAT_ID).length;
    const doIt = fv(fd, 'do', 'save');
    if (bad) F('err', bad);
    else if (nOthers > TG_MAX - 1) F('err', 'حداکثر ' + (TG_MAX - 1) + ' گیرنده (علاوه بر مالک سیستم) مجاز است.');
    else {
      await setSetting(X, 'tg_enabled', fd.has('tg_enabled') ? '1' : '0');
      await setSetting(X, 'sms_enabled', fd.has('sms_enabled') ? '1' : '0');
      await setSetting(X, 'sms_codes', fd.has('sms_codes') ? '1' : '0');
      await saveRecipients(X, list);
      await setSetting(X, 'tg_link_name', fv(fd, 'tg_link_name').replace(/\s+/gu, ' ').trim().slice(0, 40));
      await tgSetCommands(X.env);
      const fresh = await loadSettings(X);
      if (doIt === 'link') {
        if (nOthers >= TG_MAX - 1) F('err', 'ظرفیت ' + (TG_MAX - 1) + ' گیرنده پر است؛ ابتدا یک کارت را خالی کنید و ذخیره بزنید.');
        else {
          const code = String(10000000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000000));
          await setSetting(X, 'tg_link_code', code);
          await setSetting(X, 'tg_link_exp', String(Date.now() + 10 * 60 * 1000));
          F('ok', 'کد اتصال ساخته شد؛ پایین همین بخش نمایش داده می‌شود.');
        }
      } else if (doIt === 'test') {
        const all = getRecipients(fresh);
        const msgTxt = '✅ پیام آزمایشی سیستم حضور و غیاب\nاتصال کانال‌های ارسال برقرار است.';
        const res = await Promise.all(all.map(r => tgSend(X.env, r.id, msgTxt)));
        const badSend = res.map((r, i) => (r.ok ? null : (all[i].name || all[i].id) + ' (' + r.error + ')')).filter(Boolean);
        let smsNote = '';
        if (fresh.sms_enabled === '1') {
          const phones = all.filter(r => r.sms_on).map(r => r.phone);
          if (!phones.length) smsNote = ' پیامک: هیچ گیرنده‌ای کلید پیامک را روشن ندارد.';
          else {
            await smsSend(X, fresh, phones, msgTxt, 'test');
            smsNote = SMS_PROVIDERS[fresh.sms_provider || ''] ? ' پیامک هم ارسال شد.' : ' پیامک: هنوز سرویس پیامکی متصل نیست و پیامک فرستاده نمی‌شود.';
          }
        }
        if (!badSend.length) F('ok', 'پیام آزمایشی برای ' + all.length + ' گیرنده در کانال‌های روشن ثبت شد (تلگرام، بله، روبیکا).' + smsNote);
        else F('err', 'ارسال به این گیرنده‌ها انجام نشد: ' + badSend.join('، ') + smsNote);
      } else {
        F('ok', 'تنظیمات تلگرام ذخیره شد.');
      }
    }
  }
  return { back, flash, newEpoch };
}

/** بازدیدکنندهٔ بدون نشست: ورود با رمز معمولی یا با کد یکبارمصرف تلگرام */
async function adminGuest(X, { bootErr, revoked, otpParam }) {
  const { req, env } = X;
  const page = inner => { const r = htmlRes(adminDocument('public', inner)); if (revoked) r.headers.append('set-cookie', cookieStr('sid', '', 0)); return r; };
  const session = async () => cookieStr('sid', await makeSession(env, X._s.sess_epoch ?? ''), SESSION_MS / 1000);
  if (bootErr) return page(adminLogin(bootErr, { noOtp: true }));

  if (req.method === 'GET' && otpParam) return page(adminOtpForm(null));
  if (req.method === 'POST') {
    let fd = null; try { fd = await req.formData(); } catch (e) { fd = null; }
    const action = fd ? fv(fd, 'action') : '';
    const ip = req.headers.get('cf-connecting-ip') || '';

    if (action === 'otp_send') {   // درخواست کد یکبارمصرف
      const r = await sendCode(X, 'otp', 5, 'کد ورود یکبارمصرف پنل مدیریت حضور و غیاب', 'o');
      return page(r.ok ? adminOtpForm(['done', r.msg]) : adminLogin(r.msg));
    }
    if (action === 'otp_login') {  // ورود با کد
      const chk = await checkCode(X, 'otp', normDigits(fv(fd, 'code')).trim());
      if (chk.st !== 'ok') {
        const msg = codeMsg(chk, 'دوباره «ورود با کد یکبارمصرف» را بزنید.');
        return page(chk.st === 'bad' ? adminOtpForm(['err', msg]) : adminLogin(msg));
      }
      await setSettings(X, clearCode('otp'));   // یک‌بارمصرف
      tgToRecipients(X, '🔑 ورود به پنل مدیریت با کد یکبارمصرف انجام شد.\nزمان : ' + nowStamp() + (ip ? '\nIP : ' + ip : '') + '\nاگر این ورود از طرف شما یا همکارتان نبوده، فوراً وارد شوید و رمز را عوض کنید.');
      return new Response(null, { status: 303, headers: { location: '/admin', 'set-cookie': await session() } });
    }
    if (fd && fd.has('password')) {  // ورود با رمز معمولی
      const fkey = 'a:' + (ip || 'x');
      const th = await isThrottled(X, fkey, 8, 900000);
      if (th.blocked) return page(adminLogin('تعداد تلاش‌های ناموفق زیاد بود؛ چند دقیقه بعد دوباره امتحان کنید.'));
      if (await checkAdminPassword(X, String(fd.get('password')))) {
        if (th.has) await clearFail(X, fkey);
        return new Response(null, { status: 303, headers: { location: '/admin', 'set-cookie': await session() } });
      }
      await noteFail(X, fkey, 900000);
      return page(adminLogin('رمز عبور اشتباه است.'));
    }
  }
  return page(adminLogin(revoked ? 'نشست شما بسته شد؛ دوباره وارد شوید.' : ''));
}

async function adminRoute(X) {
  const { req, url, env } = X;
  if (!env.SECRET) return htmlRes(adminDocument('public', adminLogin('متغیر SECRET در Cloudflare تنظیم نشده است.', { noOtp: true })));

  if (url.searchParams.has('logout')) {
    return new Response(null, { status: 302, headers: { location: '/admin', 'set-cookie': cookieStr('sid', '', 0) } });
  }
  let authed = await readSession(X);
  const otpParam = url.searchParams.get('otp') || '';
  let bootErr = '';
  if (authed || req.method === 'POST' || otpParam) {   // صفحهٔ ورود ساده بدون دیتابیس سریع بالا می‌آید
    try { await boot(X); } catch (e) { console.error('boot error', e && e.stack || e); bootErr = 'خطا: ' + (e && e.message || e); }
  }
  let revoked = false;
  if (authed && !bootErr && (X._s.sess_epoch ?? '') !== X.sessEp) { authed = false; revoked = true; }   // رمز عوض شده
  if (!authed) return await adminGuest(X, { bootErr, revoked, otpParam });

  const pg = url.searchParams.get('page') || '';
  const page = ['users', 'archive', 'userdel', 'report', 'shifts', 'overtime', 'penalties', 'exceptions', 'settings', 'telegram', 'backup', 'ledger'].includes(pg) ? pg : 'dashboard';
  let fatal = bootErr;
  if (!fatal && page === 'ledger' && url.searchParams.get('export') === 'csv' && ledgerOn(env)) return await ledgerCsv(X);
  if (!fatal && page === 'ledger' && url.searchParams.get('frag') === 'edit' && ledgerOn(env)) return await ledgerEditFrag(X);
  if (!fatal && page === 'backup' && url.searchParams.get('dl') === 'json') return await jsonExportResponse(X);
  if (!fatal && req.method === 'POST') {
    try {
      const fd = await req.formData();
      if (fd.has('action')) {
        if (['backup_dev_add', 'backup_dev_key'].includes(fv(fd, 'action'))) return await backupScriptResponse(X, fd);
        const debtAct = DEBT_ACTIONS.has(fv(fd, 'action'));
        const debtBefore = debtAct ? await unsettledMap(X) : null;
        const { back, flash, newEpoch } = await adminAction(X, fd);
        if (debtBefore) await notifyDebtChanges(X, debtBefore);
        const headers = new Headers({ location: '/admin?page=' + back });
        if (flash) headers.append('set-cookie', cookieStr('flash', encodeURIComponent(flash[0] + '|' + flash[1]), 60));
        if (newEpoch !== null) headers.append('set-cookie', cookieStr('sid', await makeSession(env, newEpoch), SESSION_MS / 1000));
        return new Response(null, { status: 303, headers });
      }
    } catch (e) {
      console.error('admin error', e && e.stack || e);
      fatal = 'خطا: ' + (e && e.message || e);
    }
  }

  let flash = null;
  const fc = getCookie(req, 'flash');
  if (fc) {
    try { const s = decodeURIComponent(fc); const i = s.indexOf('|'); if (i > 0) flash = [s.slice(0, i) === 'ok' ? 'ok' : 'err', s.slice(i + 1)]; } catch (e) {}
  }
  const res = htmlRes(await renderAdmin(X, page, flash, fatal));
  if (fc) res.headers.append('set-cookie', cookieStr('flash', '', 0));
  if (X._s) res.headers.append('set-cookie', cookieStr('sid', await makeSession(env, X._s.sess_epoch ?? ''), SESSION_MS / 1000));   // نشست با استفاده تمدید می‌شود
  return res;
}

/* ======================= خروجی اکسل ======================= */
async function exportRoute(X) {
  const deny = () => new Response('دسترسی غیرمجاز', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  if (!(await readSession(X))) return deny();
  try {
    await boot(X);
    if ((X._s.sess_epoch ?? '') !== X.sessEp) return deny();
    const sp = X.url.searchParams;
    const sch = await schedule(X);
    const uid = parseInt(sp.get('user') || '0', 10) || 0;
    const from = normJdate(sp.get('from') || '');
    const to = normJdate(sp.get('to') || '');

    let sqlO = 'SELECT user_id, work_date, SUM(hours_count) AS h FROM overtime WHERE 1=1'; const pO = [];
    if (uid > 0) { sqlO += ' AND user_id = ?'; pO.push(uid); }
    if (from !== '') { sqlO += ' AND work_date >= ?'; pO.push(from); }
    if (to !== '') { sqlO += ' AND work_date <= ?'; pO.push(to); }
    sqlO += ' GROUP BY user_id, work_date';
    let [rows, ovRows] = await Promise.all([fetchReport(X, uid, from, to), DB.all(X, sqlO, ...pO)]);
    const sum = await buildSummary(X, rows, uid, from, to, sch.shifts.length > 0);
    const fineRules = await penaltyActive(X);
    const flags = rowFlags(rows, sch);
    const exitsList = midExits(rows, sch);
    const midTot = midExitTotals(exitsList);

    // اضافه‌کاری
    const ovt = {};
    for (const o of ovRows) { (ovt[+o.user_id] = ovt[+o.user_id] || {})[o.work_date] = +o.h; }

    rows = rows.slice().reverse();
    const hasSh = sch.shifts.length > 0;
    const hd = ['نام', 'نام خانوادگی', 'شناسه', 'تاریخ', 'شیفت', 'ورود', 'خروج', 'مدت (ساعت:دقیقه)'];
    if (hasSh) hd.push('تاخیر (دقیقه)');
    hd.push('اضافه‌کاری (ساعت)', 'جریمه (تومان)', 'توضیح');
    const detail = [hd];
    for (const r of rows) {
      const w = workSeconds(r.in_time, r.out_time);
      const ov = ovt[+r.user_id]?.[r.work_date] ?? 0;
      const line = [r.first_name, r.last_name, r.code, r.work_date, rowShiftLabel(r, sch), String(r.in_time ?? ''), String(r.out_time ?? ''), w === null ? 'بدون خروج' : fmtHm(w)];
      if (hasSh) line.push(String((flags.get(+r.id)?.first ?? true) ? idiv(rowLateSecs(r, sch), 60) : 0));
      line.push(String(ov));
      line.push(rowFine(r, sch, fineRules, flags));
      line.push(r.out_auto ? 'خروج خودکار' : '');
      detail.push(line);
    }

    const hs = ['نام', 'نام خانوادگی', 'شناسه', 'تعداد روز حضور', 'جمع کارکرد'];
    if (hasSh) hs.push('غیبت', 'روز غیبت کامل', 'تاخیر کل', 'روزهای تاخیر');
    hs.push('اضافه‌کاری کل', 'روزهای بدون خروج', 'خروج خودکار (بار)', 'خروج وسط کار (بار)', 'مدت خروج وسط کار');
    hs.push('جریمه کل (تومان)');
    const summary = [hs];
    for (const s of sum) {
      let ovTotal = 0;
      for (const v of Object.values(ovt[+s.uid] || {})) ovTotal += v;
      const line = [s.first, s.last, s.code, String(s.days), fmtHm(s.secs)];
      if (hasSh) line.push(fmtHm(s.absent), String(s.absent_days), String(idiv(s.late, 60)), String(s.late_days));
      const mt = midTot[+s.uid] || { n: 0, secs: 0 };
      line.push(String(Math.round(ovTotal * 100) / 100), String(s.open), String(s.auto), String(mt.n), fmtHm(+mt.secs));
      line.push(+s.fine);
      summary.push(line);
    }

    // برگهٔ «خروج‌های وسط کار»
    const ex = [['نام', 'نام خانوادگی', 'شناسه', 'تاریخ', 'شیفت', 'ساعت خروج', 'ساعت بازگشت', 'مدت نبودن (ساعت:دقیقه)', 'وضعیت']];
    for (const e of exitsList) {
      ex.push([e.first, e.last, e.code, e.date, e.shift, e.from.slice(0, 5), e.to.slice(0, 5), fmtHm(+e.secs), (e.returned ? 'برگشت' : 'بدون بازگشت (تا پایان شیفت)') + (e.exc ? ' — استثنا' : '')]);
    }

    // برگهٔ «جریمه‌ها»
    const fh = ['نام', 'نام خانوادگی', 'شناسه'];
    for (const ru of fineRules) { fh.push(penaltyLabel(ru) + ' (مقدار)'); fh.push(penaltyLabel(ru) + ' (تومان)'); }
    fh.push('جمع جریمهٔ بازه (شامل تسویه‌شده) (تومان)');
    fh.push('مانده بدهی کل تا امروز (تومان)');
    const debtXl = await unsettledMap(X);
    let debtGrand = 0;
    const fines = [fh];
    let grand = 0;
    for (const s of sum) {
      const line = [s.first, s.last, s.code];
      for (const ru of fineRules) {
        const fm = s.fine_map[ru.id] || { amt: 0, qty: '' };
        line.push(String(fm.qty)); line.push(Math.trunc(fm.amt));
      }
      line.push(Math.trunc(s.fine));
      line.push(Math.trunc(debtXl.get(+s.uid) || 0)); debtGrand += Math.trunc(debtXl.get(+s.uid) || 0);
      grand += Math.trunc(s.fine);
      fines.push(line);
    }
    const tot = ['جمع کل', '', ''];
    for (const ru of fineRules) {
      let sumRule = 0;
      for (const s of sum) sumRule += Math.trunc(s.fine_map[ru.id]?.amt || 0);
      tot.push(''); tot.push(sumRule);
    }
    tot.push(grand);
    tot.push(debtGrand);
    fines.push(tot);

    // برگهٔ «جریمه به ماه»: برای هر نفر ردیف هر ماه (ماه بی‌جریمه = صفر) و بعد ردیف جمع همان نفر
    const moX = await fineByMonth(X, from, to);
    const mh = [['نام', 'نام خانوادگی', 'شناسه', 'ماه', 'جریمه (تومان)']];
    for (const p of moX.people) {
      if (uid > 0 && p.uid !== uid) continue;
      for (const k of moX.months) mh.push([p.first, p.last, p.code, monthLabel(k), p.byMonth.get(k) || 0]);
      mh.push([p.first, p.last, p.code, 'جمع', p.total]);
    }
    return xlsxResponse('attendance-report-' + jalaliToday().replace(/\//g, '-') + '.xlsx',
      { 'جزئیات': detail, 'جریمه به ماه': mh, 'خلاصه': summary, 'خروج‌های وسط کار': ex, 'جریمه‌ها': fines });
  } catch (e) {
    console.error('export error', e && e.stack || e);
    return new Response('خطا در ساخت فایل: ' + (e && e.message || e), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
}

/* ======================= مسیریابی ======================= */
const assetRes = (body, type) => new Response(body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' } });

/* ======================= پیام انتقال ثبت حضور (فقط Cloudflare) ======================= */
// وقتی پیام روشن باشد، Cloudflare به‌جای صفحهٔ حضور و غیاب، آدرس سرور داخلی را نشان می‌دهد.
// فقط روی Cloudflare فعال است (req.cf فقط در Cloudflare وجود دارد) و سرور داخلی را تغییر نمی‌دهد.
const CF_NOTICE_HTML = [
  '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<meta name="robots" content="noindex">',
  '<title>ثبت حضور و غیاب</title>',
  '<style>',
  'body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f6f8;color:#1d2733;font-family:Tahoma,Vazirmatn,sans-serif;padding:16px;box-sizing:border-box}',
  '.card{background:#fff;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,.08);padding:24px;max-width:460px;width:100%;text-align:center;box-sizing:border-box}',
  'h1{font-size:20px;margin:0 0 12px}',
  'p{font-size:15px;line-height:1.8;margin:0 0 16px}',
  '.addr{display:block;direction:ltr;font-size:22px;font-weight:bold;background:#eef4ff;color:#1a4fb8;border-radius:10px;padding:14px;word-break:break-all;text-decoration:none}',
  '.note{font-size:13px;color:#5b6876;margin:16px 0 0}',
  '</style></head><body><main class="card">',
  '<h1>ثبت حضور و غیاب</h1>',
  '<p>ثبت ورود و خروج از این آدرس دیگر انجام نمی‌شود.</p>',
  '<p>برای ثبت ورود و خروج، در مرورگر خود (داخل شبکهٔ محل کار) آدرس زیر را باز کنید:</p>',
  '<a class="addr" href="http://192.168.100.27:8080">http://192.168.100.27:8080</a>',
  '<p class="note">اگر آدرس باز نشد، از سرپرست یا واحد فنی راهنمایی بگیرید.</p>',
  '</main></body></html>'
].join('');

/** پیام انتقال: وقتی متغیر CLOUD_ENABLED در Cloudflare روی off باشد، صفحهٔ حضور پنهان و پیام نشان داده می‌شود.
 *  مقدار on (یا نبودن متغیر) یعنی صفحهٔ عادی. فقط روی Cloudflare فعال است. */
function cfNoticeOn(X) {
  return !!X.req.cf && String(X.env.CLOUD_ENABLED || '').trim().toLowerCase() === 'off';
}

export default {
  /** Cron Trigger: هر چند دقیقه یک‌بار، خروج خودکار و پیام تلگرام را حتی بدون ورود کسی به سایت اجرا می‌کند */
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    const X = { req: null, env, ctx, url: null, _s: null, _sch: null, csrf: '' };
    try { await boot(X); } catch (e) { console.error('cron error', e && e.stack || e); }
  },

  async fetch(req, env, ctx) {
    COOKIE_SECURE = env.COOKIE_SECURE !== '0';
    const url = new URL(req.url);
    const X = { req, env, ctx, url, _s: null, _sch: null, csrf: '' };
    let path = url.pathname.replace(/\.php$/, '');
    if (path.length > 1) path = path.replace(/\/+$/, '');
    try {
      // Cloudflare: وقتی CLOUD_ENABLED=off است، همه‌چیز به‌جز همگام‌سازی از سرور پیام انتقال را نشان می‌دهد
      if (path !== '/sync/apply' && path !== '/tg-inbox/pull' && !path.startsWith('/tg/') && cfNoticeOn(X)) return new Response(CF_NOTICE_HTML, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
      if (path === '/' || path === '/index') return htmlRes(pageIndex(ledgerOn(env), faceOn(env)), { 'cache-control': 'public, max-age=300' });
      if (path === '/style.css') return assetRes(ASSET_STYLE, 'text/css; charset=utf-8');
      if (path === '/script.js') return assetRes(ASSET_SCRIPT, 'application/javascript; charset=utf-8');
      if (path === '/calendar.js') return assetRes(ASSET_CALENDAR, 'application/javascript; charset=utf-8');
      if (path === '/datepicker.js') return assetRes(ASSET_DATEPICKER, 'application/javascript; charset=utf-8');
      if (path === '/i18n.js') return assetRes(ASSET_I18N, 'application/javascript; charset=utf-8');
      if (path === '/face.js') return assetRes(ASSET_FACE, 'application/javascript; charset=utf-8');
      if (path.startsWith('/face-assets/')) return await faceAsset(req, path.slice('/face-assets/'.length));
      if (path === '/timepicker.js') return assetRes(ASSET_TIMEPICKER, 'application/javascript; charset=utf-8');
      if (path === '/favicon.ico') return new Response(null, { status: 204 });

      const needDb = path === '/api' || path === '/admin' || path === '/export' || path === '/sync/apply' || path.startsWith('/tg/') || path.startsWith('/backup/') || path.startsWith('/api/ledger/') || path.startsWith('/api/face/');
      if (needDb && !env.DB) {
        const msg = 'اتصال دیتابیس تنظیم نشده است: در Cloudflare ← Worker ← Settings ← Bindings یک D1 با نام DB وصل کنید.';
        if (path === '/api' || path.startsWith('/api/ledger/') || path.startsWith('/api/face/')) return jsonRes({ ok: false, type: 'err', message: msg });
        return htmlRes(adminDocument('public', adminLogin(msg)));
      }
      if (path === '/api') return await apiPunch(X);
      if (path === '/api/ledger/form' || path === '/api/ledger/save') {
        if (req.method !== 'POST') return jsonRes({ ok: false, message: 'روش درخواست مجاز نیست.' }, 405);
        return await ledgerApi(X, path === '/api/ledger/form' ? 'form' : 'save');
      }
      if (path === '/api/face/match' || path === '/api/face/enroll') {
        if (req.method !== 'POST') return jsonRes({ ok: false, message: 'روش درخواست مجاز نیست.' }, 405);
        return await apiFace(X, path === '/api/face/match' ? 'match' : 'enroll');
      }
      if (path === '/admin') return await adminRoute(X);
      if (path === '/sync/apply') return await syncApplyRoute(X);
      if (path.startsWith('/backup/')) return await backupApi(X, path);
      if (path === '/export') return await exportRoute(X);
      if (path === '/tg-inbox/pull' && req.method === 'POST') return await tgInboxPull(X);
      if (path.startsWith('/tg/') && req.method === 'POST') return await handleTelegram(X);
      return new Response('not found', { status: 404 });
    } catch (e) {
      console.error('worker error', e && e.stack || e);
      return new Response('خطای سرور: ' + (e && e.message || e), { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  },
};