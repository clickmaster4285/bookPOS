import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Plus, Trash2, History, Package, AlertCircle, TrendingUp, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProductImage from "@/components/ProductImage";
import { useGetProductById } from "@/features/product.api";
import { useSettings } from "@/hooks/useSettings";
import { getImageUrl } from "@/lib/utils";
import { format } from "date-fns";

const ProductDetails = () => {
  const { currency } = useSettings();
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: product, isLoading, isError, error } = useGetProductById(id);

  // Compute derived data BEFORE any early returns
  const totalStock = useMemo(() => 
    product?.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0
  , [product?.variants]);

  const allPriceHistory = useMemo(() => {
    if (!product?.variants) return [];
    const history = [];
    product.variants.forEach(variant => {
      variant.priceHistory?.forEach((priceEntry, index) => {
        history.push({
          ...priceEntry,
          sku: variant.sku,
          variantId: variant._id,
          isCurrent: index === variant.priceHistory.length - 1
        });
      });
    });
    return history.sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime());
  }, [product?.variants]);

  // Loading state
  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground">Loading product details...</div>;
  }

  // Error state
  if (isError || !product) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive opacity-50" />
        <div>
          <h2 className="text-xl font-bold">Product Not Found</h2>
          <p className="text-muted-foreground">{error?.response?.data?.message || "The requested product could not be loaded."}</p>
        </div>
        <Button onClick={() => navigate("/products")}>Back to Products</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/products")} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="page-title text-3xl font-bold tracking-tight">{product.productName}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                {product.category?.name || "No Category"}
              </Badge>
              {product.brand && (
                <Badge variant="outline" className="bg-muted text-muted-foreground">
                  {product.brand.name}
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate(`/products/edit/${id}`)}>
            <Edit className="h-4 w-4 mr-2" /> Edit Product
          </Button>
        </div>
      </div>

      <Tabs defaultValue="product-details" className="space-y-6">
        <div className="flex overflow-x-auto pb-1">
          <TabsList className="bg-white/50 backdrop-blur-sm border shadow-sm h-12 p-1">
            <TabsTrigger value="product-details" className="gap-2 px-4">
              <Package className="h-4 w-4" /> Product Details
            </TabsTrigger>
            <TabsTrigger value="stock-history" className="gap-2 px-4">
              <History className="h-4 w-4" /> Stock History
            </TabsTrigger>
            <TabsTrigger value="price-history" className="gap-2 px-4">
              <TrendingUp className="h-4 w-4" /> Price History
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Product Details Tab - Merged General Info & Variants */}
        <TabsContent value="product-details" className="space-y-6">
          {/* General Info Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-none shadow-md">
              <CardContent className="p-6 flex flex-col items-center justify-center space-y-4">
                <ProductImage
                  size="lg"
                  src={product.variants?.[0]?.images?.[0]}
                  alt={product.productName}
                  className="aspect-square rounded-xl object-cover shadow-sm"
                />
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge className={product.isActive ? "bg-success/10 text-success hover:bg-success/20" : "bg-destructive/10 text-destructive hover:bg-destructive/20"}>
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md lg:col-span-2">
              <CardHeader className="pb-4 border-b">
                <CardTitle className="text-lg font-semibold">Detailed Specifications</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Description</p>
                      <p className="text-sm leading-relaxed">{product.description || "No description provided."}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Unit</p>
                        <p className="text-sm font-medium">{product.unit}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Tax Rate</p>
                        <p className="text-sm font-medium">{product.taxRate}%</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Total Stock</p>
                        <p className="text-lg font-bold text-primary">{totalStock}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Storage</p>
                        <Badge variant="secondary" className="mt-1">{product.storageRequirement}</Badge>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Last Updated</p>
                      <p className="text-sm font-medium">{format(new Date(product.updatedAt), "PPP p")}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Variants Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">Variants & Inventory</h2>
            <div className="grid grid-cols-1 gap-6">
              {product.variants?.map((variant, vIdx) => (
                <Card key={variant._id} className="border-none shadow-md overflow-hidden">
                  <div className="bg-muted/30 px-6 py-3 border-b flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/20">#{vIdx + 1}</Badge>
                      <span className="text-sm font-bold tracking-tight">{variant.sku}</span>
                    </div>
                    {variant.barcode && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Package className="h-3 w-3" /> {variant.barcode}
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Pricing</p>
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-sm">
                            <span>Buying:</span>
                            <span className="font-medium">{currency.symbol}{variant.priceHistory?.[variant.priceHistory.length - 1]?.buyingPrice?.toFixed(2) || "0.00"}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Selling:</span>
                            <span className="font-bold text-primary">{currency.symbol}{variant.priceHistory?.[variant.priceHistory.length - 1]?.sellingPrice?.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-xs text-success bg-success/5 p-1 rounded mt-1">
                            <span>Margin:</span>
                            <span>{currency.symbol}{((variant.priceHistory?.[variant.priceHistory.length - 1]?.sellingPrice || 0) - (variant.priceHistory?.[variant.priceHistory.length - 1]?.buyingPrice || 0)).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Inventory Levels</p>
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between text-sm">
                            <span>Current Stock:</span>
                            <span className={`font-bold ${variant.stock <= variant.minStockLevel ? "text-destructive" : ""}`}>{variant.stock}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Min Level:</span>
                            <span>{variant.minStockLevel}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Max Level:</span>
                            <span>{variant.maxStockLevel}</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Attributes</p>
                        <div className="flex flex-wrap gap-1.5">
                          {variant.attributes?.length > 0 ? (
                            variant.attributes.map((attr, aIdx) => (
                              <Badge key={aIdx} variant="secondary" className="text-[10px] bg-muted/50 border-muted">
                                <span className="text-muted-foreground mr-1">{attr.key}:</span> {attr.value}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground italic">No attributes</span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Supplier</p>
                        <p className="text-sm font-medium">{variant.supplier?.name || "Not assigned"}</p>
                      </div>

                      <div className="flex items-center justify-end">
                        <div className="grid grid-cols-2 gap-2">
                          {variant.images?.slice(0, 4).map((img, i) => (
                            <div key={i} className="h-20 w-20 rounded border bg-muted overflow-hidden">
                              <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Stock History Tab */}
        <TabsContent value="stock-history" className="space-y-6">
          <Card className="border-none shadow-md">
            <CardHeader className="pb-4 border-b">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <History className="h-5 w-5 text-primary" /> Stock Movement History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 text-muted-foreground border-b">
                      <th className="px-6 py-3 text-left font-semibold">Date</th>
                      <th className="px-6 py-3 text-left font-semibold">SKU</th>
                      <th className="px-6 py-3 text-left font-semibold">Type</th>
                      <th className="px-6 py-3 text-right font-semibold">Change</th>
                      <th className="px-6 py-3 text-left font-semibold">Reason</th>
                      <th className="px-6 py-3 text-left font-semibold">User</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {product.variants?.flatMap(v => v.stockHistory?.map(log => ({ ...log, sku: v.sku }))).sort((a, b) => new Date(b.date) - new Date(a.date)).map((log, i) => (
                      <tr key={i} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                          {format(new Date(log.date), "MMM d, yyyy HH:mm")}
                        </td>
                        <td className="px-6 py-4 font-medium">{log.sku}</td>
                        <td className="px-6 py-4">
                          <Badge variant="outline" className="capitalize">
                            {log.type.toLowerCase().replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className={`px-6 py-4 text-right font-bold ${log.change > 0 ? "text-success" : "text-destructive"}`}>
                          {log.change > 0 ? `+${log.change}` : log.change}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground max-w-xs truncate">
                          {log.reason}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {log.performedBy?.firstName} {log.performedBy?.lastName}
                        </td>
                      </tr>
                    ))}
                    {(!product.variants || product.variants.every(v => !v.stockHistory?.length)) && (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center text-muted-foreground italic">
                          No stock movement history found for this product.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Price History Tab - New */}
        <TabsContent value="price-history" className="space-y-6">
          <Card className="border-none shadow-md">
            <CardHeader className="pb-4 border-b">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" /> Price Change History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 text-muted-foreground border-b">
                      <th className="px-6 py-3 text-left font-semibold">Effective Date</th>
                      <th className="px-6 py-3 text-left font-semibold">SKU</th>
                      <th className="px-6 py-3 text-right font-semibold">Buying Price</th>
                      <th className="px-6 py-3 text-right font-semibold">Selling Price</th>
                      <th className="px-6 py-3 text-right font-semibold">Margin</th>
                      <th className="px-6 py-3 text-left font-semibold">Changed By</th>
                      <th className="px-6 py-3 text-left font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {allPriceHistory.map((entry, i) => {
                      const margin = (entry.sellingPrice || 0) - (entry.buyingPrice || 0);
                      return (
                        <tr key={i} className="hover:bg-muted/20 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                            {format(new Date(entry.effectiveDate), "MMM d, yyyy HH:mm")}
                          </td>
                          <td className="px-6 py-4 font-medium">{entry.sku}</td>
                          <td className="px-6 py-4 text-right font-medium">
                            {currency.symbol}{entry.buyingPrice?.toFixed(2) || "0.00"}
                          </td>
                          <td className="px-6 py-4 text-right font-bold text-primary">
                            {currency.symbol}{entry.sellingPrice?.toFixed(2) || "0.00"}
                          </td>
                          <td className={`px-6 py-4 text-right font-medium ${margin > 0 ? "text-success" : "text-destructive"}`}>
                            {currency.symbol}{margin.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">
                            {entry.changedBy?.firstName} {entry.changedBy?.lastName}
                          </td>
                          <td className="px-6 py-4">
                            {entry.isCurrent ? (
                              <Badge className="bg-success/10 text-success">Current</Badge>
                            ) : (
                              <Badge variant="outline" className="text-muted-foreground">Previous</Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {allPriceHistory.length === 0 && (
                      <tr>
                        <td colSpan="7" className="px-6 py-12 text-center text-muted-foreground italic">
                          No price history found for this product.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}; 

export default ProductDetails;