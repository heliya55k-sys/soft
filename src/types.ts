export type RecordTimestamp =
  | string
  | number
  | Date
  | { seconds: number; nanoseconds?: number };

export type CurrencyUnit = 'تومان' | 'ریال';

export type PaymentMethod =
  | 'نقدی'
  | 'کارتخوان'
  | 'کارت‌به‌کارت'
  | 'چک'
  | 'نسیه'
  | 'ترکیبی';

export type SimplePaymentMethod = 'نقدی' | 'کارتخوان' | 'کارت‌به‌کارت' | 'چک';

export type InvoiceStatus = 'تسویه‌شده' | 'پرداخت جزئی' | 'بدهکار' | 'مرجوعی';

export type CommissionType = 'percent_sales' | 'percent_profit' | 'fixed';
export type SaleCommissionType = 'none' | CommissionType;

export type ChequeType = 'دریافتی' | 'پرداختی';
export type ChequeStatus = 'در جریان' | 'وصول‌شده' | 'برگشتی' | 'خرج‌شده';

export type NavSection =
  | 'dashboard'
  | 'sales'
  | 'referrers'
  | 'inventory'
  | 'purchases'
  | 'expenses'
  | 'customers'
  | 'cheques'
  | 'reports'
  | 'settings';

export type DateRangePreset = 'today' | 'week' | 'month' | 'year' | 'all' | 'custom';

export interface ShopSettings {
  id: string;
  ownerId: string;
  shopName: string;
  managerName?: string;
  phone?: string;
  address?: string;
  invoiceFooter?: string;
  currency: CurrencyUnit;
  defaultTaxPercent: number;
  seeded: boolean;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Product {
  id: string;
  ownerId: string;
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
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Customer {
  id: string;
  ownerId: string;
  name: string;
  phone?: string;
  carInfo?: string;
  address?: string;
  notes?: string;
  totalPurchased: number;
  balance: number;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Supplier {
  id: string;
  ownerId: string;
  name: string;
  contactName?: string;
  phone?: string;
  address?: string;
  notes?: string;
  totalSupplied: number;
  balance: number;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Referrer {
  id: string;
  ownerId: string;
  name: string;
  role: string;
  phone?: string;
  commissionType: CommissionType;
  commissionValue: number;
  notes?: string;
  totalSalesAmount: number;
  totalSalesCount: number;
  totalCommission: number;
  paidCommission: number;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface SaleItem {
  productId: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  buyPrice: number;
  salePrice: number;
  discount: number;
  lineTotal: number;
  lineProfit: number;
}

export interface Sale {
  id: string;
  ownerId: string;
  invoiceNumber: string;
  date: string; // YYYY-MM-DD
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  referrerId?: string;
  referrerName?: string;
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
  remainingAmount: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  notes?: string;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface PurchaseItem {
  productId: string;
  code: string;
  name: string;
  unit: string;
  quantity: number;
  buyPrice: number;
  lineTotal: number;
}

export interface Purchase {
  id: string;
  ownerId: string;
  invoiceNumber: string;
  date: string; // YYYY-MM-DD
  supplierId?: string;
  supplierName: string;
  items: PurchaseItem[];
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  notes?: string;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Expense {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  amount: number;
  date: string; // YYYY-MM-DD
  paymentMethod: SimplePaymentMethod;
  relatedReferrerId?: string;
  isCommissionPayout: boolean;
  notes?: string;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Cheque {
  id: string;
  ownerId: string;
  type: ChequeType;
  chequeNumber: string;
  sayadId?: string;
  bankName: string;
  partyName: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: ChequeStatus;
  notes?: string;
  createdAt?: RecordTimestamp;
  updatedAt?: RecordTimestamp;
}

export interface Payment {
  id: string;
  ownerId: string;
  partyType: 'customer' | 'supplier' | 'referrer';
  partyId: string;
  partyName: string;
  direction: 'in' | 'out';
  amount: number;
  date: string; // YYYY-MM-DD
  method: SimplePaymentMethod;
  relatedInvoiceId?: string;
  notes?: string;
  createdAt?: RecordTimestamp;
}

export const PRODUCT_CATEGORIES = [
  'بدون دسته‌بندی',
  'لنت و سیستم ترمز',
  'قطعات موتوری',
  'جلوبندی و تعلیق',
  'برقی و سنسورها',
  'فیلتر و مصرفی',
  'تسمه و هرزگرد',
  'گیربکس و کلاچ',
  'روغن و روانکار',
  'بدنه و روشنایی',
  'سایر قطعات',
] as const;

export const PRODUCT_UNITS = ['عدد', 'دست', 'ست', 'جفت', 'لیتر', 'بسته', 'کارتن'] as const;

export const EXPENSE_CATEGORIES = [
  'اجاره مغازه',
  'حقوق و دستمزد',
  'آب، برق، گاز و تلفن',
  'حمل‌ونقل و پیک',
  'پورسانت معرف',
  'بسته‌بندی و ملزومات',
  'تعمیرات و نگهداری',
  'تبلیغات و بازار',
  'مالیات و عوارض',
  'سایر هزینه‌ها',
] as const;

export const REFERRER_ROLES = [
  'مکانیک',
  'جلوبندی‌ساز',
  'برق‌کار خودرو',
  'تعویض‌روغنی',
  'تعمیرگاه مجاز',
  'صافکار و نقاش',
  'مشتری ثابت',
  'بازاریاب',
  'سایر',
] as const;

export const PAYMENT_METHODS: PaymentMethod[] = [
  'نقدی',
  'کارتخوان',
  'کارت‌به‌کارت',
  'چک',
  'نسیه',
  'ترکیبی',
];

export const SIMPLE_PAYMENT_METHODS: SimplePaymentMethod[] = [
  'نقدی',
  'کارتخوان',
  'کارت‌به‌کارت',
  'چک',
];

export const CHEQUE_STATUSES: ChequeStatus[] = [
  'در جریان',
  'وصول‌شده',
  'برگشتی',
  'خرج‌شده',
];
