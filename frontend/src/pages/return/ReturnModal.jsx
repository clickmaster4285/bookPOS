import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, ArrowRightLeft, Check, Plus, Trash2 } from 'lucide-react';
import { useSearchSaleByBill } from '@/features/sale.api';
import { useProcessReturn } from '@/features/saleReturn.api';
import { useGetAllProducts } from '@/features/product.api';
import useAuth from '@/hooks/useAuth';
import { logActivity } from '@/lib/activityLog';
import { toast } from 'sonner';

const RETURN_REASONS = [
  'Defective Product',
  'Wrong Item Received',
  'Changed Mind',
  'Not as Described',
  'Other',
];

const CONDITIONS = ['GOOD', 'DAMAGED', 'EXPIRED'];

const ReturnModal = ({ open, onClose }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [billNumber, setBillNumber] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [exchangeItems, setExchangeItems] = useState([]);
  const [reason, setReason] = useState('');
  const [isExchange, setIsExchange] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  const { data: originalSale, isLoading: saleLoading, refetch: refetchSale } = useSearchSaleByBill(billNumber);
  const { data: productsData } = useGetAllProducts({ search: productSearch, isActive: true });
  const processReturnMutation = useProcessReturn();

  const products = productsData?.data || [];

  const handleSearch = async () => {
    if (billNumber.length >= 3) {
      const { data } = await refetchSale();
      if (data) {
        setStep(2);
      } else {
        toast.error("Sale not found");
      }
    }
  };

  const toggleItem = (item) => {
    setSelectedItems(prev => {
      const exists = prev.find(i => i.variantId === item.variantId);
      if (exists) {
        return prev.filter(i => i.variantId !== item.variantId);
      }
      return [...prev, { ...item, returnQuantity: item.quantity, condition: 'GOOD' }];
    });
  };

  const updateCondition = (variantId, condition) => {
    setSelectedItems(prev => prev.map(i =>
      i.variantId === variantId ? { ...i, condition } : i
    ));
  };

  const updateReturnQty = (variantId, qty) => {
    setSelectedItems(prev => prev.map(i =>
      i.variantId === variantId ? { ...i, returnQuantity: Math.min(qty, i.quantity) } : i
    ));
  };

  const addExchangeItem = (product, variant) => {
    setExchangeItems(prev => {
      const exists = prev.find(i => i.variantId === variant._id);
      if (exists) {
        return prev.map(i => i.variantId === variant._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      const price = variant.priceHistory?.[variant.priceHistory.length - 1]?.sellingPrice || 0;
      return [...prev, {
        product: product._id,
        variantId: variant._id,
        productName: product.productName,
        sku: variant.sku,
        quantity: 1,
        unitPrice: price,
        taxRate: product.taxRate || 0
      }];
    });
  };

  const removeExchangeItem = (variantId) => {
    setExchangeItems(prev => prev.filter(i => i.variantId !== variantId));
  };

  const updateExchangeQty = (variantId, qty) => {
    setExchangeItems(prev => prev.map(i =>
      i.variantId === variantId ? { ...i, quantity: Math.max(1, qty) } : i
    ));
  };

  const totalRefund = useMemo(() => {
    return selectedItems.reduce((sum, item) => {
      const itemPrice = item.unitPrice || 0;
      const itemTax = (itemPrice * (item.taxRate || 0)) / 100;
      return sum + ((itemPrice + itemTax) * item.returnQuantity);
    }, 0);
  }, [selectedItems]);

  const totalExchange = useMemo(() => {
    return exchangeItems.reduce((sum, item) => {
      const itemPrice = item.unitPrice || 0;
      const itemTax = (itemPrice * (item.taxRate || 0)) / 100;
      return sum + ((itemPrice + itemTax) * item.quantity);
    }, 0);
  }, [exchangeItems]);

  const handleProcessReturn = async () => {
    const returnData = {
      saleId: originalSale._id,
      type: isExchange ? 'EXCHANGE' : 'RETURN',
      returnedItems: selectedItems.map(item => ({
        product: item.product,
        variantId: item.variantId,
        quantity: item.returnQuantity,
        reason,
        condition: item.condition || 'GOOD',
      })),
      exchangedItems: isExchange ? exchangeItems.map(item => ({
        product: item.product,
        variantId: item.variantId,
        quantity: item.quantity,
      })) : [],
    };

    try {
      const response = await processReturnMutation.mutateAsync(returnData);
      const saleReturn = response.data;

      // Log activity
      logActivity(
        isExchange ? "Exchange Processed" : "Return Processed",
        "return",
        `${saleReturn.returnNumber} — Original Sale: ${originalSale.billNumber} — ${isExchange ? `Difference: $${saleReturn.totalExchangeDifference.toFixed(2)}` : `Refund: $${saleReturn.totalRefundAmount.toFixed(2)}`}`,
        `${user?.firstName} ${user?.lastName}`,
        user?._id
      );

      handleClose();
    } catch (error) {
      // Error handled by mutation
    }
  };

  const handleClose = () => {
    setStep(1);
    setBillNumber('');
    setSelectedItems([]);
    setExchangeItems([]);
    setReason('');
    setIsExchange(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 && 'Search Sale'}
            {step === 2 && 'Select Items to Return'}
            {step === 3 && 'Select Exchange Items'}
            {step === 4 && 'Confirm Process'}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Search */}
        {step === 1 && (
          <div className="py-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter bill number (e.g., SALE-20260328-0001)"
                  value={billNumber}
                  onChange={(e) => setBillNumber(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-9"
                />
              </div>
              <Button onClick={handleSearch} disabled={billNumber.length < 3 || saleLoading}>
                {saleLoading ? "Searching..." : "Search"}
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Returned Items */}
        {step === 2 && originalSale && (
          <div className="space-y-4">
            <Card className="bg-muted border-0">
              <CardContent className="p-3 flex justify-between">
                <div>
                  <p className="font-semibold text-primary">{originalSale.billNumber}</p>
                  <p className="text-[12px] text-muted-foreground">{new Date(originalSale.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-foreground">${originalSale.finalAmount?.toFixed(2)}</p>
                  <p className="text-[12px] text-muted-foreground">{originalSale.customerName || "Walk-in"}</p>
                </div>
              </CardContent>
            </Card>

            <div className="border rounded-lg overflow-hidden">
              <div className="bg-muted/50 p-2 px-3 text-[12px] font-medium border-b flex justify-between">
                <span>Items in Sale</span>
                <span>Qty & Condition</span>
              </div>
              <div className="max-h-60 overflow-y-auto divide-y">
                {originalSale.items?.map((item) => {
                  const isSelected = selectedItems.some(s => s.variantId === item.variantId);
                  const selectedQty = selectedItems.find(s => s.variantId === item.variantId)?.returnQuantity || 0;
                  return (
                    <div key={item.variantId} className={`p-3 flex items-center gap-3 ${isSelected ? 'bg-primary/5' : ''}`}>
                      <input type="checkbox" checked={isSelected} onChange={() => toggleItem(item)} className="h-4 w-4 rounded border-gray-300 text-primary" />
                      <div className="flex-1">
                        <p className="text-[14px] font-medium truncate">{item.productName}</p>
                        <p className="text-[12px] text-muted-foreground">Paid: ${item.unitPrice.toFixed(2)} | Qty: {item.quantity}</p>
                      </div>
                      {isSelected && (
                        <div className="flex items-center gap-2">
                          <Input type="number" min={1} max={item.quantity} value={selectedQty} onChange={(e) => updateReturnQty(item.variantId, parseInt(e.target.value))} className="w-14 h-8 text-[12px]" />
                          <select value={selectedItems.find(s => s.variantId === item.variantId)?.condition || 'GOOD'} onChange={(e) => updateCondition(item.variantId, e.target.value)} className="h-8 rounded-md border text-[11px] outline-none">
                            {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium">Return Reason</label>
                <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full h-9 rounded-md border bg-background px-3 text-[13px] outline-none">
                  <option value="">Select reason...</option>
                  {RETURN_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="flex flex-col justify-end">
                <div className="flex items-center gap-2 mb-1">
                  <input type="checkbox" id="exchange-toggle" checked={isExchange} onChange={(e) => setIsExchange(e.target.checked)} className="h-4 w-4" />
                  <label htmlFor="exchange-toggle" className="text-[13px] font-medium cursor-pointer">Exchange for other items</label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Exchange Selection */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 h-100">
              {/* Product Search */}
              <div className="flex flex-col border rounded-lg">
                <div className="p-3 border-b">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input placeholder="Search items..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} className="pl-8 h-8 text-[13px]" />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto divide-y">
                  {products.map(p => (
                    <div key={p._id} className="p-2 space-y-1">
                      <p className="text-[12px] font-semibold">{p.productName}</p>
                      {p.variants?.filter(v => !v.isDeleted).map(v => (
                        <div key={v._id} className="flex justify-between items-center pl-2 py-1 hover:bg-muted/50 rounded group cursor-pointer" onClick={() => addExchangeItem(p, v)}>
                          <span className="text-[11px] text-muted-foreground">{v.sku} - Stock: {v.stock}</span>
                          <span className="text-[11px] font-medium text-primary">${(v.priceHistory?.[v.priceHistory.length - 1]?.sellingPrice || 0).toFixed(2)} <Plus className="h-3 w-3 inline ml-1 opacity-0 group-hover:opacity-100" /></span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Exchanges */}
              <div className="flex flex-col border rounded-lg">
                <div className="bg-muted/50 p-2 px-3 text-[12px] font-medium border-b">Exchange Cart</div>
                <div className="flex-1 overflow-y-auto divide-y">
                  {exchangeItems.length === 0 ? (
                    <p className="text-[12px] text-muted-foreground text-center py-10">No items selected</p>
                  ) : exchangeItems.map(item => (
                    <div key={item.variantId} className="p-2 flex justify-between items-center">
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="text-[12px] font-medium truncate">{item.productName}</p>
                        <p className="text-[10px] text-muted-foreground">{item.sku}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input type="number" min={1} value={item.quantity} onChange={(e) => updateExchangeQty(item.variantId, parseInt(e.target.value))} className="w-12 h-7 text-[11px] p-1" />
                        <button onClick={() => removeExchangeItem(item.variantId)} className="text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-muted/20 border-t">
                  <div className="flex justify-between text-[13px] font-semibold">
                    <span>Total Exchange Value</span>
                    <span>${totalExchange.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Final Confirmation */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="border rounded-lg overflow-hidden flex flex-col">
                <div className="bg-destructive/10 p-2 px-3 text-[12px] font-bold text-destructive border-b">Returning Items</div>
                <div className="flex-1 divide-y">
                  {selectedItems.map(item => (
                    <div key={item.variantId} className="p-2 flex justify-between text-[12px]">
                      <span>{item.productName} x{item.returnQuantity}</span>
                      <span className="font-medium">${((item.unitPrice + (item.unitPrice * (item.taxRate || 0)) / 100) * item.returnQuantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="p-2 bg-muted/30 border-t flex justify-between font-bold text-destructive">
                  <span>Return Credit</span>
                  <span>${totalRefund.toFixed(2)}</span>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden flex flex-col">
                <div className="bg-primary/10 p-2 px-3 text-[12px] font-bold text-primary border-b">Replacement Items</div>
                <div className="flex-1 divide-y">
                  {exchangeItems.map(item => (
                    <div key={item.variantId} className="p-2 flex justify-between text-[12px]">
                      <span>{item.productName} x{item.quantity}</span>
                      <span className="font-medium">${((item.unitPrice + (item.unitPrice * (item.taxRate || 0)) / 100) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="p-2 bg-muted/30 border-t flex justify-between font-bold text-primary">
                  <span>Exchange Value</span>
                  <span>${totalExchange.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <Card className="bg-success/5 border-success/20">
              <CardContent className="p-4 flex justify-between items-center">
                <div>
                  <p className="text-[13px] font-medium text-muted-foreground">Balance Settlement</p>
                  <p className="text-2xl font-bold text-success">
                    {totalExchange >= totalRefund ? `Collect: $${(totalExchange - totalRefund).toFixed(2)}` : `Refund: $${(totalRefund - totalExchange).toFixed(2)}`}
                  </p>
                </div>
                <Badge className="bg-success text-success-foreground h-10 px-4 text-sm">
                  {isExchange ? 'Exchange' : 'Return'}
                </Badge>
              </CardContent>
            </Card>
          </div>
        )}

        <DialogFooter className="mt-4 gap-2">
          {step > 1 && <Button variant="outline" size="sm" onClick={() => setStep(prev => prev === 4 && !isExchange ? 2 : prev - 1)}>Back</Button>}
          {step === 2 && (
            <Button size="sm" onClick={() => setStep(isExchange ? 3 : 4)} disabled={selectedItems.length === 0 || !reason}>
              Next <ArrowRightLeft className="h-4 w-4 ml-1.5" />
            </Button>
          )}
          {step === 3 && (
            <Button size="sm" onClick={() => setStep(4)} disabled={exchangeItems.length === 0}>
              Review Summary <Check className="h-4 w-4 ml-1.5" />
            </Button>
          )}
          {step === 4 && (
            <Button size="sm" onClick={handleProcessReturn} disabled={processReturnMutation.isPending} className="bg-success hover:bg-success/90">
              {processReturnMutation.isPending ? 'Processing...' : 'Confirm & Process'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReturnModal;
