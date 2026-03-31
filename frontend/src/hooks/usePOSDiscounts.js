import { useMemo } from "react";
import { useGetAllDiscounts } from "@/features/discount.api";

/**
 * Check if a discount is currently active based on date
 */
export function isDiscountActive(discount) {
  if (!discount) return false;
  if (discount.status !== "active") return false;

  const now = new Date();
  const today = now.toISOString().split("T")[0];

  // Check start date
  if (discount.startDate) {
    const start = new Date(discount.startDate).toISOString().split("T")[0];
    if (start > today) return false;
  }

  // Check end date
  if (discount.endDate) {
    const end = new Date(discount.endDate).toISOString().split("T")[0];
    if (end < today) return false;
  }

  // Check applicable days
  if (discount.applicableDays?.length > 0) {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const todayName = days[now.getDay()];
    if (!discount.applicableDays.includes(todayName)) return false;
  }

  // Check time restrictions
  if (discount.startTime && discount.endTime) {
    const currentTime = now.toTimeString().slice(0, 5); // "HH:mm"
    if (currentTime < discount.startTime || currentTime > discount.endTime) return false;
  }

  return true;
}

/**
 * Calculate discount amount for a specific cart item
 */
export function calculateItemDiscount(item, discount, product = null) {
  if (!isDiscountActive(discount)) return { amount: 0, type: null };

  const price = item.originalPrice || item.price || 0;
  const quantity = item.quantity || 1;

  // Check min purchase amount
  if (discount.minPurchaseAmount > 0) {
    const itemTotal = price * quantity;
    if (itemTotal < discount.minPurchaseAmount) return { amount: 0, type: null };
  }

  // Check min item price
  if (discount.minItemPrice && price < discount.minItemPrice) {
    return { amount: 0, type: null };
  }

  // Check max item price
  if (discount.maxItemPrice && price > discount.maxItemPrice) {
    return { amount: 0, type: null };
  }

  // Check min quantity
  if (discount.minQuantity && quantity < discount.minQuantity) {
    return { amount: 0, type: null };
  }

  let discountAmount = 0;

  switch (discount.amountType) {
    case "Percentage":
      discountAmount = price * (discount.amountValue / 100);
      break;
    case "Fixed":
      discountAmount = Math.min(discount.amountValue, price);
      break;
    case "Set Price":
      discountAmount = Math.max(0, price - discount.amountValue);
      break;
    default:
      if (discount.type === "Discount" && discount.amountValue) {
        // Default to percentage for standard discounts
        discountAmount = price * (discount.amountValue / 100);
      }
  }

  return {
    amount: Math.min(discountAmount, price),
    type: discount.amountType || "Percentage",
    name: discount.name,
    discountId: discount._id
  };
}

/**
 * Check if a discount applies to a specific item
 */
export function doesDiscountApplyToItem(item, discount, product = null) {
  if (!isDiscountActive(discount)) return false;

  // Coupon codes are not auto-applied
  if (discount.couponCode) return false;

  // BOGO and Mix & Match are handled separately
  if (discount.type === "BOGO" || discount.type === "Mix & Match") return false;

  const productId = item.productId || item.product?._id;
  const variantId = item.variantId;
  const categoryId = product?.category?._id || product?.category;
  const brandId = product?.brand?._id || product?.brand;

  // Check specific products
  if (discount.qualifyingProducts?.length > 0) {
    const hasProduct = discount.qualifyingProducts.some(
      p => (p._id || p) === productId
    );
    if (hasProduct) return true;
  }

  // Check qualifying variants
  if (discount.qualifyingVariants?.length > 0) {
    if (discount.qualifyingVariants.includes(variantId)) return true;
  }

  // Check categories
  if (discount.qualifyingCategories?.length > 0) {
    const hasCategory = discount.qualifyingCategories.some(
      c => (c._id || c) === categoryId
    );
    if (hasCategory) return true;
  }

  // Check brands
  if (discount.qualifyingBrands?.length > 0) {
    const hasBrand = discount.qualifyingBrands.some(
      b => (b._id || b) === brandId
    );
    if (hasBrand) return true;
  }

  // If no qualifiers are set, it's a global discount
  if (
    !discount.qualifyingProducts?.length &&
    !discount.qualifyingCategories?.length &&
    !discount.qualifyingBrands?.length &&
    !discount.qualifyingVariants?.length
  ) {
    return true;
  }

  return false;
}

/**
 * Find the best automatic discount for an item
 */
export function findBestAutomaticDiscount(item, discounts, product = null) {
  if (!discounts?.length) return null;

  let bestDiscount = null;
  let maxDiscountAmount = 0;

  for (const discount of discounts) {
    if (!doesDiscountApplyToItem(item, discount, product)) continue;

    const { amount } = calculateItemDiscount(item, discount, product);

    if (amount > maxDiscountAmount) {
      maxDiscountAmount = amount;
      bestDiscount = discount;
    }
  }

  return bestDiscount;
}

/**
 * Calculate BOGO discount for cart items
 */
export function calculateBOGODiscount(cartItems, discount) {
  if (discount.type !== "BOGO" || !isDiscountActive(discount)) return [];

  const applicableItems = cartItems.filter(item => {
    // Check if BOGO applies to this item
    return doesDiscountApplyToItem(item, { ...discount, type: "Discount" });
  });

  const discounts = [];

  for (const item of applicableItems) {
    const quantity = item.quantity;
    const buyQty = discount.buyQuantity || 1;
    const getQty = discount.getQuantity || 1;

    // Calculate how many free items
    const sets = Math.floor(quantity / (buyQty + getQty));
    const freeItems = sets * getQty;

    if (freeItems > 0) {
      const discountPerItem = (item.originalPrice * freeItems) / quantity;
      discounts.push({
        itemId: item.productId,
        variantId: item.variantId,
        amount: discountPerItem,
        name: `${discount.name} (BOGO)`,
        freeQuantity: freeItems,
        type: "BOGO"
      });
    }
  }

  return discounts;
}

/**
 * Hook to use discounts in POS
 */
export function usePOSDiscounts() {
  const { data: discountsData, isLoading } = useGetAllDiscounts({ status: "active" });
  const discounts = useMemo(() => discountsData?.data || [], [discountsData?.data]);

  const activeDiscounts = useMemo(() => {
    return discounts.filter(isDiscountActive);
  }, [discounts]);

  const automaticDiscounts = useMemo(() => {
    return activeDiscounts.filter(d => d.autoApply && !d.couponCode);
  }, [activeDiscounts]);

  const couponDiscounts = useMemo(() => {
    return activeDiscounts.filter(d => d.couponCode);
  }, [activeDiscounts]);

  /**
   * Get applicable discount for a cart item
   */
  const getApplicableDiscount = (item, product = null) => {
    return findBestAutomaticDiscount(item, automaticDiscounts, product);
  };

  /**
   * Calculate discount amount for an item
   */
  const calculateDiscount = (item, discount, product = null) => {
    return calculateItemDiscount(item, discount, product);
  };

  /**
   * Apply applicable discounts to cart items
   */
  const applyDiscountsToCart = (cart, products = []) => {
    return cart.map(item => {
      const product = products.find(p =>
        p._id === item.productId || p.id === item.productId
      );

      const discount = getApplicableDiscount(item, product);

      if (discount) {
        const { amount, name, type } = calculateDiscount(item, discount, product);
        return {
          ...item,
          autoDiscount: amount,
          autoDiscountName: name,
          autoDiscountType: type,
          autoDiscountId: discount._id,
          price: Math.max(0, item.originalPrice - amount)
        };
      }

      return item;
    });
  };

  /**
   * Validate and apply coupon code
   */
  const applyCoupon = (couponCode, cart, subtotal) => {
    const coupon = couponDiscounts.find(
      d => d.couponCode?.toLowerCase() === couponCode.toLowerCase()
    );

    if (!coupon) return { valid: false, message: "Invalid coupon code" };

    // Check min purchase
    if (subtotal < (coupon.minPurchaseAmount || 0)) {
      return {
        valid: false,
        message: `Minimum purchase of $${coupon.minPurchaseAmount} required`
      };
    }

    let discountAmount = 0;

    switch (coupon.amountType) {
      case "Percentage":
        discountAmount = subtotal * (coupon.amountValue / 100);
        break;
      case "Fixed":
        discountAmount = Math.min(coupon.amountValue, subtotal);
        break;
      case "Set Price":
        discountAmount = Math.max(0, subtotal - coupon.amountValue);
        break;
    }

    return {
      valid: true,
      discount: discountAmount,
      name: coupon.name,
      couponId: coupon._id
    };
  };

  return {
    discounts,
    activeDiscounts,
    automaticDiscounts,
    couponDiscounts,
    isLoading,
    getApplicableDiscount,
    calculateDiscount,
    applyDiscountsToCart,
    applyCoupon,
    isDiscountActive,
    doesDiscountApplyToItem
  };
}

export default usePOSDiscounts;
