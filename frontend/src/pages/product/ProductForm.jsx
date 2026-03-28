import React, { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, ImageIcon, X, ChevronRight, LayoutGrid, Tag, Bookmark, Truck, DollarSign, Package, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { useProductHook } from "@/hooks/useProductHook";
import { useGetAllCategories } from "@/features/category.api";
import { useGetAllBrands } from "@/features/brand.api";
import { useGetAllSuppliers } from "@/features/supplier.api";
import CategoryModal from "../category/CategoryModal";
import BrandModal from "../brand/BrandModal";
import SupplierModal from "../supplier/SupplierModal";
import { getImageUrl } from "@/lib/utils";

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    formData,
    updateFormField,
    updateVariantField,
    addVariant,
    removeVariant,
    handleSave,
    isEditMode,
    isProductLoading,
  } = useProductHook(id);

  // Modals state
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);

  // Fetch selection data
  const { data: categoriesData } = useGetAllCategories();
  const { data: brandsData } = useGetAllBrands();
  const { data: suppliersData } = useGetAllSuppliers();

  const categoryOptions = useMemo(() => 
    categoriesData?.data?.map(c => ({ value: c._id, label: c.name })) || [], 
    [categoriesData]
  );

  const brandOptions = useMemo(() => 
    brandsData?.data?.map(b => ({ value: b._id, label: b.name })) || [], 
    [brandsData]
  );

  const supplierOptions = useMemo(() => 
    suppliersData?.data?.map(s => ({ value: s._id, label: s.name })) || [], 
    [suppliersData]
  );

  const handleImageChange = (variantIndex, e) => {
    const files = Array.from(e.target.files);
    const currentImages = [...formData.variants[variantIndex].images];
    updateVariantField(variantIndex, "images", [...currentImages, ...files]);
  };

  const removeImage = (variantIndex, imageIndex) => {
    const currentImages = [...formData.variants[variantIndex].images];
    currentImages.splice(imageIndex, 1);
    updateVariantField(variantIndex, "images", currentImages);
  };

  const onSave = async () => {
    try {
      await handleSave(() => navigate("/products"));
    } catch (err) {
      // Error handled in hook
    }
  };

  if (isProductLoading) {
    return <div className="p-8 text-center">Loading product data...</div>;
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
            <h1 className="page-title text-3xl font-bold tracking-tight">
              {isEditMode ? "Edit Product" : "New Product"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isEditMode ? "Update product details and inventory." : "Add a new item to your catalog."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => navigate("/products")}>Cancel</Button>
          <Button onClick={onSave} className="shadow-lg shadow-primary/20">
            {isEditMode ? "Update Product" : "Create Product"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <div className="flex overflow-x-auto pb-1">
          <TabsList className="bg-white/50 backdrop-blur-sm border shadow-sm h-12 p-1">
            <TabsTrigger value="general" className="gap-2 px-4"><LayoutGrid className="h-4 w-4" /> General</TabsTrigger>
            <TabsTrigger value="variants" className="gap-2 px-4"><Package className="h-4 w-4" /> Variants & Stock</TabsTrigger>
            <TabsTrigger value="settings" className="gap-2 px-4"><Settings2 className="h-4 w-4" /> Settings</TabsTrigger>
          </TabsList>
        </div>

        {/* General Info Tab */}
        <TabsContent value="general">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-none shadow-md overflow-hidden">
                <CardContent className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      label="Product Name"
                      required
                      placeholder="e.g. Premium Fountain Pen"
                      value={formData.productName}
                      onChange={(val) => updateFormField("productName", val)}
                    />
                    
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-[13px] font-medium">Category</Label>
                        <Button 
                          variant="link" 
                          className="h-auto p-0 text-[11px] text-primary" 
                          onClick={() => setIsCategoryModalOpen(true)}
                        >
                          + New Category
                        </Button>
                      </div>
                      <FormField
                        fieldType="select"
                        placeholder="Select Category"
                        value={formData.category}
                        onChange={(val) => updateFormField("category", val)}
                        options={categoryOptions}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-[13px] font-medium">Brand</Label>
                        <Button 
                          variant="link" 
                          className="h-auto p-0 text-[11px] text-primary" 
                          onClick={() => setIsBrandModalOpen(true)}
                        >
                          + New Brand
                        </Button>
                      </div>
                      <FormField
                        fieldType="select"
                        placeholder="Select Brand"
                        value={formData.brand}
                        onChange={(val) => updateFormField("brand", val)}
                        options={brandOptions}
                      />
                    </div>

                    <FormField
                      label="Unit"
                      fieldType="select"
                      value={formData.unit}
                      onChange={(val) => updateFormField("unit", val)}
                      options={[
                        { value: "PIECE", label: "Piece" },
                        { value: "KG", label: "Kilogram" },
                        { value: "GRAM", label: "Gram" },
                        { value: "LITER", label: "Liter" },
                        { value: "ML", label: "Milliliter" },
                        { value: "PACK", label: "Pack" },
                        { value: "DOZEN", label: "Dozen" },
                      ]}
                    />
                  </div>

                  <FormField
                    label="Description"
                    fieldType="textarea"
                    placeholder="Tell us more about this product..."
                    className="min-h-[120px]"
                    value={formData.description}
                    onChange={(val) => updateFormField("description", val)}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-none shadow-md">
                <CardContent className="p-6 space-y-6">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-primary" /> Status & Visibility
                  </h3>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="active-status">Active Status</Label>
                      <p className="text-[11px] text-muted-foreground">Make this product visible in POS</p>
                    </div>
                    <Switch
                      id="active-status"
                      checked={formData.isActive}
                      onCheckedChange={(val) => updateFormField("isActive", val)}
                    />
                  </div>
                  <FormField
                    label="Tax Rate (%)"
                    type="number"
                    value={formData.taxRate}
                    onChange={(val) => updateFormField("taxRate", Number(val))}
                  />
                  <FormField
                    label="Storage Requirement"
                    fieldType="select"
                    value={formData.storageRequirement}
                    onChange={(val) => updateFormField("storageRequirement", val)}
                    options={[
                      { value: "AMBIENT", label: "Ambient / Normal" },
                      { value: "REFRIGERATED", label: "Refrigerated" },
                      { value: "FROZEN", label: "Frozen" },
                    ]}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Variants Tab */}
        <TabsContent value="variants" className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              Product Variants <Badge variant="secondary" className="ml-2">{formData.variants.length}</Badge>
            </h3>
            <Button variant="outline" size="sm" onClick={addVariant} className="gap-2 border-primary text-primary hover:bg-primary/5">
              <Plus className="h-4 w-4" /> Add Another Variant
            </Button>
          </div>

          <div className="space-y-6">
            {formData.variants.map((variant, vIdx) => (
              <Card key={vIdx} className="border-none shadow-md overflow-hidden relative group">
                {formData.variants.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-4 right-4 h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    onClick={() => removeVariant(vIdx)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                
                <CardContent className="p-0">
                  <div className="bg-muted/30 px-6 py-3 border-b flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">
                      {vIdx + 1}
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {variant.sku || `Variant ${vIdx + 1}`}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                      {/* Variant Images */}
                      <div className="space-y-3">
                        <Label className="text-[13px] font-medium">Images</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {variant.images.map((img, imgIdx) => (
                            <div key={imgIdx} className="aspect-square rounded-lg border bg-muted relative overflow-hidden group/img">
                              <img
                                src={img instanceof File ? URL.createObjectURL(img) : getImageUrl(img)}
                                alt={`Variant ${vIdx} img ${imgIdx}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                className="absolute top-1 right-1 h-5 w-5 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"
                                onClick={() => removeImage(vIdx, imgIdx)}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                          {variant.images.length < 4 && (
                            <label className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-primary/50 transition-colors text-muted-foreground">
                              <Plus className="h-5 w-5" />
                              <span className="text-[10px]">Add</span>
                              <input
                                type="file"
                                className="hidden"
                                multiple
                                accept="image/*"
                                onChange={(e) => handleImageChange(vIdx, e)}
                              />
                            </label>
                          )}
                        </div>
                      </div>

                      {/* Variant Details */}
                      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                          label="SKU"
                          placeholder="Auto-generated if empty"
                          value={variant.sku}
                          onChange={(val) => updateVariantField(vIdx, "sku", val)}
                        />
                        <FormField
                          label="Barcode"
                          placeholder="EAN-13, UPC, etc."
                          value={variant.barcode}
                          onChange={(val) => updateVariantField(vIdx, "barcode", val)}
                        />
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <Label className="text-[13px] font-medium">Supplier</Label>
                            <Button 
                              variant="link" 
                              className="h-auto p-0 text-[11px] text-primary" 
                              onClick={() => setIsSupplierModalOpen(true)}
                            >
                              + New
                            </Button>
                          </div>
                          <FormField
                            fieldType="select"
                            placeholder="Select Supplier"
                            value={variant.supplier}
                            onChange={(val) => updateVariantField(vIdx, "supplier", val)}
                            options={supplierOptions}
                          />
                        </div>

                        <FormField
                          label="Buying Price"
                          type="number"
                          value={variant.buyingPrice}
                          onChange={(val) => updateVariantField(vIdx, "buyingPrice", Number(val))}
                        />
                        <FormField
                          label="Selling Price"
                          type="number"
                          value={variant.sellingPrice}
                          onChange={(val) => updateVariantField(vIdx, "sellingPrice", Number(val))}
                        />
                        <FormField
                          label="Initial Stock"
                          type="number"
                          disabled={isEditMode}
                          value={variant.stock}
                          onChange={(val) => updateVariantField(vIdx, "stock", Number(val))}
                          helper={isEditMode ? "Adjust via Inventory module" : ""}
                        />

                        <FormField
                          label="Min Stock Alert"
                          type="number"
                          value={variant.minStockLevel}
                          onChange={(val) => updateVariantField(vIdx, "minStockLevel", Number(val))}
                        />
                        <FormField
                          label="Max Stock Level"
                          type="number"
                          value={variant.maxStockLevel}
                          onChange={(val) => updateVariantField(vIdx, "maxStockLevel", Number(val))}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card className="border-none shadow-md max-w-2xl">
            <CardContent className="p-6 space-y-6">
              <h3 className="font-semibold text-lg">Inventory Settings</h3>
              <Separator />
              {/* Add any global product settings here */}
              <p className="text-sm text-muted-foreground italic">
                Advanced product configurations will appear here in future updates.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Helper Modals */}
      <CategoryModal 
        isOpen={isCategoryModalOpen} 
        onClose={() => setIsCategoryModalOpen(false)} 
      />
      <BrandModal 
        isOpen={isBrandModalOpen} 
        onClose={() => setIsBrandModalOpen(false)} 
      />
      <SupplierModal 
        open={isSupplierModalOpen} 
        onOpenChange={setIsSupplierModalOpen} 
      />
    </div>
  );
};

export default ProductForm;