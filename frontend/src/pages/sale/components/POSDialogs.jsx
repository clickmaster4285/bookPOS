import React from "react";
import { 
  Banknote, CreditCard, Wallet, Calculator, Printer, Pause, RotateCcw, X 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const PaymentDialog = ({ 
  open, onOpenChange, total, formatCurrency, selectedPaymentMethod, 
  handlePaymentMethodClick, cashReceived, setCashReceived, changeAmount, 
  quickAmounts, isSaleProcessing, completeSale 
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-xl p-0 overflow-hidden bg-white border-none shadow-2xl rounded-3xl">
      <div className="bg-primary p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="relative z-10 flex justify-between items-end">
          <div>
            <p className="text-white/60 text-[12px] font-bold uppercase tracking-widest mb-1">Total Payable Amount</p>
            <h2 className="text-5xl font-black tracking-tighter">{formatCurrency(total)}</h2>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Transaction ID</p>
            <p className="text-[14px] font-mono font-bold opacity-80">#{Date.now().toString().slice(-8)}</p>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8 bg-slate-50/50">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1">Select Payment Method</p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { id: "Cash", icon: Banknote, color: "emerald", label: "Cash" },
              { id: "Card", icon: CreditCard, color: "blue", label: "Card" },
              { id: "Digital", icon: Wallet, color: "purple", label: "UPI/Wallets" }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => handlePaymentMethodClick(m.id)}
                className={`group relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300 ${
                  selectedPaymentMethod === m.id
                    ? `bg-white border-${m.color}-500 shadow-xl shadow-${m.color}-500/10 scale-[1.02]`
                    : "bg-white border-transparent hover:border-slate-200 hover:shadow-lg"
                }`}
              >
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center transition-colors ${
                  selectedPaymentMethod === m.id ? `bg-${m.color}-500 text-white` : `bg-${m.color}-50 text-${m.color}-500 group-hover:bg-${m.color}-100`
                }`}>
                  <m.icon className="h-6 w-6" />
                </div>
                <span className={`text-[13px] font-bold ${selectedPaymentMethod === m.id ? "text-slate-900" : "text-slate-500"}`}>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {selectedPaymentMethod === "Cash" && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-300">
            <div>
              <div className="flex justify-between items-center mb-4 pl-1">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Amount Received</p>
                {cashReceived && (
                  <Badge className={`${parseFloat(changeAmount) >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"} border-none font-bold text-[10px]`}>
                    Change: {formatCurrency(Math.max(0, parseFloat(changeAmount)))}
                  </Badge>
                )}
              </div>
              <div className="relative group">
                <Calculator className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                <input
                  type="number"
                  autoFocus
                  placeholder="Enter amount given by customer..."
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="h-14 w-full rounded-2xl border-2 border-slate-100 bg-white pl-12 pr-4 text-xl font-bold text-slate-900 focus:border-primary focus:ring-4 focus:ring-primary/5 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              {quickAmounts.map((amt) => (
                <Button
                  key={amt}
                  variant="outline"
                  size="sm"
                  onClick={() => setCashReceived(amt.toString())}
                  className="rounded-xl border-slate-200 font-bold hover:bg-slate-100 px-4 h-9"
                >
                  +{amt}
                </Button>
              ))}
              <Button variant="ghost" size="sm" onClick={() => setCashReceived(total.toString())} className="rounded-xl font-bold text-primary hover:bg-primary/5 px-4 h-9">Exact Amount</Button>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 border-t bg-white flex gap-4">
        <Button variant="ghost" className="flex-1 h-14 rounded-2xl font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50" onClick={() => onOpenChange(false)}>Cancel Transaction</Button>
        <Button
          className="flex-[1.5] h-14 rounded-2xl font-bold text-[16px] shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
          disabled={!selectedPaymentMethod || (selectedPaymentMethod === "Cash" && parseFloat(cashReceived) < total) || isSaleProcessing}
          onClick={() => completeSale(selectedPaymentMethod)}
        >
          {isSaleProcessing ? "Processing..." : "Confirm & Print Receipt"}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

export const LoadHeldDialog = ({ open, onOpenChange, heldBills, formatCurrency, loadHeldBill }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-2xl bg-white rounded-3xl overflow-hidden border-none p-0">
      <DialogHeader className="p-8 bg-slate-50 border-b">
        <DialogTitle className="text-2xl font-black tracking-tight text-slate-900 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <RotateCcw className="h-5 w-5" />
          </div>
          Resume Held Session
        </DialogTitle>
      </DialogHeader>
      <div className="p-8 max-h-[60vh] overflow-y-auto space-y-4">
        {heldBills.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
              <Pause className="h-8 w-8 text-slate-200" />
            </div>
            <p className="text-slate-400 font-medium">No held sessions found</p>
          </div>
        ) : (
          heldBills.map((bill) => (
            <div key={bill.id} className="group flex items-center justify-between p-5 border border-slate-100 rounded-2xl bg-white hover:border-primary hover:shadow-xl hover:shadow-primary/5 transition-all">
              <div className="flex gap-4 items-center">
                <div className="h-12 w-12 rounded-xl bg-slate-50 flex flex-col items-center justify-center border group-hover:bg-primary group-hover:text-white transition-colors">
                  <span className="text-[10px] font-bold opacity-50 uppercase tracking-tighter leading-none mb-0.5">Items</span>
                  <span className="text-[16px] font-black leading-none">{bill.items.length}</span>
                </div>
                <div>
                  <p className="font-bold text-slate-900 group-hover:text-primary transition-colors">{bill.customerName}</p>
                  <p className="text-[11px] text-slate-400 font-medium mt-0.5">{bill.date} • Total: {formatCurrency(bill.total)}</p>
                </div>
              </div>
              <Button onClick={() => loadHeldBill(bill)} className="rounded-xl font-bold px-6 h-10 group-hover:bg-primary">Resume</Button>
            </div>
          ))
        )}
      </div>
    </DialogContent>
  </Dialog>
);

export const ReceiptDialog = ({ open, onOpenChange, printReceipt }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-md bg-white rounded-3xl border-none shadow-2xl p-0 overflow-hidden">
      <div className="bg-emerald-500 p-8 text-white text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-16 -mt-16 blur-2xl" />
        <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
          <Printer className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-black tracking-tight mb-1">Sale Completed!</h2>
        <p className="text-white/80 text-[13px] font-medium">Your transaction has been finalized successfully</p>
      </div>
      <div className="p-8 space-y-4 bg-white">
        <div className="flex flex-col gap-3">
          <Button className="h-12 rounded-2xl font-bold text-[15px] bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-200" onClick={printReceipt}>
            <Printer className="h-4.5 w-4.5 mr-2" /> Print Physical Receipt
          </Button>
          <Button variant="outline" className="h-12 rounded-2xl font-bold text-[15px] border-slate-100 hover:bg-slate-50" onClick={() => onOpenChange(false)}>
            Return to Terminal
          </Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);
