import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "@/hooks/use-toast";

const statuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Maintenance", value: "maintenance" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TerminalModal({ open, onOpenChange }: Props) {
  const [form, setForm] = useState({ name: "", location: "", status: "active" });
  const set = (key: string) => (v: string) => setForm((f) => ({ ...f, [key]: v }));

  const handleSave = () => {
    if (!form.name) {
      toast({ title: "Validation Error", description: "Terminal name is required.", variant: "destructive" });
      return;
    }
    toast({ title: "Terminal Added", description: `"${form.name}" has been registered.` });
    setForm({ name: "", location: "", status: "active" });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle className="text-[18px]">Add Terminal</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <FormField label="Terminal Name" required placeholder="e.g. Register 1" value={form.name} onChange={set("name")} />
          <FormField label="Location" placeholder="e.g. Front Counter" value={form.location} onChange={set("location")} />
          <FormField label="Status" fieldType="select" value={form.status} onChange={set("status")} options={statuses} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Terminal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
