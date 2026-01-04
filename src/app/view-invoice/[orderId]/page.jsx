'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import {
  ArrowLeft,
  Download,
  Package,
  User,
  MapPin,
  DollarSign,
  Building2,
  Calendar,
  Hash,
  Phone,
  CreditCard,
} from 'lucide-react';

const PRICE_PER_FAN = 11395;

export default function PublicInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [params.orderId]);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`/api/orders/${params.orderId}`);
      // Handle both response structures: response.data.order or response.data
      const orderData = response.data.order || response.data;
      setOrder(orderData);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async () => {
    if (!order?.workflow?.installation) {
      return;
    }

    try {
      setIsDownloading(true);
      const response = await axios.get(`/api/orders/${order._id}/invoice`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${order.orderInfo?.orderId || params.orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const getStatusBadge = (workflow) => {
    if (!workflow) return <Badge variant="secondary">Unknown</Badge>;
    
    if (workflow.ledgerAdjusted) {
      return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
    } else if (workflow.invoiceGenerated) {
      return <Badge className="bg-purple-100 text-purple-800">Invoice Generated</Badge>;
    } else if (workflow.installation) {
      return <Badge className="bg-indigo-100 text-indigo-800">Installed</Badge>;
    } else if (workflow.dispatch) {
      return <Badge className="bg-blue-100 text-blue-800">Dispatched</Badge>;
    } else if (workflow.dispatchingAddressAdded) {
      return <Badge className="bg-cyan-100 text-cyan-800">Ready to Dispatch</Badge>;
    } else {
      return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Spinner />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Package className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Invoice Not Found</h2>
        <p className="text-muted-foreground">The invoice you're looking for doesn't exist.</p>
      </div>
    );
  }

  const fanTotal = (order.orderInfo?.qty || 0) * PRICE_PER_FAN;
  const scrapAmount = order.scrapAmount?.amount || order.orderInfo?.scrapAmount || 0;
  const invoiceTotal = fanTotal - scrapAmount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => router.back()}
              className="hidden sm:flex"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Order Invoice</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Prime Minister Youth Business & Agriculture Loan Scheme
              </p>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            {getStatusBadge(order.workflow)}
            {order.workflow?.installation && (
              <Button 
                onClick={handleDownloadInvoice} 
                disabled={isDownloading}
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                {isDownloading ? 'Downloading...' : 'Download PDF'}
              </Button>
            )}
          </div>
        </div>

        {/* Invoice Header Card */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <p className="text-blue-100 text-sm mb-1">Invoice Number</p>
                <p className="text-2xl font-bold">{order.orderInfo?.orderId || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="text-blue-100 text-sm mb-1">Issue Date</p>
                <p className="text-lg font-semibold">
                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Information */}
        <Card className="shadow-md">
          <CardHeader className="bg-gray-50">
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5 text-blue-600" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Full Name</p>
                  <p className="font-semibold text-gray-900">{order.applicant?.name || 'N/A'}</p>
                </div>
                {order.applicant?.fatherName && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Father's Name</p>
                    <p className="font-medium text-gray-700">{order.applicant.fatherName}</p>
                  </div>
                )}
                {order.applicant?.cnic && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                      <CreditCard className="h-3 w-3" /> CNIC
                    </p>
                    <p className="font-medium text-gray-700">{order.applicant.cnic}</p>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {order.applicant?.mobile && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                      <Phone className="h-3 w-3" /> Mobile Number
                    </p>
                    <p className="font-medium text-gray-700">{order.applicant.mobile}</p>
                  </div>
                )}
                {order.orderInfo?.consumerNo && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                      <Hash className="h-3 w-3" /> Consumer Number
                    </p>
                    <p className="font-medium text-gray-700">{order.orderInfo.consumerNo}</p>
                  </div>
                )}
                {order.applicant?.address && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> Address
                    </p>
                    <p className="font-medium text-gray-700">
                      {typeof order.applicant.address === 'string' 
                        ? order.applicant.address 
                        : `${order.applicant.address.address || ''}${order.applicant.address.city ? ', ' + order.applicant.address.city : ''}`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Details */}
        <Card className="shadow-md">
          <CardHeader className="bg-gray-50">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="h-5 w-5 text-blue-600" />
              Order Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Product</p>
                <p className="font-semibold text-gray-900">{order.orderInfo?.model || 'Designer Fan'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Color</p>
                <p className="font-medium text-gray-700">{order.orderInfo?.color || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Quantity</p>
                <p className="font-semibold text-gray-900 text-xl">{order.orderInfo?.qty || 0}</p>
              </div>
              {order.orderInfo?.electricityCompany && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                    <Building2 className="h-3 w-3" /> Electricity Company
                  </p>
                  <p className="font-medium text-gray-700">{order.orderInfo.electricityCompany}</p>
                </div>
              )}
              {order.orderInfo?.bankName && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Bank</p>
                  <p className="font-medium text-gray-700">{order.orderInfo.bankName}</p>
                </div>
              )}
              {order.account && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Account Manager</p>
                  <p className="font-medium text-gray-700">{order.account.name}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Dispatching Information */}
        {order.dispatchingAddress && (
          <Card className="shadow-md">
            <CardHeader className="bg-gray-50">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-blue-600" />
                Dispatch Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Delivery Address</p>
                  <p className="font-medium text-gray-700">
                    {typeof order.dispatchingAddress === 'string' 
                      ? order.dispatchingAddress 
                      : `${order.dispatchingAddress.address || ''}${order.dispatchingAddress.city ? ', ' + order.dispatchingAddress.city : ''}`}
                  </p>
                  {typeof order.dispatchingAddress === 'object' && order.dispatchingAddress.type && (
                    <p className="text-xs text-muted-foreground mt-1">Type: {order.dispatchingAddress.type}</p>
                  )}
                </div>
                {order.orderInfo?.dispatchDate && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Dispatch Date
                    </p>
                    <p className="font-medium text-gray-700">
                      {new Date(order.orderInfo.dispatchDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Installation Images */}
        {(order.oldFanImages?.length > 0 || order.newFanImages?.length > 0) && (
          <Card className="shadow-md">
            <CardHeader className="bg-gray-50">
              <CardTitle className="text-lg">Installation Documentation</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {order.oldFanImages?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm">Old Fans</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {order.oldFanImages.map((img, index) => (
                      <div key={index} className="relative h-32 sm:h-40 rounded-lg overflow-hidden border-2 border-gray-200 hover:border-blue-400 transition-colors">
                        <Image
                          src={img}
                          alt={`Old fan ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {order.newFanImages?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">New Fans</span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {order.newFanImages.map((img, index) => (
                      <div key={index} className="relative h-32 sm:h-40 rounded-lg overflow-hidden border-2 border-gray-200 hover:border-blue-400 transition-colors">
                        <Image
                          src={img}
                          alt={`New fan ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Financial Summary */}
        <Card className="shadow-lg border-2 border-blue-200">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="h-5 w-5 text-blue-600" />
              Financial Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-gray-600">Unit Price per Fan</span>
                <span className="font-semibold text-gray-900">₨{PRICE_PER_FAN.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-gray-600">Quantity</span>
                <span className="font-semibold text-gray-900">{order.orderInfo?.qty || 0} units</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-900">₨{fanTotal.toLocaleString()}</span>
              </div>
              {scrapAmount > 0 && (
                <div className="flex justify-between items-center py-3 border-b">
                  <span className="text-red-600">Scrap Adjustment</span>
                  <span className="font-semibold text-red-600">-₨{scrapAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-4 bg-blue-50 rounded-lg px-4 mt-4">
                <span className="text-lg font-bold text-gray-900">Total Amount</span>
                <span className="text-2xl font-bold text-blue-600">₨{invoiceTotal.toLocaleString()}</span>
              </div>
              
              {order.workflow?.scrapAmountRecorded && order.scrapScreenshot && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm font-semibold text-gray-700 mb-3">Scrap Payment Proof</p>
                  <div className="relative h-64 w-full rounded-lg overflow-hidden border-2 border-gray-200">
                    <Image
                      src={order.scrapScreenshot}
                      alt="Scrap payment screenshot"
                      fill
                      className="object-contain bg-gray-50"
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Workflow Progress */}
        <Card className="shadow-md">
          <CardHeader className="bg-gray-50">
            <CardTitle className="text-lg">Order Progress</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {[
                { key: 'dispatchingAddressAdded', label: 'Address Added' },
                { key: 'dispatch', label: 'Dispatched' },
                { key: 'installation', label: 'Installed' },
                { key: 'scrapAmountRecorded', label: 'Scrap Recorded' },
                { key: 'invoiceGenerated', label: 'Invoice Generated' },
                { key: 'invoiceAdjusted', label: 'Invoice Adjusted' },
                { key: 'scrapAdjusted', label: 'Scrap Adjusted' },
                { key: 'ledgerAdjusted', label: 'Completed' },
              ].map((step) => (
                <div key={step.key} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <div
                    className={`h-4 w-4 rounded-full flex-shrink-0 ${
                      order.workflow?.[step.key] ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                  <span className="text-xs sm:text-sm text-gray-700">{step.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground py-6">
          <p>Prime Minister Youth Business & Agriculture Loan Scheme</p>
          <p className="mt-1">For queries, please contact your account manager</p>
        </div>
      </div>
    </div>
  );
}
