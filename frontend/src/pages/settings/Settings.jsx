import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Settings as SettingsIcon, 
  Store, 
  Receipt, 
  CreditCard, 
  User, 
  Bell, 
  ShieldCheck,
  Upload,
  Loader2
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useSettings } from '@/hooks/useSettings';
import { useUpdateSettings, useUpdateProfile } from '@/features/settings.api';
import { useAuth } from '@/hooks/useAuth';
import { CURRENCIES } from '@/constants/currencies';

const settingsSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  companyAddress: z.string().optional(),
  companyPhone: z.string().optional(),
  companyEmail: z.string().email("Invalid email").optional().or(z.literal('')),
  companyWebsite: z.string().url("Invalid URL").optional().or(z.literal('')),
  receiptFooterMessage: z.string().optional(),
  receiptTerms: z.string().optional(),
  taxPercentage: z.coerce.number().min(0),
  taxName: z.string().optional(),
  taxNumber: z.string().optional(),
  currency: z.string().min(1, "Currency code is required"),
  currencySymbol: z.string().min(1, "Currency symbol is required"),
  lowStockThreshold: z.coerce.number().min(0),
  notifications: z.object({
    emailNotifications: z.boolean(),
    smsNotifications: z.boolean(),
    salesAlerts: z.boolean(),
    inventoryAlerts: z.boolean(),
    systemUpdates: z.boolean(),
    dailyReports: z.boolean(),
    weeklyReports: z.boolean(),
  })
});

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
  currentPassword: z.string().optional(),
  oldPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.string().optional(),
}).refine((data) => {
  if (data.newPassword && data.newPassword !== data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const Settings = () => {
  const { settings, logoUrl, isLoading } = useSettings();
  const { mutate: updateSettings, isPending: isUpdatingSettings } = useUpdateSettings();
  const { mutate: updateProfile, isPending: isUpdatingProfile } = useUpdateProfile();
  const { user } = useAuth();
  
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  const settingsForm = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      companyName: '',
      companyAddress: '',
      companyPhone: '',
      companyEmail: '',
      companyWebsite: '',
      receiptFooterMessage: '',
      receiptTerms: '',
      taxPercentage: 0,
      taxName: 'VAT',
      taxNumber: '',
      currency: 'USD',
      currencySymbol: '$',
      lowStockThreshold: 10,
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        salesAlerts: true,
        inventoryAlerts: true,
        systemUpdates: true,
        dailyReports: false,
        weeklyReports: false,
      }
    }
  });

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      currentPassword: '',
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
  });

  useEffect(() => {
    if (settings) {
      settingsForm.reset({
        companyName: settings.companyName || '',
        companyAddress: settings.companyAddress || '',
        companyPhone: settings.companyPhone || '',
        companyEmail: settings.companyEmail || '',
        companyWebsite: settings.companyWebsite || '',
        receiptFooterMessage: settings.receiptFooterMessage || '',
        receiptTerms: settings.receiptTerms || '',
        taxPercentage: settings.taxPercentage || 0,
        taxName: settings.taxName || 'VAT',
        taxNumber: settings.taxNumber || '',
        currency: settings.currency || 'USD',
        currencySymbol: settings.currencySymbol || '$',
        lowStockThreshold: settings.lowStockThreshold || 10,
        notifications: settings.notifications || {
          emailNotifications: true,
          smsNotifications: false,
          salesAlerts: true,
          inventoryAlerts: true,
          systemUpdates: true,
          dailyReports: false,
          weeklyReports: false,
        }
      });
    }
  }, [settings, settingsForm]);

  useEffect(() => {
    if (user) {
      profileForm.reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        currentPassword: '',
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  }, [user, profileForm]);

  const onLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSettingsSubmit = (data) => {
    const payload = { ...data };
    if (logoFile) {
      payload.logo = logoFile;
    }
    updateSettings(payload);
  };

  const onProfileSubmit = (data) => {
    updateProfile(data);
  };

  if (isLoading) {
    return (
      <div className="flex h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your store configuration and account preferences.</p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-150">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Store className="h-4 w-4" />
            <span className="hidden sm:inline">General</span>
          </TabsTrigger>
          <TabsTrigger value="receipt" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            <span className="hidden sm:inline">Receipt</span>
          </TabsTrigger>
          <TabsTrigger value="financial" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            <span className="hidden sm:inline">Financial</span>
          </TabsTrigger>
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
        </TabsList>

        <Form {...settingsForm}>
          <form onSubmit={settingsForm.handleSubmit(onSettingsSubmit, (errors) => console.log('Settings Form Errors:', errors))}>
            {/* General Settings */}
            <TabsContent value="general" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Company Information</CardTitle>
                  <CardDescription>
                    This information will be displayed on your receipts and reports.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="space-y-4 flex-1">
                      <FormField
                        control={settingsForm.control}
                        name="companyName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Company Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter company name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={settingsForm.control}
                        name="companyAddress"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Enter store address" className="min-h-24 resize-none bg-muted/20 focus:bg-background transition-colors" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={settingsForm.control}
                          name="companyPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="+1 234 567 890" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={settingsForm.control}
                          name="companyEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email Address</FormLabel>
                              <FormControl>
                                <Input placeholder="store@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={settingsForm.control}
                        name="companyWebsite"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input placeholder="https://example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="w-full md:w-64 space-y-4">
                      <Label>Store Logo</Label>
                      <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 space-y-4 bg-muted/50">
                        {logoPreview || logoUrl ? (
                          <div className="relative w-32 h-32">
                            <img 
                              src={logoPreview || logoUrl} 
                              alt="Store Logo" 
                              className="w-full h-full object-contain rounded-md"
                            />
                            <Button 
                              type="button" 
                              variant="destructive" 
                              size="icon" 
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                              onClick={() => {
                                setLogoFile(null);
                                setLogoPreview(null);
                              }}
                            >
                              <span className="sr-only">Remove logo</span>
                              &times;
                            </Button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center space-y-2 text-muted-foreground">
                            <Store className="h-10 w-10" />
                            <p className="text-xs">No logo uploaded</p>
                          </div>
                        )}
                        <div className="w-full">
                          <Label htmlFor="logo-upload" className="cursor-pointer">
                            <div className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
                              <Upload className="h-4 w-4" />
                              <span>{logoPreview || logoUrl ? 'Change' : 'Upload'} Logo</span>
                            </div>
                            <Input 
                              id="logo-upload" 
                              type="file" 
                              className="hidden" 
                              accept="image/*"
                              onChange={onLogoChange}
                            />
                          </Label>
                        </div>
                        <p className="text-[10px] text-muted-foreground text-center">
                          PNG, JPG or WebP. Max 2MB.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between border-t p-6">
                  <FormDescription>
                    Updates are applied instantly to all generated receipts.
                  </FormDescription>
                  <Button type="submit" disabled={isUpdatingSettings}>
                    {isUpdatingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Receipt Settings */}
            <TabsContent value="receipt" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Receipt Configuration</CardTitle>
                  <CardDescription>
                    Customize the footer and terms of your thermal receipts.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={settingsForm.control}
                    name="receiptFooterMessage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Footer Message</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Thank you for shopping with us!" {...field} />
                        </FormControl>
                        <FormDescription>
                          A short "thank you" or promotional message at the bottom.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={settingsForm.control}
                    name="receiptTerms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Terms & Conditions</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="e.g., Goods once sold are not returnable without a valid receipt." 
                            className="min-h-25"
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Return policy or other legal disclaimers.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="flex justify-end border-t p-6">
                  <Button type="submit" disabled={isUpdatingSettings}>
                    {isUpdatingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Receipt Settings
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Financial Settings */}
            <TabsContent value="financial" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Taxes & Currency</CardTitle>
                  <CardDescription>
                    Configure default tax rates and currency symbols.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                      control={settingsForm.control}
                      name="taxName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tax Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., VAT, GST, Sales Tax" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={settingsForm.control}
                      name="taxPercentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tax Percentage (%)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={settingsForm.control}
                      name="taxNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tax ID / VAT Number</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., VAT12345678" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={settingsForm.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select 
                            onValueChange={(val) => {
                              field.onChange(val);
                              const selected = CURRENCIES.find(c => c.code === val);
                              if (selected) {
                                settingsForm.setValue('currencySymbol', selected.symbol);
                              }
                            }} 
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="max-h-75">
                              {CURRENCIES.map((c) => (
                                <SelectItem key={c.code} value={c.code}>
                                  {c.name} ({c.code})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={settingsForm.control}
                      name="currencySymbol"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency Symbol</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., $, €, Rs." {...field} />
                          </FormControl>
                          <FormDescription>
                            Automatically set from currency, but can be customized.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />

                  <FormField
                    control={settingsForm.control}
                    name="lowStockThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Low Stock Threshold</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormDescription>
                          Products with stock below this number will be flagged as "Low Stock".
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="flex justify-end border-t p-6">
                  <Button type="submit" disabled={isUpdatingSettings}>
                    {isUpdatingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Financial Settings
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </form>
        </Form>

        {/* Profile Settings */}
        <TabsContent value="profile" className="space-y-4">
          <Form {...profileForm}>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit, (errors) => console.log('Profile Form Errors:', errors))}>
              <Card>
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>
                    Update your personal details and security preferences.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={profileForm.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input placeholder="john.doe@example.com" {...field} />
                          </FormControl>
                          <FormDescription>
                            Changing email requires your current password.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 234 567 890" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Security</h3>
                    <p className="text-sm text-muted-foreground">
                      Only fill these fields if you want to change your password.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={profileForm.control}
                        name="oldPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Old Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="hidden md:block"></div>
                      <FormField
                        control={profileForm.control}
                        name="newPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={profileForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm New Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <Separator />

                  <FormField
                    control={profileForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormDescription>
                          Required only to change email or phone number.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="flex justify-end border-t p-6">
                  <Button type="submit" disabled={isUpdatingProfile}>
                    {isUpdatingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Update Profile
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </Form>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
