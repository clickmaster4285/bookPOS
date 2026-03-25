import { getFromStorage, STORAGE_KEYS } from "./storage";
import type { Product, Discount } from "./seedData";

export interface BillingLineItem {
  productId: number;
  name: string;
  quantity: number;
  originalPrice: number;
  productDiscount: number;
  itemDiscount: number;
  price: number;
  taxRate: number;
  taxIncluded: boolean;
  lineTotal: number;
  lineTax: number;
}

export interface BillingSummary {
  items: BillingLineItem[];
  subtotal: number;
  totalProductDiscount: number;
  totalItemDiscount: number;
  cartDiscount: number;
  totalTax: number;
  total: number;
  couponCode?: string;
}

export function getActiveDiscounts(): Discount[] {
  const discounts = getFromStorage<Discount>(STORAGE_KEYS.DISCOUNTS);
  const now = new Date().toISOString().split("T")[0];
  return discounts.filter((d) => {
    if (!d.isActive) return false;
    if (d.startDate && d.startDate > now) return false;
    if (d.endDate && d.endDate < now) return false;
    return true;
  });
}

export function getProductDiscount(product: Product, discounts: Discount[]): number {
  let maxDiscount = 0;

  for (const d of discounts) {
    if (d.couponCode) continue; // coupon discounts applied separately

    let applies = false;
    if (d.type === "product_specific" && d.applicableProducts?.includes(product.id)) applies = true;
    if (d.type === "category" && d.applicableCategories?.includes(product.category)) applies = true;
    if (d.type === "price_range") {
      if (d.minPrice !== undefined && product.sellPrice >= d.minPrice) {
        if (!d.maxPrice || product.sellPrice <= d.maxPrice) applies = true;
      }
    }
    if (d.type === "percentage" && !d.applicableProducts?.length && !d.applicableCategories?.length) applies = true;
    if (d.type === "fixed" && !d.applicableProducts?.length && !d.applicableCategories?.length) applies = true;

    if (applies) {
      let discountAmt = 0;
      if (d.type === "percentage" || d.type === "product_specific" || d.type === "category" || d.type === "price_range") {
        discountAmt = product.sellPrice * (d.value / 100);
      } else if (d.type === "fixed") {
        discountAmt = d.value;
      }
      maxDiscount = Math.max(maxDiscount, discountAmt);
    }
  }

  return Math.min(maxDiscount, product.sellPrice);
}

export function applyCoupon(couponCode: string, subtotal: number): { valid: boolean; discount: number; discountName?: string } {
  const discounts = getActiveDiscounts();
  const coupon = discounts.find((d) => d.couponCode?.toLowerCase() === couponCode.toLowerCase());
  if (!coupon) return { valid: false, discount: 0 };

  let discount = 0;
  if (coupon.type === "percentage") discount = subtotal * (coupon.value / 100);
  else if (coupon.type === "fixed") discount = coupon.value;

  return { valid: true, discount: Math.min(discount, subtotal), discountName: coupon.name };
}

export function calculateItemTax(price: number, taxRate: number, taxIncluded: boolean): { priceExclTax: number; taxAmount: number } {
  if (taxRate === 0) return { priceExclTax: price, taxAmount: 0 };
  if (taxIncluded) {
    const priceExclTax = price / (1 + taxRate / 100);
    return { priceExclTax, taxAmount: price - priceExclTax };
  }
  return { priceExclTax: price, taxAmount: price * (taxRate / 100) };
}

export function calculateBill(
  items: { productId: number; quantity: number; itemDiscount?: number }[],
  cartDiscountPercent: number = 0,
  cartDiscountFixed: number = 0,
  couponCode?: string,
): BillingSummary {
  const products = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS);
  const discounts = getActiveDiscounts();
  
  const lineItems: BillingLineItem[] = items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return null;

    const productDiscount = getProductDiscount(product, discounts);
    const priceAfterProductDiscount = product.sellPrice - productDiscount;
    const itemDiscount = item.itemDiscount || 0;
    const finalPrice = Math.max(0, priceAfterProductDiscount - itemDiscount);
    const taxRate = product.tax || 0;
    const taxIncluded = product.taxIncluded || false;
    const { taxAmount } = calculateItemTax(finalPrice, taxRate, taxIncluded);

    return {
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      originalPrice: product.sellPrice,
      productDiscount,
      itemDiscount,
      price: finalPrice,
      taxRate,
      taxIncluded,
      lineTotal: finalPrice * item.quantity,
      lineTax: taxAmount * item.quantity,
    };
  }).filter(Boolean) as BillingLineItem[];

  const subtotal = lineItems.reduce((s, i) => s + i.lineTotal, 0);
  const totalProductDiscount = lineItems.reduce((s, i) => s + i.productDiscount * i.quantity, 0);
  const totalItemDiscount = lineItems.reduce((s, i) => s + i.itemDiscount * i.quantity, 0);
  
  let cartDiscount = 0;
  if (cartDiscountPercent > 0) cartDiscount = subtotal * (cartDiscountPercent / 100);
  if (cartDiscountFixed > 0) cartDiscount += cartDiscountFixed;

  let couponDiscount = 0;
  if (couponCode) {
    const result = applyCoupon(couponCode, subtotal - cartDiscount);
    if (result.valid) couponDiscount = result.discount;
  }

  cartDiscount += couponDiscount;
  cartDiscount = Math.min(cartDiscount, subtotal);

  const totalTax = lineItems.reduce((s, i) => s + i.lineTax, 0);
  const total = subtotal - cartDiscount + totalTax;

  return { items: lineItems, subtotal, totalProductDiscount, totalItemDiscount, cartDiscount, totalTax, total, couponCode };
}
