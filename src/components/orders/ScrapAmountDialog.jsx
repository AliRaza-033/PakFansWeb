'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import Image from 'next/image';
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
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';

const SCRAP_AMOUNT_PER_FAN = 1500;

const scrapSchema = z.object({
  scrapAmount: z.number().min(0, 'Scrap amount must be positive'),
  scrapScreenshot: z.instanceof(File).optional(),
});

export default function ScrapAmountDialog({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [screenshot, setScreenshot] = useState(null);
  const [preview, setPreview] = useState(null);
  const { user } = useUser();

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm({
    resolver: zodResolver(scrapSchema),
    defaultValues: {
      scrapAmount: 0,
    },
  });

  // Load existing data when editing
  useEffect(() => {
    if (order && open) {
      const defaultAmount = order.scrapAmount?.amount || (order.orderInfo.qty * SCRAP_AMOUNT_PER_FAN);
      reset({
        scrapAmount: defaultAmount,
      });
      // Show existing screenshot if available
      if (order.scrapAmount?.screenshot) {
        setPreview(order.scrapAmount.screenshot);
      } else {
        setPreview(null);
        setScreenshot(null);
      }
    }
  }, [order, open, reset]);

  const handleScreenshotChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshot(file);
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
    }
  };

  const removeScreenshot = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setScreenshot(null);
    setPreview(null);
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      let scrapScreenshotUrl = null;

      if (screenshot) {
        const formData = new FormData();
        formData.append('screenshot', screenshot);

        const uploadResponse = await axios.post(
          `/api/orders/upload-scrap-screenshot`,
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          }
        );

        scrapScreenshotUrl = uploadResponse.data.screenshot;
      }

      await axios.put(`/api/orders/${order._id}`, {
        'scrapAmount.amount': data.scrapAmount,
        ...(scrapScreenshotUrl && { 'scrapAmount.screenshot': scrapScreenshotUrl }),
        'scrapAmount.processedAt': new Date(),
        'workflow.scrapProcessed': true,
        'scrapProcessedBy.email': user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
        'scrapProcessedBy.role': user?.publicMetadata?.role || 'admin',
        'scrapProcessedBy.processedAt': new Date(),
      });

      toast.success('Scrap amount recorded successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to record scrap amount:', error);
      toast.error(error.response?.data?.error || 'Failed to record scrap amount');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setScreenshot(null);
    onClose();
  };

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {order?.workflow?.scrapProcessed ? 'Edit Scrap Amount' : 'Record Scrap Amount'}
          </DialogTitle>
          <DialogDescription>
            Record the scrap value received for old fans. This amount will be deducted from the invoice. Upload proof of payment receipt.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="scrapAmount">Scrap Amount (₨) *</Label>
            <Input
              id="scrapAmount"
              type="number"
              {...register('scrapAmount', { valueAsNumber: true })}
              min="0"
            />
            {errors.scrapAmount && (
              <p className="text-sm text-red-600 mt-1">{errors.scrapAmount.message}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1">
              Recommended: ₨{(order.orderInfo.qty * SCRAP_AMOUNT_PER_FAN).toLocaleString()} 
              ({order.orderInfo.qty} old fans × ₨{SCRAP_AMOUNT_PER_FAN.toLocaleString()}/fan)
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              💡 This amount will be deducted from the customer&apos;s final invoice
            </p>
          </div>

          <div>
            <Label htmlFor="scrapScreenshot">Payment Receipt/Proof (Optional)</Label>
            <p className="text-xs text-muted-foreground mb-2">
              Upload proof for reference: bank receipt, cash receipt, or payment confirmation
            </p>
            <div className="mt-2">
              {!preview ? (
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    id="scrapScreenshot"
                    type="file"
                    accept="image/*"
                    onChange={handleScreenshotChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="scrapScreenshot"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">
                      Click to upload screenshot
                    </span>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <Image
                    src={preview}
                    alt="Scrap screenshot"
                    width={400}
                    height={300}
                    className="rounded-lg object-cover w-full h-60"
                  />
                  <button
                    type="button"
                    onClick={removeScreenshot}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-semibold">Order Details</h4>
            <div className="text-sm space-y-1">
              <p><span className="text-muted-foreground">Customer:</span> {order.applicant.name}</p>
              <p><span className="text-muted-foreground">Consumer No:</span> {order.orderInfo.consumerNo}</p>
              <p><span className="text-muted-foreground">Quantity:</span> {order.orderInfo.qty} fans</p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Recording...' : 'Record Scrap Amount'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
