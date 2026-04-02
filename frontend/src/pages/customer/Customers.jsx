import { useState } from "react";
import { Search, Plus, Eye, Edit, Trash2, Phone, Mail, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetAllCustomers, useDeleteCustomer } from "@/features/customer.api";
import { useDebounce } from "@/hooks/useDebounce";
import EmptyState from "@/components/EmptyState";

const Customers = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  
  const { data, isLoading } = useGetAllCustomers({ search: debouncedSearch });
  const deleteMutation = useDeleteCustomer();

  const customers = data?.data || [];

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to deactivate customer "${name}"?`)) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (err) {
        // Error handled in mutation
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title text-3xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground mt-1">Manage customer profiles, loyalty points, and purchase history.</p>
        </div>
        <Button onClick={() => navigate("/customers/new")} className="shadow-lg shadow-primary/20 hover:scale-105 transition-all">
          <Plus className="h-4 w-4 mr-2" /> Add Customer
        </Button>
      </div>

      <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
        <CardHeader className="pb-4 border-b">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5 text-primary" /> Customer Directory
            </CardTitle>
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name, phone, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="p-12 text-center">
              <EmptyState
                icon={User}
                title="No customers found"
                description={search ? `No matches found for "${search}"` : "Start by adding your first customer to the system."}
                actionText={search ? "Clear Search" : "Add Customer"}
                onAction={() => search ? setSearch("") : navigate("/customers/new")}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-4 pl-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Customer</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Group</th>
                    <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spent</th>
                    <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Points</th>
                    <th className="text-right p-4 pr-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/20">
                  {customers.map((c) => (
                    <tr key={c._id} className="hover:bg-muted/10 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                            {c.firstName[0]}{c.lastName?.[0] || ''}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-foreground">{c.firstName} {c.lastName}</span>
                            <span className="text-[11px] text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded w-fit">
                              ID: {c.customerId}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                            <Phone className="h-3 w-3" /> {c.phonePrimary}
                          </div>
                          {c.email && (
                            <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                              <Mail className="h-3 w-3" /> {c.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={`
                          ${c.customerGroup === 'VIP' ? 'bg-purple-50 text-purple-600 border-purple-200' : 
                            c.customerGroup === 'Loyal' ? 'bg-blue-50 text-blue-600 border-blue-200' : 
                            'bg-muted/50 text-muted-foreground border-muted'}
                        `}>
                          {c.customerGroup}
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-medium text-foreground">
                        PKR {c.totalSpent?.toFixed(2) || '0.00'}
                      </td>
                      <td className="p-4 text-right font-bold text-primary">
                        {c.loyaltyPoints || 0}
                      </td>
                      <td className="p-4 pr-6">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary" onClick={() => navigate(`/customers/${c._id}`)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-blue-500/10 hover:text-blue-600" onClick={() => navigate(`/customers/edit/${c._id}`)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(c._id, `${c.firstName} ${c.lastName}`)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Customers;
