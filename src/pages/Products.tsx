import { useState } from "react";
import { Search, Plus, Edit, Trash2, Eye, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import ProductImage from "@/components/ProductImage";

const productsData = [
  { id: 1, name: "The Great Gatsby", category: "Books", stock: 45, buyPrice: 8.00, sellPrice: 14.99, supplier: "Penguin Books", status: "Active", image: null },
  { id: 2, name: "1984 by George Orwell", category: "Books", stock: 32, buyPrice: 7.50, sellPrice: 12.99, supplier: "Penguin Books", status: "Active", image: null },
  { id: 3, name: "Moleskine Classic A5", category: "Notebooks", stock: 3, buyPrice: 12.00, sellPrice: 19.95, supplier: "Moleskine SPA", status: "Low Stock", image: null },
  { id: 4, name: "Field Notes 3-Pack", category: "Notebooks", stock: 67, buyPrice: 5.50, sellPrice: 9.95, supplier: "Field Notes Brand", status: "Active", image: null },
  { id: 5, name: "Pilot G2 Pen (Black)", category: "Pens", stock: 120, buyPrice: 1.80, sellPrice: 3.49, supplier: "Pilot Corp", status: "Active", image: null },
  { id: 6, name: "Prismacolor 24 Set", category: "Art Supplies", stock: 0, buyPrice: 18.00, sellPrice: 29.99, supplier: "Newell Brands", status: "Out of Stock", image: null },
  { id: 7, name: "Harry Potter Box Set", category: "Books", stock: 15, buyPrice: 30.00, sellPrice: 49.99, supplier: "Bloomsbury", status: "Active", image: null },
  { id: 8, name: "Leuchtturm1917 A5", category: "Notebooks", stock: 2, buyPrice: 15.00, sellPrice: 24.95, supplier: "Leuchtturm1917", status: "Low Stock", image: null },
  { id: 9, name: "Tombow Dual Brush", category: "Art Supplies", stock: 28, buyPrice: 11.00, sellPrice: 18.99, supplier: "Tombow USA", status: "Active", image: null },
  { id: 10, name: "Book Stand Holder", category: "Accessories", stock: 41, buyPrice: 9.00, sellPrice: 15.99, supplier: "Generic Supply", status: "Active", image: null },
];

const statusBadge = (status: string) => {
  switch (status) {
    case "Active": return <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">Active</Badge>;
    case "Low Stock": return <Badge variant="secondary" className="bg-warning/10 text-warning border-0 text-[12px]">Low Stock</Badge>;
    case "Out of Stock": return <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0 text-[12px]">Out of Stock</Badge>;
    default: return <Badge variant="secondary">{status}</Badge>;
  }
};

const Products = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const filtered = productsData.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || p.category === categoryFilter;
    const matchStock =
      stockFilter === "all" ||
      (stockFilter === "low" && p.stock <= 5 && p.stock > 0) ||
      (stockFilter === "out" && p.stock === 0) ||
      (stockFilter === "in" && p.stock > 5);
    return matchSearch && matchCategory && matchStock;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage your product catalog</p>
        </div>
        <Button onClick={() => navigate("/products/new")}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      <Card className="border">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-9 w-full rounded-md border bg-background pl-9 pr-3 text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Books">Books</SelectItem>
                <SelectItem value="Notebooks">Notebooks</SelectItem>
                <SelectItem value="Pens">Pens</SelectItem>
                <SelectItem value="Art Supplies">Art Supplies</SelectItem>
                <SelectItem value="Accessories">Accessories</SelectItem>
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-[160px]">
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
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="label-text text-left p-3 pl-6 w-[50px]"></th>
                  <th className="label-text text-left p-3">Product Name</th>
                  <th className="label-text text-left p-3">Category</th>
                  <th className="label-text text-right p-3">Stock</th>
                  <th className="label-text text-right p-3">Buy Price</th>
                  <th className="label-text text-right p-3">Sell Price</th>
                  <th className="label-text text-left p-3">Supplier</th>
                  <th className="label-text text-left p-3">Status</th>
                  <th className="label-text text-right p-3 pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6">
                      <ProductImage src={p.image} alt={p.name} size="sm" />
                    </td>
                    <td className="p-3 text-[14px] font-medium text-foreground">{p.name}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{p.category}</td>
                    <td className="p-3 text-[14px] text-right font-medium">{p.stock}</td>
                    <td className="p-3 text-[14px] text-right text-muted-foreground">${p.buyPrice.toFixed(2)}</td>
                    <td className="p-3 text-[14px] text-right font-medium">${p.sellPrice.toFixed(2)}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{p.supplier}</td>
                    <td className="p-3">{statusBadge(p.status)}</td>
                    <td className="p-3 pr-6">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/products/${p.id}`)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Products;
