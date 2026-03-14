import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";

const productsData = [
  { id: 1, name: "The Great Gatsby", category: "Books", stock: 45, minLevel: 10, buyPrice: 8.00, sellPrice: 14.99, supplier: "Penguin Books", status: "Active", image: null },
  { id: 2, name: "1984 by George Orwell", category: "Books", stock: 32, minLevel: 10, buyPrice: 7.50, sellPrice: 12.99, supplier: "Penguin Books", status: "Active", image: null },
  { id: 3, name: "Moleskine Classic A5", category: "Notebooks", stock: 3, minLevel: 10, buyPrice: 12.00, sellPrice: 19.95, supplier: "Moleskine SPA", status: "Low Stock", image: null },
  { id: 7, name: "Harry Potter Box Set", category: "Books", stock: 15, minLevel: 5, buyPrice: 30.00, sellPrice: 49.99, supplier: "Bloomsbury", status: "Active", image: null },
];

const priceHistory = [
  { date: "2026-03-01", price: 14.99, changedBy: "Admin" },
  { date: "2026-02-15", price: 13.99, changedBy: "Admin" },
  { date: "2026-01-10", price: 12.99, changedBy: "Admin" },
];

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = productsData.find((p) => p.id === Number(id)) || productsData[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/products")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="page-title">{product.name}</h1>
          <p className="text-[14px] text-muted-foreground mt-1">{product.category}</p>
        </div>
        <Button variant="outline"><Edit className="h-4 w-4 mr-2" />Edit Product</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Image */}
        <Card className="border">
          <CardContent className="p-6 flex items-center justify-center">
            <ProductImage src={product.image} alt={product.name} size="lg" />
          </CardContent>
        </Card>

        {/* Info */}
        <Card className="border lg:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="card-title">Product Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-y-4 gap-x-8">
              {[
                ["Category", product.category],
                ["Supplier", product.supplier],
                ["Buy Price", `$${product.buyPrice.toFixed(2)}`],
                ["Sell Price", `$${product.sellPrice.toFixed(2)}`],
                ["Current Stock", String(product.stock)],
                ["Min Level", String(product.minLevel)],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="label-text mb-1">{label}</p>
                  <p className="text-[14px] font-medium text-foreground">{value}</p>
                </div>
              ))}
              <div>
                <p className="label-text mb-1">Status</p>
                <Badge variant="secondary" className="bg-success/10 text-success border-0 text-[12px]">{product.status}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Price History */}
      <Card className="border">
        <CardHeader className="pb-4">
          <CardTitle className="card-title">Price History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Date</th>
                <th className="label-text text-right p-3">Price</th>
                <th className="label-text text-left p-3 pr-6">Changed By</th>
              </tr>
            </thead>
            <tbody>
              {priceHistory.map((entry, i) => (
                <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-3 pl-6 text-[14px] text-foreground">{entry.date}</td>
                  <td className="p-3 text-[14px] text-right font-medium">${entry.price.toFixed(2)}</td>
                  <td className="p-3 pr-6 text-[14px] text-muted-foreground">{entry.changedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductDetails;
