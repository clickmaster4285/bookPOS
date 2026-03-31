import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "sonner";
import { useDiscountHook } from "@/hooks/useDiscountHook";
import { useGetAllCategories } from "@/features/category.api";
import { useGetAllBrands } from "@/features/brand.api";
import { useGetAllProducts } from "@/features/product.api";
import { Loader2 } from "lucide-react";

const discountTypes = [
    { label: "Standard Discount", value: "Discount" },
    { label: "Buy X Get Y (BOGO)", value: "BOGO" },
    { label: "Mix & Match", value: "Mix & Match" },
    { label: "Bundle", value: "Bundle" },
];

const amountTypes = [
    { label: "Percentage (%)", value: "Percentage" },
    { label: "Fixed Amount ($)", value: "Fixed" },
    { label: "Set Price ($)", value: "Set Price" },
];

const initialForm = {
    name: "",
    type: "Discount",
    amountType: "Percentage",
    amountValue: 0,
    couponCode: "",
    startDate: new Date().toISOString().split('T')[0],
    endDate: "",
    minPurchaseAmount: 0,
    buyQuantity: 1,
    getQuantity: 1,
    status: "active",
    qualifyingCategories: [],
    qualifyingBrands: [],
    qualifyingProducts: [],
};

export default function DiscountModal({ open, onOpenChange, onSaved, discount }) {
    const [form, setForm] = useState(initialForm);
    const { createDiscountMutation, updateDiscountMutation } = useDiscountHook();
    
    // Fetch dependencies
    const { data: categoriesData } = useGetAllCategories();
    const { data: brandsData } = useGetAllBrands();
    const { data: productsData } = useGetAllProducts();

    const categories = categoriesData?.data || [];
    const brands = brandsData?.data || [];
    const products = productsData?.data || [];

    useEffect(() => {
        if (discount) {
            setForm({
                ...initialForm,
                ...discount,
                startDate: discount.startDate ? new Date(discount.startDate).toISOString().split('T')[0] : "",
                endDate: discount.endDate ? new Date(discount.endDate).toISOString().split('T')[0] : "",
                qualifyingCategories: discount.qualifyingCategories?.map(c => c._id || c) || [],
                qualifyingBrands: discount.qualifyingBrands?.map(b => b._id || b) || [],
                qualifyingProducts: discount.qualifyingProducts?.map(p => p._id || p) || [],
            });
        } else {
            setForm(initialForm);
        }
    }, [discount, open]);

    const handleChange = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));

    const handleSave = async () => {
        if (!form.name) {
            toast.error("Discount name is required.");
            return;
        }

        try {
            if (discount) {
                await updateDiscountMutation.mutateAsync({
                    id: discount._id,
                    discountData: form
                });
            } else {
                await createDiscountMutation.mutateAsync(form);
            }
            onOpenChange(false);
            onSaved?.();
        } catch (error) {
            // Error handled by mutation
        }
    };

    const isSubmitting = createDiscountMutation.isPending || updateDiscountMutation.isPending;

    return (<Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-160 max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="text-[18px]">{discount ? "Edit" : "Create"} Discount</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">Basic Information</h3>
            <FormField label="Discount Name" required placeholder="e.g. Summer Sale 20%" value={form.name} onChange={handleChange("name")}/>
            <FormField label="Promotion Type" required fieldType="select" value={form.type} onChange={handleChange("type")} options={discountTypes}/>
            
            {form.type === "Discount" && (
                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Amount Type" required fieldType="select" value={form.amountType} onChange={handleChange("amountType")} options={amountTypes}/>
                    <FormField label="Value" required type="number" value={form.amountValue} onChange={handleChange("amountValue")}/>
                </div>
            )}

            {form.type === "BOGO" && (
                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Buy Quantity" type="number" value={form.buyQuantity} onChange={handleChange("buyQuantity")}/>
                    <FormField label="Get Quantity" type="number" value={form.getQuantity} onChange={handleChange("getQuantity")}/>
                </div>
            )}

            <FormField label="Coupon Code (Optional)" placeholder="e.g. SAVE20" value={form.couponCode} onChange={handleChange("couponCode")} helper="Leave empty for automatic application"/>
            
            <div className="grid grid-cols-2 gap-4">
                <FormField label="Start Date" type="date" value={form.startDate} onChange={handleChange("startDate")}/>
                <FormField label="End Date" type="date" value={form.endDate} onChange={handleChange("endDate")}/>
            </div>

            <FormField label="Min Purchase Amount" type="number" value={form.minPurchaseAmount} onChange={handleChange("minPurchaseAmount")}/>
            
            <FormField label="Status" fieldType="select" value={form.status} onChange={handleChange("status")} options={[
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" }
            ]}/>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold border-b pb-2">Targeting (Optional)</h3>
            
            <div className="space-y-3">
                <p className="text-[13px] font-medium text-foreground">Applicable Categories</p>
                <div className="border rounded-md p-2 max-h-32 overflow-y-auto space-y-1">
                    {categories.map((c) => (
                        <label key={c._id} className="flex items-center gap-2 p-1 rounded hover:bg-muted/50 cursor-pointer text-[12px]">
                            <input type="checkbox" checked={form.qualifyingCategories.includes(c._id)} 
                                onChange={(e) => {
                                    const next = e.target.checked 
                                        ? [...form.qualifyingCategories, c._id]
                                        : form.qualifyingCategories.filter(id => id !== c._id);
                                    handleChange("qualifyingCategories")(next);
                                }}
                            />
                            {c.name}
                        </label>
                    ))}
                    {categories.length === 0 && <p className="text-xs text-muted-foreground italic">No categories found</p>}
                </div>
            </div>

            <div className="space-y-3">
                <p className="text-[13px] font-medium text-foreground">Applicable Brands</p>
                <div className="border rounded-md p-2 max-h-32 overflow-y-auto space-y-1">
                    {brands.map((b) => (
                        <label key={b._id} className="flex items-center gap-2 p-1 rounded hover:bg-muted/50 cursor-pointer text-[12px]">
                            <input type="checkbox" checked={form.qualifyingBrands.includes(b._id)} 
                                onChange={(e) => {
                                    const next = e.target.checked 
                                        ? [...form.qualifyingBrands, b._id]
                                        : form.qualifyingBrands.filter(id => id !== b._id);
                                    handleChange("qualifyingBrands")(next);
                                }}
                            />
                            {b.name}
                        </label>
                    ))}
                    {brands.length === 0 && <p className="text-xs text-muted-foreground italic">No brands found</p>}
                </div>
            </div>

            <div className="space-y-3">
                <p className="text-[13px] font-medium text-foreground">Applicable Products</p>
                <div className="border rounded-md p-2 max-h-32 overflow-y-auto space-y-1">
                    {products.map((p) => (
                        <label key={p._id} className="flex items-center gap-2 p-1 rounded hover:bg-muted/50 cursor-pointer text-[12px]">
                            <input type="checkbox" checked={form.qualifyingProducts.includes(p._id)} 
                                onChange={(e) => {
                                    const next = e.target.checked 
                                        ? [...form.qualifyingProducts, p._id]
                                        : form.qualifyingProducts.filter(id => id !== p._id);
                                    handleChange("qualifyingProducts")(next);
                                }}
                            />
                            {p.productName}
                        </label>
                    ))}
                    {products.length === 0 && <p className="text-xs text-muted-foreground italic">No products found</p>}
                </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {discount ? "Update" : "Save"} Discount
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);
}
