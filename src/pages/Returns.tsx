import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";

const returnsData = [
  { id: "R-001", saleId: "S-004", customer: "Walk-in", product: "Pilot G2 Pen (Black)", type: "Full Refund", status: "Processed" },
  { id: "R-002", saleId: "S-002", customer: "Walk-in", product: "The Great Gatsby", type: "Exchange", status: "Pending" },
  { id: "R-003", saleId: "S-001", customer: "Sarah Johnson", product: "Field Notes 3-Pack", type: "Store Credit", status: "Processed" },
];

const Returns = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="page-title">Returns & Refunds</h1>
        <p className="text-[14px] text-muted-foreground mt-1">Process and track returns</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" />New Return</Button>
    </div>
    <Card className="border">
      <CardContent className="p-0">
        <table className="w-full">
          <thead><tr className="border-b bg-muted/50">
            <th className="label-text text-left p-3 pl-6">Return ID</th>
            <th className="label-text text-left p-3">Sale ID</th>
            <th className="label-text text-left p-3">Customer</th>
            <th className="label-text text-left p-3">Product</th>
            <th className="label-text text-left p-3">Refund Type</th>
            <th className="label-text text-left p-3 pr-6">Status</th>
          </tr></thead>
          <tbody>
            {returnsData.map((r) => (
              <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="p-3 pl-6 text-[14px] font-medium text-primary">{r.id}</td>
                <td className="p-3 text-[14px] text-muted-foreground">{r.saleId}</td>
                <td className="p-3 text-[14px] text-foreground">{r.customer}</td>
                <td className="p-3 text-[14px] text-foreground">{r.product}</td>
                <td className="p-3 text-[14px] text-muted-foreground">{r.type}</td>
                <td className="p-3 pr-6">
                  <Badge variant="secondary" className={`text-[12px] border-0 ${r.status === "Processed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                    {r.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  </div>
);

export default Returns;
