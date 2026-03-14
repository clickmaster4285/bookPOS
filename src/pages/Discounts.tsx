import { useState } from "react";
import { Tag, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";
import DiscountModal from "@/components/modals/DiscountModal";

const Discounts = () => {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Discounts & Promotions</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Create and manage discounts</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4 mr-2" />Create Discount</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          <EmptyState
            icon={Tag}
            title="No Discounts Yet"
            description="Create discounts and promotions to boost sales and reward customers."
            actionLabel="Create Discount"
            onAction={() => setModalOpen(true)}
          />
        </CardContent>
      </Card>
      <DiscountModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
};

export default Discounts;
