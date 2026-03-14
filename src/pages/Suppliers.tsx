import { useState } from "react";
import { Search, Plus, Edit, Trash2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";
import SupplierModal from "@/components/modals/SupplierModal";

interface Supplier {
  id: number;
  name: string;
  contact: string;
  phone: string;
  email: string;
  productsSupplied: number;
  status: string;
}

const suppliersData: Supplier[] = [];

const Suppliers = () => {
  const [search, setSearch] = useState("");
  const [suppliers] = useState<Supplier[]>(suppliersData);
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = suppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  if (suppliers.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Suppliers</h1>
            <p className="text-[14px] text-muted-foreground mt-1">Manage your product suppliers</p>
          </div>
          <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Supplier</Button>
        </div>
        <Card className="border">
          <CardContent className="p-0">
            <EmptyState
              icon={Truck}
              title="No Suppliers Yet"
              description="Suppliers help you track where products come from. Add your first supplier to get started."
              actionLabel="Add Supplier"
              onAction={() => setModalOpen(true)}
            />
          </CardContent>
        </Card>
        <SupplierModal open={modalOpen} onOpenChange={setModalOpen} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Suppliers</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage your product suppliers</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Supplier</Button>
      </div>

      <Card className="border">
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search suppliers..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Supplier Name</th>
                <th className="label-text text-left p-3">Contact Person</th>
                <th className="label-text text-left p-3">Phone</th>
                <th className="label-text text-left p-3">Email</th>
                <th className="label-text text-right p-3">Products</th>
                <th className="label-text text-left p-3">Status</th>
                <th className="label-text text-right p-3 pr-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{s.name}</td>
                  <td className="p-3 text-[14px] text-muted-foreground">{s.contact}</td>
                  <td className="p-3 text-[14px] text-muted-foreground">{s.phone}</td>
                  <td className="p-3 text-[14px] text-muted-foreground">{s.email}</td>
                  <td className="p-3 text-[14px] text-right font-medium">{s.productsSupplied}</td>
                  <td className="p-3">
                    <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">{s.status}</Badge>
                  </td>
                  <td className="p-3 pr-6">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <SupplierModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
};

export default Suppliers;
