import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "@/hooks/use-toast";
import { addToStorage, generateId, getFromStorage, STORAGE_KEYS } from "@/lib/storage";

const discountTypes = [
   { label: "Percentage Off", value: "percentage" },
   { label: "Fixed Amount Off", value: "fixed" },
   { label: "Buy X Get Y Free", value: "buy_x_get_y" },
   { label: "Price Range", value: "price_range" },
   { label: "Product Specific", value: "product_specific" },
   { label: "Category", value: "category" },
];

export default function DiscountModal({ open, onOpenChange, onSaved }) {
   const [form, setForm] = useState({
      name: "", type: "percentage", value: "", startDate: "", endDate: "",
      couponCode: "", minPrice: "", maxPrice: "", buyQuantity: "", freeQuantity: "",
      applicableCategory: "",
   });
   const [products, setProducts] = useState([]);
   const [selectedProducts, setSelectedProducts] = useState([]);

   useEffect(() => {
      if (open) setProducts(getFromStorage(STORAGE_KEYS.PRODUCTS));
   }, [open]);

   const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));

   const categories = [...new Set(products.map((p) => p.category))];

   const handleSave = () => {
      if (!form.name || !form.value) {
         toast({ title: "Validation Error", description: "Name and value are required.", variant: "destructive" });
         return;
      }
      const discount = {
         id: generateId(),
         name: form.name,
         type: form.type,
         value: parseFloat(form.value),
         startDate: form.startDate,
         endDate: form.endDate,
         isActive: true,
         status: "Active",
         couponCode: form.couponCode || undefined,
         minPrice: form.minPrice ? parseFloat(form.minPrice) : undefined,
         maxPrice: form.maxPrice ? parseFloat(form.maxPrice) : undefined,
         buyQuantity: form.buyQuantity ? parseInt(form.buyQuantity) : undefined,
         freeQuantity: form.freeQuantity ? parseInt(form.freeQuantity) : undefined,
         applicableProducts: form.type === "product_specific" ? selectedProducts : undefined,
         applicableCategories: form.type === "category" && form.applicableCategory ? [form.applicableCategory] : undefined,
      };
      addToStorage(STORAGE_KEYS.DISCOUNTS, discount);
      toast({ title: "Discount Created", description: `"${form.name}" discount has been created.` });
      setForm({ name: "", type: "percentage", value: "", startDate: "", endDate: "", couponCode: "", minPrice: "", maxPrice: "", buyQuantity: "", freeQuantity: "", applicableCategory: "" });
      setSelectedProducts([]);
      onOpenChange(false);
      onSaved?.();
   };

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-[540px] max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="text-[18px]">Create Discount</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
               <FormField label="Discount Name" required placeholder="e.g. Summer Sale 20%" value={form.name} onChange={set("name")} />
               <FormField label="Discount Type" required fieldType="select" value={form.type} onChange={(v) => setForm((f) => ({ ...f, type: v }))} options={discountTypes} />
               <FormField label="Value" required type="number"
                  placeholder={form.type === "percentage" || form.type === "product_specific" || form.type === "category" || form.type === "price_range" ? "e.g. 20" : "e.g. 5.00"}
                  value={form.value} onChange={set("value")}
                  helper={form.type === "percentage" || form.type === "product_specific" || form.type === "category" || form.type === "price_range" ? "Percentage off" : form.type === "buy_x_get_y" ? "Number of free items" : "Fixed amount off"} />

               <FormField label="Coupon Code (optional)" placeholder="e.g. SAVE20" value={form.couponCode} onChange={set("couponCode")}
                  helper="If set, discount only applies when coupon is entered at checkout" />

               {form.type === "buy_x_get_y" && (
                  <div className="grid grid-cols-2 gap-4">
                     <FormField label="Buy Quantity" type="number" placeholder="e.g. 2" value={form.buyQuantity} onChange={set("buyQuantity")} />
                     <FormField label="Free Quantity" type="number" placeholder="e.g. 1" value={form.freeQuantity} onChange={set("freeQuantity")} />
                  </div>
               )}

               {form.type === "price_range" && (
                  <div className="grid grid-cols-2 gap-4">
                     <FormField label="Min Price" type="number" placeholder="e.g. 500" value={form.minPrice} onChange={set("minPrice")} />
                     <FormField label="Max Price" type="number" placeholder="e.g. 1000" value={form.maxPrice} onChange={set("maxPrice")} />
                  </div>
               )}

               {form.type === "category" && (
                  <FormField label="Category" fieldType="select" placeholder="Select category" value={form.applicableCategory} onChange={set("applicableCategory")}
                     options={categories.map((c) => ({ label: c, value: c }))} />
               )}

               {form.type === "product_specific" && (
                  <div>
                     <p className="text-[13px] font-medium text-foreground mb-2">Select Products</p>
                     <div className="border rounded-md p-2 max-h-[150px] overflow-y-auto space-y-1">
                        {products.map((p) => (
                           <label key={p.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer text-[13px]">
                              <input type="checkbox" checked={selectedProducts.includes(p.id)}
                                 onChange={(e) => setSelectedProducts(e.target.checked ? [...selectedProducts, p.id] : selectedProducts.filter((id) => id !== p.id))}
                                 className="rounded border-input" />
                              {p.name}
                           </label>
                        ))}
                     </div>
                  </div>
               )}

               <div className="grid grid-cols-2 gap-4">
                  <FormField label="Start Date" type="date" value={form.startDate} onChange={set("startDate")} />
                  <FormField label="End Date" type="date" value={form.endDate} onChange={set("endDate")} />
               </div>
            </div>
            <DialogFooter>
               <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
               <Button onClick={handleSave}>Save Discount</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
