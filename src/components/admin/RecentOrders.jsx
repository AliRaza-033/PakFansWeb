'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Clock, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function RecentOrders({ orders }) {
  if (!orders || orders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Latest order activity</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No recent orders
          </p>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadge = (workflow) => {
    if (workflow.ledgerAdjusted) {
      return <Badge variant="outline" className="text-green-600">Completed</Badge>;
    } else if (workflow.installation) {
      return <Badge variant="outline" className="text-purple-600">Installed</Badge>;
    } else if (workflow.dispatch) {
      return <Badge variant="outline" className="text-blue-600">Dispatched</Badge>;
    } else {
      return <Badge variant="outline" className="text-yellow-600">Pending</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>Latest 10 orders in the system</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order) => (
            <Link 
              key={order._id} 
              href={`/invoice/${order._id}`}
              className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Package className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{order.orderInfo.orderId}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.applicant.name}
                  </p>
                </div>
              </div>
              <div className="text-right">
                {getStatusBadge(order.workflow)}
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
