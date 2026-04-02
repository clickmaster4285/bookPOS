import { useState, useMemo, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FormField from "@/components/FormField";
import { useSupplierHook } from "@/hooks/useSupplierHook";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Country, State, City } from 'country-state-city';

export default function SupplierModal({ open, onOpenChange, supplierData }) {
  const {
    formData,
    updateFormField,
    handleSave,
    isEditMode,
    createSupplierMutation,
    updateSupplierMutation,
  } = useSupplierHook(supplierData);

  const isPending = createSupplierMutation.isPending || updateSupplierMutation.isPending;

  // Memoize countries for performance
  const countries = useMemo(() => Country.getAllCountries().map(c => ({
    value: c.isoCode,
    label: c.name
  })), []);

  // Find the country code based on the saved country name (if editing)
  const [selectedCountryCode, setSelectedCountryCode] = useState("");
  const [selectedStateCode, setSelectedStateCode] = useState("");

  useEffect(() => {
    if (formData.address.country) {
      const country = Country.getAllCountries().find(c => c.name === formData.address.country || c.isoCode === formData.address.country);
      if (country) setSelectedCountryCode(country.isoCode);
    } else {
      setSelectedCountryCode("");
    }
  }, [formData.address.country]);

  useEffect(() => {
    if (selectedCountryCode && formData.address.state) {
      const state = State.getStatesOfCountry(selectedCountryCode).find(s => s.name === formData.address.state || s.isoCode === formData.address.state);
      if (state) setSelectedStateCode(state.isoCode);
    } else {
      setSelectedStateCode("");
    }
  }, [selectedCountryCode, formData.address.state]);

  const states = useMemo(() => {
    if (!selectedCountryCode) return [];
    return State.getStatesOfCountry(selectedCountryCode).map(s => ({
      value: s.isoCode,
      label: s.name
    }));
  }, [selectedCountryCode]);

  const cities = useMemo(() => {
    if (!selectedCountryCode || !selectedStateCode) return [];
    return City.getCitiesOfState(selectedCountryCode, selectedStateCode).map(c => ({
      value: c.name,
      label: c.name
    }));
  }, [selectedCountryCode, selectedStateCode]);

  const handleCountryChange = (countryCode) => {
    const countryName = Country.getCountryByCode(countryCode)?.name || "";
    setSelectedCountryCode(countryCode);
    setSelectedStateCode("");
    updateFormField("address.country", countryName);
    updateFormField("address.state", "");
    updateFormField("address.city", "");
  };

  const handleStateChange = (stateCode) => {
    const stateName = State.getStateByCodeAndCountry(stateCode, selectedCountryCode)?.name || "";
    setSelectedStateCode(stateCode);
    updateFormField("address.state", stateName);
    updateFormField("address.city", "");
  };

  const handleSubmit = async () => {
    try {
      await handleSave(() => onOpenChange(false));
    } catch (err) {
      // Error is handled inside the hook's toast
    }
  };

  const handleClose = () => {
    if (!isPending) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-150 p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="text-[18px]">
            {isEditMode ? "Edit Supplier" : "Add Supplier"}
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="basic" className="w-full">
          <div className="px-6 border-b">
            <TabsList className="h-10 w-full justify-start bg-transparent p-0 gap-6">
              <TabsTrigger 
                value="basic" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-2 pt-0"
              >
                Basic Info
              </TabsTrigger>
              <TabsTrigger 
                value="address" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-2 pt-0"
              >
                Address
              </TabsTrigger>
              <TabsTrigger 
                value="financial" 
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-0 pb-2 pt-0"
              >
                Financial
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="max-h-[60vh]">
            <div className="p-6">
              <TabsContent value="basic" className="mt-0 space-y-4">
                <FormField
                  label="Supplier Name"
                  required
                  placeholder="e.g. Penguin Books"
                  value={formData.name}
                  onChange={(val) => updateFormField("name", val)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Contact Person"
                    placeholder="Full name"
                    value={formData.contactPerson}
                    onChange={(val) => updateFormField("contactPerson", val)}
                  />
                  <FormField
                    label="Phone"
                    type="tel"
                    placeholder="(555) 123-4567"
                    value={formData.phone}
                    onChange={(val) => updateFormField("phone", val)}
                  />
                </div>
                <FormField
                  label="Email"
                  type="email"
                  placeholder="contact@supplier.com"
                  value={formData.email}
                  onChange={(val) => updateFormField("email", val)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Payment Terms"
                    fieldType="select"
                    value={formData.payment_terms}
                    onChange={(val) => updateFormField("payment_terms", val)}
                    options={[
                      { value: "CASH", label: "Cash" },
                      { value: "CREDIT", label: "Credit" },
                      { value: "NET_30", label: "Net 30" },
                      { value: "NET_60", label: "Net 60" },
                      { value: "DUE_ON_RECEIPT", label: "Due on Receipt" },
                    ]}
                  />
                  <FormField
                    label="Status"
                    fieldType="select"
                    value={formData.status}
                    onChange={(val) => updateFormField("status", val)}
                    options={[
                      { value: "ACTIVE", label: "Active" },
                      { value: "INACTIVE", label: "Inactive" },
                    ]}
                  />
                </div>
              </TabsContent>

              <TabsContent value="address" className="mt-0 space-y-4">
                <FormField
                  label="Street Address"
                  placeholder="123 Business St"
                  value={formData.address.street}
                  onChange={(val) => updateFormField("address.street", val)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Country"
                    fieldType="select"
                    placeholder="Select Country"
                    value={selectedCountryCode}
                    onChange={handleCountryChange}
                    options={countries}
                  />
                  <FormField
                    label="State/Province"
                    fieldType="select"
                    placeholder="Select State"
                    value={selectedStateCode}
                    onChange={handleStateChange}
                    options={states}
                    disabled={!selectedCountryCode}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="City"
                    fieldType="select"
                    placeholder="Select City"
                    value={formData.address.city}
                    onChange={(val) => updateFormField("address.city", val)}
                    options={cities}
                    disabled={!selectedStateCode}
                  />
                  <FormField
                    label="Zip/Postal Code"
                    placeholder="12345"
                    value={formData.address.zipCode}
                    onChange={(val) => updateFormField("address.zipCode", val)}
                  />
                </div>
              </TabsContent>

              <TabsContent value="financial" className="mt-0 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    label="Tax ID"
                    placeholder="VAT/Tax number"
                    value={formData.tax_id}
                    onChange={(val) => updateFormField("tax_id", val)}
                  />
                  <FormField
                    label="Reg Number"
                    placeholder="Business registration"
                    value={formData.registration_number}
                    onChange={(val) => updateFormField("registration_number", val)}
                  />
                </div>
                <div className="pt-2 border-t">
                  <h4 className="text-sm font-semibold mb-3">Bank Details</h4>
                  <div className="space-y-4">
                    <FormField
                      label="Bank Name"
                      placeholder="e.g. Chase"
                      value={formData.bank_details.bank_name}
                      onChange={(val) => updateFormField("bank_details.bank_name", val)}
                    />
                    <FormField
                      label="Account Number"
                      placeholder="Account Number"
                      value={formData.bank_details.account_number}
                      onChange={(val) => updateFormField("bank_details.account_number", val)}
                    />
                    <FormField
                      label="Account Holder Name"
                      placeholder="Holder Name"
                      value={formData.bank_details.account_holder_name}
                      onChange={(val) => updateFormField("bank_details.account_holder_name", val)}
                    />
                    <FormField
                      label="IBAN/SWIFT"
                      placeholder="IBAN"
                      value={formData.bank_details.iban}
                      onChange={(val) => updateFormField("bank_details.iban", val)}
                    />
                  </div>
                </div>
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>

        <DialogFooter className="px-6 py-4 border-t">
          <Button variant="outline" onClick={handleClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Saving..." : isEditMode ? "Update Supplier" : "Save Supplier"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}