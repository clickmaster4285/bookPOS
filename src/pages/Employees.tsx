import { useState } from "react";
import { UserPlus, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

const Employees = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="text-[14px] text-muted-foreground mt-1">Manage staff and permissions</p>
        </div>
        <Button onClick={() => navigate("/employees/new")}><UserPlus className="h-4 w-4 mr-2" />Add Employee</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          <EmptyState
            icon={Users}
            title="No Employees Yet"
            description="Add employees to assign roles, track performance, and manage access."
            actionLabel="Add Employee"
            onAction={() => navigate("/employees/new")}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default Employees;
