import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { toast } from "@/hooks/use-toast";

const availableProducts = [
  { label: "The Great Gatsby", value: "gatsby", price: 14.99 },
  { label: "1984 by George Orwell", value: "1984", price: 12.99 },
  { label: "Harry Potter Box Set", value: "hp-box", price: 49.99 },
  { label: "Moleskine Classic A5", value: "moleskine", price: 19.95 },
  { label: "Pilot G2 Pen (Black)", value: "pilot-g2", price: 3.49 },
  { label: "Prismacolor 24 Set", value: "prisma", price: 29.99 },
];

const BundleNew = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", price: "", description: "" });
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [productToAdd, setProductToAdd] = useState("");

  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const addProduct = () => {
    if (productToAdd && !selectedProducts.includes(productToAdd)) {
      setSelectedProducts((prev) => [...prev, productToAdd]);
      setProductToAdd("");
    }
  };

  const removeProduct = (value: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p !== value));
  };

  const handleSave = () => {
    if (!form.name) {
      toast({ title: "Validation Error", description: "Bundle name is required.", variant: "destructive" });
      return;
    }
    toast({ title: "Bundle Created", description: `"${form.name}" has been created.` });
    navigate("/bundles");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/bundles")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="page-title">New Bundle</h1>
          <p className="text-[14px] text-muted-foreground mt-0.5">Create a product bundle or book set</p>
        </div>
      </div>

      <Card className="border">
        <CardContent className="p-6 space-y-8">
          <FormSection title="Bundle Information">
            <FormField label="Bundle Name" required placeholder="e.g. Summer Reading Pack" value={form.name} onChange={set("name")} />
            <FormField label="Bundle Price" required type="number" placeholder="0.00" value={form.price} onChange={set("price")} helper="Special price for the bundle" />
            <FormField label="Description" fieldType="textarea" placeholder="Describe the bundle..." value={form.description} onChange={set("description")} className="md:col-span-2" />
          </FormSection>

          <Separator />

          <div className="space-y-4">
            <h2 className="section-title">Included Products</h2>
            <div className="flex gap-2">
              <div className="flex-1">
                <FormField
                  label=""
                  fieldType="select"
                  placeholder="Select a product to add"
                  value={productToAdd}
                  onChange={setProductToAdd}
                  options={availableProducts.filter((p) => !selectedProducts.includes(p.value)).map((p) => ({ label: `${p.label} — $${p.price}`, value: p.value }))}
                />
              </div>
              <Button onClick={addProduct} disabled={!productToAdd} className="mt-0.5">
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </div>

            {selectedProducts.length > 0 ? (
              <div className="space-y-2">
                {selectedProducts.map((val) => {
                  const prod = availableProducts.find((p) => p.value === val);
                  return (
                    <div key={val} className="flex items-center justify-between p-3 rounded-md border bg-muted/30">
                      <div>
                        <p className="text-[14px] font-medium text-foreground">{prod?.label}</p>
                        <p className="text-[12px] text-muted-foreground">${prod?.price.toFixed(2)}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => removeProduct(val)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
                <div className="text-right pt-2">
                  <p className="label-text">Individual Total</p>
                  <p className="text-[16px] font-medium text-muted-foreground line-through">
                    ${selectedProducts.reduce((s, v) => s + (availableProducts.find((p) => p.value === v)?.price || 0), 0).toFixed(2)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-muted-foreground py-8 text-center">No products added yet.</p>
            )}
          </div>

          <Separator />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate("/bundles")}>Cancel</Button>
            <Button onClick={handleSave}>Save Bundle</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BundleNew;
