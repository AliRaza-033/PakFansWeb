'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Wallet, Search } from 'lucide-react';

export default function AdminAccountsManagement() {
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [accountToDelete, setAccountToDelete] = useState(null);
  const [showAccountDialog, setShowAccountDialog] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    accountCode: '',
    accountName: '',
    accountType: 'Company',
    balance: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    filterAccounts();
  }, [accounts, searchTerm]);

  const fetchAccounts = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('/api/accounts');
      setAccounts(response.data.accounts || []);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
      toast.error('Failed to load accounts');
    } finally {
      setIsLoading(false);
    }
  };

  const filterAccounts = () => {
    if (!searchTerm) {
      setFilteredAccounts(accounts);
      return;
    }

    const query = searchTerm.toLowerCase();
    const filtered = accounts.filter(account =>
      account.accountCode.toLowerCase().includes(query) ||
      account.accountName.toLowerCase().includes(query) ||
      account.accountType.toLowerCase().includes(query)
    );
    setFilteredAccounts(filtered);
  };

  const handleAddAccount = () => {
    setEditingAccount(null);
    setFormData({
      accountCode: '',
      accountName: '',
      accountType: 'Company',
      balance: 0,
      isActive: true,
    });
    setShowAccountDialog(true);
  };

  const handleEditAccount = (account) => {
    setEditingAccount(account);
    setFormData({
      accountCode: account.accountCode,
      accountName: account.accountName,
      accountType: account.accountType,
      balance: account.balance,
      isActive: account.isActive,
    });
    setShowAccountDialog(true);
  };

  const handleDeleteAccount = (account) => {
    setAccountToDelete(account);
  };

  const confirmDelete = async () => {
    if (!accountToDelete) return;

    try {
      await axios.delete(`/api/accounts/${accountToDelete._id}`);
      toast.success('Account deleted successfully');
      setAccountToDelete(null);
      fetchAccounts();
    } catch (error) {
      console.error('Failed to delete account:', error);
      toast.error(error.response?.data?.error || 'Failed to delete account');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        balance: parseFloat(formData.balance) || 0,
      };

      // Add user tracking info
      if (!editingAccount) {
        payload.createdBy = {
          email: user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
          role: user?.publicMetadata?.role || 'admin',
        };
      } else {
        payload.lastModifiedBy = {
          email: user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress,
          role: user?.publicMetadata?.role || 'admin',
          modifiedAt: new Date(),
        };
      }

      if (editingAccount) {
        await axios.patch(`/api/accounts/${editingAccount._id}`, payload);
        toast.success('Account updated successfully');
      } else {
        await axios.post('/api/accounts', payload);
        toast.success('Account created successfully');
      }

      setShowAccountDialog(false);
      fetchAccounts();
    } catch (error) {
      console.error('Failed to save account:', error);
      toast.error(error.response?.data?.error || 'Failed to save account');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Accounts Management</h1>
          <p className="text-muted-foreground">Manage bank accounts and ledger</p>
        </div>
        <Button onClick={handleAddAccount}>
          <Plus className="h-4 w-4 mr-2" />
          Add Account
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Accounts</CardTitle>
            <Badge variant="outline" className="text-sm">
              {filteredAccounts.length} Accounts
            </Badge>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by code, name, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          <div className="bg-primary text-primary-foreground p-4 min-w-[900px]">
            <div className="grid grid-cols-11 gap-3 font-semibold text-xs">
              <div className="col-span-1">CODE</div>
              <div className="col-span-2">ACCOUNT NAME</div>
              <div className="col-span-1">TYPE</div>
              <div className="col-span-1">BALANCE</div>
              <div className="col-span-2">CREATED BY</div>
              <div className="col-span-1">STATUS</div>
              <div className="col-span-1">CREATED</div>
              <div className="col-span-2">ACTIONS</div>
            </div>
          </div>

          <CardContent className="p-0 min-w-[900px]">
            {filteredAccounts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No accounts found
              </div>
            ) : (
              <div className="divide-y">
                {filteredAccounts.map((account) => (
                  <div
                    key={account._id}
                    className="grid grid-cols-11 gap-3 p-4 items-center hover:bg-muted/50 transition-colors"
                  >
                    <div className="col-span-1 font-mono text-sm font-medium">
                      {account.accountCode}
                    </div>
                    <div className="col-span-2 font-medium text-sm">
                      {account.accountName}
                    </div>
                    <div className="col-span-1">
                      <Badge variant="outline">{account.accountType}</Badge>
                    </div>
                    <div className="col-span-1 font-semibold text-sm">
                      Rs. {account.balance.toLocaleString()}
                    </div>
                    <div className="col-span-2 text-xs">
                      {account.createdBy?.email ? (
                        <div>
                          <div className="truncate font-medium max-w-[180px]">
                            {account.createdBy.email}
                          </div>
                          <div className="text-[10px] text-muted-foreground capitalize">
                            {account.createdBy.role || 'User'}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">N/A</span>
                      )}
                    </div>
                    <div className="col-span-1">
                      <Badge
                        variant={account.isActive ? 'default' : 'secondary'}
                        className={account.isActive ? 'bg-green-600' : ''}
                      >
                        {account.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="col-span-1 text-xs text-muted-foreground">
                      {formatDate(account.createdAt)}
                    </div>
                    <div className="col-span-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditAccount(account)}
                        className="flex items-center gap-1 text-xs h-7 px-2"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteAccount(account)}
                        className="flex items-center gap-1 text-xs h-7 px-2"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </div>
      </Card>

      {/* Add/Edit Account Dialog */}
      <Dialog open={showAccountDialog} onOpenChange={setShowAccountDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAccount ? 'Edit Account' : 'Add New Account'}
            </DialogTitle>
            <DialogDescription>
              {editingAccount
                ? 'Update account information'
                : 'Create a new bank account or ledger entry'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="accountCode">Account Code *</Label>
              <Input
                id="accountCode"
                value={formData.accountCode}
                onChange={(e) => setFormData({ ...formData, accountCode: e.target.value })}
                placeholder="e.g., ACC-001"
                required
                disabled={!!editingAccount}
              />
            </div>

            <div>
              <Label htmlFor="accountName">Account Name *</Label>
              <Input
                id="accountName"
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                placeholder="e.g., Allied Bank Limited"
                required
              />
            </div>

            <div>
              <Label htmlFor="accountType">Account Type *</Label>
              <Select
                value={formData.accountType}
                onValueChange={(value) => setFormData({ ...formData, accountType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Company">Company</SelectItem>
                  <SelectItem value="ASC">ASC</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="balance">Balance</Label>
              <Input
                id="balance"
                type="number"
                step="0.01"
                value={formData.balance}
                onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                placeholder="0"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-4 w-4"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Active Account
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAccountDialog(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingAccount ? 'Update Account' : 'Create Account'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!accountToDelete} onOpenChange={() => setAccountToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete account{' '}
              <span className="font-mono font-semibold">{accountToDelete?.accountCode}</span> -{' '}
              <span className="font-semibold">{accountToDelete?.accountName}</span>. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
