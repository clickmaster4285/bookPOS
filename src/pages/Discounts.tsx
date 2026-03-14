import { useState, useEffect } from "react";
import { Tag, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import DiscountModal from "@/components/modals/DiscountModal";
import { getFromStorage, deleteFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Discount } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Discounts & Promotions</h1><p className="text-[14px] text-muted-foreground mt-1">Create and manage discounts</p></div>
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
                <th className="label-text text-left p-3">Start</th>
                <th className="label-text text-left p-3">End</th>
                <th className="label-text text-left p-3">Status</th>
                <th className="label-text text-right p-3 pr-6">Actions</th>
              </tr></thead>
              <tbody>
                {discounts.map((d) => (
                  <tr key={d.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{d.name}</td>
                    <td className="p-3 text-[14px] text-muted-foreground capitalize">{d.type}</td>
                    <td className="p-3 text-[14px] text-right font-medium">{d.type === "percentage" ? `${d.value}%` : `$${d.value.toFixed(2)}`}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{d.startDate || "—"}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{d.endDate || "—"}</td>
                    <td className="p-3"><Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">{d.status}</Badge></td>
                    <td className="p-3 pr-6 text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(d.id, d.name)}><Trash2 className="h-4 w-4" /></Button>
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
