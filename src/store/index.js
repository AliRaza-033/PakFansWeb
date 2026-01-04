'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// User Store
export const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,
      role: null,
      
      setUser: (user) => set({ user }),
      setRole: (role) => set({ role }),
      clearUser: () => set({ user: null, role: null }),
      
      isAdmin: () => get().role === 'admin',
      isSalesManager: () => get().role === 'sales_manager',
      isSupervisor: () => get().role === 'supervisor',
      isAccountsManager: () => get().role === 'accounts_manager',
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Order Store
export const useOrderStore = create((set, get) => ({
  orders: [],
  selectedOrder: null,
  filters: {
    status: 'all',
    search: '',
    dateRange: null
  },
  isLoading: false,
  error: null,

  setOrders: (orders) => set({ orders }),
  setSelectedOrder: (order) => set({ selectedOrder: order }),
  setFilters: (filters) => set((state) => ({ 
    filters: { ...state.filters, ...filters } 
  })),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  addOrder: (order) => set((state) => ({ 
    orders: [order, ...state.orders] 
  })),
  
  updateOrder: (orderId, updates) => set((state) => ({
    orders: state.orders.map((order) =>
      order._id === orderId ? { ...order, ...updates } : order
    ),
    selectedOrder: state.selectedOrder?._id === orderId 
      ? { ...state.selectedOrder, ...updates } 
      : state.selectedOrder
  })),

  deleteOrder: (orderId) => set((state) => ({
    orders: state.orders.filter((order) => order._id !== orderId),
    selectedOrder: state.selectedOrder?._id === orderId 
      ? null 
      : state.selectedOrder
  })),

  getFilteredOrders: () => {
    const { orders, filters } = get();
    let filtered = [...orders];

    // Filter by status
    if (filters.status !== 'all') {
      filtered = filtered.filter((order) => {
        switch (filters.status) {
          case 'pending':
            return !order.workflow.dispatch;
          case 'dispatched':
            return order.workflow.dispatch && !order.workflow.installation;
          case 'installed':
            return order.workflow.installation && !order.workflow.invoiceGenerated;
          case 'completed':
            return order.workflow.ledgerAdjusted;
          default:
            return true;
        }
      });
    }

    // Filter by search
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter((order) =>
        order.orderInfo.orderId.toLowerCase().includes(searchLower) ||
        order.applicant.name.toLowerCase().includes(searchLower) ||
        order.applicant.cnic?.toLowerCase().includes(searchLower) ||
        order.applicant.mobile?.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  },

  clearOrders: () => set({ 
    orders: [], 
    selectedOrder: null, 
    filters: { status: 'all', search: '', dateRange: null },
    error: null 
  })
}));

// Account Store
export const useAccountStore = create((set, get) => ({
  accounts: [],
  selectedAccount: null,
  isLoading: false,
  error: null,

  setAccounts: (accounts) => set({ accounts }),
  setSelectedAccount: (account) => set({ selectedAccount: account }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  addAccount: (account) => set((state) => ({ 
    accounts: [...state.accounts, account] 
  })),

  updateAccount: (accountId, updates) => set((state) => ({
    accounts: state.accounts.map((account) =>
      account._id === accountId ? { ...account, ...updates } : account
    ),
    selectedAccount: state.selectedAccount?._id === accountId 
      ? { ...state.selectedAccount, ...updates } 
      : state.selectedAccount
  })),

  deleteAccount: (accountId) => set((state) => ({
    accounts: state.accounts.filter((account) => account._id !== accountId),
    selectedAccount: state.selectedAccount?._id === accountId 
      ? null 
      : state.selectedAccount
  })),

  getAccountByCode: (accountCode) => {
    const { accounts } = get();
    return accounts.find((account) => account.accountCode === accountCode);
  },

  clearAccounts: () => set({ 
    accounts: [], 
    selectedAccount: null, 
    error: null 
  })
}));

// Transaction Store
export const useTransactionStore = create((set, get) => ({
  transactions: [],
  filters: {
    accountId: null,
    type: 'all',
    category: 'all',
    dateRange: null
  },
  isLoading: false,
  error: null,

  setTransactions: (transactions) => set({ transactions }),
  setFilters: (filters) => set((state) => ({ 
    filters: { ...state.filters, ...filters } 
  })),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  addTransaction: (transaction) => set((state) => ({ 
    transactions: [transaction, ...state.transactions] 
  })),

  getFilteredTransactions: () => {
    const { transactions, filters } = get();
    let filtered = [...transactions];

    if (filters.accountId) {
      filtered = filtered.filter((t) => t.account === filters.accountId);
    }

    if (filters.type !== 'all') {
      filtered = filtered.filter((t) => t.type === filters.type);
    }

    if (filters.category !== 'all') {
      filtered = filtered.filter((t) => t.category === filters.category);
    }

    return filtered;
  },

  clearTransactions: () => set({ 
    transactions: [], 
    filters: { accountId: null, type: 'all', category: 'all', dateRange: null },
    error: null 
  })
}));

// UI Store
export const useUIStore = create((set) => ({
  sidebarOpen: true,
  theme: 'light',
  notifications: [],

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setTheme: (theme) => set({ theme }),
  
  addNotification: (notification) => set((state) => ({
    notifications: [
      ...state.notifications,
      { ...notification, id: Date.now() }
    ]
  })),

  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter((n) => n.id !== id)
  })),

  clearNotifications: () => set({ notifications: [] })
}));
