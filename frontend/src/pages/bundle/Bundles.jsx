import { useState } from "react";
import { Plus, PackageOpen, Trash2, Edit, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGetAllBundles, useDeleteBundle } from "@/features/bundle.api";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import EmptyState from "@/components/EmptyState";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const Bundles = () => {
    const navigate = useNavigate();
    const { formatCurrency } = useSettings();
    const [search, setSearch] = useState("");
    const [deleteId, setDeleteId] = useState(null);

    const { data: bundlesData, isLoading } = useGetAllBundles({ search });
    const bundles = bundlesData?.data || [];
    const deleteBundleMutation = useDeleteBundle();

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteBundleMutation.mutateAsync(deleteId);
            toast.success("Bundle deleted successfully");
        } catch (error) {
            toast.error("Failed to delete bundle");
        } finally {
            setDeleteId(null);
        }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="page-title text-3xl font-bold tracking-tight text-slate-900">Bundles / Book Sets</h1>
            <p className="text-[14px] text-muted-foreground mt-1">Create and manage product bundles for faster checkout</p>
          </div>
          <Button onClick={() => navigate("/bundles/new")} className="rounded-xl shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4 mr-2"/>
            Create Bundle
          </Button>
        </div>

        <div className="flex items-center gap-3 max-w-sm">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
             <Input
                placeholder="Search bundles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 rounded-xl"
             />
           </div>
        </div>

        <Card className="border shadow-sm rounded-2xl overflow-hidden">
          <CardContent className="p-0">
            {isLoading ? (
               <div className="py-20 text-center flex flex-col items-center gap-4">
                 <div className="w-10 h-10 border-4 border-slate-100 border-t-primary rounded-full animate-spin" />
                 <p className="text-slate-400 text-sm font-medium">Loading bundles...</p>
               </div>
            ) : bundles.length === 0 ? (
              <EmptyState 
                icon={PackageOpen} 
                title="No Bundles Found" 
                description={search ? "No bundles match your search criteria." : "Create product bundles or book sets to save time in POS."} 
                actionLabel={search ? null : "Create First Bundle"} 
                onAction={() => navigate("/bundles/new")}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-slate-50/50">
                      <th className="text-[12px] font-bold text-slate-400 uppercase tracking-wider text-left p-4 pl-6">Bundle Name</th>
                      <th className="text-[12px] font-bold text-slate-400 uppercase tracking-wider text-right p-4">Items Count</th>
                      <th className="text-[12px] font-bold text-slate-400 uppercase tracking-wider text-left p-4">Status</th>
                      <th className="text-[12px] font-bold text-slate-400 uppercase tracking-wider text-right p-4 pr-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bundles.map((b) => (
                      <tr key={b._id} className="border-b last:border-0 hover:bg-slate-50/50 transition-colors group">
                        <td className="p-4 pl-6">
                           <div>
                             <p className="text-[14px] font-bold text-slate-900 group-hover:text-primary transition-colors">{b.name}</p>
                             {b.description && <p className="text-[12px] text-slate-400 line-clamp-1">{b.description}</p>}
                           </div>
                        </td>
                        <td className="p-4 text-[14px] text-right font-bold text-slate-700">
                          {b.items?.length || 0} Products
                        </td>
                        <td className="p-4">
                          <Badge variant={b.isActive ? "success" : "secondary"} className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${b.isActive ? "bg-emerald-50 text-emerald-600 border-emerald-100" : ""}`}>
                            {b.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 rounded-lg hover:bg-slate-100" 
                                onClick={() => navigate(`/bundles/edit/${b._id}`)}
                            >
                              <Edit className="h-4 w-4 text-slate-500" />
                            </Button>
                            <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 rounded-lg hover:bg-red-50 hover:text-destructive" 
                                onClick={() => setDeleteId(b._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
            <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will permanently delete the bundle template. This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl">
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </div>
    );
};

export default Bundles;
