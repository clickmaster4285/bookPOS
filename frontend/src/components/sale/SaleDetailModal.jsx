import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, X, Trash2 } from "lucide-react";
import ReceiptPrint from "@/components/receipt/ReceiptPrint";
import { useGetSaleDetail, useCancelSale } from "@/features/sale.api";
import { toast } from "sonner";
import { useSettings } from "@/hooks/useSettings";

const SaleDetailModal = ({ open, onOpenChange, saleId, onCancelled }) => {
  const { formatCurrency } = useSettings();
  const { data: sale, isLoading } = useGetSaleDetail(saleId);
  const cancelMutation = useCancelSale();

  const handleCancel = async () => {
    if (!sale?._id) return;
    if (!window.confirm("Are you sure you want to cancel this sale? Stock will be restored.")) return;

    try {
      await cancelMutation.mutateAsync(sale._id);
      toast.success("Sale cancelled successfully");
      onOpenChange(false);
      if (onCancelled) onCancelled();
    } catch (err) {
      toast.error(err.message || "Failed to cancel sale");
    }
  };

  const handlePrint = () => {
    try {
      const printContent = document.getElementById("receipt-print-area");
      if (!printContent) {
        toast.error("Unable to find print content");
        return;
      }

      const printWindow = window.open("");
      if (!printWindow) {
        toast.error("Unable to open print window. Please allow popups.");
        return;
      }

      printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${sale?.billNumber}</title>
          <style>
            @page {
              size: 80mm auto;
              margin: 0;
            }
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Courier New', Courier, monospace;
              font-size: 12px;
              line-height: 1.4;
              width: 100%;
              margin: 0 auto;
              padding: 5mm;
              color: #000;
              background: #fff;
            }
            @media print {
              body {
                width: 100%;
                margin: 0;
                padding: 5mm;
              }
            }
          </style>
        </head>
        <body>${printContent.innerHTML}</body>
      </html>
    `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    } catch (err) {
      toast.error("Failed to print receipt");
    }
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

  const getPaymentMethodLabel = (method) => {
    const map = {
      'CASH': 'Cash',
      'CARD': 'Card',
      'ONLINE_TRANSFER': 'Online',
      'OTHER': 'Other'
    };
    return map[method] || method;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[18px]">Sale Details</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : sale ? (
          <div className="space-y-4">
            {/* Sale Info */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[14px] font-medium text-primary">Bill #{sale.billNumber}</p>
                <p className="text-[12px] text-muted-foreground">
                  {new Date(sale.createdAt).toLocaleString()}
                </p>
              </div>
              {getStatusBadge(sale.status)}
            </div>

            {/* Customer & Cashier */}
            <div className="grid grid-cols-2 gap-4 text-[13px]">
              <div>
                <p className="text-muted-foreground">Customer</p>
                <p className="font-medium">{sale.customerName || "Walk-in"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cashier</p>
                <p className="font-medium">
                  {sale.cashier?.firstName ? `${sale.cashier.firstName} ${sale.cashier.lastName || ''}` : "Unknown"}
                </p>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <p className="text-[13px] font-medium mb-2">Items</p>
              <div className="border rounded-md overflow-hidden">
                <table className="w-full text-[13px]">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-2 pl-3">Item</th>
                      <th className="text-right p-2">Qty</th>
                      <th className="text-right p-2">Price</th>
                      <th className="text-right p-2 pr-3">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sale.items?.map((item, idx) => (
                      <tr key={`${item.productId}-${idx}`} className="border-t">
                        <td className="p-2 pl-3">
                          <p className="font-medium">{item.productName}</p>
                          {item.discountPercent > 0 && (
                            <p className="text-[11px] text-success">
                              {item.discountPercent}% off
                            </p>
                          )}
                        </td>
                        <td className="p-2 text-right">{item.quantity}</td>
                        <td className="p-2 text-right">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="p-2 text-right pr-3 font-medium">
                          {formatCurrency(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals */}
            <div className="border-t pt-3 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(sale.subtotal)}</span>
              </div>
              {sale.globalDiscountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>-{formatCurrency(sale.globalDiscountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(sale.totalTax)}</span>
              </div>
              <div className="flex justify-between text-[16px] font-bold">
                <span>Total</span>
                <span>{formatCurrency(sale.finalAmount)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="border-t pt-3">
              <p className="text-[13px] text-muted-foreground">Payment Method</p>
              <p className="font-medium">{getPaymentMethodLabel(sale.paymentMethod) || "N/A"}</p>
            </div>

            {/* Hidden Receipt Print Area */}
            <div id="receipt-print-area" className="hidden">
              <ReceiptPrint sale={sale} settings={sale.settings} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Sale not found</p>
          </div>
        )}

        <DialogFooter className="flex gap-2 sm:gap-0">
          {sale && sale.status === "COMPLETED" && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleCancel}
              disabled={cancelMutation.isPending}
              className="mr-auto"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Cancel Sale
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4 mr-1" />
            Close
          </Button>
          {sale && (
            <Button variant="secondary" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              Print Receipt
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SaleDetailModal;