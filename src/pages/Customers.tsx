import { useState } from "react";
import { Search, Plus, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const customersData = [
  { id: 1, name: "Sarah Johnson", phone: "(555) 123-4567", email: "sarah@email.com", purchases: 23, points: 460 },
  { id: 2, name: "Michael Chen", phone: "(555) 234-5678", email: "mchen@email.com", purchases: 15, points: 300 },
  { id: 3, name: "Emily Davis", phone: "(555) 345-6789", email: "emily.d@email.com", purchases: 42, points: 840 },
  { id: 4, name: "James Wilson", phone: "(555) 456-7890", email: "jwilson@email.com", purchases: 8, points: 160 },
  { id: 5, name: "Olivia Martinez", phone: "(555) 567-8901", email: "olivia.m@email.com", purchases: 31, points: 620 },
];

const Customers = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const filtered = customersData.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage customer profiles and loyalty</p>
        </div>
        <Button onClick={() => navigate("/customers/new")}><Plus className="h-4 w-4 mr-2" />Add Customer</Button>
      </div>
      <Card className="border">
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead><tr className="border-b bg-muted/50">
              <th className="label-text text-left p-3 pl-6">Customer Name</th>
              <th className="label-text text-left p-3">Phone</th>
              <th className="label-text text-left p-3">Email</th>
              <th className="label-text text-right p-3">Purchases</th>
              <th className="label-text text-right p-3">Loyalty Points</th>
              <th className="label-text text-right p-3 pr-6">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{c.name}</td>
                  <td className="p-3 text-[14px] text-muted-foreground">{c.phone}</td>
                  <td className="p-3 text-[14px] text-muted-foreground">{c.email}</td>
                  <td className="p-3 text-[14px] text-right font-medium">{c.purchases}</td>
                  <td className="p-3 text-[14px] text-right font-medium text-primary">{c.points}</td>
                  <td className="p-3 pr-6 text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Customers;
