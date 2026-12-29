import { useEffect, useState, type ReactNode } from 'react';
import { X, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  formatInputNumber,
  isoToJalaliInput,
  jalaliInputToISO,
  numberToPersianWords,
  parseSafeNum,
  todayISO,
} from '../../utils/format';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  children,
  footer,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col max-h-[92vh] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'تأیید و ادامه',
  danger = false,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-md"
      footer={
        <>
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            انصراف
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-700 hover:bg-blue-800'
            }`}
          >
            {loading ? 'در حال انجام...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
            danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-slate-600 leading-7">{description}</p>
      </div>
    </Modal>
  );
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export function ToastContainer({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void }) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-col gap-2 max-w-sm w-full no-print pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg border shadow-md text-sm font-medium transition-all ${
            t.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : t.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-slate-900 border-slate-800 text-white'
          }`}
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {t.type === 'error' && <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => onDismiss(t.id)}
            aria-label="بستن پیام"
            className="opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-16 px-6 text-center bg-white border border-slate-200 rounded-xl">
      <h3 className="text-base font-bold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto mb-5 leading-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors';

export const labelCls = 'block text-xs font-medium text-slate-700 mb-1.5';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60';

export const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60';

export function MoneyInput({
  value,
  onChange,
  currency = 'تومان',
  placeholder = '0',
  disabled = false,
  showWords = true,
  className = '',
}: {
  value: number | string;
  onChange: (num: number) => void;
  currency?: string;
  placeholder?: string;
  disabled?: boolean;
  showWords?: boolean;
  className?: string;
}) {
  const numeric = Math.max(0, Math.round(parseSafeNum(value)));
  const display = value === '' ? '' : formatInputNumber(numeric);
  return (
    <div className="space-y-1">
      <input
        type="text"
        dir="ltr"
        inputMode="numeric"
        disabled={disabled}
        value={display}
        onChange={(e) => onChange(Math.max(0, Math.round(parseSafeNum(e.target.value))))}
        placeholder={placeholder}
        className={`${inputCls} tabular-nums text-left font-semibold disabled:bg-slate-100 ${className}`}
      />
      {showWords && numeric > 0 && !disabled && (
        <div className="text-[11px] font-medium text-blue-700 leading-4">
          {numberToPersianWords(numeric)} {currency}
        </div>
      )}
    </div>
  );
}

export function JalaliDateInput({
  value,
  onChange,
  placeholder = '1405/01/01',
  className = '',
  showTodayButton = true,
  allowEmpty = false,
}: {
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  className?: string;
  showTodayButton?: boolean;
  allowEmpty?: boolean;
}) {
  const [text, setText] = useState(() => isoToJalaliInput(value));
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setText(isoToJalaliInput(value));
    setInvalid(false);
  }, [value]);

  const handleChange = (raw: string) => {
    setText(raw);
    if (!raw.trim() && allowEmpty) {
      setInvalid(false);
      onChange('');
      return;
    }
    const iso = jalaliInputToISO(raw);
    if (iso) {
      setInvalid(false);
      onChange(iso);
    } else {
      setInvalid(true);
    }
  };

  const handleBlur = () => {
    if (!text.trim() && allowEmpty) {
      setInvalid(false);
      return;
    }
    const iso = jalaliInputToISO(text);
    if (iso) {
      setText(isoToJalaliInput(iso));
      setInvalid(false);
    } else {
      setText(isoToJalaliInput(value));
      setInvalid(false);
    }
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <input
        type="text"
        dir="ltr"
        inputMode="numeric"
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        className={`${inputCls} text-center tabular-nums font-medium ${
          invalid ? 'border-amber-500 focus:border-amber-500 focus:ring-amber-500/20' : ''
        }`}
      />
      {showTodayButton && (
        <button
          type="button"
          onClick={() => {
            const iso = todayISO();
            onChange(iso);
            setText(isoToJalaliInput(iso));
            setInvalid(false);
          }}
          className="px-2.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          امروز
        </button>
      )}
    </div>
  );
}
