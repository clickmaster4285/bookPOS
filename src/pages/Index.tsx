import { useEffect, useState } from "react";
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle, Package, Users, BookOpen, History } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Product, Sale, Customer, ActivityLog } from "@/lib/seedData";

const salesChartData = [
  { day: "Mon", sales: 2400 }, { day: "Tue", sales: 1398 }, { day: "Wed", sales: 3200 },
  { day: "Thu", sales: 2780 }, { day: "Fri", sales: 4890 }, { day: "Sat", sales: 5390 },
  { day: "Sun", sales: 3490 },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);

  useEffect(() => {
    setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS));
    setSales(getFromStorage<Sale>(STORAGE_KEYS.SALES));
    setCustomers(getFromStorage<Customer>(STORAGE_KEYS.CUSTOMERS));
    const logs = getFromStorage<ActivityLog>(STORAGE_KEYS.ACTIVITY_LOG);
    setRecentActivity(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5));
  }, []);

  const todaySales = sales.reduce((s, sale) => s + sale.total, 0);
  const lowStockItems = products.filter((p) => p.stock > 0 && p.stock <= p.minLevel);
  const outOfStockItems = products.filter((p) => p.stock === 0);
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const reorderItems = products.filter((p) => p.reorderPoint && p.stock <= p.reorderPoint && p.stock > 0);

  const stats = [
    { label: "Today's Sales", value: `$${todaySales.toFixed(2)}`, change: `${sales.length} transactions`, icon: DollarSign, positive: true },
    { label: "Transactions", value: String(sales.length), change: "Total", icon: ShoppingCart, positive: true },
    { label: "Revenue (MTD)", value: `$${todaySales.toFixed(2)}`, change: "This month", icon: TrendingUp, positive: true },
    { label: "Stock Alerts", value: String(lowStockItems.length + outOfStockItems.length), change: `${outOfStockItems.length} out, ${lowStockItems.length} low`, icon: AlertTriangle, positive: lowStockItems.length + outOfStockItems.length === 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-[14px] text-muted-foreground mt-1">Welcome back. Here's your store overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="stat-card border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="label-text">{s.label}</span>
                <s.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-semibold text-foreground">{s.value}</div>
              <p className={`text-[12px] mt-1 ${s.positive ? "text-success" : "text-warning"}`}>{s.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 border">
          <CardHeader className="pb-2"><CardTitle className="card-title">Weekly Sales</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(220 9% 46%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(220 9% 46%)" />
                <Tooltip />
                <Bar dataKey="sales" fill="hsl(221 83% 53%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border">
          <CardHeader className="pb-2"><CardTitle className="card-title">Quick Stats</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "Total Products", value: String(products.length), icon: Package },
                { label: "Total Customers", value: String(customers.length), icon: Users },
                { label: "Items in Stock", value: String(totalStock), icon: BookOpen },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <item.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="label-text">{item.label}</p>
                    <p className="text-[16px] font-semibold text-foreground">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <Card className="border border-warning/30">
          <CardHeader className="pb-2">
            <CardTitle className="card-title flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {outOfStockItems.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-2 rounded-md bg-destructive/5">
                  <span className="text-[14px] font-medium text-foreground">{p.name}</span>
                  <Badge variant="secondary" className="bg-destructive/10 text-destructive border-0 text-[12px]">Out of Stock</Badge>
                </div>
              ))}
              {lowStockItems.map((p) => (
                <div key={p.id} className="flex items-center justify-between p-2 rounded-md bg-warning/5">
                  <div>
                    <span className="text-[14px] font-medium text-foreground">{p.name}</span>
                    <span className="text-[12px] text-muted-foreground ml-2">({p.stock} left, min: {p.minLevel})</span>
                  </div>
                  <Badge variant="secondary" className="bg-warning/10 text-warning border-0 text-[12px]">Low Stock</Badge>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate("/products")}>
              View All Products
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Reorder Suggestions */}
      {reorderItems.length > 0 && (
        <Card className="border">
          <CardHeader className="pb-2"><CardTitle className="card-title">Reorder Suggestions</CardTitle></CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Product</th>
                <th className="label-text text-left p-3">Supplier</th>
                <th className="label-text text-right p-3">Current</th>
                <th className="label-text text-right p-3">Suggested Qty</th>
                <th className="label-text text-right p-3 pr-6">Est. Cost</th>
              </tr></thead>
              <tbody>
                {reorderItems.map((p) => {
                  const reorderQty = (p.maxLevel || p.minLevel * 3) - p.stock;
                  return (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="p-3 pl-6 text-[14px] font-medium">{p.name}</td>
                      <td className="p-3 text-[14px] text-muted-foreground">{p.supplier}</td>
                      <td className="p-3 text-[14px] text-right text-warning font-medium">{p.stock}</td>
                      <td className="p-3 text-[14px] text-right font-semibold text-primary">{reorderQty}</td>
                      <td className="p-3 pr-6 text-[14px] text-right">${(reorderQty * p.buyPrice).toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <Card className="border">
          <CardHeader className="pb-2">
            <CardTitle className="card-title flex items-center gap-2">
              <History className="h-4 w-4" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentActivity.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30">
                  <div>
                    <span className="text-[14px] font-medium text-foreground">{log.action}</span>
                    <span className="text-[12px] text-muted-foreground ml-2">{log.details}</span>
                  </div>
                  <span className="text-[12px] text-muted-foreground whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate("/activity-logs")}>
              View All Logs
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
