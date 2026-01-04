'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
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
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';

const PRICE_PER_FAN = 11395;
const SCRAP_AMOUNT_PER_FAN = 1500;

const ledgerSchema = z.object({
  adjustmentType: z.enum(['invoice', 'scrap']),
  amount: z.number().min(1, 'Amount must be greater than 0'),
});

export default function LedgerAdjustmentDialog({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    resolver: zodResolver(ledgerSchema),
    defaultValues: {
      adjustmentType: 'invoice',
      amount: order ? (order.orderInfo.qty * PRICE_PER_FAN) - (order.orderInfo.scrapAmount || 0) : 0,
    },
  });

  const adjustmentType = watch('adjustmentType');

  const handleTypeChange = (value) => {
    setValue('adjustmentType', value);
    if (order) {
      if (value === 'invoice') {
        const invoiceAmount = (order.orderInfo.qty * PRICE_PER_FAN) - (order.orderInfo.scrapAmount || 0);
        setValue('amount', invoiceAmount);
      } else {
        setValue('amount', order.orderInfo.scrapAmount || 0);
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      await axios.post(`/api/orders/adjust-ledger`, {
        orderId: order._id,
        adjustmentType: data.adjustmentType,
        amount: data.amount,
      });

      toast.success('Ledger adjusted successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to adjust ledger:', error);
      toast.error(error.response?.data?.error || 'Failed to adjust ledger');
    } finally {
      setIsLoading(false);
    }
  };

  if (!order) return null;

  const invoiceAmount = (order.orderInfo.qty * PRICE_PER_FAN) - (order.orderInfo.scrapAmount || 0);
  const scrapAmount = order.orderInfo.scrapAmount || 0;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Account Ledger</DialogTitle>
          <DialogDescription>
            Adjust ledger for Order #{order.orderInfo.orderId}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Adjustment Type *</Label>
            <RadioGroup
              value={adjustmentType}
              onValueChange={handleTypeChange}
              className="mt-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="invoice" id="invoice" />
                <Label htmlFor="invoice" className="font-normal cursor-pointer">
                  Invoice Payment (Credit ₨{invoiceAmount.toLocaleString()})
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="scrap" id="scrap" />
                <Label htmlFor="scrap" className="font-normal cursor-pointer">
                  Scrap Payment (Credit ₨{scrapAmount.toLocaleString()})
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <Label htmlFor="amount">Amount (₨) *</Label>
            <Input
              id="amount"
              type="number"
              {...register('amount', { valueAsNumber: true })}
              min="1"
            />
            {errors.amount && (
              <p className="text-sm text-red-600 mt-1">{errors.amount.message}</p>
            )}
          </div>

          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-semibold">Order Summary</h4>
            <div className="text-sm space-y-1">
              <p><span className="text-muted-foreground">Customer:</span> {order.applicant.name}</p>
              <p><span className="text-muted-foreground">Account:</span> {order.account?.name || 'N/A'}</p>
              <p><span className="text-muted-foreground">Quantity:</span> {order.orderInfo.qty} fans</p>
              <p><span className="text-muted-foreground">Fan Amount:</span> ₨{(order.orderInfo.qty * PRICE_PER_FAN).toLocaleString()}</p>
              <p><span className="text-muted-foreground">Scrap Amount:</span> -₨{scrapAmount.toLocaleString()}</p>
              <p className="font-semibold"><span className="text-muted-foreground">Invoice Total:</span> ₨{invoiceAmount.toLocaleString()}</p>
            </div>
            <div className="pt-2 border-t">
              <p className="text-sm">
                <span className="text-muted-foreground">Invoice Adjusted:</span> {order.workflow.invoiceAdjusted ? '✓ Yes' : '✗ No'}
              </p>
              <p className="text-sm">
                <span className="text-muted-foreground">Scrap Adjusted:</span> {order.workflow.scrapAdjusted ? '✓ Yes' : '✗ No'}
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Adjusting...' : 'Adjust Ledger'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
