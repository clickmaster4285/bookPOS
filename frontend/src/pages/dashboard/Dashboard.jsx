import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { CreditCard, Package, ShoppingCart, TrendingUp, AlertTriangle, Calendar as CalendarIcon } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";
import { useDashboardStats } from "@/features/dashboard.api";
import { DateRangeSelector } from "@/components/DateRangeSelector";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";

// Date range presets
const DATE_RANGE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Last 7 Days' },
  { value: 'month', label: 'Last 30 Days' },
  { value: 'quarter', label: 'Last 90 Days' },
  { value: 'year', label: 'This Year' },
];

// Color palette for charts
const CHART_COLORS = ["#005249", "#00A878", "#FFD700", "#6B7280", "#E63946", "#457B9D", "#A8DADC", "#1D3557"];

const Dashboard = () => {
  const navigate = useNavigate();
  const { formatCurrency } = useSettings();
  const [selectedRange, setSelectedRange] = useState('today');
  const [dateRange, setDateRange] = useState({
    from: new Date(),
    to: new Date()
  });
  const [useCustomDate, setUseCustomDate] = useState(false);
  const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

  // Fetch dashboard stats from API
  const apiParams = useCustomDate 
    ? { 
        rangeType: 'custom', 
        startDate: dateRange.from?.toISOString().split('T')[0], 
        endDate: dateRange.to?.toISOString().split('T')[0] 
      }
    : { rangeType: selectedRange };
    
  const { data: dashboardData, isLoading, error, refetch } = useDashboardStats(apiParams);
  const stats = dashboardData?.data;

  // Format display date range
  const formatDateRange = () => {
    if (useCustomDate && dateRange.from && dateRange.to) {
      return `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`;
    }
    const preset = DATE_RANGE_PRESETS.find(p => p.value === selectedRange);
    return preset?.label || 'Select Date Range';
  };

  // Get human-readable date range for display
  const getDisplayDateRange = () => {
    if (useCustomDate && dateRange.from && dateRange.to) {
      return `${format(dateRange.from, 'MMMM dd, yyyy')} - ${format(dateRange.to, 'MMMM dd, yyyy')}`;
    }
    const today = new Date();
    switch (selectedRange) {
      case 'today':
        return format(today, 'MMMM dd, yyyy');
      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return `${format(weekAgo, 'MMMM dd')} - ${format(today, 'MMMM dd, yyyy')}`;
      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setDate(monthAgo.getDate() - 30);
        return `${format(monthAgo, 'MMMM dd')} - ${format(today, 'MMMM dd, yyyy')}`;
      case 'quarter':
        const quarterAgo = new Date(today);
        quarterAgo.setDate(quarterAgo.getDate() - 90);
        return `${format(quarterAgo, 'MMMM dd')} - ${format(today, 'MMMM dd, yyyy')}`;
      case 'year':
        return `Jan 01 - ${format(today, 'MMMM dd, yyyy')}`;
      default:
        return format(today, 'MMMM dd, yyyy');
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-destructive mb-4">Failed to load dashboard data</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      </div>
    );
  }

  // Extract data from API response
  const coreStats = stats?.coreStats || { totalRevenue: 0, totalSales: 0, totalItems: 0, totalTax: 0, totalDiscount: 0 };
  const profitData = stats?.profit || { revenue: 0, cost: 0, profit: 0 };
  const revenueTrend = stats?.revenueTrend || [];
  const categoryPerformance = stats?.categoryPerformance || [];
  const topProducts = stats?.topProducts || [];
  const lowStockProducts = stats?.lowStockProducts || [];

  // Format revenue trend for chart
  const chartData = revenueTrend.map(item => ({
    date: new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    revenue: item.revenue,
    salesCount: item.salesCount
  }));

  // Format category data for pie chart
  const categoryData = categoryPerformance.map((item, index) => ({
    name: item.name,
    value: item.revenue,
    color: CHART_COLORS[index % CHART_COLORS.length]
  }));

  const handlePresetChange = (presetValue) => {
    setSelectedRange(presetValue);
    setUseCustomDate(false);
  };

  const handleDateApply = () => {
    setUseCustomDate(true);
    setIsDatePopoverOpen(false);
  };

  const handleDateCancel = () => {
    setIsDatePopoverOpen(false);
  };

  return (
    <div className="">
      <div>
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-black text-primary">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Key store metrics in one place.</p>
          </div>
          <div className="flex gap-2 items-center flex-wrap">
            {/* Preset Range Selector */}
            <select
              value={selectedRange}
              onChange={(e) => handlePresetChange(e.target.value)}
              disabled={useCustomDate}
              className="px-3 py-2 h-10 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
            >
              {DATE_RANGE_PRESETS.map(preset => (
                <option key={preset.value} value={preset.value}>{preset.label}</option>
              ))}
            </select>
            
            <span className="text-muted-foreground text-sm px-2">or</span>
            
            {/* Custom Date Range Picker */}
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
                  onDateChange={setDateRange}
                  onApply={handleDateApply}
                  onCancel={handleDateCancel}
                />
              </PopoverContent>
            </Popover>
            
            {useCustomDate && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setUseCustomDate(false);
                  setSelectedRange('today');
                }}
                className="h-10"
              >
                Clear
              </Button>
            )}
            
            <Button className="bg-primary text-primary-foreground hover:bg-secondary h-10" onClick={() => navigate("/pos")}>
              Go to POS
            </Button>
          </div>
        </div>

        {/* Stats Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {[
            { 
              label: "Total Revenue", 
              value: formatCurrency(coreStats.totalRevenue), 
              icon: CreditCard, 
              color: "from-primary to-secondary",
              subtext: `${coreStats.totalSales} sales`
            },
            { 
              label: "Total Sales", 
              value: coreStats.totalSales.toLocaleString(), 
              icon: ShoppingCart, 
              color: "from-secondary to-primary",
              subtext: `${coreStats.totalItems} items sold`
            },
            { 
              label: "Units Sold", 
              value: coreStats.totalItems.toLocaleString(), 
              icon: Package, 
              color: "from-accent to-primary",
              subtext: `Avg: ${coreStats.totalSales > 0 ? Math.round(coreStats.totalItems / coreStats.totalSales) : 0} items/sale`
            },
            { 
              label: "Profit", 
              value: formatCurrency(profitData.profit), 
              icon: TrendingUp, 
              color: "from-green-500 to-lime-400",
              subtext: `Margin: ${profitData.revenue > 0 ? Math.round((profitData.profit / profitData.revenue) * 100) : 0}%`
            },
          ].map((tile) => (
            <motion.div 
              key={tile.label} 
              whileHover={{ y: -4 }} 
              className="bg-white/10 border border-white/20 backdrop-blur-xl rounded-2xl p-5 shadow-lg"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{tile.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{tile.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{tile.subtext}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl bg-linear-to-br ${tile.color} flex items-center justify-center`}>
                  <tile.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="h-1 w-full bg-linear-to-r from-primary to-secondary rounded-full" />
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Trend Chart */}
          <Card className="backdrop-blur-sm bg-white/10 border border-white/20">
            <CardContent>
              <h2 className="text-lg font-semibold mb-4 text-foreground">Revenue Trend</h2>
              <div className="h-70">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData.length ? chartData : [{ date: "No Data", revenue: 0 }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#c8e8de" />
                    <XAxis dataKey="date" stroke="#005249" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#005249" tick={{ fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: 'none', borderRadius: '8px' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#00A878" 
                      strokeWidth={3} 
                      dot={{ r: 4, fill: "#FFD700" }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category Mix Chart */}
          <Card className="backdrop-blur-sm bg-white/10 border border-white/20">
            <CardContent>
              <h2 className="text-lg font-semibold mb-4 text-foreground">Category Mix</h2>
              <div className="h-70">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={categoryData.length ? categoryData : [{ name: "No Data", value: 1, color: "#6B7280" }]} 
                      dataKey="value" 
                      nameKey="name" 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={45} 
                      outerRadius={90} 
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {categoryData.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {categoryData.map((item) => (
                    <span key={item.name} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/90 border border-white/20 text-xs">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} /> 
                      {item.name}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Top Products & Low Stock Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Selling Products */}
          <Card className="bg-white/10 border border-white/20 backdrop-blur-xl">
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">Top Selling Products</h2>
                <Badge className="bg-secondary text-secondary-foreground">Top 10</Badge>
              </div>
              <div className="overflow-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-white/10 border border-white/10">
                    <tr>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2">Qty Sold</th>
                      <th className="px-3 py-2">Revenue</th>
                      <th className="px-3 py-2">Avg Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.length ? topProducts.map((item, index) => (
                      <tr key={item.productId || index} className="border-t border-white/10 hover:bg-primary/5">
                        <td className="px-3 py-2 text-foreground font-medium">{item.name}</td>
                        <td className="px-3 py-2 font-bold text-primary">{item.totalQuantity}</td>
                        <td className="px-3 py-2 text-foreground">{formatCurrency(item.totalRevenue)}</td>
                        <td className="px-3 py-2 text-muted-foreground">{formatCurrency(item.avgPrice)}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-muted-foreground">No sales data available yet</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="bg-white/10 border border-white/20 backdrop-blur-xl">
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">Low Stock Alerts</h2>
                <Badge className="bg-destructive text-destructive-foreground">{lowStockProducts.length}</Badge>
              </div>
              <div className="overflow-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-white/10 border border-white/10">
                    <tr>
                      <th className="px-3 py-2">Product</th>
                      <th className="px-3 py-2">SKU</th>
                      <th className="px-3 py-2">Current</th>
                      <th className="px-3 py-2">Min Level</th>
                      <th className="px-3 py-2">Shortage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.length ? lowStockProducts.map((item, index) => (
                      <tr key={item.productId || index} className="border-t border-white/10 hover:bg-destructive/10">
                        <td className="px-3 py-2 text-foreground font-medium">{item.productName}</td>
                        <td className="px-3 py-2 text-muted-foreground font-mono text-xs">{item.sku || 'N/A'}</td>
                        <td className="px-3 py-2 font-bold text-destructive">{item.stock}</td>
                        <td className="px-3 py-2 text-muted-foreground">{item.minStockLevel}</td>
                        <td className="px-3 py-2 font-bold text-destructive">-{item.shortage}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-3 py-4 text-center text-muted-foreground">All products are well stocked</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
