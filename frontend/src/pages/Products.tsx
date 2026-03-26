import { useState, useEffect } from "react";
import { Search, Plus, Edit, Trash2, Eye, PackagePlus, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductImage from "@/components/ProductImage";
import StockAdjustModal from "@/components/modals/StockAdjustModal";
import { getFromStorage, deleteFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Product } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

const stockBadge = (p: Product) => {
  if (p.stock === 0) return <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0 text-[12px]">Out of Stock</Badge>;
  if (p.stock <= p.minLevel) return <Badge variant="secondary" className="bg-warning/10 text-warning border-0 text-[12px]">Low Stock</Badge>;
  return <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">In Stock</Badge>;
};

const StockBar = ({ stock, minLevel, maxLevel }: { stock: number; minLevel: number; maxLevel?: number }) => {
  const max = maxLevel || minLevel * 5;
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
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);

  const reload = () => setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS));
  useEffect(() => { reload(); }, []);

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || p.category === categoryFilter;
    const matchStock =
      stockFilter === "all" ||
      (stockFilter === "low" && p.stock <= p.minLevel && p.stock > 0) ||
      (stockFilter === "out" && p.stock === 0) ||
      (stockFilter === "in" && p.stock > p.minLevel);
    return matchSearch && matchCategory && matchStock;
  });

  const handleDelete = (id: number, name: string) => {
    deleteFromStorage(STORAGE_KEYS.PRODUCTS, id);
    reload();
    toast({ title: "Product Deleted", description: `"${name}" has been removed.` });
  };

  const categories = [...new Set(products.map((p) => p.category))];
  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= p.minLevel);
  const outOfStock = products.filter((p) => p.stock === 0);
  const reorderSuggestions = products.filter((p) => p.reorderPoint && p.stock <= p.reorderPoint && p.stock > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Products & Inventory</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage catalog and stock levels</p>
        </div>
        <Button onClick={() => navigate("/products/new")}><Plus className="h-4 w-4 mr-2" />Add Product</Button>
      </div>

      {/* Inventory summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <p className="label-text">Total Products</p>
            <p className="text-2xl font-semibold text-foreground mt-1">{products.length}</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="label-text">Total Stock</p>
            <p className="text-2xl font-semibold text-foreground mt-1">{products.reduce((s, p) => s + p.stock, 0)}</p>
          </CardContent>
        </Card>
        <Card className={`border ${lowStockProducts.length > 0 ? "border-warning/30" : ""}`}>
          <CardContent className="p-4">
            <p className="label-text">Low Stock</p>
            <p className={`text-2xl font-semibold mt-1 ${lowStockProducts.length > 0 ? "text-warning" : "text-foreground"}`}>{lowStockProducts.length}</p>
          </CardContent>
        </Card>
        <Card className={`border ${outOfStock.length > 0 ? "border-destructive/30" : ""}`}>
          <CardContent className="p-4">
            <p className="label-text">Out of Stock</p>
            <p className={`text-2xl font-semibold mt-1 ${outOfStock.length > 0 ? "text-destructive" : "text-foreground"}`}>{outOfStock.length}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="catalog" className="space-y-4">
        <TabsList>
          <TabsTrigger value="catalog">Product Catalog</TabsTrigger>
          <TabsTrigger value="stock">Stock Levels</TabsTrigger>
          {reorderSuggestions.length > 0 && (
            <TabsTrigger value="reorder" className="gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />Reorder ({reorderSuggestions.length})
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="catalog">
          <Card className="border">
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="text" placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)}
                    className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={stockFilter} onValueChange={setStockFilter}>
                  <SelectTrigger className="w-[160px]"><SelectValue placeholder="Stock Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stock</SelectItem>
                    <SelectItem value="in">In Stock</SelectItem>
                    <SelectItem value="low">Low Stock</SelectItem>
                    <SelectItem value="out">Out of Stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="label-text text-left p-3 pl-6 w-[50px]"></th>
                      <th className="label-text text-left p-3">Product</th>
                      <th className="label-text text-left p-3">Category</th>
                      <th className="label-text text-right p-3">Stock</th>
                      <th className="label-text text-right p-3">Buy</th>
                      <th className="label-text text-right p-3">Sell</th>
                      <th className="label-text text-left p-3">Supplier</th>
                      <th className="label-text text-left p-3">Status</th>
                      <th className="label-text text-right p-3 pr-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr key={p.id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${p.stock === 0 ? "bg-destructive/5" : p.stock <= p.minLevel ? "bg-warning/5" : ""}`}>
                        <td className="p-3 pl-6"><ProductImage src={p.image} alt={p.name} size="sm" /></td>
                        <td className="p-3 text-[14px] font-medium text-foreground">{p.name}</td>
                        <td className="p-3 text-[14px] text-muted-foreground">{p.category}</td>
                        <td className="p-3 text-[14px] text-right font-medium">{p.stock}</td>
                        <td className="p-3 text-[14px] text-right text-muted-foreground">${p.buyPrice.toFixed(2)}</td>
                        <td className="p-3 text-[14px] text-right font-medium">${p.sellPrice.toFixed(2)}</td>
                        <td className="p-3 text-[14px] text-muted-foreground">{p.supplier}</td>
                        <td className="p-3">{stockBadge(p)}</td>
                        <td className="p-3 pr-6">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Adjust Stock" onClick={() => setAdjustProduct(p)}><PackagePlus className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/products/${p.id}`)}><Eye className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/products/${p.id}`)}><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(p.id, p.name)}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stock">
          <Card className="border">
            <CardContent className="p-0">
              <table className="w-full">
                <thead><tr className="border-b bg-muted/50">
                  <th className="label-text text-left p-3 pl-6">Product</th>
                  <th className="label-text text-left p-3 w-[200px]">Stock Level</th>
                  <th className="label-text text-right p-3">Current</th>
                  <th className="label-text text-right p-3">Min</th>
                  <th className="label-text text-right p-3">Max</th>
                  <th className="label-text text-left p-3">Location</th>
                  <th className="label-text text-left p-3">Status</th>
                  <th className="label-text text-right p-3 pr-6">Action</th>
                </tr></thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${p.stock === 0 ? "bg-destructive/5" : p.stock <= p.minLevel ? "bg-warning/5" : ""}`}>
                      <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{p.name}</td>
                      <td className="p-3"><StockBar stock={p.stock} minLevel={p.minLevel} maxLevel={p.maxLevel} /></td>
                      <td className={`p-3 text-[14px] text-right font-semibold ${p.stock === 0 ? "text-destructive" : p.stock <= p.minLevel ? "text-warning" : "text-foreground"}`}>{p.stock}</td>
                      <td className="p-3 text-[14px] text-right text-muted-foreground">{p.minLevel}</td>
                      <td className="p-3 text-[14px] text-right text-muted-foreground">{p.maxLevel || "—"}</td>
                      <td className="p-3 text-[14px] text-muted-foreground">{p.shelfLocation || "—"}</td>
                      <td className="p-3">{stockBadge(p)}</td>
                      <td className="p-3 pr-6 text-right">
                        <Button variant="outline" size="sm" onClick={() => setAdjustProduct(p)}>
                          <PackagePlus className="h-3.5 w-3.5 mr-1" />Adjust
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        {reorderSuggestions.length > 0 && (
          <TabsContent value="reorder">
            <Card className="border">
              <CardContent className="p-0">
                <table className="w-full">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="label-text text-left p-3 pl-6">Product</th>
                    <th className="label-text text-left p-3">Supplier</th>
                    <th className="label-text text-right p-3">Current</th>
                    <th className="label-text text-right p-3">Reorder Point</th>
                    <th className="label-text text-right p-3">Suggested Qty</th>
                    <th className="label-text text-right p-3 pr-6">Est. Cost</th>
                  </tr></thead>
                  <tbody>
                    {reorderSuggestions.map((p) => {
                      const reorderQty = (p.maxLevel || p.minLevel * 3) - p.stock;
                      return (
                        <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{p.name}</td>
                          <td className="p-3 text-[14px] text-muted-foreground">{p.supplier}</td>
                          <td className="p-3 text-[14px] text-right text-warning font-medium">{p.stock}</td>
                          <td className="p-3 text-[14px] text-right text-muted-foreground">{p.reorderPoint}</td>
                          <td className="p-3 text-[14px] text-right font-semibold text-primary">{reorderQty}</td>
                          <td className="p-3 pr-6 text-[14px] text-right text-muted-foreground">${(reorderQty * p.buyPrice).toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      <StockAdjustModal
        product={adjustProduct}
        onClose={() => setAdjustProduct(null)}
        onSaved={reload}
      />
    </div>
  );
};

export default Products;
