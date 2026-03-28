import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateSale } from "@/features/sale.api";
import { useGetAllProducts } from "@/features/product.api";
import { useSettings } from "@/hooks/useSettings";
import { toast } from "sonner";
import { Search, Plus, Minus, X, Barcode, CreditCard, Banknote, Wallet, Pause, Trash2, Printer, Phone, RotateCcw, Tag, Percent, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";
import FormField from "@/components/FormField";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";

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

  // API data
  const { data: productsData, isLoading: productsLoading } = useGetAllProducts({ isActive: true });
  const products = productsData?.data || [];
  const createSaleMutation = useCreateSale();

  // State
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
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

  // Cash payment state
  const [cashReceived, setCashReceived] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);

  // Loading state for sale mutation
  const isSaleProcessing = createSaleMutation.isPending;

  // Load held bills from localStorage on mount
  useEffect(() => {
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS) || []);
  }, []);

  // Get categories from API products
  const categories = useMemo(() => ["All", ...new Set(products.map((p) => p.category?.name || "Uncategorized").filter(Boolean))], [products]);

  // Filter products
  const filtered = useMemo(() => products.filter((p) => {
    const categoryMatch = activeCategory === "All" || p.category?.name === activeCategory;
    const searchMatch = p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  }), [products, activeCategory, search]);

  // Reset selected index when filter changes
  useEffect(() => {
    setSelectedProductIndex(0);
  }, [filtered.length]);

  // Get product display data (using first variant)
  const getProductDisplayData = (product) => {
    const variant = product.variants?.[0] || {};
    return {
      id: product._id || product.id,
      name: product.name,
      image: variant.images?.[0] || product.image,
      price: variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0,
      stock: variant.stock || 0,
      barcode: product.barcode,
      tax: product.taxRate || 0,
    };
  };

  const addToCart = (product) => {
    const productData = getProductDisplayData(product);
    if (productData.stock === 0)
      return;

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productData.id && i.variantId === product.variants?.[0]?._id);
      if (existing)
        return prev.map((i) => (i.productId === productData.id && i.variantId === product.variants?.[0]?._id ? { ...i, quantity: i.quantity + 1 } : i));

      return [...prev, {
        productId: productData.id,
        variantId: product.variants?.[0]?._id,
        name: productData.name,
        originalPrice: productData.price,
        price: productData.price,
        productDiscount: 0,
        itemDiscount: 0,
        quantity: 1,
        image: productData.image,
        stock: productData.stock,
        taxRate: productData.tax,
        taxIncluded: false,
      }];
    });
  };

  const updateQty = (id, variantId, delta) => {
    setCart((prev) => prev.map((i) => (i.productId === id && i.variantId === variantId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)));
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

  const handleApplyCoupon = () => {
    if (!couponCode)
      return;
    // Coupon logic would be handled server-side or with localStorage
    toast({ title: "Coupon Applied!", description: `Code: ${couponCode}` });
    setCouponCode("");
  };

  const completeSale = async (paymentMethod) => {
    if (paymentMethod === "Cash" && parseFloat(cashReceived) < total) {
      toast({ title: "Insufficient Payment", description: "Cash received is less than total", variant: "destructive" });
      return;
    }

    const saleData = {
      items: cart.map((i) => ({
        product: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
        manualDiscountPercent: i.itemDiscount > 0 ? (i.itemDiscount / i.originalPrice) * 100 : 0,
      })),
      globalDiscountPercent: parseFloat(cartDiscountPercent) || 0,
      paymentMethod,
      customerName: holdPhone || 'Walk-in',
    };

    try {
      const response = await createSaleMutation.mutateAsync(saleData);
      const sale = response.data || response;

      setLastSale({
        id: sale.billNumber,
        date: new Date(sale.createdAt).toLocaleString(),
        customer: sale.customerName || 'Walk-in',
        items: sale.items || cart.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          originalPrice: i.originalPrice,
          itemDiscount: i.itemDiscount,
          subtotal: i.price * i.quantity,
        })),
        itemCount: cart.reduce((s, i) => s + i.quantity, 0),
        subtotal,
        tax: taxTotal,
        discount: cartDiscountAmt,
        couponCode: couponApplied?.code,
        total,
        payment: paymentMethod,
        status: "Completed",
      });

      setPaymentOpen(false);
      setCart([]);
      setCouponApplied(null);
      setCartDiscountPercent("");
      setCashReceived("");
      setSelectedPaymentMethod(null);
      setReceiptOpen(true);
      toast({ title: "Sale Completed", description: `${sale.billNumber} — ${formatCurrency(total)}` });
    } catch (error) {
      toast({ title: "Sale Failed", description: error.response?.data?.message || error.message || "Failed to complete sale", variant: "destructive" });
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
      toast({ title: "Phone Required", description: "Enter customer phone number.", variant: "destructive" });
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
        itemDiscount: i.productDiscount + i.itemDiscount,
        subtotal: i.price * i.quantity,
      })),
      subtotal,
      date: new Date().toLocaleString(),
    };
    addToStorage(STORAGE_KEYS.HELD_BILLS, bill);
    setHeldBills(getFromStorage(STORAGE_KEYS.HELD_BILLS));
    setCart([]);
    setHoldOpen(false);
    setHoldPhone("");
    toast({ title: "Bill Saved on Hold", description: `Phone: ${holdPhone}` });
  };

  const loadHeldBill = (bill) => {
    setCart(bill.items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId,
      name: i.name,
      originalPrice: i.originalPrice,
      price: i.price,
      productDiscount: 0,
      itemDiscount: i.itemDiscount,
      quantity: i.quantity,
      image: null,
      stock: 999,
      taxRate: 0,
      taxIncluded: false,
    })));
    const updated = getFromStorage(STORAGE_KEYS.HELD_BILLS).filter((b) => b.id !== bill.id);
    saveToStorage(STORAGE_KEYS.HELD_BILLS, updated);
    setHeldBills(updated);
    setLoadHeldOpen(false);
    toast({ title: "Bill Loaded", description: `Loaded bill for ${bill.phone}` });
  };

  const printReceipt = () => {
    const printWindow = window.open("", "_blank", "width=300,height=600");
    if (!printWindow || !lastSale)
      return;

    const itemsHtml = lastSale.items.map((i) => `
      <div class="row">
        <span>${i.name} x${i.quantity}${i.itemDiscount > 0 ? ` <span class="strike">$${i.originalPrice.toFixed(2)}</span>` : ""}</span>
        <span>$${i.subtotal.toFixed(2)}</span>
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
      <div class="row"><span>Subtotal</span><span>$${lastSale.subtotal.toFixed(2)}</span></div>
      ${lastSale.discount > 0 ? `<div class="row"><span>Discount</span><span>-$${lastSale.discount.toFixed(2)}</span></div>` : ""}
      <div class="row"><span>Tax</span><span>$${lastSale.tax.toFixed(2)}</span></div>
      <div class="row bold total"><span>TOTAL</span><span>$${lastSale.total.toFixed(2)}</span></div>
      <div class="line"></div>
      <div class="row"><span>Payment</span><span>${lastSale.payment}</span></div>
      ${lastSale.couponCode ? `<div class="row"><span>Coupon</span><span>${lastSale.couponCode}</span></div>` : ""}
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
      // Enter to add selected product (but not when in input fields)
      if (e.key === 'Enter' && filtered.length > 0 && !e.target.closest('input[type="text"]') && !paymentOpen && !holdOpen && !loadHeldOpen && !receiptOpen) {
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
  }, [filtered, selectedProductIndex, cart, paymentOpen, holdOpen, loadHeldOpen, receiptOpen]);

  // Keyboard handler for cash input
  const handleCashKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleCashSubmit();
    }
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-7rem)]">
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
              const productData = getProductDisplayData(p);
              const isSelected = index === selectedProductIndex;
              return (
                <button
                  key={p._id || p.id}
                  onClick={() => addToCart(p)}
                  disabled={productData.stock === 0}
                  className={`bg-card border rounded-lg p-3 text-left transition-all group flex flex-col ${productData.stock === 0 ? "opacity-60 cursor-not-allowed" : "hover:shadow-md hover:border-primary/30"} ${isSelected ? "ring-2 ring-primary border-primary" : ""}`}
                >
                  <div className="w-full aspect-4/3 mb-2 rounded-md overflow-hidden relative">
                    <ProductImage src={productData.image} alt={productData.name} size="md" className="w-full h-full" />
                  </div>
                  <p className="text-[14px] font-medium text-foreground line-clamp-2 leading-tight">{productData.name}</p>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[16px] font-semibold text-primary">{formatCurrency(productData.price)}</p>
                    </div>
                    <StockIndicator stock={productData.stock} />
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
                    <ProductImage src={item.image} alt={item.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-foreground truncate">{item.name}</p>
                      <div className="flex items-center gap-1.5">
                        {item.productDiscount > 0 && <span className="text-[11px] text-muted-foreground line-through">${item.originalPrice.toFixed(2)}</span>}
                        <span className="text-[12px] text-muted-foreground">${item.price.toFixed(2)} each</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updateQty(item.productId, item.variantId, -1)} className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"><Minus className="h-3 w-3" /></button>
                      <span className="text-[14px] font-medium w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.variantId, 1)} className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"><Plus className="h-3 w-3" /></button>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[14px] font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                      <button onClick={() => removeItem(item.productId, item.variantId)} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  {/* Per-item discount input */}
                  <div className="flex items-center gap-2 pl-11">
                    <Tag className="h-3 w-3 text-muted-foreground" />
                    <input
                      type="number"
                      placeholder="Item discount"
                      value={item.itemDiscount || ""}
                      onChange={(e) => setItemDiscount(item.productId, item.variantId, parseFloat(e.target.value) || 0)}
                      className="h-6 w-20 rounded border bg-background px-2 text-[11px] placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <div className="border-t p-4 space-y-2">
          {/* Cart-level discount */}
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
            <div className="flex justify-between text-[14px]"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">${subtotal.toFixed(2)}</span></div>
            {cartDiscountAmt > 0 && <div className="flex justify-between text-[14px]"><span className="text-success">Discount</span><span className="text-success font-medium">-${cartDiscountAmt.toFixed(2)}</span></div>}
            <div className="flex justify-between text-[14px]"><span className="text-muted-foreground">Tax</span><span className="font-medium">${taxTotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-[16px] font-semibold border-t pt-2"><span>Total</span><span className="text-primary">${total.toFixed(2)}</span></div>
          </div>
          <div className="flex gap-2 pt-1">
            <Button className="flex-1" disabled={cart.length === 0} onClick={() => setPaymentOpen(true)}>Pay ${total.toFixed(2)}</Button>
            <Button variant="outline" size="icon" title="Hold Bill" disabled={cart.length === 0} onClick={() => setHoldOpen(true)}><Pause className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" title="Clear Cart" onClick={() => { setCart([]); setCouponApplied(null); setCartDiscountPercent(""); }}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={paymentOpen} onOpenChange={(open) => { setPaymentOpen(open); if (!open) { setSelectedPaymentMethod(null); setCashReceived(""); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Select Payment Method</DialogTitle></DialogHeader>

          {!selectedPaymentMethod ? (
            <>
              <div className="grid grid-cols-3 gap-3 py-4">
                {[{ label: "Cash", icon: Banknote }, { label: "Card", icon: CreditCard }, { label: "Other", icon: Wallet }].map((method) => (
                  <button
                    key={method.label}
                    onClick={() => handlePaymentMethodClick(method.label)}
                    className="border rounded-lg p-6 flex flex-col items-center gap-2 hover:bg-accent hover:border-primary/30 transition-all"
                  >
                    <method.icon className="h-6 w-6 text-primary" />
                    <span className="text-[14px] font-medium">{method.label}</span>
                  </button>
                ))}
              </div>
              <div className="text-center">
                <p className="text-2xl font-semibold text-foreground">${total.toFixed(2)}</p>
                <p className="text-[14px] text-muted-foreground">Total amount due</p>
              </div>
            </>
          ) : (
            <div className="py-4 space-y-4">
              <div className="text-center">
                <p className="text-[14px] text-muted-foreground">Cash Payment</p>
                <p className="text-2xl font-semibold text-foreground">${total.toFixed(2)}</p>
              </div>

              {/* Quick amount buttons */}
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
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Cash input */}
              <div className="flex items-center gap-2">
                <Banknote className="h-5 w-5 text-muted-foreground" />
                <input
                  type="number"
                  placeholder="Enter cash received"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  onKeyDown={handleCashKeyDown}
                  className="h-10 flex-1 rounded-md border bg-background px-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  autoFocus
                />
              </div>

              {/* Change calculator */}
              {cashReceived && parseFloat(cashReceived) > 0 && (
                <div className="bg-muted rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] text-muted-foreground flex items-center gap-2">
                      <Calculator className="h-4 w-4" />
                      Change Due
                    </span>
                    <span className={`text-xl font-bold ${parseFloat(changeAmount) < 0 ? "text-destructive" : "text-success"}`}>
                      ${Math.max(0, parseFloat(changeAmount)).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setSelectedPaymentMethod(null); setCashReceived(""); }}
                >
                  Back
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleCashSubmit}
                  disabled={!cashReceived || parseFloat(cashReceived) < total}
                >
                  Complete Sale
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
            <p className="text-[12px] text-muted-foreground mt-2">{cart.length} items — ${subtotal.toFixed(2)}</p>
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
                    <p className="text-[12px] text-muted-foreground">{bill.items.length} items — ${bill.subtotal.toFixed(2)} — {bill.date}</p>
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
                <p className="text-3xl font-bold text-primary">${lastSale.total.toFixed(2)}</p>
                <p className="text-[14px] text-muted-foreground">{lastSale.id} — {lastSale.payment}</p>
              </div>
              <div className="border rounded-lg p-3 space-y-1">
                {lastSale.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between text-[13px]">
                    <span className="flex items-center gap-1">
                      {i.name} x{i.quantity}
                      {i.itemDiscount > 0 && <span className="text-[10px] text-muted-foreground line-through">${i.originalPrice.toFixed(2)}</span>}
                    </span>
                    <span>${i.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              {lastSale.discount > 0 && (
                <div className="flex justify-between text-[13px] text-success px-1">
                  <span>Discount</span><span>-${lastSale.discount.toFixed(2)}</span>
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
  );
};

export default POS;