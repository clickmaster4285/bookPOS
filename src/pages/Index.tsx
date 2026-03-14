import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle, RotateCcw, Package, Users, Clock, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const salesData = [
  { day: "Mon", sales: 2400 }, { day: "Tue", sales: 1398 }, { day: "Wed", sales: 3200 },
  { day: "Thu", sales: 2780 }, { day: "Fri", sales: 4890 }, { day: "Sat", sales: 5390 },
  { day: "Sun", sales: 3490 },
];

const stats = [
  { label: "Today's Sales", value: "$3,248", change: "+12.5%", icon: DollarSign, positive: true },
  { label: "Transactions", value: "48", change: "+8.2%", icon: ShoppingCart, positive: true },
  { label: "Revenue (MTD)", value: "$42,580", change: "+5.1%", icon: TrendingUp, positive: true },
  { label: "Low Stock Items", value: "12", change: "Needs attention", icon: AlertTriangle, positive: false },
  { label: "Pending Returns", value: "3", change: "To process", icon: RotateCcw, positive: false },
];

const topBooks = [
  { name: "The Great Gatsby", sold: 45, revenue: "$674" },
  { name: "Moleskine Notebook A5", sold: 38, revenue: "$570" },
  { name: "Pilot G2 Pen Pack", sold: 32, revenue: "$256" },
  { name: "Harry Potter Box Set", sold: 28, revenue: "$840" },
];

const Dashboard = () => (
  <div className="space-y-6">
    <div>
      <h1 className="page-title">Dashboard</h1>
      <p className="text-[14px] text-muted-foreground mt-1">Welcome back. Here's your store overview.</p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {stats.map((s) => (
        <Card key={s.label} className="stat-card border">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="label-text">{s.label}</span>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-semibold text-foreground">{s.value}</div>
            <p className={`text-[12px] mt-1 ${s.positive ? "text-success" : "text-warning"}`}>
              {s.change}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2 border">
        <CardHeader className="pb-2">
          <CardTitle className="card-title">Weekly Sales</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={salesData}>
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
        <CardHeader className="pb-2">
          <CardTitle className="card-title">Top Selling Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topBooks.map((book, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center text-primary text-[12px] font-medium">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[14px] font-medium text-foreground">{book.name}</p>
                    <p className="text-[12px] text-muted-foreground">{book.sold} sold</p>
                  </div>
                </div>
                <span className="text-[14px] font-medium text-foreground">{book.revenue}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { label: "Total Products", value: "1,284", icon: Package },
        { label: "Total Customers", value: "562", icon: Users },
        { label: "Pending Orders", value: "7", icon: Clock },
        { label: "Books in Stock", value: "3,841", icon: BookOpen },
      ].map((item) => (
        <Card key={item.label} className="border">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <item.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="label-text">{item.label}</p>
              <p className="text-xl font-semibold text-foreground">{item.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export default Dashboard;
