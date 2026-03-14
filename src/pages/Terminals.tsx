import { Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import EmptyState from "@/components/EmptyState";

const Terminals = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="page-title">Terminals</h1>
        <p className="text-[14px] text-muted-foreground mt-1">Manage POS terminals</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" />Add Terminal</Button>
    </div>
    <Card className="border">
      <CardContent className="p-0">
        <EmptyState
          icon={Monitor}
          title="No Terminals Yet"
          description="Register your POS terminals to track sales by device and location."
          actionLabel="Add Terminal"
          onAction={() => {}}
        />
      </CardContent>
    </Card>
  </div>
);

export default Terminals;
