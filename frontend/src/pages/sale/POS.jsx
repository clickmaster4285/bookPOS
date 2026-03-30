import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateSale } from "@/features/sale.api";
import { useGetAllProducts } from "@/features/product.api";
import { useGetAllCategories } from "@/features/category.api";
import { useSettings } from "@/hooks/useSettings";
import useAuth from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "sonner";
import { Search, Plus, Minus, X, Barcode, CreditCard, Banknote, Wallet, Pause, Trash2, Printer, Phone, RotateCcw, Tag, Percent, Calculator, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";
import FormField from "@/components/FormField";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";
import { logActivity } from "@/lib/activityLog";
import { getImageUrl } from "@/lib/utils";

const StockIndicator = ({ stock }) => {
  if (stock === 0)
    return <span className="text-[11px] text-destructive font-medium">Out of stock</span>;
  if (stock <= 5)
    return <span className="text-[11px] text-warning font-medium">{stock} left</span>;
  return <span className="text-[11px] text-success font-medium">In stock</span>;
};

const POS = () => {
  const navigate = useNavigate();
  const { formatCurrency, companyName } = useSettings();
  const { user } = useAuth();

  // State
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProductIndex, setSelectedProductIndex] = useState(0);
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

  // API data
  const { data: productsData, isLoading: productsLoading } = useGetAllProducts({
    isActive: true,
    search: debouncedSearch,
    limit: 100 // Fetch more products for POS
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

  // Reset selected index when filter changes
  useEffect(() => {
    setSelectedProductIndex(0);
  }, [filtered.length, activeCategory]);

  const addToCart = useCallback((product, variantId = null) => {
    // If variantId is not provided, try to find it from search or default to first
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
        // Clear search is handled in addToCart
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
      const d = Math.min(discount, i.originalPrice - i.productDiscount);
      return { ...i, itemDiscount: d, price: i.originalPrice - i.productDiscount - d };
    }));
  };

  const removeItem = (id, variantId) => setCart((prev) => prev.filter((i) => !(i.productId === id && i.variantId === variantId)));

  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.quantity, 0), [cart]);
  const cartDiscPct = parseFloat(cartDiscountPercent) || 0;
  const cartDiscountAmt = subtotal * (cartDiscPct / 100) + (couponApplied?.discount || 0);
  const taxTotal = useMemo(() => cart.reduce((sum, i) => sum + (i.price * i.quantity * (i.taxRate / 100)), 0), [cart]);
  const total = useMemo(() => subtotal - cartDiscountAmt + taxTotal, [subtotal, cartDiscountAmt, taxTotal]);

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
      customerName: holdPhone || 'Walk-in',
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
          subtotal: i.subtotal,
        })),
        itemCount: sale.items.reduce((s, i) => s + i.quantity, 0),
        subtotal: sale.subtotal,
        tax: sale.totalTax,
        discount: sale.globalDiscountAmount + sale.items.reduce((s, i) => s + i.discountAmount, 0),
        total: sale.finalAmount,
        payment: sale.paymentMethod,
        status: sale.status,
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
    if (!holdPhone) {
      toast.error("Enter customer phone number.");
      return;
    }
    const bill = {
      id: Date.now(),
      phone: holdPhone,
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
    setHoldPhone("");
    toast.success(`Bill for ${holdPhone} put on hold`);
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
    toast.success(`Loaded bill for ${bill.phone}`);
  };

  const printReceipt = () => {
    const printWindow = window.open("", "_blank", "width=300,height=600");
    if (!printWindow || !lastSale)
      return;

    const itemsHtml = lastSale.items.map((i) => `
      <div class="row">
        <span>${i.name} x${i.quantity}${i.itemDiscount > 0 ? ` <span class="strike">${formatCurrency(i.originalPrice)}</span>` : ""}</span>
        <span>${formatCurrency(i.subtotal)}</span>
      </div>
    `).join("");

    printWindow.document.write(`
      <html><head><title>Receipt</title>
      <style>
        body{font-family:monospace;font-size:12px;width:280px;margin:0 auto;padding:10px}
        .center{text-align:center}.line{border-top:1px dashed #000;margin:8px 0}
        .row{display:flex;justify-content:space-between}.bold{font-weight:bold}
        .total{font-size:16px}.strike{text-decoration:line-through;color:#999;font-size:10px}
      </style></head><body>
      <div class="center">
        <h2 style="margin:0">${companyName}</h2>
      </div>
      <div class="line"></div>
      <p><strong>Transaction:</strong> ${lastSale.id}</p>
      <p><strong>Date:</strong> ${lastSale.date}</p>
      <p><strong>Customer:</strong> ${lastSale.customer}</p>
      <div class="line"></div>
      ${itemsHtml}
      <div class="line"></div>
      <div class="row"><span>Subtotal</span><span>${formatCurrency(lastSale.subtotal)}</span></div>
      ${lastSale.discount > 0 ? `<div class="row"><span>Discount</span><span>-${formatCurrency(lastSale.discount)}</span></div>` : ""}
      <div class="row"><span>Tax</span><span>${formatCurrency(lastSale.tax)}</span></div>
      <div class="row bold total"><span>TOTAL</span><span>${formatCurrency(lastSale.total)}</span></div>
      <div class="line"></div>
      <div class="row"><span>Payment</span><span>${lastSale.payment}</span></div>
      <div class="line"></div>
      <p class="center">Thank you for shopping with us!</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Arrow keys for product navigation
      if ((e.key === 'ArrowDown' || e.key === 'ArrowRight') && filtered.length > 0) {
        e.preventDefault();
        setSelectedProductIndex(prev => Math.min(prev + 1, filtered.length - 1));
      }
      if ((e.key === 'ArrowUp' || e.key === 'ArrowLeft') && filtered.length > 0) {
        e.preventDefault();
        setSelectedProductIndex(prev => Math.max(prev - 1, 0));
      }
      // Enter to add selected product
      if (e.key === 'Enter' && filtered.length > 0 && !e.target.closest('input') && !paymentOpen && !holdOpen && !loadHeldOpen && !receiptOpen) {
        e.preventDefault();
        addToCart(filtered[selectedProductIndex]);
      }
      // Space to open payment dialog
      if (e.key === ' ' && cart.length > 0 && !e.target.closest('input') && !e.target.closest('button')) {
        e.preventDefault();
        setPaymentOpen(true);
      }
      // Escape to close dialogs
      if (e.key === 'Escape') {
        setPaymentOpen(false);
        setHoldOpen(false);
        setLoadHeldOpen(false);
        setReceiptOpen(false);
        setSelectedPaymentMethod(null);
        setCashReceived("");
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filtered, selectedProductIndex, cart, paymentOpen, holdOpen, loadHeldOpen, receiptOpen, addToCart]);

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
          </div>

          {productsLoading ? (
            <div className="flex items-center justify-center flex-1">
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 overflow-auto flex-1">
              {filtered.map((p, index) => {
                const variant = p.variants?.[0] || {};
                const price = variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0;
                const isSelected = index === selectedProductIndex;
                const stock = variant.stock || 0;
                
                return (
                  <button
                    key={p._id || p.id}
                    onClick={() => addToCart(p)}
                    disabled={stock === 0}
                    className={`bg-card border rounded-lg p-3 text-left transition-all group h-48 flex flex-col ${stock === 0 ? "opacity-60 cursor-not-allowed" : "hover:shadow-md hover:border-primary/30"} ${isSelected ? "ring-2 ring-primary border-primary" : ""}`}
                  >
                    <div className="w-full aspect-4/3 mb-2 rounded-md overflow-hidden relative">
                      <ProductImage src={getImageUrl(variant.images?.[0] || p.image)} alt={p.productName} size="md" className="w-full h-full" />
                    </div>
                    <p className="text-[14px] font-medium text-foreground line-clamp-2 leading-tight">{p.productName}</p>
                    {variant.attributes?.length > 0 && (
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                        {variant.attributes.map(a => a.value).join(", ")}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-auto pt-2">
                      <p className="text-[16px] font-semibold text-primary">{formatCurrency(price)}</p>
                      <StockIndicator stock={stock} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Cart */}
        <Card className="w-100 shrink-0 flex flex-col border">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="card-title flex items-center justify-between">
              Cart
              <Badge variant="secondary" className="text-[12px]">{cart.length} items</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
            {cart.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground text-[14px]">No items in cart</div>
            ) : (
              <div className="divide-y">
                {cart.map((item) => (
                  <div key={`${item.productId}-${item.variantId}`} className="p-3 space-y-1.5">
                    <div className="flex gap-3">
                      <ProductImage src={getImageUrl(item.image)} alt={item.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-medium text-foreground leading-tight">{item.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          {item.productDiscount > 0 && <span className="text-[11px] text-muted-foreground line-through">{formatCurrency(item.originalPrice)}</span>}
                          <span className="text-[12px] text-muted-foreground">{formatCurrency(item.price)} each</span>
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
              {cartDiscountAmt > 0 && <div className="flex justify-between text-[14px]"><span className="text-success">Discount</span><span className="text-success font-medium">-{formatCurrency(cartDiscountAmt)}</span></div>}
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
    </div>
  );
};

export default POS;
