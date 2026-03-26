import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "@/hooks/use-toast";

const products = [
   { label: "The Great Gatsby", value: "gatsby" },
   { label: "1984 by George Orwell", value: "1984" },
   { label: "Moleskine Classic A5", value: "moleskine" },
   { label: "Pilot G2 Pen (Black)", value: "pilot-g2" },
];

const variantTypes = [
   { label: "Color", value: "color" },
   { label: "Size", value: "size" },
   { label: "Edition", value: "edition" },
   { label: "Format", value: "format" },
];

export default function VariantModal({ open, onOpenChange }) {
   const [form, setForm] = useState({ product: "", type: "", value: "", barcode: "", price: "", stock: "" });
   const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));

   const handleSave = () => {
      if (!form.product || !form.type || !form.value) {
         toast({ title: "Validation Error", description: "Product, type, and value are required.", variant: "destructive" });
         return;
      }
      toast({ title: "Variant Added", description: `Variant "${form.value}" has been created.` });
      setForm({ product: "", type: "", value: "", barcode: "", price: "", stock: "" });
      onOpenChange(false);
   };

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
               <DialogTitle className="text-[18px]">Add Variant</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
               <FormField label="Product" required fieldType="select" placeholder="Select product" value={form.product} onChange={set("product")} options={products} />
               <FormField label="Variant Type" required fieldType="select" placeholder="Select type" value={form.type} onChange={set("type")} options={variantTypes} />
               <FormField label="Variant Value" required placeholder="e.g. Red, Large, Hardcover" value={form.value} onChange={set("value")} />
               <FormField label="Barcode" placeholder="Scan or enter barcode" value={form.barcode} onChange={set("barcode")} />
               <div className="grid grid-cols-2 gap-4">
                  <FormField label="Price" type="number" placeholder="0.00" value={form.price} onChange={set("price")} />
                  <FormField label="Stock" type="number" placeholder="0" value={form.stock} onChange={set("stock")} />
               </div>
            </div>
            <DialogFooter>
               <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
               <Button onClick={handleSave}>Save Variant</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
