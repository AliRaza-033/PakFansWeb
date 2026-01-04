'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { 
  Search, 
  MapPin, 
  Truck, 
  Wrench, 
  FileText, 
  DollarSign,
  Plus,
  Eye,
  Trash2
} from 'lucide-react';

// Import all dialog components
import AddOrderDialog from '@/components/orders/AddOrderDialog';
import DispatchingAddressDialog from '@/components/orders/DispatchingAddressDialog';
import DispatchOrderDialog from '@/components/orders/DispatchOrderDialog';
import InstallationDialog from '@/components/orders/InstallationDialog';
import ScrapAmountDialog from '@/components/orders/ScrapAmountDialog';
import InvoiceDialog from '@/components/admin/InvoiceDialog';
import OrderDetailSheet from '@/components/admin/OrderDetailSheet';
import OrderInvoiceView from '@/components/admin/OrderInvoiceView';
import OrderDetailView from '@/components/admin/OrderDetailView';


export default function AdminOrdersManagement() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAddressDialog, setShowAddressDialog] = useState(false);
  const [showDispatchDialog, setShowDispatchDialog] = useState(false);
  const [showInstallationDialog, setShowInstallationDialog] = useState(false);
  const [showScrapDialog, setShowScrapDialog] = useState(false);
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [showDetailSheet, setShowDetailSheet] = useState(false);
  const [showInvoiceView, setShowInvoiceView] = useState(false);
  const [showDetailView, setShowDetailView] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, searchTerm]);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/orders');
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  };

  const filterOrders = useCallback(() => {
    if (!searchTerm) {
      setFilteredOrders(orders);
      return;
    }

    const query = searchTerm.toLowerCase();
    const filtered = orders.filter(order => 
      order.orderInfo.orderId.toLowerCase().includes(query) ||
      order.applicant.name.toLowerCase().includes(query) ||
      order.orderInfo.consumerNo.toLowerCase().includes(query) ||
      order.applicant.mobile?.toLowerCase().includes(query)
    );
    setFilteredOrders(filtered);
  }, [orders, searchTerm]);

  const getStatusBadge = (order) => {
    if (order.workflow.invoiceGenerated) {
      return <Badge className="bg-green-600">Completed</Badge>;
    } else if (order.workflow.scrapProcessed) {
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

  const handleAddAddress = (order) => {
    setSelectedOrder(order);
    setShowAddressDialog(true);
  };

  const handleDispatch = (order) => {
    setSelectedOrder(order);
    setShowDispatchDialog(true);
  };

  const handleInstallation = (order) => {
    console.log('Opening Installation Dialog with order:', {
      orderId: order.orderInfo.orderId,
      hasWorkflowInstallation: order.workflow?.installation,
      installationImages: order.installationImages,
      oldFanCount: order.installationImages?.oldFan?.length || 0,
      newFanCount: order.installationImages?.newFan?.length || 0
    });
    setSelectedOrder(order);
    setShowInstallationDialog(true);
  };

  const handleScrap = (order) => {
    setSelectedOrder(order);
    setShowScrapDialog(true);
  };

  const handleInvoice = (order) => {
    router.push(`/invoices/${order._id}`);
  };

  const viewInvoice = (order) => {
    router.push(`/invoices/${order._id}`);
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailSheet(true);
  };

  const handleViewInvoice = (order) => {
    setSelectedOrder(order);
    setShowInvoiceView(true);
  };

  const handleViewFullDetails = (order) => {
    setSelectedOrder(order);
    setShowDetailView(true);
  };

  const handleDeleteOrder = (order) => {
    setOrderToDelete(order);
  };

  const confirmDelete = async () => {
    if (!orderToDelete) return;

    try {
      await axios.delete(`/api/admin/orders/${orderToDelete._id}`);
      toast.success('Order deleted successfully');
      setOrderToDelete(null);
      fetchOrders();
    } catch (error) {
      console.error('Failed to delete order:', error);
      toast.error('Failed to delete order');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      
      {/* Header with Add Order Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Orders Management</h2>
          <p className="text-sm text-muted-foreground">Track and manage all orders</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Order
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Orders</CardTitle>
            <Badge variant="outline" className="text-sm">
              {filteredOrders.length} Orders
            </Badge>
          </div>
          {/* Search */}
          <div className="flex items-center gap-2 mt-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by Order ID, Name, Consumer No, Mobile..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <div className="bg-primary text-primary-foreground p-4 min-w-[800px]">
            <div className="grid grid-cols-11 gap-2 font-semibold text-xs">
              <div className="col-span-1">ORDER ID</div>
              <div className="col-span-2">APPLICANT</div>
              <div className="col-span-1">INVOICE</div>
              <div className="col-span-2">CREATED BY</div>
              <div className="col-span-1">STATUS</div>
              <div className="col-span-4">ACTIONS</div>
            </div>
          </div>

          <CardContent className="p-0 min-w-[800px]">
          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No orders found
            </div>
          ) : (
            <div className="divide-y">
              {filteredOrders.map((order) => (
                <div
                  key={order._id}
                  className="grid grid-cols-11 gap-2 p-3 items-center hover:bg-muted/50 transition-colors"
                >
                  <div className="col-span-1">
                    <button
                      onClick={() => handleViewDetails(order)}
                      className="text-blue-600 hover:underline font-mono text-xs cursor-pointer"
                    >
                      {order.orderInfo.orderId}
                    </button>
                  </div>
                  <div className="col-span-2 font-medium text-sm truncate">
                    {order.applicant.name}
                  </div>
                  <div className="col-span-1">
                    {order.invoice?.invoicePaymentStatus ? (
                      <Badge 
                        variant={order.invoice.invoicePaymentStatus === 'completed' ? 'default' : 'secondary'}
                        className={order.invoice.invoicePaymentStatus === 'completed' ? 'bg-green-600 text-[10px] px-2 py-0.5' : 'bg-amber-600 text-[10px] px-2 py-0.5'}
                      >
                        {order.invoice.invoicePaymentStatus === 'completed' ? 'Paid' : 'Pending'}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] px-2 py-0.5">N/A</Badge>
                    )}
                  </div>
                  <div className="col-span-2 text-xs">
                    {order.createdBy?.email ? (
                      <div>
                        <div className="truncate font-medium max-w-[140px]" title={order.createdBy.email}>{order.createdBy.email}</div>
                        <div className="text-[10px] text-muted-foreground capitalize">{order.createdBy.role || 'User'}</div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </div>
                  <div className="col-span-1">
                    {getStatusBadge(order)}
                  </div>
                  <div className="col-span-4 flex flex-wrap gap-1">
                    {/* View Full Details Button */}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleViewFullDetails(order)}
                      className="flex items-center gap-1 text-xs h-7 px-2"
                      title="View Full Details"
                    >
                      <FileText className="h-3 w-3" />
                      <span className="hidden lg:inline">Details</span>
                    </Button>

                    {/* Address Button */}
                    <Button
                      size="sm"
                      variant={order.workflow.dispatchingAddressAdded ? "default" : "outline"}
                      onClick={() => handleAddAddress(order)}
                      className="flex items-center gap-1 text-xs h-7 px-2"
                      title={order.workflow.dispatchingAddressAdded ? "Edit Address" : "Add Address"}
                    >
                      <MapPin className="h-3 w-3" />
                      {order.workflow.dispatchingAddressAdded ? <span className="hidden sm:inline">Edit</span> : <span className="hidden sm:inline">Add</span>}
                    </Button>

                    {/* Dispatch Button */}
                    <Button
                      size="sm"
                      variant={order.workflow.dispatch ? "default" : "outline"}
                      onClick={() => handleDispatch(order)}
                      className="flex items-center gap-1 text-xs h-7 px-2"
                      disabled={!order.workflow.dispatchingAddressAdded}
                      title={order.workflow.dispatch ? "Edit Dispatch" : "Dispatch Order"}
                    >
                      <Truck className="h-3 w-3" />
                      {order.workflow.dispatch ? <span className="hidden sm:inline">Edit</span> : <span className="hidden sm:inline">Add</span>}
                    </Button>

                    {/* Install Button */}
                    <Button
                      size="sm"
                      variant={order.workflow.installation ? "default" : "outline"}
                      onClick={() => handleInstallation(order)}
                      className="flex items-center gap-1 text-xs h-7 px-2"
                      disabled={!order.workflow.dispatch}
                      title={order.workflow.installation ? "Edit Installation" : "Mark Installed"}
                    >
                      <Wrench className="h-3 w-3" />
                      {order.workflow.installation ? <span className="hidden sm:inline">Edit</span> : <span className="hidden sm:inline">Add</span>}
                    </Button>

                    {/* Scrap Button */}
                    <Button
                      size="sm"
                      variant={order.workflow.scrapProcessed ? "default" : "outline"}
                      onClick={() => handleScrap(order)}
                      className="flex items-center gap-1 text-xs h-7 px-2"
                      disabled={!order.workflow.installation}
                      title={order.workflow.scrapProcessed ? "Edit Scrap" : "Add Scrap"}
                    >
                      <DollarSign className="h-3 w-3" />
                      {order.workflow.scrapProcessed ? <span className="hidden sm:inline">Edit</span> : <span className="hidden sm:inline">Add</span>}
                    </Button>

                    {/* Invoice Button */}
                    {order.workflow.invoiceGenerated ? (
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => viewInvoice(order)}
                        className="flex items-center gap-1 text-xs h-7 px-2"
                        title="View/Edit Invoice"
                      >
                        <Eye className="h-3 w-3" />
                        <span className="hidden sm:inline">View</span>
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleInvoice(order)}
                        className="flex items-center gap-1 text-xs h-7 px-2"
                        disabled={!order.workflow.scrapProcessed}
                        title="Generate Invoice"
                      >
                        <FileText className="h-3 w-3" />
                        <span className="hidden sm:inline">Invoice</span>
                      </Button>
                    )}

                    {/* Delete Button */}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteOrder(order)}
                      className="flex items-center gap-1 text-xs h-7 px-2 ml-auto"
                      title="Delete Order"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span className="hidden sm:inline">Delete</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        </div>
      </Card>

      {/* Dialogs */}
      <AddOrderDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSuccess={fetchOrders}
      />

      <DispatchingAddressDialog
        open={showAddressDialog}
        onClose={() => setShowAddressDialog(false)}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      <DispatchOrderDialog
        open={showDispatchDialog}
        onClose={() => setShowDispatchDialog(false)}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      <InstallationDialog
        open={showInstallationDialog}
        onClose={() => setShowInstallationDialog(false)}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      <ScrapAmountDialog
        open={showScrapDialog}
        onClose={() => setShowScrapDialog(false)}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      <InvoiceDialog
        open={showInvoiceDialog}
        onClose={() => setShowInvoiceDialog(false)}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      <OrderDetailSheet
        open={showDetailSheet}
        onClose={() => setShowDetailSheet(false)}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      <OrderInvoiceView
        open={showInvoiceView}
        onClose={() => setShowInvoiceView(false)}
        order={selectedOrder}
      />

      <OrderDetailView
        open={showDetailView}
        onClose={() => setShowDetailView(false)}
        order={selectedOrder}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!orderToDelete} onOpenChange={() => setOrderToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete order <span className="font-mono font-semibold">{orderToDelete?.orderInfo?.orderId}</span>.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
