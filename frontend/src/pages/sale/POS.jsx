import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateSale } from "@/features/sale.api";
import { useGetAllProducts } from "@/features/product.api";
import { useGetAllCategories } from "@/features/category.api";
import { useSettings } from "@/hooks/useSettings";
import useAuth from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "sonner";
import { Search, Plus, Minus, X, Barcode, CreditCard, Banknote, Wallet, Pause, Trash2, Printer, Phone, RotateCcw, Tag, Percent, Calculator, ShoppingCart, Layers, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";
import FormField from "@/components/FormField";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";
import { logActivity } from "@/lib/activityLog";
import { getImageUrl } from "@/lib/utils";
import CustomerSelect from "./components/CustomerSelect";
import CustomerModal from "./components/CustomerModal";

const StockIndicator = ({ stock }) => {
  if (stock === 0)
    return <Badge variant="outline" className="text-[10px] bg-red-50 text-red-600 border-red-100 font-bold px-1.5 py-0">Out of stock</Badge>;
  if (stock <= 5)
    return <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-600 border-amber-100 font-bold px-1.5 py-0">{stock} left</Badge>;
  return <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-100 font-bold px-1.5 py-0">In stock</Badge>;
};

const POS = () => {
  const navigate = useNavigate();
  const { formatCurrency, companyInfo, logoUrl, receipt, tax, settings } = useSettings();
  const { user } = useAuth();

  // State
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [activeCategory, setActiveCategory] = useState("All");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [holdPhone, setHoldPhone] = useState("");
  const [loadHeldOpen, setLoadHeldOpen] = useState(false);
  const [heldBills, setHeldBills] = useState([]);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(null);
  const [cartDiscountPercent, setCartDiscountPercent] = useState("");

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
  const products = productsData?.data || [];

  const { data: categoriesData } = useGetAllCategories();
  const categoriesList = categoriesData?.data || [];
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

  // Filter products locally for immediate feedback while typing
  const filtered = useMemo(() => products.filter((p) => {
    const categoryMatch = activeCategory === "All" || p.category?.name === activeCategory;
    const searchMatch = p.productName?.toLowerCase().includes(search.toLowerCase()) ||
      p.variants?.some(v => v.barcode?.toLowerCase().includes(search.toLowerCase()) || v.sku?.toLowerCase().includes(search.toLowerCase()));
    return categoryMatch && searchMatch;
  }), [products, activeCategory, search]);

  const addToCart = useCallback((product, variantId = null) => {
    // If variantId is not provided and product has multiple variants, open picker
    if (!variantId && product.variants?.length > 1 && !search) {
      setPickingProduct(product);
      setVariantPickerOpen(true);
      return;
    }

    let variant;
    if (variantId) {
      variant = product.variants?.find(v => (v._id || v.id) === variantId);
    } else if (search) {
      // Try to find an exact match for barcode or SKU in this product's variants
      variant = product.variants?.find(v =>
        v.barcode?.toLowerCase() === search.toLowerCase() ||
        v.sku?.toLowerCase() === search.toLowerCase()
      );
    }

    // Default to first variant if still none found
    if (!variant) variant = product.variants?.[0];
    if (!variant || variant.stock === 0) {
      if (variant?.stock === 0) toast.error("Out of stock");
      return;
    }

    const price = variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0;
    const variantIdStr = variant._id || variant.id;
    const productIdStr = product._id || product.id;

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productIdStr && i.variantId === variantIdStr);
      if (existing) {
        if (existing.quantity >= variant.stock) {
          toast.error("Stock limit reached in cart");
          return prev;
        }
        return prev.map((i) => (i.productId === productIdStr && i.variantId === variantIdStr ? { ...i, quantity: i.quantity + 1 } : i));
      }

      // Format variant attributes for display
      const attrStr = variant.attributes?.map(a => `${a.value}`).join(", ");
      const displayName = attrStr ? `${product.productName} (${attrStr})` : product.productName;

      return [...prev, {
        productId: productIdStr,
        variantId: variantIdStr,
        name: displayName,
        originalPrice: price,
        price: price,
        productDiscount: 0,
        itemDiscount: 0,
        quantity: 1,
        image: variant.images?.[0] || product.image,
        stock: variant.stock,
        taxRate: product.taxRate || 0,
        taxIncluded: false,
      }];
    });

    // Close picker if it was open
    setVariantPickerOpen(false);
    setPickingProduct(null);

    // Clear search if it was an exact match
    if (search && (variant.barcode?.toLowerCase() === search.toLowerCase() || variant.sku?.toLowerCase() === search.toLowerCase())) {
      setSearch("");
    }
  }, [search]);

  // Handle barcode auto-add
  useEffect(() => {
    if (search && search.length >= 3) {
      // Find a unique exact match in the currently loaded products
      const exactMatches = [];
      products.forEach(p => {
        p.variants?.forEach(v => {
          if (v.barcode?.toLowerCase() === search.toLowerCase() || v.sku?.toLowerCase() === search.toLowerCase()) {
            exactMatches.push({ product: p, variantId: v._id || v.id });
          }
        });
      });

      if (exactMatches.length === 1) {
        addToCart(exactMatches[0].product, exactMatches[0].variantId);
      }
    }
  }, [search, products, addToCart]);

  const updateQty = (id, variantId, delta) => {
    setCart((prev) => prev.map((i) => {
      if (i.productId === id && i.variantId === variantId) {
        const newQty = Math.max(1, i.quantity + delta);
        if (delta > 0 && newQty > i.stock) {
          toast.error("Stock limit reached");
          return i;
        }
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const setItemDiscount = (id, variantId, discount) => {
    setCart((prev) => prev.map((i) => {
      if (i.productId !== id || i.variantId !== variantId)
        return i;
      // discount is amount per unit
      const d = Math.min(discount, i.originalPrice);
      return { ...i, itemDiscount: d, price: i.originalPrice - d };
    }));
  };

  const removeItem = (id, variantId) => setCart((prev) => prev.filter((i) => !(i.productId === id && i.variantId === variantId)));

  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.originalPrice * i.quantity, 0), [cart]);
  const itemDiscountsTotal = useMemo(() => cart.reduce((sum, i) => sum + i.itemDiscount * i.quantity, 0), [cart]);

  const cartDiscPct = parseFloat(cartDiscountPercent) || 0;
  const globalDiscountAmt = (subtotal - itemDiscountsTotal) * (cartDiscPct / 100);

  const taxTotal = useMemo(() => cart.reduce((sum, i) => sum + (i.price * i.quantity * (i.taxRate / 100)), 0), [cart]);
  const total = useMemo(() => subtotal - itemDiscountsTotal - globalDiscountAmt + taxTotal, [subtotal, itemDiscountsTotal, globalDiscountAmt, taxTotal]);

  // Quick amount buttons
  const quickAmounts = [5, 10, 20, 50, 100];
  const changeAmount = cashReceived ? (parseFloat(cashReceived) - total).toFixed(2) : "0.00";

  const completeSale = async (paymentMethod) => {
    if (paymentMethod === "Cash" && parseFloat(cashReceived) < total) {
      toast.error("Insufficient Cash Received");
      return;
    }

    const methodMap = {
      "Cash": "CASH",
      "Card": "CARD",
      "Other": "OTHER"
    };

    const saleData = {
      items: cart.map((i) => ({
        product: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
        manualDiscountPercent: i.itemDiscount > 0 ? (i.itemDiscount / i.originalPrice) * 100 : 0,
      })),
      globalDiscountPercent: parseFloat(cartDiscountPercent) || 0,
      paymentMethod: methodMap[paymentMethod] || "OTHER",
      customer: selectedCustomer?._id || null, // Backend expects ObjectId if available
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
          itemDiscount: i.discountAmount / i.quantity,
          taxAmount: i.taxAmount,
          taxRate: i.taxRate,
          subtotal: i.subtotal,
        })),
        itemCount: sale.items.reduce((s, i) => s + i.quantity, 0),
        subtotal: sale.subtotal,
        tax: sale.totalTax,
        discount: sale.globalDiscountAmount + sale.items.reduce((s, i) => s + i.discountAmount, 0),
        total: sale.finalAmount,
        payment: sale.paymentMethod,
        status: sale.status,
        amountReceived: sale.amountReceived,
        changeAmount: sale.changeAmount,
      });

      // Log activity
      logActivity(
        "Sale Created",
        "billing",
        `${sale.billNumber} — ${formatCurrency(sale.finalAmount)} — ${sale.items.length} items`,
        `${user?.firstName} ${user?.lastName}`,
        user?._id
      );

      setPaymentOpen(false);
      setCart([]);
      setCouponApplied(null);
      setCartDiscountPercent("");
      setCashReceived("");
      setSelectedPaymentMethod(null);
      setReceiptOpen(true);
      setSelectedCustomer(null); // Reset customer after successful sale
      toast.success(`Sale Completed: ${sale.billNumber}`);
    } catch (error) {
      // Error handled by mutation toast
    }
  };

  const handlePaymentMethodClick = (method) => {
    if (method === "Cash") {
      setSelectedPaymentMethod("Cash");
    } else {
      completeSale(method);
    }
  };

  const handleCashSubmit = () => {
    completeSale("Cash");
  };

  const holdBill = () => {
    if (!selectedCustomer) {
      toast.error("Please select a customer to hold the bill.");
      return;
    }
    const bill = {
      id: Date.now(),
      phone: selectedCustomer.phonePrimary,
      customerName: `${selectedCustomer.firstName} ${selectedCustomer.lastName}`,
      customerId: selectedCustomer._id,
      items: cart.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        name: i.name,
        quantity: i.quantity,
        price: i.price,
        originalPrice: i.originalPrice,
        productDiscount: i.productDiscount,
        itemDiscount: i.itemDiscount,
        subtotal: i.price * i.quantity,
        stock: i.stock,
        image: i.image,
        taxRate: i.taxRate,
        taxIncluded: i.taxIncluded
      })),
      subtotal,
      date: new Date().toLocaleString(),
    };
    addToStorage(STORAGE_KEYS.HELD_BILLS, bill);
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS));
    setCart([]);
    setHoldOpen(false);
    setSelectedCustomer(null);
    toast.success(`Bill for ${selectedCustomer.firstName} put on hold`);
  };

  const loadHeldBill = (bill) => {
    setCart(bill.items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      name: i.name,
      originalPrice: i.originalPrice,
      price: i.price,
      productDiscount: i.productDiscount || 0,
      itemDiscount: i.itemDiscount || 0,
      quantity: i.quantity,
      image: i.image,
      stock: i.stock || 999,
      taxRate: i.taxRate || 0,
      taxIncluded: i.taxIncluded || false,
    })));
    const updated = getFromStorage(STORAGE_KEYS.HELD_BILLS).filter((b) => b.id !== bill.id);
    saveToStorage(STORAGE_KEYS.HELD_BILLS, updated);
    setHeldBills(updated);
    setLoadHeldOpen(false);
    // Note: In a full implementation, we'd fetch the customer object by ID here
    // For now, we'll just set a mock or clear it
    toast.success(`Loaded bill for ${bill.customerName || bill.phone}`);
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
        ${i.itemDiscount > 0 ? `<div class="item-extra text-success">Discount: -${formatCurrency(i.itemDiscount * i.quantity)}</div>` : ""}
        ${i.taxAmount > 0 ? `<div class="item-extra text-muted">Tax (${i.taxRate}%): ${formatCurrency(i.taxAmount)}</div>` : ""}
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
  }, [cart, paymentOpen, holdOpen, loadHeldOpen, receiptOpen, variantPickerOpen]);

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-7rem)]">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold tracking-tight">Point of Sale</h1>
        <p className="text-muted-foreground text-sm">Scan products or search to add them to the cart for checkout.</p>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Left: Products */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products or scan barcode..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-md border bg-card pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                autoFocus
              />
            </div>
            <Button variant="outline" size="icon" className="shrink-0" onClick={() => setLoadHeldOpen(true)} title="Load Held Bill">
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" className="shrink-0"><Barcode className="h-4 w-4" /></Button>
          </div>

          <div className="flex gap-2 mb-4 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
              >
                {cat}
              </button>
            ))}
            <          {productsLoading ? (
              <div className="flex items-center justify-center flex-1">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                  <p className="text-muted-foreground font-medium">Loading products...</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 overflow-auto flex-1 pr-1 scrollbar-thin scrollbar-thumb-muted">
                {filtered.map((p) => {
                  const variant = p.variants?.[0] || {};
                  const price = variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0;
                  const stock = p.totalStock || 0;
                  const hasMultipleVariants = p.variants?.length > 1;

                  return (
                    <button
                      key={p._id || p.id}
                      onClick={() => addToCart(p)}
                      disabled={stock === 0}
                      className={`
                      relative flex flex-col bg-white border border-slate-100 rounded-2xl overflow-hidden text-left transition-all duration-300 group h-50
                      ${stock === 0 ? "opacity-60 grayscale-[0.5] cursor-not-allowed" : "hover:shadow-2xl hover:-translate-y-1 hover:border-primary/20 active:scale-[0.98] cursor-pointer"}
                      shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]
                    `}
                    >
                      {/* Top Section: Image & Badge */}
                      <div className="relative w-full aspect-video bg-slate-50/50 overflow-hidden group-hover:bg-slate-100/50 transition-colors">
                        <ProductImage src={getImageUrl(variant.images?.[0] || p.image)} alt={p.productName} size="md" className="w-full h-full object-contain p-2.5 transition-transform duration-700 group-hover:scale-110" />

                        <div className="absolute top-2 right-2 flex flex-col gap-1.5 items-end">
                          <StockIndicator stock={stock} />
                          {hasMultipleVariants && (
                            <Badge variant="secondary" className="px-1.5 py-0.5 h-auto bg-white backdrop-blur-xl shadow-sm border-slate-200/50 text-[9px] font-bold uppercase tracking-widest text-slate-500 border">
                              <Layers className="h-2.5 w-2.5 mr-1" />
                              {p.variants.length}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Bottom Section: Info */}
                      <div className="p-3 flex flex-col flex-1 bg-white">
                        <p className="text-[12px] font-semibold text-slate-700 line-clamp-2 leading-snug min-h-7.5 group-hover:text-primary transition-colors">
                          {p.productName}
                        </p>

                        <div className="mt-auto pt-1 flex items-end justify-between">
                          <div className="flex flex-col">
                            <p className="text-[14px] font-black text-primary leading-none tracking-tight">
                              {formatCurrency(price)}
                            </p>
                          </div>
                          <div className="h-7 w-7 rounded-full bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-sm">
                            <Plus className="h-4 w-4" />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
    )}
          </div>

          {/* Right: Cart */}
          <Card className="w-100 shrink-0 flex flex-col border">
            <CardHeader className="pb-3 border-b bg-slate-50/50">
              <CardTitle className="text-xl font-black tracking-tight flex items-center justify-between text-slate-800">
                Current Session
                <Badge variant="secondary" className="text-[12px] bg-white border-slate-200">{cart.length} items</Badge>
              </CardTitle>
            </CardHeader>

            {/* Customer Selection Section */}
            <div className="p-4 border-b bg-slate-50/30">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 leading-none">Customer Information</p>
              <CustomerSelect
                selectedCustomer={selectedCustomer}
                onSelect={setSelectedCustomer}
                onAddNew={() => setIsCustomerModalOpen(true)}
              />
            </div>

            <CardContent className="flex-1 overflow-auto p-0 scrollbar-thin scrollbar-thumb-muted">
              {cart.length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-[14px]">No items in cart</div>
              ) : (
                <div className="divide-y">
                  {cart.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`} className="p-3 space-y-2">
                      <div className="flex gap-3">
                        <ProductImage src={getImageUrl(item.image)} alt={item.name} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-medium text-foreground leading-tight">{item.name}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[12px] text-muted-foreground">{formatCurrency(item.price)} each</span>
                            {item.taxRate > 0 && <span className="text-[10px] bg-muted px-1 rounded">Tax {item.taxRate}%</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => updateQty(item.productId, item.variantId, -1)} className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"><Minus className="h-3 w-3" /></button>
                          <span className="text-[14px] font-medium w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQty(item.productId, item.variantId, 1)} className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"><Plus className="h-3 w-3" /></button>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[14px] font-medium">{formatCurrency(item.price * item.quantity)}</span>
                          <button onClick={() => removeItem(item.productId, item.variantId)} className="text-muted-foreground hover:text-destructive transition-colors"><X className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                      {/* Item Discount Input */}
                      <div className="flex items-center gap-2 pl-11">
                        <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                        <div className="relative flex-1 max-w-28">
                          <input
                            type="number"
                            placeholder="Unit discount"
                            value={item.itemDiscount || ""}
                            onChange={(e) => setItemDiscount(item.productId, item.variantId, parseFloat(e.target.value) || 0)}
                            className="h-7 w-full rounded border bg-background pl-2 pr-6 text-[12px] placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">Amt</span>
                        </div>
                        {item.itemDiscount > 0 && (
                          <span className="text-[11px] text-success line-through">{formatCurrency(item.originalPrice)}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <div className="border-t p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Percent className="h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="number"
                  placeholder="Cart discount %"
                  value={cartDiscountPercent}
                  onChange={(e) => setCartDiscountPercent(e.target.value)}
                  className="h-7 w-20 rounded border bg-background px-2 text-[12px] placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <span className="text-[12px] text-muted-foreground">% off entire cart</span>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[14px]"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">{formatCurrency(subtotal)}</span></div>
                {itemDiscountsTotal > 0 && <div className="flex justify-between text-[14px]"><span className="text-success">Item Discounts</span><span className="text-success font-medium">-{formatCurrency(itemDiscountsTotal)}</span></div>}
                {globalDiscountAmt > 0 && <div className="flex justify-between text-[14px]"><span className="text-success">Cart Discount</span><span className="text-success font-medium">-{formatCurrency(globalDiscountAmt)}</span></div>}
                <div className="flex justify-between text-[14px]"><span className="text-muted-foreground">Tax</span><span className="font-medium">{formatCurrency(taxTotal)}</span></div>
                <div className="flex justify-between text-[16px] font-semibold border-t pt-2"><span>Total</span><span className="text-primary">{formatCurrency(total)}</span></div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button className="flex-1" disabled={cart.length === 0 || isSaleProcessing} onClick={() => setPaymentOpen(true)}>
                  {isSaleProcessing ? "Processing..." : `Pay ${formatCurrency(total)}`}
                </Button>
                <Button variant="outline" size="icon" title="Hold Bill" disabled={cart.length === 0} onClick={() => setHoldOpen(true)}><Pause className="h-4 w-4" /></Button>
                <Button variant="outline" size="icon" title="Clear Cart" onClick={() => { setCart([]); setCouponApplied(null); setCartDiscountPercent(""); }}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          </Card>

          {/* Variant Picker Dialog */}
          <Dialog open={variantPickerOpen} onOpenChange={setVariantPickerOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Select Option: {pickingProduct?.productName}</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 gap-2 py-4">
                {pickingProduct?.variants?.map((v) => {
                  const price = v.priceHistory?.[v.priceHistory?.length - 1]?.sellingPrice || 0;
                  const attrStr = v.attributes?.map(a => `${a.key}: ${a.value}`).join(" | ");
                  return (
                    <button
                      key={v._id || v.id}
                      onClick={() => addToCart(pickingProduct, v._id || v.id)}
                      disabled={v.stock === 0}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors disabled:opacity-50"
                    >
                      <div className="text-left">
                        <p className="text-[14px] font-medium">{attrStr || 'Standard'}</p>
                        <p className="text-[12px] text-muted-foreground">SKU: {v.sku} | Stock: {v.stock}</p>
                      </div>
                      <p className="text-[14px] font-bold text-primary">{formatCurrency(price)}</p>
                    </button>
                  );
                })}
              </div>
            </DialogContent>
          </Dialog>

          {/* Payment Dialog */}
          <Dialog open={paymentOpen} onOpenChange={(open) => { if (!isSaleProcessing) { setPaymentOpen(open); if (!open) { setSelectedPaymentMethod(null); setCashReceived(""); } } }}>
            <DialogContent>
              <DialogHeader><DialogTitle>Select Payment Method</DialogTitle></DialogHeader>

              {!selectedPaymentMethod ? (
                <>
                  <div className="grid grid-cols-3 gap-3 py-4">
                    {[{ label: "Cash", icon: Banknote }, { label: "Card", icon: CreditCard }, { label: "Other", icon: Wallet }].map((method) => (
                      <button
                        key={method.label}
                        onClick={() => handlePaymentMethodClick(method.label)}
                        disabled={isSaleProcessing}
                        className="border rounded-lg p-6 flex flex-col items-center gap-2 hover:bg-accent hover:border-primary/30 transition-all disabled:opacity-50"
                      >
                        <method.icon className="h-6 w-6 text-primary" />
                        <span className="text-[14px] font-medium">{method.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-semibold text-foreground">{formatCurrency(total)}</p>
                    <p className="text-[14px] text-muted-foreground">Total amount due</p>
                  </div>
                </>
              ) : (
                <div className="py-4 space-y-4">
                  <div className="text-center">
                    <p className="text-[14px] text-muted-foreground">Cash Payment</p>
                    <p className="text-2xl font-semibold text-foreground">{formatCurrency(total)}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[12px] text-muted-foreground">Quick Amounts</p>
                    <div className="flex gap-2">
                      {quickAmounts.map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setCashReceived(amount.toString())}
                          disabled={isSaleProcessing}
                        >
                          {formatCurrency(amount)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Banknote className="h-5 w-5 text-muted-foreground" />
                    <input
                      type="number"
                      placeholder="Enter cash received"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCashSubmit()}
                      className="h-10 flex-1 rounded-md border bg-background px-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      autoFocus
                      disabled={isSaleProcessing}
                    />
                  </div>

                  {cashReceived && parseFloat(cashReceived) > 0 && (
                    <div className="bg-muted rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] text-muted-foreground flex items-center gap-2">
                          <Calculator className="h-4 w-4" />
                          Change Due
                        </span>
                        <span className={`text-xl font-bold ${parseFloat(changeAmount) < 0 ? "text-destructive" : "text-success"}`}>
                          {formatCurrency(Math.max(0, parseFloat(changeAmount)))}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => { setSelectedPaymentMethod(null); setCashReceived(""); }}
                      disabled={isSaleProcessing}
                    >
                      Back
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={handleCashSubmit}
                      disabled={!cashReceived || parseFloat(cashReceived) < total || isSaleProcessing}
                    >
                      {isSaleProcessing ? "Processing..." : "Complete Sale"}
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {/* Hold Bill Dialog */}
          <Dialog open={holdOpen} onOpenChange={setHoldOpen}>
            <DialogContent className="sm:max-w-100">
              <DialogHeader><DialogTitle>Hold Bill</DialogTitle></DialogHeader>
              <div className="py-4">
                <FormField label="Customer Phone" required placeholder="(555) 123-4567" value={holdPhone} onChange={setHoldPhone} />
                <p className="text-[12px] text-muted-foreground mt-2">{cart.length} items — {formatCurrency(subtotal)}</p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setHoldOpen(false)}>Cancel</Button>
                <Button onClick={holdBill}><Pause className="h-4 w-4 mr-1" />Hold Bill</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Load Held Bills Dialog */}
          <Dialog open={loadHeldOpen} onOpenChange={setLoadHeldOpen}>
            <DialogContent className="sm:max-w-125">
              <DialogHeader><DialogTitle>Held Bills</DialogTitle></DialogHeader>
              <div className="py-2 space-y-2 max-h-100 overflow-auto">
                {heldBills.length === 0 ? (
                  <p className="text-[14px] text-muted-foreground text-center py-8">No held bills.</p>
                ) : (
                  heldBills.map((bill) => (
                    <div key={bill.id} className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/30 transition-colors">
                      <div>
                        <p className="text-[14px] font-medium text-foreground flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{bill.phone}</p>
                        <p className="text-[12px] text-muted-foreground">{bill.items.length} items — {formatCurrency(bill.subtotal)} — {bill.date}</p>
                      </div>
                      <Button size="sm" onClick={() => loadHeldBill(bill)}>Load</Button>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Receipt Dialog */}
          <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
            <DialogContent className="sm:max-w-100">
              <DialogHeader><DialogTitle>Sale Complete</DialogTitle></DialogHeader>
              {lastSale && (
                <div className="py-4 space-y-3">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">{formatCurrency(lastSale.total)}</p>
                    <p className="text-[14px] text-muted-foreground">{lastSale.id} — {lastSale.payment}</p>
                  </div>
                  <div className="border rounded-lg p-3 space-y-1">
                    {lastSale.items.map((i, idx) => (
                      <div key={idx} className="flex justify-between text-[13px]">
                        <span className="flex items-center gap-1">
                          {i.name} x{i.quantity}
                          {i.itemDiscount > 0 && <span className="text-[10px] text-muted-foreground line-through">{formatCurrency(i.originalPrice)}</span>}
                        </span>
                        <span>{formatCurrency(i.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                  {lastSale.discount > 0 && (
                    <div className="flex justify-between text-[13px] text-success px-1">
                      <span>Discount</span><span>-{formatCurrency(lastSale.discount)}</span>
                    </div>
                  )}
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setReceiptOpen(false)}>Close</Button>
                <Button onClick={printReceipt}><Printer className="h-4 w-4 mr-1" />Print Receipt</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Customer Modal */}
        <CustomerModal
          isOpen={isCustomerModalOpen}
          onClose={() => setIsCustomerModalOpen(false)}
          onSuccess={(customer) => {
            setSelectedCustomer(customer);
            toast.success(`Customer ${customer.firstName} added and selected.`);
          }}
        />
      </div>
      );
};

      export default POS;
