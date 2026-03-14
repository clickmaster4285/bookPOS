import { useState } from "react";
import { Plus, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplier: string;
  orderDate: string;
  status: string;
  totalCost: number;
}

const Purchases = () => {
  const navigate = useNavigate();
  const [orders] = useState<PurchaseOrder[]>([]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Purchases</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage purchase orders and restocking</p>
        </div>
        <Button onClick={() => navigate("/purchases/new")}><Plus className="h-4 w-4 mr-2" />Create Purchase Order</Button>
      </div>

      <Card className="border">
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No Purchase Orders Yet"
              description="Create purchase orders to restock inventory from your suppliers."
              actionLabel="Create Purchase Order"
              onAction={() => navigate("/purchases/new")}
            />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
};

export default Purchases;
