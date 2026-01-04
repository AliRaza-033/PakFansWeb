'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import axios from 'axios';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Loader2, Save, X } from 'lucide-react';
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
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const orderSchema = z.object({
  applicant: z.object({
    name: z.string().min(1, 'Name is required'),
    cnic: z.string().optional().or(z.literal('')),
    mobile: z.string().optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    city: z.string().optional().or(z.literal('')),
  }),
  orderInfo: z.object({
    consumerNo: z.string().min(1, 'Consumer number is required'),
    model: z.string().min(1, 'Model is required'),
    color: z.string().optional().or(z.literal('')),
    qty: z.coerce.number().min(1, 'Quantity must be at least 1'),
    electricityCompany: z.string().optional().or(z.literal('')),
    pricePerFan: z.coerce.number().optional().or(z.literal('')),
  }),
  accountCode: z.string().optional().or(z.literal('')),
});

export default function OrderDetailSheet({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const [openModel, setOpenModel] = useState(false);
  const [openColor, setOpenColor] = useState(false);
  const [openCompany, setOpenCompany] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      applicant: {
        name: '',
        cnic: '',
        mobile: '',
        address: '',
        city: '',
      },
      orderInfo: {
        consumerNo: '',
        model: '',
        color: '',
        qty: 1,
        electricityCompany: '',
        pricePerFan: '',
      },
      accountCode: '',
    },
  });

  const qty = watch('orderInfo.qty');
  const pricePerFan = watch('orderInfo.pricePerFan');

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (order) {
      reset({
        applicant: {
          name: order.applicant.name || '',
          cnic: order.applicant.cnic || '',
          mobile: order.applicant.mobile || '',
          address: order.applicant.address || '',
          city: order.applicant.city || '',
        },
        orderInfo: {
          consumerNo: order.orderInfo.consumerNo || '',
          model: order.orderInfo.model || '',
          color: order.orderInfo.color || '',
          qty: order.orderInfo.qty || 1,
          electricityCompany: order.orderInfo.electricityCompany || '',
          pricePerFan: order.orderInfo.pricePerFan || '',
        },
        accountCode: order.accountCode || '',
      });
    }
  }, [order, reset]);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/admin/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      
      const totalPrice = (data.orderInfo.qty || 0) * (data.orderInfo.pricePerFan || settings?.pricePerFan || 0);
      
      const payload = {
        ...data,
        orderInfo: {
          ...data.orderInfo,
          totalPrice,
        },
      };

      await axios.put(`/api/orders/${order._id}`, payload);
      toast.success('Order updated successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to update order:', error);
      toast.error(error.response?.data?.error || 'Failed to update order');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (order) => {
    if (!order) return null;
    if (order.workflow.invoiceGenerated) {
      return <Badge className="bg-green-600">Completed</Badge>;
    } else if (order.workflow.scrapAmountRecorded) {
      return <Badge className="bg-blue-600">Scrap Recorded</Badge>;
    } else if (order.workflow.installation) {
      return <Badge className="bg-purple-600">Installed</Badge>;
    } else if (order.workflow.dispatch) {
      return <Badge className="bg-orange-600">Dispatched</Badge>;
    } else if (order.workflow.dispatchingAddressAdded) {
      return <Badge className="bg-yellow-600">Address Added</Badge>;
    } else {
      return <Badge variant="outline">Pending</Badge>;
    }
  };

  const totalPrice = (qty || 0) * (pricePerFan || settings?.pricePerFan || 0);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-2xl">Order Details</SheetTitle>
              <SheetDescription className="mt-2">
                Order ID: <span className="font-mono font-semibold">{order?.orderInfo.orderId}</span>
              </SheetDescription>
            </div>
            {getStatusBadge(order)}
          </div>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
          {/* Applicant Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Applicant Information</h3>
            <Separator />
            
            <div>
              <Label htmlFor="name">Name *</Label>
              <Controller
                name="applicant.name"
                control={control}
                render={({ field }) => (
                  <Input id="name" {...field} placeholder="Enter applicant name" />
                )}
              />
              {errors.applicant?.name && (
                <p className="text-sm text-red-500 mt-1">{errors.applicant.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="cnic">CNIC</Label>
              <Controller
                name="applicant.cnic"
                control={control}
                render={({ field }) => (
                  <Input id="cnic" {...field} placeholder="xxxxx-xxxxxxx-x" />
                )}
              />
            </div>

            <div>
              <Label htmlFor="mobile">Mobile</Label>
              <Controller
                name="applicant.mobile"
                control={control}
                render={({ field }) => (
                  <Input id="mobile" {...field} placeholder="03xx-xxxxxxx" />
                )}
              />
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Controller
                name="applicant.address"
                control={control}
                render={({ field }) => (
                  <Textarea id="address" {...field} placeholder="Enter full address" />
                )}
              />
            </div>

            <div>
              <Label htmlFor="city">City</Label>
              <Controller
                name="applicant.city"
                control={control}
                render={({ field }) => (
                  <Input id="city" {...field} placeholder="Enter city" />
                )}
              />
            </div>
          </div>

          {/* Order Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Order Information</h3>
            <Separator />

            <div>
              <Label htmlFor="consumerNo">Consumer Number *</Label>
              <Controller
                name="orderInfo.consumerNo"
                control={control}
                render={({ field }) => (
                  <Input id="consumerNo" {...field} placeholder="Enter consumer number" />
                )}
              />
              {errors.orderInfo?.consumerNo && (
                <p className="text-sm text-red-500 mt-1">{errors.orderInfo.consumerNo.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="model">Model *</Label>
              <Controller
                name="orderInfo.model"
                control={control}
                render={({ field }) => (
                  <Popover open={openModel} onOpenChange={setOpenModel}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openModel}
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
                              onSelect={(currentValue) => {
                                field.onChange(currentValue);
                                setOpenModel(false);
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
              {errors.orderInfo?.model && (
                <p className="text-sm text-red-500 mt-1">{errors.orderInfo.model.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="color">Color</Label>
              <Controller
                name="orderInfo.color"
                control={control}
                render={({ field }) => (
                  <Popover open={openColor} onOpenChange={setOpenColor}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openColor}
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
                              onSelect={(currentValue) => {
                                field.onChange(currentValue);
                                setOpenColor(false);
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
              <Controller
                name="orderInfo.qty"
                control={control}
                render={({ field }) => (
                  <Input id="qty" type="number" min="1" {...field} />
                )}
              />
              {errors.orderInfo?.qty && (
                <p className="text-sm text-red-500 mt-1">{errors.orderInfo.qty.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="electricityCompany">Electricity Company</Label>
              <Controller
                name="orderInfo.electricityCompany"
                control={control}
                render={({ field }) => (
                  <Popover open={openCompany} onOpenChange={setOpenCompany}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={openCompany}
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
                              onSelect={(currentValue) => {
                                field.onChange(currentValue);
                                setOpenCompany(false);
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
              <Label htmlFor="pricePerFan">Price per Fan</Label>
              <Controller
                name="orderInfo.pricePerFan"
                control={control}
                render={({ field }) => (
                  <Input 
                    id="pricePerFan" 
                    type="number" 
                    {...field} 
                    placeholder={`Default: Rs. ${settings?.pricePerFan || 0}`}
                  />
                )}
              />
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total Price:</span>
                <span className="text-xl font-bold">Rs. {totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Account Code */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Additional Information</h3>
            <Separator />

            <div>
              <Label htmlFor="accountCode">Account Code</Label>
              <Controller
                name="accountCode"
                control={control}
                render={({ field }) => (
                  <Input id="accountCode" {...field} placeholder="Enter account code" />
                )}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
