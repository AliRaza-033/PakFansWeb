import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Account, AccountValidationSchema } from '@/models/Account';
import { Transaction } from '@/models/Transaction';

/**
 * GET /api/accounts
 * Get all accounts
 */
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const active = searchParams.get('active');

    let query = {};
    
    if (type && type !== 'all') {
      query.accountType = type;
    }
    
    if (active === 'true') {
      query.isActive = true;
    }

    const accounts = await Account.find(query).sort({ accountCode: 1 });

    return NextResponse.json({
      success: true,
      accounts
    });

  } catch (error) {
    console.error('Get accounts error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch accounts',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * POST /api/accounts
 * Create a new account
 */
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate
    const validationResult = AccountValidationSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json({ 
        success: false,
        error: 'Validation failed',
        details: validationResult.error.errors 
      }, { status: 400 });
    }

    await connectDB();

    // Check if account code already exists
    const existingAccount = await Account.findOne({ 
      accountCode: body.accountCode 
    });

    if (existingAccount) {
      return NextResponse.json({ 
        success: false,
        error: 'Account code already exists' 
      }, { status: 400 });
    }

    const account = await Account.create(body);

    return NextResponse.json({
      success: true,
      account
    }, { status: 201 });

  } catch (error) {
    console.error('Create account error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to create account',
      details: error.message 
    }, { status: 500 });
  }
}
