import { getFromStorage, saveToStorage, STORAGE_KEYS } from "./storage";

export const defaultPermissions = {
   admin: { maxDiscountPercent: 100, canAddItem: true, canRemoveItem: true, canApplyCoupon: true, canEditPrice: true, canAdjustStock: true, canViewReports: true },
   manager: { maxDiscountPercent: 50, canAddItem: true, canRemoveItem: true, canApplyCoupon: true, canEditPrice: true, canAdjustStock: true, canViewReports: true },
   cashier: { maxDiscountPercent: 10, canAddItem: true, canRemoveItem: true, canApplyCoupon: true, canEditPrice: false, canAdjustStock: false, canViewReports: false },
   "stock-clerk": { maxDiscountPercent: 0, canAddItem: false, canRemoveItem: false, canApplyCoupon: false, canEditPrice: false, canAdjustStock: true, canViewReports: false },
};

export const defaultProducts = [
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

const defaultBundles = [
   { id: 1, name: "Writer's Starter Kit", products: ["Moleskine Classic A5", "Pilot G2 Pen (Black)"], price: 21.99, description: "Everything you need to start writing.", status: "Active" },
];

export function initializeSeedData() {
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
