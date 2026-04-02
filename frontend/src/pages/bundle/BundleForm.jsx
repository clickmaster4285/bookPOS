import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, X, Search, Package, Layers } from "lucide-react";
import { useBundleHook } from "@/hooks/useBundleHook";
import { useGetAllProducts } from "@/features/product.api";
import { useDebounce } from "@/hooks/useDebounce";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const BundleForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { formatCurrency } = useSettings();
  const {
    formData,
    updateFormField,
    addItem,
    removeItem,
    updateItemQty,
    handleSave,
    isEditMode,
    isBundleLoading
  } = useBundleHook(id);

  // Search Logic
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const { data: productsData, isLoading: productsLoading } = useGetAllProducts({
    search: debouncedSearch,
    limit: 10,
    isActive: true
  });
  const products = productsData?.data || [];

  // Variant Picker
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleProductSelect = (product) => {
    if (product.variants?.length > 1) {
      setSelectedProduct(product);
      setPickerOpen(true);
    } else {
      addItem(product, product.variants[0]._id);
      setSearch("");
    }
  };

  const handleVariantSelect = (variantId) => {
    addItem(selectedProduct, variantId);
    setPickerOpen(false);
    setSelectedProduct(null);
    setSearch("");
  };

  const onSave = async () => {
    try {
      await handleSave(() => navigate("/bundles"));
    } catch (error) {
      // Error handled in hook
    }
  };

  const totalIndividualPrice = useMemo(() => {
    return formData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [formData.items]);

  if (isBundleLoading) {
    return (
      <div className="flex h-100 items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-100 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/bundles")}
          className="rounded-xl hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {isEditMode ? "Edit Bundle" : "New Bundle Builder"}
          </h1>
          <p className="text-[14px] text-muted-foreground mt-0.5">
            {isEditMode ? "Update your existing bundle template" : "Design a new book set or product bundle template"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Bundle Details</h3>
                <FormField
                  label="Bundle Name"
                  required
                  placeholder="e.g. Class 1 Federal Board Set"
                  value={formData.name}
                  onChange={(val) => updateFormField("name", val)}
                />
                <FormField
                  label="Description (Optional)"
                  fieldType="textarea"
                  placeholder="Brief details about what's inside..."
                  value={formData.description}
                  onChange={(val) => updateFormField("description", val)}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-primary/20 bg-primary/5 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary/60 mb-4">Summary</h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-500">Total Items</span>
                <span className="text-sm font-bold text-slate-900">{formData.items.length}</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-slate-500">Individual Value</span>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(totalIndividualPrice)}</span>
              </div>
              <Separator className="mb-4 bg-primary/10" />
              <p className="text-[11px] text-slate-400 italic">
                * Bundles act as templates in POS. Stock is tracked individually for each item.
              </p>
            </CardContent>
          </Card>

          <Button onClick={onSave} className="w-full h-12 rounded-xl font-bold text-base shadow-lg shadow-primary/20">
            {isEditMode ? "Update Template" : "Save Bundle Template"}
          </Button>
        </div>

        {/* Right Column: Item Selector */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Add Products to Bundle</h3>

              {/* Search Box */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                <Input
                  placeholder="Search products by name or SKU..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-12 rounded-xl bg-slate-50 border-none focus:ring-4 focus:ring-primary/5 transition-all"
                />

                {/* Search Results Dropdown */}
                {search.trim() !== "" && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-xl shadow-2xl z-50 max-h-80 overflow-auto border-slate-100 p-2">
                    {productsLoading ? (
                      <div className="p-4 text-center text-sm text-slate-400">Searching...</div>
                    ) : products.length === 0 ? (
                      <div className="p-4 text-center text-sm text-slate-400">No products found</div>
                    ) : (
                      products.map(p => (
                        <button
                          key={p._id}
                          onClick={() => handleProductSelect(p)}
                          className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                              <Package className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-[14px] font-bold text-slate-800">{p.productName}</p>
                              <p className="text-[12px] text-slate-400">{p.category?.name} | {p.brand?.name}</p>
                            </div>
                          </div>
                          {p.variants?.length > 1 && (
                            <Badge variant="outline" className="text-[10px] uppercase font-bold text-primary border-primary/20">
                              {p.variants.length} Options
                            </Badge>
                          )}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <Separator className="mb-6" />

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Bundle Contents
                  <Badge className="bg-slate-100 text-slate-500 border-none">{formData.items.length}</Badge>
                </h3>

                {formData.items.length === 0 ? (
                  <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                    <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-4">
                      <Package className="h-8 w-8" />
                    </div>
                    <p className="text-slate-400 text-sm font-medium">Use the search bar above to add products to this bundle.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formData.items.map((item, idx) => (
                      <div key={`${item.product}-${item.variantId}`} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-white hover:border-primary/20 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 font-bold text-xs">
                            {idx + 1}
                          </div>
                          <div>
                            <p className="text-[14px] font-bold text-slate-800">{item.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge variant="outline" className="text-[10px] font-medium bg-slate-50 text-slate-500 border-slate-100">
                                {item.variantName}
                              </Badge>
                              <span className="text-[12px] text-slate-400 font-medium">
                                {formatCurrency(item.price)} each
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="flex items-center border rounded-lg overflow-hidden bg-slate-50 h-9">
                            <button
                              onClick={() => updateItemQty(item.product, item.variantId, item.quantity - 1)}
                              className="px-3 hover:bg-slate-200 transition-colors text-slate-500 font-bold"
                            >-</button>
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateItemQty(item.product, item.variantId, parseInt(e.target.value) || 1)}
                              className="w-12 text-center bg-transparent border-none focus:ring-0 text-[13px] font-bold text-slate-900"
                            />
                            <button
                              onClick={() => updateItemQty(item.product, item.variantId, item.quantity + 1)}
                              className="px-3 hover:bg-slate-200 transition-colors text-slate-500 font-bold"
                            >+</button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.product, item.variantId)}
                            className="h-9 w-9 text-slate-300 hover:text-destructive hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <X className="h-4.5 w-4.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Variant Picker Modal */}
      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              Select Option: {selectedProduct?.productName}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2 py-4">
            {selectedProduct?.variants?.map((v) => (
              <button
                key={v._id || v.id}
                onClick={() => handleVariantSelect(v._id || v.id)}
                className="flex items-center justify-between p-4 border rounded-xl hover:bg-slate-50 hover:border-primary/30 transition-all text-left group"
              >
                <div>
                  <p className="text-[14px] font-bold text-slate-700 group-hover:text-primary transition-colors">
                    {v.attributes?.map(a => a.value).join(" | ") || 'Standard'}
                  </p>
                  <p className="text-[12px] text-slate-400">SKU: {v.sku} | Stock: {v.stock}</p>
                </div>
                <p className="text-[15px] font-black text-slate-900">
                  {formatCurrency(v.priceHistory?.[v.priceHistory?.length - 1]?.sellingPrice || 0)}
                </p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BundleForm;
