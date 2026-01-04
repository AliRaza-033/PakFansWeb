'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Printer, Download, X } from 'lucide-react';

export default function OrderInvoiceView({ open, onClose, order }) {
  const [isLoading, setIsLoading] = useState(false);

  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`/api/orders/${order._id}/generate-pdf`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `delivery-note-${order.orderInfo.orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error('Failed to download PDF:', error);
      toast.error('Failed to download PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = () => {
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto print:max-w-full">
        <DialogHeader className="print:hidden">
          <div className="flex items-center justify-between">
            <DialogTitle>Order Delivery Note</DialogTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              <Button size="sm" variant="outline" onClick={handleDownloadPDF} disabled={isLoading}>
                <Download className="h-4 w-4 mr-2" />
                {isLoading ? 'Generating...' : 'Download PDF'}
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Invoice Content */}
        <div className="space-y-6 p-6 bg-white text-black print:p-0">
          {/* Header */}
          <div className="text-center border-b-2 border-black pb-4">
            <h1 className="text-2xl font-bold">Delivery Note</h1>
          </div>

          {/* Applicant Details */}
          <div className="border-2 border-black">
            <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
              <h2 className="font-bold">Applicant Details</h2>
            </div>
            <div className="grid grid-cols-2 gap-4 p-4">
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">Name:</span>
                  <span className="col-span-2">{order.applicant.name}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">Email:</span>
                  <span className="col-span-2">{order.applicant.email || 'N/A'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">Address:</span>
                  <span className="col-span-2">{order.applicant.address || 'N/A'}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">Father's Name:</span>
                  <span className="col-span-2">{order.applicant.fatherName || 'N/A'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">Mobile:</span>
                  <span className="col-span-2">{order.applicant.mobile || 'N/A'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">CNIC:</span>
                  <span className="col-span-2">{order.applicant.cnic || 'N/A'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="font-semibold">City:</span>
                  <span className="col-span-2">{order.applicant.city || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bank Details */}
          {order.bankDetails && (
            <div className="border-2 border-black">
              <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
                <h2 className="font-bold">Bank Details</h2>
              </div>
              <div className="grid grid-cols-3 gap-4 p-4">
                <div>
                  <span className="font-semibold">Bank Name:</span>
                  <p>{order.bankDetails.bankName || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold">District ID:</span>
                  <p>{order.bankDetails.districtId || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold">Tehsil ID:</span>
                  <p>{order.bankDetails.tehsilId || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Order Info */}
          <div className="border-2 border-black">
            <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
              <h2 className="font-bold">Order Info</h2>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <span className="font-semibold">Order ID:</span>
                  <p className="font-mono">{order.orderInfo.orderId}</p>
                </div>
                <div>
                  <span className="font-semibold">Status:</span>
                  <div className="print:hidden">{getStatusBadge()}</div>
                  <p className="hidden print:block">{order.workflow.invoiceGenerated ? 'Completed' : 'Processing'}</p>
                </div>
                <div>
                  <span className="font-semibold">Consumer No:</span>
                  <p>{order.orderInfo.consumerNo}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <span className="font-semibold">Electricity Company:</span>
                  <p>{order.orderInfo.electricityCompany || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold">Vendor:</span>
                  <p>{order.accountCode || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold">Model:</span>
                  <p>{order.orderInfo.model}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <span className="font-semibold">Fan Model Color:</span>
                  <p>{order.orderInfo.color || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-semibold">Quantity:</span>
                  <p>{order.orderInfo.qty}</p>
                </div>
                <div>
                  <span className="font-semibold">City:</span>
                  <p>{order.applicant.city || 'N/A'}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <span className="font-semibold">Installation Charges:</span>
                  <p className="text-lg font-bold">Rs. {order.installationCharges || '1000'}</p>
                </div>
                <div>
                  <span className="font-semibold">Total Price:</span>
                  <p className="text-lg font-bold">Rs. {(order.orderInfo.totalPrice || 0).toLocaleString()}</p>
                </div>
                {order.scrapAmount && (
                  <div>
                    <span className="font-semibold">Scrap Amount:</span>
                    <p className="text-lg font-bold">Rs. {order.scrapAmount.toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dispatching Address */}
          {order.workflow.dispatchingAddressAdded && order.dispatchingAddress && (
            <div className="border-2 border-black">
              <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
                <h2 className="font-bold">Dispatching Address</h2>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <span className="font-semibold">Type:</span>
                    <p>{order.dispatchingAddress.type}</p>
                  </div>
                  <div>
                    <span className="font-semibold">City:</span>
                    <p>{order.dispatchingAddress.city}</p>
                  </div>
                  <div className="col-span-3">
                    <span className="font-semibold">Address:</span>
                    <p>{order.dispatchingAddress.address}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Dispatch Details */}
          {order.workflow.dispatch && order.dispatchDetails && (
            <div className="border-2 border-black">
              <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
                <h2 className="font-bold">Dispatch Details</h2>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <span className="font-semibold">Account DC:</span>
                    <p>{order.dispatchDetails.accountDC}</p>
                  </div>
                  <div>
                    <span className="font-semibold">Mode:</span>
                    <p>{order.dispatchDetails.mode}</p>
                  </div>
                  <div>
                    <span className="font-semibold">Dispatch Cost:</span>
                    <p>Rs. {order.dispatchDetails.dispatchCost || 0}</p>
                  </div>
                  <div>
                    <span className="font-semibold">Reference:</span>
                    <p>{order.dispatchDetails.ref || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Existing Old Fans & Installation Images */}
          {order.workflow.installation && order.installationImages && (
            <div className="border-2 border-black">
              <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
                <h2 className="font-bold">Installation Images</h2>
              </div>
              <div className="p-4 space-y-4">
                {/* Old Fan Images */}
                {order.installationImages.oldFan && order.installationImages.oldFan.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Old Fan Images:</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {order.installationImages.oldFan.map((image, index) => (
                        <div key={index} className="border rounded-lg overflow-hidden">
                          <Image
                            src={image}
                            alt={`Old fan ${index + 1}`}
                            width={300}
                            height={200}
                            className="w-full h-48 object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Fan Images */}
                {order.installationImages.newFan && order.installationImages.newFan.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">New Fan Images:</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {order.installationImages.newFan.map((image, index) => (
                        <div key={index} className="border rounded-lg overflow-hidden">
                          <Image
                            src={image}
                            alt={`New fan ${index + 1}`}
                            width={300}
                            height={200}
                            className="w-full h-48 object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scrap Screenshot */}
          {order.workflow.scrapAmountRecorded && order.scrapScreenshot && (
            <div className="border-2 border-black">
              <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
                <h2 className="font-bold">Scrap Payment Screenshot</h2>
              </div>
              <div className="p-4">
                <Image
                  src={order.scrapScreenshot}
                  alt="Scrap payment screenshot"
                  width={400}
                  height={300}
                  className="rounded-lg"
                />
              </div>
            </div>
          )}

          {/* Invoice Details */}
          {order.workflow.invoiceGenerated && order.invoice && (
            <div className="border-2 border-black">
              <div className="bg-gray-100 px-4 py-2 border-b-2 border-black">
                <h2 className="font-bold">Invoice Details</h2>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <span className="font-semibold">Invoice ID:</span>
                    <p className="font-mono">{order.invoice.invoiceId}</p>
                  </div>
                  <div>
                    <span className="font-semibold">Invoice Amount:</span>
                    <p className="text-lg font-bold">Rs. {(order.invoice.invoiceAmount || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="font-semibold">Payment Status:</span>
                    <Badge variant={order.invoice.invoicePaymentStatus === 'completed' ? 'default' : 'outline'}>
                      {order.invoice.invoicePaymentStatus}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
