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
import type { Employee } from "@/lib/seedData";

const roles = [
  { label: "Cashier", value: "cashier" },
  { label: "Manager", value: "manager" },
  { label: "Stock Clerk", value: "stock-clerk" },
  { label: "Admin", value: "admin" },
];

const EmployeeNew = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "", startDate: "", address: "" });
  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.name || !form.role) {
      toast({ title: "Validation Error", description: "Name and role are required.", variant: "destructive" });
      return;
    }
    const employee: Employee = {
      id: generateId(), name: form.name, email: form.email, phone: form.phone,
      role: form.role, startDate: form.startDate, address: form.address, status: "Active",
    };
    addToStorage(STORAGE_KEYS.EMPLOYEES, employee);
    toast({ title: "Employee Added", description: `"${form.name}" has been added as ${form.role}.` });
    navigate("/employees");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/employees")}><ArrowLeft className="h-4 w-4" /></Button>
        <div><h1 className="page-title">New Employee</h1><p className="text-[14px] text-muted-foreground mt-0.5">Add a new staff member</p></div>
      </div>
      <Card className="border">
        <CardContent className="p-6 space-y-8">
          <FormSection title="Personal Information">
            <FormField label="Full Name" required placeholder="Jane Smith" value={form.name} onChange={set("name")} />
            <FormField label="Email" type="email" placeholder="jane@store.com" value={form.email} onChange={set("email")} />
            <FormField label="Phone" type="tel" placeholder="(555) 123-4567" value={form.phone} onChange={set("phone")} />
            <FormField label="Address" fieldType="textarea" placeholder="Street address..." value={form.address} onChange={set("address")} />
          </FormSection>
          <Separator />
          <FormSection title="Employment Details">
            <FormField label="Role" required fieldType="select" placeholder="Select role" value={form.role} onChange={set("role")} options={roles} />
            <FormField label="Start Date" type="date" value={form.startDate} onChange={set("startDate")} />
          </FormSection>
          <Separator />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate("/employees")}>Cancel</Button>
            <Button onClick={handleSave}>Save Employee</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeNew;
