import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import FormField from "@/components/FormField";
import { getFromStorage, addToStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";
import { logActivity } from "@/lib/activityLog";
import type { ReturnRecord, Sale, Product } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

const refundTypes = [
  { label: "Cash", value: "Cash" },
  { label: "Exchange", value: "Exchange" },
  { label: "Store Credit", value: "Store Credit" },
];

const Returns = () => {
  const [returns, setReturns] = useState<ReturnRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState({ saleId: "", productId: "", quantity: "1", refundType: "Cash", reason: "", exchangeProductId: "" });

  useEffect(() => {
    setReturns(getFromStorage<ReturnRecord>(STORAGE_KEYS.RETURNS));
    setSales(getFromStorage<Sale>(STORAGE_KEYS.SALES));
    setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS));
  }, []);

  const set = (key: string) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  const selectedSale = sales.find((s) => s.id === form.saleId);
  const saleProductOptions = selectedSale?.items.map((i) => ({ label: `${i.name} (x${i.quantity})`, value: String(i.productId) })) || [];

  const handleSave = () => {
    if (!form.saleId || !form.productId) {
      toast({ title: "Validation Error", description: "Sale and product are required.", variant: "destructive" });
      return;
    }
    const allReturns = getFromStorage<ReturnRecord>(STORAGE_KEYS.RETURNS);
    const returnId = `R-${String(allReturns.length + 1).padStart(3, "0")}`;
    const productId = parseInt(form.productId);
    const product = products.find((p) => p.id === productId);
    const qty = parseInt(form.quantity) || 1;

    const record: ReturnRecord = {
      id: returnId,
      saleId: form.saleId,
      customer: selectedSale?.customer || "Walk-in",
      product: product?.name || "",
      productId,
      quantity: qty,
      refundType: form.refundType,
      reason: form.reason,
      date: new Date().toISOString().split("T")[0],
      status: "Processed",
      exchangeProductId: form.refundType === "Exchange" ? parseInt(form.exchangeProductId) : undefined,
      exchangeProductName: form.refundType === "Exchange" ? products.find((p) => p.id === parseInt(form.exchangeProductId))?.name : undefined,
    };

    addToStorage(STORAGE_KEYS.RETURNS, record);

    // Update inventory — returned item increases stock
    const allProducts = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS);
    const returnIdx = allProducts.findIndex((p) => p.id === productId);
    if (returnIdx !== -1) {
      allProducts[returnIdx].stock += qty;
      if (allProducts[returnIdx].stock > allProducts[returnIdx].minLevel) allProducts[returnIdx].status = "Active";
      else if (allProducts[returnIdx].stock > 0) allProducts[returnIdx].status = "Low Stock";
    }

    // If exchange — decrease new item stock
    if (form.refundType === "Exchange" && form.exchangeProductId) {
      const exchIdx = allProducts.findIndex((p) => p.id === parseInt(form.exchangeProductId));
      if (exchIdx !== -1) {
        allProducts[exchIdx].stock = Math.max(0, allProducts[exchIdx].stock - qty);
        if (allProducts[exchIdx].stock === 0) allProducts[exchIdx].status = "Out of Stock";
        else if (allProducts[exchIdx].stock <= allProducts[exchIdx].minLevel) allProducts[exchIdx].status = "Low Stock";
      }
    }

    saveToStorage(STORAGE_KEYS.PRODUCTS, allProducts);
    logActivity("Return Processed", "return", `${returnId} — ${product?.name} x${qty} — ${form.refundType}`, "Admin");
    setReturns(getFromStorage<ReturnRecord>(STORAGE_KEYS.RETURNS));
    setProducts(allProducts);
    setForm({ saleId: "", productId: "", quantity: "1", refundType: "Cash", reason: "", exchangeProductId: "" });
    setModalOpen(false);
    toast({ title: "Return Processed", description: `${returnId} — ${form.refundType}` });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Returns & Refunds</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Process and track returns</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />New Return</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {returns.length === 0 ? (
            <p className="text-[14px] text-muted-foreground text-center py-12">No returns processed yet.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Return ID</th>
                <th className="label-text text-left p-3">Sale ID</th>
                <th className="label-text text-left p-3">Customer</th>
                <th className="label-text text-left p-3">Product</th>
                <th className="label-text text-right p-3">Qty</th>
                <th className="label-text text-left p-3">Refund Type</th>
                <th className="label-text text-left p-3">Date</th>
                <th className="label-text text-left p-3 pr-6">Status</th>
              </tr></thead>
              <tbody>
                {returns.map((r) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6 text-[14px] font-medium text-primary">{r.id}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{r.saleId}</td>
                    <td className="p-3 text-[14px] text-foreground">{r.customer}</td>
                    <td className="p-3 text-[14px] text-foreground">{r.product}</td>
                    <td className="p-3 text-[14px] text-right">{r.quantity}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{r.refundType}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{r.date}</td>
                    <td className="p-3 pr-6">
                      <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">{r.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle className="text-[18px]">Process Return</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <FormField label="Sale ID" required fieldType="select" placeholder="Select sale" value={form.saleId} onChange={set("saleId")} options={sales.map((s) => ({ label: `${s.id} — ${s.customer} — $${s.total.toFixed(2)}`, value: s.id }))} />
            {form.saleId && (
              <FormField label="Product" required fieldType="select" placeholder="Select product" value={form.productId} onChange={set("productId")} options={saleProductOptions} />
            )}
            <FormField label="Quantity" type="number" placeholder="1" value={form.quantity} onChange={set("quantity")} />
            <FormField label="Refund Type" required fieldType="select" value={form.refundType} onChange={set("refundType")} options={refundTypes} />
            {form.refundType === "Exchange" && (
              <FormField label="Exchange For" required fieldType="select" placeholder="Select product" value={form.exchangeProductId} onChange={set("exchangeProductId")}
                options={products.filter((p) => p.stock > 0).map((p) => ({ label: `${p.name} ($${p.sellPrice.toFixed(2)})`, value: String(p.id) }))} />
            )}
            <FormField label="Reason" fieldType="textarea" placeholder="Reason for return..." value={form.reason} onChange={set("reason")} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Process Return</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Returns;
