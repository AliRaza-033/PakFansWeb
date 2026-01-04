'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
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
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { MapPin } from 'lucide-react';

const addressSchema = z.object({
  address: z.string().min(10, 'Address must be at least 10 characters'),
  city: z.string().min(2, 'City is required'),
  type: z.enum(['Company', 'ASC'], { required_error: 'Please select a type' }),
});

export default function DispatchingAddressDialog({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      address: '',
      city: '',
      type: 'Company',
    },
  });

  const addressType = watch('type');

  // Update form when order changes
  useEffect(() => {
    if (order && open) {
      reset({
        address: order?.dispatchingAddress?.address || '',
        city: order?.dispatchingAddress?.city || '',
        type: order?.dispatchingAddress?.type || 'Company',
      });
    }
  }, [order, open, reset]);

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      await axios.put(`/api/orders/${order._id}`, {
        'dispatchingAddress.address': data.address,
        'dispatchingAddress.city': data.city,
        'dispatchingAddress.type': data.type,
        'workflow.dispatchingAddressAdded': true,
        'addressAddedBy.email': user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
        'addressAddedBy.role': user?.publicMetadata?.role || 'admin',
        'addressAddedBy.addedAt': new Date(),
      });

      toast.success('Dispatching address added successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to add dispatching address:', error);
      toast.error(error.response?.data?.error || 'Failed to add dispatching address');
    } finally {
      setIsLoading(false);
    }
  };

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {order?.workflow?.dispatchingAddressAdded ? 'Edit Dispatching Address' : 'Add Dispatching Address'}
          </DialogTitle>
          <DialogDescription>
            Enter the dispatching address for Order #{order.orderInfo.orderId}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Address Field */}
          <div>
            <Label htmlFor="address">Address *</Label>
            <Textarea
              id="address"
              {...register('address')}
              placeholder="Enter full dispatching address"
              rows={4}
              className="resize-none"
            />
            {errors.address && (
              <p className="text-sm text-red-600 mt-1">{errors.address.message}</p>
            )}
          </div>

          {/* City Field */}
          <div>
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              {...register('city')}
              placeholder="Enter city name"
            />
            {errors.city && (
              <p className="text-sm text-red-600 mt-1">{errors.city.message}</p>
            )}
          </div>

          {/* Type Field */}
          <div>
            <Label htmlFor="type">Type *</Label>
            <Select
              value={addressType}
              onValueChange={(value) => setValue('type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Company">Company</SelectItem>
                <SelectItem value="ASC">ASC</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-red-600 mt-1">{errors.type.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Address'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
