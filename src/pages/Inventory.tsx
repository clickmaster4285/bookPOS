import { Search, PackagePlus } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Product } from "@/lib/seedData";

const Inventory = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => { setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS)); }, []);

  const filtered = products.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Inventory</h1><p className="text-[14px] text-muted-foreground mt-1">Track and manage stock levels</p></div>
        <Button><PackagePlus className="h-4 w-4 mr-2" />Adjust Stock</Button>
      </div>
      <Card className="border">
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder="Search inventory..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead><tr className="border-b bg-muted/50">
              <th className="label-text text-left p-3 pl-6">Product</th>
              <th className="label-text text-right p-3">Current Stock</th>
              <th className="label-text text-right p-3">Min Level</th>
              <th className="label-text text-left p-3">Supplier</th>
              <th className="label-text text-left p-3">Location</th>
              <th className="label-text text-left p-3">Status</th>
            </tr></thead>
            <tbody>
              {filtered.map((item) => {
                const isLow = item.stock > 0 && item.stock <= item.minLevel;
                const isOut = item.stock === 0;
                return (
                  <tr key={item.id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${isOut ? "bg-destructive/5" : isLow ? "bg-warning/5" : ""}`}>
                    <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{item.name}</td>
                    <td className={`p-3 text-[14px] text-right font-semibold ${isOut ? "text-destructive" : isLow ? "text-warning" : "text-foreground"}`}>{item.stock}</td>
                    <td className="p-3 text-[14px] text-right text-muted-foreground">{item.minLevel}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{item.supplier}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{item.shelfLocation || "—"}</td>
                    <td className="p-3">
                      {isOut ? <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0 text-[12px]">Out of Stock</Badge>
                        : isLow ? <Badge variant="secondary" className="bg-warning/10 text-warning border-0 text-[12px]">Low Stock</Badge>
                        : <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">In Stock</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Inventory;
