import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const salesData = [
  { id: "S-001", date: "2026-03-14 10:23", customer: "Sarah Johnson", items: 3, total: 47.93, payment: "Card", status: "Completed" },
  { id: "S-002", date: "2026-03-14 11:05", customer: "Walk-in", items: 1, total: 14.99, payment: "Cash", status: "Completed" },
  { id: "S-003", date: "2026-03-14 13:42", customer: "Michael Chen", items: 5, total: 89.75, payment: "Card", status: "Completed" },
  { id: "S-004", date: "2026-03-14 14:18", customer: "Walk-in", items: 2, total: 23.94, payment: "Cash", status: "Refunded" },
  { id: "S-005", date: "2026-03-14 15:30", customer: "Emily Davis", items: 4, total: 112.87, payment: "Card", status: "Completed" },
];

const Sales = () => (
  <div className="space-y-6">
    <div>
      <h1 className="page-title">Sales</h1>
      <p className="text-[14px] text-muted-foreground mt-1">View sales transactions</p>
    </div>
    <Card className="border">
      <CardContent className="p-0">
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
            {salesData.map((s) => (
              <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="p-3 pl-6 text-[14px] font-medium text-primary">{s.id}</td>
                <td className="p-3 text-[14px] text-muted-foreground">{s.date}</td>
                <td className="p-3 text-[14px] text-foreground">{s.customer}</td>
                <td className="p-3 text-[14px] text-right">{s.items}</td>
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
      </CardContent>
    </Card>
  </div>
);

export default Sales;
