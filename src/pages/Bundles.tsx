import { useState, useEffect } from "react";
import { Plus, PackageOpen, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import { getFromStorage, deleteFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Bundle } from "@/lib/seedData";
import { toast } from "@/hooks/use-toast";

const Bundles = () => {
  const navigate = useNavigate();
  const [bundles, setBundles] = useState<Bundle[]>([]);

  const reload = () => setBundles(getFromStorage<Bundle>(STORAGE_KEYS.BUNDLES));
  useEffect(() => { reload(); }, []);

  const handleDelete = (id: number, name: string) => {
    deleteFromStorage(STORAGE_KEYS.BUNDLES, id);
    reload();
    toast({ title: "Bundle Deleted", description: `"${name}" removed.` });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Bundles / Book Sets</h1><p className="text-[14px] text-muted-foreground mt-1">Create and manage product bundles</p></div>
        <Button onClick={() => navigate("/bundles/new")}><Plus className="h-4 w-4 mr-2" />Create Bundle</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {bundles.length === 0 ? (
            <EmptyState icon={PackageOpen} title="No Bundles Yet" description="Create product bundles at a special price." actionLabel="Create Bundle" onAction={() => navigate("/bundles/new")} />
          ) : (
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Bundle Name</th>
                <th className="label-text text-right p-3">Price</th>
                <th className="label-text text-right p-3">Products</th>
                <th className="label-text text-left p-3">Status</th>
                <th className="label-text text-right p-3 pr-6">Actions</th>
              </tr></thead>
              <tbody>
                {bundles.map((b) => (
                  <tr key={b.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{b.name}</td>
                    <td className="p-3 text-[14px] text-right font-medium">${b.price.toFixed(2)}</td>
                    <td className="p-3 text-[14px] text-right">{b.products.length}</td>
                    <td className="p-3"><Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">{b.status}</Badge></td>
                    <td className="p-3 pr-6 text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => handleDelete(b.id, b.name)}><Trash2 className="h-4 w-4" /></Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Bundles;
