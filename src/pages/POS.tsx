import { useState } from "react";
import { Search, Plus, Minus, X, Barcode, CreditCard, Banknote, Wallet, Pause, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  stock: number;
  image?: string | null;
}

interface CartItem extends Product {
  quantity: number;
  discount: number;
}

const categories = ["All", "Books", "Notebooks", "Pens", "Art Supplies", "Accessories"];

const products: Product[] = [
  { id: 1, name: "The Great Gatsby", price: 14.99, category: "Books", stock: 45, image: null },
  { id: 2, name: "1984 by George Orwell", price: 12.99, category: "Books", stock: 32, image: null },
  { id: 3, name: "Moleskine Classic A5", price: 19.95, category: "Notebooks", stock: 3, image: null },
  { id: 4, name: "Field Notes 3-Pack", price: 9.95, category: "Notebooks", stock: 67, image: null },
  { id: 5, name: "Pilot G2 Pen (Black)", price: 3.49, category: "Pens", stock: 120, image: null },
  { id: 6, name: "Uni-ball Signo Pack", price: 8.99, category: "Pens", stock: 54, image: null },
  { id: 7, name: "Prismacolor 24 Set", price: 29.99, category: "Art Supplies", stock: 0, image: null },
  { id: 8, name: "Faber-Castell Pencils", price: 12.49, category: "Art Supplies", stock: 18, image: null },
  { id: 9, name: "Harry Potter Box Set", price: 49.99, category: "Books", stock: 15, image: null },
  { id: 10, name: "Leuchtturm1917 A5", price: 24.95, category: "Notebooks", stock: 2, image: null },
  { id: 11, name: "Tombow Dual Brush", price: 18.99, category: "Art Supplies", stock: 28, image: null },
  { id: 12, name: "Book Stand Holder", price: 15.99, category: "Accessories", stock: 41, image: null },
];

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

  const filtered = products.filter(
    (p) =>
      (activeCategory === "All" || p.category === activeCategory) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Product) => {
    if (product.stock === 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      return [...prev, { ...product, quantity: 1, discount: 0 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
    );
  };

  const removeItem = (id: number) => setCart((prev) => prev.filter((i) => i.id !== id));

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity - i.discount, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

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
          <Button variant="outline" size="icon" className="shrink-0">
            <Barcode className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 overflow-auto flex-1">
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => addToCart(p)}
              disabled={p.stock === 0}
              className={`bg-card border rounded-lg p-3 text-left transition-all group flex flex-col ${
                p.stock === 0
                  ? "opacity-60 cursor-not-allowed"
                  : "hover:shadow-md hover:border-primary/30"
              }`}
            >
              <div className="w-full aspect-[4/3] mb-2 rounded-md overflow-hidden">
                <ProductImage src={p.image} alt={p.name} size="md" className="w-full h-full" />
              </div>
              <p className="text-[14px] font-medium text-foreground line-clamp-2 leading-tight">{p.name}</p>
              <div className="flex items-center justify-between mt-auto pt-2">
                <p className="text-[16px] font-semibold text-primary">${p.price.toFixed(2)}</p>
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
            <div className="flex items-center justify-center h-full text-muted-foreground text-[14px]">
              No items in cart
            </div>
          ) : (
            <div className="divide-y">
              {cart.map((item) => (
                <div key={item.id} className="p-4 flex gap-3">
                  <ProductImage src={item.image} alt={item.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-[12px] text-muted-foreground">${item.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-[14px] font-medium w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="h-7 w-7 rounded border flex items-center justify-center hover:bg-accent"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[14px] font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                    <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-destructive">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <div className="border-t p-4 space-y-3">
          <div className="flex justify-between text-[14px]">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[14px]">
            <span className="text-muted-foreground">Tax (8%)</span>
            <span className="font-medium">${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[16px] font-semibold border-t pt-3">
            <span>Total</span>
            <span className="text-primary">${total.toFixed(2)}</span>
          </div>
          <div className="flex gap-2">
            <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
              <DialogTrigger asChild>
                <Button className="flex-1" disabled={cart.length === 0}>
                  Pay ${total.toFixed(2)}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Select Payment Method</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-3 gap-3 py-4">
                  {[
                    { label: "Cash", icon: Banknote },
                    { label: "Card", icon: CreditCard },
                    { label: "Other", icon: Wallet },
                  ].map((method) => (
                    <button
                      key={method.label}
                      onClick={() => {
                        setPaymentOpen(false);
                        setCart([]);
                      }}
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
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="icon" title="Hold Order" disabled={cart.length === 0}>
              <Pause className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" title="Clear Cart" onClick={() => setCart([])}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default POS;
