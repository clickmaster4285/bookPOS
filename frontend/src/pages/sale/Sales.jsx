import { useState, useMemo } from "react";
import { Search, Download, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useGetSalesHistory, useCancelSale, exportSalesToCSV } from "@/features/sale.api";
import SaleDetailModal from "@/components/sale/SaleDetailModal";
import SalesByProduct from "./components/SalesByProduct";
import { useSettings } from "@/hooks/useSettings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Sales = () => {
  const { formatCurrency } = useSettings();
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedSaleId, setSelectedSaleId] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const limit = 20;

  // Fetch sales history
  const { data: salesData, isLoading } = useGetSalesHistory({
    search: search || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    limit,
  });

  const sales = useMemo(() => salesData?.data || [], [salesData]);
  const pagination = useMemo(
    () => salesData?.pagination || { total: 0, page: 1, limit: 20, totalPages: 1 },
    [salesData]
  );

  // Use backend provided stats
  const stats = useMemo(() => {
    return salesData?.stats || { totalCollection: 0, totalSales: 0, totalItems: 0, totalTax: 0, totalDiscount: 0 };
  }, [salesData]);

  const handleExport = async () => {
    try {
      await exportSalesToCSV({
        search: search || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
    } catch (err) {
      toast.error("Failed to export sales data");
    }
  };

  const openDetailModal = (saleId) => {
    setSelectedSaleId(saleId);
    setDetailModalOpen(true);
  };

  const getPaymentMethodLabel = (method) => {
    const map = {
      'CASH': 'Cash',
      'CARD': 'Card',
      'ONLINE_TRANSFER': 'Online',
      'OTHER': 'Other'
    };
    return map[method] || method;
  };

  const getStatusBadge = (status) => {
    if (status === "COMPLETED") {
      return (
        <Badge className="bg-success/10 text-success border-0 text-[12px]">
          Completed
        </Badge>
      );
    }
    if (status === "CANCELLED") {
      return (
        <Badge className="bg-destructive/10 text-destructive border-0 text-[12px]">
          Cancelled
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="text-[12px] border-0">
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Sales</h1>
          <p className="text-[14px] text-muted-foreground mt-1">
            View sales transactions
          </p>
        </div>
      </div>

      <Tabs defaultValue="bills" className="w-full">
        <TabsList className="mb-6 grid w-full max-w-sm grid-cols-2">
          <TabsTrigger value="bills" className="font-bold">Sale By Bill</TabsTrigger>
          <TabsTrigger value="products" className="font-bold">Sale By Products</TabsTrigger>
        </TabsList>

        <TabsContent value="bills" className="space-y-6 mt-0">
          {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Total Sales</p>
            <p className="text-[20px] font-bold">{stats.totalSales}</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Total Collection</p>
            <p className="text-[20px] font-bold text-success">
              {formatCurrency(stats.totalCollection)}
            </p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Total Tax</p>
            <p className="text-[20px] font-bold">{formatCurrency(stats.totalTax)}</p>
          </CardContent>
        </Card>
        <Card className="border">
          <CardContent className="p-4">
            <p className="text-[12px] text-muted-foreground">Total Items</p>
            <p className="text-[20px] font-bold">{stats.totalItems}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-50">
              <label className="text-[12px] text-muted-foreground mb-1 block">
                Search by Bill #
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search bill number..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="w-35">
              <label className="text-[12px] text-muted-foreground mb-1 block">
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="w-35">
              <label className="text-[12px] text-muted-foreground mb-1 block">
                End Date
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales Table */}
      <Card className="border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading sales...</p>
            </div>
          ) : sales.length === 0 ? (
            <p className="text-[14px] text-muted-foreground text-center py-12">
              No sales found.
            </p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="label-text text-left p-3 pl-6">Bill #</th>
                  <th className="label-text text-left p-3">Date</th>
                  <th className="label-text text-left p-3">Customer</th>
                  <th className="label-text text-right p-3">Items</th>
                  <th className="label-text text-right p-3">Total</th>
                  <th className="label-text text-left p-3">Payment</th>
                  <th className="label-text text-left p-3">Status</th>
                  <th className="label-text text-left p-3 pr-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr
                    key={s._id || s.id}
                    className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                    onClick={() => openDetailModal(s._id || s.id)}
                  >
                    <td className="p-3 pl-6 text-[14px] font-medium text-primary">
                      {s.billNumber}
                    </td>
                    <td className="p-3 text-[14px] text-muted-foreground">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-[14px] text-foreground">
                      {s.customerName || "Walk-in"}
                    </td>
                    <td className="p-3 text-[14px] text-right">
                      {s.items?.length || 0}
                    </td>
                    <td className="p-3 text-[14px] text-right font-medium">
                      {formatCurrency(s.finalAmount)}
                    </td>
                    <td className="p-3 text-[14px] text-muted-foreground">
                      {getPaymentMethodLabel(s.paymentMethod)}
                    </td>
                    <td className="p-3">{getStatusBadge(s.status)}</td>
                    <td className="p-3 pr-6">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetailModal(s._id || s.id);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-[14px] text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Detail Modal */}
      <SaleDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        saleId={selectedSaleId}
        onCancelled={() => {
          // Refresh will happen automatically via query invalidation
        }}
      />
        </TabsContent>

        <TabsContent value="products" className="mt-0">
          <SalesByProduct />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Sales;