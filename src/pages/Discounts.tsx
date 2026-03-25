import { useState, useEffect } from "react";
import { Tag, Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import DiscountModal from "@/components/modals/DiscountModal";
import { getFromStorage, deleteFromStorage, updateInStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Discount } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

const typeLabels: Record<string, string> = {
  percentage: "Percentage",
  fixed: "Fixed Amount",
  buy_x_get_y: "Buy X Get Y",
  price_range: "Price Range",
  product_specific: "Product Specific",
  category: "Category",
};

const Discounts = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [discounts, setDiscounts] = useState<Discount[]>([]);

  const reload = () => setDiscounts(getFromStorage<Discount>(STORAGE_KEYS.DISCOUNTS));
  useEffect(() => { reload(); }, []);

  const handleDelete = (id: number, name: string) => {
    deleteFromStorage(STORAGE_KEYS.DISCOUNTS, id);
    reload();
    toast({ title: "Discount Deleted", description: `"${name}" removed.` });
  };

  const toggleActive = (d: Discount) => {
    updateInStorage<Discount>(STORAGE_KEYS.DISCOUNTS, d.id, {
      isActive: !d.isActive,
      status: d.isActive ? "Inactive" : "Active",
    });
    reload();
    toast({ title: d.isActive ? "Discount Deactivated" : "Discount Activated" });
  };

  const formatValue = (d: Discount) => {
    if (d.type === "buy_x_get_y") return `Buy ${d.buyQuantity} Get ${d.freeQuantity}`;
    if (d.type === "percentage" || d.type === "product_specific" || d.type === "category" || d.type === "price_range") return `${d.value}%`;
    return `$${d.value.toFixed(2)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Discounts & Promotions</h1><p className="text-[14px] text-muted-foreground mt-1">Create and manage rule-based discounts</p></div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />Create Discount</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {discounts.length === 0 ? (
            <EmptyState icon={Tag} title="No Discounts Yet" description="Create discounts and promotions to boost sales." actionLabel="Create Discount" onAction={() => setModalOpen(true)} />
          ) : (
            <table className="w-full">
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
                {discounts.map((d) => (
                  <tr key={d.id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${!d.isActive ? "opacity-60" : ""}`}>
                    <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{d.name}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{typeLabels[d.type] || d.type}</td>
                    <td className="p-3 text-[14px] text-right font-medium">{formatValue(d)}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{d.couponCode || "—"}</td>
                    <td className="p-3 text-[12px] text-muted-foreground">{d.startDate || "—"} → {d.endDate || "—"}</td>
                    <td className="p-3">
                      <Badge variant="secondary" className={`border-0 text-[12px] ${d.isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                        {d.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="p-3 pr-6 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleActive(d)} title={d.isActive ? "Deactivate" : "Activate"}>
                          {d.isActive ? <ToggleRight className="h-4 w-4 text-success" /> : <ToggleLeft className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(d.id, d.name)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
      <DiscountModal open={modalOpen} onOpenChange={setModalOpen} onSaved={reload} />
    </div>
  );
};

export default Discounts;
