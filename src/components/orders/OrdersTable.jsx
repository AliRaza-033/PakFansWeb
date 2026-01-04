'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Truck, FileText, MapPin, Wrench, DollarSign, Eye } from 'lucide-react';
import Link from 'next/link';

export default function OrdersTable({ 
  orders, 
  onDispatch, 
  onGenerateInvoice, 
  onAddAddress,
  onInstallation,
  onScrapAmount,
  onLedgerAdjust,
  onRefresh, 
  userRole 
}) {
  const getStatusBadge = (workflow) => {
    if (workflow.ledgerAdjusted) {
      return <Badge variant="outline" className="bg-green-100 text-green-800">Completed</Badge>;
    } else if (workflow.invoiceGenerated) {
      return <Badge variant="outline" className="bg-purple-100 text-purple-800">Invoice Generated</Badge>;
    } else if (workflow.installation) {
      return <Badge variant="outline" className="bg-indigo-100 text-indigo-800">Installed</Badge>;
    } else if (workflow.dispatch) {
      return <Badge variant="outline" className="bg-blue-100 text-blue-800">Dispatched</Badge>;
    } else if (workflow.dispatchingAddressAdded) {
      return <Badge variant="outline" className="bg-cyan-100 text-cyan-800">Ready to Dispatch</Badge>;
    } else {
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
    }
  };

  const canDispatch = (order) => {
    return userRole === 'admin' && 
           order.workflow.dispatchingAddressAdded && 
           !order.workflow.dispatch;
  };

  const canGenerateInvoice = (order) => {
    return userRole === 'admin' && 
           order.workflow.installation && 
           !order.workflow.invoiceGenerated;
  };

  const canAddAddress = (order) => {
    return (userRole === 'supervisor' || userRole === 'admin') && 
           !order.workflow.dispatchingAddressAdded;
  };

  const canMarkInstalled = (order) => {
    return (userRole === 'supervisor' || userRole === 'admin') && 
           order.workflow.dispatch && 
           !order.workflow.installation;
  };

  const canRecordScrap = (order) => {
    return (userRole === 'supervisor' || userRole === 'admin') && 
           order.workflow.installation && 
           !order.workflow.scrapAmountRecorded;
  };

  const canAdjustLedger = (order) => {
    return (userRole === 'accounts_manager' || userRole === 'admin') && 
           order.workflow.invoiceGenerated && 
           !order.workflow.ledgerAdjusted;
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No orders found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order ID</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Consumer No</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell className="font-medium">
                <Link 
                  href={`/view-invoice/${order._id}`}
                  className="hover:underline text-primary"
                >
                  {order.orderInfo.orderId}
                </Link>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{order.applicant.name}</p>
                  <p className="text-sm text-muted-foreground">{order.applicant.mobile}</p>
                </div>
              </TableCell>
              <TableCell>{order.orderInfo.consumerNo}</TableCell>
              <TableCell>{order.orderInfo.qty}</TableCell>
              <TableCell>{getStatusBadge(order.workflow)}</TableCell>
              <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={`/view-invoice/${order._id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Invoice
                      </Link>
                    </DropdownMenuItem>
                    {canDispatch(order) && (
                      <DropdownMenuItem onClick={() => onDispatch(order)}>
                        <Truck className="mr-2 h-4 w-4" />
                        Dispatch Fan
                      </DropdownMenuItem>
                    )}
                    {canGenerateInvoice(order) && (
                      <DropdownMenuItem onClick={() => onGenerateInvoice(order)}>
                        <FileText className="mr-2 h-4 w-4" />
                        Generate Invoice
                      </DropdownMenuItem>
                    )}
                    {canAddAddress(order) && onAddAddress && (
                      <DropdownMenuItem onClick={() => onAddAddress(order)}>
                        <MapPin className="mr-2 h-4 w-4" />
                        Add Address
                      </DropdownMenuItem>
                    )}
                    {canMarkInstalled(order) && onInstallation && (
                      <DropdownMenuItem onClick={() => onInstallation(order)}>
                        <Wrench className="mr-2 h-4 w-4" />
                        Complete Installation
                      </DropdownMenuItem>
                    )}
                    {canRecordScrap(order) && onScrapAmount && (
                      <DropdownMenuItem onClick={() => onScrapAmount(order)}>
                        <DollarSign className="mr-2 h-4 w-4" />
                        Record Scrap Amount
                      </DropdownMenuItem>
                    )}
                    {canAdjustLedger(order) && onLedgerAdjust && (
                      <DropdownMenuItem onClick={() => onLedgerAdjust(order)}>
                        <DollarSign className="mr-2 h-4 w-4" />
                        Adjust Ledger
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
