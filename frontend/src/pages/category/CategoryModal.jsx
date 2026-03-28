import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { useCategoryHook } from "@/hooks/useCategoryHook";

export default function CategoryModal({ isOpen, onClose, categoryData }) {
  const {
    formData,
    updateFormField,
    handleSave,
    isEditMode,
    createCategoryMutation,
    updateCategoryMutation,
  } = useCategoryHook(categoryData);

  const isPending = createCategoryMutation.isPending || updateCategoryMutation.isPending;

  const handleSubmit = async () => {
    try {
      await handleSave(onClose);
    } catch (err) {
      // Error is handled inside the hook's toast
    }
  };

  const handleClose = () => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-120">
        <DialogHeader>
          <DialogTitle className="text-[18px]">
            {isEditMode ? "Edit Category" : "Add Category"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <FormField
            label="Category Name"
            required
            placeholder="e.g. Fiction"
            value={formData.name}
            onChange={(val) => updateFormField("name", val)}
          />
          <FormField
            label="Category Type"
            fieldType="select"
            value={formData.category_type}
            onChange={(val) => updateFormField("category_type", val)}
            options={[
              { value: "PHYSICAL", label: "Physical" },
              { value: "SERVICE", label: "Service" },
              { value: "DIGITAL", label: "Digital" },
            ]}
          />
          <FormField
            label="Description"
            fieldType="textarea"
            placeholder="Brief description of the category..."
            value={formData.description}
            onChange={(val) => updateFormField("description", val)}
          />
          <FormField
            label="Status"
            fieldType="select"
            value={formData.isActive ? "ACTIVE" : "INACTIVE"}
            onChange={(val) => updateFormField("isActive", val === "ACTIVE")}
            options={[
              { value: "ACTIVE", label: "Active" },
              { value: "INACTIVE", label: "Inactive" },
            ]}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Saving..." : isEditMode ? "Update Category" : "Save Category"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}