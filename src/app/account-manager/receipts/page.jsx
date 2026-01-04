'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { Upload, Receipt, Image as ImageIcon, X, Eye, Search, FileText, Home } from 'lucide-react';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import Image from 'next/image';

export default function ReceiptsPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [receiptFiles, setReceiptFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
      return;
    }

    if (isLoaded && user) {
      const role = user.publicMetadata?.role;
      if (role !== 'accounts_manager') {
        toast.error('Access denied - Accounts Manager only');
        router.push('/');
        return;
      }
      fetchOrders();
    }
  }, [isLoaded, user, router]);

  const filterOrders = () => {
    if (!searchQuery) {
      setFilteredOrders(orders);
      return;
    }

    const filtered = orders.filter(order => {
      const orderId = order.orderInfo?.orderId || '';
      const customerName = order.applicant?.name || '';
      return (
        orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customerName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
    setFilteredOrders(filtered);
  };

  useEffect(() => {
    filterOrders();
  }, [orders, searchQuery]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/orders');
      // Get only orders that have invoices generated
      const ordersWithInvoices = (response.data.orders || []).filter(
        order => order.workflow.invoiceGenerated
      );
      setOrders(ordersWithInvoices);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setReceiptFiles(files);
    
    // Generate preview URLs
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handleRemoveFile = (index) => {
    const newFiles = receiptFiles.filter((_, i) => i !== index);
    const newUrls = previewUrls.filter((_, i) => i !== index);
    
    // Revoke the removed URL
    URL.revokeObjectURL(previewUrls[index]);
    
    setReceiptFiles(newFiles);
    setPreviewUrls(newUrls);
  };

  const handleUploadReceipt = async () => {
    if (receiptFiles.length === 0) {
      toast.error('Please select at least one receipt image');
      return;
    }

    try {
      setUploading(true);
      
      // Convert files to base64 for Cloudinary upload
      const base64Promises = receiptFiles.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      const base64Images = await Promise.all(base64Promises);

      // Upload to Cloudinary via API route
      const response = await axios.post('/api/orders/upload-payment-receipt', {
        orderId: selectedOrder._id,
        receiptImages: base64Images
      });

      toast.success('Payment receipts uploaded to Cloudinary successfully');
      setShowUploadDialog(false);
      setSelectedOrder(null);
      setReceiptFiles([]);
      previewUrls.forEach(url => URL.revokeObjectURL(url));
      setPreviewUrls([]);
      fetchOrders();
    } catch (error) {
      console.error('Failed to upload receipt:', error);
      toast.error(error.response?.data?.error || 'Failed to upload receipt');
    } finally {
      setUploading(false);
    }
  };

  const handleViewOrder = (order) => {
    router.push(`/view-invoice/${order._id}`);
  };

  if (!isLoaded || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  const ordersWithReceipts = orders.filter(o => o.paymentReceipts?.length > 0).length;
  const ordersPendingReceipts = orders.filter(o => !o.paymentReceipts || o.paymentReceipts.length === 0).length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/account-manager">
              <Home className="h-4 w-4" />
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Receipts</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Payment Receipts</h1>
        <p className="text-muted-foreground">Upload and manage payment receipts for orders</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Receipts</CardTitle>
            <FileText className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{ordersWithReceipts}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Receipts</CardTitle>
            <FileText className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{ordersPendingReceipts}</div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Orders</CardTitle>
              <CardDescription>Upload payment receipts for completed orders</CardDescription>
            </div>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search orders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No orders found</h3>
              <p className="text-sm text-muted-foreground mt-2">
                {searchQuery ? 'Try adjusting your search query' : 'Orders with invoices will appear here'}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Receipts</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => {
                    const fanTotal = (order.orderInfo?.qty || 0) * 11395;
                    const scrapAmount = order.scrapAmount?.amount || order.orderInfo?.scrapAmount || 0;
                    const invoiceTotal = fanTotal - scrapAmount;

                    return (
                      <TableRow key={order._id}>
                        <TableCell className="font-medium">
                          {order.orderInfo.orderId}
                        </TableCell>
                        <TableCell>{order.applicant.name}</TableCell>
                        <TableCell className="font-semibold">
                          ₨{invoiceTotal.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {order.paymentReceipts?.length > 0 ? (
                            <Badge className="bg-green-100 text-green-800">
                              Receipt Added
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-orange-50 text-orange-800">
                              Pending Receipt
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {order.paymentReceipts?.length > 0 ? (
                            <span className="text-sm text-muted-foreground">
                              {order.paymentReceipts.length} file(s)
                            </span>
                          ) : (
                            <span className="text-sm text-muted-foreground">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewOrder(order)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedOrder(order);
                                setShowUploadDialog(true);
                              }}
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              {order.paymentReceipts?.length > 0 ? 'Update' : 'Upload'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Payment Receipt</DialogTitle>
            <DialogDescription>
              Upload payment receipt images for order {selectedOrder?.orderInfo?.orderId}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedOrder?.paymentReceipts?.length > 0 && (
              <div className="space-y-2">
                <Label>Current Receipts</Label>
                <div className="grid grid-cols-3 gap-4">
                  {selectedOrder.paymentReceipts.map((receipt, index) => (
                    <div key={index} className="relative h-32 rounded-lg overflow-hidden border">
                      <Image
                        src={receipt}
                        alt={`Current receipt ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="receipt">Select Receipt Images</Label>
              <Input
                id="receipt"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                disabled={uploading}
              />
              <p className="text-xs text-muted-foreground">
                You can select multiple images. Supported formats: JPG, PNG, WebP
              </p>
            </div>

            {previewUrls.length > 0 && (
              <div className="space-y-2">
                <Label>Preview</Label>
                <div className="grid grid-cols-3 gap-4">
                  {previewUrls.map((url, index) => (
                    <div key={index} className="relative h-32 rounded-lg overflow-hidden border group">
                      <Image
                        src={url}
                        alt={`Receipt preview ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                      <button
                        onClick={() => handleRemoveFile(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        disabled={uploading}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowUploadDialog(false);
                  setSelectedOrder(null);
                  setReceiptFiles([]);
                  previewUrls.forEach(url => URL.revokeObjectURL(url));
                  setPreviewUrls([]);
                }}
                disabled={uploading}
              >
                Cancel
              </Button>
              <Button onClick={handleUploadReceipt} disabled={uploading || receiptFiles.length === 0}>
                {uploading ? (
                  <>
                    <Spinner className="mr-2" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Receipt
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

