import { NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Order } from '@/models/Order';
import { Account } from '@/models/Account';
import { Transaction } from '@/models/Transaction';
import { User } from '@/models/User';

/**
 * GET /api/admin/stats
 * Get dashboard statistics and reports
 */
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const client = await clerkClient();
    const currentUser = await client.users.getUser(userId);
    if (currentUser.publicMetadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    await connectDB();

    // Get date range from query params
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '30'; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(range));

    // Parallel queries for better performance
    const [
      totalOrders,
      pendingOrders,
      dispatchedOrders,
      installedOrders,
      completedOrders,
      totalAccounts,
      activeAccounts,
      totalTransactions,
      recentOrders,
      ordersByStatus,
      orderTrends
    ] = await Promise.all([
      // Total orders
      Order.countDocuments(),
      
      // Pending orders (not dispatched)
      Order.countDocuments({ 'workflow.dispatch': false }),
      
      // Dispatched orders (dispatched but not installed)
      Order.countDocuments({ 
        'workflow.dispatch': true, 
        'workflow.installation': false 
      }),
      
      // Installed orders (installed but not completed)
      Order.countDocuments({ 
        'workflow.installation': true, 
        'workflow.ledgerAdjusted': false 
      }),
      
      // Completed orders
      Order.countDocuments({ 'workflow.ledgerAdjusted': true }),
      
      // Total accounts
      Account.countDocuments(),
      
      // Active accounts
      Account.countDocuments({ isActive: true }),
      
      // Total transactions
      Transaction.countDocuments(),
      
      // Recent orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select('orderInfo applicant workflow createdAt'),
      
      // Orders by status
      Order.aggregate([
        {
          $group: {
            _id: null,
            pending: {
              $sum: { $cond: [{ $eq: ['$workflow.dispatch', false] }, 1, 0] }
            },
            dispatched: {
              $sum: { 
                $cond: [
                  { 
                    $and: [
                      { $eq: ['$workflow.dispatch', true] },
                      { $eq: ['$workflow.installation', false] }
                    ]
                  }, 
                  1, 
                  0
                ] 
              }
            },
            installed: {
              $sum: { 
                $cond: [
                  { 
                    $and: [
                      { $eq: ['$workflow.installation', true] },
                      { $eq: ['$workflow.ledgerAdjusted', false] }
                    ]
                  }, 
                  1, 
                  0
                ] 
              }
            },
            completed: {
              $sum: { $cond: [{ $eq: ['$workflow.ledgerAdjusted', true] }, 1, 0] }
            }
          }
        }
      ]),
      
      // Order trends (last 30 days)
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
            },
            count: { $sum: 1 }
          }
        },
        {
          $sort: { _id: 1 }
        }
      ])
    ]);

    // Get user count from Clerk
    const { totalCount: totalUsers } = await client.users.getUserList({ limit: 1 });

    // Calculate financial stats
    const financialStats = await Transaction.aggregate([
      {
        $group: {
          _id: null,
          totalDebit: {
            $sum: { $cond: [{ $eq: ['$type', 'debit'] }, '$amount', 0] }
          },
          totalCredit: {
            $sum: { $cond: [{ $eq: ['$type', 'credit'] }, '$amount', 0] }
          },
          totalDispatchCost: {
            $sum: { $cond: [{ $eq: ['$category', 'dispatch'] }, '$amount', 0] }
          },
          totalInstallationCost: {
            $sum: { $cond: [{ $eq: ['$category', 'installation'] }, '$amount', 0] }
          }
        }
      }
    ]);

    // Calculate scrap amount from Orders collection
    const scrapStats = await Order.aggregate([
      {
        $match: {
          'workflow.scrapProcessed': true,
          'scrapAmount.amount': { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: null,
          totalScrapAmount: { $sum: '$scrapAmount.amount' }
        }
      }
    ]);

    const financial = financialStats[0] || {
      totalDebit: 0,
      totalCredit: 0,
      totalDispatchCost: 0,
      totalInstallationCost: 0
    };

    const totalScrapAmount = scrapStats[0]?.totalScrapAmount || 0;

    return NextResponse.json({
      success: true,
      stats: {
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          dispatched: dispatchedOrders,
          installed: installedOrders,
          completed: completedOrders
        },
        accounts: {
          total: totalAccounts,
          active: activeAccounts,
          inactive: totalAccounts - activeAccounts
        },
        users: {
          total: totalUsers
        },
        transactions: {
          total: totalTransactions
        },
        financial: {
          totalDebit: financial.totalDebit,
          totalCredit: financial.totalCredit,
          netBalance: financial.totalCredit - financial.totalDebit,
          totalDispatchCost: financial.totalDispatchCost,
          totalInstallationCost: financial.totalInstallationCost,
          totalScrapAmount: totalScrapAmount
        }
      },
      recentOrders,
      ordersByStatus: ordersByStatus[0] || {
        pending: 0,
        dispatched: 0,
        installed: 0,
        completed: 0
      },
      orderTrends
    });

  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch statistics',
      details: error.message 
    }, { status: 500 });
  }
}
