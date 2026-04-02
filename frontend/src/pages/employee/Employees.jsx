import { UserPlus, Users, Trash2, Shield, Pencil } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import EmptyState from "@/components/EmptyState";
import { useStaffList, useDeleteStaff } from "@/features/users.api";
import { toast } from "@/hooks/use-toast";

const Employees = () => {
    const navigate = useNavigate();
    const { data: employees, isLoading, isError, error } = useStaffList();
    const deleteStaff = useDeleteStaff();

    const handleDelete = (id, name) => {
        if (!confirm(`Are you sure you want to remove "${name}"?`)) return;
        
        deleteStaff.mutate(id, {
            onSuccess: () => {
                toast({ title: "Employee Removed", description: `"${name}" removed successfully.` });
            },
            onError: (err) => {
                toast({ 
                    title: "Error", 
                    description: err?.response?.data?.message || "Failed to remove employee", 
                    variant: "destructive" 
                });
            }
        });
    };

    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Employees</h1><p className="text-[14px] text-muted-foreground mt-1">Manage staff and permissions</p></div>
        <Button onClick={() => navigate("/employees/new")}><UserPlus className="h-4 w-4 mr-2"/>Add Employee</Button>
      </div>
      <Card className="border">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground italic">Loading staff...</div>
          ) : isError ? (
            <div className="p-12 text-center text-destructive italic">Error loading staff: {error?.message}</div>
          ) : !employees || employees.length === 0 ? (
            <EmptyState icon={Users} title="No Employees Yet" description="Add employees to manage access and roles." actionLabel="Add Employee" onAction={() => navigate("/employees/new")}/>
          ) : (<table className="w-full">
              <thead><tr className="border-b bg-muted/50">
                <th className="label-text text-left p-3 pl-6">Name</th>
                <th className="label-text text-left p-3">Email</th>
                <th className="label-text text-left p-3">Phone</th>
                <th className="label-text text-left p-3">Role</th>
                <th className="label-text text-right p-3">Max Discount</th>
                <th className="label-text text-left p-3">Permissions</th>
                <th className="label-text text-left p-3">Status</th>
                <th className="label-text text-right p-3 pr-6">Actions</th>
              </tr></thead>
              <tbody>
                {employees.map((e) => {
                  const fullName = `${e.firstName} ${e.lastName || ""}`.trim();
                  const perms = e.permissions;
                  const permCount = perms ? Object.keys(perms).filter((k) => k.startsWith('can') && perms[k] === true).length : 0;
                  return (<tr 
                        key={e._id} 
                        className="border-b last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => navigate(`/employees/${e._id}`)}
                      >
                        <td className="p-3 pl-6 text-[14px] font-medium text-foreground">{fullName}</td>
                      <td className="p-3 text-[14px] text-muted-foreground">{e.email}</td>
                      <td className="p-3 text-[14px] text-muted-foreground">{e.phone}</td>
                      <td className="p-3 text-[14px] capitalize">{e.role?.replace('_', ' ')}</td>
                      <td className="p-3 text-[14px] text-right font-medium">{e.transactionLimits?.maxDiscountPercent ?? "—"}%</td>
                      <td className="p-3">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="secondary" className="cursor-help text-[12px] gap-1">
                              <Shield className="h-3 w-3"/>{permCount}/6
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent className="text-[12px]">
                            {perms ? (<ul className="space-y-0.5">
                                {perms.canAddItem && <li>✓ Add items</li>}
                                {perms.canRemoveItem && <li>✓ Remove items</li>}
                                {perms.canApplyCoupon && <li>✓ Apply coupons</li>}
                                {perms.canEditPrice && <li>✓ Edit prices</li>}
                                {perms.canAdjustStock && <li>✓ Adjust stock</li>}
                                {perms.canViewReports && <li>✓ View reports</li>}
                              </ul>) : <span>No permissions set</span>}
                          </TooltipContent>
                        </Tooltip>
                      </td>
                      <td className="p-3">
                        <Badge variant="secondary" className={`${e.employment?.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'} border-0 text-[12px] uppercase`}>
                          {e.employment?.status || "UNKNOWN"}
                        </Badge>
                      </td>
                        <td className="p-3 pr-6 text-right flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:text-primary" 
                            onClick={() => navigate(`/employees/edit/${e._id}`)}
                          >
                            <Pencil className="h-4 w-4"/>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:text-destructive" 
                            onClick={() => handleDelete(e._id, fullName)} 
                            disabled={deleteStaff.isPending}
                          >
                            <Trash2 className="h-4 w-4"/>
                          </Button>
                        </td>
                    </tr>);
            })}
              </tbody>
            </table>)}
        </CardContent>
      </Card>
    </div>);
};

export default Employees;
