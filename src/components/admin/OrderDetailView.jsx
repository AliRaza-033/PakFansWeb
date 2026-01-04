'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { User, MapPin, Package, Truck, Wrench, DollarSign, FileText, Clock } from 'lucide-react';

export default function OrderDetailView({ open, onClose, order }) {
  if (!order) return null;

  // Debug logging
  console.log('OrderDetailView - Order data:', {
    orderId: order.orderInfo?.orderId,
    hasWorkflow: !!order.workflow,
    isInstalled: order.workflow?.installation,
    installationImages: order.installationImages,
    oldFanCount: order.installationImages?.oldFan?.length || 0,
    newFanCount: order.installationImages?.newFan?.length || 0
  });

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[1600px] w-[98vw] max-h-[95vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Order Details - {order.orderInfo.orderId}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[calc(95vh-120px)] pr-4">
          <div className="space-y-6">
            
            {/* Created By Section */}
            {order.createdBy && (
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <User className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold text-lg">Order Created By</h3>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Email:</span>{' '}
                    <span className="font-medium">{order.createdBy.email}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Role:</span>{' '}
                    <span className="font-medium capitalize">{order.createdBy.role}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created At:</span>{' '}
                    <span className="font-medium">{formatDate(order.createdAt)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Applicant Details */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <User className="h-5 w-5" />
                Applicant Details
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>{' '}
                  <span className="font-medium">{order.applicant.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Father&apos;s Name:</span>{' '}
                  <span className="font-medium">{order.applicant.fatherName || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Mobile:</span>{' '}
                  <span className="font-medium">{order.applicant.mobile || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">CNIC:</span>{' '}
                  <span className="font-medium">{order.applicant.cnic || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>{' '}
                  <span className="font-medium">{order.applicant.email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">City:</span>{' '}
                  <span className="font-medium">{order.applicant.city || 'N/A'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Address:</span>{' '}
                  <span className="font-medium">{order.applicant.address || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Bank Details */}
            {order.bankDetails && (
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-3">Bank Details</h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Bank Name:</span>{' '}
                    <span className="font-medium">{order.bankDetails.bankName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">District ID:</span>{' '}
                    <span className="font-medium">{order.bankDetails.districtId || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tehsil ID:</span>{' '}
                    <span className="font-medium">{order.bankDetails.tehsilId || 'N/A'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Order Info */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Information
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Order ID:</span>{' '}
                  <span className="font-medium font-mono">{order.orderInfo.orderId}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Consumer No:</span>{' '}
                  <span className="font-medium">{order.orderInfo.consumerNo}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Company:</span>{' '}
                  <span className="font-medium">{order.orderInfo.electricityCompany || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Model:</span>{' '}
                  <span className="font-medium">{order.orderInfo.model || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Color:</span>{' '}
                  <span className="font-medium">{order.orderInfo.color || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Quantity:</span>{' '}
                  <span className="font-medium">{order.orderInfo.qty}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Installation Charges:</span>{' '}
                  <span className="font-medium">Rs. {order.orderInfo.installationCharges || 0}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Total Price:</span>{' '}
                  <span className="font-semibold">Rs. {(order.orderInfo.totalPrice || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Dispatching Address */}
            {order.workflow.dispatchingAddressAdded && order.dispatchingAddress && (
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-green-600" />
                    Dispatching Address
                  </h3>
                  <Badge className="bg-green-600">Added</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-muted-foreground">Type:</span>{' '}
                    <span className="font-medium">{order.dispatchingAddress.type || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">City:</span>{' '}
                    <span className="font-medium">{order.dispatchingAddress.city || 'N/A'}</span>
                  </div>
                  <div className="col-span-1"></div>
                  <div className="col-span-3">
                    <span className="text-muted-foreground">Address:</span>{' '}
                    <span className="font-medium">{order.dispatchingAddress.address || 'N/A'}</span>
                  </div>
                </div>
                {order.addressAddedBy && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <div>
                        <span className="font-medium">Added by:</span> {order.addressAddedBy.email} ({order.addressAddedBy.role})
                      </div>
                      <div>
                        <span className="font-medium">At:</span> {formatDate(order.addressAddedBy.addedAt)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Dispatch Details */}
            {order.workflow.dispatch && order.dispatchDetails && (
              <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Truck className="h-5 w-5 text-orange-600" />
                    Dispatch Details
                  </h3>
                  <Badge className="bg-orange-600">Dispatched</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-muted-foreground">Account DC:</span>{' '}
                    <span className="font-medium">{order.dispatchDetails.accountDC || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Mode:</span>{' '}
                    <span className="font-medium">{order.dispatchDetails.mode || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Cost:</span>{' '}
                    <span className="font-medium">Rs. {order.dispatchDetails.dispatchCost || 0}</span>
                  </div>
                  <div className="col-span-3">
                    <span className="text-muted-foreground">Reference:</span>{' '}
                    <span className="font-medium">{order.dispatchDetails.ref || 'N/A'}</span>
                  </div>
                </div>
                {order.dispatchedBy && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <div>
                        <span className="font-medium">Dispatched by:</span> {order.dispatchedBy.email} ({order.dispatchedBy.role})
                      </div>
                      <div>
                        <span className="font-medium">At:</span> {formatDate(order.dispatchedBy.dispatchedAt)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Installation Images */}
            {(order.workflow?.installation || order.installationImages?.oldFan?.length > 0 || order.installationImages?.newFan?.length > 0) && (
              <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Wrench className="h-5 w-5 text-purple-600" />
                    Installation Images
                  </h3>
                  {order.workflow?.installation && <Badge className="bg-purple-600">Installed</Badge>}
                </div>

                {/* Old Fan Images */}
                {(order.installationImages?.oldFan?.length > 0 || order.oldFanImages?.length > 0) && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2 text-purple-700 dark:text-purple-300">
                      Old Fan Images ({(order.installationImages?.oldFan || order.oldFanImages || []).length})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {(order.installationImages?.oldFan || order.oldFanImages || []).map((img, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border-2 border-purple-200 dark:border-purple-700 shadow-sm hover:shadow-md transition-shadow">
                          <Image
                            src={img}
                            alt={`Old fan ${idx + 1}`}
                            fill
                            unoptimized
                            className="object-cover hover:scale-105 transition-transform"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Fan Images */}
                {(order.installationImages?.newFan?.length > 0 || order.newFanImages?.length > 0) && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-purple-700 dark:text-purple-300">
                      New Fan Images ({(order.installationImages?.newFan || order.newFanImages || []).length})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {(order.installationImages?.newFan || order.newFanImages || []).map((img, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border-2 border-purple-200 dark:border-purple-700 shadow-sm hover:shadow-md transition-shadow">
                          <Image
                            src={img}
                            alt={`New fan ${idx + 1}`}
                            fill
                            unoptimized
                            className="object-cover hover:scale-105 transition-transform"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {order.installedBy && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <div>
                        <span className="font-medium">Installed by:</span> {order.installedBy.email} ({order.installedBy.role})
                      </div>
                      <div>
                        <span className="font-medium">At:</span> {formatDate(order.installedBy.installedAt)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Scrap Amount */}
            {(order.workflow?.scrapProcessed || order.scrapAmount?.amount) && (
              <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-yellow-600" />
                    Scrap Amount
                  </h3>
                  {order.workflow?.scrapProcessed && <Badge className="bg-yellow-600">Recorded</Badge>}
                </div>
                <div className="mb-3">
                  <span className="text-muted-foreground">Amount:</span>{' '}
                  <span className="font-semibold text-lg">Rs. {(order.scrapAmount?.amount || 0).toLocaleString()}</span>
                </div>
                {order.scrapAmount?.screenshot && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-yellow-700 dark:text-yellow-300">Payment Proof Screenshot:</h4>
                    <div className="relative w-full max-w-2xl rounded-lg overflow-hidden border-2 border-yellow-200 dark:border-yellow-700 shadow-lg">
                      <Image
                        src={order.scrapAmount.screenshot}
                        alt="Scrap payment proof"
                        width={800}
                        unoptimized
                        height={600}
                        className="object-contain bg-white w-full h-auto"
                      />
                    </div>
                  </div>
                )}
                {order.scrapProcessedBy && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <div>
                        <span className="font-medium">Processed by:</span> {order.scrapProcessedBy.email} ({order.scrapProcessedBy.role})
                      </div>
                      <div>
                        <span className="font-medium">At:</span> {formatDate(order.scrapProcessedBy.processedAt)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Invoice Details */}
            {order.workflow.invoiceGenerated && order.invoice && (
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    Invoice Details
                  </h3>
                  <Badge className="bg-blue-600">Generated</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-muted-foreground">Invoice ID:</span>{' '}
                    <span className="font-medium font-mono">{order.invoice.invoiceId || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Amount:</span>{' '}
                    <span className="font-medium">Rs. {(order.invoice.invoiceAmount || 0).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Payment Status:</span>{' '}
                    <Badge variant={order.invoice.invoicePaymentStatus === 'completed' ? 'default' : 'secondary'}>
                      {order.invoice.invoicePaymentStatus || 'pending'}
                    </Badge>
                  </div>
                </div>
                {order.invoiceGeneratedBy && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <div>
                        <span className="font-medium">Generated by:</span> {order.invoiceGeneratedBy.email} ({order.invoiceGeneratedBy.role})
                      </div>
                      <div>
                        <span className="font-medium">At:</span> {formatDate(order.invoiceGeneratedBy.generatedAt)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Payment Receipts */}
            {order.paymentReceipts && order.paymentReceipts.length > 0 && (
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    Payment Receipts
                  </h3>
                  <Badge className="bg-green-600">{order.paymentReceipts.length} Uploaded</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {order.paymentReceipts.map((receipt, index) => (
                    <div key={index} className="border border-green-200 dark:border-green-700 rounded-lg p-2 bg-white dark:bg-gray-900">
                      <p className="text-xs text-muted-foreground mb-2 font-medium">Receipt {index + 1}</p>
                      <Image
                        src={receipt}
                        alt={`Payment receipt ${index + 1}`}
                        width={800}
                        height={600}
                        unoptimized
                        className="object-contain bg-white w-full h-auto rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
