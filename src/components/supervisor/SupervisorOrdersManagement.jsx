'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { Search, MapPin, Truck, Wrench, DollarSign } from 'lucide-react';

// Import dialog components
import DispatchingAddressDialog from '@/components/orders/DispatchingAddressDialog';
import DispatchOrderDialog from '@/components/orders/DispatchOrderDialog';
import InstallationDialog from '@/components/orders/InstallationDialog';
import ScrapAmountDialog from '@/components/orders/ScrapAmountDialog';

export default function SupervisorOrdersManagement() {
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Dialog states
  const [showAddressDialog, setShowAddressDialog] = useState(false);
  const [showDispatchDialog, setShowDispatchDialog] = useState(false);
  const [showInstallationDialog, setShowInstallationDialog] = useState(false);
  const [showScrapDialog, setShowScrapDialog] = useState(false);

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
    setSelectedOrder(order);
    setShowInstallationDialog(true);
  };

  const handleScrap = (order) => {
    setSelectedOrder(order);
    setShowScrapDialog(true);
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Dispatch & Installation</h2>
          <p className="text-sm text-muted-foreground">Manage order dispatch and installations</p>
        </div>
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
          <div className="bg-primary text-primary-foreground p-4 min-w-[900px]">
            <div className="grid grid-cols-9 gap-2 font-semibold text-xs">
              <div className="col-span-1">ORDER ID</div>
              <div className="col-span-2">CUSTOMER</div>
              <div className="col-span-1">CONSUMER NO</div>
              <div className="col-span-1">QTY</div>
              <div className="col-span-1">STATUS</div>
              <div className="col-span-3">ACTIONS</div>
            </div>
          </div>

          <CardContent className="p-0 min-w-[900px]">
            {filteredOrders.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No orders found
              </div>
            ) : (
              <div className="divide-y">
                {filteredOrders.map((order) => (
                  <div
                    key={order._id}
                    className="grid grid-cols-9 gap-2 p-3 items-center hover:bg-muted/50 transition-colors"
                  >
                    <div className="col-span-1">
                      <span className="text-blue-600 font-mono text-xs font-medium">
                        {order.orderInfo.orderId}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <div className="font-medium text-sm truncate">{order.applicant.name}</div>
                      <div className="text-xs text-muted-foreground">{order.applicant.mobile || 'N/A'}</div>
                    </div>
                    <div className="col-span-1 text-sm">{order.orderInfo.consumerNo}</div>
                    <div className="col-span-1 text-sm font-medium">{order.orderInfo.qty}</div>
                    <div className="col-span-1">{getStatusBadge(order)}</div>
                    <div className="col-span-3 flex flex-wrap gap-1">
                      {/* Address Button */}
                      <Button
                        size="sm"
                        variant={order.workflow.dispatchingAddressAdded ? "default" : "outline"}
                        onClick={() => handleAddAddress(order)}
                        className="flex items-center gap-1 text-xs h-7 px-2"
                        disabled={order.workflow.invoiceGenerated}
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
                        disabled={!order.workflow.dispatchingAddressAdded || order.workflow.invoiceGenerated}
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
                        disabled={!order.workflow.dispatch || order.workflow.invoiceGenerated}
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
                        disabled={!order.workflow.installation || order.workflow.invoiceGenerated}
                        title={order.workflow.scrapProcessed ? "Edit Scrap" : "Add Scrap"}
                      >
                        <DollarSign className="h-3 w-3" />
                        {order.workflow.scrapProcessed ? <span className="hidden sm:inline">Edit</span> : <span className="hidden sm:inline">Add</span>}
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
      <DispatchingAddressDialog
        open={showAddressDialog}
        onClose={() => {
          setShowAddressDialog(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={() => {
          setShowAddressDialog(false);
          setSelectedOrder(null);
          fetchOrders();
        }}
      />

      <DispatchOrderDialog
        open={showDispatchDialog}
        onClose={() => {
          setShowDispatchDialog(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={() => {
          setShowDispatchDialog(false);
          setSelectedOrder(null);
          fetchOrders();
        }}
      />

      <InstallationDialog
        open={showInstallationDialog}
        onClose={() => {
          setShowInstallationDialog(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={() => {
          setShowInstallationDialog(false);
          setSelectedOrder(null);
          fetchOrders();
        }}
      />

      <ScrapAmountDialog
        open={showScrapDialog}
        onClose={() => {
          setShowScrapDialog(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={() => {
          setShowScrapDialog(false);
          setSelectedOrder(null);
          fetchOrders();
        }}
      />
    </div>
  );
}
