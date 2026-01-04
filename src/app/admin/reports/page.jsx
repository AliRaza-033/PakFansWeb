"use client";

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Truck, 
  Wrench, 
  CheckCircle, 
  Users, 
  Calendar,
  Download,
  RefreshCw,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import Loading from '../loading';

const Reports = () => {
  const { user, isLoaded } = useUser();
  const [stats, setStats] = useState(null);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    if (isLoaded && (!user || user.publicMetadata?.role !== 'admin')) {
      toast.error('Access denied - Admin only');
      router.push('/');
    }
  }, [user, isLoaded, router]);

  useEffect(() => {
    if (isLoaded && user?.publicMetadata?.role === 'admin') {
      fetchStats();
    }
  }, [user, isLoaded, dateRange]);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`/api/admin/stats?range=${dateRange}`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      toast.error('Failed to load reports');
    } finally {
      setIsLoading(false);
    }
  };

  const exportReport = () => {
    toast.success('Report export feature coming soon!');
  };

  if (!isLoaded || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loading />
        <p className="mt-4 text-muted-foreground">Loading Reports...</p>
      </div>
    );
  }

  const formatCurrency = (amount) => `Rs. ${amount.toLocaleString()}`;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Financial Reports</h2>
          <p className="text-muted-foreground">Comprehensive business analytics and insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchStats} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={exportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="flex gap-2">
        {[
          { value: '7', label: '7 Days' },
          { value: '30', label: '30 Days' },
          { value: '90', label: '90 Days' },
          { value: '365', label: '1 Year' },
        ].map((range) => (
          <Button
            key={range.value}
            variant={dateRange === range.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateRange(range.value)}
          >
            <Calendar className="h-3 w-3 mr-1" />
            {range.label}
          </Button>
        ))}
      </div>

      {stats && (
        <>
          {/* Financial Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Credit</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(stats.stats.financial.totalCredit)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Income received
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Debit</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(stats.stats.financial.totalDebit)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Expenses paid
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stats.stats.financial.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(stats.stats.financial.netBalance)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Credit - Debit
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Scrap Amount</CardTitle>
                <BarChart3 className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(stats.stats.financial.totalScrapAmount)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total scrap collected
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Order Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Statistics
              </CardTitle>
              <CardDescription>Overview of order processing pipeline</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                    <Badge variant="outline">{stats.stats.orders.total}</Badge>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: '100%' }} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      Pending
                    </p>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                      {stats.stats.orders.pending}
                    </Badge>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-orange-500" 
                      style={{ width: `${(stats.stats.orders.pending / stats.stats.orders.total) * 100}%` }} 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Truck className="h-3 w-3" />
                      Dispatched
                    </p>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                      {stats.stats.orders.dispatched}
                    </Badge>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500" 
                      style={{ width: `${(stats.stats.orders.dispatched / stats.stats.orders.total) * 100}%` }} 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Wrench className="h-3 w-3" />
                      Installed
                    </p>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                      {stats.stats.orders.installed}
                    </Badge>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-purple-500" 
                      style={{ width: `${(stats.stats.orders.installed / stats.stats.orders.total) * 100}%` }} 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Completed
                    </p>
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      {stats.stats.orders.completed}
                    </Badge>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500" 
                      style={{ width: `${(stats.stats.orders.completed / stats.stats.orders.total) * 100}%` }} 
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Financial Breakdown */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Operational Costs</CardTitle>
                <CardDescription>Breakdown of operational expenses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded">
                        <Truck className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium">Dispatch Costs</p>
                        <p className="text-xs text-muted-foreground">Transportation & delivery</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-orange-600">
                      {formatCurrency(stats.stats.financial.totalDispatchCost)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded">
                        <Wrench className="h-4 w-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">Installation Costs</p>
                        <p className="text-xs text-muted-foreground">Setup & configuration</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-purple-600">
                      {formatCurrency(stats.stats.financial.totalInstallationCost)}
                    </p>
                  </div>

                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">Total Operational Cost</p>
                    <p className="text-xl font-bold">
                      {formatCurrency(
                        stats.stats.financial.totalDispatchCost + 
                        stats.stats.financial.totalInstallationCost
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Overview</CardTitle>
                <CardDescription>Accounts, users, and transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
                        <Users className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Total Accounts</p>
                        <p className="text-xs text-muted-foreground">
                          {stats.stats.accounts.active} active, {stats.stats.accounts.inactive} inactive
                        </p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-blue-600">
                      {stats.stats.accounts.total}
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 dark:bg-green-900 rounded">
                        <FileText className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Total Transactions</p>
                        <p className="text-xs text-muted-foreground">All time transactions</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-green-600">
                      {stats.stats.transactions.total}
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded">
                        <Users className="h-4 w-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">System Users</p>
                        <p className="text-xs text-muted-foreground">Registered users</p>
                      </div>
                    </div>
                    <p className="text-lg font-bold text-purple-600">
                      {stats.stats.users.total}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;