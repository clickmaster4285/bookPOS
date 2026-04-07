import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Phone, Mail, MapPin, Edit, Eye, Star, Award, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetCustomerById } from "@/features/customer.api";
import { useGetSalesHistory } from "@/features/sale.api";
import SaleDetailModal from "@/components/sale/SaleDetailModal";
import { useSettings } from "@/hooks/useSettings";
import EmptyState from "@/components/EmptyState";

const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { formatCurrency } = useSettings();

  const [page, setPage] = useState(1);
  const limit = 10;
  
  const [selectedSaleId, setSelectedSaleId] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Fetch Customer
  const { data: customerResponse, isLoading: isCustomerLoading } = useGetCustomerById(id);
  const customer = customerResponse?.data;

  // Fetch Sales History for this customer
  const { data: salesData, isLoading: isSalesLoading } = useGetSalesHistory({
    customer: id,
    page,
    limit,
  });

  const sales = useMemo(() => salesData?.data || [], [salesData]);
  const pagination = useMemo(
    () => salesData?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 },
    [salesData]
  );
  const stats = useMemo(() => {
    return salesData?.stats || { totalCollection: 0, totalSales: 0 };
  }, [salesData]);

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
      return <Badge className="bg-success/10 text-success border-0 text-[12px]">Completed</Badge>;
    }
    if (status === "CANCELLED") {
      return <Badge className="bg-destructive/10 text-destructive border-0 text-[12px]">Cancelled</Badge>;
    }
    return <Badge variant="secondary" className="text-[12px] border-0">{status}</Badge>;
  };

  if (isCustomerLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-50 w-full" />
        <Skeleton className="h-100 w-full" />
      </div>
    );
  }

  if (!customer) {
    return (
      <EmptyState
        icon={User}
        title="Customer Not Found"
        description="The customer you are looking for does not exist or has been deleted."
        actionText="Back to Customers"
        onAction={() => navigate("/customers")}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/customers")} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="page-title text-3xl font-bold tracking-tight">Customer Details</h1>
            <p className="text-muted-foreground mt-1">Profile and purchase history.</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/customers/edit/${customer._id}`)} className="shadow-lg shadow-primary/20 hover:scale-105 transition-all">
          <Edit className="h-4 w-4 mr-2" /> Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer Info Card */}
        <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm md:col-span-1 border-t-4 border-t-primary">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center justify-between">
              <span className="flex items-center gap-2"><User className="h-5 w-5 text-primary" /> Profile</span>
              <Badge variant="outline" className={`
                ${customer.customerGroup === 'VIP' ? 'bg-purple-50 text-purple-600 border-purple-200' : 
                  customer.customerGroup === 'Loyal' ? 'bg-blue-50 text-blue-600 border-blue-200' : 
                  'bg-muted/50 text-muted-foreground border-muted'}
              `}>
                {customer.customerGroup}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                {customer.firstName[0]}{customer.lastName?.[0] || ''}
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-foreground leading-tight">{customer.firstName} {customer.lastName}</span>
                <span className="text-sm font-mono text-muted-foreground">ID: {customer.customerId}</span>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t">
              {customer.phonePrimary && (
                <div className="flex items-center gap-3 text-sm text-foreground">
                  <div className="bg-primary/5 p-2 rounded-full"><Phone className="h-4 w-4 text-primary" /></div>
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Primary Phone</span>
                    <span className="font-medium">{customer.phonePrimary}</span>
                  </div>
                </div>
              )}
              {customer.email && (
                <div className="flex items-center gap-3 text-sm text-foreground">
                  <div className="bg-primary/5 p-2 rounded-full"><Mail className="h-4 w-4 text-primary" /></div>
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Email Address</span>
                    <span className="font-medium">{customer.email}</span>
                  </div>
                </div>
              )}
              {(customer.streetAddress || customer.city) && (
                <div className="flex items-center gap-3 text-sm text-foreground">
                  <div className="bg-primary/5 p-2 rounded-full"><MapPin className="h-4 w-4 text-primary" /></div>
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Address</span>
                    <span className="font-medium">{[customer.streetAddress, customer.city, customer.state].filter(Boolean).join(", ")}</span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="bg-orange-50 rounded-xl p-4 flex flex-col items-center justify-center border border-orange-100 text-orange-600 shadow-inner">
                <Star className="h-6 w-6 mb-1 fill-orange-500 text-orange-500" />
                <span className="text-2xl font-bold">{customer.loyaltyPoints || 0}</span>
                <span className="text-xs uppercase tracking-wider font-semibold">Points</span>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4 flex flex-col items-center justify-center border border-emerald-100 text-emerald-600 shadow-inner">
                <Award className="h-6 w-6 mb-1 text-emerald-500" />
                <span className="text-xl font-bold">{formatCurrency((customer.totalSpent || 0) + (stats?.totalCollection || 0))}</span>
                <span className="text-xs uppercase tracking-wider font-semibold">LTV Spent</span>
              </div>
            </div>
            
          </CardContent>
        </Card>

        {/* Purchase History */}
        <Card className="border-none shadow-md bg-white/50 backdrop-blur-sm md:col-span-2 flex flex-col">
          <CardHeader className="pb-4 border-b">
            <CardTitle className="text-lg flex items-center gap-2">
              <ReceiptText className="h-5 w-5 text-primary" /> Purchase History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 flex flex-col">
            {isSalesLoading ? (
              <div className="p-12 space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : sales.length === 0 ? (
              <div className="p-12 text-center flex-1 flex items-center justify-center">
                <EmptyState
                  icon={ReceiptText}
                  title="No Purchase History"
                  description="This customer hasn't made any purchases yet."
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-muted/30">
                        <th className="text-left p-4 pl-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground gap-2">Date / Bill #</th>
                        <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items</th>
                        <th className="text-right p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total</th>
                        <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Payment</th>
                        <th className="text-left p-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                        <th className="text-right p-4 pr-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">View</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-muted/20">
                      {sales.map((s) => (
                        <tr 
                          key={s._id || s.id} 
                          className="hover:bg-muted/10 transition-colors cursor-pointer"
                          onClick={() => openDetailModal(s._id || s.id)}
                        >
                          <td className="p-4 pl-6">
                            <div className="flex flex-col">
                              <span className="font-semibold text-primary">{s.billNumber}</span>
                              <span className="text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</span>
                            </div>
                          </td>
                          <td className="p-4 text-right font-medium text-foreground">
                            {s.items?.length || 0}
                          </td>
                          <td className="p-4 text-right font-bold">
                            {formatCurrency(s.finalAmount)}
                          </td>
                          <td className="p-4">
                            <span className="text-[13px] text-muted-foreground">{getPaymentMethodLabel(s.paymentMethod)}</span>
                          </td>
                          <td className="p-4">
                            {getStatusBadge(s.status)}
                          </td>
                          <td className="p-4 pr-6 text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 hover:bg-primary/10 hover:text-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                openDetailModal(s._id || s.id);
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between p-4 border-t mt-auto bg-muted/10">
                    <span className="text-[13px] text-muted-foreground">
                      Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total)} of {pagination.total} sales
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= pagination.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Sale Detail Modal */}
      <SaleDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        saleId={selectedSaleId}
      />
    </div>
  );
};

export default CustomerDetails;
