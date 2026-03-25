import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { toast } from "@/hooks/use-toast";
import { addToStorage, generateId, STORAGE_KEYS } from "@/lib/storage";
import { logActivity } from "@/lib/activityLog";
import type { Employee, EmployeePermissions, defaultPermissions as defaultPermsType } from "@/lib/seedData";
import { defaultPermissions } from "@/lib/seedData";

const roles = [
  { label: "Cashier", value: "cashier" },
  { label: "Manager", value: "manager" },
  { label: "Stock Clerk", value: "stock-clerk" },
  { label: "Admin", value: "admin" },
];

const EmployeeNew = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", role: "", startDate: "", address: "" });
  const [permissions, setPermissions] = useState<EmployeePermissions>(defaultPermissions.cashier);
  const set = (key: string) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === "role" && defaultPermissions[value]) {
      setPermissions(defaultPermissions[value]);
    }
  };

  const togglePerm = (key: keyof EmployeePermissions) => {
    setPermissions((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleSave = () => {
    if (!form.name || !form.role) {
      toast({ title: "Validation Error", description: "Name and role are required.", variant: "destructive" });
      return;
    }
    const employee: Employee = {
      id: generateId(), name: form.name, email: form.email, phone: form.phone,
      role: form.role, startDate: form.startDate, address: form.address, status: "Active",
      permissions,
    };
    addToStorage(STORAGE_KEYS.EMPLOYEES, employee);
    logActivity("Employee Added", "employee", `${form.name} as ${form.role}`, "Admin");
    toast({ title: "Employee Added", description: `"${form.name}" has been added as ${form.role}.` });
    navigate("/employees");
  };

  const permissionLabels: { key: keyof EmployeePermissions; label: string }[] = [
    { key: "canAddItem", label: "Can add items to cart" },
    { key: "canRemoveItem", label: "Can remove items from cart" },
    { key: "canApplyCoupon", label: "Can apply coupons" },
    { key: "canEditPrice", label: "Can edit prices" },
    { key: "canAdjustStock", label: "Can adjust stock" },
    { key: "canViewReports", label: "Can view reports" },
  ];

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
          <FormSection title="Permissions">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Label className="text-[13px] font-medium text-foreground w-48">Max Discount %</Label>
                <input type="number" min="0" max="100" value={permissions.maxDiscountPercent}
                  onChange={(e) => setPermissions((p) => ({ ...p, maxDiscountPercent: parseInt(e.target.value) || 0 }))}
                  className="h-9 w-24 rounded-md border bg-background px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              {permissionLabels.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="text-[13px] font-medium text-foreground">{label}</Label>
                  <Switch checked={permissions[key] as boolean} onCheckedChange={() => togglePerm(key)} />
                </div>
              ))}
            </div>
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
