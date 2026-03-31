import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, User, Phone, Mail, MapPin, Save, X, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { useCustomerHook } from "@/hooks/useCustomerHook";
import { useGetCustomerById } from "@/features/customer.api";

const CustomerForm = ({ onSuccess, isModal = false, initialData = null }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  // If not in modal and has ID, fetch data for editing
  const { data: customerData, isLoading: isFetching } = useGetCustomerById(id && !isModal ? id : null);
  
  const {
    formData,
    setFormData,
    updateFormField,
    handleSave,
    isEditMode,
  } = useCustomerHook(initialData || customerData?.data);

  const onSave = async () => {
    const saved = await handleSave((data) => {
      if (onSuccess) {
        onSuccess(data);
      } else if (!isModal) {
        navigate("/customers");
      }
    });
  };

  if (isFetching) {
    return <div className="p-12 text-center text-muted-foreground">Loading customer data...</div>;
  }

  const containerClasses = isModal ? "space-y-6" : "space-y-6 max-w-4xl pb-12";

  return (
    <div className={containerClasses}>
      {!isModal && (
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/customers")} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="page-title text-3xl font-bold tracking-tight">
              {isEditMode ? "Edit Customer" : "New Customer"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isEditMode ? "Update profile and preferences." : "Create a new customer profile."}
            </p>
          </div>
        </div>
      )}

      <Card className={isModal ? "border-none shadow-none" : "border-none shadow-lg"}>
        <CardContent className={isModal ? "p-0 space-y-6" : "p-8 space-y-8"}>
          <FormSection title="Identity & Contact">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField 
                label="First Name" 
                required 
                placeholder="John" 
                value={formData.firstName} 
                onChange={(val) => updateFormField("firstName", val)}
              />
              <FormField 
                label="Last Name" 
                placeholder="Doe" 
                value={formData.lastName} 
                onChange={(val) => updateFormField("lastName", val)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField 
                label="Primary Phone" 
                type="tel" 
                required
                placeholder="+92 300 1234567" 
                value={formData.phonePrimary} 
                onChange={(val) => updateFormField("phonePrimary", val)}
              />
              <FormField 
                label="Alternate Phone" 
                type="tel" 
                placeholder="Optional" 
                value={formData.phoneAlternate} 
                onChange={(val) => updateFormField("phoneAlternate", val)}
              />
            </div>
            <FormField 
              label="Email Address" 
              type="email" 
              placeholder="customer@example.com" 
              value={formData.email} 
              onChange={(val) => updateFormField("email", val)}
            />
          </FormSection>

          <Separator className="opacity-50" />

          <FormSection title="Address Details">
            <FormField 
              label="Street Address" 
              placeholder="123 Main St, Apartment 4" 
              value={formData.streetAddress} 
              onChange={(val) => updateFormField("streetAddress", val)}
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <FormField 
                label="City" 
                placeholder="Lahore" 
                value={formData.city} 
                onChange={(val) => updateFormField("city", val)}
              />
              <FormField 
                label="State/Province" 
                placeholder="Punjab" 
                value={formData.state} 
                onChange={(val) => updateFormField("state", val)}
              />
              <FormField 
                label="Zip Code" 
                placeholder="54000" 
                value={formData.zip} 
                onChange={(val) => updateFormField("zip", val)}
              />
            </div>
          </FormSection>

          <Separator className="opacity-50" />

          <FormSection title="Loyalty & Preferences">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField 
                label="Customer Group" 
                fieldType="select"
                options={[
                  { value: "Regular", label: "Regular" },
                  { value: "Silver", label: "Silver" },
                  { value: "Gold", label: "Gold" },
                  { value: "Platinum", label: "Platinum" },
                  { value: "Staff", label: "Staff" }
                ]}
                value={formData.customerGroup} 
                onChange={(val) => updateFormField("customerGroup", val)}
              />
              <div className="space-y-4 pt-2">
                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Communication Prefs
                </p>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.communicationEmail} 
                      onChange={(e) => updateFormField("communicationEmail", e.target.checked)}
                      className="rounded border-primary text-primary focus:ring-primary h-4 w-4"
                    />
                    <span className="text-sm">Email</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={formData.communicationSms} 
                      onChange={(e) => updateFormField("communicationSms", e.target.checked)}
                      className="rounded border-primary text-primary focus:ring-primary h-4 w-4"
                    />
                    <span className="text-sm">SMS</span>
                  </label>
                </div>
              </div>
            </div>
            <FormField 
              label="Preferences / Notes" 
              fieldType="textarea" 
              placeholder="Any specific customer requests or notes..." 
              value={formData.preferences} 
              onChange={(val) => updateFormField("preferences", val)}
            />
          </FormSection>

          {!isModal && (
            <div className="flex justify-end gap-3 pt-6">
              <Button variant="outline" onClick={() => navigate("/customers")} className="px-8">
                Cancel
              </Button>
              <Button onClick={onSave} className="px-8 shadow-lg shadow-primary/20">
                <Save className="h-4 w-4 mr-2" />
                {isEditMode ? "Update Profile" : "Create Customer"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      {isModal && (
        <div className="flex justify-end gap-3 pt-2">
          <Button onClick={onSave} className="w-full shadow-lg shadow-primary/20">
            <Save className="h-4 w-4 mr-2" />
            {isEditMode ? "Update Profile" : "Create Customer"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CustomerForm;
