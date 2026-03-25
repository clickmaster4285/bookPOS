import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ShoppingCart,
  Package,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import { Product, Sale, defaultProducts } from "@/lib/seedData";

const inventoryData = [
  { name: "Fiction", value: 35, color: "#005249" },
  { name: "Non-Fiction", value: 25, color: "#00A878" },
  { name: "Textbooks", value: 20, color: "#FFD700" },
  { name: "Magazines", value: 20, color: "#6B7280" },
];

const Index = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    const storedProducts = getFromStorage<Product>(STORAGE_KEYS.PRODUCTS, defaultProducts);
    const storedSales = getFromStorage<Sale>(STORAGE_KEYS.SALES, []);
    setProducts(storedProducts.length ? storedProducts : defaultProducts);
    setSales(storedSales);
  }, []);

  const totalRevenue = useMemo(() => sales.reduce((acc, sale) => acc + sale.total, 0), [sales]);
  const totalUnitsSold = useMemo(() => sales.reduce((acc, sale) => acc + sale.itemCount, 0), [sales]);
  const profit = useMemo(() => {
    const revenue = totalRevenue;
    const cost = sales.reduce((acc, sale) => {
      const saleCost = sale.items.reduce((innerAcc, item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return innerAcc;
        return innerAcc + product.buyPrice * item.quantity;
      }, 0);
      return acc + saleCost;
    }, 0);
    return revenue - cost;
  }, [sales, products, totalRevenue]);

  const topProducts = useMemo(() => {
    const map = new Map<number, { name: string; sold: number; revenue: number; category: string; stock: number }>();
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const existing = map.get(item.productId);
        const product = products.find((p) => p.id === item.productId);
        if (existing) {
          existing.sold += item.quantity;
          existing.revenue += item.subtotal;
        } else {
          map.set(item.productId, {
            name: item.name,
            sold: item.quantity,
            revenue: item.subtotal,
            category: product?.category ?? "Unknown",
            stock: product?.stock ?? 0,
          });
        }
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 8);
  }, [sales, products]);

  const monthlyTrend = useMemo(() => {
    const monthly: Record<string, { month: string; revenue: number }> = {};
    sales.forEach((sale) => {
      const month = new Date(sale.date).toLocaleDateString("en-US", { month: "short", year: "numeric" });
      if (!monthly[month]) monthly[month] = { month, revenue: 0 };
      monthly[month].revenue += sale.total;
    });
    return Object.values(monthly).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
  }, [sales]);

  return (
    <div className="">
      <div >
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-heading font-black text-primary">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Key store metrics in one place.</p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-secondary" onClick={() => navigate("/pos")}>Go to POS</Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: CreditCard, color: "from-primary to-secondary" },
            { label: "Total Sales", value: `${sales.length}`, icon: ShoppingCart, color: "from-secondary to-primary" },
            { label: "Units Sold", value: `${totalUnitsSold}`, icon: Package, color: "from-accent to-primary" },
            { label: "Profit", value: `$${profit.toFixed(2)}`, icon: TrendingUp, color: "from-green-500 to-lime-400" },
          ].map((tile) => (
            <motion.div key={tile.label} whileHover={{ y: -4 }} className="bg-white/10 border border-white/20 backdrop-blur-xl rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{tile.label}</p>
                  <p className="text-2xl font-bold text-foreground">{tile.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${tile.color} flex items-center justify-center`}>
                  <tile.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="h-1 w-full bg-gradient-to-r from-primary to-secondary rounded-full" />
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="backdrop-blur-sm bg-white/10 border border-white/20">
            <CardContent>
              <h2 className="text-lg font-semibold mb-4 text-foreground">Revenue Trend</h2>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend.length ? monthlyTrend : [{ month: "Jan", revenue: 0 }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#c8e8de" />
                    <XAxis dataKey="month" stroke="#005249" />
                    <YAxis stroke="#005249" />
                    <Tooltip />
                    <Line type="monotone" dataKey="revenue" stroke="#00A878" strokeWidth={3} dot={{ r: 4, fill: "#FFD700" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          <Card className="backdrop-blur-sm bg-white/10 border border-white/20">
            <CardContent>
              <h2 className="text-lg font-semibold mb-4 text-foreground">Category Mix</h2>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={inventoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={90} label>
                      {inventoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {inventoryData.map((item) => (
                  <span key={item.name} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/90 border border-white/20 text-xs">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} /> {item.name}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/10 border border-white/20 backdrop-blur-xl">
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Top Selling Products</h2>
              <Badge className="bg-secondary text-secondary-foreground">Top 8</Badge>
            </div>
            <div className="overflow-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white/10 border border-white/10">
                  <tr>
                    <th className="px-3 py-2">Product</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Sold</th>
                    <th className="px-3 py-2">Revenue</th>
                    <th className="px-3 py-2">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.length ? topProducts.map((item) => (
                    <tr key={item.name} className="border-t border-white/10 hover:bg-primary/5">
                      <td className="px-3 py-2 text-foreground">{item.name}</td>
                      <td className="px-3 py-2 text-muted-foreground">{item.category}</td>
                      <td className="px-3 py-2 font-bold text-primary">{item.sold}</td>
                      <td className="px-3 py-2 text-foreground"></td>
                      <td className="px-3 py-2">{item.stock}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-3 py-4 text-center text-muted-foreground">No sales data available yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
