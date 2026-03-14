import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "@/hooks/use-toast";
import { addToStorage, generateId, STORAGE_KEYS } from "@/lib/storage";
import type { Discount } from "@/lib/seedData";

const discountTypes = [
  { label: "Percentage", value: "percentage" },
  { label: "Fixed Amount", value: "fixed" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

export default function DiscountModal({ open, onOpenChange, onSaved }: Props) {
  const [form, setForm] = useState({ name: "", type: "percentage", value: "", startDate: "", endDate: "" });
  const set = (key: string) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  const handleSave = () => {
    if (!form.name || !form.value) {
      toast({ title: "Validation Error", description: "Name and value are required.", variant: "destructive" });
      return;
    }
    const discount: Discount = {
      id: generateId(), name: form.name, type: form.type, value: parseFloat(form.value),
      startDate: form.startDate, endDate: form.endDate, status: "Active",
    };
    addToStorage(STORAGE_KEYS.DISCOUNTS, discount);
    toast({ title: "Discount Created", description: `"${form.name}" discount has been created.` });
    setForm({ name: "", type: "percentage", value: "", startDate: "", endDate: "" });
    onOpenChange(false);
    onSaved?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader><DialogTitle className="text-[18px]">Create Discount</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <FormField label="Discount Name" required placeholder="e.g. Summer Sale 20%" value={form.name} onChange={set("name")} />
          <FormField label="Discount Type" required fieldType="select" value={form.type} onChange={set("type")} options={discountTypes} />
          <FormField label="Discount Value" required type="number" placeholder={form.type === "percentage" ? "e.g. 20" : "e.g. 5.00"} value={form.value} onChange={set("value")} helper={form.type === "percentage" ? "Percentage off" : "Fixed amount off"} />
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
