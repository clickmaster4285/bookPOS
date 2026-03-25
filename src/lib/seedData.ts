import { getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

export interface Product {
  id: number;
  name: string;
  category: string;
  stock: number;
  minLevel: number;
  maxLevel?: number;
  reorderPoint?: number;
  buyPrice: number;
  sellPrice: number;
  supplier: string;
  status: string;
  image: string | null;
  barcode?: string;
  description?: string;
  tax?: number;
  taxIncluded?: boolean;
  shelfLocation?: string;
  author?: string;
  publisher?: string;
  isbn?: string;
  edition?: string;
  genre?: string;
  language?: string;
  variants?: Variant[];
  priceHistory?: PriceHistoryEntry[];
  defaultDiscountId?: number;
}

export interface Variant {
  id: number;
  type: string;
  value: string;
  barcode: string;
  price: number;
  stock: number;
}

export interface PriceHistoryEntry {
  date: string;
  price: number;
  changedBy: string;
}

export interface StockAdjustment {
  id: number;
  productId: number;
  productName: string;
  type: "ADD" | "REMOVE" | "ADJUST" | "SALE" | "RETURN" | "RESTOCK";
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface Supplier {
  id: number;
  name: string;
  contact: string;
  phone: string;
  email: string;
  address?: string;
  productsSupplied: number;
  status: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  address?: string;
  purchases: number;
  points: number;
  creditBalance?: number;
}

export interface Sale {
  id: string;
  date: string;
  customer: string;
  customerPhone?: string;
  items: SaleItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  discount: number;
  couponCode?: string;
  total: number;
  payment: string;
  status: string;
}

export interface SaleItem {
  productId: number;
  name: string;
  quantity: number;
  price: number;
  originalPrice: number;
  itemDiscount: number;
  subtotal: number;
}

export interface ReturnRecord {
  id: string;
  saleId: string;
  customer: string;
  product: string;
  productId: number;
  quantity: number;
  refundType: string;
  reason: string;
  date: string;
  status: string;
  exchangeProductId?: number;
  exchangeProductName?: string;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplier: string;
  orderDate: string;
  status: string;
  items: { product: string; productId?: number; quantity: number; unitPrice: number }[];
  totalCost: number;
}

export interface Bundle {
  id: number;
  name: string;
  products: string[];
  price: number;
  description?: string;
  status: string;
}

export interface HeldBill {
  id: number;
  phone: string;
  items: SaleItem[];
  subtotal: number;
  date: string;
}

export type DiscountType = "percentage" | "fixed" | "buy_x_get_y" | "price_range" | "product_specific" | "category";

export interface Discount {
  id: number;
  name: string;
  type: DiscountType;
  value: number;
  minPrice?: number;
  maxPrice?: number;
  applicableProducts?: number[];
  applicableCategories?: string[];
  buyQuantity?: number;
  freeQuantity?: number;
  couponCode?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: string;
}

export interface EmployeePermissions {
  maxDiscountPercent: number;
  canAddItem: boolean;
  canRemoveItem: boolean;
  canApplyCoupon: boolean;
  canEditPrice: boolean;
  canAdjustStock: boolean;
  canViewReports: boolean;
}

export const defaultPermissions: Record<string, EmployeePermissions> = {
  admin: { maxDiscountPercent: 100, canAddItem: true, canRemoveItem: true, canApplyCoupon: true, canEditPrice: true, canAdjustStock: true, canViewReports: true },
  manager: { maxDiscountPercent: 50, canAddItem: true, canRemoveItem: true, canApplyCoupon: true, canEditPrice: true, canAdjustStock: true, canViewReports: true },
  cashier: { maxDiscountPercent: 10, canAddItem: true, canRemoveItem: true, canApplyCoupon: true, canEditPrice: false, canAdjustStock: false, canViewReports: false },
  "stock-clerk": { maxDiscountPercent: 0, canAddItem: false, canRemoveItem: false, canApplyCoupon: false, canEditPrice: false, canAdjustStock: true, canViewReports: false },
};

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  startDate: string;
  address?: string;
  status: string;
  permissions?: EmployeePermissions;
}

export interface ActivityLog {
  id: number;
  userId?: number;
  userName: string;
  action: string;
  module: "billing" | "inventory" | "discount" | "product" | "employee" | "return" | "purchase";
  details: string;
  timestamp: string;
}

export const defaultProducts: Product[] = [
  { id: 1, name: "The Great Gatsby", category: "Books", stock: 45, minLevel: 10, maxLevel: 100, reorderPoint: 20, buyPrice: 8.00, sellPrice: 14.99, supplier: "Penguin Books", status: "Active", image: null, tax: 0, taxIncluded: false, author: "F. Scott Fitzgerald", priceHistory: [{ date: "2026-03-01", price: 14.99, changedBy: "Admin" }, { date: "2026-02-15", price: 13.99, changedBy: "Admin" }] },
  { id: 2, name: "1984 by George Orwell", category: "Books", stock: 32, minLevel: 10, maxLevel: 80, reorderPoint: 20, buyPrice: 7.50, sellPrice: 12.99, supplier: "Penguin Books", status: "Active", image: null, tax: 0, taxIncluded: false, author: "George Orwell", priceHistory: [] },
  { id: 3, name: "Moleskine Classic A5", category: "Notebooks", stock: 3, minLevel: 10, maxLevel: 50, reorderPoint: 15, buyPrice: 12.00, sellPrice: 19.95, supplier: "Moleskine SPA", status: "Low Stock", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 4, name: "Field Notes 3-Pack", category: "Notebooks", stock: 67, minLevel: 15, maxLevel: 100, reorderPoint: 25, buyPrice: 5.50, sellPrice: 9.95, supplier: "Field Notes Brand", status: "Active", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 5, name: "Pilot G2 Pen (Black)", category: "Pens", stock: 120, minLevel: 20, maxLevel: 200, reorderPoint: 40, buyPrice: 1.80, sellPrice: 3.49, supplier: "Pilot Corp", status: "Active", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 6, name: "Uni-ball Signo Pack", category: "Pens", stock: 54, minLevel: 10, maxLevel: 100, reorderPoint: 20, buyPrice: 4.50, sellPrice: 8.99, supplier: "Pilot Corp", status: "Active", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 7, name: "Prismacolor 24 Set", category: "Art Supplies", stock: 0, minLevel: 5, maxLevel: 30, reorderPoint: 10, buyPrice: 18.00, sellPrice: 29.99, supplier: "Newell Brands", status: "Out of Stock", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 8, name: "Faber-Castell Pencils", category: "Art Supplies", stock: 18, minLevel: 10, maxLevel: 60, reorderPoint: 20, buyPrice: 7.00, sellPrice: 12.49, supplier: "Newell Brands", status: "Active", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 9, name: "Harry Potter Box Set", category: "Books", stock: 15, minLevel: 5, maxLevel: 40, reorderPoint: 10, buyPrice: 30.00, sellPrice: 49.99, supplier: "Bloomsbury", status: "Active", image: null, tax: 0, taxIncluded: false, author: "J.K. Rowling", priceHistory: [] },
  { id: 10, name: "Leuchtturm1917 A5", category: "Notebooks", stock: 2, minLevel: 8, maxLevel: 40, reorderPoint: 15, buyPrice: 15.00, sellPrice: 24.95, supplier: "Leuchtturm1917", status: "Low Stock", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 11, name: "Tombow Dual Brush", category: "Art Supplies", stock: 28, minLevel: 10, maxLevel: 60, reorderPoint: 20, buyPrice: 11.00, sellPrice: 18.99, supplier: "Tombow USA", status: "Active", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
  { id: 12, name: "Book Stand Holder", category: "Accessories", stock: 41, minLevel: 10, maxLevel: 80, reorderPoint: 20, buyPrice: 9.00, sellPrice: 15.99, supplier: "Generic Supply", status: "Active", image: null, tax: 8, taxIncluded: false, priceHistory: [] },
];

const defaultCustomers: Customer[] = [
  { id: 1, name: "Sarah Johnson", phone: "(555) 123-4567", email: "sarah@email.com", purchases: 23, points: 460 },
  { id: 2, name: "Michael Chen", phone: "(555) 234-5678", email: "mchen@email.com", purchases: 15, points: 300 },
  { id: 3, name: "Emily Davis", phone: "(555) 345-6789", email: "emily.d@email.com", purchases: 42, points: 840 },
  { id: 4, name: "James Wilson", phone: "(555) 456-7890", email: "jwilson@email.com", purchases: 8, points: 160 },
  { id: 5, name: "Olivia Martinez", phone: "(555) 567-8901", email: "olivia.m@email.com", purchases: 31, points: 620 },
];

const defaultSales: Sale[] = [
  { id: "S-001", date: "2026-03-14 10:23", customer: "Sarah Johnson", items: [{ productId: 1, name: "The Great Gatsby", quantity: 2, price: 14.99, originalPrice: 14.99, itemDiscount: 0, subtotal: 29.98 }, { productId: 5, name: "Pilot G2 Pen (Black)", quantity: 1, price: 3.49, originalPrice: 3.49, itemDiscount: 0, subtotal: 3.49 }], itemCount: 3, subtotal: 44.38, tax: 3.55, discount: 0, total: 47.93, payment: "Card", status: "Completed" },
  { id: "S-002", date: "2026-03-14 11:05", customer: "Walk-in", items: [{ productId: 1, name: "The Great Gatsby", quantity: 1, price: 14.99, originalPrice: 14.99, itemDiscount: 0, subtotal: 14.99 }], itemCount: 1, subtotal: 13.88, tax: 1.11, discount: 0, total: 14.99, payment: "Cash", status: "Completed" },
];

const defaultSuppliers: Supplier[] = [
  { id: 1, name: "Penguin Books", contact: "Mark Pearson", phone: "(555) 010-2233", email: "orders@penguin.com", address: "345 Hudson St, New York, NY", productsSupplied: 45, status: "Active" },
  { id: 2, name: "Moleskine SPA", contact: "Elena Rossi", phone: "(555) 010-4455", email: "sales@moleskine.it", address: "Viale Piceno 17, Milano, Italy", productsSupplied: 12, status: "Active" },
  { id: 3, name: "Pilot Corp", contact: "Kenji Sato", phone: "(555) 010-6677", email: "support@pilotpen.com", address: "7-2, Kyobashi 2-chome, Tokyo", productsSupplied: 8, status: "Active" },
];

const defaultEmployees: Employee[] = [
  { id: 1, name: "John Doe", email: "john@bookstore.com", phone: "(555) 987-6543", role: "admin", startDate: "2025-01-10", status: "Active", permissions: defaultPermissions.admin },
  { id: 2, name: "Jane Smith", email: "jane@bookstore.com", phone: "(555) 876-5432", role: "manager", startDate: "2025-02-15", status: "Active", permissions: defaultPermissions.manager },
  { id: 3, name: "Bob Wilson", email: "bob@bookstore.com", phone: "(555) 765-4321", role: "cashier", startDate: "2026-03-01", status: "Active", permissions: defaultPermissions.cashier },
];

const defaultDiscounts: Discount[] = [
  { id: 1, name: "New Year Sale", type: "percentage", value: 15, applicableCategories: ["Books"], startDate: "2026-01-01", endDate: "2026-12-31", isActive: true, status: "Active" },
  { id: 2, name: "Bulk Stationery", type: "fixed", value: 5, minPrice: 50, startDate: "2026-03-01", endDate: "2026-06-30", isActive: true, status: "Active" },
  { id: 3, name: "WELCOME10", type: "percentage", value: 10, couponCode: "WELCOME10", startDate: "2026-01-01", endDate: "2027-01-01", isActive: true, status: "Active" },
];

const defaultBundles: Bundle[] = [
  { id: 1, name: "Writer's Starter Kit", products: ["Moleskine Classic A5", "Pilot G2 Pen (Black)"], price: 21.99, description: "Everything you need to start writing.", status: "Active" },
];

const defaultPurchaseOrders: PurchaseOrder[] = [
  { id: 1, poNumber: "PO-2026-001", supplier: "Penguin Books", orderDate: "2026-03-10", status: "Received", items: [{ product: "The Great Gatsby", productId: 1, quantity: 50, unitPrice: 8.00 }], totalCost: 400.00 },
];

const defaultStockHistory: StockAdjustment[] = [
  { id: 1, productId: 1, productName: "The Great Gatsby", type: "RESTOCK", quantity: 50, previousStock: 0, newStock: 50, reason: "Initial delivery", createdBy: "John Doe", createdAt: "2026-03-10T10:00:00Z" },
  { id: 2, productId: 3, productName: "Moleskine Classic A5", type: "ADJUST", quantity: 5, previousStock: 0, newStock: 5, reason: "Inventory count", createdBy: "Jane Smith", createdAt: "2026-03-11T14:30:00Z" },
];

export function initializeSeedData(): void {
  if (getFromStorage(STORAGE_KEYS.PRODUCTS).length === 0) {
    saveToStorage(STORAGE_KEYS.PRODUCTS, defaultProducts);
  }
  if (getFromStorage(STORAGE_KEYS.CUSTOMERS).length === 0) {
    saveToStorage(STORAGE_KEYS.CUSTOMERS, defaultCustomers);
  }
  if (getFromStorage(STORAGE_KEYS.SALES).length === 0) {
    saveToStorage(STORAGE_KEYS.SALES, defaultSales);
  }
  if (getFromStorage(STORAGE_KEYS.SUPPLIERS).length === 0) {
    saveToStorage(STORAGE_KEYS.SUPPLIERS, defaultSuppliers);
  }
  if (getFromStorage(STORAGE_KEYS.EMPLOYEES).length === 0) {
    saveToStorage(STORAGE_KEYS.EMPLOYEES, defaultEmployees);
  }
  if (getFromStorage(STORAGE_KEYS.DISCOUNTS).length === 0) {
    saveToStorage(STORAGE_KEYS.DISCOUNTS, defaultDiscounts);
  }
  if (getFromStorage(STORAGE_KEYS.BUNDLES).length === 0) {
    saveToStorage(STORAGE_KEYS.BUNDLES, defaultBundles);
  }
  if (getFromStorage(STORAGE_KEYS.PURCHASE_ORDERS).length === 0) {
    saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, defaultPurchaseOrders);
  }
  if (getFromStorage(STORAGE_KEYS.STOCK_HISTORY).length === 0) {
    saveToStorage(STORAGE_KEYS.STOCK_HISTORY, defaultStockHistory);
  }

  [STORAGE_KEYS.RETURNS, STORAGE_KEYS.HELD_BILLS, STORAGE_KEYS.ACTIVITY_LOG].forEach((key) => {
    if (localStorage.getItem(key) === null) {
      saveToStorage(key, []);
    }
  });
}

