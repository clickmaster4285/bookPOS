import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const ProductSettingsTab = () => {
  return (
    <Card className="border-none shadow-md max-w-2xl">
      <CardContent className="p-6 space-y-6">
        <h3 className="font-semibold text-lg">Inventory Settings</h3>
        <Separator />
        <p className="text-sm text-muted-foreground italic">
          Advanced product configurations will appear here in future updates.
        </p>
      </CardContent>
    </Card>
  );
};

export default ProductSettingsTab;