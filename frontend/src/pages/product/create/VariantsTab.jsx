import React from "react";
import { Plus, Trash2, X, Package, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import FormField from "@/components/FormField";
import { getImageUrl } from "@/lib/utils";
import { useSettings } from "@/hooks/useSettings";
import { DEFAULT_ATTRIBUTES } from "@/constants/attributes";

const VariantsTab = ({
  formData,
  addVariant,
  removeVariant,
  updateVariantField,
  addVariantAttribute,
  removeVariantAttribute,
  updateVariantAttribute,
  handleImageChange,
  removeImage,
  setIsSupplierModalOpen,
  supplierOptions,
  isEditMode
}) => {
  const { currency } = useSettings();
  const currencySymbol = currency?.symbol || '$';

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
        {[...formData.variants].map((variant, i) => ({ variant, vIdx: i })).reverse().map(({ variant, vIdx }) => (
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
                      label={`Buying Price (${currencySymbol})`}
                      type="number"
                      value={variant.buyingPrice}
                      onChange={(val) => updateVariantField(vIdx, "buyingPrice", Number(val))}
                    />
                    <FormField
                      label={`Selling Price (${currencySymbol})`}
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

                    {/* Variant Attributes Section */}
                    <div className="md:col-span-3 space-y-4 pt-4 border-t border-muted-foreground/10">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <History className="h-4 w-4 text-primary" />
                          <h4 className="text-sm font-semibold text-primary">Variant Attributes</h4>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => addVariantAttribute(vIdx)}
                          className="h-7 text-[11px] gap-1 px-2 border-primary/30"
                        >
                          <Plus className="h-3 w-3" /> Add Attribute
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        {variant.attributes?.map((attr, aIdx) => (
                          <div key={aIdx} className="flex items-end gap-3 group/attr animate-in fade-in slide-in-from-top-1 duration-200">
                            <div className="flex-1">
                              <Label className="text-[11px] mb-1.5 block">Attribute Key</Label>
                              <select 
                                className="w-full h-9 rounded-md border bg-background px-3 text-sm focus:ring-1 ring-primary outline-none"
                                value={attr.key}
                                onChange={(e) => updateVariantAttribute(vIdx, aIdx, "key", e.target.value)}
                              >
                                <option value="">Custom Key...</option>
                                {DEFAULT_ATTRIBUTES.map(d => (
                                  <option key={d.key} value={d.key}>{d.key}</option>
                                ))}
                              </select>
                            </div>
                            <div className="flex-1">
                              <Label className="text-[11px] mb-1.5 block">Value</Label>
                              {DEFAULT_ATTRIBUTES.find(d => d.key === attr.key) ? (
                                <select 
                                  className="w-full h-9 rounded-md border bg-background px-3 text-sm focus:ring-1 ring-primary outline-none"
                                  value={attr.value}
                                  onChange={(e) => updateVariantAttribute(vIdx, aIdx, "value", e.target.value)}
                                >
                                  <option value="">Select Value...</option>
                                  {DEFAULT_ATTRIBUTES.find(d => d.key === attr.key).options.map(o => (
                                    <option key={o} value={o}>{o}</option>
                                  ))}
                                  <option value="CUSTOM">Custom...</option>
                                </select>
                              ) : (
                                <input 
                                  className="w-full h-9 rounded-md border bg-background px-3 text-sm focus:ring-1 ring-primary outline-none"
                                  placeholder="Enter value"
                                  value={attr.value}
                                  onChange={(e) => updateVariantAttribute(vIdx, aIdx, "value", e.target.value)}
                                />
                              )}
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => removeVariantAttribute(vIdx, aIdx)}
                              className="h-9 w-9 text-muted-foreground hover:text-destructive opacity-0 group-hover/attr:opacity-100 transition-opacity"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {(!variant.attributes || variant.attributes.length === 0) && (
                          <div className="text-center py-4 border-2 border-dashed rounded-xl bg-muted/10 text-muted-foreground">
                            <p className="text-xs">No attributes added. Add attributes like Class, Board, Binding, or Language.</p>
                          </div>
                        )}
                      </div>
                    </div>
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