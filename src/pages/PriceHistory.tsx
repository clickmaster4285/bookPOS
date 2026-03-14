import { TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

const PriceHistory = () => (
  <div className="space-y-6">
    <div>
      <h1 className="page-title">Price History</h1>
      <p className="text-[14px] text-muted-foreground mt-1">Track price changes across products</p>
    </div>
    <Card className="border">
      <CardContent className="p-0">
        <EmptyState
          icon={TrendingUp}
          title="No Price History Yet"
          description="Price changes will be tracked here as you update product pricing."
        />
      </CardContent>
    </Card>
  </div>
);

export default PriceHistory;
