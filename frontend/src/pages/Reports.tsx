import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";

const revenueData = [
  { day: "Mar 8", revenue: 1200 }, { day: "Mar 9", revenue: 1800 }, { day: "Mar 10", revenue: 2400 },
  { day: "Mar 11", revenue: 1900 }, { day: "Mar 12", revenue: 3100 }, { day: "Mar 13", revenue: 2800 },
  { day: "Mar 14", revenue: 3248 },
];

const categoryData = [
  { name: "Books", value: 45 }, { name: "Notebooks", value: 25 },
  { name: "Pens", value: 15 }, { name: "Art Supplies", value: 10 }, { name: "Accessories", value: 5 },
];

const COLORS = ["hsl(221 83% 53%)", "hsl(142 72% 29%)", "hsl(38 92% 50%)", "hsl(0 72% 51%)", "hsl(220 9% 46%)"];

const Reports = () => (
  <div className="space-y-6">
    <div>
      <h1 className="page-title">Reports & Analytics</h1>
      <p className="text-[14px] text-muted-foreground mt-1">Insights into your store performance</p>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="border">
        <CardHeader><CardTitle className="card-title">Revenue (Last 7 Days)</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(220 9% 46%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(220 9% 46%)" />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="hsl(221 83% 53%)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="border">
        <CardHeader><CardTitle className="card-title">Sales by Category</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default Reports;
