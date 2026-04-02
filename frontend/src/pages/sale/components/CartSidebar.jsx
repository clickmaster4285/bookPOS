import React from "react";
import { Plus, Minus, X, Tag, Percent, Pause, Trash2, ShoppingCart, Gift, PercentIcon, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";
import { getImageUrl } from "@/lib/utils";
import CustomerSelect from "./CustomerSelect";

const CartSidebar = ({
  cart,
  subtotal,
  autoDiscountsTotal,
  itemDiscountsTotal,
  globalDiscountAmt,
  couponDiscount,
  appliedCoupon,
  couponCode,
  setCouponCode,
  handleApplyCoupon,
  removeCoupon,
  taxTotal,
  total,
  formatCurrency,
  updateQty,
  removeItem,
  setItemDiscount,
  cartDiscountPercent,
  setCartDiscountPercent,
  selectedCustomer,
  setSelectedCustomer,
  setIsCustomerModalOpen,
  setPaymentOpen,
  setHoldOpen,
  setCart,
  isSaleProcessing
}) => {
  const hasStockErrors = cart.some(item => item.stockError);

  return (
    <Card className="w-115 shrink-0 flex flex-col border-slate-200 shadow-xl bg-white rounded-3xl overflow-hidden">
      <CardHeader className="py-4 px-5 border-b bg-white">
        <CardTitle className="text-lg font-bold tracking-tight flex items-center justify-between text-slate-800">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Current Sale
          </div>
          <Badge variant="secondary" className="text-[11px] bg-slate-100 border-transparent font-semibold px-2 py-0.5 rounded-lg text-slate-600">
            {cart.reduce((s, i) => s + i.quantity, 0)} items
          </Badge>
        </CardTitle>
      </CardHeader>

      {/* Customer Selection Section */}
      <div className="p-4 border-b bg-white">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2 leading-none pl-1">Selected Customer</p>
        <CustomerSelect
          selectedCustomer={selectedCustomer}
          onSelect={setSelectedCustomer}
          onAddNew={() => setIsCustomerModalOpen(true)}
        />
      </div>

      <CardContent className="flex-1 overflow-auto p-0 bg-slate-50/30 scrollbar-thin scrollbar-thumb-slate-200">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 p-10 text-center">
            <div className="h-16 w-16 rounded-2xl bg-white flex items-center justify-center mb-4 shadow-sm border border-slate-100/50">
              <ShoppingCart className="h-8 w-8 text-slate-200" />
            </div>
            <p className="text-[15px] font-semibold text-slate-400">Cart is empty</p>
            <p className="text-[11px] text-slate-300 mt-1 max-w-40 mx-auto leading-relaxed">Select products to start building a new transaction</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 pb-4">
            {cart.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className={`p-4 space-y-3 hover:bg-white transition-all group ${item.stockError ? 'bg-red-50/50 hover:bg-red-50' : ''}`}>
                <div className="flex gap-3">
                  <div className="relative shrink-0">
                    <ProductImage src={getImageUrl(item.image)} alt={item.name} size="sm" className={`h-12 w-12 rounded-xl object-cover border shadow-sm ${item.stockError ? 'border-red-200' : 'border-slate-100'}`} />
                    {item.stockError && (
                        <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 border-2 border-white shadow-sm">
                            <AlertTriangle className="h-2.5 w-2.5" />
                        </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`text-[13px] font-bold leading-tight line-clamp-2 transition-colors ${item.stockError ? 'text-red-700' : 'text-slate-800 group-hover:text-primary'}`}>{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                       <span className={`text-[12px] font-medium ${item.stockError ? 'text-red-600' : 'text-slate-500'}`}>{formatCurrency(item.price)}</span>
                       {(item.itemDiscount > 0 || item.autoDiscount > 0) && <span className="text-[11px] text-slate-300 line-through">{formatCurrency(item.originalPrice)}</span>}
                       {item.taxRate > 0 && <Badge variant="outline" className="text-[9px] font-bold px-1.5 py-0 rounded-md bg-blue-50 text-blue-600 border-blue-100">+{item.taxRate}% TAX</Badge>}
                    </div>
                    {item.stockError && (
                        <p className="text-[10px] font-bold text-red-500 mt-1 flex items-center gap-1 uppercase tracking-tight">
                            <AlertTriangle className="h-3 w-3" /> Insufficient Stock ({item.stock} available)
                        </p>
                    )}
                    {item.autoDiscount > 0 && !item.stockError && (
                      <div className="flex items-center gap-1 mt-1">
                        <Gift className="h-3 w-3 text-emerald-500" />
                        <span className="text-[10px] font-semibold text-emerald-600">
                          {item.autoDiscountName || 'Discount'} applied
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end justify-between shrink-0">
                    <button 
                      onClick={() => removeItem(item.productId, item.variantId)} 
                      className="text-slate-300 hover:text-red-500 transition-colors p-1"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <span className={`text-[14px] font-bold ${item.stockError ? 'text-red-600' : 'text-primary'}`}>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {/* Quantity Controls */}
                  <div className={`flex items-center bg-white rounded-lg p-0.5 border ${item.stockError ? 'border-red-200 ring-2 ring-red-500/10' : 'border-slate-200'}`}>
                    <button 
                      onClick={() => updateQty(item.productId, item.variantId, -1)} 
                      className={`h-7 w-7 rounded flex items-center justify-center transition-all active:scale-95 ${item.stockError ? 'hover:bg-red-50 text-red-400' : 'hover:bg-slate-50 text-slate-500'}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className={`text-[13px] font-bold w-8 text-center ${item.stockError ? 'text-red-700' : 'text-slate-800'}`}>{item.quantity}</span>
                    <button 
                      onClick={() => updateQty(item.productId, item.variantId, 1)} 
                      className={`h-7 w-7 rounded flex items-center justify-center transition-all active:scale-95 ${item.stockError ? 'hover:bg-red-50 text-red-400' : 'hover:bg-slate-50 text-slate-500'}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Discount Field */}
                  <div className="relative w-28">
                    <PercentIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                    <input
                      type="number"
                      placeholder="Discount"
                      value={item.itemDiscount || ""}
                      onChange={(e) => setItemDiscount(item.productId, item.variantId, parseFloat(e.target.value) || 0)}
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-7 pr-2 text-[12px] font-bold text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <div className="border-t bg-white p-5 space-y-3 shadow-[0_-4px_15px_rgba(0,0,0,0.02)]">
        {/* Stock Warning Summary */}
        {hasStockErrors && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-3 animate-pulse">
                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-[11px] font-bold text-red-600 leading-tight uppercase tracking-tight">
                    Stock shortage detected. Please adjust quantities or remove flagged items before finishing.
                </p>
            </div>
        )}

        {/* Coupon Code Input */}
        {!appliedCoupon && (
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Gift className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                className="h-10 w-full rounded-xl border border-slate-100 bg-slate-50/50 pl-10 pr-4 text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all focus:outline-none"
              />
            </div>
            <Button
              onClick={handleApplyCoupon}
              disabled={!couponCode.trim()}
              className="h-10 px-4 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 disabled:opacity-50"
            >
              Apply
            </Button>
          </div>
        )}

        {/* Applied Coupon Badge */}
        {appliedCoupon && (
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4 text-emerald-600" />
              <div>
                <p className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">Coupon Applied</p>
                <p className="text-[13px] font-bold text-emerald-700">{appliedCoupon.name} (-{formatCurrency(appliedCoupon.discount)})</p>
              </div>
            </div>
            <button
              onClick={removeCoupon}
              className="text-emerald-400 hover:text-red-500 transition-colors p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Cart Discount % */}
        <div className="relative group">
          <Percent className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="number"
            placeholder="Cart discount %"
            value={cartDiscountPercent}
            onChange={(e) => setCartDiscountPercent(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-100 bg-slate-50/50 pl-10 pr-4 text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all focus:outline-none"
          />
        </div>

        {/* Summary Section */}
        <div className="space-y-2 pt-2 border-t">
          <div className="flex justify-between items-center text-[13px]">
            <span className="text-slate-500 font-medium">Subtotal</span>
            <span className="font-bold text-slate-700">{formatCurrency(subtotal)}</span>
          </div>
          
          {/* Auto Discounts */}
          {autoDiscountsTotal > 0 && (
            <div className="flex justify-between items-center text-[13px]">
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Gift className="h-3 w-3" /> Auto Discounts
              </span>
              <span className="text-emerald-700 font-bold">-{formatCurrency(autoDiscountsTotal)}</span>
            </div>
          )}
          
          {/* Item & Global Discounts */}
          {(itemDiscountsTotal > 0 || globalDiscountAmt > 0) && (
            <div className="flex justify-between items-center text-[13px]">
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Tag className="h-3 w-3" /> Manual Discounts
              </span>
              <span className="text-emerald-700 font-bold">-{formatCurrency(itemDiscountsTotal + globalDiscountAmt)}</span>
            </div>
          )}
          
          {/* Coupon Discount */}
          {couponDiscount > 0 && (
            <div className="flex justify-between items-center text-[13px]">
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <Gift className="h-3 w-3" /> Coupon Discount
              </span>
              <span className="text-emerald-700 font-bold">-{formatCurrency(couponDiscount)}</span>
            </div>
          )}
          
          {/* Taxation */}
          <div className="flex justify-between items-center text-[13px]">
            <span className="text-slate-500 font-medium">Taxation</span>
            <span className="font-bold text-slate-700">{formatCurrency(taxTotal)}</span>
          </div>
          
          {/* Total */}
          <div className={`flex justify-between items-center rounded-xl p-4 shadow-lg mt-1 overflow-hidden relative group transition-all ${hasStockErrors ? 'bg-red-600 shadow-red-200' : 'bg-slate-900 shadow-slate-200'}`}>
            <div className={`absolute inset-0 bg-linear-to-r from-white/10 to-transparent opacity-50`} />
            <div className="relative z-10">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-none mb-1">Total Pay</p>
              <span className="text-xl font-bold text-white tracking-tight">{formatCurrency(total)}</span>
            </div>
            <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center border border-white/10 relative z-10 group-hover:bg-primary transition-colors">
              {hasStockErrors ? <AlertTriangle className="h-5 w-5 text-white" /> : <ShoppingCart className="h-5 w-5 text-white" />}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            className={`flex-1 h-11 rounded-2xl text-[17px] font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group ${hasStockErrors ? 'bg-red-500 hover:bg-red-600 shadow-red-300' : 'shadow-primary/30 hover:shadow-primary/40'}`} 
            disabled={cart.length === 0 || isSaleProcessing} 
            onClick={() => setPaymentOpen(true)}
          >
            <span className="relative z-10">
                {isSaleProcessing ? "Processing..." : hasStockErrors ? "Check Stock Errors" : "Finish Sale"}
            </span>
          </Button>
          <div className="flex gap-2 shrink-0">
            <div className="relative group">
              <Button 
                variant="outline" 
                size="icon" 
                className={`h-11 w-11 rounded-2xl border-slate-200 transition-all shadow-sm ${!selectedCustomer ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'hover:bg-amber-50 hover:border-amber-200 hover:text-amber-600'}`}
                disabled={cart.length === 0 || !selectedCustomer} 
                onClick={() => setHoldOpen(true)}
                title={selectedCustomer ? "Hold Session" : "Select a customer to hold this session"}
              >
                <Pause className="h-6 w-6" />
              </Button>
              {!selectedCustomer && cart.length > 0 && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 p-2 bg-slate-800 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 text-center shadow-xl">
                  Customer selection required to hold
                </div>
              )}
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-11 w-11 rounded-2xl border-slate-100 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all text-slate-300" 
              onClick={() => { setCart([]); setCartDiscountPercent(""); }}
              title="Discard All"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CartSidebar;
