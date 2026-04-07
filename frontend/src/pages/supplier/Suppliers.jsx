import React, { useState, useMemo } from "react";
import { Search, Plus, Edit, Trash2, Truck, MoreHorizontal, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import EmptyState from "@/components/EmptyState";
import SupplierModal from "./SupplierModal";
import { useGetAllSuppliers, useDeleteSupplier } from "@/features/supplier.api";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "sonner";

const Suppliers = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  
  // Debounce search term to reduce API calls
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Fetch suppliers with debounced filters
  const { data: suppliersData, isLoading } = useGetAllSuppliers({
    search: debouncedSearch,
    status: statusFilter !== "all" ? statusFilter : undefined
  });

  const deleteMutation = useDeleteSupplier();

  const suppliers = useMemo(() => {
    return suppliersData?.data || [];
  }, [suppliersData]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("Supplier deleted successfully.");
      } catch (err) {
        toast.error("Delete Failed", {
          description: err.response?.data?.message || "Could not delete supplier.",
        });
      }
    }
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingSupplier(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingSupplier(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="page-title text-3xl font-bold tracking-tight">Suppliers</h1>
          <p className="text-muted-foreground mt-1">Manage your publishers and product vendors.</p>
        </div>
        <Button
          className="flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all"
          onClick={handleAdd}
        >
          <Plus className="h-4 w-4" />
          Add Supplier
        </Button>
      </div>

      <Card className="p-4 border-none shadow-md bg-white/50 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search suppliers..."
              className="h-11 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-45 h-11">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 animate-pulse bg-muted rounded-lg" />
              ))}
            </div>
          ) : suppliers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-4 pl-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Supplier</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Communication</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Location</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="text-right p-4 pr-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/20">
                  {suppliers.map((s) => (
                    <tr key={s._id} className="hover:bg-muted/10 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground">{s.name}</span>
                          <span className="text-[11px] text-muted-foreground">{s.supplier_code}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-sm font-medium">{s.contactPerson || "—"}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          {s.phone && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Phone className="h-3 w-3" /> {s.phone}
                            </div>
                          )}
                          {s.email && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Mail className="h-3 w-3" /> {s.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        {s.address?.city ? (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" /> {s.address.city}, {s.address.country}
                          </div>
                        ) : "—"}
                      </td>
                      <td className="p-4">
                        <Badge 
                          variant="secondary" 
                          className={s.status === 'ACTIVE' 
                            ? "bg-green-50 text-green-700 border-green-100" 
                            : "bg-gray-50 text-gray-600 border-gray-100"
                          }
                        >
                          {s.status}
                        </Badge>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem className="cursor-pointer" onClick={() => handleEdit(s)}>
                              <Edit className="h-4 w-4 mr-2" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer text-destructive focus:text-destructive" 
                              onClick={() => handleDelete(s._id, s.name)}
                            >
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12">
              <EmptyState
                icon={Truck}
                title="No suppliers found"
                description={searchTerm ? "No suppliers match your search." : "Add your first supplier to get started."}
                actionText="Add Supplier"
                onAction={handleAdd}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <SupplierModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        supplierData={editingSupplier}
      />
    </div>
  );
};

export default Suppliers;