import React, { useState, useEffect } from "react";
import { Plus, Search, Bookmark, MoreHorizontal, Edit, Trash2, CheckCircle2, XCircle, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EmptyState from "@/components/EmptyState";
import { toast } from "sonner";

// Mock data for initial development
const MOCK_BRANDS = [
  { _id: "1", name: "Penguin Books", origin: "UK", status: "Active", description: "One of the world's most recognizable publishing brands." },
  { _id: "2", name: "Oxford Press", origin: "UK", status: "Active", description: "The largest university press in the world." },
  { _id: "3", name: "Faber-Castell", origin: "Germany", status: "Active", description: "High-quality writing and drawing instruments." },
  { _id: "4", name: "Moleskine", origin: "Italy", status: "Active", description: "Luxury notebooks and stationery products." },
  { _id: "5", name: "Random House", origin: "USA", status: "Inactive", description: "Major trade book publisher." },
];

const Brands = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [brands, setBrands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API fetch
    const timer = setTimeout(() => {
      setBrands(MOCK_BRANDS);
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      setBrands(brands.filter(b => b._id !== id));
      toast.success("Brand deleted successfully (mock)");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="page-title text-3xl font-bold tracking-tight">Brands</h1>
          <p className="text-muted-foreground mt-1">Manage publishers, manufacturers, and product brands.</p>
        </div>
        <Button className="flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all">
          <Plus className="h-4 w-4" />
          Add Brand
        </Button>
      </div>

      <Card className="p-4 border-none shadow-md bg-white/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search brands..."
              className="pl-9 h-11 bg-background border-muted shadow-sm focus:ring-2 focus:ring-primary/20 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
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
            <Card key={brand._id} className="p-5 hover:border-primary/30 transition-all shadow-sm hover:shadow-md border-muted group rounded-2xl bg-card">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    <Bookmark className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-none">{brand.name}</h3>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {brand.status === "Active" ? (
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
                    <DropdownMenuItem className="flex items-center gap-2 py-2 rounded-lg cursor-pointer">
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
          onAction={() => {}}
        />
      )}
    </div>
  );
};

export default Brands;