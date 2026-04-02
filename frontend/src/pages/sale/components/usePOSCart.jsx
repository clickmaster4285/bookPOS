import { useState, useCallback, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";

export const usePOSCart = (settings, automaticDiscounts, applyCoupon) => {
  const [cart, setCart] = useState([]);
  const [cartDiscountPercent, setCartDiscountPercent] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [heldBills, setHeldBills] = useState([]);

  // Load held bills on mount
  useEffect(() => {
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS) || []);
  }, []);

  const calculateDiscountAmount = useCallback((price, quantity, discount) => {
    if (!discount) return 0;
    if (discount.minPurchaseAmount > 0) {
      const itemTotal = price * quantity;
      if (itemTotal < discount.minPurchaseAmount) return 0;
    }
    if (discount.minQuantity && quantity < discount.minQuantity) return 0;

    let discountAmount = 0;
    switch (discount.amountType) {
      case "Percentage": discountAmount = price * (discount.amountValue / 100); break;
      case "Fixed": discountAmount = Math.min(discount.amountValue, price); break;
      case "Set Price": discountAmount = Math.max(0, price - discount.amountValue); break;
      default: if (discount.amountValue) discountAmount = price * (discount.amountValue / 100);
    }
    return Math.min(discountAmount, price);
  }, []);

  const findApplicableDiscount = useCallback((product, variant) => {
    if (!automaticDiscounts?.length) return null;

    const productId = product._id || product.id;
    const categoryId = typeof product.category === 'object' ? product.category?._id : product.category;
    const brandId = typeof product.brand === 'object' ? product.brand?._id : product.brand;

    for (const discount of automaticDiscounts) {
      if (discount.couponCode) continue;
      if (discount.type === "BOGO") continue;

      let applies = false;
      if (discount.qualifyingProducts?.length > 0) {
        const hasProduct = discount.qualifyingProducts.some(p => (p._id || p) === productId);
        if (hasProduct) applies = true;
      }
      if (!applies && discount.qualifyingCategories?.length > 0) {
        const hasCategory = discount.qualifyingCategories.some(c => (c._id || c) === categoryId);
        if (hasCategory) applies = true;
      }
      if (!applies && discount.qualifyingBrands?.length > 0) {
        const hasBrand = discount.qualifyingBrands.some(b => (b._id || b) === brandId);
        if (hasBrand) applies = true;
      }
      if (!applies && !discount.qualifyingProducts?.length && !discount.qualifyingCategories?.length && !discount.qualifyingBrands?.length) {
        applies = true;
      }

      if (applies) return discount;
    }
    return null;
  }, [automaticDiscounts]);

  const addToCart = useCallback((product, variantId = null, initialQty = 1, search = "", setPickingProduct, setVariantPickerOpen, setSearch) => {
    if (!product) {
      toast.error("Product not found");
      return;
    }

    const scanMatch = !variantId && search && product.variants?.find(v =>
      v.barcode?.toLowerCase() === search.toLowerCase() ||
      v.sku?.toLowerCase() === search.toLowerCase()
    );

    if (!variantId && product.variants?.length > 1 && !scanMatch) {
      if (setPickingProduct && setVariantPickerOpen) {
        setPickingProduct(product);
        setVariantPickerOpen(true);
      }
      return;
    }

    let variant = scanMatch;
    if (variantId) {
      variant = product.variants?.find(v => (v._id || v.id) === variantId);
    } else if (search && !variant) {
      variant = product.variants?.find(v =>
        v.barcode?.toLowerCase() === search.toLowerCase() ||
        v.sku?.toLowerCase() === search.toLowerCase()
      );
    }

    if (!variant) variant = product.variants?.[0];

    if (!variant) {
      toast.error(`No variants found for ${product.productName || 'product'}`);
      return;
    }

    const taxRate = product.taxRate || settings?.taxPercentage || 0;
    const isOutOfStock = variant?.stock === 0 && !settings?.allowNegativeStock;
    const variantIdStr = variant._id || variant.id;
    const productIdStr = product._id || product.id;
    const originalUnitPrice = variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0;
    
    const taxAmountPerUnit = originalUnitPrice * (taxRate / 100);
    const priceWithTax = originalUnitPrice + taxAmountPerUnit;

    const applicableDiscount = findApplicableDiscount(product, variant);
    const autoDiscount = applicableDiscount ? calculateDiscountAmount(originalUnitPrice, initialQty, applicableDiscount) : 0;
    const finalPrice = Math.max(0, priceWithTax - autoDiscount);

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productIdStr && i.variantId === variantIdStr);
      if (existing) {
        const newQty = existing.quantity + initialQty;
        const hasStockError = newQty > variant.stock && !settings?.allowNegativeStock;
        
        if (hasStockError) {
          toast.error(`Stock limit reached for ${product.productName}`);
        }

        const newAutoDiscount = applicableDiscount ? calculateDiscountAmount(originalUnitPrice, newQty, applicableDiscount) : 0;
        return prev.map((i) => (i.productId === productIdStr && i.variantId === variantIdStr
          ? {
            ...i,
            quantity: newQty,
            autoDiscount: newAutoDiscount,
            price: Math.max(0, i.priceWithTax - newAutoDiscount - i.itemDiscount),
            stockError: hasStockError
          }
          : i));
      }

      const attrStr = variant.attributes?.map(a => `${a.value}`).join(", ");
      const displayName = attrStr ? `${product.productName} (${attrStr})` : product.productName;

      const newItem = {
        productId: productIdStr,
        variantId: variantIdStr,
        name: displayName,
        originalPrice: originalUnitPrice,
        priceWithTax: priceWithTax,
        price: finalPrice,
        autoDiscount: autoDiscount,
        autoDiscountName: applicableDiscount?.name,
        autoDiscountId: applicableDiscount?._id,
        itemDiscount: 0,
        quantity: initialQty,
        image: variant.images?.[0] || product.image,
        stock: variant.stock,
        taxRate: taxRate,
        taxAmount: taxAmountPerUnit,
        category: product.category,
        brand: product.brand,
        stockError: isOutOfStock
      };

      return [...prev, newItem];
    });

    if (search && (variant.barcode?.toLowerCase() === search.toLowerCase() || variant.sku?.toLowerCase() === search.toLowerCase())) {
      if (setSearch) setSearch("");
    }
  }, [settings, findApplicableDiscount, calculateDiscountAmount]);

  const addBundleToCart = useCallback((bundle) => {
    toast.success(`Exploding bundle: ${bundle.name}`);
    let itemsAdded = 0;
    let lowStockItems = [];

    bundle.items.forEach(item => {
      const product = item.product;
      if (!product) return;

      const variantId = item.variantId;
      const quantity = item.quantity;

      const variant = product.variants?.find(v => (v._id || v.id) === variantId);
      if (variant && variant.stock < quantity && !settings?.allowNegativeStock) {
        lowStockItems.push(product.productName);
      }

      addToCart(product, variantId, quantity);
      itemsAdded++;
    });

    if (lowStockItems.length > 0) {
      toast.warning(
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-bold"><AlertTriangle className="h-4 w-4" /> Stock Warning</div>
          <div className="text-[12px]">Insufficient stock for: {lowStockItems.join(", ")}</div>
        </div>,
        { duration: 5000 }
      );
    }
  }, [addToCart, settings]);

  const updateQty = (id, variantId, delta) => {
    setCart((prev) => prev.map((i) => {
      if (i.productId !== id || i.variantId !== variantId) return i;
      const newQty = Math.max(1, i.quantity + delta);
      const hasStockError = newQty > i.stock && !settings?.allowNegativeStock;
      
      const originalUnitPrice = i.originalPrice;
      const applicableDiscount = automaticDiscounts?.find(d => d._id === i.autoDiscountId);
      const newAutoDiscount = applicableDiscount ? calculateDiscountAmount(originalUnitPrice, newQty, applicableDiscount) : i.autoDiscount;

      return { 
        ...i, 
        quantity: newQty, 
        autoDiscount: newAutoDiscount,
        price: Math.max(0, i.priceWithTax - newAutoDiscount - i.itemDiscount),
        stockError: hasStockError
      };
    }));
  };

  const setItemDiscount = (id, variantId, discount) => {
    setCart((prev) => prev.map((i) => {
      if (i.productId !== id || i.variantId !== variantId) return i;
      const d = Math.min(discount, i.priceWithTax);
      return { ...i, itemDiscount: d, price: Math.max(0, i.priceWithTax - i.autoDiscount - d) };
    }));
  };

  const removeItem = (id, variantId) => setCart((prev) => prev.filter((i) => !(i.productId === id && i.variantId === variantId)));

  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.originalPrice * i.quantity, 0), [cart]);
  const autoDiscountsTotal = useMemo(() => cart.reduce((sum, i) => sum + (i.autoDiscount || 0) * i.quantity, 0), [cart]);
  const itemDiscountsTotal = useMemo(() => cart.reduce((sum, i) => sum + i.itemDiscount * i.quantity, 0), [cart]);
  const cartDiscPct = parseFloat(cartDiscountPercent) || 0;
  const globalDiscountAmt = (subtotal - autoDiscountsTotal - itemDiscountsTotal) * (cartDiscPct / 100);
  const couponDiscount = appliedCoupon?.discount || 0;
  const totalDiscount = autoDiscountsTotal + itemDiscountsTotal + globalDiscountAmt + couponDiscount;
  const taxTotal = useMemo(() => cart.reduce((sum, i) => sum + (i.taxAmount * i.quantity), 0), [cart]);
  const total = useMemo(() => (subtotal + taxTotal) - totalDiscount, [subtotal, totalDiscount, taxTotal]);

  const resetCart = () => {
    setCart([]);
    setCartDiscountPercent("");
    setAppliedCoupon(null);
  };

  const holdBill = (selectedCustomer, setHoldOpen) => {
    if (!selectedCustomer) return toast.error("A customer must be selected to hold a sale session.");
    const bill = { 
      id: Date.now(), 
      customerName: `${selectedCustomer.firstName} ${selectedCustomer.lastName}`, 
      customerId: selectedCustomer._id, 
      items: [...cart], 
      subtotal, 
      total, 
      date: new Date().toLocaleString() 
    };
    addToStorage(STORAGE_KEYS.HELD_BILLS, bill);
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS));
    resetCart();
    if (setHoldOpen) setHoldOpen(false);
    toast.success(`Session held for ${bill.customerName}`);
  };

  const loadHeldBill = (bill, setLoadHeldOpen) => {
    setCart(bill.items);
    const updated = getFromStorage(STORAGE_KEYS.HELD_BILLS).filter((b) => b.id !== bill.id);
    saveToStorage(STORAGE_KEYS.HELD_BILLS, updated);
    setHeldBills(updated);
    if (setLoadHeldOpen) setLoadHeldOpen(false);
    toast.success("Loaded held bill");
  };

  const handleApplyCoupon = (couponCode, setCouponCode) => {
    if (!couponCode.trim()) return toast.error("Please enter a coupon code");
    const result = applyCoupon(couponCode.trim(), cart, subtotal);
    if (result.valid) {
      setAppliedCoupon(result);
      toast.success(`Coupon "${result.name}" applied!`);
      if (setCouponCode) setCouponCode("");
    } else toast.error(result.message || "Invalid coupon");
  };

  return {
    cart, setCart,
    cartDiscountPercent, setCartDiscountPercent,
    appliedCoupon, setAppliedCoupon,
    heldBills, setHeldBills,
    addToCart,
    addBundleToCart,
    updateQty,
    setItemDiscount,
    removeItem,
    subtotal,
    autoDiscountsTotal,
    itemDiscountsTotal,
    globalDiscountAmt,
    couponDiscount,
    taxTotal,
    total,
    resetCart,
    holdBill,
    loadHeldBill,
    handleApplyCoupon
  };
};
