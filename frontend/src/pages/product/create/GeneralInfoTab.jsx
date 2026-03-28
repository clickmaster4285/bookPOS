import React from "react";
import { LayoutGrid, Settings2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";

const GeneralInfoTab = ({ 
  formData, 
  updateFormField, 
  categoryOptions, 
  brandOptions, 
  setIsCategoryModalOpen, 
  setIsBrandModalOpen 
}) => {
  return (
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
  );
};

export default GeneralInfoTab;