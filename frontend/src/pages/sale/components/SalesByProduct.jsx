import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Package, TrendingUp } from "lucide-react";
import { useGetDailyItemSummary } from "@/features/sale.api";
import { useSettings } from "@/hooks/useSettings";

const SalesByProduct = () => {
  const { formatCurrency } = useSettings();
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const { data: summaryData, isLoading } = useGetDailyItemSummary(selectedDate);
  const items = summaryData?.data || [];

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalRevenue = items.reduce((sum, item) => sum + item.revenue, 0);

  return (
    <div className="space-y-6">
      <Card className="border">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-800">
            <TrendingUp className="h-5 w-5 text-primary" />
            Product Sales Summary
          </div>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-40 h-9 font-medium"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50">
              <div className="w-8 h-8 border-4 border-slate-200 border-t-primary rounded-full animate-spin mb-4" />
              <p className="text-slate-500 font-medium animate-pulse">Calculating items...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 bg-slate-50/50">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100">
                <Package className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-1">No items sold</h3>
              <p className="text-slate-500">There are no completed sales recorded for this date.</p>
            </div>
          ) : (
            <div className="bg-white rounded-b-xl overflow-hidden text-[14px]">
              <table className="w-full">
                <thead className="bg-slate-100 border-b">
                  <tr>
                    <th className="text-left font-bold text-slate-600 p-4 pl-6">Product Name</th>
                    <th className="text-center font-bold text-slate-600 p-4">Quantity Sold</th>
                    <th className="text-right font-bold text-slate-600 p-4 pr-6">Revenue Generated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, index) => (
                    <tr key={item._id || index} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 pl-6 font-medium text-slate-800">
                        {item.productName}
                        {item.attributes && item.attributes.length > 0 && (
                          <div className="text-xs text-slate-500 mt-1 font-normal flex flex-wrap gap-1">
                            {item.attributes.map((attr, i) => (
                               <span key={i} className="bg-slate-100 px-1.5 py-0.5 rounded">
                                 {attr.name && `${attr.name}: `}{attr.value}
                               </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className="inline-flex items-center justify-center bg-primary/10 text-primary font-bold rounded-lg px-3 py-1 min-w-10">
                          {item.quantity}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right font-bold">
                        {formatCurrency(item.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-900 border-t">
                  <tr>
                    <td className="p-4 pl-6 font-bold text-white">Grand Total</td>
                    <td className="p-4 text-center font-bold text-white text-[16px]">{totalQuantity}</td>
                    <td className="p-4 pr-6 text-right font-black text-emerald-400 text-[16px]">{formatCurrency(totalRevenue)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesByProduct;
