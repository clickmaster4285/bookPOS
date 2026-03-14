import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { toast } from "@/hooks/use-toast";
import { getFromStorage, addToStorage, saveToStorage, generateId, STORAGE_KEYS } from "@/lib/storage";
import type { Product, PurchaseOrder } from "@/lib/seedData";

const statuses = [
  { label: "Draft", value: "draft" },
  { label: "Ordered", value: "ordered" },
  { label: "Received", value: "received" },
];

interface OrderLine { id: number; product: string; productId: number; quantity: string; unitPrice: string; }

const PurchaseNew = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ supplier: "", orderDate: "", status: "draft" });
  const [lines, setLines] = useState<OrderLine[]>([{ id: 1, product: "", productId: 0, quantity: "", unitPrice: "" }]);

  useEffect(() => { setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS)); }, []);

  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const updateLine = (id: number, key: keyof OrderLine, value: string) => {
    setLines((prev) => prev.map((l) => {
      if (l.id !== id) return l;
      if (key === "product") {
        const p = products.find((pr) => pr.name === value);
        return { ...l, product: value, productId: p?.id || 0, unitPrice: p ? String(p.buyPrice) : l.unitPrice };
      }
      return { ...l, [key]: value };
    }));
  };
  const addLine = () => setLines((prev) => [...prev, { id: Date.now(), product: "", productId: 0, quantity: "", unitPrice: "" }]);
  const removeLine = (id: number) => setLines((prev) => prev.filter((l) => l.id !== id));
  const total = lines.reduce((sum, l) => sum + (parseFloat(l.quantity) || 0) * (parseFloat(l.unitPrice) || 0), 0);

  const handleSave = () => {
    if (!form.supplier) {
      toast({ title: "Validation Error", description: "Supplier is required.", variant: "destructive" });
      return;
    }
    const existing = getFromStorage<PurchaseOrder>(STORAGE_KEYS.PURCHASE_ORDERS);
    const po: PurchaseOrder = {
      id: generateId(),
      poNumber: `PO-${String(existing.length + 1).padStart(3, "0")}`,
      supplier: form.supplier, orderDate: form.orderDate, status: form.status,
      items: lines.filter((l) => l.product).map((l) => ({
        product: l.product, productId: l.productId, quantity: parseInt(l.quantity) || 0, unitPrice: parseFloat(l.unitPrice) || 0,
      })),
      totalCost: total,
    };
    addToStorage(STORAGE_KEYS.PURCHASE_ORDERS, po);

    // If status is received, update inventory
    if (form.status === "received") {
      const allProducts = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS);
      po.items.forEach((item) => {
        const idx = allProducts.findIndex((p) => p.id === item.productId);
        if (idx !== -1) {
          allProducts[idx].stock += item.quantity;
          if (allProducts[idx].stock > allProducts[idx].minLevel) allProducts[idx].status = "Active";
          else if (allProducts[idx].stock > 0) allProducts[idx].status = "Low Stock";
        }
      });
      saveToStorage(STORAGE_KEYS.PRODUCTS, allProducts);
    }

    toast({ title: "Purchase Order Created", description: `${po.poNumber} saved.` });
    navigate("/purchases");
  };

  const productOptions = products.map((p) => ({ label: p.name, value: p.name }));

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/purchases")}><ArrowLeft className="h-4 w-4" /></Button>
        <div><h1 className="page-title">New Purchase Order</h1><p className="text-[14px] text-muted-foreground mt-0.5">Create a purchase order for restocking</p></div>
      </div>
      <Card className="border">
        <CardContent className="p-6 space-y-8">
          <FormSection title="Order Details">
            <FormField label="Supplier" required placeholder="Supplier name" value={form.supplier} onChange={set("supplier")} />
            <FormField label="Order Date" required type="date" value={form.orderDate} onChange={set("orderDate")} />
            <FormField label="Status" fieldType="select" value={form.status} onChange={set("status")} options={statuses} />
          </FormSection>
          <Separator />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="section-title">Order Items</h2>
              <Button variant="outline" size="sm" onClick={addLine}><Plus className="h-4 w-4 mr-1" /> Add Item</Button>
            </div>
            <div className="overflow-auto">
              <table className="w-full">
                <thead><tr className="border-b bg-muted/50">
                  <th className="label-text text-left p-3">Product</th>
                  <th className="label-text text-right p-3 w-[120px]">Quantity</th>
                  <th className="label-text text-right p-3 w-[140px]">Unit Price</th>
                  <th className="label-text text-right p-3 w-[120px]">Subtotal</th>
                  <th className="w-[50px]"></th>
                </tr></thead>
                <tbody>
                  {lines.map((line) => {
                    const subtotal = (parseFloat(line.quantity) || 0) * (parseFloat(line.unitPrice) || 0);
                    return (
                      <tr key={line.id} className="border-b">
                        <td className="p-2"><FormField label="" fieldType="select" placeholder="Select product" value={line.product} onChange={(v) => updateLine(line.id, "product", v)} options={productOptions} /></td>
                        <td className="p-2"><FormField label="" type="number" placeholder="0" value={line.quantity} onChange={(v) => updateLine(line.id, "quantity", v)} /></td>
                        <td className="p-2"><FormField label="" type="number" placeholder="0.00" value={line.unitPrice} onChange={(v) => updateLine(line.id, "unitPrice", v)} /></td>
                        <td className="p-2 text-right text-[14px] font-medium">${subtotal.toFixed(2)}</td>
                        <td className="p-2">{lines.length > 1 && <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => removeLine(line.id)}><Trash2 className="h-4 w-4" /></Button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end pt-2">
              <div className="text-right"><p className="label-text">Order Total</p><p className="text-2xl font-semibold text-foreground">${total.toFixed(2)}</p></div>
            </div>
          </div>
          <Separator />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate("/purchases")}>Cancel</Button>
            <Button onClick={handleSave}>Save Order</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PurchaseNew;
