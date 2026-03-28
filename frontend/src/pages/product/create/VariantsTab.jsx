import React from "react";
import { Plus, Trash2, X, Package, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import FormField from "@/components/FormField";
import { getImageUrl } from "@/lib/utils";

const VariantsTab = ({
  formData,
  addVariant,
  removeVariant,
  updateVariantField,
  handleImageChange,
  removeImage,
  setIsSupplierModalOpen,
  supplierOptions,
  isEditMode
}) => {
  return (
    <div className="space-y-6">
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

                    {/* Stock Management Section */}
                    <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-xl border bg-muted/20 border-muted-foreground/10 mt-2 relative">
                      <div className="md:col-span-4 flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-primary" />
                          <h4 className="text-sm font-semibold text-primary">
                            {isEditMode ? "Stock Adjustment" : "Initial Stock Inventory"}
                          </h4>
                        </div>
                        {isEditMode && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            Current: {variant.stock}
                          </Badge>
                        )}
                      </div>
                      
                      <FormField
                        label={isEditMode ? "Change Amount" : "Initial Quantity"}
                        type="number"
                        value={isEditMode ? variant.stockChangeAmount : variant.stock}
                        onChange={(val) => updateVariantField(vIdx, isEditMode ? "stockChangeAmount" : "stock", Number(val))}
                        placeholder={isEditMode ? "e.g. +10 or -5" : "0"}
                      />
                      
                      <FormField
                        label="Change Type"
                        fieldType="select"
                        value={variant.stockChangeType}
                        onChange={(val) => updateVariantField(vIdx, "stockChangeType", val)}
                        placeholder="Select Type"
                        options={[
                          { value: 'RESTOCK', label: 'Restock' },
                          { value: 'ADJUSTMENT', label: 'Adjustment' },
                          { value: 'RETURN', label: 'Return' },
                          { value: 'TRANSFER_IN', label: 'Transfer In' },
                          { value: 'TRANSFER_OUT', label: 'Transfer Out' },
                        ]}
                      />
                      
                      <FormField
                        label="Entry Date"
                        type="date"
                        value={variant.stockChangeDate}
                        onChange={(val) => updateVariantField(vIdx, "stockChangeDate", val)}
                      />
                      
                      <FormField
                        label="Reason / Note"
                        value={variant.stockChangeReason}
                        onChange={(val) => updateVariantField(vIdx, "stockChangeReason", val)}
                        placeholder={isEditMode ? "Why the change?" : "Initial stock"}
                      />
                    </div>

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
    </div>
  );
};

export default VariantsTab;