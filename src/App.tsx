import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Package,
  Truck,
  Wallet,
  UserCheck,
  FileSpreadsheet,
  BarChart3,
  Settings,
  Plus,
  Menu,
  X,
} from 'lucide-react';
import {
  ensureDefaultAccount,
  getActiveSession,
  logoutLocal,
  type LocalSession,
} from './services/localAuth';
import {
  clearAllShopData,
  createCheque,
  createCustomer,
  createExpense,
  createProduct,
  createPurchase,
  createReferrer,
  createSale,
  createSupplier,
  deleteCheque,
  deleteCustomer,
  deleteExpense,
  deleteProduct,
  deletePurchaseAndRevert,
  deleteReferrer,
  deleteSaleAndRevert,
  ensureShopSettings,
  loadAllShopData,
  paySupplier,
  receiveCustomerPayment,
  recordSalePayment,
  restoreBackupData,
  seedDemoData,
  settleReferrerCommission,
  updateCheque,
  updateChequeStatus,
  updateCustomer,
  updateProduct,
  updateReferrer,
  updateShopSettings,
  type ChequeInput,
  type CreatePurchaseInput,
  type CreateSaleInput,
  type CustomerInput,
  type ExpenseInput,
  type ProductInput,
  type ReferrerInput,
  type ShopSnapshot,
  type SupplierInput,
} from './services/db';
import type {
  ChequeStatus,
  Customer,
  NavSection,
  Product,
  Purchase,
  Referrer,
  Sale,
  ShopSettings,
  SimplePaymentMethod,
  Supplier,
} from './types';
import { makeSafeId, todayISO, toJalaliLong } from './utils/format';
import { LoginScreen } from './components/LoginScreen';
import { DashboardView } from './components/DashboardView';
import { SalesView } from './components/SalesView';
import { SaleFormModal } from './components/SaleFormModal';
import { SalePrintModal } from './components/SalePrintModal';
import { InventoryView } from './components/InventoryView';
import { PurchasesView } from './components/PurchasesView';
import { ExpensesView } from './components/ExpensesView';
import { ReferrersView } from './components/ReferrersView';
import { CustomersView } from './components/CustomersView';
import { ChequesView } from './components/ChequesView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { btnPrimary, ToastContainer, type ToastItem } from './components/ui/CommonUI';

const LOCAL_UID = 'local_admin';

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { id: 'sales', label: 'فاکتور فروش', icon: ShoppingCart },
  { id: 'inventory', label: 'انبار و کالاها', icon: Package },
  { id: 'purchases', label: 'خرید و تأمین‌کنندگان', icon: Truck },
  { id: 'expenses', label: 'هزینه‌های مغازه', icon: Wallet },
  { id: 'customers', label: 'مشتریان و بدهکاران', icon: Users },
  { id: 'cheques', label: 'مدیریت چک‌ها', icon: FileSpreadsheet },
  { id: 'reports', label: 'گزارش سود و زیان', icon: BarChart3 },
  { id: 'referrers', label: 'معرف‌ها', icon: UserCheck },
  { id: 'settings', label: 'تنظیمات و پشتیبان', icon: Settings },
];

const EMPTY_SNAPSHOT: ShopSnapshot = {
  settings: null,
  products: [],
  customers: [],
  suppliers: [],
  referrers: [],
  sales: [],
  purchases: [],
  expenses: [],
  cheques: [],
  payments: [],
};

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<LocalSession | null>(null);
  const [data, setData] = useState<ShopSnapshot>(EMPTY_SNAPSHOT);

  const [section, setSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saleModalOpen, setSaleModalOpen] = useState(false);
  const [printSale, setPrintSale] = useState<Sale | null>(null);
  const [purchaseTrigger, setPurchaseTrigger] = useState(0);
  const [expenseTrigger, setExpenseTrigger] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = makeSafeId('tst');
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    void ensureDefaultAccount().then(() => {
      setSession(getActiveSession());
      setAuthReady(true);
    });
  }, []);

  const refreshData = useCallback(async () => {
    await ensureShopSettings(LOCAL_UID);
    const snap = await loadAllShopData(LOCAL_UID);
    setData(snap);
  }, []);

  useEffect(() => {
    if (!authReady || !session) return;
    void refreshData();
  }, [authReady, session, refreshData]);

  // Windows Desktop Keyboard Shortcuts (F2 sale, F3 purchase, F4 expense)
  useEffect(() => {
    if (!session) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setSaleModalOpen(true);
      } else if (e.key === 'F3') {
        e.preventDefault();
        setSection('purchases');
        setPurchaseTrigger((n) => n + 1);
      } else if (e.key === 'F4') {
        e.preventDefault();
        setSection('expenses');
        setExpenseTrigger((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session]);

  const productsMap = useMemo(() => new Map<string, Product>(data.products.map((p) => [p.id, p])), [data.products]);
  const customersMap = useMemo(() => new Map<string, Customer>(data.customers.map((c) => [c.id, c])), [data.customers]);
  const suppliersMap = useMemo(() => new Map<string, Supplier>(data.suppliers.map((s) => [s.id, s])), [data.suppliers]);
  const referrersMap = useMemo(() => new Map<string, Referrer>(data.referrers.map((r) => [r.id, r])), [data.referrers]);

  const existingSaleNumbers = useMemo(() => data.sales.map((s) => s.invoiceNumber), [data.sales]);

  const currency = data.settings?.currency || 'تومان';
  const defaultTaxPercent = data.settings?.defaultTaxPercent ?? 0;

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        در حال آماده‌سازی حسابداری Easy حساب...
      </div>
    );
  }

  if (!session) {
    return (
      <LoginScreen
        onLoginSuccess={(s) => {
          setSession(s);
          setSection('dashboard');
        }}
      />
    );
  }

  const runAction = async <T,>(fn: () => Promise<T>, successMessage: string): Promise<T> => {
    try {
      const result = await fn();
      await refreshData();
      pushToast('success', successMessage);
      return result;
    } catch (err) {
      pushToast('error', 'انجام عملیات با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
      throw err;
    }
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === section);

  return (
    <div className="min-h-screen bg-slate-50 flex" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-slate-900 text-slate-200 shrink-0 sticky top-0 h-screen no-print">
        <div className="px-6 h-16 flex items-center border-b border-slate-800">
          <div className="text-lg font-bold text-white tracking-tight whitespace-nowrap">Easy حساب</div>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-4 py-4 border-t border-slate-800 space-y-3 text-xs text-slate-400">
          <PWAInstallButton compact />
          <div className="px-1">
            <div className="truncate text-slate-200 font-medium">{data.settings?.shopName || 'فروشگاه لوازم یدکی'}</div>
            <div className="truncate mt-0.5 font-mono text-[11px]">کاربر: {session.username}</div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-64 bg-slate-900 text-slate-200 flex flex-col h-full shadow-xl">
            <div className="px-5 h-14 flex items-center justify-between border-b border-slate-800">
              <span className="text-base font-bold text-white">Easy حساب</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      section === item.id ? 'bg-blue-700 text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex-1 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Clean 3-Zone Contract) */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-6 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="منو"
              className="lg:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-slate-900 truncate whitespace-nowrap">
              {activeNav?.label}
            </div>
          </div>

          <div className="hidden md:block text-xs text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
            امروز: {toJalaliLong(todayISO())}
          </div>

          <button onClick={() => setSaleModalOpen(true)} className={`${btnPrimary} py-1.5 px-3.5 text-xs`}>
            <Plus className="w-4 h-4" />
            فاکتور فروش جدید
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto">
          {section === 'dashboard' && (
            <DashboardView
              currency={currency}
              seeded={data.settings?.seeded ?? false}
              products={data.products}
              sales={data.sales}
              expenses={data.expenses}
              customers={data.customers}
              referrers={data.referrers}
              cheques={data.cheques}
              onOpenNewSale={() => setSaleModalOpen(true)}
              onNavigate={setSection}
              onSeedDemo={() => runAction(() => seedDemoData(LOCAL_UID), 'اطلاعات نمونه فروشگاه با موفقیت بارگذاری شد.')}
            />
          )}

          {section === 'sales' && (
            <SalesView
              currency={currency}
              sales={data.sales}
              referrers={data.referrers}
              onOpenNewSale={() => setSaleModalOpen(true)}
              onPrintSale={(s) => setPrintSale(s)}
              onDeleteSale={(sale: Sale) =>
                runAction(
                  () => deleteSaleAndRevert(LOCAL_UID, sale, productsMap, customersMap, referrersMap),
                  'فاکتور حذف و موجودی و حساب‌ها اصلاح شد.',
                )
              }
              onRecordPayment={(sale: Sale, amount: number, date: string, method: SimplePaymentMethod) =>
                runAction(
                  () =>
                    recordSalePayment(
                      LOCAL_UID,
                      sale,
                      amount,
                      date,
                      method,
                      sale.customerId ? customersMap.get(sale.customerId) : null,
                    ),
                  'دریافت وجه با موفقیت ثبت شد.',
                )
              }
            />
          )}

          {section === 'referrers' && (
            <ReferrersView
              currency={currency}
              referrers={data.referrers}
              sales={data.sales}
              onCreate={(input: ReferrerInput) => runAction(() => createReferrer(LOCAL_UID, input), 'معرف جدید ثبت شد.')}
              onUpdate={(id: string, input: ReferrerInput, current: Referrer) =>
                runAction(() => updateReferrer(LOCAL_UID, id, input, current), 'اطلاعات معرف به‌روزرسانی شد.')
              }
              onDelete={(id: string) => runAction(() => deleteReferrer(LOCAL_UID, id), 'معرف حذف شد.')}
              onSettleCommission={(r: Referrer, amount: number, date: string, method: SimplePaymentMethod, notes: string) =>
                runAction(
                  () => settleReferrerCommission(LOCAL_UID, r, amount, date, method, notes),
                  'پرداخت پورسانت معرف با موفقیت ثبت شد.',
                )
              }
            />
          )}

          {section === 'inventory' && (
            <InventoryView
              currency={currency}
              products={data.products}
              onCreate={(input: ProductInput) =>
                runAction(() => createProduct(LOCAL_UID, input), 'قطعه جدید به انبار اضافه شد.').then(() => undefined)
              }
              onUpdate={(id: string, input: ProductInput) =>
                runAction(() => updateProduct(LOCAL_UID, id, input), 'اطلاعات قطعه ویرایش شد.')
              }
              onDelete={(id: string) => runAction(() => deleteProduct(LOCAL_UID, id), 'قطعه از انبار حذف شد.')}
            />
          )}

          {section === 'purchases' && (
            <PurchasesView
              currency={currency}
              purchases={data.purchases}
              suppliers={data.suppliers}
              products={data.products}
              openPurchaseTrigger={purchaseTrigger}
              onCreatePurchase={(input: CreatePurchaseInput) =>
                runAction(() => createPurchase(LOCAL_UID, input, productsMap), 'فاکتور خرید ثبت و قیمت میانگین به‌روز شد.').then(
                  () => undefined,
                )
              }
              onDeletePurchase={(purchase: Purchase) =>
                runAction(
                  () => deletePurchaseAndRevert(LOCAL_UID, purchase, productsMap, suppliersMap),
                  'فاکتور خرید حذف و موجودی اصلاح شد.',
                )
              }
              onCreateSupplier={(input: SupplierInput) =>
                runAction(() => createSupplier(LOCAL_UID, input), 'تأمین‌کننده جدید ثبت شد.')
              }
              onPaySupplier={(supplier: Supplier, amount: number, date: string, method: SimplePaymentMethod, notes: string) =>
                runAction(() => paySupplier(LOCAL_UID, supplier, amount, date, method, notes), 'پرداخت به تأمین‌کننده ثبت شد.')
              }
            />
          )}

          {section === 'expenses' && (
            <ExpensesView
              currency={currency}
              expenses={data.expenses}
              openExpenseTrigger={expenseTrigger}
              onCreate={(input: ExpenseInput) =>
                runAction(() => createExpense(LOCAL_UID, input), 'هزینه جدید ثبت شد.').then(() => undefined)
              }
              onDelete={(id: string) => runAction(() => deleteExpense(LOCAL_UID, id), 'هزینه حذف شد.')}
            />
          )}

          {section === 'customers' && (
            <CustomersView
              currency={currency}
              customers={data.customers}
              sales={data.sales}
              payments={data.payments}
              onCreate={(input: CustomerInput) =>
                runAction(() => createCustomer(LOCAL_UID, input), 'مشتری جدید ثبت شد.')
              }
              onUpdate={(id: string, input: CustomerInput, current: Customer) =>
                runAction(() => updateCustomer(LOCAL_UID, id, input, current), 'اطلاعات مشتری ویرایش شد.')
              }
              onDelete={(id: string) => runAction(() => deleteCustomer(LOCAL_UID, id), 'مشتری حذف شد.')}
              onReceivePayment={(c: Customer, amount: number, date: string, method: SimplePaymentMethod, notes: string) =>
                runAction(() => receiveCustomerPayment(LOCAL_UID, c, amount, date, method, notes), 'دریافت وجه از مشتری ثبت شد.')
              }
            />
          )}

          {section === 'cheques' && (
            <ChequesView
              currency={currency}
              cheques={data.cheques}
              onCreate={(input: ChequeInput) =>
                runAction(() => createCheque(LOCAL_UID, input), 'چک جدید ثبت شد.').then(() => undefined)
              }
              onUpdate={(id: string, input: ChequeInput) =>
                runAction(() => updateCheque(LOCAL_UID, id, input), 'اطلاعات چک ویرایش شد.')
              }
              onUpdateStatus={(id: string, status: ChequeStatus) =>
                runAction(() => updateChequeStatus(LOCAL_UID, id, status), 'وضعیت چک به‌روزرسانی شد.')
              }
              onDelete={(id: string) => runAction(() => deleteCheque(LOCAL_UID, id), 'چک حذف شد.')}
            />
          )}

          {section === 'reports' && (
            <ReportsView
              currency={currency}
              sales={data.sales}
              expenses={data.expenses}
              referrers={data.referrers}
            />
          )}

          {section === 'settings' && (
            <SettingsView
              settings={data.settings}
              currentUsername={session.username}
              snapshot={data}
              onSave={(
                input: Pick<
                  ShopSettings,
                  'shopName' | 'managerName' | 'phone' | 'address' | 'invoiceFooter' | 'currency' | 'defaultTaxPercent'
                >,
              ) => runAction(() => updateShopSettings(LOCAL_UID, input), 'تنظیمات فروشگاه ذخیره شد.')}
              onRestoreBackup={(incoming: Partial<ShopSnapshot>) =>
                runAction(() => restoreBackupData(LOCAL_UID, incoming), 'اطلاعات از فایل پشتیبان بازیابی شد.')
              }
              onClearData={() =>
                runAction(
                  () => clearAllShopData(LOCAL_UID),
                  'تمام اطلاعات پایه و نمونه‌ها پاک شد. می‌توانید اطلاعات واقعی فروشگاه را ثبت کنید.',
                )
              }
              onUsernameChanged={(newUsername) => setSession({ ...session, username: newUsername })}
              onSignOut={() => {
                logoutLocal();
                setSession(null);
              }}
              onNotify={pushToast}
            />
          )}
        </main>
      </div>

      {/* Sale Modal (accessible globally via Top Bar & F2) */}
      <SaleFormModal
        open={saleModalOpen}
        onClose={() => setSaleModalOpen(false)}
        currency={currency}
        defaultTaxPercent={defaultTaxPercent}
        existingSaleNumbers={existingSaleNumbers}
        products={data.products}
        customers={data.customers}
        referrers={data.referrers}
        onSaveSale={(input: CreateSaleInput) =>
          runAction(() => createSale(LOCAL_UID, input, productsMap), 'فاکتور فروش با موفقیت ثبت شد.').then(() => undefined)
        }
        onQuickAddReferrer={(input) =>
          runAction(() => createReferrer(LOCAL_UID, input), 'معرف جدید ثبت و انتخاب شد.')
        }
        onQuickAddCustomer={(input) =>
          runAction(() => createCustomer(LOCAL_UID, input), 'مشتری جدید ثبت و انتخاب شد.')
        }
      />

      {/* Print Preview Modal */}
      <SalePrintModal sale={printSale} settings={data.settings} onClose={() => setPrintSale(null)} />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
