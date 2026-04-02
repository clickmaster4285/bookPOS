// Billing utilities - now works with API data instead of localStorage
// These functions are designed to work with data fetched from the real database API

export function getActiveDiscounts(discounts = []) {
   const now = new Date().toISOString().split("T")[0];
   return discounts.filter((d) => {
      if (d.status !== "active") return false;
      if (d.startDate && d.startDate > now) return false;
      if (d.endDate && d.endDate < now) return false;
      return true;
   });
}

export function getProductDiscount(product, discounts = []) {
   let maxDiscount = 0;
   const activeDiscounts = getActiveDiscounts(discounts);

   for (const d of activeDiscounts) {
      if (d.couponCode) continue; // coupon discounts applied separately
      if (d.type === "BOGO") continue; // BOGO handled separately

      let applies = false;

      // Check if discount applies to this product
      if (d.qualifyingProducts?.includes(product._id)) applies = true;
      if (d.qualifyingProducts?.some(p => p._id === product._id)) applies = true;

      // Check if discount applies to product's category
      const productCategoryId = typeof product.category === 'object' ? product.category?._id : product.category;
      if (d.qualifyingCategories?.includes(productCategoryId)) applies = true;
      if (d.qualifyingCategories?.some(c => c._id === productCategoryId)) applies = true;

      // Check if discount applies to product's brand
      const productBrandId = typeof product.brand === 'object' ? product.brand?._id : product.brand;
      if (d.qualifyingBrands?.includes(productBrandId)) applies = true;
      if (d.qualifyingBrands?.some(b => b._id === productBrandId)) applies = true;

      // Global discounts (no specific qualifiers)
      if (!d.qualifyingProducts?.length && !d.qualifyingCategories?.length && !d.qualifyingBrands?.length) {
         applies = true;
      }

      if (applies) {
         let discountAmt = 0;
         const productPrice = product.variants?.[0]?.price || product.price || 0;

         if (d.amountType === "Percentage" || d.type === "Discount") {
            discountAmt = productPrice * (d.amountValue / 100);
         } else if (d.amountType === "Fixed") {
            discountAmt = d.amountValue;
         } else if (d.amountType === "Set Price") {
            discountAmt = Math.max(0, productPrice - d.amountValue);
         }
         maxDiscount = Math.max(maxDiscount, discountAmt);
      }
   }

   const productPrice = product.variants?.[0]?.price || product.price || 0;
   return Math.min(maxDiscount, productPrice);
}

/**
 * Apply coupon code to get discount
 * @param {string} couponCode - Coupon code to validate
 * @param {number} subtotal - Current subtotal
 * @param {Array} discounts - Array of discount objects from API
 * @returns {Object} - Result with valid flag, discount amount, and discount name
 */
export function applyCoupon(couponCode, subtotal, discounts = []) {
   if (!couponCode || !subtotal) return { valid: false, discount: 0 };

   const activeDiscounts = getActiveDiscounts(discounts);
   const coupon = activeDiscounts.find((d) =>
      d.couponCode?.toLowerCase() === couponCode.toLowerCase()
   );

   if (!coupon) return { valid: false, discount: 0 };

   let discount = 0;
   if (coupon.amountType === "Percentage") {
      discount = subtotal * (coupon.amountValue / 100);
   } else if (coupon.amountType === "Fixed") {
      discount = coupon.amountValue;
   } else if (coupon.amountType === "Set Price") {
      discount = Math.max(0, subtotal - coupon.amountValue);
   }

   return {
      valid: true,
      discount: Math.min(discount, subtotal),
      discountName: coupon.name
   };
}

/**
 * Calculate tax for an item
 * @param {number} price - Price of item
 * @param {number} taxRate - Tax rate percentage
 * @param {boolean} taxIncluded - Whether tax is included in price
 * @returns {Object} - Object with priceExclTax and taxAmount
 */
export function calculateItemTax(price, taxRate, taxIncluded) {
   if (taxRate === 0) return { priceExclTax: price, taxAmount: 0 };
   if (taxIncluded) {
      const priceExclTax = price / (1 + taxRate / 100);
      return { priceExclTax, taxAmount: price - priceExclTax };
   }
   return { priceExclTax: price, taxAmount: price * (taxRate / 100) };
}

/**
 * Calculate bill totals
 * @param {Array} items - Cart items with productId, quantity, itemDiscount
 * @param {number} cartDiscountPercent - Cart-level discount percentage
 * @param {number} cartDiscountFixed - Cart-level fixed discount amount
 * @param {string} couponCode - Optional coupon code
 * @param {Array} products - Array of product objects from API
 * @param {Array} discounts - Array of discount objects from API
 * @returns {Object} - Complete bill calculation
 */
export function calculateBill(
   items,
   cartDiscountPercent = 0,
   cartDiscountFixed = 0,
   couponCode,
   products = [],
   discounts = []
) {
   const activeDiscounts = getActiveDiscounts(discounts);

   const lineItems = items.map((item) => {
      const product = products.find((p) =>
         p._id === item.productId ||
         p.id === item.productId ||
         p._id === item.product?._id
      );
      if (!product) return null;

      const productPrice = item.price || product.variants?.[0]?.price || product.price || 0;
      const productDiscount = getProductDiscount(product, discounts);
      const priceAfterProductDiscount = Math.max(0, productPrice - productDiscount);
      const itemDiscount = item.itemDiscount || 0;
      const finalPrice = Math.max(0, priceAfterProductDiscount - itemDiscount);

      // Get variant tax rate if available
      const variant = product.variants?.find(v => v._id === item.variantId);
      const taxRate = variant?.taxRate ?? product.taxRate ?? product.tax ?? 0;
      const taxIncluded = variant?.taxIncluded ?? product.taxIncluded ?? false;

      const { taxAmount } = calculateItemTax(finalPrice, taxRate, taxIncluded);

      return {
         productId: product._id || product.id,
         name: product.productName || product.name,
         quantity: item.quantity,
         originalPrice: productPrice,
         productDiscount,
         itemDiscount,
         price: finalPrice,
         taxRate,
         taxIncluded,
         lineTotal: finalPrice * item.quantity,
         lineTax: taxAmount * item.quantity,
      };
   }).filter(Boolean);

   const subtotal = lineItems.reduce((s, i) => s + i.lineTotal, 0);
   const totalProductDiscount = lineItems.reduce((s, i) => s + i.productDiscount * i.quantity, 0);
   const totalItemDiscount = lineItems.reduce((s, i) => s + i.itemDiscount * i.quantity, 0);

   let cartDiscount = 0;
   if (cartDiscountPercent > 0) cartDiscount = subtotal * (cartDiscountPercent / 100);
   if (cartDiscountFixed > 0) cartDiscount += cartDiscountFixed;

   let couponDiscount = 0;
   if (couponCode) {
      const result = applyCoupon(couponCode, subtotal - cartDiscount, discounts);
      if (result.valid) couponDiscount = result.discount;
   }

   cartDiscount += couponDiscount;
   cartDiscount = Math.min(cartDiscount, subtotal);

   const totalTax = lineItems.reduce((s, i) => s + i.lineTax, 0);
   const total = subtotal - cartDiscount + totalTax;

   return {
      items: lineItems,
      subtotal,
      totalProductDiscount,
      totalItemDiscount,
      cartDiscount,
      totalTax,
      total,
      couponCode
   };
}
