import React, { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LayoutGrid, Package, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProductHook } from "@/hooks/useProductHook";
import { useGetAllCategories } from "@/features/category.api";
import { useGetAllBrands } from "@/features/brand.api";
import { useGetAllSuppliers } from "@/features/supplier.api";
import CategoryModal from "../category/CategoryModal";
import BrandModal from "../brand/BrandModal";
import SupplierModal from "../supplier/SupplierModal";

// Sub-components
import GeneralInfoTab from "./create/GeneralInfoTab";
import VariantsTab from "./create/VariantsTab";
import ProductSettingsTab from "./create/ProductSettingsTab";

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    formData,
    updateFormField,
    updateVariantField,
    addVariantAttribute,
    removeVariantAttribute,
    updateVariantAttribute,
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
          <GeneralInfoTab 
            formData={formData}
            updateFormField={updateFormField}
            categoryOptions={categoryOptions}
            brandOptions={brandOptions}
            setIsCategoryModalOpen={setIsCategoryModalOpen}
            setIsBrandModalOpen={setIsBrandModalOpen}
          />
        </TabsContent>

        {/* Variants Tab */}
        <TabsContent value="variants" className="space-y-6">
          <VariantsTab 
            formData={formData}
            addVariant={addVariant}
            removeVariant={removeVariant}
            updateVariantField={updateVariantField}
            addVariantAttribute={addVariantAttribute}
            removeVariantAttribute={removeVariantAttribute}
            updateVariantAttribute={updateVariantAttribute}
            handleImageChange={handleImageChange}
            removeImage={removeImage}
            setIsSupplierModalOpen={setIsSupplierModalOpen}
            supplierOptions={supplierOptions}
            isEditMode={isEditMode}
          />
        </TabsContent>

        <TabsContent value="settings">
          <ProductSettingsTab />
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