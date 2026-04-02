import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye } from "lucide-react";
import { useGetAllReturns } from "@/features/saleReturn.api";
import ReturnModal from "./ReturnModal";
import { useSettings } from "@/hooks/useSettings";

const Returns = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const { formatCurrency } = useSettings();

  // Fetch all returns
  const { data: returnsData, isLoading } = useGetAllReturns();
  const returns = useMemo(() => returnsData?.data || [], [returnsData]);
  const stats = useMemo(() => returnsData?.stats || { totalRefunded: 0, exchangeBalance: 0, inventoryRestored: 0, totalDamages: 0 }, [returnsData]);

  const getStatusBadge = (status) => {
    return (
      <Badge className="bg-success/10 text-success border-0 text-[12px]">
        {status || "Processed"}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Returns & Refunds</h1>
          <p className="text-[14px] text-muted-foreground mt-1">
            Process and track returns
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Return
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Total Refunded</p>
            <p className="text-[20px] font-bold text-destructive">
              {formatCurrency(stats.totalRefunded)}
            </p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Exchange Balance</p>
            <p className="text-[20px] font-bold text-primary">
              {formatCurrency(stats.exchangeBalance)}
            </p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Restored Items</p>
            <p className="text-[20px] font-bold text-success">{stats.inventoryRestored}</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Damaged Items</p>
            <p className="text-[20px] font-bold text-warning">{stats.totalDamages}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading returns...</p>
            </div>
          ) : returns.length === 0 ? (
            <p className="text-[14px] text-muted-foreground text-center py-12">
              No returns processed yet.
            </p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="label-text text-left p-3 pl-6">Return #</th>
                  <th className="label-text text-left p-3">Original Sale</th>
                  <th className="label-text text-left p-3">Type</th>
                  <th className="label-text text-right p-3">Refund</th>
                  <th className="label-text text-right p-3">Balance</th>
                  <th className="label-text text-left p-3">Date</th>
                  <th className="label-text text-left p-3 pr-6">Status</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-3 pl-6 text-[14px] font-medium text-primary">
                      {r.returnNumber}
                    </td>
                    <td className="p-3 text-[14px] text-muted-foreground">
                      {r.originalSale?.billNumber || "N/A"}
                    </td>
                    <td className="p-3 text-[14px]">
                      <Badge variant="outline" className="text-[11px]">
                        {r.type}
                      </Badge>
                    </td>
                    <td className="p-3 text-[14px] text-right text-destructive font-medium">
                      {formatCurrency(r.totalRefundAmount)}
                    </td>
                    <td className="p-3 text-[14px] text-right font-medium">
                      {formatCurrency(r.totalExchangeDifference)}
                    </td>
                    <td className="p-3 text-[14px] text-muted-foreground">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 pr-6">{getStatusBadge(r.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <ReturnModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};

export default Returns;
