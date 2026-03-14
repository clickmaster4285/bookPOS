import { Settings as SettingsIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

const Settings = () => (
  <div className="space-y-6">
    <div>
      <h1 className="page-title">Settings</h1>
      <p className="text-[14px] text-muted-foreground mt-1">Configure your store</p>
    </div>
    <Card className="border">
      <CardContent className="p-0">
        <EmptyState
          icon={SettingsIcon}
          title="Settings Coming Soon"
          description="Store configuration, tax settings, receipt templates, and more."
        />
      </CardContent>
    </Card>
  </div>
);

export default Settings;
