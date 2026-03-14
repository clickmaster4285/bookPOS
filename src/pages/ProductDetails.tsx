import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import ProductImage from "@/components/ProductImage";
import FormField from "@/components/FormField";
import { getFromStorage, saveToStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Product, Variant } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

const variantTypes = [
  { label: "Color", value: "color" },
  { label: "Size", value: "size" },
  { label: "Edition", value: "edition" },
  { label: "Format", value: "format" },
];

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [variantOpen, setVariantOpen] = useState(false);
  const [variantForm, setVariantForm] = useState({ type: "", value: "", barcode: "", price: "", stock: "" });

  useEffect(() => {
    const products = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS);
    const found = products.find((p) => p.id === Number(id));
    setProduct(found || null);
  }, [id]);

  if (!product) return <div className="p-6 text-muted-foreground">Product not found.</div>;

  const updateProduct = (updates: Partial<Product>) => {
    const products = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS);
    const idx = products.findIndex((p) => p.id === product.id);
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...updates };
      saveToStorage(STORAGE_KEYS.PRODUCTS, products);
      setProduct(products[idx]);
    }
  };

  const addVariant = () => {
    if (!variantForm.type || !variantForm.value) {
      toast({ title: "Validation Error", description: "Type and value are required.", variant: "destructive" });
      return;
    }
    const newVariant: Variant = {
      id: Date.now(),
      type: variantForm.type,
      value: variantForm.value,
      barcode: variantForm.barcode,
      price: parseFloat(variantForm.price) || product.sellPrice,
      stock: parseInt(variantForm.stock) || 0,
    };
    updateProduct({ variants: [...(product.variants || []), newVariant] });
    setVariantForm({ type: "", value: "", barcode: "", price: "", stock: "" });
    setVariantOpen(false);
    toast({ title: "Variant Added", description: `"${newVariant.value}" variant created.` });
  };

  const deleteVariant = (variantId: number) => {
    updateProduct({ variants: (product.variants || []).filter((v) => v.id !== variantId) });
    toast({ title: "Variant Deleted" });
  };

  const setVF = (key: string) => (v: string) => setVariantForm((f) => ({ ...f, [key]: v }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/products")}><ArrowLeft className="h-4 w-4" /></Button>
        <div className="flex-1">
          <h1 className="page-title">{product.name}</h1>
          <p className="text-[14px] text-muted-foreground mt-1">{product.category}</p>
        </div>
        <Button variant="outline"><Edit className="h-4 w-4 mr-2" />Edit Product</Button>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General Info</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="variants">Variants</TabsTrigger>
          <TabsTrigger value="price-history">Price History</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border">
              <CardContent className="p-6 flex items-center justify-center">
                <ProductImage src={product.image} alt={product.name} size="lg" />
              </CardContent>
            </Card>
            <Card className="border lg:col-span-2">
              <CardHeader className="pb-4"><CardTitle className="card-title">Product Information</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                  {[
                    ["Category", product.category],
                    ["Supplier", product.supplier],
                    ["Barcode", product.barcode || "—"],
                    ["Description", product.description || "—"],
                    ...(product.author ? [["Author", product.author]] : []),
                    ...(product.isbn ? [["ISBN", product.isbn]] : []),
                  ].map(([label, value]) => (
                    <div key={label as string}>
                      <p className="label-text mb-1">{label}</p>
                      <p className="text-[14px] font-medium text-foreground">{value}</p>
                    </div>
                  ))}
                  <div>
                    <p className="label-text mb-1">Status</p>
                    <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">{product.status}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pricing">
          <Card className="border">
            <CardHeader className="pb-4"><CardTitle className="card-title">Pricing</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-8">
                <div><p className="label-text mb-1">Buy Price</p><p className="text-[14px] font-medium">${product.buyPrice.toFixed(2)}</p></div>
                <div><p className="label-text mb-1">Sell Price</p><p className="text-[14px] font-medium">${product.sellPrice.toFixed(2)}</p></div>
                <div><p className="label-text mb-1">Margin</p><p className="text-[14px] font-medium text-success">${(product.sellPrice - product.buyPrice).toFixed(2)}</p></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card className="border">
            <CardHeader className="pb-4"><CardTitle className="card-title">Inventory</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-8">
                <div><p className="label-text mb-1">Current Stock</p><p className="text-[14px] font-medium">{product.stock}</p></div>
                <div><p className="label-text mb-1">Min Level</p><p className="text-[14px] font-medium">{product.minLevel}</p></div>
                <div><p className="label-text mb-1">Shelf Location</p><p className="text-[14px] font-medium">{product.shelfLocation || "—"}</p></div>
                <div><p className="label-text mb-1">Status</p><Badge variant="secondary" className={`border-0 text-[12px] ${product.stock === 0 ? "bg-destructive/10 text-destructive" : product.stock <= product.minLevel ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>{product.status}</Badge></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="variants">
          <Card className="border">
            <CardHeader className="pb-4 flex flex-row items-center justify-between">
              <CardTitle className="card-title">Variants</CardTitle>
              <Button size="sm" onClick={() => setVariantOpen(true)}><Plus className="h-4 w-4 mr-1" />Add Variant</Button>
            </CardHeader>
            <CardContent className="p-0">
              {(product.variants || []).length === 0 ? (
                <p className="text-[14px] text-muted-foreground p-6 text-center">No variants yet.</p>
              ) : (
                <table className="w-full">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="label-text text-left p-3 pl-6">Type</th>
                    <th className="label-text text-left p-3">Value</th>
                    <th className="label-text text-left p-3">Barcode</th>
                    <th className="label-text text-right p-3">Price</th>
                    <th className="label-text text-right p-3">Stock</th>
                    <th className="label-text text-right p-3 pr-6">Actions</th>
                  </tr></thead>
                  <tbody>
                    {(product.variants || []).map((v) => (
                      <tr key={v.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="p-3 pl-6 text-[14px] capitalize">{v.type}</td>
                        <td className="p-3 text-[14px] font-medium">{v.value}</td>
                        <td className="p-3 text-[14px] text-muted-foreground">{v.barcode || "—"}</td>
                        <td className="p-3 text-[14px] text-right">${v.price.toFixed(2)}</td>
                        <td className="p-3 text-[14px] text-right">{v.stock}</td>
                        <td className="p-3 pr-6 text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => deleteVariant(v.id)}><Trash2 className="h-4 w-4" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
          <Dialog open={variantOpen} onOpenChange={setVariantOpen}>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader><DialogTitle className="text-[18px]">Add Variant</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <FormField label="Variant Type" required fieldType="select" placeholder="Select type" value={variantForm.type} onChange={setVF("type")} options={variantTypes} />
                <FormField label="Variant Value" required placeholder="e.g. Red, Large, Hardcover" value={variantForm.value} onChange={setVF("value")} />
                <FormField label="Barcode" placeholder="Scan or enter barcode" value={variantForm.barcode} onChange={setVF("barcode")} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Price" type="number" placeholder="0.00" value={variantForm.price} onChange={setVF("price")} />
                  <FormField label="Stock" type="number" placeholder="0" value={variantForm.stock} onChange={setVF("stock")} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setVariantOpen(false)}>Cancel</Button>
                <Button onClick={addVariant}>Save Variant</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="price-history">
          <Card className="border">
            <CardHeader className="pb-4"><CardTitle className="card-title">Price History</CardTitle></CardHeader>
            <CardContent className="p-0">
              {(product.priceHistory || []).length === 0 ? (
                <p className="text-[14px] text-muted-foreground p-6 text-center">No price changes recorded.</p>
              ) : (
                <table className="w-full">
                  <thead><tr className="border-b bg-muted/50">
                    <th className="label-text text-left p-3 pl-6">Date</th>
                    <th className="label-text text-right p-3">Price</th>
                    <th className="label-text text-left p-3 pr-6">Changed By</th>
                  </tr></thead>
                  <tbody>
                    {(product.priceHistory || []).map((entry, i) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="p-3 pl-6 text-[14px] text-foreground">{entry.date}</td>
                        <td className="p-3 text-[14px] text-right font-medium">${entry.price.toFixed(2)}</td>
                        <td className="p-3 pr-6 text-[14px] text-muted-foreground">{entry.changedBy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProductDetails;
