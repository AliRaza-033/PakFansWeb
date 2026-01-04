'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { useUser } from '@clerk/nextjs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import PDFOrderUpload from './PDFOrderUpload';

const PRICE_PER_FAN = 11395;

const orderSchema = z.object({
  applicant: z.object({
    name: z.string().min(1, 'Name is required'),
    fatherName: z.string().optional().or(z.literal('')),
    mobile: z.string().optional().or(z.literal('')),
    cnic: z.string().optional().or(z.literal('')),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    province: z.string().optional().or(z.literal('')),
    division: z.string().optional().or(z.literal('')),
    district: z.string().optional().or(z.literal('')),
    city: z.string().optional().or(z.literal('')),
  }),
  orderInfo: z.object({
    orderId: z.string().min(1, 'Order ID is required'),
    consumerNo: z.string().min(1, 'Consumer number is required'),
    electricityCompany: z.string().optional().or(z.literal('')),
    bankName: z.string().optional().or(z.literal('')),
    model: z.string().optional().or(z.literal('')),
    color: z.string().optional().or(z.literal('')),
    qty: z.number().min(1, 'Quantity must be at least 1'),
    installationCharges: z.number().optional(),
  }),
});

export default function AddOrderDialog({ open, onClose, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [openPopovers, setOpenPopovers] = useState({
    model: false,
    color: false,
    electricityCompany: false
  });
  const [activeTab, setActiveTab] = useState('manual');
  const { user } = useUser();

  const { register, handleSubmit, formState: { errors }, watch, setValue, control } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      applicant: {
        name: '',
        fatherName: '',
        mobile: '',
        cnic: '',
        email: '',
        address: '',
        province: '',
        division: '',
        district: '',
        city: '',
      },
      orderInfo: {
        orderId: '',
        consumerNo: '',
        electricityCompany: '',
        bankName: '',
        model: '',
        color: '',
        qty: 1,
        installationCharges: 0,
      },
    },
  });

  const qty = watch('orderInfo.qty');

  useEffect(() => {
    if (open) {
      fetchSettings();
      fetchAccounts();
    }
  }, [open]);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/admin/settings');
      setSettings(response.data.settings);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      toast.error('Failed to load settings');
    }
  };

  const fetchAccounts = async () => {
    try {
      const response = await axios.get('/api/accounts');
      setAccounts(response.data.accounts || []);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
      toast.error('Failed to load accounts');
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      
      // Add creator info
      const orderData = {
        ...data,
        createdBy: {
          email: user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
          role: user?.publicMetadata?.role || 'admin'
        }
      };
      
      console.log('Submitting order data:', orderData);

      const response = await axios.post('/api/orders', orderData);
      
      console.log('Order created:', response.data);
      toast.success('Order created successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to create order:', error);
      console.error('Error response:', error.response?.data);
      
      // Display detailed validation errors if available
      if (error.response?.data?.details) {
        const validationErrors = error.response.data.details;
        if (Array.isArray(validationErrors) && validationErrors.length > 0) {
          validationErrors.forEach((err, index) => {
            const fieldPath = err.path.join('.');
            const message = err.message;
            toast.error(`${fieldPath}: ${message}`, { id: `error-${index}` });
          });
        } else {
          toast.error(error.response?.data?.error || 'Failed to create order');
        }
      } else {
        toast.error(error.response?.data?.error || 'Failed to create order');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePDFDataExtracted = (extractedData) => {
    // Auto-fill form with extracted data
    if (extractedData.applicant) {
      Object.keys(extractedData.applicant).forEach(key => {
        if (extractedData.applicant[key]) {
          setValue(`applicant.${key}`, extractedData.applicant[key]);
        }
      });
    }
    if (extractedData.orderInfo) {
      Object.keys(extractedData.orderInfo).forEach(key => {
        if (extractedData.orderInfo[key]) {
          setValue(`orderInfo.${key}`, extractedData.orderInfo[key]);
        }
      });
    }
    
    // Switch to manual tab to review the filled form
    setTimeout(() => {
      setActiveTab('manual');
      toast.success('Form auto-filled from PDF! Please review and edit as needed.');
    }, 500);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogDescription>
            Upload a PDF to auto-fill, or fill in the form manually.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Manual Entry</TabsTrigger>
            <TabsTrigger value="pdf">Upload PDF</TabsTrigger>
          </TabsList>
          
          <TabsContent value="pdf" className="mt-4">
            <PDFOrderUpload onOrderDataExtracted={handlePDFDataExtracted} />
          </TabsContent>
          
          <TabsContent value="manual" className="mt-4">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Applicant Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  {...register('applicant.name')}
                  placeholder="Customer Name"
                />
                {errors.applicant?.name && (
                  <p className="text-sm text-red-600 mt-1">{errors.applicant.name.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="fatherName">Father Name</Label>
                <Input
                  id="fatherName"
                  {...register('applicant.fatherName')}
                  placeholder="Father Name"
                />
              </div>
              <div>
                <Label htmlFor="mobile">Mobile</Label>
                <Input
                  id="mobile"
                  {...register('applicant.mobile')}
                  placeholder="03XX-XXXXXXX"
                />
              </div>
              <div>
                <Label htmlFor="cnic">CNIC</Label>
                <Input
                  id="cnic"
                  {...register('applicant.cnic')}
                  placeholder="XXXXX-XXXXXXX-X"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  {...register('applicant.address')}
                  placeholder="Complete Address"
                />
              </div>
            </div>
          </div>

          {/* Order Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Order Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="orderId">Order ID *</Label>
                <Input
                  id="orderId"
                  {...register('orderInfo.orderId')}
                  placeholder="Unique Order ID"
                />
                {errors.orderInfo?.orderId && (
                  <p className="text-sm text-red-600 mt-1">{errors.orderInfo.orderId.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="consumerNo">Consumer Number *</Label>
                <Input
                  id="consumerNo"
                  {...register('orderInfo.consumerNo')}
                  placeholder="Consumer Number"
                />
                {errors.orderInfo?.consumerNo && (
                  <p className="text-sm text-red-600 mt-1">{errors.orderInfo.consumerNo.message}</p>
                )}
              </div>
              <div>
                <Label>Electricity Company</Label>
                <Controller
                  name="orderInfo.electricityCompany"
                  control={control}
                  render={({ field }) => (
                    <Popover open={openPopovers.electricityCompany} onOpenChange={(open) => setOpenPopovers({...openPopovers, electricityCompany: open})}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between"
                        >
                          {field.value || "Select company..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search company..." />
                          <CommandEmpty>No company found.</CommandEmpty>
                          <CommandGroup>
                            {settings?.electricityCompanies?.map((company) => (
                              <CommandItem
                                key={company}
                                value={company}
                                onSelect={() => {
                                  field.onChange(company);
                                  setOpenPopovers({...openPopovers, electricityCompany: false});
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    field.value === company ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {company}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  )}
                />
              </div>
              <div>
                <Label htmlFor="bankName">Bank Name</Label>
                <Controller
                  name="orderInfo.bankName"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select bank account..." />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account._id} value={account.accountName}>
                            {account.accountName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div>
                <Label>Fan Model</Label>
                <Controller
                  name="orderInfo.model"
                  control={control}
                  render={({ field }) => (
                    <Popover open={openPopovers.model} onOpenChange={(open) => setOpenPopovers({...openPopovers, model: open})}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between"
                        >
                          {field.value || "Select model..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search model..." />
                          <CommandEmpty>No model found.</CommandEmpty>
                          <CommandGroup>
                            {settings?.fanModels?.map((model) => (
                              <CommandItem
                                key={model}
                                value={model}
                                onSelect={() => {
                                  field.onChange(model);
                                  setOpenPopovers({...openPopovers, model: false});
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    field.value === model ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {model}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  )}
                />
              </div>
              <div>
                <Label>Color</Label>
                <Controller
                  name="orderInfo.color"
                  control={control}
                  render={({ field }) => (
                    <Popover open={openPopovers.color} onOpenChange={(open) => setOpenPopovers({...openPopovers, color: open})}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className="w-full justify-between"
                        >
                          {field.value || "Select color..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search color..." />
                          <CommandEmpty>No color found.</CommandEmpty>
                          <CommandGroup>
                            {settings?.fanColors?.map((color) => (
                              <CommandItem
                                key={color}
                                value={color}
                                onSelect={() => {
                                  field.onChange(color);
                                  setOpenPopovers({...openPopovers, color: false});
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    field.value === color ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {color}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  )}
                />
              </div>
              <div>
                <Label htmlFor="qty">Quantity *</Label>
                <Input
                  id="qty"
                  type="number"
                  {...register('orderInfo.qty', { valueAsNumber: true })}
                  min="1"
                />
                {errors.orderInfo?.qty && (
                  <p className="text-sm text-red-600 mt-1">{errors.orderInfo.qty.message}</p>
                )}
              </div>
              <div className="flex items-end">
                <div className="text-sm">
                  <p className="text-muted-foreground">Total Amount</p>
                  <p className="text-2xl font-bold">
                    ₨{((qty || 0) * (settings?.pricePerFan || PRICE_PER_FAN)).toLocaleString()}
                  </p>
                  {settings?.pricePerFan && (
                    <p className="text-xs text-muted-foreground">
                      {qty} × ₨{settings.pricePerFan.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Create Order'}
            </Button>
          </DialogFooter>
        </form>
        </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
