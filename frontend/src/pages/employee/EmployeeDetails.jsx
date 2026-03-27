import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Mail, Phone, MapPin, Calendar, Briefcase, Landmark, Shield, History, Loader2, User, Home, CreditCard, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useGetUserById } from "@/features/users.api";

const DetailItem = ({ label, value, icon: Icon, fullWidth = false }) => (
  <div className={`p-4 rounded-lg bg-muted/20 border border-muted/50 ${fullWidth ? 'col-span-full' : ''}`}>
    <div className="flex items-center gap-2 mb-1.5">
      {Icon && <Icon className="h-3.5 w-3.5 text-primary/60" />}
      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
    <p className="text-[15px] font-medium text-foreground">{value || "—"}</p>
  </div>
);

const SectionHeader = ({ title, icon: Icon }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className="p-1.5 rounded-md bg-primary/10">
      {Icon && <Icon className="h-4 w-4 text-primary" />}
    </div>
    <h3 className="text-[16px] font-bold tracking-tight text-foreground">{title}</h3>
  </div>
);

const EmployeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: user, isLoading, isError } = useGetUserById(id);

  if (isLoading) {
    return (
      <div className="flex h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground text-lg italic">Loading profile details...</span>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-100 space-y-4">
        <div className="p-4 bg-destructive/10 rounded-full"><Users className="h-10 w-10 text-destructive" /></div>
        <p className="text-destructive font-bold text-xl">Employee Profile Not Found</p>
        <Button variant="outline" onClick={() => navigate("/employees")}>Return to Staff Directory</Button>
      </div>
    );
  }

  const fullName = `${user.firstName} ${user.lastName || ""}`.trim();
  const perms = user.permissions || {};
  const permCount = Object.keys(perms).filter(k => k.startsWith('can') && perms[k] === true).length;

  return (
    <div className="space-y-8 max-w-350 mx-auto pb-10">
      {/* Dynamic Header Section */}
      <div className="relative overflow-hidden rounded-2xl border bg-card p-8">
        <div className="absolute top-0 right-0 p-8">
           <Button variant="outline" size="lg" className="shadow-sm font-semibold" onClick={() => navigate(`/employees/edit/${user._id}`)}>
            <Edit className="h-4 w-4 mr-2" /> Edit Profile
          </Button>
        </div>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
          <div className="h-24 w-24 rounded-2xl bg-primary/10 flex items-center justify-center border-2 border-primary/20 shadow-inner">
            <User className="h-12 w-12 text-primary" />
          </div>
          <div className="flex-1 space-y-3">
             <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" className="-ml-3 rounded-full h-8 w-8" onClick={() => navigate("/employees")}><ArrowLeft className="h-5 w-5"/></Button>
                <h1 className="text-3xl font-extrabold tracking-tighter text-foreground">{fullName}</h1>
             </div>
             <div className="flex flex-wrap items-center gap-3">
               <Badge variant="secondary" className="px-3 py-1 text-[13px] font-bold uppercase tracking-wide bg-primary/10 text-primary border-0">{user.role?.replace('_', ' ')}</Badge>
               <Badge className={`px-3 py-1 text-[13px] font-bold uppercase tracking-wide border-0 ${user.employment?.status === 'ACTIVE' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>{user.employment?.status || "UNKNOWN"}</Badge>
               <Separator orientation="vertical" className="h-4 hidden md:block" />
               <div className="flex items-center gap-2 text-muted-foreground text-[14px] font-medium">
                  <Mail className="h-4 w-4" /> {user.email}
               </div>
               <Separator orientation="vertical" className="h-4 hidden md:block" />
               <div className="flex items-center gap-2 text-muted-foreground text-[14px] font-medium">
                  <Phone className="h-4 w-4" /> {user.phone}
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <Tabs defaultValue="overview" className="w-full space-y-8">
        <TabsList className="bg-card border h-14 p-1.5 rounded-xl shadow-sm w-full lg:w-150 justify-start gap-1">
          <TabsTrigger value="overview" className="h-full px-6 text-[14px] font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">Profile & Contact</TabsTrigger>
          <TabsTrigger value="professional" className="h-full px-6 text-[14px] font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">Work & Money</TabsTrigger>
          <TabsTrigger value="security" className="h-full px-6 text-[14px] font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all">Security & History</TabsTrigger>
        </TabsList>

        {/* PROFILE TAB */}
        <TabsContent value="overview" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <Card className="border shadow-none rounded-2xl">
              <CardContent className="p-8">
                <SectionHeader title="Contact Information" icon={Home} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DetailItem label="Street Address" value={user.address?.street} icon={MapPin} fullWidth />
                  <DetailItem label="City" value={user.address?.city} />
                  <DetailItem label="State" value={user.address?.state} />
                  <DetailItem label="Zip Code" value={user.address?.zip} />
                  <DetailItem label="Country" value={user.address?.country} />
                </div>
              </CardContent>
            </Card>

            <Card className="border shadow-none rounded-2xl">
              <CardContent className="p-8">
                <SectionHeader title="Emergency Contact" icon={Shield} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DetailItem label="Full Name" value={user.emergencyContact?.name} fullWidth />
                  <DetailItem label="Relationship" value={user.emergencyContact?.relationship} />
                  <DetailItem label="Phone Number" value={user.emergencyContact?.phone} icon={Phone} />
                </div>
                <div className="mt-10 p-4 rounded-xl border-2 border-dashed border-muted flex items-center justify-center text-muted-foreground italic text-sm">
                   Other personal records will appear here.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PROFESSIONAL TAB */}
        <TabsContent value="professional" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="border lg:col-span-1 shadow-none rounded-2xl">
              <CardContent className="p-8">
                <SectionHeader title="Employment Status" icon={Briefcase} />
                <div className="space-y-4">
                  <DetailItem label="Staff ID" value={user.userId} icon={Shield} />
                  <DetailItem label="Designation" value={user.employment?.designation} />
                  <DetailItem label="Department" value={user.employment?.department} />
                  <DetailItem label="Hire Date" value={user.employment?.hireDate ? new Date(user.employment.hireDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "—"} icon={Calendar} />
                </div>
              </CardContent>
            </Card>

            <Card className="border lg:col-span-2 shadow-none rounded-2xl">
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div>
                    <SectionHeader title="Compensation" icon={Landmark} />
                    <div className="grid grid-cols-1 gap-4">
                       <DetailItem label="Base Pay Amount" value={user.salary ? `${user.salary.baseAmount} (${user.salary.payType})` : "—"} icon={CreditCard} />
                       <DetailItem label="Payment Method" value={user.salary?.paymentMethod} />
                    </div>
                  </div>
                  <div>
                    <SectionHeader title="Bank Details" icon={Landmark} />
                    <div className="grid grid-cols-1 gap-4">
                       <DetailItem label="Bank Name" value={user.salary?.bankDetails?.bankName} />
                       <DetailItem label="Account / IBAN" value={user.salary?.bankDetails?.accountNumber || user.salary?.bankDetails?.iban} />
                    </div>
                  </div>
                </div>
                <Separator className="my-8" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div>
                     <SectionHeader title="Work Shift" icon={Calendar} />
                     <DetailItem label="Shift Timing" value={user.shift ? `${user.shift.startTime} - ${user.shift.endTime}` : "Flexible"} />
                   </div>
                   <div>
                     <SectionHeader title="Working Days" icon={Calendar} />
                     <DetailItem label="Assigned Days" value={user.shift?.workDays?.join(", ") || "General Weekdays"} />
                   </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SECURITY TAB */}
        <TabsContent value="security" className="mt-0 focus-visible:outline-none focus-visible:ring-0">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <Card className="border lg:col-span-2 shadow-none rounded-2xl">
               <CardContent className="p-8">
                 <div className="flex items-center justify-between mb-8">
                    <SectionHeader title="Permissions & System Access" icon={Shield} />
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Discount Limit</p>
                      <p className="text-2xl font-black text-primary">{user.transactionLimits?.maxDiscountPercent || 0}%</p>
                    </div>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(perms).filter(([k]) => k.startsWith('can')).map(([key, value]) => (
                      <div key={key} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${value ? 'border-success/30 bg-success/5 shadow-sm' : 'border-muted opacity-60'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`p-1.5 rounded-md ${value ? 'bg-success/20' : 'bg-muted'}`}>
                             <Shield className={`h-3.5 w-3.5 ${value ? 'text-success' : 'text-muted-foreground'}`} />
                          </div>
                          <span className="text-sm font-bold capitalize">{key.replace('can', '').replace(/([A-Z])/g, ' $1')}</span>
                        </div>
                        {value ? <Badge className="bg-success text-[10px] h-5 px-1.5 font-black uppercase">Active</Badge> : <Badge variant="outline" className="text-[10px] h-5 px-1.5">Off</Badge>}
                      </div>
                    ))}
                  </div>
               </CardContent>
             </Card>

             <Card className="border lg:col-span-1 shadow-none rounded-2xl opacity-60 grayscale-[0.5]">
                <CardHeader className="p-8 pb-0">
                   <SectionHeader title="System Activity Logs" icon={History} />
                </CardHeader>
                <CardContent className="p-8 pt-4">
                   <div className="space-y-6">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex gap-4 items-start relative pb-6 last:pb-0">
                           {i < 3 && <div className="absolute left-2.75 top-6 w-px h-full bg-muted border-dashed border-l" />}
                           <div className="h-6 w-6 rounded-full bg-muted border flex items-center justify-center relative z-10">
                              <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                           </div>
                           <div className="space-y-1">
                              <p className="text-sm font-bold text-muted-foreground">Historical records appearing soon</p>
                              <p className="text-xs text-muted-foreground/60 italic">Automated activity tracking is currently in development.</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </CardContent>
             </Card>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeDetails;
