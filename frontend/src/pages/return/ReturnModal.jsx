import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Search, RotateCcw, ArrowRightLeft, Check, X, AlertTriangle } from 'lucide-react';
import { useSearchSaleByBill } from '@/features/sale.api';
import { useProcessReturn } from '@/features/saleReturn.api';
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
  const [step, setStep] = useState(1);
  const [billNumber, setBillNumber] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [exchangeItems, setExchangeItems] = useState([]);
  const [reason, setReason] = useState('');
  const [restockOption, setRestockOption] = useState(true);

  const { data: originalSale, isLoading } = useSearchSaleByBill(billNumber);
  const processReturnMutation = useProcessReturn();

  const handleSearch = () => {
    if (billNumber.length >= 3) {
      setStep(2);
    }
  };

  const toggleItem = (item) => {
    setSelectedItems(prev => {
      const exists = prev.find(i => i.variantId === item.variantId);
      if (exists) {
        return prev.filter(i => i.variantId !== item.variantId);
      }
      return [...prev, { ...item, returnQuantity: item.quantity }];
    });
  };

  const updateReturnQty = (variantId, qty) => {
    setSelectedItems(prev => prev.map(i =>
      i.variantId === variantId ? { ...i, returnQuantity: qty } : i
    ));
  };

  const calculateRefund = () => {
    return selectedItems.reduce((sum, item) => sum + (item.unitPrice * item.returnQuantity), 0);
  };

  const handleProcessReturn = async () => {
    const isExchange = exchangeItems.length > 0;

    const returnData = {
      saleId: originalSale._id,
      type: isExchange ? 'EXCHANGE' : 'RETURN',
      returnedItems: selectedItems.map(item => ({
        product: item.product,
        variantId: item.variantId,
        quantity: item.returnQuantity,
        reason,
        condition: 'GOOD',
      })),
      exchangedItems: exchangeItems.map(item => ({
        product: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      })),
      restock: restockOption,
    };

    try {
      await processReturnMutation.mutateAsync(returnData);
      toast.success(isExchange ? 'Exchange processed successfully' : 'Return processed successfully');
      handleClose();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleClose = () => {
    setStep(1);
    setBillNumber('');
    setSelectedItems([]);
    setExchangeItems([]);
    setReason('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {step === 1 && 'Search Sale'}
            {step === 2 && 'Select Items to Return'}
            {step === 3 && (exchangeItems.length > 0 ? 'Select Exchange Items' : 'Confirm Return')}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Search by Bill Number */}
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
              <Button onClick={handleSearch} disabled={billNumber.length < 3}>Search</Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Enter at least 3 characters</p>
          </div>
        )}

        {/* Step 2: Select Items */}
        {step === 2 && originalSale && (
          <div className="space-y-4">
            {/* Sale Info */}
            <Card className="bg-muted">
              <CardContent className="p-3">
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium">{originalSale.billNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(originalSale.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${originalSale.finalAmount?.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">{originalSale.paymentMethod}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Items Selection */}
            <div className="border rounded-lg max-h-60 overflow-auto">
              {originalSale.items?.map((item) => {
                const isSelected = selectedItems.some(s => s.variantId === item.variantId);
                const selectedQty = selectedItems.find(s => s.variantId === item.variantId)?.returnQuantity || 0;

                return (
                  <div
                    key={item.variantId}
                    className={`p-3 border-b last:border-0 flex items-center gap-3 ${isSelected ? 'bg-primary/10' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleItem(item)}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-muted-foreground">SKU: {item.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${item.unitPrice.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    {isSelected && (
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          min={1}
                          max={item.quantity}
                          value={selectedQty}
                          onChange={(e) => updateReturnQty(item.variantId, parseInt(e.target.value))}
                          className="w-16 h-8"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Return Reason */}
            <div>
              <label className="text-sm font-medium">Return Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full mt-1 h-10 rounded-md border bg-background px-3"
              >
                <option value="">Select reason...</option>
                {RETURN_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            {/* Restock Option */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="restock"
                checked={restockOption}
                onChange={(e) => setRestockOption(e.target.checked)}
              />
              <label htmlFor="restock" className="text-sm">Return items to inventory</label>
            </div>

            {/* Summary */}
            {selectedItems.length > 0 && (
              <Card className="bg-success/10">
                <CardContent className="p-3">
                  <div className="flex justify-between items-center">
                    <span>Refund Amount</span>
                    <span className="text-xl font-bold text-success">${calculateRefund().toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <DialogFooter>
          {step === 2 && (
            <>
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button
                onClick={() => setStep(3)}
                disabled={selectedItems.length === 0 || !reason}
              >
                Next <ArrowRightLeft className="h-4 w-4 ml-1" />
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
              <Button onClick={handleProcessReturn} disabled={processReturnMutation.isPending}>
                {processReturnMutation.isPending ? 'Processing...' : 'Confirm Return'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReturnModal;
