import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { toast } from "@/hooks/use-toast";
import { addToStorage, generateId, STORAGE_KEYS } from "@/lib/storage";
import type { Customer } from "@/lib/seedData";

const CustomerNew = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", loyaltyPoints: "", creditBalance: "" });
  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.name) {
      toast({ title: "Validation Error", description: "Customer name is required.", variant: "destructive" });
      return;
    }
    const customer: Customer = {
      id: generateId(), name: form.name, phone: form.phone, email: form.email, address: form.address,
      purchases: 0, points: parseInt(form.loyaltyPoints) || 0, creditBalance: parseFloat(form.creditBalance) || 0,
    };
    addToStorage(STORAGE_KEYS.CUSTOMERS, customer);
    toast({ title: "Customer Created", description: `"${form.name}" has been added.` });
    navigate("/customers");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/customers")}><ArrowLeft className="h-4 w-4" /></Button>
        <div><h1 className="page-title">New Customer</h1><p className="text-[14px] text-muted-foreground mt-0.5">Add a new customer profile</p></div>
      </div>
      <Card className="border">
        <CardContent className="p-6 space-y-8">
          <FormSection title="Contact Information">
            <FormField label="Full Name" required placeholder="John Doe" value={form.name} onChange={set("name")} />
            <FormField label="Phone" type="tel" placeholder="(555) 123-4567" value={form.phone} onChange={set("phone")} />
            <FormField label="Email" type="email" placeholder="john@example.com" value={form.email} onChange={set("email")} />
            <FormField label="Address" fieldType="textarea" placeholder="Street address..." value={form.address} onChange={set("address")} />
          </FormSection>
          <Separator />
          <FormSection title="Loyalty & Credit">
            <FormField label="Loyalty Points" type="number" placeholder="0" value={form.loyaltyPoints} onChange={set("loyaltyPoints")} helper="Starting loyalty points balance" />
            <FormField label="Credit Balance" type="number" placeholder="0.00" value={form.creditBalance} onChange={set("creditBalance")} helper="Store credit in dollars" />
          </FormSection>
          <Separator />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate("/customers")}>Cancel</Button>
            <Button onClick={handleSave}>Save Customer</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerNew;
