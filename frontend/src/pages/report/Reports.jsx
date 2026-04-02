import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { useDashboardStats } from "@/features/dashboard.api";
import { DateRangeSelector } from "@/components/DateRangeSelector";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/useSettings";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

// Color palette for charts
const CHART_COLORS = ["#005249", "#00A878", "#FFD700", "#6B7280", "#E63946", "#457B9D", "#A8DADC", "#1D3557"];

const Reports = () => {
  const { formatCurrency } = useSettings();
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    to: new Date()
  });
  const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

  // Fetch dashboard stats for the selected date range
  const { data: dashboardData, isLoading } = useDashboardStats({
    rangeType: 'custom',
    startDate: dateRange.from?.toISOString().split('T')[0],
    endDate: dateRange.to?.toISOString().split('T')[0]
  });

  const stats = dashboardData?.data;
  const revenueTrend = stats?.revenueTrend || [];
  const categoryPerformance = stats?.categoryPerformance || [];

  // Format revenue trend for chart
  const chartData = revenueTrend.map(item => ({
    day: new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    revenue: item.revenue,
    salesCount: item.salesCount
  }));

  // Format category data for pie chart
  const categoryData = categoryPerformance.map((item, index) => ({
    name: item.name,
    value: item.revenue,
    color: CHART_COLORS[index % CHART_COLORS.length]
  }));

  const formatDateRange = () => {
    if (!dateRange?.from) return "Select Date Range";
    const from = format(dateRange.from, "MMM dd, yyyy");
    if (dateRange?.to) {
      const to = format(dateRange.to, "MMM dd, yyyy");
      return `${from} - ${to}`;
    }
    return from;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Insights into your store performance</p>
        </div>
        
        {/* Date Range Picker */}
        <Popover open={isDatePopoverOpen} onOpenChange={setIsDatePopoverOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {formatDateRange()}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <DateRangeSelector 
              date={dateRange}
              onDateChange={(newDate) => {
                setDateRange(newDate);
                setIsDatePopoverOpen(false);
              }}
              onApply={() => setIsDatePopoverOpen(false)}
              onCancel={() => setIsDatePopoverOpen(false)}
            />
          </PopoverContent>
        </Popover>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading reports...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Revenue Trend Chart */}
          <Card className="border">
            <CardHeader>
              <CardTitle className="card-title">Revenue Trend</CardTitle>
              <p className="text-sm text-muted-foreground">
                {dateRange.from && dateRange.to 
                  ? `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`
                  : 'Select date range'}
              </p>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)"/>
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(220 9% 46%)"/>
                    <YAxis tick={{ fontSize: 12 }} stroke="hsl(220 9% 46%)"/>
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: 'none', borderRadius: '8px' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="hsl(221 83% 53%)" 
                      strokeWidth={2} 
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[280px]">
                  <p className="text-muted-foreground">No sales data for the selected period</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Category Performance Chart */}
          <Card className="border">
            <CardHeader>
              <CardTitle className="card-title">Sales by Category</CardTitle>
              <p className="text-sm text-muted-foreground">Revenue breakdown by product category</p>
            </CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie 
                      data={categoryData} 
                      cx="50%" 
                      cy="50%" 
                      outerRadius={100} 
                      dataKey="value" 
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[280px]">
                  <p className="text-muted-foreground">No category data available</p>
                </div>
              )}
              
              {categoryData.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {categoryData.map((item, index) => (
                    <span 
                      key={item.name} 
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/90 border text-xs"
                    >
                      <span 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: item.color }} 
                      />
                      {item.name}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Reports;
