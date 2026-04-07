import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCreateSale } from "@/features/sale.api";
import { useGetAllProducts } from "@/features/product.api";
import { useGetAllBundles } from "@/features/bundle.api";
import { useGetAllCategories } from "@/features/category.api";
import { useSettings } from "@/hooks/useSettings";
import useAuth from "@/hooks/useAuth";
import { useDebounce } from "@/hooks/useDebounce";
import { usePOSDiscounts } from "@/hooks/usePOSDiscounts";
import { toast } from "sonner";
import { Settings, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { logActivity } from "@/lib/activityLog";
import ProductGallery from "./components/ProductGallery";
import CartSidebar from "./components/CartSidebar";
import CustomerModal from "./components/CustomerModal";
import { PaymentDialog, LoadHeldDialog, ReceiptDialog } from "./components/POSDialogs";
import { usePOSCart } from "./components/usePOSCart";
import ReceiptPrint from "@/components/receipt/ReceiptPrint";

const POS = () => {
  const navigate = useNavigate();
  const { formatCurrency, companyInfo, logoUrl, receipt, settings } = useSettings();
  const { user } = useAuth();
  const { applyCoupon, automaticDiscounts } = usePOSDiscounts();
  const createSaleMutation = useCreateSale();

  // State
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [activeCategory, setActiveCategory] = useState("All");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [loadHeldOpen, setLoadHeldOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [cashReceived, setCashReceived] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [variantPickerOpen, setVariantPickerOpen] = useState(false);
  const [pickingProduct, setPickingProduct] = useState(null);

  // Custom Hook for Cart Logic
  const {
    cart, setCart,
    cartDiscountPercent, setCartDiscountPercent,
    appliedCoupon,
    heldBills,
    addToCart,
    addBundleToCart,
    updateQty,
    setItemDiscount,
    removeItem,
    subtotal,
    autoDiscountsTotal,
    itemDiscountsTotal,
    globalDiscountAmt,
    couponDiscount,
    taxTotal,
    total,
    resetCart,
    holdBill,
    loadHeldBill,
    handleApplyCoupon
  } = usePOSCart(settings, automaticDiscounts, applyCoupon);

  // API data
  const { data: productsData, isLoading: productsLoading } = useGetAllProducts({
    isActive: true,
    search: debouncedSearch,
    limit: 100
  });
  const products = useMemo(() => productsData?.data || [], [productsData?.data]);

  const { data: bundlesData, isLoading: bundlesLoading } = useGetAllBundles({
    isActive: true,
    search: debouncedSearch
  });
  const bundles = useMemo(() => bundlesData?.data || [], [bundlesData?.data]);

  const { data: categoriesData } = useGetAllCategories();
  const categoriesList = useMemo(() => categoriesData?.data || [], [categoriesData?.data]);
  const categories = useMemo(() => ["All", "Bundles", ...categoriesList.map(c => c.name)], [categoriesList]);

  // Loading state for sale mutation
  const isSaleProcessing = createSaleMutation.isPending;

  // Filter products locally
  const filteredProducts = useMemo(() => products.filter((p) => {
    const categoryMatch = activeCategory === "All" || p.category?.name === activeCategory;
    const searchMatch = p.productName?.toLowerCase().includes(search.toLowerCase()) ||
      p.variants?.some(v => v.barcode?.toLowerCase().includes(search.toLowerCase()) || v.sku?.toLowerCase().includes(search.toLowerCase()));
    return categoryMatch && searchMatch;
  }), [products, activeCategory, search]);

  // Filter bundles locally
  const filteredBundles = useMemo(() => bundles.filter((b) => {
    const categoryMatch = activeCategory === "All" || activeCategory === "Bundles";
    const searchMatch = b.name?.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  }), [bundles, activeCategory, search]);

  const completeSale = async (paymentMethod) => {
    if (paymentMethod === "Cash" && parseFloat(cashReceived) < total) return toast.error("Insufficient Cash Received");

    const hasStockErrors = cart.some(i => i.stockError);
    if (hasStockErrors && !settings?.allowNegativeStock) {
      return toast.error("Cannot complete sale. Some items have insufficient stock.");
    }

    const saleData = {
      items: cart.map((i) => ({
        product: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
        manualDiscountPercent: i.itemDiscount > 0 ? (i.itemDiscount / i.priceWithTax) * 100 : 0,
        autoDiscountId: i.autoDiscountId,
      })),
      globalDiscountPercent: parseFloat(cartDiscountPercent) || 0,
      couponCode: appliedCoupon?.couponId,
      paymentMethod: paymentMethod === "Cash" ? "CASH" : (paymentMethod === "Card" ? "CARD" : "OTHER"),
      customer: selectedCustomer?._id || null,
      customerName: selectedCustomer ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}` : 'Walk-in',
      amountReceived: paymentMethod === "Cash" ? parseFloat(cashReceived) || 0 : total,
    };

    try {
      const response = await createSaleMutation.mutateAsync(saleData);
      const sale = response.data;
      setLastSale(sale);
      logActivity("Sale Created", "billing", `${sale.billNumber} — ${formatCurrency(sale.finalAmount)}`, `${user?.firstName} ${user?.lastName}`, user?._id);
      setPaymentOpen(false); resetCart(); setCashReceived(""); setSelectedPaymentMethod(null); setReceiptOpen(true); setSelectedCustomer(null);
      toast.success(`Sale Completed: ${sale.billNumber}`);
    } catch (error) { toast.error(error.response?.data?.message || "Failed to complete sale"); }
  };

  const handlePaymentMethodClick = (method) => {
    if (method === "Cash") setSelectedPaymentMethod("Cash");
    else completeSale(method);
  };

  const printReceipt = () => {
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
          <title>Receipt - ${lastSale?.billNumber}</title>
          <style>
            @page { size: 80mm auto; margin: 0; }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', Courier, monospace; font-size: 12px; line-height: 1.4; width: 100%; margin: 0 auto; padding: 5mm; color: #000; background: #fff; }
            @media print { body { width: 100%; margin: 0; padding: 5mm; } }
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

  const changeAmount = cashReceived ? (parseFloat(cashReceived) - total).toFixed(2) : "0.00";
  const quickAmounts = [5, 10, 20, 50, 100, 500, 1000];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === ' ' && cart.length > 0 && !e.target.closest('input') && !e.target.closest('button')) { e.preventDefault(); setPaymentOpen(true); }
      if (e.key === 'Escape') { setPaymentOpen(false); setHoldOpen(false); setLoadHeldOpen(false); setReceiptOpen(false); setVariantPickerOpen(false); setSelectedPaymentMethod(null); setCashReceived(""); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-7rem)]">
      <div className="flex items-center justify-between shrink-0">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Checkout Terminal</h1>
          <p className="text-slate-400 text-sm font-medium">Create and manage your bookstore sales sessions</p>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        <ProductGallery
          products={filteredProducts}
          bundles={filteredBundles}
          isLoading={productsLoading || bundlesLoading}
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          search={search}
          onSearchChange={setSearch}
          onAddToCart={(p, vid, qty) => addToCart(p, vid, qty, search, setPickingProduct, setVariantPickerOpen, setSearch)}
          onAddBundle={addBundleToCart}
          onLoadHeld={() => setLoadHeldOpen(true)}
          formatCurrency={formatCurrency}
        />
        <CartSidebar
          cart={cart}
          subtotal={subtotal}
          autoDiscountsTotal={autoDiscountsTotal}
          itemDiscountsTotal={itemDiscountsTotal}
          globalDiscountAmt={globalDiscountAmt}
          couponDiscount={couponDiscount}
          appliedCoupon={appliedCoupon}
          couponCode={""} // Passed separately to hook
          setCouponCode={() => {}} // Handled via handleApplyCoupon
          handleApplyCoupon={(code) => handleApplyCoupon(code, () => {})}
          removeCoupon={() => resetCart()} // Simplification
          taxTotal={taxTotal}
          total={total}
          formatCurrency={formatCurrency}
          updateQty={updateQty}
          removeItem={removeItem}
          setItemDiscount={setItemDiscount}
          cartDiscountPercent={cartDiscountPercent}
          setCartDiscountPercent={setCartDiscountPercent}
          selectedCustomer={selectedCustomer}
          setSelectedCustomer={setSelectedCustomer}
          setIsCustomerModalOpen={setIsCustomerModalOpen}
          setPaymentOpen={setPaymentOpen}
          setHoldOpen={(open) => holdBill(selectedCustomer, (v) => setHoldOpen(v))}
          setCart={setCart}
          isSaleProcessing={isSaleProcessing}
        />
      </div>

      <Dialog open={variantPickerOpen} onOpenChange={setVariantPickerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Pick Option: {pickingProduct?.productName}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 gap-2 py-4">
            {pickingProduct?.variants?.map((v) => (
              <button
                key={v._id || v.id}
                onClick={() => { addToCart(pickingProduct, v._id || v.id); setVariantPickerOpen(false); }}
                disabled={v.stock === 0 && !settings?.allowNegativeStock}
                className="flex items-center justify-between p-4 border rounded-xl hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                <div className="text-left">
                  <p className="text-[14px] font-bold text-slate-700">{v.attributes?.map(a => a.value).join(" | ") || 'Standard'}</p>
                  <p className="text-[12px] text-slate-400">SKU: {v.sku} | Stock: {v.stock}</p>
                </div>
                <p className="text-[15px] font-black text-primary">{formatCurrency(v.priceHistory?.[v.priceHistory?.length - 1]?.sellingPrice || 0)}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <PaymentDialog 
        open={paymentOpen} 
        onOpenChange={setPaymentOpen}
        total={total}
        formatCurrency={formatCurrency}
        selectedPaymentMethod={selectedPaymentMethod}
        handlePaymentMethodClick={handlePaymentMethodClick}
        cashReceived={cashReceived}
        setCashReceived={setCashReceived}
        changeAmount={changeAmount}
        quickAmounts={quickAmounts}
        isSaleProcessing={isSaleProcessing}
        completeSale={completeSale}
      />

      <LoadHeldDialog 
        open={loadHeldOpen} 
        onOpenChange={setLoadHeldOpen}
        heldBills={heldBills}
        formatCurrency={formatCurrency}
        loadHeldBill={(bill) => loadHeldBill(bill, setLoadHeldOpen)}
      />

      <ReceiptDialog 
        open={receiptOpen} 
        onOpenChange={setReceiptOpen}
        printReceipt={printReceipt}
      />

      <div id="receipt-print-area" className="hidden">
        {lastSale && <ReceiptPrint sale={lastSale} />}
      </div>

      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSuccess={(customer) => {
          setSelectedCustomer(customer);
          setIsCustomerModalOpen(false);
        }}
      />
    </div>
  );
};

export default POS;
