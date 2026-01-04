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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Truck, MapPin } from 'lucide-react';

const dispatchSchema = z.object({
  accountDC: z.string().min(1, 'Please select an account'),
  mode: z.enum(['Vehicle', 'Courier'], { required_error: 'Please select dispatch mode' }),
  dispatchCost: z.number().optional(),
  reference: z.string().optional(),
});

export default function DispatchOrderDialog({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const { user } = useUser();

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm({
    resolver: zodResolver(dispatchSchema),
    defaultValues: {
      accountDC: '',
      mode: 'Vehicle',
      dispatchCost: 0,
      reference: '',
    },
  });

  const selectedMode = watch('mode');
  const selectedAccount = watch('accountDC');

  useEffect(() => {
    if (open) {
      fetchAccounts();
      // Reset form with current order data
      if (order) {
        reset({
          accountDC: order?.dispatchDetails?.accountDC || '',
          mode: order?.dispatchDetails?.mode || 'Vehicle',
          dispatchCost: order?.dispatchDetails?.dispatchCost || 0,
          reference: order?.dispatchDetails?.ref || '',
        });
      }
    }
  }, [open, order, reset]);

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

      await axios.put(`/api/orders/${order._id}`, {
        'dispatchDetails.accountDC': data.accountDC,
        'dispatchDetails.mode': data.mode,
        'dispatchDetails.dispatchCost': data.dispatchCost || 0,
        'dispatchDetails.ref': data.reference,
        'dispatchDetails.dispatchedAt': new Date(),
        'workflow.dispatch': true,
        'dispatchedBy.email': user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
        'dispatchedBy.role': user?.publicMetadata?.role || 'admin',
        'dispatchedBy.dispatchedAt': new Date(),
      });

      toast.success('Order dispatched successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to dispatch order:', error);
      toast.error(error.response?.data?.error || 'Failed to dispatch order');
    } finally {
      setIsLoading(false);
    }
  };

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            {order?.workflow?.dispatch ? 'Edit Dispatch Details' : 'Dispatch Order'}
          </DialogTitle>
          <DialogDescription>
            Configure dispatch details for Order #{order.orderInfo.orderId}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Dispatching Address Display */}
          {order.dispatchingAddress && (
            <div className="bg-muted p-3 rounded-lg space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-4 w-4 text-primary" />
                Dispatching To:
              </div>
              <p className="text-sm">{order.dispatchingAddress.address}</p>
              <p className="text-sm text-muted-foreground">
                Type: {order.dispatchingAddress.type}
              </p>
            </div>
          )}

          {/* Account DC */}
          <div>
            <Label htmlFor="accountDC">Account DC *</Label>
            <Select
              value={selectedAccount}
              onValueChange={(value) => setValue('accountDC', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account._id} value={account.accountCode}>
                    {account.accountCode} - {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.accountDC && (
              <p className="text-sm text-red-600 mt-1">{errors.accountDC.message}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Select the account for this dispatch
            </p>
          </div>

          {/* Dispatching Mode */}
          <div>
            <Label htmlFor="mode">Dispatching Mode *</Label>
            <Select
              value={selectedMode}
              onValueChange={(value) => setValue('mode', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Vehicle">Vehicle</SelectItem>
                <SelectItem value="Courier">Courier</SelectItem>
              </SelectContent>
            </Select>
            {errors.mode && (
              <p className="text-sm text-red-600 mt-1">{errors.mode.message}</p>
            )}
          </div>

          {/* Dispatch Cost */}
          <div>
            <Label htmlFor="dispatchCost">Dispatch Cost</Label>
            <Input
              id="dispatchCost"
              type="number"
              {...register('dispatchCost', { valueAsNumber: true })}
              placeholder="Enter dispatch cost (optional)"
              min="0"
            />
            {errors.dispatchCost && (
              <p className="text-sm text-red-600 mt-1">{errors.dispatchCost.message}</p>
            )}
          </div>

          {/* Reference */}
          <div>
            <Label htmlFor="reference">Reference</Label>
            <Textarea
              id="reference"
              {...register('reference')}
              placeholder="Any reference notes (optional)"
              rows={3}
              className="resize-none"
            />
            {errors.reference && (
              <p className="text-sm text-red-600 mt-1">{errors.reference.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Dispatching...' : 'Dispatch Fan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
