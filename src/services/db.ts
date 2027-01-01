import type {
  Cheque,
  ChequeStatus,
  CommissionType,
  Customer,
  Expense,
  InvoiceStatus,
  Payment,
  PaymentMethod,
  Product,
  Purchase,
  PurchaseItem,
  Referrer,
  Sale,
  SaleCommissionType,
  SaleItem,
  ShopSettings,
  SimplePaymentMethod,
  Supplier,
} from '../types';
import { clampStr, makeSafeId, offsetDaysISO, todayISO, toEnglishDigits } from '../utils/format';

const DATA_KEY = 'easyhesab_data_v1';
const LEGACY_DATA_KEY = 'yadaksanj_data_v1';

export interface ShopSnapshot {
  settings: ShopSettings | null;
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  referrers: Referrer[];
  sales: Sale[];
  purchases: Purchase[];
  expenses: Expense[];
  cheques: Cheque[];
  payments: Payment[];
}

function emptyStore(ownerId = 'local_admin'): ShopSnapshot {
  return {
    settings: {
      id: 'profile',
      ownerId,
      shopName: 'فروشگاه لوازم یدکی خودرو',
      managerName: '',
      phone: '',
      address: '',
      invoiceFooter: 'با تشکر از خرید شما — قطعات برقی پس از نصب تعویض نمی‌گردد.',
      currency: 'تومان',
      defaultTaxPercent: 0,
      seeded: false,
    },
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
}

function readStore(ownerId = 'local_admin'): ShopSnapshot {
  try {
    let raw = localStorage.getItem(DATA_KEY);
    if (!raw) {
      const legacy = localStorage.getItem(LEGACY_DATA_KEY);
      if (legacy) {
        localStorage.setItem(DATA_KEY, legacy);
        raw = legacy;
      }
    }
    if (!raw) return emptyStore(ownerId);
    const parsed = JSON.parse(raw) as Partial<ShopSnapshot>;
    const base = emptyStore(ownerId);
    return {
      settings: parsed.settings ?? base.settings,
      products: Array.isArray(parsed.products) ? parsed.products : [],
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      suppliers: Array.isArray(parsed.suppliers) ? parsed.suppliers : [],
      referrers: Array.isArray(parsed.referrers) ? parsed.referrers : [],
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      cheques: Array.isArray(parsed.cheques) ? parsed.cheques : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    };
  } catch {
    return emptyStore(ownerId);
  }
}

function writeStore(snapshot: ShopSnapshot): void {
  localStorage.setItem(DATA_KEY, JSON.stringify(snapshot));
}

function computeStatus(total: number, paid: number): InvoiceStatus {
  if (total <= 0 || paid >= total - 0.5) return 'تسویه‌شده';
  if (paid > 0) return 'پرداخت جزئی';
  return 'بدهکار';
}

function safeNonNeg(n: number): number {
  const num = Number.isFinite(n) ? n : 0;
  return Math.max(0, Math.round(num * 100) / 100);
}

export async function loadAllShopData(uid: string): Promise<ShopSnapshot> {
  const store = readStore(uid);
  store.sales.sort(
    (a, b) =>
      (b.date || '').localeCompare(a.date || '') ||
      (b.invoiceNumber || '').localeCompare(a.invoiceNumber || ''),
  );
  store.purchases.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  store.expenses.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  store.cheques.sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
  store.payments.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return store;
}

export async function ensureShopSettings(uid: string, displayName?: string | null): Promise<ShopSettings> {
  const store = readStore(uid);
  if (store.settings) return store.settings;
  const settings: ShopSettings = {
    id: 'profile',
    ownerId: uid,
    shopName: 'فروشگاه لوازم یدکی خودرو',
    managerName: clampStr(displayName || '', 100),
    phone: '',
    address: '',
    invoiceFooter: 'با تشکر از خرید شما — قطعات برقی پس از نصب تعویض نمی‌گردد.',
    currency: 'تومان',
    defaultTaxPercent: 0,
    seeded: false,
  };
  store.settings = settings;
  writeStore(store);
  return settings;
}

export async function updateShopSettings(
  uid: string,
  input: Pick<
    ShopSettings,
    'shopName' | 'managerName' | 'phone' | 'address' | 'invoiceFooter' | 'currency' | 'defaultTaxPercent'
  >,
): Promise<void> {
  const store = readStore(uid);
  store.settings = {
    id: 'profile',
    ownerId: uid,
    shopName: clampStr(input.shopName, 120) || 'فروشگاه لوازم یدکی خودرو',
    managerName: clampStr(input.managerName, 100),
    phone: clampStr(input.phone, 40),
    address: clampStr(input.address, 300),
    invoiceFooter: clampStr(input.invoiceFooter, 300),
    currency: input.currency,
    defaultTaxPercent: Math.min(100, safeNonNeg(input.defaultTaxPercent)),
    seeded: store.settings?.seeded ?? false,
  };
  writeStore(store);
}

export async function restoreBackupData(uid: string, incoming: Partial<ShopSnapshot>): Promise<void> {
  if (!incoming || typeof incoming !== 'object') {
    throw new Error('فایل پشتیبان معتبر نیست.');
  }
  const base = emptyStore(uid);
  const restored: ShopSnapshot = {
    settings: incoming.settings ? { ...base.settings!, ...incoming.settings, ownerId: uid } : base.settings,
    products: Array.isArray(incoming.products) ? incoming.products : [],
    customers: Array.isArray(incoming.customers) ? incoming.customers : [],
    suppliers: Array.isArray(incoming.suppliers) ? incoming.suppliers : [],
    referrers: Array.isArray(incoming.referrers) ? incoming.referrers : [],
    sales: Array.isArray(incoming.sales) ? incoming.sales : [],
    purchases: Array.isArray(incoming.purchases) ? incoming.purchases : [],
    expenses: Array.isArray(incoming.expenses) ? incoming.expenses : [],
    cheques: Array.isArray(incoming.cheques) ? incoming.cheques : [],
    payments: Array.isArray(incoming.payments) ? incoming.payments : [],
  };
  writeStore(restored);
}

export async function clearAllShopData(uid: string): Promise<void> {
  const store = readStore(uid);
  const currentSettings = store.settings ?? emptyStore(uid).settings!;
  writeStore({
    settings: { ...currentSettings, ownerId: uid, seeded: false },
    products: [],
    customers: [],
    suppliers: [],
    referrers: [],
    sales: [],
    purchases: [],
    expenses: [],
    cheques: [],
    payments: [],
  });
}

// ---- Products ----
export interface ProductInput {
  code: string;
  barcode?: string;
  name: string;
  category: string;
  brand?: string;
  carModel?: string;
  shelf?: string;
  unit: string;
  stock: number;
  minStock: number;
  avgBuyPrice: number;
  salePrice: number;
  notes?: string;
}

export async function createProduct(uid: string, input: ProductInput): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('prd');
  const cleanBarcode = clampStr(toEnglishDigits(input.barcode || ''), 64);
  store.products.push({
    id,
    ownerId: uid,
    code: clampStr(input.code, 50) || cleanBarcode || id.slice(-6).toUpperCase(),
    barcode: cleanBarcode,
    name: clampStr(input.name, 150),
    category: clampStr(input.category, 60),
    brand: clampStr(input.brand, 80),
    carModel: clampStr(input.carModel, 150),
    shelf: clampStr(input.shelf, 40),
    unit: clampStr(input.unit, 30) || 'عدد',
    stock: safeNonNeg(input.stock),
    minStock: safeNonNeg(input.minStock),
    avgBuyPrice: safeNonNeg(input.avgBuyPrice),
    salePrice: safeNonNeg(input.salePrice),
    notes: clampStr(input.notes, 300),
  });
  writeStore(store);
  return id;
}

export async function updateProduct(uid: string, id: string, input: ProductInput): Promise<void> {
  const store = readStore(uid);
  const cleanBarcode = clampStr(toEnglishDigits(input.barcode || ''), 64);
  store.products = store.products.map((p) =>
    p.id === id
      ? {
          ...p,
          code: clampStr(input.code, 50),
          barcode: cleanBarcode,
          name: clampStr(input.name, 150),
          category: clampStr(input.category, 60),
          brand: clampStr(input.brand, 80),
          carModel: clampStr(input.carModel, 150),
          shelf: clampStr(input.shelf, 40),
          unit: clampStr(input.unit, 30),
          stock: safeNonNeg(input.stock),
          minStock: safeNonNeg(input.minStock),
          avgBuyPrice: safeNonNeg(input.avgBuyPrice),
          salePrice: safeNonNeg(input.salePrice),
          notes: clampStr(input.notes, 300),
        }
      : p,
  );
  writeStore(store);
}

export async function deleteProduct(uid: string, id: string): Promise<void> {
  const store = readStore(uid);
  store.products = store.products.filter((p) => p.id !== id);
  writeStore(store);
}

// ---- Customers ----
export interface CustomerInput {
  name: string;
  phone?: string;
  carInfo?: string;
  address?: string;
  notes?: string;
  balance?: number;
}

export async function createCustomer(uid: string, input: CustomerInput): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('cus');
  store.customers.push({
    id,
    ownerId: uid,
    name: clampStr(input.name, 120),
    phone: clampStr(input.phone, 40),
    carInfo: clampStr(input.carInfo, 120),
    address: clampStr(input.address, 250),
    notes: clampStr(input.notes, 300),
    totalPurchased: 0,
    balance: Number.isFinite(input.balance) ? Math.round(input.balance!) : 0,
  });
  writeStore(store);
  return id;
}

export async function updateCustomer(
  uid: string,
  id: string,
  input: CustomerInput,
  current: Customer,
): Promise<void> {
  const store = readStore(uid);
  store.customers = store.customers.map((c) =>
    c.id === id
      ? {
          ...c,
          name: clampStr(input.name, 120),
          phone: clampStr(input.phone, 40),
          carInfo: clampStr(input.carInfo, 120),
          address: clampStr(input.address, 250),
          notes: clampStr(input.notes, 300),
          totalPurchased: safeNonNeg(current.totalPurchased),
          balance: input.balance !== undefined ? Math.round(input.balance) : current.balance,
        }
      : c,
  );
  writeStore(store);
}

export async function deleteCustomer(uid: string, id: string): Promise<void> {
  const store = readStore(uid);
  store.customers = store.customers.filter((c) => c.id !== id);
  writeStore(store);
}

export async function receiveCustomerPayment(
  uid: string,
  customer: Customer,
  amount: number,
  date: string,
  method: SimplePaymentMethod,
  notes: string,
): Promise<void> {
  const safeAmount = safeNonNeg(amount);
  const store = readStore(uid);
  store.customers = store.customers.map((c) =>
    c.id === customer.id ? { ...c, balance: Math.round(c.balance - safeAmount) } : c,
  );
  store.payments.push({
    id: makeSafeId('pay'),
    ownerId: uid,
    partyType: 'customer',
    partyId: customer.id,
    partyName: clampStr(customer.name, 120),
    direction: 'in',
    amount: safeAmount,
    date: clampStr(date, 30),
    method,
    relatedInvoiceId: '',
    notes: clampStr(notes, 300),
  });
  writeStore(store);
}

// ---- Suppliers ----
export interface SupplierInput {
  name: string;
  contactName?: string;
  phone?: string;
  address?: string;
  notes?: string;
  balance?: number;
}

export async function createSupplier(uid: string, input: SupplierInput): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('sup');
  store.suppliers.push({
    id,
    ownerId: uid,
    name: clampStr(input.name, 120),
    contactName: clampStr(input.contactName, 100),
    phone: clampStr(input.phone, 40),
    address: clampStr(input.address, 250),
    notes: clampStr(input.notes, 300),
    totalSupplied: 0,
    balance: Number.isFinite(input.balance) ? Math.round(input.balance!) : 0,
  });
  writeStore(store);
  return id;
}

export async function updateSupplier(
  uid: string,
  id: string,
  input: SupplierInput,
  current: Supplier,
): Promise<void> {
  const store = readStore(uid);
  store.suppliers = store.suppliers.map((s) =>
    s.id === id
      ? {
          ...s,
          name: clampStr(input.name, 120),
          contactName: clampStr(input.contactName, 100),
          phone: clampStr(input.phone, 40),
          address: clampStr(input.address, 250),
          notes: clampStr(input.notes, 300),
          totalSupplied: safeNonNeg(current.totalSupplied),
          balance: input.balance !== undefined ? Math.round(input.balance) : current.balance,
        }
      : s,
  );
  writeStore(store);
}

export async function paySupplier(
  uid: string,
  supplier: Supplier,
  amount: number,
  date: string,
  method: SimplePaymentMethod,
  notes: string,
): Promise<void> {
  const safeAmount = safeNonNeg(amount);
  const store = readStore(uid);
  store.suppliers = store.suppliers.map((s) =>
    s.id === supplier.id ? { ...s, balance: Math.round(s.balance - safeAmount) } : s,
  );
  store.payments.push({
    id: makeSafeId('pay'),
    ownerId: uid,
    partyType: 'supplier',
    partyId: supplier.id,
    partyName: clampStr(supplier.name, 120),
    direction: 'out',
    amount: safeAmount,
    date: clampStr(date, 30),
    method,
    relatedInvoiceId: '',
    notes: clampStr(notes, 300),
  });
  writeStore(store);
}

// ---- Referrers ----
export interface ReferrerInput {
  name: string;
  role: string;
  phone?: string;
  commissionType: CommissionType;
  commissionValue: number;
  notes?: string;
}

export async function createReferrer(uid: string, input: ReferrerInput): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('ref');
  store.referrers.push({
    id,
    ownerId: uid,
    name: clampStr(input.name, 120),
    role: clampStr(input.role, 60) || 'مکانیک',
    phone: clampStr(input.phone, 40),
    commissionType: input.commissionType,
    commissionValue: safeNonNeg(input.commissionValue),
    notes: clampStr(input.notes, 300),
    totalSalesAmount: 0,
    totalSalesCount: 0,
    totalCommission: 0,
    paidCommission: 0,
  });
  writeStore(store);
  return id;
}

export async function updateReferrer(
  uid: string,
  id: string,
  input: ReferrerInput,
  current: Referrer,
): Promise<void> {
  const store = readStore(uid);
  store.referrers = store.referrers.map((r) =>
    r.id === id
      ? {
          ...r,
          name: clampStr(input.name, 120),
          role: clampStr(input.role, 60),
          phone: clampStr(input.phone, 40),
          commissionType: input.commissionType,
          commissionValue: safeNonNeg(input.commissionValue),
          notes: clampStr(input.notes, 300),
          totalSalesAmount: safeNonNeg(current.totalSalesAmount),
          totalSalesCount: safeNonNeg(current.totalSalesCount),
          totalCommission: safeNonNeg(current.totalCommission),
          paidCommission: safeNonNeg(current.paidCommission),
        }
      : r,
  );
  writeStore(store);
}

export async function deleteReferrer(uid: string, id: string): Promise<void> {
  const store = readStore(uid);
  store.referrers = store.referrers.filter((r) => r.id !== id);
  writeStore(store);
}

export async function settleReferrerCommission(
  uid: string,
  referrer: Referrer,
  amount: number,
  date: string,
  method: SimplePaymentMethod,
  notes: string,
): Promise<void> {
  const safeAmount = safeNonNeg(amount);
  const store = readStore(uid);
  store.referrers = store.referrers.map((r) =>
    r.id === referrer.id ? { ...r, paidCommission: safeNonNeg(r.paidCommission + safeAmount) } : r,
  );
  store.expenses.push({
    id: makeSafeId('exp'),
    ownerId: uid,
    title: clampStr(`پرداخت پورسانت معرف: ${referrer.name}`, 150),
    category: 'پورسانت معرف',
    amount: safeAmount,
    date: clampStr(date, 30),
    paymentMethod: method,
    relatedReferrerId: referrer.id,
    isCommissionPayout: true,
    notes: clampStr(notes, 300),
  });
  store.payments.push({
    id: makeSafeId('pay'),
    ownerId: uid,
    partyType: 'referrer',
    partyId: referrer.id,
    partyName: clampStr(referrer.name, 120),
    direction: 'out',
    amount: safeAmount,
    date: clampStr(date, 30),
    method,
    relatedInvoiceId: '',
    notes: clampStr(notes, 300),
  });
  writeStore(store);
}

// ---- Sales ----
export interface CreateSaleInput {
  invoiceNumber: string;
  date: string;
  customer?: Customer | null;
  customerName: string;
  customerPhone?: string;
  referrer?: Referrer | null;
  referrerNote?: string;
  commissionType: SaleCommissionType;
  commissionValue: number;
  commissionAmount: number;
  showReferrerOnPrint: boolean;
  items: SaleItem[];
  subtotal: number;
  discountAmount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  totalCost: number;
  grossProfit: number;
  netProfit: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export async function createSale(
  uid: string,
  input: CreateSaleInput,
  _productsMap: Map<string, Product>,
): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('sal');
  const totalAmount = safeNonNeg(input.totalAmount);
  const paidAmount = Math.min(totalAmount, safeNonNeg(input.paidAmount));
  const remainingAmount = safeNonNeg(totalAmount - paidAmount);
  const status = computeStatus(totalAmount, paidAmount);

  const trimmedItems = input.items.slice(0, 50).map((it) => ({
    productId: it.productId,
    code: clampStr(it.code, 50),
    name: clampStr(it.name, 150),
    unit: clampStr(it.unit, 30),
    quantity: safeNonNeg(it.quantity),
    buyPrice: safeNonNeg(it.buyPrice),
    salePrice: safeNonNeg(it.salePrice),
    discount: safeNonNeg(it.discount),
    lineTotal: safeNonNeg(it.lineTotal),
    lineProfit: Math.round(it.lineProfit),
  }));

  store.sales.push({
    id,
    ownerId: uid,
    invoiceNumber: clampStr(input.invoiceNumber, 40),
    date: clampStr(input.date, 30),
    customerId: input.customer?.id || '',
    customerName: clampStr(input.customerName, 120) || 'مشتری حضوری',
    customerPhone: clampStr(input.customerPhone || input.customer?.phone, 40),
    referrerId: input.referrer?.id || '',
    referrerName: clampStr(input.referrer?.name, 120),
    referrerNote: clampStr(input.referrerNote, 200),
    commissionType: input.commissionType,
    commissionValue: safeNonNeg(input.commissionValue),
    commissionAmount: safeNonNeg(input.commissionAmount),
    showReferrerOnPrint: Boolean(input.showReferrerOnPrint),
    items: trimmedItems,
    subtotal: safeNonNeg(input.subtotal),
    discountAmount: safeNonNeg(input.discountAmount),
    taxPercent: Math.min(100, safeNonNeg(input.taxPercent)),
    taxAmount: safeNonNeg(input.taxAmount),
    totalAmount,
    totalCost: safeNonNeg(input.totalCost),
    grossProfit: Math.round(input.grossProfit),
    netProfit: Math.round(input.netProfit),
    paidAmount,
    remainingAmount,
    paymentMethod: input.paymentMethod,
    status,
    notes: clampStr(input.notes, 400),
  });

  const qtyByProduct = new Map<string, number>();
  for (const item of trimmedItems) {
    if (item.productId) qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
  }
  store.products = store.products.map((p) => {
    const sold = qtyByProduct.get(p.id);
    return sold ? { ...p, stock: safeNonNeg(p.stock - sold) } : p;
  });

  if (input.customer) {
    store.customers = store.customers.map((c) =>
      c.id === input.customer!.id
        ? {
            ...c,
            totalPurchased: safeNonNeg(c.totalPurchased + totalAmount),
            balance: Math.round(c.balance + remainingAmount),
          }
        : c,
    );
    if (paidAmount > 0) {
      const payMethod: SimplePaymentMethod =
        input.paymentMethod === 'نسیه' || input.paymentMethod === 'ترکیبی' ? 'کارتخوان' : input.paymentMethod;
      store.payments.push({
        id: makeSafeId('pay'),
        ownerId: uid,
        partyType: 'customer',
        partyId: input.customer.id,
        partyName: clampStr(input.customer.name, 120),
        direction: 'in',
        amount: paidAmount,
        date: clampStr(input.date, 30),
        method: payMethod,
        relatedInvoiceId: id,
        notes: clampStr(`دریافت بابت فاکتور ${input.invoiceNumber}`, 300),
      });
    }
  }

  if (input.referrer) {
    store.referrers = store.referrers.map((r) =>
      r.id === input.referrer!.id
        ? {
            ...r,
            totalSalesAmount: safeNonNeg(r.totalSalesAmount + totalAmount),
            totalSalesCount: safeNonNeg(r.totalSalesCount + 1),
            totalCommission: safeNonNeg(r.totalCommission + safeNonNeg(input.commissionAmount)),
          }
        : r,
    );
  }

  writeStore(store);
  return id;
}

export async function recordSalePayment(
  uid: string,
  sale: Sale,
  amount: number,
  date: string,
  method: SimplePaymentMethod,
  customer?: Customer | null,
): Promise<void> {
  const store = readStore(uid);
  const safeAmount = Math.min(sale.remainingAmount, safeNonNeg(amount));
  const newPaid = safeNonNeg(sale.paidAmount + safeAmount);
  const newRem = safeNonNeg(sale.totalAmount - newPaid);

  store.sales = store.sales.map((s) =>
    s.id === sale.id
      ? { ...s, paidAmount: newPaid, remainingAmount: newRem, status: computeStatus(s.totalAmount, newPaid) }
      : s,
  );
  if (customer) {
    store.customers = store.customers.map((c) =>
      c.id === customer.id ? { ...c, balance: Math.round(c.balance - safeAmount) } : c,
    );
    store.payments.push({
      id: makeSafeId('pay'),
      ownerId: uid,
      partyType: 'customer',
      partyId: customer.id,
      partyName: clampStr(customer.name, 120),
      direction: 'in',
      amount: safeAmount,
      date: clampStr(date, 30),
      method,
      relatedInvoiceId: sale.id,
      notes: clampStr(`تسویه فاکتور ${sale.invoiceNumber}`, 300),
    });
  }
  writeStore(store);
}

export async function deleteSaleAndRevert(
  uid: string,
  sale: Sale,
  _productsMap: Map<string, Product>,
  _customersMap: Map<string, Customer>,
  _referrersMap: Map<string, Referrer>,
): Promise<void> {
  const store = readStore(uid);
  store.sales = store.sales.filter((s) => s.id !== sale.id);

  const qtyByProduct = new Map<string, number>();
  for (const item of sale.items) {
    if (item.productId) qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
  }
  store.products = store.products.map((p) => {
    const qty = qtyByProduct.get(p.id);
    return qty ? { ...p, stock: safeNonNeg(p.stock + qty) } : p;
  });

  if (sale.customerId) {
    store.customers = store.customers.map((c) =>
      c.id === sale.customerId
        ? {
            ...c,
            totalPurchased: safeNonNeg(c.totalPurchased - sale.totalAmount),
            balance: Math.round(c.balance - sale.remainingAmount),
          }
        : c,
    );
  }

  if (sale.referrerId) {
    store.referrers = store.referrers.map((r) =>
      r.id === sale.referrerId
        ? {
            ...r,
            totalSalesAmount: safeNonNeg(r.totalSalesAmount - sale.totalAmount),
            totalSalesCount: safeNonNeg(r.totalSalesCount - 1),
            totalCommission: safeNonNeg(r.totalCommission - sale.commissionAmount),
          }
        : r,
    );
  }

  store.payments = store.payments.filter((p) => p.relatedInvoiceId !== sale.id);

  writeStore(store);
}

// ---- Purchases ----
export interface CreatePurchaseInput {
  invoiceNumber: string;
  date: string;
  supplier?: Supplier | null;
  supplierName: string;
  items: PurchaseItem[];
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export async function createPurchase(
  uid: string,
  input: CreatePurchaseInput,
  _productsMap: Map<string, Product>,
): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('pur');
  const totalAmount = safeNonNeg(input.totalAmount);
  const paidAmount = Math.min(totalAmount, safeNonNeg(input.paidAmount));
  const remainingAmount = safeNonNeg(totalAmount - paidAmount);
  const status = computeStatus(totalAmount, paidAmount);

  const trimmedItems = input.items.slice(0, 50).map((it) => ({
    productId: it.productId,
    code: clampStr(it.code, 50),
    name: clampStr(it.name, 150),
    unit: clampStr(it.unit, 30),
    quantity: safeNonNeg(it.quantity),
    buyPrice: safeNonNeg(it.buyPrice),
    lineTotal: safeNonNeg(it.lineTotal),
  }));

  store.purchases.push({
    id,
    ownerId: uid,
    invoiceNumber: clampStr(input.invoiceNumber, 40),
    date: clampStr(input.date, 30),
    supplierId: input.supplier?.id || '',
    supplierName: clampStr(input.supplierName, 120) || 'تأمین‌کننده آزاد',
    items: trimmedItems,
    subtotal: safeNonNeg(input.subtotal),
    shippingCost: safeNonNeg(input.shippingCost),
    discountAmount: safeNonNeg(input.discountAmount),
    totalAmount,
    paidAmount,
    remainingAmount,
    paymentMethod: input.paymentMethod,
    status,
    notes: clampStr(input.notes, 400),
  });

  const netItemsBase = trimmedItems.reduce((sum, it) => sum + it.lineTotal, 0) || 1;
  const extraAdjustment = safeNonNeg(input.shippingCost) - safeNonNeg(input.discountAmount);
  const prodAgg = new Map<string, { qty: number; value: number }>();
  for (const item of trimmedItems) {
    if (!item.productId) continue;
    const share = (item.lineTotal / netItemsBase) * extraAdjustment;
    const prev = prodAgg.get(item.productId) || { qty: 0, value: 0 };
    prodAgg.set(item.productId, { qty: prev.qty + item.quantity, value: prev.value + item.lineTotal + share });
  }

  store.products = store.products.map((p) => {
    const incoming = prodAgg.get(p.id);
    if (!incoming || incoming.qty <= 0) return p;
    const oldStock = safeNonNeg(p.stock);
    const oldVal = oldStock * safeNonNeg(p.avgBuyPrice);
    const newStock = oldStock + incoming.qty;
    const newAvg = newStock > 0 ? Math.round((oldVal + Math.max(0, incoming.value)) / newStock) : p.avgBuyPrice;
    return { ...p, stock: newStock, avgBuyPrice: safeNonNeg(newAvg) };
  });

  if (input.supplier) {
    store.suppliers = store.suppliers.map((s) =>
      s.id === input.supplier!.id
        ? {
            ...s,
            totalSupplied: safeNonNeg(s.totalSupplied + totalAmount),
            balance: Math.round(s.balance + remainingAmount),
          }
        : s,
    );
    if (paidAmount > 0) {
      const payMethod: SimplePaymentMethod =
        input.paymentMethod === 'نسیه' || input.paymentMethod === 'ترکیبی' ? 'کارت‌به‌کارت' : input.paymentMethod;
      store.payments.push({
        id: makeSafeId('pay'),
        ownerId: uid,
        partyType: 'supplier',
        partyId: input.supplier.id,
        partyName: clampStr(input.supplier.name, 120),
        direction: 'out',
        amount: paidAmount,
        date: clampStr(input.date, 30),
        method: payMethod,
        relatedInvoiceId: id,
        notes: clampStr(`پرداخت بابت فاکتور خرید ${input.invoiceNumber}`, 300),
      });
    }
  }

  writeStore(store);
  return id;
}

export async function deletePurchaseAndRevert(
  uid: string,
  purchase: Purchase,
  _productsMap: Map<string, Product>,
  _suppliersMap: Map<string, Supplier>,
): Promise<void> {
  const store = readStore(uid);
  store.purchases = store.purchases.filter((p) => p.id !== purchase.id);

  const qtyByProduct = new Map<string, number>();
  for (const item of purchase.items) {
    if (item.productId) qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
  }
  store.products = store.products.map((p) => {
    const qty = qtyByProduct.get(p.id);
    return qty ? { ...p, stock: safeNonNeg(p.stock - qty) } : p;
  });

  if (purchase.supplierId) {
    store.suppliers = store.suppliers.map((s) =>
      s.id === purchase.supplierId
        ? {
            ...s,
            totalSupplied: safeNonNeg(s.totalSupplied - purchase.totalAmount),
            balance: Math.round(s.balance - purchase.remainingAmount),
          }
        : s,
    );
  }

  store.payments = store.payments.filter((p) => p.relatedInvoiceId !== purchase.id);

  writeStore(store);
}

// ---- Expenses ----
export interface ExpenseInput {
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: SimplePaymentMethod;
  notes?: string;
}

export async function createExpense(uid: string, input: ExpenseInput): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('exp');
  store.expenses.push({
    id,
    ownerId: uid,
    title: clampStr(input.title, 150),
    category: clampStr(input.category, 60),
    amount: safeNonNeg(input.amount),
    date: clampStr(input.date, 30),
    paymentMethod: input.paymentMethod,
    relatedReferrerId: '',
    isCommissionPayout: false,
    notes: clampStr(input.notes, 300),
  });
  writeStore(store);
  return id;
}

export async function deleteExpense(uid: string, id: string): Promise<void> {
  const store = readStore(uid);
  store.expenses = store.expenses.filter((e) => e.id !== id);
  writeStore(store);
}

// ---- Cheques ----
export interface ChequeInput {
  type: 'دریافتی' | 'پرداختی';
  chequeNumber: string;
  sayadId?: string;
  bankName: string;
  partyName: string;
  amount: number;
  dueDate: string;
  status: ChequeStatus;
  notes?: string;
}

export async function createCheque(uid: string, input: ChequeInput): Promise<string> {
  const store = readStore(uid);
  const id = makeSafeId('chq');
  store.cheques.push({
    id,
    ownerId: uid,
    type: input.type,
    chequeNumber: clampStr(input.chequeNumber, 50),
    sayadId: clampStr(input.sayadId, 30),
    bankName: clampStr(input.bankName, 80),
    partyName: clampStr(input.partyName, 120),
    amount: safeNonNeg(input.amount),
    dueDate: clampStr(input.dueDate, 30),
    status: input.status,
    notes: clampStr(input.notes, 300),
  });
  writeStore(store);
  return id;
}

export async function updateCheque(uid: string, id: string, input: ChequeInput): Promise<void> {
  const store = readStore(uid);
  store.cheques = store.cheques.map((c) =>
    c.id === id
      ? {
          ...c,
          type: input.type,
          chequeNumber: clampStr(input.chequeNumber, 50),
          sayadId: clampStr(input.sayadId, 30),
          bankName: clampStr(input.bankName, 80),
          partyName: clampStr(input.partyName, 120),
          amount: safeNonNeg(input.amount),
          dueDate: clampStr(input.dueDate, 30),
          status: input.status,
          notes: clampStr(input.notes, 300),
        }
      : c,
  );
  writeStore(store);
}

export async function updateChequeStatus(uid: string, id: string, status: ChequeStatus): Promise<void> {
  const store = readStore(uid);
  store.cheques = store.cheques.map((c) => (c.id === id ? { ...c, status } : c));
  writeStore(store);
}

export async function deleteCheque(uid: string, id: string): Promise<void> {
  const store = readStore(uid);
  store.cheques = store.cheques.filter((c) => c.id !== id);
  writeStore(store);
}

// ---- Demo Seed ----
export async function seedDemoData(uid: string): Promise<void> {
  const store = readStore(uid);

  const demoProducts: Product[] = [
    { id: 'demo_p1', ownerId: uid, code: 'BP-405', barcode: '6260000100011', name: 'لنت ترمز جلو پژو ۴۰۵ / پارس / سمند', category: 'لنت و سیستم ترمز', brand: 'تکستار', carModel: 'پژو ۴۰۵، پارس، سمند', shelf: 'A-01', unit: 'دست', stock: 18, minStock: 5, avgBuyPrice: 620000, salePrice: 850000, notes: '' },
    { id: 'demo_p2', ownerId: uid, code: 'TB-206', barcode: '6260000100028', name: 'کیت تسمه تایم پژو ۲۰۶ تیپ ۵ / دنا', category: 'تسمه و هرزگرد', brand: 'پاورگریپ', carModel: 'پژو ۲۰۶، ۲۰۷، رانا، دنا', shelf: 'B-04', unit: 'ست', stock: 7, minStock: 4, avgBuyPrice: 1450000, salePrice: 1920000, notes: '' },
    { id: 'demo_p3', ownerId: uid, code: 'OF-101', barcode: '6260000100035', name: 'فیلتر روغن سرکان پایه کوتاه', category: 'فیلتر و مصرفی', brand: 'سرکان', carModel: 'پراید، تیبا، کوییک، ساینا', shelf: 'C-02', unit: 'عدد', stock: 42, minStock: 10, avgBuyPrice: 95000, salePrice: 145000, notes: '' },
    { id: 'demo_p4', ownerId: uid, code: 'SP-NGK', barcode: '6260000100042', name: 'شمع خودرو سوزنی ایریدیوم', category: 'برقی و سنسورها', brand: 'NGK', carModel: 'پژو ۲۰۶، دنا پلاس، ال۹۰', shelf: 'D-01', unit: 'دست', stock: 9, minStock: 4, avgBuyPrice: 1180000, salePrice: 1550000, notes: '' },
    { id: 'demo_p5', ownerId: uid, code: 'CL-206', barcode: '6260000100059', name: 'کیت کامل دیسک و صفحه کلاچ ۲۰۶', category: 'گیربکس و کلاچ', brand: 'والئو', carModel: 'پژو ۲۰۶ تیپ ۲ و ۵', shelf: 'E-03', unit: 'ست', stock: 3, minStock: 4, avgBuyPrice: 3800000, salePrice: 4650000, notes: '' },
    { id: 'demo_p6', ownerId: uid, code: 'OL-10W40', barcode: '6260000100066', name: 'روغن موتور بهران سوپر پیشتاز ۴ لیتری', category: 'روغن و روانکار', brand: 'بهران', carModel: 'عمومی بنزینی', shelf: 'F-01', unit: 'عدد', stock: 24, minStock: 8, avgBuyPrice: 540000, salePrice: 690000, notes: '' },
    { id: 'demo_p7', ownerId: uid, code: 'SH-TIBA', barcode: '6260000100073', name: 'کمک فنر جلو تیبا / کوییک / ساینا', category: 'جلوبندی و تعلیق', brand: 'عظام', carModel: 'تیبا، کوییک، ساینا', shelf: 'A-09', unit: 'عدد', stock: 2, minStock: 4, avgBuyPrice: 1120000, salePrice: 1490000, notes: '' },
    { id: 'demo_p8', ownerId: uid, code: 'BP-PRD', barcode: '6260000100080', name: 'لنت ترمز جلو پراید', category: 'لنت و سیستم ترمز', brand: 'امکو', carModel: 'پراید ۱۱۱، ۱۳۱، ۱۳۲', shelf: 'A-02', unit: 'دست', stock: 25, minStock: 6, avgBuyPrice: 340000, salePrice: 490000, notes: '' },
  ];

  const demoCustomers: Customer[] = [
    { id: 'demo_c1', ownerId: uid, name: 'آقای مهدی کریمی', phone: '09123456781', carInfo: 'پژو ۲۰۶ تیپ ۵ سفید', address: '', notes: '', totalPurchased: 6570000, balance: 1500000 },
    { id: 'demo_c2', ownerId: uid, name: 'آقای حسین مرادی', phone: '09121112233', carInfo: 'سمند EF7 مشکی', address: '', notes: '', totalPurchased: 2980000, balance: 0 },
    { id: 'demo_c3', ownerId: uid, name: 'آقای فرهاد رضایی', phone: '09359876543', carInfo: 'تیبا ۲ نقره‌ای', address: '', notes: '', totalPurchased: 3760000, balance: 760000 },
  ];

  const demoSuppliers: Supplier[] = [
    { id: 'demo_s1', ownerId: uid, name: 'پخش یدک پایتخت', contactName: 'آقای سلیمانی', phone: '02133991122', address: '', notes: '', totalSupplied: 24500000, balance: 4500000 },
    { id: 'demo_s2', ownerId: uid, name: 'بازرگانی قطعات سپهر', contactName: 'آقای رحیمی', phone: '02133984455', address: '', notes: '', totalSupplied: 12000000, balance: 0 },
  ];

  const demoReferrers: Referrer[] = [
    { id: 'demo_r1', ownerId: uid, name: 'استاد رضا محمدی', role: 'مکانیک', phone: '09127778899', commissionType: 'percent_sales', commissionValue: 5, notes: '', totalSalesAmount: 6570000, totalSalesCount: 1, totalCommission: 328500, paidCommission: 200000 },
    { id: 'demo_r2', ownerId: uid, name: 'تعمیرگاه تخصصی آریا', role: 'جلوبندی‌ساز', phone: '09126665544', commissionType: 'percent_profit', commissionValue: 15, notes: '', totalSalesAmount: 3760000, totalSalesCount: 1, totalCommission: 129000, paidCommission: 0 },
    { id: 'demo_r3', ownerId: uid, name: 'برق‌کار علی اکبری', role: 'برق‌کار خودرو', phone: '09364443322', commissionType: 'fixed', commissionValue: 100000, notes: '', totalSalesAmount: 1550000, totalSalesCount: 1, totalCommission: 100000, paidCommission: 100000 },
  ];

  const demoSales: Sale[] = [
    {
      id: 'demo_sal1', ownerId: uid, invoiceNumber: 'F-1405-0101', date: offsetDaysISO(-10),
      customerId: 'demo_c1', customerName: 'آقای مهدی کریمی', customerPhone: '09123456781',
      referrerId: 'demo_r1', referrerName: 'استاد رضا محمدی', referrerNote: 'معرفی برای تعویض دیسک و صفحه',
      commissionType: 'percent_sales', commissionValue: 5, commissionAmount: 328500, showReferrerOnPrint: false,
      items: [
        { productId: 'demo_p5', code: 'CL-206', name: 'کیت کامل دیسک و صفحه کلاچ ۲۰۶', unit: 'ست', quantity: 1, buyPrice: 3800000, salePrice: 4650000, discount: 0, lineTotal: 4650000, lineProfit: 850000 },
        { productId: 'demo_p2', code: 'TB-206', name: 'کیت تسمه تایم پژو ۲۰۶ تیپ ۵ / دنا', unit: 'ست', quantity: 1, buyPrice: 1450000, salePrice: 1920000, discount: 0, lineTotal: 1920000, lineProfit: 470000 },
      ],
      subtotal: 6570000, discountAmount: 0, taxPercent: 0, taxAmount: 0, totalAmount: 6570000,
      totalCost: 5250000, grossProfit: 1320000, netProfit: 991500, paidAmount: 5070000, remainingAmount: 1500000,
      paymentMethod: 'ترکیبی', status: 'پرداخت جزئی', notes: 'باقیمانده تا آخر هفته تسویه می‌شود.',
    },
    {
      id: 'demo_sal2', ownerId: uid, invoiceNumber: 'F-1405-0102', date: offsetDaysISO(-5),
      customerId: 'demo_c2', customerName: 'آقای حسین مرادی', customerPhone: '09121112233',
      referrerId: '', referrerName: '', referrerNote: '',
      commissionType: 'none', commissionValue: 0, commissionAmount: 0, showReferrerOnPrint: false,
      items: [
        { productId: 'demo_p1', code: 'BP-405', name: 'لنت ترمز جلو پژو ۴۰۵ / پارس / سمند', unit: 'دست', quantity: 2, buyPrice: 620000, salePrice: 850000, discount: 100000, lineTotal: 1600000, lineProfit: 360000 },
        { productId: 'demo_p6', code: 'OL-10W40', name: 'روغن موتور بهران سوپر پیشتاز ۴ لیتری', unit: 'عدد', quantity: 2, buyPrice: 540000, salePrice: 690000, discount: 0, lineTotal: 1380000, lineProfit: 300000 },
      ],
      subtotal: 3080000, discountAmount: 100000, taxPercent: 0, taxAmount: 0, totalAmount: 2980000,
      totalCost: 2320000, grossProfit: 660000, netProfit: 660000, paidAmount: 2980000, remainingAmount: 0,
      paymentMethod: 'کارتخوان', status: 'تسویه‌شده', notes: '',
    },
    {
      id: 'demo_sal3', ownerId: uid, invoiceNumber: 'F-1405-0103', date: offsetDaysISO(-2),
      customerId: 'demo_c3', customerName: 'آقای فرهاد رضایی', customerPhone: '09359876543',
      referrerId: 'demo_r2', referrerName: 'تعمیرگاه تخصصی آریا', referrerNote: 'تعویض کمک فنر و لنت',
      commissionType: 'percent_profit', commissionValue: 15, commissionAmount: 129000, showReferrerOnPrint: false,
      items: [
        { productId: 'demo_p7', code: 'SH-TIBA', name: 'کمک فنر جلو تیبا / کوییک / ساینا', unit: 'عدد', quantity: 2, buyPrice: 1120000, salePrice: 1490000, discount: 0, lineTotal: 2980000, lineProfit: 740000 },
        { productId: 'demo_p8', code: 'BP-PRD', name: 'لنت ترمز جلو پراید', unit: 'دست', quantity: 1, buyPrice: 340000, salePrice: 490000, discount: 0, lineTotal: 490000, lineProfit: 150000 },
        { productId: 'demo_p3', code: 'OF-101', name: 'فیلتر روغن سرکان پایه کوتاه', unit: 'عدد', quantity: 2, buyPrice: 95000, salePrice: 145000, discount: 0, lineTotal: 290000, lineProfit: 100000 },
      ],
      subtotal: 3760000, discountAmount: 0, taxPercent: 0, taxAmount: 0, totalAmount: 3760000,
      totalCost: 2900000, grossProfit: 860000, netProfit: 731000, paidAmount: 3000000, remainingAmount: 760000,
      paymentMethod: 'ترکیبی', status: 'پرداخت جزئی', notes: '',
    },
    {
      id: 'demo_sal4', ownerId: uid, invoiceNumber: 'F-1405-0104', date: todayISO(),
      customerId: '', customerName: 'مشتری حضوری', customerPhone: '',
      referrerId: 'demo_r3', referrerName: 'برق‌کار علی اکبری', referrerNote: 'تعویض شمع دنا',
      commissionType: 'fixed', commissionValue: 100000, commissionAmount: 100000, showReferrerOnPrint: false,
      items: [
        { productId: 'demo_p4', code: 'SP-NGK', name: 'شمع خودرو سوزنی ایریدیوم', unit: 'دست', quantity: 1, buyPrice: 1180000, salePrice: 1550000, discount: 0, lineTotal: 1550000, lineProfit: 370000 },
      ],
      subtotal: 1550000, discountAmount: 0, taxPercent: 0, taxAmount: 0, totalAmount: 1550000,
      totalCost: 1180000, grossProfit: 370000, netProfit: 270000, paidAmount: 1550000, remainingAmount: 0,
      paymentMethod: 'نقدی', status: 'تسویه‌شده', notes: '',
    },
  ];

  const demoExpenses: Expense[] = [
    { id: 'demo_e1', ownerId: uid, title: 'قبض برق و اینترنت مغازه', category: 'آب، برق، گاز و تلفن', amount: 420000, date: offsetDaysISO(-6), paymentMethod: 'کارت‌به‌کارت', relatedReferrerId: '', isCommissionPayout: false, notes: '' },
    { id: 'demo_e2', ownerId: uid, title: 'پیک موتوری ارسال فوری قطعه', category: 'حمل‌ونقل و پیک', amount: 185000, date: offsetDaysISO(-3), paymentMethod: 'نقدی', relatedReferrerId: '', isCommissionPayout: false, notes: '' },
    { id: 'demo_e3', ownerId: uid, title: 'پرداخت پورسانت معرف: استاد رضا محمدی', category: 'پورسانت معرف', amount: 200000, date: offsetDaysISO(-4), paymentMethod: 'نقدی', relatedReferrerId: 'demo_r1', isCommissionPayout: true, notes: 'علی‌الحساب' },
    { id: 'demo_e4', ownerId: uid, title: 'خرید کیسه و کارتن بسته‌بندی', category: 'بسته‌بندی و ملزومات', amount: 160000, date: offsetDaysISO(-1), paymentMethod: 'کارتخوان', relatedReferrerId: '', isCommissionPayout: false, notes: '' },
  ];

  const demoCheques: Cheque[] = [
    { id: 'demo_ch1', ownerId: uid, type: 'دریافتی', chequeNumber: '482910', sayadId: '1002345678901234', bankName: 'بانک ملت', partyName: 'آقای مهدی کریمی', amount: 1500000, dueDate: offsetDaysISO(4), status: 'در جریان', notes: 'بابت مانده فاکتور F-1405-0101' },
    { id: 'demo_ch2', ownerId: uid, type: 'پرداختی', chequeNumber: '903122', sayadId: '2009876543210987', bankName: 'بانک ملی', partyName: 'پخش یدک پایتخت', amount: 4500000, dueDate: offsetDaysISO(12), status: 'در جریان', notes: 'تسویه خرید لنت و تسمه' },
  ];

  writeStore({
    settings: {
      ...(store.settings || emptyStore(uid).settings!),
      shopName: 'Easy حساب — لوازم یدکی مرکزی',
      seeded: true,
    },
    products: demoProducts,
    customers: demoCustomers,
    suppliers: demoSuppliers,
    referrers: demoReferrers,
    sales: demoSales,
    purchases: [],
    expenses: demoExpenses,
    cheques: demoCheques,
    payments: [],
  });
}
