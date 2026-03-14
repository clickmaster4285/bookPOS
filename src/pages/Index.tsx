import { useEffect, useState } from "react";
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle, RotateCcw, Package, Users, Clock, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { Product, Sale, Customer } from "@/lib/seedData";

const salesChartData = [
  { day: "Mon", sales: 2400 }, { day: "Tue", sales: 1398 }, { day: "Wed", sales: 3200 },
  { day: "Thu", sales: 2780 }, { day: "Fri", sales: 4890 }, { day: "Sat", sales: 5390 },
  { day: "Sun", sales: 3490 },
];

const Dashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    setProducts(getFromStorage<Product>(STORAGE_KEYS.PRODUCTS));
    setSales(getFromStorage<Sale>(STORAGE_KEYS.SALES));
    setCustomers(getFromStorage<Customer>(STORAGE_KEYS.CUSTOMERS));
  }, []);

  const todaySales = sales.reduce((s, sale) => s + sale.total, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= p.minLevel).length;
  const totalStock = products.reduce((s, p) => s + p.stock, 0);

  const stats = [
    { label: "Today's Sales", value: `$${todaySales.toFixed(2)}`, change: `${sales.length} transactions`, icon: DollarSign, positive: true },
    { label: "Transactions", value: String(sales.length), change: "Total", icon: ShoppingCart, positive: true },
    { label: "Revenue (MTD)", value: `$${todaySales.toFixed(2)}`, change: "This month", icon: TrendingUp, positive: true },
    { label: "Low Stock Items", value: String(lowStockCount), change: "Needs attention", icon: AlertTriangle, positive: false },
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
                { label: "Books in Stock", value: String(totalStock), icon: BookOpen },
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
    </div>
  );
};

export default Dashboard;
