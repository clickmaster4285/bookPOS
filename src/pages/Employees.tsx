import { UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

const Employees = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="page-title">Employees</h1>
        <p className="text-[14px] text-muted-foreground mt-1">Manage staff and permissions</p>
      </div>
      <Button><UserPlus className="h-4 w-4 mr-2" />Add Employee</Button>
    </div>
    <Card className="border">
      <CardContent className="p-0">
        <EmptyState
          icon={Users}
          title="No Employees Yet"
          description="Add employees to assign roles, track performance, and manage access."
          actionLabel="Add Employee"
          onAction={() => {}}
        />
      </CardContent>
    </Card>
  </div>
);

export default Employees;
