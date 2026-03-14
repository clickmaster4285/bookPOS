import { getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

export interface Product {
  id: number;
  name: string;
  category: string;
  stock: number;
  minLevel: number;
  buyPrice: number;
  sellPrice: number;
  supplier: string;
  status: string;
  image: string | null;
  barcode?: string;
  description?: string;
  tax?: number;
  shelfLocation?: string;
  author?: string;
  publisher?: string;
  isbn?: string;
  edition?: string;
  genre?: string;
  language?: string;
  variants?: Variant[];
  priceHistory?: PriceHistoryEntry[];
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
  total: number;
  payment: string;
  status: string;
}

export interface SaleItem {
  productId: number;
  name: string;
  quantity: number;
  price: number;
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

export interface Discount {
  id: number;
  name: string;
  type: string;
  value: number;
  startDate: string;
  endDate: string;
  status: string;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  startDate: string;
  address?: string;
  status: string;
}

const defaultProducts: Product[] = [
  { id: 1, name: "The Great Gatsby", category: "Books", stock: 45, minLevel: 10, buyPrice: 8.00, sellPrice: 14.99, supplier: "Penguin Books", status: "Active", image: null, author: "F. Scott Fitzgerald", priceHistory: [{ date: "2026-03-01", price: 14.99, changedBy: "Admin" }, { date: "2026-02-15", price: 13.99, changedBy: "Admin" }] },
  { id: 2, name: "1984 by George Orwell", category: "Books", stock: 32, minLevel: 10, buyPrice: 7.50, sellPrice: 12.99, supplier: "Penguin Books", status: "Active", image: null, author: "George Orwell", priceHistory: [] },
  { id: 3, name: "Moleskine Classic A5", category: "Notebooks", stock: 3, minLevel: 10, buyPrice: 12.00, sellPrice: 19.95, supplier: "Moleskine SPA", status: "Low Stock", image: null, priceHistory: [] },
  { id: 4, name: "Field Notes 3-Pack", category: "Notebooks", stock: 67, minLevel: 15, buyPrice: 5.50, sellPrice: 9.95, supplier: "Field Notes Brand", status: "Active", image: null, priceHistory: [] },
  { id: 5, name: "Pilot G2 Pen (Black)", category: "Pens", stock: 120, minLevel: 20, buyPrice: 1.80, sellPrice: 3.49, supplier: "Pilot Corp", status: "Active", image: null, priceHistory: [] },
  { id: 6, name: "Uni-ball Signo Pack", category: "Pens", stock: 54, minLevel: 10, buyPrice: 4.50, sellPrice: 8.99, supplier: "Pilot Corp", status: "Active", image: null, priceHistory: [] },
  { id: 7, name: "Prismacolor 24 Set", category: "Art Supplies", stock: 0, minLevel: 5, buyPrice: 18.00, sellPrice: 29.99, supplier: "Newell Brands", status: "Out of Stock", image: null, priceHistory: [] },
  { id: 8, name: "Faber-Castell Pencils", category: "Art Supplies", stock: 18, minLevel: 10, buyPrice: 7.00, sellPrice: 12.49, supplier: "Newell Brands", status: "Active", image: null, priceHistory: [] },
  { id: 9, name: "Harry Potter Box Set", category: "Books", stock: 15, minLevel: 5, buyPrice: 30.00, sellPrice: 49.99, supplier: "Bloomsbury", status: "Active", image: null, author: "J.K. Rowling", priceHistory: [] },
  { id: 10, name: "Leuchtturm1917 A5", category: "Notebooks", stock: 2, minLevel: 8, buyPrice: 15.00, sellPrice: 24.95, supplier: "Leuchtturm1917", status: "Low Stock", image: null, priceHistory: [] },
  { id: 11, name: "Tombow Dual Brush", category: "Art Supplies", stock: 28, minLevel: 10, buyPrice: 11.00, sellPrice: 18.99, supplier: "Tombow USA", status: "Active", image: null, priceHistory: [] },
  { id: 12, name: "Book Stand Holder", category: "Accessories", stock: 41, minLevel: 10, buyPrice: 9.00, sellPrice: 15.99, supplier: "Generic Supply", status: "Active", image: null, priceHistory: [] },
];

const defaultCustomers: Customer[] = [
  { id: 1, name: "Sarah Johnson", phone: "(555) 123-4567", email: "sarah@email.com", purchases: 23, points: 460 },
  { id: 2, name: "Michael Chen", phone: "(555) 234-5678", email: "mchen@email.com", purchases: 15, points: 300 },
  { id: 3, name: "Emily Davis", phone: "(555) 345-6789", email: "emily.d@email.com", purchases: 42, points: 840 },
  { id: 4, name: "James Wilson", phone: "(555) 456-7890", email: "jwilson@email.com", purchases: 8, points: 160 },
  { id: 5, name: "Olivia Martinez", phone: "(555) 567-8901", email: "olivia.m@email.com", purchases: 31, points: 620 },
];

const defaultSales: Sale[] = [
  { id: "S-001", date: "2026-03-14 10:23", customer: "Sarah Johnson", items: [{ productId: 1, name: "The Great Gatsby", quantity: 2, price: 14.99, subtotal: 29.98 }, { productId: 5, name: "Pilot G2 Pen (Black)", quantity: 1, price: 3.49, subtotal: 3.49 }], itemCount: 3, subtotal: 44.38, tax: 3.55, discount: 0, total: 47.93, payment: "Card", status: "Completed" },
  { id: "S-002", date: "2026-03-14 11:05", customer: "Walk-in", items: [{ productId: 1, name: "The Great Gatsby", quantity: 1, price: 14.99, subtotal: 14.99 }], itemCount: 1, subtotal: 13.88, tax: 1.11, discount: 0, total: 14.99, payment: "Cash", status: "Completed" },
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
  // Initialize empty arrays for other entities if not present
  [STORAGE_KEYS.SUPPLIERS, STORAGE_KEYS.RETURNS, STORAGE_KEYS.PURCHASE_ORDERS, 
   STORAGE_KEYS.BUNDLES, STORAGE_KEYS.HELD_BILLS, STORAGE_KEYS.DISCOUNTS, STORAGE_KEYS.EMPLOYEES].forEach((key) => {
    if (localStorage.getItem(key) === null) {
      saveToStorage(key, []);
    }
  });
}
