import { useState, useEffect } from "react";
import { Plus, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { PurchaseOrder } from "@/lib/seedData";

const Purchases = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);

  useEffect(() => { setOrders(getFromStorage<PurchaseOrder>(STORAGE_KEYS.PURCHASE_ORDERS)); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Purchases / Restocking</h1><p className="text-[14px] text-muted-foreground mt-1">Manage purchase orders</p></div>
        <Button onClick={() => navigate("/purchases/new")}><Plus className="h-4 w-4 mr-2" />Create Purchase Order</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No Purchase Orders Yet" description="Create purchase orders to restock inventory." actionLabel="Create Purchase Order" onAction={() => navigate("/purchases/new")} />
          ) : (
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">PO Number</th>
                <th className="label-text text-left p-3">Supplier</th>
                <th className="label-text text-left p-3">Date</th>
                <th className="label-text text-right p-3">Total</th>
                <th className="label-text text-left p-3 pr-6">Status</th>
              </tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6 text-[14px] font-medium text-primary">{o.poNumber}</td>
                    <td className="p-3 text-[14px] text-foreground">{o.supplier}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{o.orderDate}</td>
                    <td className="p-3 text-[14px] text-right font-medium">${o.totalCost.toFixed(2)}</td>
                    <td className="p-3 pr-6">
                      <Badge variant="secondary" className={`text-[12px] border-0 ${o.status === "received" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>{o.status}</Badge>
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

export default Purchases;
