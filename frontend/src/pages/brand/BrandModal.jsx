import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { toast } from "sonner";
import { useCreateBrand, useUpdateBrand } from "@/features/brand.api";
import { Upload, X } from "lucide-react";
import { parseError } from "@/utils/errorHandler";

export default function BrandModal({ isOpen, onClose, brandData }) {
  const isEditMode = !!brandData?._id;
  const fileInputRef = useRef(null);

  const createMutation = useCreateBrand();
  const updateMutation = useUpdateBrand();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    origin: "",
    website: "",
    status: true,
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  // Reset form when modal opens with data
  useEffect(() => {
    if (isOpen) {
      if (brandData) {
        setFormData({
          name: brandData.name || "",
          description: brandData.description || "",
          origin: brandData.origin || "",
          website: brandData.website || "",
          status: brandData.status === "ACTIVE",
        });
        if (brandData.logo) {
          setLogoPreview(brandData.logo);
        } else {
          setLogoPreview(null);
        }
      } else {
        setFormData({
          name: "",
          description: "",
          origin: "",
          website: "",
          status: true,
        });
        setLogoPreview(null);
      }
      setLogoFile(null);
    }
  }, [isOpen, brandData]);

  const handleChange = (field) => (value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Invalid file type", {
          description: "Please upload a JPEG, PNG, GIF, or WebP image.",
        });
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File too large", {
          description: "Image must be less than 2MB.",
        });
        return;
      }
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
  };

  const handleSubmit = async () => {
    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("description", formData.description || "");
    formDataToSend.append("origin", formData.origin || "");
    formDataToSend.append("website", formData.website || "");
    formDataToSend.append(
      "status",
      formData.status === true || formData.status === "ACTIVE" ? "ACTIVE" : "INACTIVE"
    );

    if (logoFile) {
      formDataToSend.append("logo", logoFile);
    }

    const toastId = toast.loading(isEditMode ? "Saving brand..." : "Creating brand...");

    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({ id: brandData._id, brandData: formDataToSend });
        toast.success("Brand updated successfully.", { id: toastId });
      } else {
        await createMutation.mutateAsync(formDataToSend);
        toast.success("Brand created successfully.", { id: toastId });
      }
      onClose();
    } catch (err) {
      toast.dismiss(toastId);
      
      // Parse and display verbose error from backend
      const parsedError = parseError(err);
      
      if (parsedError.fieldErrors.length > 0) {
        const errorList = parsedError.fieldErrors
          .map(e => `• ${e.fieldFormatted}: ${e.message}`)
          .join('\n');
        
        toast.error(parsedError.title, {
          description: parsedError.description,
          duration: 5000,
        });
        
        toast.error('Field Errors', {
          description: errorList,
          duration: 7000,
        });
      } else {
        toast.error(parsedError.title, {
          description: parsedError.description,
          duration: 4000,
        });
      }
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleClose = () => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-[18px]">
            {isEditMode ? "Edit Brand" : "Add Brand"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-[13px] font-medium text-foreground">Brand Logo</label>
            <div className="flex items-center gap-4">
              {logoPreview ? (
                <div className="relative">
                  <img
                    src={logoPreview.startsWith('data:') ? logoPreview : logoPreview}
                    alt="Brand logo preview"
                    className="h-20 w-20 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={removeLogo}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <div
                  className="h-20 w-20 border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="text-sm text-muted-foreground">
                <p>Click to upload logo</p>
                <p className="text-xs">JPEG, PNG, GIF, WebP (max 2MB)</p>
              </div>
            </div>
          </div>

          <FormField
            label="Brand Name"
            required
            placeholder="e.g. Penguin Books"
            value={formData.name}
            onChange={handleChange("name")}
          />
          <FormField
            label="Origin"
            placeholder="e.g. UK, USA, Germany"
            value={formData.origin}
            onChange={handleChange("origin")}
          />
          <FormField
            label="Website"
            type="url"
            placeholder="https://example.com"
            value={formData.website}
            onChange={handleChange("website")}
          />
          <FormField
            label="Description"
            fieldType="textarea"
            placeholder="Brief description of the brand..."
            value={formData.description}
            onChange={handleChange("description")}
          />
          <FormField
            label="Status"
            fieldType="select"
            value={formData.status === true ? "ACTIVE" : "INACTIVE"}
            onChange={(val) => handleChange("status")(val === "ACTIVE")}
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
            {isPending ? "Saving..." : isEditMode ? "Update Brand" : "Save Brand"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
