import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getFromStorage, STORAGE_KEYS } from "@/lib/storage";
import type { ActivityLog } from "@/lib/seedData";

const moduleColors: Record<string, string> = {
  billing: "bg-primary/10 text-primary",
  inventory: "bg-warning/10 text-warning",
  discount: "bg-success/10 text-success",
  product: "bg-accent text-accent-foreground",
  employee: "bg-secondary text-secondary-foreground",
  return: "bg-destructive/10 text-destructive",
  purchase: "bg-primary/10 text-primary",
};

const ActivityLogs = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    const data = getFromStorage<ActivityLog>(STORAGE_KEYS.ACTIVITY_LOG);
    setLogs(data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Activity Logs</h1>
        <p className="text-[14px] text-muted-foreground mt-1">Track all system actions and changes</p>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {logs.length === 0 ? (
            <p className="text-[14px] text-muted-foreground text-center py-12">No activity recorded yet.</p>
          ) : (
            <table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Timestamp</th>
                <th className="label-text text-left p-3">User</th>
                <th className="label-text text-left p-3">Module</th>
                <th className="label-text text-left p-3">Action</th>
                <th className="label-text text-left p-3 pr-6">Details</th>
              </tr></thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 pl-6 text-[13px] text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3 text-[14px] font-medium text-foreground">{log.userName}</td>
                    <td className="p-3">
                      <Badge variant="secondary" className={`border-0 text-[11px] capitalize ${moduleColors[log.module] || ""}`}>
                        {log.module}
                      </Badge>
                    </td>
                    <td className="p-3 text-[14px] text-foreground">{log.action}</td>
                    <td className="p-3 pr-6 text-[13px] text-muted-foreground max-w-[300px] truncate">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityLogs;
