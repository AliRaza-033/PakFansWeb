import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Transaction } from '@/models/Transaction';

/**
 * GET /api/transactions
 * Get all transactions with optional filters
 */
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');
    const type = searchParams.get('type'); // 'credit' or 'debit'
    const orderId = searchParams.get('orderId');
    const limit = parseInt(searchParams.get('limit') || '100');
    const skip = parseInt(searchParams.get('skip') || '0');

    // Build query
    let query = {};

    if (accountId && accountId !== 'all') {
      query.account = accountId;
    }

    if (type && type !== 'all') {
      query.type = type;
    }

    if (orderId) {
      query.order = orderId;
    }

    const transactions = await Transaction.find(query)
      .populate('account', 'accountCode accountName accountType balance')
      .populate({
        path: 'order',
        select: 'orderInfo.orderId applicant.name orderInfo.consumerNo'
      })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Transaction.countDocuments(query);

    return NextResponse.json({
      success: true,
      transactions,
      total,
      limit,
      skip
    });

  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch transactions',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * POST /api/transactions
 * Create a new transaction
 */
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    await connectDB();

    // Create transaction
    const transaction = await Transaction.create(body);

    // Update account balance
    if (transaction.account) {
      const Account = require('@/models/Account').Account;
      const account = await Account.findById(transaction.account);
      
      if (account) {
        if (transaction.type === 'credit') {
          account.balance += transaction.amount;
        } else if (transaction.type === 'debit') {
          account.balance -= transaction.amount;
        }
        await account.save();
      }
    }

    // Populate before returning
    await transaction.populate('account', 'accountCode accountName accountType balance');
    await transaction.populate({
      path: 'order',
      select: 'orderInfo.orderId applicant.name orderInfo.consumerNo'
    });

    return NextResponse.json({
      success: true,
      transaction
    }, { status: 201 });

  } catch (error) {
    console.error('Create transaction error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to create transaction',
      details: error.message 
    }, { status: 500 });
  }
}
