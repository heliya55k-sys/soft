// سرور اصلی: همان برنامه (worker223.js) روی Node.js با SQLite محلی.
// پیام‌های تلگرام از صف tg_outbox به رِلهٔ Cloudflare فرستاده می‌شوند؛ کاربر هرگز منتظر آن نمی‌ماند.
// بله و روبیکا مستقیم از همین سرور فرستاده می‌شوند. توکن‌های آن‌ها فقط در فایل .env سرور است و در پنل نمایش داده نمی‌شود.
import http from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import worker, { syncInit, syncTick } from '../worker223.js';
import { D1Sqlite } from './d1-sqlite.mjs';

if (!process.env.SECRET) { console.error('متغیر SECRET تنظیم نشده است (همان مقدار SECRET برنامه).'); process.exit(1); }
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const DB_FILE = process.env.DB_FILE || new URL('./data/attendance.sqlite', import.meta.url).pathname;
const RELAY_URL = process.env.TG_RELAY_URL || '';
const RELAY_SECRET = process.env.RELAY_SECRET || '';
// اگر TG_SECRET در .env نباشد، یک مقدار تصادفی داخلی ساخته می‌شود. این مقدار فقط برای فراخوانی محلی /tg/ است
// و به Cloudflare ربطی ندارد؛ بنابراین دستور گزارش بله و روبیکا بدون هیچ تنظیم Cloudflare کار می‌کند.
if (!process.env.TG_SECRET) process.env.TG_SECRET = randomBytes(16).toString('hex');
const TG_SECRET = String(process.env.TG_SECRET).trim();                // (/tg/<TG_SECRET>) برای مسیر محلی
const INBOX_URL = String(process.env.TG_INBOX_URL || '').trim();        // آدرس /tg-inbox/pull روی Cloudflare
const FLUSH_MS = 2000;
const CRON_MS = 5 * 60 * 1000;
const CHAN_POLL_MS = Number(process.env.CHAN_POLL_MS || 3000);      // سرکشی پیام‌های ورودی بله و روبیکا (برای پیدا کردن شناسهٔ عددی)
const CHAN_CHECK_MS = 10 * 60 * 1000;                               // بررسی اتصال بله و روبیکا با getMe
const MAX_ATTEMPTS = 100;
const SKIP_HEADERS = new Set(['host', 'connection', 'keep-alive', 'transfer-encoding', 'content-length', 'accept-encoding', 'proxy-connection']);

// توکن‌ها فقط از محیط (فایل .env) خوانده می‌شوند؛ هرگز در لاگ یا پنل چاپ نمی‌شوند
const TOKENS = { bale: String(process.env.BALE_TOKEN || '').trim(), rubika: String(process.env.RUBIKA_TOKEN || '').trim() };
const CHANNEL_BASE = {
  bale: process.env.BALE_API_BASE || 'https://tapi.bale.ai',
  rubika: process.env.RUBIKA_API_BASE || 'https://botapi.rubika.ir/v3',
};
const CHANNEL_URL = {
  bale: (t, m) => CHANNEL_BASE.bale + '/bot' + t + '/' + m,
  rubika: (t, m) => CHANNEL_BASE.rubika + '/' + t + '/' + m,
};

const d1 = new D1Sqlite(DB_FILE);
const env = { ...process.env, DB: d1, OUTBOX_MODE: '1' };

const bg = new Set();
const ctx = {
  waitUntil(p) {
    const q = Promise.resolve(p).catch(e => console.error('bg:', e && e.stack || e));
    bg.add(q);
    q.finally(() => bg.delete(q));
  },
  passThroughOnException() {},
};

/* ---------- ارسال بله و روبیکا (مستقیم از سرور) ---------- */
// هر فراخوانی: پاسخ، وضعیت، و متن کوتاه پاسخ (بدون توکن)
async function chanCall(channel, method, payload) {
  const token = TOKENS[channel];
  if (!token) return { ok: false, status: 0, body: channel + ' token not set' };
  const r = await fetch(CHANNEL_URL[channel](token, method), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload || {}),
    signal: AbortSignal.timeout(15000),
  });
  const body = await r.text().catch(() => '');
  const ok = r.ok && !/"ok"\s*:\s*false|"status"\s*:\s*"(ERROR|NOT_OK)"/i.test(body);
  let json = null; try { json = JSON.parse(body); } catch (e) { /* متن ساده */ }
  return { ok, status: r.status, body, json };
}

/* ---------- کارگر صف تلگرام ---------- */
const sign = (ts, body) => createHmac('sha256', RELAY_SECRET).update(ts + '.' + body).digest('hex');
const PDF_SCRIPT = new URL('./pdf/make_pdf.py', import.meta.url).pathname;
/** ساخت PDF از داده‌ها با پایتون (reportlab + فونت وزیرمتن) */
function buildPdf(data) {
  return new Promise((resolve, reject) => {
    const py = spawn(process.env.PDF_PYTHON || 'python3', [PDF_SCRIPT], { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [], errs = [];
    const timer = setTimeout(() => { py.kill(); reject(new Error('timeout')); }, 60000);
    py.stdout.on('data', c => out.push(c));
    py.stderr.on('data', c => errs.push(c));
    py.on('error', e => { clearTimeout(timer); reject(e); });
    py.on('close', code => { clearTimeout(timer); if (code === 0) resolve(Buffer.concat(out)); else reject(new Error(Buffer.concat(errs).toString().slice(0, 300) || ('exit ' + code))); });
    py.stdin.end(JSON.stringify(data));
  });
}
/** فرستادن فایل PDF: بله مستقیم (multipart)، تلگرام از رِله (base64) */
async function sendPdf(row, doc) {
  const p = JSON.parse(row.payload);
  const id = String(p.chat_id).replace(/^(bale|rubika):/, '');
  const caption = p.text ? String(p.text).slice(0, 900) : '';
  let pdf;
  try { pdf = await buildPdf(doc.data); } catch (e) { return { ok: false, permanent: true, err: 'pdf: ' + (e.message || e) }; }
  if (/^bale:/.test(String(row.chat_id))) {
    if (!TOKENS.bale) return { ok: false, permanent: true, err: 'bale token not set' };
    const fd = new FormData();
    fd.append('chat_id', id);
    if (caption) fd.append('caption', caption);
    fd.append('document', new Blob([pdf], { type: 'application/pdf' }), doc.filename);
    const r = await fetch(CHANNEL_URL.bale(TOKENS.bale, 'sendDocument'), { method: 'POST', body: fd, signal: AbortSignal.timeout(60000) });
    const body = await r.text().catch(() => '');
    if (r.ok && !/"ok"\s*:\s*false/i.test(body)) return { ok: true };
    return { ok: false, permanent: r.status >= 400 && r.status < 500 && r.status !== 429, err: 'bale doc ' + r.status + ' ' + body.slice(0, 200) };
  }
  const msg = JSON.stringify({ kind: 'document', chat_id: id, filename: doc.filename, caption, data_b64: pdf.toString('base64') });
  const ts = String(Date.now());
  const r = await fetch(RELAY_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-ts': ts, 'x-sig': sign(ts, msg) }, body: msg, signal: AbortSignal.timeout(60000) });
  if (r.ok) return { ok: true };
  return { ok: false, permanent: r.status === 422, err: 'relay doc ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200) };
}
let flushing = false;

export async function flushOutbox() {
  if (flushing) return;
  flushing = true;
  try {
    const due = d1.db.prepare("SELECT id, chat_id, payload, attempts FROM tg_outbox WHERE status = 'pending' AND next_try_at <= ? ORDER BY id LIMIT 20").all(Date.now());
    for (const row of due) {
      const isBale = /^(bale|rubika):/.test(String(row.chat_id));
      // پیام تلگرام فقط وقتی فرستاده می‌شود که رِله تنظیم شده باشد؛ پیام بله و روبیکا مستقیم از همین سرور می‌رود
      if (!isBale && (!RELAY_URL || !RELAY_SECRET)) continue;
      let ok = false, permanent = false, err = '';
      try {
        const pdoc = JSON.parse(row.payload).doc;
        if (pdoc) {
          const r = await sendPdf(row, pdoc);
          ok = !!r.ok; permanent = !!r.permanent; err = r.err || '';
        } else if (isBale) {
          const channel = String(row.chat_id).split(':')[0];
          const p = JSON.parse(row.payload);
          const body = { chat_id: String(p.chat_id).replace(/^(bale|rubika):/, ''), text: p.text };
          if (p.reply_markup) {
            if (channel === 'bale') { const kb = toBaleKeyboard(p.reply_markup); if (kb) body.reply_markup = kb; }
            else { const kp = toRubikaKeypad(p.reply_markup); if (kp) { body.chat_keypad = kp; body.chat_keypad_type = 'New'; } }
          }
          const r = await chanCall(channel, 'sendMessage', body);
          ok = r.ok;
          if (!ok) {
            permanent = r.status >= 400 && r.status < 500 && r.status !== 429;
            err = channel + ' ' + r.status + ' ' + r.body.slice(0, 200);
          }
        } else {
          const ts = String(Date.now());
          const r = await fetch(RELAY_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-ts': ts, 'x-sig': sign(ts, row.payload) },
            body: row.payload,
            signal: AbortSignal.timeout(15000),
          });
          ok = r.ok;
          if (!ok) {
            permanent = r.status === 422;   // تلگرام پیام را رد کرده؛ دوباره فرستادنش فایده ندارد
            err = 'relay ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200);
          }
        }
      } catch (e) { err = String(e && e.message || e); }

      if (ok) {
        d1.db.prepare("UPDATE tg_outbox SET status = 'sent', sent_at = ?, attempts = attempts + 1, last_error = NULL WHERE id = ?").run(Date.now(), row.id);
        continue;
      }
      const attempts = row.attempts + 1;
      if (permanent || attempts >= MAX_ATTEMPTS) {
        d1.db.prepare("UPDATE tg_outbox SET status = 'failed', attempts = ?, last_error = ? WHERE id = ?").run(attempts, err, row.id);
      } else {
        const delay = Math.min(10 * 60 * 1000, 2000 * 2 ** Math.min(attempts, 12));
        d1.db.prepare('UPDATE tg_outbox SET attempts = ?, next_try_at = ?, last_error = ? WHERE id = ?').run(attempts, Date.now() + delay, err, row.id);
      }
    }
  } finally {
    flushing = false;
  }
}

/* ---------- وضعیت اتصال بله و روبیکا (برای نمایش «فعال / وصل نیست» در پنل) ---------- */
function getSetting(k) {
  const r = d1.db.prepare('SELECT v FROM settings WHERE k = ?').get(k);
  return r ? String(r.v ?? '') : '';
}
function setSetting(k, v) {
  d1.db.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').run(k, v);
}
function setChanStatus(channel, ok, err) {
  let all = {};
  try { all = JSON.parse(getSetting('chan_status') || '{}') || {}; } catch (e) { all = {}; }
  all[channel] = { ok, at: new Date().toISOString(), err: ok ? '' : String(err || '').slice(0, 160) };
  setSetting('chan_status', JSON.stringify(all));
}
async function checkChannels() {
  for (const ch of ['bale', 'rubika']) {
    if (!TOKENS[ch]) continue;
    try {
      const r = await chanCall(ch, 'getMe', {});
      setChanStatus(ch, r.ok, r.ok ? '' : 'پاسخ ' + r.status + ' از سرور پیام‌رسان');
    } catch (e) {
      setChanStatus(ch, false, 'ارتباط با سرور پیام‌رسان برقرار نشد');
    }
  }
}

/* ---------- پیدا کردن شناسهٔ عددی: هر کس به ربات پیام بدهد، شناسه‌اش را جواب می‌گیرد ---------- */
const seenKeys = new Set();
function markSeen(key) {
  if (seenKeys.has(key)) return false;
  seenKeys.add(key);
  if (seenKeys.size > 1000) seenKeys.delete(seenKeys.values().next().value);
  return true;
}
function recordSeen(channel, chatId, name) {
  d1.db.prepare(`INSERT INTO chan_seen (channel, chat_id, name, seen_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(channel, chat_id) DO UPDATE SET name = excluded.name, seen_at = excluded.seen_at`)
    .run(channel, chatId, String(name || '').slice(0, 60), new Date().toISOString());
}
async function handleIncoming(channel, chatId, name, msgKey) {
  if (!markSeen(channel + ':' + msgKey)) return;
  recordSeen(channel, chatId, name);
  const label = channel === 'bale' ? 'بله' : 'روبیکا';
  const what = channel === 'bale' ? 'شناسهٔ عددی شما' : 'شناسهٔ چت شما';
  await chanCall(channel, 'sendMessage', { chat_id: chatId, text: what + ' در ' + label + ': ' + chatId + '\nاین شناسه را در کارت همان فرد در پنل حضور و غیاب وارد کنید.' });
}
async function pollBale() {
  if (!TOKENS.bale) return;
  const offset = Number(getSetting('chan_offset_bale')) || 0;
  const r = await chanCall('bale', 'getUpdates', { offset, limit: 50, timeout: 0 });
  if (!r.ok || !r.json || !Array.isArray(r.json.result)) return;
  let next = offset;
  for (const u of r.json.result) {
    if (u.callback_query && u.callback_query.message && u.callback_query.message.chat) {
      const cq = u.callback_query;
      if (markSeen('bale:cb:' + String(u.update_id))) await routeCallback('bale', String(cq.message.chat.id), (cq.from && cq.from.first_name) || '', cq.data);
    }
    const m = u.message || u.edited_message;
    if (m && m.chat && m.chat.id !== undefined) {
      const btap = typeof m.text === 'string' ? tapToCallback(m.text) : null;
      if (btap) {
        if (markSeen('bale:tap:' + String(u.update_id))) await routeCallback('bale', String(m.chat.id), (m.from && m.from.first_name) || '', btap);
      } else if (typeof m.text === 'string' && REPORT_CMD_RE.test(m.text.trim())) {
        if (markSeen('bale:' + String(u.update_id))) {
          recordSeen('bale', String(m.chat.id), (m.from && m.from.first_name) || m.chat.title || '');
          await routeReportCommand('bale', String(m.chat.id), (m.from && m.from.first_name) || '', m.text);
        }
      } else {
        await handleIncoming('bale', String(m.chat.id), (m.from && m.from.first_name) || m.chat.title || '', String(u.update_id));
      }
    }
    if (typeof u.update_id === 'number') next = Math.max(next, u.update_id + 1);
  }
  if (next !== offset) setSetting('chan_offset_bale', String(next));
}
// هر آبجکت تودرتو را تخت می‌کند؛ اولین مقدار هر کلید برنده است (chat_id بیرونی، text و message_id داخلی)
function flatten(o, out = {}, depth = 0) {
  if (!o || typeof o !== 'object' || depth > 6) return out;
  for (const [k, v] of Object.entries(o)) {
    if (v !== null && typeof v === 'object') flatten(v, out, depth + 1);
    else if (!(k in out)) out[k] = v;
  }
  return out;
}
const RUBIKA_PERIOD = Object.assign(Object.create(null), { 'امروز': 'today', 'دیروز': 'yesterday', '۳ روزه': '3d', 'یک هفته': '7d', 'یک ماه': '1m' });
/** منوی گزارش برای بله: کیبورد ثابت زیر چت (به‌جای نوار Restart)؛ هر دکمه همان متن برچسب را می‌فرستد */
function toBaleKeyboard(markup) {
  const rows = (markup && markup.inline_keyboard) || [];
  if (!rows.length) return null;
  return { keyboard: rows.map(r => r.map(b => ({ text: String(b.text) }))), resize_keyboard: true };
}
/** شناسهٔ امن دکمه در روبیکا: rep:today:12345 → rp_today_12345 ، rt:today:d:12345 → rt_today_d_12345 ، emp:all → emp_all */
function rubikaButtonId(cb) {
  const s = String(cb || '');
  let m = /^rt:(today|yesterday|3d|7d|1m):([dsx])(?::([0-9A-Za-z_-]+))?$/.exec(s);
  if (m) return 'rt_' + m[1] + '_' + m[2] + (m[3] ? '_' + m[3] : '');
  m = /^rep:(today|yesterday|3d|7d|1m)(?::([0-9A-Za-z_-]+))?$/.exec(s);
  if (m) return 'rp_' + m[1] + '_' + (m[2] || 'all');
  m = /^emp:(all|[0-9A-Za-z_-]+)$/.exec(s);
  if (m) return 'emp_' + m[1];
  return s.replace(/[^\w]/g, '_');
}
/** کیبورد ثابت روبیکا از دکمه‌های اینلاین */
function toRubikaKeypad(markup) {
  const rows = (markup && markup.inline_keyboard) || [];
  if (!rows.length) return null;
  return { rows: rows.map(r => ({ buttons: r.map(b => ({ id: rubikaButtonId(b.callback_data), type: 'Simple', button_text: String(b.text) })) })), resize_keyboard: true, on_time_keyboard: false };
}
/** متن یا شناسهٔ دکمه را به داده‌ی callback تبدیل می‌کند؛ اگر دکمهٔ گزارش/کارمند نبود null */
function tapToCallback(str) {
  const s = String(str || '').trim();
  let m;
  // شناسهٔ دکمه‌های روبیکا
  if ((m = /^rt_(today|yesterday|3d|7d|1m)_([dsx])(?:_([0-9A-Za-z_-]+))?$/.exec(s))) return 'rt:' + m[1] + ':' + m[2] + (m[3] ? ':' + m[3] : '');
  if ((m = /^rp_(today|yesterday|3d|7d|1m)_([0-9A-Za-z_-]+)$/.exec(s))) return 'rep:' + m[1] + (m[2] === 'all' ? '' : ':' + m[2]);
  if ((m = /^emp_(all|[0-9A-Za-z_-]+)$/.exec(s))) return 'emp:' + m[1];
  // متن دکمه‌ها: «امروز - با جزئیات (کد)» ، «امروز (کد)» ، «امیر حاتمی (کد)» ، «همه کارکنان»
  if ((m = /^(.+?) - (با جزئیات|بدون جزئیات|خلاصه)(?: \(([0-9A-Za-z_-]+)\))?$/.exec(s)) && RUBIKA_PERIOD[m[1]]) return 'rt:' + RUBIKA_PERIOD[m[1]] + ':' + (m[2] === 'با جزئیات' ? 'd' : m[2] === 'خلاصه' ? 'x' : 's') + (m[3] ? ':' + m[3] : '');
  if (s === 'همه کارکنان') return 'emp:all';
  if (RUBIKA_PERIOD[s]) return 'rep:' + RUBIKA_PERIOD[s];
  if ((m = /^(.+) \(([0-9A-Za-z_-]+)\)$/.exec(s))) {
    if (RUBIKA_PERIOD[m[1]]) return 'rep:' + RUBIKA_PERIOD[m[1]] + ':' + m[2];
    return 'emp:' + m[2];
  }
  return null;
}
/** کلیک روی دکمه‌های بله/روبیکا: شناسهٔ دکمه (اگر باشد) یا متن دکمه را به callback تبدیل می‌کند */
function rubikaTapData(f) {
  if (typeof f.button_id === 'string') { const t = tapToCallback(f.button_id); if (t) return t; }
  if (typeof f.text === 'string') return tapToCallback(f.text);
  return null;
}
/** کلیک دکمه (بله یا روبیکا) را مثل callback_query تلگرام به همان منطق گزارش می‌دهد */
async function routeCallback(channel, chatId, name, data) {
  if (!TG_SECRET) return;
  const update = { update_id: 0, callback_query: { id: '', data: String(data), from: { id: 0, first_name: String(name || '').slice(0, 60) }, message: { message_id: 0, chat: { id: channel + ':' + chatId, type: 'private' } } } };
  const r = await worker.fetch(new Request('http://127.0.0.1/tg/' + TG_SECRET, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(update) }), env, ctx);
  await r.text().catch(() => '');
}
let rubikaUnknownLogged = false;
async function pollRubika() {
  if (!TOKENS.rubika) return;
  const r = await chanCall('rubika', 'getUpdates', { limit: 20 });
  if (!r.ok || !r.json) return;
  const j = r.json;
  const list = Array.isArray(j?.data?.updates) ? j.data.updates : Array.isArray(j?.updates) ? j.updates : Array.isArray(j?.data) ? j.data : null;
  if (!list) {
    if (!rubikaUnknownLogged) { rubikaUnknownLogged = true; console.log('rubika getUpdates: ساختار پاسخ شناخته نشد؛ نمونه:', r.body.slice(0, 400)); }
    return;
  }
  for (const el of list) {
    const f = flatten(el);
    if (f.chat_id !== undefined) {
      const tap = rubikaTapData(f);
      if (tap) {
        const tkey = 'rubika:tap:' + String(f.message_id ?? (f.chat_id + ':' + tap + ':' + (f.time ?? '')));
        if (markSeen(tkey)) await routeCallback('rubika', String(f.chat_id), f.sender_name, tap);
        continue;
      }
    }
    if (f.chat_id === undefined || f.text === undefined) continue;
    const msgKey = String(f.message_id ?? (f.chat_id + ':' + f.text + ':' + (f.time ?? '')));
    if (REPORT_CMD_RE.test(String(f.text).trim())) {
      if (markSeen('rubika:' + msgKey)) {
        recordSeen('rubika', String(f.chat_id), String(f.sender_name ?? f.sender_id ?? ''));
        await routeReportCommand('rubika', String(f.chat_id), f.sender_name, f.text);
      }
      continue;
    }
    await handleIncoming('rubika', String(f.chat_id), String(f.sender_name ?? f.sender_id ?? ''), msgKey);
  }
}
/* ---------- دستور /report از بله و روبیکا: همان پردازندهٔ تلگرام، با شناسهٔ «کانال:عدد» ---------- */
const REPORT_CMD_RE = /^\/report(?:@\w+)?(?:\s|$)/i;
async function routeReportCommand(channel, chatId, name, text) {
  if (!TG_SECRET) { console.error('TG_SECRET تنظیم نشده است؛ دستور گزارش ' + channel + ' پردازش نشد'); return; }
  const update = { update_id: 0, message: { message_id: 0, chat: { id: channel + ':' + chatId, type: 'private' }, from: { id: 0, first_name: String(name || '').slice(0, 60) }, text: String(text).trim() } };
  const r = await worker.fetch(new Request('http://127.0.0.1/tg/' + TG_SECRET, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(update) }), env, ctx);
  await r.text().catch(() => '');
}

/* ---------- دستورهای تلگرام: سرور صف به‌روزرسانی‌های تلگرام را از Cloudflare می‌گیرد (سرور مستقیم به تلگرام دسترسی ندارد) ---------- */
async function pollTelegramInbox() {
  if (!INBOX_URL || !RELAY_SECRET || !TG_SECRET) return;
  const last = Number(getSetting('tg_inbox_last')) || 0;
  const body = JSON.stringify({ ack: last, limit: 50 });
  const ts = String(Date.now());
  const r = await fetch(INBOX_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-ts': ts, 'x-sig': sign(ts, body) }, body, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('inbox ' + r.status);
  const j = await r.json().catch(() => null);
  if (!j || !j.ok || !Array.isArray(j.items)) throw new Error('inbox: پاسخ نامعتبر');
  for (const it of j.items) {
    const res = await worker.fetch(new Request('http://127.0.0.1/tg/' + TG_SECRET, { method: 'POST', headers: { 'content-type': 'application/json' }, body: String(it.body) }), env, ctx);
    await res.text().catch(() => '');
    setSetting('tg_inbox_last', String(it.id));
  }
}

let pollRunning = false;
async function pollChannels() {
  if (pollRunning) return;
  pollRunning = true;
  try {
    await pollTelegramInbox().catch(e => console.error('telegram inbox:', e && e.message));
    await pollBale().catch(e => console.error('bale poll:', e && e.message));
    await pollRubika().catch(e => console.error('rubika poll:', e && e.message));
  } finally {
    pollRunning = false;
  }
}

/* ---------- HTTP ---------- */
const server = http.createServer(async (req, res) => {
  try {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (SKIP_HEADERS.has(k) || v === undefined) continue;
      if (Array.isArray(v)) v.forEach(x => headers.append(k, x)); else headers.set(k, v);
    }
    const init = { method: req.method, headers, redirect: 'manual' };
    if (body && req.method !== 'GET' && req.method !== 'HEAD') init.body = body;

    const r = await worker.fetch(new Request(url, init), env, ctx);
    const out = {};
    r.headers.forEach((v, k) => { if (k !== 'set-cookie') out[k] = v; });
    const cookies = r.headers.getSetCookie ? r.headers.getSetCookie() : [];
    if (cookies.length) out['set-cookie'] = cookies;
    res.writeHead(r.status, out);
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error('request error:', e && e.stack || e);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('خطای سرور');
  }
  setImmediate(() => flushOutbox().catch(e => console.error('flush:', e)));
});

// آمادهسازی: ساخت جدول‌ها و مهاجرت پیش از پذیرش درخواست و کارگر صف
await worker.scheduled({ cron: 'startup' }, env, ctx);

// همگام‌سازی یک‌طرفه سرور → Cloudflare (فقط وقتی SYNC_URL و SYNC_KEY تنظیم شده باشند)
const SYNC_URL = String(process.env.SYNC_URL || '').trim(), SYNC_KEY = String(process.env.SYNC_KEY || '').trim();
let syncFails = 0;
async function syncLoop() {
  let delay = 2000;
  try {
    const r = await syncTick(env, { url: SYNC_URL, key: SYNC_KEY });
    if (!r.ok) { syncFails++; console.error('sync:', r.error); }
    else { syncFails = 0; if (r.pending) delay = 0; }
  } catch (e) { syncFails++; console.error('sync:', e && e.message); }
  if (syncFails) delay = Math.min(60000, 2000 * 2 ** Math.min(syncFails, 5));
  setTimeout(syncLoop, delay);
}
if (SYNC_URL && SYNC_KEY) {
  const si = await syncInit(env);
  console.log('sync: فعال' + (si.seeded ? ' — ثبت اولیهٔ داده‌ها در صف انجام شد' : ''));
  syncLoop();
} else {
  console.log('sync: غیرفعال (SYNC_URL و SYNC_KEY تنظیم نشده‌اند)');
}
await checkChannels().catch(e => console.error('channel check:', e && e.message));

server.listen(PORT, HOST, () => console.log(`attendance server on http://${HOST}:${PORT} (db: ${DB_FILE})`));

// زمان‌بندی‌ها: صف تلگرام هر ۲ ثانیه، سرکشی بله/روبیکا، بررسی اتصال، و کار زمان‌بندی‌شدهٔ برنامه (خروج خودکار) هر ۵ دقیقه
const flushTimer = setInterval(() => flushOutbox().catch(e => console.error('flush:', e)), FLUSH_MS);
const pollTimer = setInterval(() => pollChannels().catch(e => console.error('poll:', e)), CHAN_POLL_MS);
const checkTimer = setInterval(() => checkChannels().catch(e => console.error('check:', e)), CHAN_CHECK_MS);
const cronTimer = setInterval(() => {
  Promise.resolve(worker.scheduled({ cron: '*/5 * * * *' }, env, ctx)).catch(e => console.error('cron:', e && e.stack || e));
}, CRON_MS);

function shutdown() {
  clearInterval(flushTimer);
  clearInterval(pollTimer);
  clearInterval(checkTimer);
  clearInterval(cronTimer);
  server.close(() => { d1.close(); process.exit(0); });
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
