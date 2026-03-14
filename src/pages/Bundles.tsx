import { useState } from "react";
import { Plus, PackageOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

interface Bundle {
  id: number;
  name: string;
  products: string[];
  price: number;
  status: string;
}

const Bundles = () => {
  const navigate = useNavigate();
  const [bundles] = useState<Bundle[]>([]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Bundles & Book Sets</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Create and manage product bundles</p>
        </div>
        <Button onClick={() => navigate("/bundles/new")}><Plus className="h-4 w-4 mr-2" />Create Bundle</Button>
      </div>

      <Card className="border">
        <CardContent className="p-0">
          {bundles.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title="No Bundles Yet"
              description="Bundles let you group products together at a special price. Create your first bundle to get started."
              actionLabel="Create Bundle"
              onAction={() => navigate("/bundles/new")}
            />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
};

export default Bundles;
