export function getFromStorage<T>(key: string, defaultValue: T[] = []): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function saveToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function addToStorage<T extends { id: number | string }>(key: string, item: T): void {
  const data = getFromStorage<T>(key);
  data.push(item);
  saveToStorage(key, data);
}

export function updateInStorage<T extends { id: number | string }>(key: string, id: number | string, updates: Partial<T>): void {
  const data = getFromStorage<T>(key);
  const index = data.findIndex((item) => item.id === id);
  if (index !== -1) {
    data[index] = { ...data[index], ...updates };
    saveToStorage(key, data);
  }
}

export function deleteFromStorage<T extends { id: number | string }>(key: string, id: number | string): void {
  const data = getFromStorage<T>(key);
  saveToStorage(key, data.filter((item) => item.id !== id));
}

export function generateId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

export function generateStringId(prefix: string): string {
  const num = getFromStorage(prefix === "S" ? "pos_sales" : prefix === "R" ? "pos_returns" : "pos_purchase_orders").length + 1;
  return `${prefix}-${String(num).padStart(3, "0")}`;
}

// Storage keys
export const STORAGE_KEYS = {
  PRODUCTS: "pos_products",
  SUPPLIERS: "pos_suppliers",
  CUSTOMERS: "pos_customers",
  SALES: "pos_sales",
  RETURNS: "pos_returns",
  PURCHASE_ORDERS: "pos_purchase_orders",
  BUNDLES: "pos_bundles",
  HELD_BILLS: "pos_held_bills",
  DISCOUNTS: "pos_discounts",
  EMPLOYEES: "pos_employees",
  CATEGORIES: "pos_categories",
} as const;
