import { useState } from "react";
import { Tag, Plus, Trash2, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import DiscountModal from "./DiscountModal";
import { useDiscountHook } from "@/hooks/useDiscountHook";
import { toast } from "sonner";
import { format } from "date-fns";

const typeLabels = {
    BOGO: "Buy X Get Y",
    Discount: "Standard Discount",
    "Mix & Match": "Mix & Match",
    Bundle: "Bundle",
};

const Discounts = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedDiscount, setSelectedDiscount] = useState(null);
    const { getAllDiscountsQuery, deleteDiscountMutation, updateDiscountMutation } = useDiscountHook();
    
    const { data, isLoading, refetch } = getAllDiscountsQuery;
    const discounts = data?.data || [];

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            await deleteDiscountMutation.mutateAsync(id);
        }
    };

    const toggleActive = async (d) => {
        const newStatus = d.status === "active" ? "inactive" : "active";
        await updateDiscountMutation.mutateAsync({
            id: d._id,
            discountData: { status: newStatus }
        });
    };

    const formatValue = (d) => {
        if (d.type === "BOGO")
            return `Buy ${d.buyQuantity} Get ${d.getQuantity}`;
        if (d.amountType === "Percentage")
            return `${d.amountValue}%`;
        return `$${d.amountValue?.toFixed(2)}`;
    };

    const handleEdit = (discount) => {
        setSelectedDiscount(discount);
        setModalOpen(true);
    };

    const handleCreate = () => {
        setSelectedDiscount(null);
        setModalOpen(true);
    };

    if (isLoading) {
        return (
            <div className="flex h-100 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Discounts & Promotions</h1><p className="text-[14px] text-muted-foreground mt-1">Create and manage rule-based discounts</p></div>
        <Button onClick={handleCreate}><Plus className="h-4 w-4 mr-2"/>Create Discount</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {discounts.length === 0 ? (<EmptyState icon={Tag} title="No Discounts Yet" description="Create discounts and promotions to boost sales." actionLabel="Create Discount" onAction={handleCreate}/>) : (<table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Name</th>
                <th className="label-text text-left p-3">Type</th>
                <th className="label-text text-right p-3">Value</th>
                <th className="label-text text-left p-3">Coupon</th>
                <th className="label-text text-left p-3">Period</th>
                <th className="label-text text-left p-3">Status</th>
                <th className="label-text text-right p-3 pr-6">Actions</th>
              </tr></thead>
              <tbody>
                {discounts.map((d) => (<tr key={d._id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${d.status === "inactive" ? "opacity-60" : ""}`}>
                    <td className="p-3 pl-6 text-[14px] font-medium text-foreground cursor-pointer hover:text-primary" onClick={() => handleEdit(d)}>{d.name}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{typeLabels[d.type] || d.type}</td>
                    <td className="p-3 text-[14px] text-right font-medium">{formatValue(d)}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{d.couponCode || "—"}</td>
                    <td className="p-3 text-[12px] text-muted-foreground">
                        {d.startDate ? format(new Date(d.startDate), "MMM dd, yyyy") : "—"} → {d.endDate ? format(new Date(d.endDate), "MMM dd, yyyy") : "—"}
                    </td>
                    <td className="p-3">
                      <Badge variant="secondary" className={`border-0 text-[12px] ${d.status === "active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                        {d.status === "active" ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="p-3 pr-6 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleActive(d)} title={d.status === "active" ? "Deactivate" : "Activate"}>
                          {d.status === "active" ? <ToggleRight className="h-4 w-4 text-success"/> : <ToggleLeft className="h-4 w-4"/>}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(d._id, d.name)}><Trash2 className="h-4 w-4"/></Button>
                      </div>
                    </td>
                  </tr>))}
              </tbody>
            </table>)}
        </CardContent>
      </Card>
      <DiscountModal 
        open={modalOpen} 
        onOpenChange={setModalOpen} 
        onSaved={refetch} 
        discount={selectedDiscount}
      />
    </div>);
};
export default Discounts;