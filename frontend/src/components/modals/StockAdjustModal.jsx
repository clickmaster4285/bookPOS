import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { getFromStorage, saveToStorage, addToStorage, generateId, STORAGE_KEYS } from "@/lib/storage";
import { logActivity } from "@/lib/activityLog";
import { toast } from "@/hooks/use-toast";
const adjustmentTypes = [
    { label: "Add Stock", value: "ADD" },
    { label: "Remove Stock", value: "REMOVE" },
    { label: "Set Stock (Adjust)", value: "ADJUST" },
];
export default function StockAdjustModal({ product, onClose, onSaved }) {
    const [form, setForm] = useState({ type: "ADD", quantity: "", reason: "" });
    const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));
    if (!product)
        return null;
    const handleSave = () => {
        const qty = parseInt(form.quantity);
        if (!qty || qty <= 0) {
            toast({ title: "Invalid Quantity", variant: "destructive" });
            return;
        }
        const products = getFromStorage(STORAGE_KEYS.PRODUCTS);
        const idx = products.findIndex((p) => p.id === product.id);
        if (idx === -1)
            return;
        const previousStock = products[idx].stock;
        let newStock = previousStock;
        if (form.type === "ADD")
            newStock = previousStock + qty;
        else if (form.type === "REMOVE")
            newStock = Math.max(0, previousStock - qty);
        else if (form.type === "ADJUST")
            newStock = qty;
        products[idx].stock = newStock;
        if (newStock === 0)
            products[idx].status = "Out of Stock";
        else if (newStock <= products[idx].minLevel)
            products[idx].status = "Low Stock";
        else
            products[idx].status = "Active";
        saveToStorage(STORAGE_KEYS.PRODUCTS, products);
        const adjustment = {
            id: generateId(),
            productId: product.id,
            productName: product.name,
            type: form.type,
            quantity: qty,
            previousStock,
            newStock,
            reason: form.reason || "Manual adjustment",
            createdBy: "Admin",
            createdAt: new Date().toISOString(),
        };
        addToStorage(STORAGE_KEYS.STOCK_HISTORY, adjustment);
        logActivity("Stock Adjusted", "inventory", `${product.name}: ${previousStock} → ${newStock} (${form.type})`, "Admin");
        toast({ title: "Stock Updated", description: `${product.name}: ${previousStock} → ${newStock}` });
        setForm({ type: "ADD", quantity: "", reason: "" });
        onClose();
        onSaved?.();
    };
    return (<Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader><DialogTitle className="text-[18px]">Adjust Stock — {product.name}</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
            <div><p className="label-text">Current Stock</p><p className="text-xl font-semibold text-foreground">{product.stock}</p></div>
            <div><p className="label-text">Min Level</p><p className="text-xl font-semibold text-muted-foreground">{product.minLevel}</p></div>
            {product.maxLevel && <div><p className="label-text">Max Level</p><p className="text-xl font-semibold text-muted-foreground">{product.maxLevel}</p></div>}
          </div>
          <FormField label="Adjustment Type" required fieldType="select" value={form.type} onChange={set("type")} options={adjustmentTypes}/>
          <FormField label="Quantity" required type="number" placeholder="Enter quantity" value={form.quantity} onChange={set("quantity")}/>
          <FormField label="Reason" fieldType="textarea" placeholder="Reason for adjustment..." value={form.reason} onChange={set("reason")}/>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Update Stock</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
