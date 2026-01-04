'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import axios from 'axios';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Spinner } from '@/components/ui/spinner';

import { toast } from 'sonner';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Search
} from 'lucide-react';

import OrdersTable from '@/components/orders/OrdersTable';
import LedgerAdjustmentDialog from '@/components/orders/LedgerAdjustmentDialog';

export default function AccountManagerPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedAccount, setSelectedAccount] = useState(null);

  // Modals
  const [showLedgerDialog, setShowLedgerDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
      return;
    }

    if (isLoaded && user) {
      const role = user.publicMetadata?.role;
      if (role !== 'accounts_manager' && role !== 'admin') {
        toast.error('Access denied - Accounts Manager only');
        router.push('/');
        return;
      }
      fetchData();
    }
  }, [isLoaded, user, router]);

  const filterOrders = useCallback(() => {
    let filtered = [...orders];

    if (selectedAccount) {
      filtered = filtered.filter(
        order => order.account?._id === selectedAccount
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.orderInfo.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.orderInfo.consumerNo.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus === 'invoiceGenerated') {
      filtered = filtered.filter(
        order => order.workflow.invoiceGenerated && !order.workflow.ledgerAdjusted
      );
    } else if (filterStatus === 'needsAdjustment') {
      filtered = filtered.filter(order =>
        (order.workflow.invoiceGenerated && !order.workflow.invoiceAdjusted) ||
        (order.workflow.scrapAmountRecorded && !order.workflow.scrapAdjusted)
      );
    } else if (filterStatus === 'completed') {
      filtered = filtered.filter(order => order.workflow.ledgerAdjusted);
    }

    setFilteredOrders(filtered);
  }, [orders, selectedAccount, searchTerm, filterStatus]);

  useEffect(() => {
    filterOrders();
  }, [filterOrders]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [ordersRes, accountsRes] = await Promise.all([
        axios.get('/api/orders'),
        axios.get('/api/accounts'),
      ]);

      setOrders(ordersRes.data.orders || []);
      setAccounts(accountsRes.data.accounts || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLedgerAdjust = (order) => {
    setSelectedOrder(order);
    setShowLedgerDialog(true);
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const stats = {
    totalBalance,
    totalAccounts: accounts.length,
    needsAdjustment: orders.filter(o =>
      (o.workflow.invoiceGenerated && !o.workflow.invoiceAdjusted) ||
      (o.workflow.scrapAmountRecorded && !o.workflow.scrapAdjusted)
    ).length,
    completed: orders.filter(o => o.workflow.ledgerAdjusted).length,
  };

  if (!isLoaded || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Accounts Manager Dashboard</h1>
        <p className="text-muted-foreground">
          Manage ledgers and account adjustments
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₨{stats.totalBalance.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Accounts</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAccounts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Needs Adjustment</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.needsAdjustment}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Section */}
      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Tabs defaultValue="all" onValueChange={setFilterStatus}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="needsAdjustment">Needs Adjustment</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {selectedAccount && (
            <div className="mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedAccount(null)}
              >
                Clear Account Filter
              </Button>
            </div>
          )}

          <OrdersTable
            orders={filteredOrders}
            onLedgerAdjust={handleLedgerAdjust}
            onRefresh={fetchData}
            userRole={user?.publicMetadata?.role}
          />
        </CardContent>
      </Card>

      {/* Modal */}
      <LedgerAdjustmentDialog
        open={showLedgerDialog}
        onClose={() => {
          setShowLedgerDialog(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={fetchData}
      />
    </div>
  );
}
