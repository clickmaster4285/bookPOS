import { useState } from "react";
import { Plus, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";
import VariantModal from "@/components/modals/VariantModal";

interface Variant {
  id: number;
  product: string;
  type: string;
  value: string;
  barcode: string;
  stock: number;
  price: number;
}

const Variants = () => {
  const [variants] = useState<Variant[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Variants</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage product variants like sizes and editions</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Variant</Button>
      </div>

      <Card className="border">
        <CardContent className="p-0">
          {variants.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No Variants Yet"
              description="Variants let you track different sizes, editions, or colors of a product."
              actionLabel="Add Variant"
              onAction={() => setModalOpen(true)}
            />
          ) : null}
        </CardContent>
      </Card>
      <VariantModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
};

export default Variants;
