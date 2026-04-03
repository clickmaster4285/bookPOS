import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { toast } from "sonner";
import { useCreateStaff, useUpdateStaff, useGetUserById } from "@/features/users.api";
import { defaultPermissions } from "@/lib/seedData";
import { parseError, validateRequiredFields } from "@/utils/errorHandler";

const roles = [
  { label: "Cashier", value: "cashier" },
  { label: "Manager", value: "manager" },
  { label: "Stock Clerk", value: "stock-clerk" },
];

const payTypes = [
  { label: "Salary", value: "SALARY" },
  { label: "Hourly", value: "HOURLY" },
  { label: "Fixed", value: "FIXED" },
];

const paymentMethods = [
  { label: "Cash", value: "CASH" },
  { label: "Bank Transfer", value: "BANK_TRANSFER" },
  { label: "Check", value: "CHECK" },
];

const employmentStatuses = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "On Leave", value: "ON_LEAVE" },
  { label: "Terminated", value: "TERMINATED" },
];

const EmployeeForm = () => {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  // API Hooks
  const { data: existingUser, isLoading: isFetching } = useGetUserById(id);
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "",
    employment: {
      hireDate: "",
      designation: "",
      department: "",
      status: "ACTIVE",
    },
    shift: {
      startTime: "",
      endTime: "",
      workDays: [],
    },
    salary: {
      baseAmount: 0,
      payType: "SALARY",
      paymentMethod: "CASH",
      bankDetails: {
        bankName: "",
        accountNumber: "",
        iban: "",
      }
    },
    address: {
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "",
    },
    emergencyContact: {
      name: "",
      relationship: "",
      phone: "",
    }
  });

  const [permissions, setPermissions] = useState(defaultPermissions.cashier);

  // ISO Codes for library selection
  const [isoCodes, setIsoCodes] = useState({ country: "", state: "" });
  
  // Location data state
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [locationDataLoaded, setLocationDataLoaded] = useState(false);

  // Load country-state-city library only when component mounts
  useEffect(() => {
    const loadLocationData = async () => {
      try {
        const { Country, State, City } = await import('country-state-city');
        
        // Load countries
        const countryList = Country.getAllCountries().map(c => ({ label: c.name, value: c.isoCode }));
        setCountries(countryList);
        setLocationDataLoaded(true);
      } catch (error) {
        console.error('Failed to load location data:', error);
      }
    };
    
    loadLocationData();
  }, []);

  // Update states when country changes
  useEffect(() => {
    if (isoCodes.country && locationDataLoaded) {
      const loadStates = async () => {
        const { State } = await import('country-state-city');
        const stateList = State.getStatesOfCountry(isoCodes.country).map(s => ({ label: s.name, value: s.isoCode }));
        setStates(stateList);
      };
      
      loadStates();
    } else if (!isoCodes.country) {
      setStates([]);
    }
  }, [isoCodes.country, locationDataLoaded]);

  // Update cities when state changes
  useEffect(() => {
    if (isoCodes.country && isoCodes.state && locationDataLoaded) {
      const loadCities = async () => {
        const { City } = await import('country-state-city');
        const cityList = City.getCitiesOfState(isoCodes.country, isoCodes.state).map(c => ({ label: c.name, value: c.name }));
        setCities(cityList);
      };
      
      loadCities();
    } else if (!isoCodes.state) {
      setCities([]);
    }
  }, [isoCodes.country, isoCodes.state, locationDataLoaded]);

  useEffect(() => {
    if (isEdit && existingUser && locationDataLoaded) {
      const loadAndSetData = async () => {
        const { Country, State } = await import('country-state-city');
        
        const countryObj = Country.getAllCountries().find(c => c.name === existingUser.address?.country);
        const countryIso = countryObj?.isoCode || "";
        
        const stateObj = countryIso ? State.getStatesOfCountry(countryIso).find(s => s.name === existingUser.address?.state) : null;
        const stateIso = stateObj?.isoCode || "";

        setForm({
          firstName: existingUser.firstName || "",
          lastName: existingUser.lastName || "",
          email: existingUser.email || "",
          phone: existingUser.phone || "",
          role: existingUser.role || "",
          employment: {
            hireDate: existingUser.employment?.hireDate?.split('T')[0] || "",
            designation: existingUser.employment?.designation || "",
            department: existingUser.employment?.department || "",
            status: existingUser.employment?.status || "ACTIVE",
          },
          shift: {
            startTime: existingUser.shift?.startTime || "",
            endTime: existingUser.shift?.endTime || "",
            workDays: existingUser.shift?.workDays || [],
          },
          salary: {
            baseAmount: existingUser.salary?.baseAmount || 0,
            payType: existingUser.salary?.payType || "SALARY",
            paymentMethod: existingUser.salary?.paymentMethod || "CASH",
            bankDetails: {
              bankName: existingUser.salary?.bankDetails?.bankName || "",
              accountNumber: existingUser.salary?.bankDetails?.accountNumber || "",
              iban: existingUser.salary?.bankDetails?.iban || "",
            }
          },
          address: {
            street: existingUser.address?.street || "",
            city: existingUser.address?.city || "",
            state: existingUser.address?.state || "",
            zip: existingUser.address?.zip || "",
            country: existingUser.address?.country || "",
          },
          emergencyContact: {
            name: existingUser.emergencyContact?.name || "",
            relationship: existingUser.emergencyContact?.relationship || "",
            phone: existingUser.emergencyContact?.phone || "",
          }
        });
        setIsoCodes({ country: countryIso, state: stateIso });
        if (existingUser.permissions) {
          setPermissions(existingUser.permissions);
        }
      };
      
      loadAndSetData();
    }
  }, [isEdit, existingUser, locationDataLoaded]);

  const set = (path, value) => {
    const parts = path.split('.');
    if (parts.length === 1) {
      setForm(prev => ({ ...prev, [path]: value }));
      if (path === "role" && defaultPermissions[value] && !isEdit) {
        setPermissions(defaultPermissions[value]);
      }
    } else if (parts.length === 2) {
      // Handle Location mapping
      if (path === "address.country") {
          const countryName = countries.find(c => c.value === value)?.label || "";
          setIsoCodes({ country: value, state: "" });
          setForm(prev => ({
              ...prev,
              address: { ...prev.address, country: countryName, state: "", city: "" }
          }));
          return;
      }
      if (path === "address.state") {
          const stateName = states.find(s => s.value === value)?.label || "";
          setIsoCodes(prev => ({ ...prev, state: value }));
          setForm(prev => ({
              ...prev,
              address: { ...prev.address, state: stateName, city: "" }
          }));
          return;
      }

      setForm(prev => ({
        ...prev,
        [parts[0]]: { ...prev[parts[0]], [parts[1]]: value }
      }));
    } else if (parts.length === 3) {
      setForm(prev => ({
        ...prev,
        [parts[0]]: {
          ...prev[parts[0]],
          [parts[1]]: { ...prev[parts[0]][parts[1]], [parts[2]]: value }
        }
      }));
    }
  };

  const togglePerm = (key) => {
    setPermissions((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleSave = async () => {
    // Validate required fields before submission
    const requiredFields = ['firstName', 'role'];
    const validation = validateRequiredFields(form, requiredFields);
    
    if (!validation.valid) {
      toast.error('Missing Required Fields', {
        description: `Please fill in: ${validation.missingFormatted.join(', ')}`,
        duration: 4000,
      });
      return;
    }

    const payload = {
      ...form,
      // Backend alignment for createUser destructuring
      designation: form.employment.designation,
      department: form.employment.department,
      hireDate: form.employment.hireDate,
      employmentStatus: form.employment.status,
      permissions,
      transactionLimits: {
        maxDiscountPercent: permissions.maxDiscountPercent
      }
    };

    // For update, we want to keep the employment object structure
    if (isEdit) {
        delete payload.designation;
        delete payload.department;
        delete payload.employmentStatus;
        delete payload.hireDate;
    }

    const mutation = isEdit ? updateStaff : createStaff;
    const mutationParams = isEdit ? { id, userData: payload } : payload;

    const toastId = toast.loading(isEdit ? 'Saving employee...' : 'Creating employee...');

    mutation.mutateAsync(mutationParams)
      .then(() => {
        toast.success(isEdit ? 'Staff Updated' : 'Staff Added', {
          id: toastId,
          description: `"${form.firstName}" has been ${isEdit ? 'updated' : 'added'}.`
        });
        navigate("/employees");
      })
      .catch((error) => {
        toast.dismiss(toastId);
        
        // Parse and display verbose error
        const parsedError = parseError(error);
        
        if (parsedError.fieldErrors.length > 0) {
          // Show individual field errors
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
      });
  };

  const permissionLabels = [
    { key: "canAddItem", label: "Can add items to cart" },
    { key: "canRemoveItem", label: "Can remove items from cart" },
    { key: "canApplyCoupon", label: "Can apply coupons" },
    { key: "canEditPrice", label: "Can edit prices" },
    { key: "canAdjustStock", label: "Can adjust stock" },
    { key: "canViewReports", label: "Can view reports" },
  ];

  if (isEdit && isFetching) {
    return (
      <div className="flex h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading employee data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/employees")}><ArrowLeft className="h-4 w-4" /></Button>
          <div>
            <h1 className="page-title">{isEdit ? "Edit Employee" : "New Employee"}</h1>
            <p className="text-[14px] text-muted-foreground mt-0.5">{isEdit ? "Update staff information" : "Add a new staff member"}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/employees")}>Cancel</Button>
          <Button onClick={handleSave} disabled={createStaff.isPending || updateStaff.isPending}>
            {(createStaff.isPending || updateStaff.isPending) ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
            ) : (
              <><Save className="mr-2 h-4 w-4" /> Save Employee</>
            )}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-150">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="employment">Employment</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <Card className="mt-6 border">
          <CardContent className="p-6">
            <TabsContent value="general" className="mt-0 space-y-8">
              <FormSection title="Personal Information" description="Basic identification and contact details">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="First Name" required placeholder="Jane" value={form.firstName} onChange={(v) => set("firstName", v)} />
                  <FormField label="Last Name" placeholder="Smith" value={form.lastName} onChange={(v) => set("lastName", v)} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Email" type="email" placeholder="jane@store.com" value={form.email} onChange={(v) => set("email", v)} />
                  <FormField label="Phone" type="tel" placeholder="(555) 123-4567" value={form.phone} onChange={(v) => set("phone", v)} />
                </div>
              </FormSection>
              <Separator />
              <FormSection title="Address" description="Physical residence address">
                <FormField label="Street Address" placeholder="123 Main St" value={form.address.street} onChange={(v) => set("address.street", v)} />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField 
                    label="Country" 
                    fieldType="select" 
                    placeholder="Select country" 
                    value={isoCodes.country} 
                    onChange={(v) => set("address.country", v)} 
                    options={countries}
                  />
                  <FormField 
                    label="State" 
                    fieldType="select" 
                    placeholder="Select state" 
                    value={isoCodes.state} 
                    onChange={(v) => set("address.state", v)} 
                    options={states}
                    disabled={!isoCodes.country}
                  />
                   <FormField 
                    label="City" 
                    fieldType="select" 
                    placeholder="Select city" 
                    value={form.address.city} 
                    onChange={(v) => set("address.city", v)} 
                    options={cities}
                    disabled={!isoCodes.state}
                  />
                  <FormField label="Zip" placeholder="12345" value={form.address.zip} onChange={(v) => set("address.zip", v)} />
                </div>
              </FormSection>
              <Separator />
              <FormSection title="Emergency Contact" description="Who to call in case of emergency">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Contact Name" placeholder="John Smith" value={form.emergencyContact.name} onChange={(v) => set("emergencyContact.name", v)} />
                  <FormField label="Relationship" placeholder="Spouse" value={form.emergencyContact.relationship} onChange={(v) => set("emergencyContact.relationship", v)} />
                  <FormField label="Phone" placeholder="(555) 987-6543" value={form.emergencyContact.phone} onChange={(v) => set("emergencyContact.phone", v)} />
                </div>
              </FormSection>
            </TabsContent>

            <TabsContent value="employment" className="mt-0 space-y-8">
              <FormSection title="Role & Status">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="System Role" required fieldType="select" value={form.role} onChange={(v) => set("role", v)} options={roles} />
                  <FormField label="Employment Status" fieldType="select" value={form.employment.status} onChange={(v) => set("employment.status", v)} options={employmentStatuses} />
                </div>
              </FormSection>
              <Separator />
              <Separator />
              <FormSection title="Position Details">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Designation" placeholder="Senior Sales" value={form.employment.designation} onChange={(v) => set("employment.designation", v)} />
                  <FormField label="Department" placeholder="Sales" value={form.employment.department} onChange={(v) => set("employment.department", v)} />
                  <FormField label="Hire Date" type="date" value={form.employment.hireDate} onChange={(v) => set("employment.hireDate", v)} />
                </div>
              </FormSection>
              <Separator />
              <FormSection title="Shift & Working Days" description="Define working hours and days">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Shift Start" type="time" value={form.shift.startTime} onChange={(v) => set("shift.startTime", v)} />
                  <FormField label="Shift End" type="time" value={form.shift.endTime} onChange={(v) => set("shift.endTime", v)} />
                </div>
                <div className="mt-4">
                  <Label className="text-[13px] font-medium text-muted-foreground mb-3 block uppercase tracking-wider">Working Days</Label>
                  <div className="flex flex-wrap gap-2">
                    {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
                      <label key={day} className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all cursor-pointer ${form.shift.workDays.includes(day) ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-muted/20 border-muted-foreground/10 text-muted-foreground hover:bg-muted/40'}`}>
                        <input 
                          type="checkbox" 
                          className="hidden"
                          checked={form.shift.workDays.includes(day)} 
                          onChange={(e) => {
                            const days = e.target.checked 
                              ? [...form.shift.workDays, day]
                              : form.shift.workDays.filter(d => d !== day);
                            set("shift.workDays", days);
                          }}
                        />
                        <span className="text-[13px] font-bold">{day.substring(0, 3)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </FormSection>
            </TabsContent>

            <TabsContent value="financial" className="mt-0 space-y-8">
              <FormSection title="Compensation">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Base Amount" type="number" value={form.salary.baseAmount} onChange={(v) => set("salary.baseAmount", parseFloat(v) || 0)} />
                  <FormField label="Pay Type" fieldType="select" value={form.salary.payType} onChange={(v) => set("salary.payType", v)} options={payTypes} />
                  <FormField label="Payment Method" fieldType="select" value={form.salary.paymentMethod} onChange={(v) => set("salary.paymentMethod", v)} options={paymentMethods} />
                </div>
              </FormSection>
              <Separator />
              <FormSection title="Bank Details" description="For salary disbursements">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField label="Bank Name" placeholder="Global Bank" value={form.salary.bankDetails.bankName} onChange={(v) => set("salary.bankDetails.bankName", v)} />
                  <FormField label="Account Number" placeholder="1234567890" value={form.salary.bankDetails.accountNumber} onChange={(v) => set("salary.bankDetails.accountNumber", v)} />
                  <FormField label="IBAN" placeholder="GB1234..." value={form.salary.bankDetails.iban} onChange={(v) => set("salary.bankDetails.iban", v)} />
                </div>
              </FormSection>
            </TabsContent>

            <TabsContent value="permissions" className="mt-0 space-y-8">
              <FormSection title="Access Control" description="Manage granular permissions and limits">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Label className="text-[13px] font-medium text-foreground w-48">Max Discount %</Label>
                    <input type="number" min="0" max="100" value={permissions.maxDiscountPercent} onChange={(e) => setPermissions((p) => ({ ...p, maxDiscountPercent: parseInt(e.target.value) || 0 }))} className="h-9 w-24 rounded-md border bg-background px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                    {permissionLabels.map(({ key, label }) => (<div key={key} className="flex items-center justify-between">
                      <Label className="text-[13px] font-medium text-foreground">{label}</Label>
                      <Switch checked={permissions[key]} onCheckedChange={() => togglePerm(key)} />
                    </div>))}
                  </div>
                </div>
              </FormSection>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>);
};

export default EmployeeForm;
