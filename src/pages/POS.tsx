import { useState, useEffect, useRef } from "react";
import { Search, Plus, Minus, X, Barcode, CreditCard, Banknote, Wallet, Pause, Trash2, Printer, Phone, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";
import FormField from "@/components/FormField";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Product, Sale, SaleItem, HeldBill } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
  stock: number;
}

const StockIndicator = ({ stock }: { stock: number }) => {
  if (stock === 0) return <span className="text-[11px] text-destructive font-medium">Out of stock</span>;
  if (stock <= 5) return <span className="text-[11px] text-warning font-medium">{stock} left</span>;
  return <span className="text-[11px] text-success font-medium">In stock</span>;
};

const POS = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [holdPhone, setHoldPhone] = useState("");
  const [loadHeldOpen, setLoadHeldOpen] = useState(false);
  const [heldBills, setHeldBills] = useState<HeldBill[]>([]);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS));
    setHeldBills(getFromStorage<HeldBill>(STORAGE_KEYS.HELD_BILLS));
  }, []);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filtered = products.filter(
    (p) =>
      (activeCategory === "All" || p.category === activeCategory) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Product) => {
    if (product.stock === 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) return prev.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      return [...prev, { productId: product.id, name: product.name, price: product.sellPrice, quantity: 1, image: product.image, stock: product.stock }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) => prev.map((i) => (i.productId === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)));
  };

  const removeItem = (id: number) => setCart((prev) => prev.filter((i) => i.productId !== id));

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const completeSale = (paymentMethod: string) => {
    const sales = getFromStorage<Sale>(STORAGE_KEYS.SALES);
    const saleId = `S-${String(sales.length + 1).padStart(3, "0")}`;
    const saleItems: SaleItem[] = cart.map((i) => ({
      productId: i.productId, name: i.name, quantity: i.quantity, price: i.price, subtotal: i.price * i.quantity,
    }));
    const sale: Sale = {
      id: saleId,
      date: new Date().toLocaleString(),
      customer: "Walk-in",
      items: saleItems,
      itemCount: cart.reduce((s, i) => s + i.quantity, 0),
      subtotal, tax, discount: 0, total,
      payment: paymentMethod,
      status: "Completed",
    };
    addToStorage(STORAGE_KEYS.SALES, sale);

    // Update inventory
    const allProducts = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS);
    cart.forEach((item) => {
      const idx = allProducts.findIndex((p) => p.id === item.productId);
      if (idx !== -1) {
        allProducts[idx].stock = Math.max(0, allProducts[idx].stock - item.quantity);
        if (allProducts[idx].stock === 0) allProducts[idx].status = "Out of Stock";
        else if (allProducts[idx].stock <= allProducts[idx].minLevel) allProducts[idx].status = "Low Stock";
        else allProducts[idx].status = "Active";
      }
    });
    saveToStorage(STORAGE_KEYS.PRODUCTS, allProducts);
    setProducts(allProducts);

    setLastSale(sale);
    setPaymentOpen(false);
    setCart([]);
    setReceiptOpen(true);
    toast({ title: "Sale Completed", description: `${saleId} — $${total.toFixed(2)}` });
  };

  const holdBill = () => {
    if (!holdPhone) {
      toast({ title: "Phone Required", description: "Enter customer phone number.", variant: "destructive" });
      return;
    }
    const bill: HeldBill = {
      id: Date.now(),
      phone: holdPhone,
      items: cart.map((i) => ({ productId: i.productId, name: i.name, quantity: i.quantity, price: i.price, subtotal: i.price * i.quantity })),
      subtotal,
      date: new Date().toLocaleString(),
    };
    addToStorage(STORAGE_KEYS.HELD_BILLS, bill);
    setHeldBills(getFromStorage<HeldBill>(STORAGE_KEYS.HELD_BILLS));
    setCart([]);
    setHoldOpen(false);
    setHoldPhone("");
    toast({ title: "Bill Saved on Hold", description: `Phone: ${holdPhone}` });
  };

  const loadHeldBill = (bill: HeldBill) => {
    setCart(bill.items.map((i) => ({ ...i, productId: i.productId, image: null, stock: 999 })));
    // Remove from held bills
    const updated = getFromStorage<HeldBill>(STORAGE_KEYS.HELD_BILLS).filter((b) => b.id !== bill.id);
    saveToStorage(STORAGE_KEYS.HELD_BILLS, updated);
    setHeldBills(updated);
    setLoadHeldOpen(false);
    toast({ title: "Bill Loaded", description: `Loaded bill for ${bill.phone}` });
  };

  const printReceipt = () => {
    const printWindow = window.open("", "_blank", "width=300,height=600");
    if (!printWindow || !lastSale) return;
    printWindow.document.write(`
      <html><head><title>Receipt</title>
      <style>body{font-family:monospace;font-size:12px;width:280px;margin:0 auto;padding:10px}
      .center{text-align:center}.line{border-top:1px dashed #000;margin:8px 0}
      .row{display:flex;justify-content:space-between}.bold{font-weight:bold}
      .total{font-size:16px}</style></head><body>
      <div class="center"><h2 style="margin:0">📚 BookStore POS</h2><p>123 Main St, City</p></div>
      <div class="line"></div>
      <p><strong>Transaction:</strong> ${lastSale.id}</p>
      <p><strong>Date:</strong> ${lastSale.date}</p>
      <p><strong>Customer:</strong> ${lastSale.customer}</p>
      <div class="line"></div>
      ${lastSale.items.map((i) => `<div class="row"><span>${i.name} x${i.quantity}</span><span>$${i.subtotal.toFixed(2)}</span></div>`).join("")}
      <div class="line"></div>
      <div class="row"><span>Subtotal</span><span>$${lastSale.subtotal.toFixed(2)}</span></div>
      <div class="row"><span>Tax (8%)</span><span>$${lastSale.tax.toFixed(2)}</span></div>
      <div class="row bold total"><span>TOTAL</span><span>$${lastSale.total.toFixed(2)}</span></div>
      <div class="line"></div>
      <div class="row"><span>Payment</span><span>${lastSale.payment}</span></div>
      <div class="line"></div>
      <p class="center">Thank you for shopping with us!</p>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-7rem)]">
      {/* Left: Products */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search products or scan barcode..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-md border bg-card pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <Button variant="outline" size="icon" className="shrink-0" onClick={() => setLoadHeldOpen(true)} title="Load Held Bill">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="shrink-0"><Barcode className="h-4 w-4" /></Button>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 overflow-auto flex-1">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => addToCart(p)} disabled={p.stock === 0}
              className={`bg-card border rounded-lg p-3 text-left transition-all group flex flex-col ${p.stock === 0 ? "opacity-60 cursor-not-allowed" : "hover:shadow-md hover:border-primary/30"}`}>
              <div className="w-full aspect-[4/3] mb-2 rounded-md overflow-hidden">
                <ProductImage src={p.image} alt={p.name} size="md" className="w-full h-full" />
              </div>
              <p className="text-[14px] font-medium text-foreground line-clamp-2 leading-tight">{p.name}</p>
              <div className="flex items-center justify-between mt-auto pt-2">
                <p className="text-[16px] font-semibold text-primary">${p.sellPrice.toFixed(2)}</p>
                <StockIndicator stock={p.stock} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Cart */}
      <Card className="w-[380px] shrink-0 flex flex-col border">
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
                <div key={item.productId} className="p-4 flex gap-3">
                  <ProductImage src={item.image} alt={item.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-[12px] text-muted-foreground">${item.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQty(item.productId, -1)} className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"><Minus className="h-3 w-3" /></button>
                    <span className="text-[14px] font-medium w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.productId, 1)} className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"><Plus className="h-3 w-3" /></button>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[14px] font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    <button onClick={() => removeItem(item.productId)} className="text-muted-foreground hover:text-destructive"><X className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <div className="border-t p-4 space-y-3">
          <div className="flex justify-between text-[14px]"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">${subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-[14px]"><span className="text-muted-foreground">Tax (8%)</span><span className="font-medium">${tax.toFixed(2)}</span></div>
          <div className="flex justify-between text-[16px] font-semibold border-t pt-3"><span>Total</span><span className="text-primary">${total.toFixed(2)}</span></div>
          <div className="flex gap-2">
            <Button className="flex-1" disabled={cart.length === 0} onClick={() => setPaymentOpen(true)}>Pay ${total.toFixed(2)}</Button>
            <Button variant="outline" size="icon" title="Hold Bill" disabled={cart.length === 0} onClick={() => setHoldOpen(true)}><Pause className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" title="Clear Cart" onClick={() => setCart([])}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Select Payment Method</DialogTitle></DialogHeader>
          <div className="grid grid-cols-3 gap-3 py-4">
            {[{ label: "Cash", icon: Banknote }, { label: "Card", icon: CreditCard }, { label: "Other", icon: Wallet }].map((method) => (
              <button key={method.label} onClick={() => completeSale(method.label)}
                className="border rounded-lg p-6 flex flex-col items-center gap-2 hover:bg-accent hover:border-primary/30 transition-all">
                <method.icon className="h-6 w-6 text-primary" />
                <span className="text-[14px] font-medium">{method.label}</span>
              </button>
            ))}
          </div>
          <div className="text-center">
            <p className="text-2xl font-semibold text-foreground">${total.toFixed(2)}</p>
            <p className="text-[14px] text-muted-foreground">Total amount due</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hold Bill Dialog */}
      <Dialog open={holdOpen} onOpenChange={setHoldOpen}>
        <DialogContent className="sm:max-w-[400px]">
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
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Held Bills</DialogTitle></DialogHeader>
          <div className="py-2 space-y-2 max-h-[400px] overflow-auto">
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
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader><DialogTitle>Sale Complete ✓</DialogTitle></DialogHeader>
          {lastSale && (
            <div className="py-4 space-y-3">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">${lastSale.total.toFixed(2)}</p>
                <p className="text-[14px] text-muted-foreground">{lastSale.id} — {lastSale.payment}</p>
              </div>
              <div className="border rounded-lg p-3 space-y-1">
                {lastSale.items.map((i, idx) => (
                  <div key={idx} className="flex justify-between text-[13px]">
                    <span>{i.name} x{i.quantity}</span>
                    <span>${i.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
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
