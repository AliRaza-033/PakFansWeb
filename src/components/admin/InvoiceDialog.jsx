'use client';

import { useState, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { FileText, Download, Check, X } from 'lucide-react';
import Image from 'next/image';

const PRICE_PER_FAN = 11395;

const invoiceSchema = z.object({
  invoiceAmount: z.number().min(0, 'Invoice amount must be positive'),
  scrapPaymentStatus: z.enum(['pending', 'completed']),
  invoicePaymentStatus: z.enum(['pending', 'completed']),
});

export default function InvoiceDialog({ open, onClose, order, onSuccess }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [invoiceAmount, setInvoiceAmount] = useState(0);
  const [fanTotal, setFanTotal] = useState(0);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceAmount: 0,
      scrapPaymentStatus: 'pending',
      invoicePaymentStatus: 'pending',
    },
  });

  useEffect(() => {
    if (order) {
      const total = order.orderInfo.qty * PRICE_PER_FAN;
      const scrapAmount = order.orderInfo.scrapAmount || 0;
      const calculatedInvoice = total - scrapAmount;
      
      setFanTotal(total);
      setInvoiceAmount(calculatedInvoice);
      setValue('invoiceAmount', calculatedInvoice);
      
      // Set existing payment statuses if invoice already generated
      if (order.invoice) {
        setValue('scrapPaymentStatus', order.invoice.scrapPaymentStatus || 'pending');
        setValue('invoicePaymentStatus', order.invoice.invoicePaymentStatus || 'pending');
      }
    }
  }, [order, setValue]);

  const downloadInvoice = async () => {
    try {
      setIsGenerating(true);
      
      const response = await axios.get(`/api/orders/${order._id}/invoice`, {
        responseType: 'blob',
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${order.orderInfo.orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Failed to download invoice:', error);
      toast.error('Failed to download invoice');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateInvoice = async () => {
    try {
      setIsGenerating(true);

      const updateData = {
        'invoice.invoiceAmount': invoiceAmount,
        'invoice.scrapPaymentStatus': watch('scrapPaymentStatus'),
        'invoice.invoicePaymentStatus': watch('invoicePaymentStatus'),
        'invoice.invoiceId': order.orderInfo.orderId,
        'invoice.generatedAt': new Date(),
        'workflow.invoiceGenerated': true,
      };

      await axios.put(`/api/orders/${order._id}`, updateData);

      toast.success('✅ Invoice Generated! Account Manager can now upload receipts.');
      onSuccess();
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Auto-download PDF after generating
      await downloadInvoice();
    } catch (error) {
      console.error('Failed to generate invoice:', error);
      toast.error(error.response?.data?.error || 'Failed to generate invoice');
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);

      const updateData = {
        'invoice.invoiceAmount': data.invoiceAmount,
        'invoice.scrapPaymentStatus': data.scrapPaymentStatus,
        'invoice.invoicePaymentStatus': data.invoicePaymentStatus,
      };

      await axios.put(`/api/orders/${order._id}`, updateData);

      toast.success('Payment statuses updated successfully!');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to update payment statuses:', error);
      toast.error(error.response?.data?.error || 'Failed to update payment statuses');
    } finally {
      setIsLoading(false);
    }
  };

  if (!order) return null;

  const scrapPaymentStatus = watch('scrapPaymentStatus');
  const invoicePaymentStatus = watch('invoicePaymentStatus');

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {order.workflow.invoiceGenerated ? 'Adjust Ledger' : 'Generate Invoice'} - Order #{order.orderInfo.orderId}
          </DialogTitle>
          <DialogDescription>
            {order.workflow.invoiceGenerated 
              ? 'Update payment statuses and view invoice details'
              : 'Review order details and generate invoice'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Customer & Order Info */}
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-semibold mb-2">Customer Details</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-muted-foreground">Name:</span> {order.applicant.name}</p>
                  <p><span className="text-muted-foreground">Consumer No:</span> {order.orderInfo.consumerNo}</p>
                  <p><span className="text-muted-foreground">City:</span> {order.applicant.city}</p>
                  {order.applicant.mobile && (
                    <p><span className="text-muted-foreground">Mobile:</span> {order.applicant.mobile}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <h4 className="font-semibold mb-2">Product Details</h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-muted-foreground">Model:</span> {order.orderInfo.model}</p>
                  <p><span className="text-muted-foreground">Color:</span> {order.orderInfo.color}</p>
                  <p><span className="text-muted-foreground">Quantity:</span> {order.orderInfo.qty} fans</p>
                  <p><span className="text-muted-foreground">Account:</span> {order.accountCode}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Breakdown */}
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <h4 className="font-semibold mb-4 text-lg flex items-center justify-between">
                <span>💰 Account to be Adjusted</span>
                <Badge className="bg-primary text-primary-foreground text-lg px-4 py-1">
                  {order.accountCode}
                </Badge>
              </h4>
              <p className="text-sm text-muted-foreground mb-4">All payments will be credited to this account</p>

              <div className="grid grid-cols-2 gap-6">
                {/* Invoice Payment */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold flex items-center gap-2">
                      📄 Invoice Payment
                    </h5>
                    {order.workflow.invoiceGenerated && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={downloadInvoice}
                        disabled={isGenerating}
                      >
                        <Download className="h-3 w-3 mr-1" />
                        {isGenerating ? 'Loading...' : 'PDF'}
                      </Button>
                    )}
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Invoice Amount:</span>
                      <span className="font-bold text-green-600">Rs. {invoiceAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Calculation:</span>
                      <span>({order.orderInfo.qty} × 11,395) - ({order.orderInfo.scrapAmount || 0} × 1,500)</span>
                    </div>
                  </div>

                  {/* Invoice Payment Status */}
                  <div>
                    <Label className="text-xs">Invoice Payment Status</Label>
                    <div className="flex gap-2 mt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={invoicePaymentStatus === 'pending' ? 'default' : 'outline'}
                        onClick={() => setValue('invoicePaymentStatus', 'pending')}
                        className="flex-1"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Pending
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={invoicePaymentStatus === 'completed' ? 'default' : 'outline'}
                        onClick={() => setValue('invoicePaymentStatus', 'completed')}
                        className="flex-1"
                      >
                        <Check className="h-3 w-3 mr-1" />
                        Completed
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Scrap Payment */}
                <div className="space-y-3">
                  <h5 className="font-semibold flex items-center gap-2">
                    ♻️ Scrap Payment
                  </h5>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Scrap Amount:</span>
                      <span className="font-bold text-green-600">Rs. {(order.orderInfo.scrapAmount || 0).toLocaleString()}</span>
                    </div>
                    {order.scrapScreenshot && (
                      <div className="mt-2">
                        <Label className="text-xs">Screenshot:</Label>
                        <div className="relative h-24 w-full rounded border mt-1 overflow-hidden">
                          <Image
                            src={order.scrapScreenshot}
                            alt="Scrap payment screenshot"
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Scrap Payment Status */}
                  <div>
                    <Label className="text-xs">Scrap Payment Status</Label>
                    <div className="flex gap-2 mt-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={scrapPaymentStatus === 'pending' ? 'default' : 'outline'}
                        onClick={() => setValue('scrapPaymentStatus', 'pending')}
                        className="flex-1"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Pending
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={scrapPaymentStatus === 'completed' ? 'default' : 'outline'}
                        onClick={() => setValue('scrapPaymentStatus', 'completed')}
                        className="flex-1"
                      >
                        <Check className="h-3 w-3 mr-1" />
                        Completed
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Total Amount */}
              <div className="mt-6 pt-4 border-t border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg">Total Amount to be Credited:</span>
                  <span className="font-bold text-2xl text-primary">
                    Rs. {(invoiceAmount + (order.orderInfo.scrapAmount || 0)).toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 flex gap-2 text-sm">
                  <div className="flex-1 text-center">
                    <p className="text-muted-foreground">Invoice Payment:</p>
                    <Badge variant={invoicePaymentStatus === 'completed' ? 'default' : 'outline'}>
                      {invoicePaymentStatus === 'completed' ? '✓ Completed' : '⏱ Pending'}
                    </Badge>
                  </div>
                  <div className="flex-1 text-center">
                    <p className="text-muted-foreground">Scrap Payment:</p>
                    <Badge variant={scrapPaymentStatus === 'completed' ? 'default' : 'outline'}>
                      {scrapPaymentStatus === 'completed' ? '✓ Completed' : '⏱ Pending'}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <DialogFooter className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading || isGenerating}>
              Cancel
            </Button>
            
            {!order.workflow.invoiceGenerated && (
              <Button 
                type="button" 
                onClick={handleGenerateInvoice} 
                disabled={isGenerating}
                className="bg-green-600 hover:bg-green-700"
              >
                <FileText className="h-4 w-4 mr-2" />
                {isGenerating ? 'Generating...' : '✅ Generate Invoice'}
              </Button>
            )}
            
            {order.workflow.invoiceGenerated && (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Updating...' : 'Update Payment Status'}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
