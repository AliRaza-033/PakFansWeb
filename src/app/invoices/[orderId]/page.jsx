'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import axios from 'axios';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Download,
  Package,
  User,
  MapPin,
  DollarSign,
  FileText,
  CheckCircle,
  Clock,
  Printer,
} from 'lucide-react';

const PRICE_PER_FAN = 11395;

export default function InvoicePage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [scrapPaymentStatus, setScrapPaymentStatus] = useState('pending');
  const [invoicePaymentStatus, setInvoicePaymentStatus] = useState('pending');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
      return;
    }

    if (isLoaded && user) {
      fetchOrder();
    }
  }, [isLoaded, user, params.orderId]);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`/api/orders/${params.orderId}`);
      const orderData = response.data.order || response.data;
      setOrder(orderData);
      setScrapPaymentStatus(orderData.invoice?.scrapPaymentStatus || 'pending');
      setInvoicePaymentStatus(orderData.invoice?.invoicePaymentStatus || 'pending');
    } catch (error) {
      console.error('Failed to fetch order:', error);
      toast.error('Failed to load invoice');
    } finally {
      setIsLoading(false);
    }
  };

  const updatePaymentStatus = async () => {
    try {
      setIsUpdating(true);
      await axios.put(`/api/orders/${params.orderId}`, {
        'invoice.scrapPaymentStatus': scrapPaymentStatus,
        'invoice.invoicePaymentStatus': invoicePaymentStatus,
      });
      toast.success('Payment status updated successfully');
      fetchOrder();
    } catch (error) {
      console.error('Failed to update payment status:', error);
      toast.error('Failed to update payment status');
    } finally {
      setIsUpdating(false);
    }
  };

  const downloadInvoice = async () => {
    try {
      setIsDownloading(true);
      
      // Generate invoice first if not already generated
      if (!order.workflow?.invoiceGenerated) {
        if (!order.workflow.installation) {
          toast.error('Installation must be completed before generating invoice');
          setIsDownloading(false);
          return;
        }
        
        const invoiceTotal = fanTotal - scrapAmount;
        
        await axios.put(`/api/orders/${order._id}`, {
          'invoice.invoiceAmount': invoiceTotal,
          'invoice.invoiceId': order.orderInfo.orderId,
          'invoice.generatedAt': new Date(),
          'invoice.scrapPaymentStatus': 'pending',
          'invoice.invoicePaymentStatus': 'pending',
          'workflow.invoiceGenerated': true,
        });
        
        toast.success('Invoice generated!');
        await fetchOrder();
      }
      
      // Now download the PDF
      const response = await axios.get(`/api/orders/${params.orderId}/invoice`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${order.orderInfo?.orderId || params.orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Failed to download invoice:', error);
      toast.error('Failed to download invoice');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleGenerateInvoice = async () => {
    if (!order.workflow.installation) {
      toast.error('Installation must be completed before generating invoice');
      return;
    }

    try {
      setIsGenerating(true);
      
      const invoiceTotal = fanTotal - scrapAmount;
      
      await axios.put(`/api/orders/${order._id}`, {
        'invoice.invoiceAmount': invoiceTotal,
        'invoice.invoiceId': order.orderInfo.orderId,
        'invoice.generatedAt': new Date(),
        'invoice.scrapPaymentStatus': 'pending',
        'invoice.invoicePaymentStatus': 'pending',
        'workflow.invoiceGenerated': true,
      });
      
      toast.success('Invoice generated successfully! You can now download the PDF.');
      fetchOrder();
    } catch (error) {
      console.error('Failed to generate invoice:', error);
      toast.error('Failed to generate invoice');
    } finally {
      setIsGenerating(false);
    }
  };

  const printInvoice = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6">
        <FileText className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Invoice Not Found</h2>
        <p className="text-muted-foreground mb-6">The invoice you&apos;re looking for doesn&apos;t exist.</p>
        <Button onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  const fanTotal = (order.orderInfo?.qty || 0) * PRICE_PER_FAN;
  const scrapAmount = order.scrapAmount?.amount || 0;
  const invoiceAmount = fanTotal - scrapAmount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      {/* Action Bar - No Print */}
      <div className="max-w-4xl mx-auto mb-6 print:hidden">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={printInvoice}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button onClick={downloadInvoice} disabled={isDownloading}>
              <Download className="h-4 w-4 mr-2" />
              {isDownloading ? 'Downloading...' : 'Download PDF'}
            </Button>
          </div>
        </div>
      </div>

      {/* Invoice Card */}
      <Card className="max-w-4xl mx-auto shadow-2xl">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold mb-2">INVOICE</CardTitle>
              <p className="text-blue-100">Prime Minister Youth Business & Agriculture Loan Scheme</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-100">Invoice ID</p>
              <p className="text-xl font-bold">{order.orderInfo?.orderId || 'N/A'}</p>
              <p className="text-xs text-blue-100 mt-1">
                {new Date().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-8">
          {/* Customer & Bank Details */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-600" />
                Bill To
              </h3>
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-lg">{order.applicant?.name || 'N/A'}</p>
                <p className="text-muted-foreground">CNIC: {order.applicant?.cnic || 'N/A'}</p>
                <p className="text-muted-foreground">Consumer No: {order.orderInfo?.consumerNo || 'N/A'}</p>
                <p className="text-muted-foreground">Mobile: {order.applicant?.mobile || 'N/A'}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-600" />
                Installation Address
              </h3>
              <div className="space-y-1 text-sm">
                <p>{order.dispatchingAddress?.address || order.applicant.address || 'N/A'}</p>
                <p className="text-muted-foreground">{order.dispatchingAddress?.city || order.applicant.city || 'N/A'}</p>
                <p className="text-muted-foreground">{order.applicant.district || 'N/A'}</p>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Items Table */}
          <div className="mb-8">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-green-600" />
              Order Details
            </h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Description</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Model</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold">Qty</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Unit Price</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium">Energy Efficient Ceiling Fan</p>
                        <p className="text-xs text-muted-foreground">
                          PMYB&A Loan Scheme - Installation & Setup
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge variant="outline">{order.orderInfo?.model || 'Standard'}</Badge>
                    </td>
                    <td className="px-4 py-4 text-center font-semibold">{order.orderInfo?.qty || 0}</td>
                    <td className="px-4 py-4 text-right">₨{PRICE_PER_FAN.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right font-semibold">₨{fanTotal.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="flex justify-end mb-8">
            <div className="w-full md:w-1/2 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₨{fanTotal.toLocaleString()}</span>
              </div>
              
              {scrapAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-amber-600" />
                    Scrap Adjustment
                  </span>
                  <span className="font-medium text-amber-600">-₨{scrapAmount.toLocaleString()}</span>
                </div>
              )}
              
              <Separator />
              
              <div className="flex justify-between text-lg">
                <span className="font-bold">Total Amount</span>
                <span className="font-bold text-2xl text-blue-600">₨{invoiceAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Payment Status Section - No Print */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg print:hidden">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Payment Status
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="scrapPayment" className="text-sm font-medium mb-2 block">
                  Scrap Payment Status
                </Label>
                <Select value={scrapPaymentStatus} onValueChange={setScrapPaymentStatus}>
                  <SelectTrigger id="scrapPayment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-amber-600" />
                        Pending
                      </div>
                    </SelectItem>
                    <SelectItem value="completed">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Completed
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="invoicePayment" className="text-sm font-medium mb-2 block">
                  Invoice Payment Status
                </Label>
                <Select value={invoicePaymentStatus} onValueChange={setInvoicePaymentStatus}>
                  <SelectTrigger id="invoicePayment">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-amber-600" />
                        Pending
                      </div>
                    </SelectItem>
                    <SelectItem value="completed">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Completed
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={updatePaymentStatus} disabled={isUpdating}>
                {isUpdating ? 'Updating...' : 'Update Payment Status'}
              </Button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
            <p className="mb-2">Thank you for your business!</p>
            <p>For any queries, please contact our customer service.</p>
            <p className="mt-2 text-xs">This is a computer-generated invoice and does not require a signature.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
