import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Sale } from "@/lib/seedData";

const Sales = () => {
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    setSales(getFromStorage<Sale>(STORAGE_KEYS.SALES));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Sales</h1>
        <p className="text-[14px] text-muted-foreground mt-1">View sales transactions</p>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {sales.length === 0 ? (
            <p className="text-[14px] text-muted-foreground text-center py-12">No sales yet. Complete a sale from POS.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Sale ID</th>
                <th className="label-text text-left p-3">Date</th>
                <th className="label-text text-left p-3">Customer</th>
                <th className="label-text text-right p-3">Items</th>
                <th className="label-text text-right p-3">Total</th>
                <th className="label-text text-left p-3">Payment</th>
                <th className="label-text text-left p-3 pr-6">Status</th>
              </tr></thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6 text-[14px] font-medium text-primary">{s.id}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{s.date}</td>
                    <td className="p-3 text-[14px] text-foreground">{s.customer}</td>
                    <td className="p-3 text-[14px] text-right">{s.itemCount}</td>
                    <td className="p-3 text-[14px] text-right font-medium">${s.total.toFixed(2)}</td>
                    <td className="p-3 text-[14px] text-muted-foreground">{s.payment}</td>
                    <td className="p-3 pr-6">
                      <Badge variant="secondary" className={`text-[12px] border-0 ${s.status === "Completed" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                        {s.status}
                      </Badge>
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

export default Sales;
