import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateSale } from "@/features/sale.api";
import { useGetAllProducts } from "@/features/product.api";
import { useGetAllCategories } from "@/features/category.api";
import { useSettings } from "@/hooks/useSettings";
import useAuth from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { usePOSDiscounts } from "@/hooks/usePOSDiscounts";
import { toast } from "sonner";
import { Banknote, CreditCard, Wallet, Calculator, Printer, Pause, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import FormField from "@/components/FormField";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";
import { logActivity } from "@/lib/activityLog";
import ProductGallery from "./components/ProductGallery";
import CartSidebar from "./components/CartSidebar";
import CustomerModal from "./components/CustomerModal";

const POS = () => {
  const { formatCurrency, companyInfo, logoUrl, receipt, settings } = useSettings();
  const { user } = useAuth();
  const { applyDiscountsToCart, applyCoupon, activeDiscounts, automaticDiscounts } = usePOSDiscounts();

  // State
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [activeCategory, setActiveCategory] = useState("All");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [loadHeldOpen, setLoadHeldOpen] = useState(false);
  const [heldBills, setHeldBills] = useState([]);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [cartDiscountPercent, setCartDiscountPercent] = useState("");

  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Customer State
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  // Variant Picker State
  const [variantPickerOpen, setVariantPickerOpen] = useState(false);
  const [pickingProduct, setPickingProduct] = useState(null);

  // API data
  const { data: productsData, isLoading: productsLoading } = useGetAllProducts({
    isActive: true,
    search: debouncedSearch,
    limit: 100
  });
  const products = useMemo(() => productsData?.data || [], [productsData?.data]);

  const { data: categoriesData } = useGetAllCategories();
  const categoriesList = useMemo(() => categoriesData?.data || [], [categoriesData?.data]);
  const categories = useMemo(() => ["All", ...categoriesList.map(c => c.name)], [categoriesList]);

  const createSaleMutation = useCreateSale();

  // Cash payment state
  const [cashReceived, setCashReceived] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);

  // Loading state for sale mutation
  const isSaleProcessing = createSaleMutation.isPending;

  // Load held bills from localStorage on mount
  useEffect(() => {
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS) || []);
  }, []);

  // Filter products locally for immediate feedback
  const filtered = useMemo(() => products.filter((p) => {
    const categoryMatch = activeCategory === "All" || p.category?.name === activeCategory;
    const searchMatch = p.productName?.toLowerCase().includes(search.toLowerCase()) ||
      p.variants?.some(v => v.barcode?.toLowerCase().includes(search.toLowerCase()) || v.sku?.toLowerCase().includes(search.toLowerCase()));
    return categoryMatch && searchMatch;
  }), [products, activeCategory, search]);

  /**
   * Find applicable automatic discount for a product
   */
  const findApplicableDiscount = useCallback((product, variant) => {
    if (!automaticDiscounts?.length) return null;

    const productId = product._id || product.id;
    const variantId = variant._id || variant.id;
    const categoryId = typeof product.category === 'object' ? product.category?._id : product.category;
    const brandId = typeof product.brand === 'object' ? product.brand?._id : product.brand;

    for (const discount of automaticDiscounts) {
      // Skip coupon-only discounts
      if (discount.couponCode) continue;
      // Skip BOGO (handled separately)
      if (discount.type === "BOGO") continue;

      let applies = false;

      // Check specific products
      if (discount.qualifyingProducts?.length > 0) {
        const hasProduct = discount.qualifyingProducts.some(
          p => (p._id || p) === productId
        );
        if (hasProduct) applies = true;
      }

      // Check categories
      if (!applies && discount.qualifyingCategories?.length > 0) {
        const hasCategory = discount.qualifyingCategories.some(
          c => (c._id || c) === categoryId
        );
        if (hasCategory) applies = true;
      }

      // Check brands
      if (!applies && discount.qualifyingBrands?.length > 0) {
        const hasBrand = discount.qualifyingBrands.some(
          b => (b._id || b) === brandId
        );
        if (hasBrand) applies = true;
      }

      // Global discount (no qualifiers)
      if (!applies &&
        !discount.qualifyingProducts?.length &&
        !discount.qualifyingCategories?.length &&
        !discount.qualifyingBrands?.length
      ) {
        applies = true;
      }

      if (applies) {
        return discount;
      }
    }

    return null;
  }, [automaticDiscounts]);

  /**
   * Calculate discount amount for an item
   */
  const calculateDiscountAmount = useCallback((price, quantity, discount) => {
    if (!discount) return 0;

    // Check min purchase amount
    if (discount.minPurchaseAmount > 0) {
      const itemTotal = price * quantity;
      if (itemTotal < discount.minPurchaseAmount) return 0;
    }

    // Check min quantity
    if (discount.minQuantity && quantity < discount.minQuantity) {
      return 0;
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
        // Default percentage for standard discounts
        if (discount.amountValue) {
          discountAmount = price * (discount.amountValue / 100);
        }
    }

    return Math.min(discountAmount, price);
  }, []);

  const addToCart = useCallback((product, variantId = null) => {
    const scanMatch = !variantId && search && product.variants?.find(v =>
      v.barcode?.toLowerCase() === search.toLowerCase() ||
      v.sku?.toLowerCase() === search.toLowerCase()
    );

    if (!variantId && product.variants?.length > 1 && !scanMatch) {
      setPickingProduct(product);
      setVariantPickerOpen(true);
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
    if (!variant || (variant.stock === 0 && !settings?.allowNegativeStock)) {
      if (variant?.stock === 0) toast.error("Out of stock");
      return;
    }

    const price = variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0;
    const variantIdStr = variant._id || variant.id;
    const productIdStr = product._id || product.id;

    // Find applicable automatic discount
    const applicableDiscount = findApplicableDiscount(product, variant);
    const autoDiscount = applicableDiscount
      ? calculateDiscountAmount(price, 1, applicableDiscount)
      : 0;

    const finalPrice = Math.max(0, price - autoDiscount);

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productIdStr && i.variantId === variantIdStr);
      if (existing) {
        if (existing.quantity >= variant.stock && !settings?.allowNegativeStock) {
          toast.error("Stock limit reached");
          return prev;
        }
        // Recalculate discount for new quantity
        const newQty = existing.quantity + 1;
        const newAutoDiscount = applicableDiscount
          ? calculateDiscountAmount(price, newQty, applicableDiscount)
          : 0;

        return prev.map((i) => (i.productId === productIdStr && i.variantId === variantIdStr
          ? {
              ...i,
              quantity: newQty,
              autoDiscount: newAutoDiscount,
              price: Math.max(0, i.originalPrice - newAutoDiscount)
            }
          : i));
      }

      const attrStr = variant.attributes?.map(a => `${a.value}`).join(", ");
      const displayName = attrStr ? `${product.productName} (${attrStr})` : product.productName;

      const newItem = {
        productId: productIdStr,
        variantId: variantIdStr,
        name: displayName,
        originalPrice: price,
        price: finalPrice,
        autoDiscount: autoDiscount,
        autoDiscountName: applicableDiscount?.name,
        autoDiscountId: applicableDiscount?._id,
        itemDiscount: 0,
        quantity: 1,
        image: variant.images?.[0] || product.image,
        stock: variant.stock,
        taxRate: product.taxRate || 0,
        category: product.category,
        brand: product.brand,
      };

      // Show toast if discount applied
      if (autoDiscount > 0) {
        toast.success(
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4" />
            <span>Discount applied: {applicableDiscount.name} (-{formatCurrency(autoDiscount)})</span>
          </div>,
          { duration: 2000 }
        );
      }

      return [...prev, newItem];
    });

    setVariantPickerOpen(false);
    setPickingProduct(null);

    if (search && (variant.barcode?.toLowerCase() === search.toLowerCase() || variant.sku?.toLowerCase() === search.toLowerCase())) {
      setSearch("");
    }
  }, [search, settings, automaticDiscounts, findApplicableDiscount, calculateDiscountAmount, formatCurrency]);

  const updateQty = (id, variantId, delta) => {
    setCart((prev) => prev.map((i) => {
      if (i.productId === id && i.variantId === variantId) {
        const newQty = Math.max(1, i.quantity + delta);
        if (delta > 0 && newQty > i.stock && !settings?.allowNegativeStock) {
          toast.error("Stock limit reached");
          return i;
        }

        // Recalculate auto discount for new quantity
        const product = products.find(p => p._id === id || p.id === id);
        const discount = activeDiscounts.find(d => d._id === i.autoDiscountId);

        let newAutoDiscount = 0;
        if (discount && product) {
          newAutoDiscount = calculateDiscountAmount(i.originalPrice, newQty, discount);
        }

        return {
          ...i,
          quantity: newQty,
          autoDiscount: newAutoDiscount,
          price: Math.max(0, i.originalPrice - newAutoDiscount - i.itemDiscount)
        };
      }
      return i;
    }));
  };

  const setItemDiscount = (id, variantId, discount) => {
    setCart((prev) => prev.map((i) => {
      if (i.productId !== id || i.variantId !== variantId) return i;
      const d = Math.min(discount, i.originalPrice);
      return { ...i, itemDiscount: d, price: Math.max(0, i.originalPrice - i.autoDiscount - d) };
    }));
  };

  const removeItem = (id, variantId) => setCart((prev) => prev.filter((i) => !(i.productId === id && i.variantId === variantId)));

  // Coupon handling
  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    const result = applyCoupon(couponCode.trim(), cart, subtotal);

    if (result.valid) {
      setAppliedCoupon(result);
      toast.success(`Coupon "${result.name}" applied! Discount: ${formatCurrency(result.discount)}`);
      setCouponCode("");
    } else {
      toast.error(result.message || "Invalid coupon");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    toast.success("Coupon removed");
  };

  // Calculations
  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.originalPrice * i.quantity, 0), [cart]);
  const autoDiscountsTotal = useMemo(() => cart.reduce((sum, i) => sum + (i.autoDiscount || 0) * i.quantity, 0), [cart]);
  const itemDiscountsTotal = useMemo(() => cart.reduce((sum, i) => sum + i.itemDiscount * i.quantity, 0), [cart]);
  const cartDiscPct = parseFloat(cartDiscountPercent) || 0;
  const globalDiscountAmt = (subtotal - autoDiscountsTotal - itemDiscountsTotal) * (cartDiscPct / 100);
  const couponDiscount = appliedCoupon?.discount || 0;
  const totalDiscount = autoDiscountsTotal + itemDiscountsTotal + globalDiscountAmt + couponDiscount;
  const taxableAmount = subtotal - autoDiscountsTotal - itemDiscountsTotal - globalDiscountAmt;
  const taxTotal = useMemo(() => cart.reduce((sum, i) => sum + (i.price * i.quantity * (i.taxRate / 100)), 0), [cart]);
  const total = useMemo(() => subtotal - totalDiscount + taxTotal, [subtotal, totalDiscount, taxTotal]);

  const quickAmounts = [5, 10, 20, 50, 100, 500, 1000];
  const changeAmount = cashReceived ? (parseFloat(cashReceived) - total).toFixed(2) : "0.00";

  const completeSale = async (paymentMethod) => {
    if (paymentMethod === "Cash" && parseFloat(cashReceived) < total) {
      toast.error("Insufficient Cash Received");
      return;
    }

    const saleData = {
      items: cart.map((i) => ({
        product: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
        manualDiscountPercent: i.itemDiscount > 0 ? (i.itemDiscount / i.originalPrice) * 100 : 0,
        autoDiscountId: i.autoDiscountId,
      })),
      globalDiscountPercent: parseFloat(cartDiscountPercent) || 0,
      couponCode: appliedCoupon?.couponId,
      paymentMethod: paymentMethod === "Cash" ? "CASH" : (paymentMethod === "Card" ? "CARD" : "OTHER"),
      customer: selectedCustomer?._id || null,
      customerName: selectedCustomer ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}` : 'Walk-in',
      amountReceived: paymentMethod === "Cash" ? parseFloat(cashReceived) || 0 : total,
    };

    try {
      const response = await createSaleMutation.mutateAsync(saleData);
      const sale = response.data;
      setLastSale({
        id: sale.billNumber,
        date: new Date(sale.createdAt).toLocaleString(),
        customer: sale.customerName || 'Walk-in',
        items: sale.items.map(i => ({
          name: i.productName,
          quantity: i.quantity,
          originalPrice: i.originalUnitPrice,
          subtotal: i.subtotal,
        })),
        subtotal: sale.subtotal,
        tax: sale.totalTax,
        discount: sale.globalDiscountAmount + sale.items.reduce((s, i) => s + i.discountAmount, 0),
        total: sale.finalAmount,
        payment: sale.paymentMethod,
        amountReceived: sale.amountReceived,
        changeAmount: sale.changeAmount,
      });

      logActivity("Sale Created", "billing", `${sale.billNumber} — ${formatCurrency(sale.finalAmount)}`, `${user?.firstName} ${user?.lastName}`, user?._id);
      setPaymentOpen(false);
      setCart([]);
      setCartDiscountPercent("");
      setCashReceived("");
      setSelectedPaymentMethod(null);
      setAppliedCoupon(null);
      setCouponCode("");
      setReceiptOpen(true);
      setSelectedCustomer(null);
      toast.success(`Sale Completed: ${sale.billNumber}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to complete sale");
    }
  };

  const handlePaymentMethodClick = (method) => {
    if (method === "Cash") setSelectedPaymentMethod("Cash");
    else completeSale(method);
  };

  const holdBill = () => {
    if (!selectedCustomer) {
      toast.error("A customer must be selected to hold a sale session.");
      return;
    }
    const bill = {
      id: Date.now(),
      customerName: `${selectedCustomer.firstName} ${selectedCustomer.lastName}`,
      customerId: selectedCustomer._id,
      items: [...cart],
      subtotal,
      total,
      date: new Date().toLocaleString(),
    };
    addToStorage(STORAGE_KEYS.HELD_BILLS, bill);
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS));
    setCart([]);
    setHoldOpen(false);
    setSelectedCustomer(null);
    setAppliedCoupon(null);
    toast.success(`Session held for ${bill.customerName}`);
  };

  const loadHeldBill = (bill) => {
    setCart(bill.items);
    const updated = getFromStorage(STORAGE_KEYS.HELD_BILLS).filter((b) => b.id !== bill.id);
    saveToStorage(STORAGE_KEYS.HELD_BILLS, updated);
    setHeldBills(updated);
    setLoadHeldOpen(false);
    toast.success("Loaded held bill");
  };

  const printReceipt = () => {
    const printWindow = window.open("");
    if (!printWindow || !lastSale)
      return;

    const itemsHtml = lastSale.items.map((i) => `
      <div class="item-row">
        <div class="item-name">${i.name}</div>
        <div class="item-details">
          <span>${i.quantity} x ${formatCurrency(i.originalPrice)}</span>
          <span>${formatCurrency(i.subtotal)}</span>
        </div>
      </div>
    `).join("");

    printWindow.document.write(`
      <html>
      <head>
        <title>Receipt - ${lastSale.id}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          @page { size: 80mm auto; margin: 0; }
          * { box-sizing: border-box; }
          html, body {
            font-family: 'Courier New', Courier, monospace;
            font-size: 12px;
            line-height: 1.4;
            width: 80mm;
            max-width: 80mm;
            min-width: 80mm;
            margin: 0;
            padding: 3mm;
            color: #000;
            overflow: hidden;
          }
          .center { text-align: center; }
          .logo { max-width: 60px; margin-bottom: 5px; }
          .company-name { font-size: 16px; font-weight: bold; text-transform: uppercase; margin: 3px 0; }
          .company-info { font-size: 10px; margin-bottom: 3px; }
          .divider { border-top: 1px dashed #000; margin: 8px 0; }
          .bold { font-weight: bold; }
          .text-right { text-align: right; }
          .text-success { color: #000; font-style: italic; }
          .text-muted { font-size: 10px; }

          .info-row { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 2px; }

          .item-row { margin-bottom: 6px; }
          .item-name { font-weight: bold; text-transform: uppercase; }
          .item-details { display: flex; justify-content: space-between; padding-left: 0; }
          .item-extra { font-size: 10px; padding-left: 0; }

          .summary-row { display: flex; justify-content: space-between; margin-bottom: 2px; }
          .total-row { display: flex; justify-content: space-between; font-size: 15px; font-weight: bold; margin-top: 5px; padding-top: 5px; border-top: 1px solid #000; }

          .footer { margin-top: 15px; font-size: 11px; page-break-inside: avoid; }
          .thanks { font-size: 13px; font-weight: bold; margin-top: 8px; }

          @media print {
            html, body { width: 80mm; max-width: 80mm; min-width: 80mm; padding: 3mm; overflow: hidden; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="center">
          ${logoUrl ? `<img src="${logoUrl}" class="logo" />` : `<div style="font-size: 24px; margin-bottom: 8px;">🏪</div>`}
         <div class="company-name">${companyInfo?.name || 'BookStore POS'}</div>
         ${companyInfo?.address ? `<div class="company-info">${companyInfo.address}</div>` : ""}
         ${companyInfo?.phone ? `<div class="company-info">Tel: ${companyInfo.phone}</div>` : ""}
        </div>

        <div class="divider"></div>

        <div class="info-row"><span>Bill No:</span><span class="bold">${lastSale.id}</span></div>
        <div class="info-row"><span>Date:</span><span>${lastSale.date}</span></div>
        <div class="info-row"><span>Cashier:</span><span>${user?.firstName} ${user?.lastName}</span></div>
        <div class="info-row"><span>Customer:</span><span>${lastSale.customer}</span></div>

        <div class="divider"></div>
        <div class="bold" style="margin-bottom: 5px;">ITEMS</div>

        ${itemsHtml}

        <div class="divider"></div>

        <div class="summary-row"><span>Subtotal</span><span>${formatCurrency(lastSale.subtotal)}</span></div>
        ${lastSale.discount > 0 ? `<div class="summary-row"><span>Total Discount</span><span>-${formatCurrency(lastSale.discount)}</span></div>` : ""}
        <div class="summary-row"><span>Total Tax</span><span>${formatCurrency(lastSale.tax)}</span></div>

        <div class="total-row">
          <span>TOTAL</span>
          <span>${formatCurrency(lastSale.total)}</span>
        </div>

        <div class="divider"></div>
        <div class="info-row"><span>Payment Method:</span><span class="bold">${lastSale.payment}</span></div>
        ${lastSale.payment === 'CASH' && lastSale.amountReceived > 0 ? `
        <div class="info-row"><span>Amount Received:</span><span class="bold">${formatCurrency(lastSale.amountReceived)}</span></div>
        <div class="info-row"><span>Change Due:</span><span class="bold">${formatCurrency(lastSale.changeAmount)}</span></div>
        ` : ''}

        <div class="footer center">
          <div class="thanks">${receipt.footerMessage || 'THANK YOU FOR YOUR VISIT!'}</div>
          ${receipt.terms ? `<p style="font-size: 9px; margin-top: 5px; font-style: italic;">${receipt.terms}</p>` : ''}
          <div class="divider"></div>
          <p style="font-size: 9px;">Powered by ${companyInfo?.name || 'BookStore POS'}</p>
        </div>

        <script>
          window.onload = () => {
            setTimeout(() => {
              window.print();
              window.addEventListener('afterprint', () => {
                window.close();
              });
            }, 300);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ' && cart.length > 0 && !e.target.closest('input') && !e.target.closest('button')) {
        e.preventDefault();
        setPaymentOpen(true);
      }
      if (e.key === 'Escape') {
        setPaymentOpen(false);
        setHoldOpen(false);
        setLoadHeldOpen(false);
        setReceiptOpen(false);
        setVariantPickerOpen(false);
        setSelectedPaymentMethod(null);
        setCashReceived("");
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-7rem)]">
      {/* Header Area */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Checkout Terminal</h1>
          <p className="text-slate-400 text-sm font-medium">Create and manage your bookstore sales sessions</p>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        <ProductGallery
          products={filtered}
          isLoading={productsLoading}
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          search={search}
          onSearchChange={setSearch}
          onAddToCart={addToCart}
          onLoadHeld={() => setLoadHeldOpen(true)}
          formatCurrency={formatCurrency}
          activeDiscounts={automaticDiscounts}
        />

        <CartSidebar
          cart={cart}
          subtotal={subtotal}
          autoDiscountsTotal={autoDiscountsTotal}
          itemDiscountsTotal={itemDiscountsTotal}
          globalDiscountAmt={globalDiscountAmt}
          couponDiscount={couponDiscount}
          appliedCoupon={appliedCoupon}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          handleApplyCoupon={handleApplyCoupon}
          removeCoupon={removeCoupon}
          taxTotal={taxTotal}
          total={total}
          formatCurrency={formatCurrency}
          updateQty={updateQty}
          removeItem={removeItem}
          setItemDiscount={setItemDiscount}
          cartDiscountPercent={cartDiscountPercent}
          setCartDiscountPercent={setCartDiscountPercent}
          selectedCustomer={selectedCustomer}
          setSelectedCustomer={setSelectedCustomer}
          setIsCustomerModalOpen={setIsCustomerModalOpen}
          setPaymentOpen={setPaymentOpen}
          setHoldOpen={setHoldOpen}
          setCart={setCart}
          isSaleProcessing={isSaleProcessing}
        />
      </div>

      {/* Modals and Dialogs */}
      <Dialog open={variantPickerOpen} onOpenChange={setVariantPickerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Pick Option: {pickingProduct?.productName}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 gap-2 py-4">
            {pickingProduct?.variants?.map((v) => (
              <button
                key={v._id || v.id}
                onClick={() => addToCart(pickingProduct, v._id || v.id)}
                disabled={v.stock === 0 && !settings?.allowNegativeStock}
                className="flex items-center justify-between p-4 border rounded-xl hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                <div className="text-left">
                  <p className="text-[14px] font-bold text-slate-700">{v.attributes?.map(a => a.value).join(" | ") || 'Standard'}</p>
                  <p className="text-[12px] text-slate-400">SKU: {v.sku} | Stock: {v.stock}</p>
                </div>
                <p className="text-[15px] font-black text-primary">{formatCurrency(v.priceHistory?.[v.priceHistory?.length - 1]?.sellingPrice || 0)}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={paymentOpen} onOpenChange={(open) => { if (!isSaleProcessing) { setPaymentOpen(open); if (!open) { setSelectedPaymentMethod(null); setCashReceived(""); } } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Checkout Method</DialogTitle></DialogHeader>
          {!selectedPaymentMethod ? (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3">
                {[{ label: "Cash", icon: Banknote }, { label: "Card", icon: CreditCard }, { label: "Other", icon: Wallet }].map((method) => (
                  <button key={method.label} onClick={() => handlePaymentMethodClick(method.label)} className="border rounded-2xl p-6 flex flex-col items-center gap-3 hover:bg-slate-50 hover:border-primary/30 transition-all">
                    <method.icon className="h-7 w-7 text-primary" />
                    <span className="text-[14px] font-bold text-slate-600">{method.label}</span>
                  </button>
                ))}
              </div>
              <div className="text-center p-6 bg-slate-50 rounded-2xl">
                <p className="text-3xl font-bold text-slate-900 tracking-tight">{formatCurrency(total)}</p>
                <p className="text-[13px] text-slate-400 font-medium">Grand Total Due</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center p-4 bg-slate-50 rounded-2xl">
                <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">Cash Payment Required</p>
                <p className="text-3xl font-bold text-slate-900">{formatCurrency(total)}</p>
              </div>
              <div className="space-y-3">
                <p className="text-[12px] text-slate-400 font-bold uppercase">Quick Cash</p>
                <div className="grid grid-cols-4 gap-2">
                  {quickAmounts.map((amount) => (
                    <Button key={amount} variant="outline" size="sm" className="rounded-xl font-bold" onClick={() => setCashReceived(amount.toString())}>{formatCurrency(amount)}</Button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <Calculator className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  placeholder="Enter amount received..."
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && completeSale("Cash")}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-[15px] font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none"
                  autoFocus
                />
              </div>
              {cashReceived && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex items-center justify-between">
                  <span className="text-emerald-600 font-bold">Return Change</span>
                  <span className="text-2xl font-bold text-emerald-700">{formatCurrency(Math.max(0, parseFloat(changeAmount)))}</span>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1 h-12 rounded-xl" onClick={() => setSelectedPaymentMethod(null)}>Back</Button>
                <Button className="flex-1 h-12 rounded-xl font-bold" onClick={() => completeSale("Cash")} disabled={!cashReceived || parseFloat(cashReceived) < total || isSaleProcessing}>
                  {isSaleProcessing ? "Processing..." : "Complete Sale"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={holdOpen} onOpenChange={setHoldOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Hold Sale Session</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4 text-center">
            <div className="h-16 w-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 mx-auto mb-2">
              <Pause className="h-8 w-8" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-800">Hold Session for {selectedCustomer ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}` : "..."}?</p>
              <p className="text-sm text-slate-400 mt-1">This will clear the current terminal and save the items for later retrieval by this customer.</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{cart.length} Items</span>
              <span className="text-lg font-bold text-slate-900">{formatCurrency(total)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHoldOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={holdBill} className="rounded-xl font-bold"><Pause className="h-4 w-4 mr-2" />Confirm Hold</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={loadHeldOpen} onOpenChange={setLoadHeldOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Suspended Sales</DialogTitle></DialogHeader>
          <div className="py-4 space-y-3 max-h-100 overflow-auto pr-2 scrollbar-thin">
            {heldBills.length === 0 ? (
              <div className="text-center py-12 text-slate-300">No suspended sales found.</div>
            ) : (
              heldBills.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white hover:border-primary/30 transition-all shadow-sm">
                  <div>
                    <p className="text-[14px] font-bold text-slate-800">{bill.customerName}</p>
                    <p className="text-[12px] text-slate-400 font-medium">{bill.items.length} items • {formatCurrency(bill.subtotal)} • {bill.date}</p>
                  </div>
                  <Button size="sm" onClick={() => loadHeldBill(bill)} className="rounded-lg px-4">Restore</Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Sale Finalized</DialogTitle></DialogHeader>
          {lastSale && (
            <div className="py-6 space-y-6">
              <div className="text-center flex flex-col items-center">
                <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-4 animate-bounce">
                  <Printer className="h-8 w-8" />
                </div>
                <p className="text-3xl font-bold text-slate-900 tracking-tighter">{formatCurrency(lastSale.total)}</p>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{lastSale.id} • {lastSale.payment}</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-5 space-y-2">
                {lastSale.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between text-sm font-medium text-slate-600">
                    <span>{i.name} × {i.quantity}</span>
                    <span className="font-bold text-slate-800">{formatCurrency(i.subtotal)}</span>
                  </div>
                ))}
                <div className="border-t border-slate-200 mt-2 pt-2 flex justify-between text-[14px] font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span>{formatCurrency(lastSale.total)}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReceiptOpen(false)} className="flex-1 rounded-xl">Discard</Button>
            <Button onClick={printReceipt} className="flex-1 rounded-xl font-bold"><Printer className="h-4 w-4 mr-2" />Print Receipt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSuccess={(customer) => {
          setSelectedCustomer(customer);
          toast.success("Identity verified and customer selected.");
        }}
      />
    </div>
  );
};

export default POS;
