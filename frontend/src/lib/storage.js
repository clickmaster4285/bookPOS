export function getFromStorage(key, defaultValue = []) {
   try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
   } catch {
      return defaultValue;
   }
}

export function saveToStorage(key, data) {
   localStorage.setItem(key, JSON.stringify(data));
}

export function addToStorage(key, item) {
   const data = getFromStorage(key);
   data.push(item);
   saveToStorage(key, data);
}

export function updateInStorage(key, id, updates) {
   const data = getFromStorage(key);
   const index = data.findIndex((item) => item.id === id);
   if (index !== -1) {
      data[index] = { ...data[index], ...updates };
      saveToStorage(key, data);
   }
}

export function deleteFromStorage(key, id) {
   const data = getFromStorage(key);
   saveToStorage(key, data.filter((item) => item.id !== id));
}

export function generateId() {
   return Date.now() + Math.floor(Math.random() * 1000);
}

export function generateStringId(prefix) {
   const keyMap = { S: "pos_sales", R: "pos_returns", PO: "pos_purchase_orders" };
   const num = getFromStorage(keyMap[prefix] || "pos_sales").length + 1;
   return `${prefix}-${String(num).padStart(3, "0")}`;
}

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
   STOCK_HISTORY: "pos_stock_history",
   ACTIVITY_LOG: "pos_activity_log",
};
