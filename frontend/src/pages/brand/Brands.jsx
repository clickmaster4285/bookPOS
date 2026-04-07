import React, { useState, useMemo } from "react";
import { Plus, Search, Bookmark, MoreHorizontal, Edit, Trash2, CheckCircle2, XCircle, Globe, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { toast } from "sonner";
import { useGetAllBrands, useDeleteBrand } from "@/features/brand.api";
import { useDebounce } from "@/hooks/useDebounce";
import { getImageUrl } from "@/lib/utils";
import BrandModal from "./BrandModal";

const Brands = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  
  // Debounce search term to reduce API calls
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Fetch brands with debounced filters
  const { data: brandsData, isLoading } = useGetAllBrands(
    { search: debouncedSearch, status: statusFilter !== "all" ? statusFilter : undefined }
  );

  const deleteMutation = useDeleteBrand();

  const brands = useMemo(() => {
    return brandsData?.data || [];
  }, [brandsData]);

  // Filter brands client-side for search (backend also supports search)
  const filteredBrands = useMemo(() => {
    if (!searchTerm) return brands;
    const searchLower = searchTerm.toLowerCase();
    return brands.filter(
      (brand) =>
        brand.name.toLowerCase().includes(searchLower) ||
        brand.brand_code?.toLowerCase().includes(searchLower) ||
        brand.origin?.toLowerCase().includes(searchLower)
    );
  }, [brands, searchTerm]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("Brand deleted successfully.");
      } catch (err) {
        toast.error("Delete Failed", {
          description: err.response?.data?.message || "Could not delete brand.",
        });
      }
    }
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingBrand(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingBrand(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="page-title text-3xl font-bold tracking-tight">Brands</h1>
          <p className="text-muted-foreground mt-1">Manage publishers, manufacturers, and product brands.</p>
        </div>
        <Button
          className="flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all"
          onClick={handleAdd}
        >
          <Plus className="h-4 w-4" />
          Add Brand
        </Button>
      </div>

      <Card className="p-4 border-none shadow-md bg-white/50 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search brands..."
              className="pl-9 h-11 bg-background border-muted shadow-sm focus:ring-2 focus:ring-primary/20 transition-all"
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

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 animate-pulse bg-muted rounded-2xl" />
          ))}
        </div>
      ) : filteredBrands.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBrands.map((brand) => (
            <Card
              key={brand._id}
              className="p-5 hover:border-primary/30 transition-all shadow-sm hover:shadow-md border-muted group rounded-2xl bg-card"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {brand.logo ? (
                    <img
                      src={getImageUrl(brand.logo)}
                      alt={brand.name}
                      className="h-14 w-14 rounded-2xl object-cover border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className={`h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 ${brand.logo ? 'hidden' : ''}`}
                  >
                    <Bookmark className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-none">{brand.name}</h3>
                    {brand.brand_code && (
                      <p className="text-xs text-muted-foreground mt-1">{brand.brand_code}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {brand.status === "ACTIVE" ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                          <CheckCircle2 className="h-2.5 w-2.5" /> Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                          <XCircle className="h-2.5 w-2.5" /> Inactive
                        </span>
                      )}
                      {brand.origin && (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                          <Globe className="h-2.5 w-2.5" /> {brand.origin}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-muted transition-colors">
                      <MoreHorizontal className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 p-1">
                    <DropdownMenuItem
                      className="flex items-center gap-2 py-2 rounded-lg cursor-pointer"
                      onClick={() => handleEdit(brand)}
                    >
                      <Edit className="h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="flex items-center gap-2 py-2 rounded-lg cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                      onClick={() => handleDelete(brand._id)}
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              {brand.description && (
                <p className="text-sm text-muted-foreground mt-4 line-clamp-2 leading-relaxed">
                  {brand.description}
                </p>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No brands found"
          description="Try adjusting your search or add a new brand to get started."
          actionText="Add Brand"
          onAction={handleAdd}
        />
      )}

      {/* Brand Modal */}
      <BrandModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        brandData={editingBrand}
      />
    </div>
  );
};

export default Brands;