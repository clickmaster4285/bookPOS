import React, { useState, useMemo } from "react";
import { Search, Plus, Edit, Trash2, Eye, PackagePlus, AlertTriangle, LayoutGrid, ListFilter, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductImage from "@/components/ProductImage";
import StockAdjustModal from "./StockAdjustModal";
import { useGetAllProducts, useDeleteProduct, useGetProductStats } from "@/features/product.api";
import { toast } from "sonner";
import { getImageUrl } from "@/lib/utils";
import EmptyState from "@/components/EmptyState";

const stockBadge = (p) => {
  if (p.totalStock === 0)
    return <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0 text-[12px]">Out of Stock</Badge>;
  // Logic for low stock based on variants
  const isLow = p.variants?.some(v => v.stock <= v.minStockLevel);
  if (isLow)
    return <Badge variant="secondary" className="bg-warning/10 text-warning border-0 text-[12px]">Low Stock</Badge>;
  return <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">In Stock</Badge>;
};

const StockBar = ({ stock, minLevel, maxLevel }) => {
  const max = maxLevel || (minLevel > 0 ? minLevel * 5 : 100);
  const pct = Math.min(100, (stock / max) * 100);
  const color = stock === 0 ? "bg-destructive" : stock <= minLevel ? "bg-warning" : "bg-success";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[12px] font-medium text-muted-foreground w-8 text-right">{stock}</span>
    </div>
  );
};

const Products = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [adjustProduct, setAdjustProduct] = useState(null);

  // Fetch real data
  const { data: productsData, isLoading } = useGetAllProducts({
    search: searchTerm,
    category: categoryFilter !== "all" ? categoryFilter : undefined,
    // Note: Stock filter might need backend implementation or client-side filtering
  });

  const { data: stats } = useGetProductStats();
  const deleteMutation = useDeleteProduct();

  const products = useMemo(() => productsData?.products || [], [productsData]);

  // Client-side stock filtering for now if not supported by backend
  const filteredProducts = useMemo(() => {
    if (stockFilter === "all") return products;
    return products.filter(p => {
      if (stockFilter === "low") return p.variants?.some(v => v.stock <= v.minStockLevel && v.stock > 0);
      if (stockFilter === "out") return p.totalStock === 0;
      if (stockFilter === "in") return p.totalStock > 0 && !p.variants?.some(v => v.stock <= v.minStockLevel);
      return true;
    });
  }, [products, stockFilter]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteMutation.mutateAsync(id);
        toast.success("Product deleted successfully.");
      } catch (err) {
        // Error handled in hook
      }
    }
  };

  const categories = useMemo(() => stats?.categoryStats || [], [stats]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="page-title text-3xl font-bold tracking-tight">Products & Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage your catalog, variants, and stock levels.</p>
        </div>
        <Button onClick={() => navigate("/products/new")} className="shadow-lg shadow-primary/20 hover:scale-105 transition-all">
          <Plus className="h-4 w-4 mr-2" />Add Product
        </Button>
      </div>

      {/* Inventory summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Products</p>
              <p className="text-2xl font-bold text-foreground">{stats?.totalProducts || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Categories</p>
              <p className="text-2xl font-bold text-foreground">{categories.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-warning/10 flex items-center justify-center text-warning">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Low Stock</p>
              <p className="text-2xl font-bold text-foreground">
                {products.filter(p => p.variants?.some(v => v.stock <= v.minStockLevel && v.stock > 0)).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive">
              <PackagePlus className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Out of Stock</p>
              <p className="text-2xl font-bold text-foreground">
                {products.filter(p => p.totalStock === 0).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="catalog" className="space-y-6">
        <TabsList className="bg-white/50 backdrop-blur-sm border shadow-sm h-11">
          <TabsTrigger value="catalog" className="px-6">Catalog</TabsTrigger>
          <TabsTrigger value="stock" className="px-6">Stock Status</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog" className="space-y-6">
          <Card className="p-4 border-none shadow-md bg-white/50 backdrop-blur-sm">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search by name, SKU, or barcode..." 
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  className="h-11 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" 
                />
              </div>
              <div className="flex gap-3">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-45 h-11 bg-background">
                    <ListFilter className="h-4 w-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger className="w-45 h-11 bg-background">
                    <SelectValue placeholder="Stock Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="in">In Stock</SelectItem>
                    <SelectItem value="low">Low Stock</SelectItem>
                    <SelectItem value="out">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="p-4 pl-6 w-15"></th>
                      <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product</th>
                      <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</th>
                      <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Stock</th>
                      <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price Range</th>
                      <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                      <th className="text-right p-4 pr-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-muted/20">
                    {isLoading ? (
                      [1, 2, 3, 4, 5].map(i => (
                        <tr key={i}><td colSpan={7} className="p-4"><div className="h-12 animate-pulse bg-muted rounded-lg" /></td></tr>
                      ))
                    ) : filteredProducts.length > 0 ? (
                      filteredProducts.map((p) => {
                        const prices = p.variants?.map(v => v.priceHistory?.[v.priceHistory.length - 1]?.sellingPrice || 0) || [];
                        const minPrice = Math.min(...prices);
                        const maxPrice = Math.max(...prices);
                        const displayPrice = minPrice === maxPrice ? `$${minPrice.toFixed(2)}` : `$${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)}`;
                        
                        return (
                          <tr key={p._id} className="hover:bg-muted/10 transition-colors">
                            <td className="p-4 pl-6">
                              <ProductImage 
                                src={getImageUrl(p.variants?.[0]?.images?.[0])} 
                                alt={p.productName} 
                                size="sm" 
                                className="rounded-lg border shadow-sm"
                              />
                            </td>
                            <td className="p-4">
                              <div className="flex flex-col">
                                <span className="font-bold text-foreground">{p.productName}</span>
                                <span className="text-[11px] text-muted-foreground truncate max-w-50">{p.description}</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10">
                                {p.category?.name || "Uncategorized"}
                              </Badge>
                            </td>
                            <td className="p-4 text-right">
                              <span className="font-semibold">{p.totalStock}</span>
                              <p className="text-[10px] text-muted-foreground uppercase">{p.unit}</p>
                            </td>
                            <td className="p-4 text-right font-medium text-primary">
                              {prices.length > 0 ? displayPrice : "—"}
                            </td>
                            <td className="p-4">{stockBadge(p)}</td>
                            <td className="p-4 pr-6">
                              <div className="flex justify-end gap-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary" onClick={() => navigate(`/products/${p._id}`)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-blue-500/10 hover:text-blue-600" onClick={() => navigate(`/products/edit/${p._id}`)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(p._id, p.productName)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="p-12 text-center">
                          <EmptyState 
                            icon={Package} 
                            title="No products found" 
                            description="Try adjusting your filters or add a new product." 
                            actionText="Add Product" 
                            onAction={() => navigate("/products/new")} 
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stock">
          <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left p-4 pl-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product Variant</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-75">Stock Level</th>
                    <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current</th>
                    <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Min Level</th>
                    <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                    <th className="text-right p-4 pr-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/20">
                  {products.flatMap((p) => p.variants?.map((v) => (
                    <tr key={v._id} className="hover:bg-muted/10 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex flex-col">
                          <span className="font-medium">{p.productName}</span>
                          <span className="text-[11px] text-muted-foreground font-mono bg-muted/50 px-1.5 py-0.5 rounded w-fit">
                            {v.sku || "NO-SKU"}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <StockBar stock={v.stock} minLevel={v.minStockLevel} maxLevel={v.maxStockLevel} />
                      </td>
                      <td className={`p-4 text-right font-bold ${v.stock === 0 ? "text-destructive" : v.stock <= v.minStockLevel ? "text-warning" : "text-success"}`}>
                        {v.stock}
                      </td>
                      <td className="p-4 text-right text-muted-foreground">{v.minStockLevel}</td>
                      <td className="p-4">
                        {v.stock === 0 ? (
                          <Badge variant="destructive" className="bg-destructive/10 text-destructive hover:bg-destructive/10 border-0">Out</Badge>
                        ) : v.stock <= v.minStockLevel ? (
                          <Badge className="bg-warning/10 text-warning hover:bg-warning/10 border-0">Low</Badge>
                        ) : (
                          <Badge className="bg-success/10 text-success hover:bg-success/10 border-0">OK</Badge>
                        )}
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Button variant="outline" size="sm" className="h-8 text-[11px]" onClick={() => setAdjustProduct({ ...p, variantId: v._id })}>
                          <PackagePlus className="h-3.5 w-3.5 mr-1" />Adjust
                        </Button>
                      </td>
                    </tr>
                  )) || [])}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <StockAdjustModal product={adjustProduct} onClose={() => setAdjustProduct(null)} />
    </div>
  );
};

export default Products;