import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Account } from '@/models/Account';
import { Transaction } from '@/models/Transaction';

/**
 * GET /api/accounts/[accountId]
 * Get account with transactions
 */
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { accountId } = await params;

    const account = await Account.findById(accountId);

    if (!account) {
      return NextResponse.json({ 
        success: false,
        error: 'Account not found' 
      }, { status: 404 });
    }

    // Get transactions
    const transactions = await Transaction.find({ account: accountId })
      .populate('order', 'orderInfo')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      account,
      transactions
    });

  } catch (error) {
    console.error('Get account error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch account',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * PATCH /api/accounts/[accountId]
 * Update an account
 */
export async function PATCH(request, { params }) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { accountId } = await params;
    const body = await request.json();

    const account = await Account.findById(accountId);

    if (!account) {
      return NextResponse.json({ 
        success: false,
        error: 'Account not found' 
      }, { status: 404 });
    }

    // Update account fields
    if (body.accountName !== undefined) account.accountName = body.accountName;
    if (body.accountType !== undefined) account.accountType = body.accountType;
    if (body.balance !== undefined) account.balance = body.balance;
    if (body.isActive !== undefined) account.isActive = body.isActive;
    
    // Update user tracking
    if (body.lastModifiedBy) {
      account.lastModifiedBy = body.lastModifiedBy;
    }

    await account.save();

    return NextResponse.json({
      success: true,
      account
    });

  } catch (error) {
    console.error('Update account error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to update account',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * DELETE /api/accounts/[accountId]
 * Delete an account
 */
export async function DELETE(request, { params }) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { accountId } = await params;

    // Check if account has transactions
    const transactionCount = await Transaction.countDocuments({ account: accountId });

    if (transactionCount > 0) {
      return NextResponse.json({ 
        success: false,
        error: 'Cannot delete account with existing transactions' 
      }, { status: 400 });
    }

    const account = await Account.findByIdAndDelete(accountId);

    if (!account) {
      return NextResponse.json({ 
        success: false,
        error: 'Account not found' 
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to delete account',
      details: error.message 
    }, { status: 500 });
  }
}
