import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "@/hooks/use-toast";
import { addToStorage, generateId, STORAGE_KEYS } from "@/lib/storage";
import type { Supplier } from "@/lib/seedData";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

export default function SupplierModal({ open, onOpenChange, onSaved }: Props) {
  const [form, setForm] = useState({ name: "", contact: "", phone: "", email: "", address: "" });
  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.name) {
      toast({ title: "Validation Error", description: "Supplier name is required.", variant: "destructive" });
      return;
    }
    const supplier: Supplier = {
      id: generateId(), name: form.name, contact: form.contact, phone: form.phone, email: form.email,
      address: form.address, productsSupplied: 0, status: "Active",
    };
    addToStorage(STORAGE_KEYS.SUPPLIERS, supplier);
    toast({ title: "Supplier Added", description: `"${form.name}" has been added.` });
    setForm({ name: "", contact: "", phone: "", email: "", address: "" });
    onOpenChange(false);
    onSaved?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader><DialogTitle className="text-[18px]">Add Supplier</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <FormField label="Supplier Name" required placeholder="e.g. Penguin Books" value={form.name} onChange={set("name")} />
          <FormField label="Contact Person" placeholder="Full name" value={form.contact} onChange={set("contact")} />
          <FormField label="Phone" type="tel" placeholder="(555) 123-4567" value={form.phone} onChange={set("phone")} />
          <FormField label="Email" type="email" placeholder="contact@supplier.com" value={form.email} onChange={set("email")} />
          <FormField label="Address" fieldType="textarea" placeholder="Business address..." value={form.address} onChange={set("address")} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Supplier</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
