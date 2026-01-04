import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Order } from '@/models/Order';
import { Account } from '@/models/Account';
import { Transaction } from '@/models/Transaction';
import { notifyEveryone } from '@/lib/notificationService';

const PRICE_PER_FAN = 11395;
const SCRAP_AMOUNT_PER_FAN = 1500;

/**
 * POST /api/orders/adjust-ledger
 * Adjust ledger for invoice or scrap payment
 */
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is accounts_manager
    const client = await clerkClient();
    const currentUser = await client.users.getUser(userId);
    if (currentUser.publicMetadata?.role !== 'accounts_manager' && currentUser.publicMetadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Accounts Manager only' }, { status: 403 });
    }

    const body = await request.json();
    const { orderId, paymentType, reference } = body; // paymentType: 'invoice' or 'scrap'

    await connectDB();

    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json({ 
        success: false,
        error: 'Order not found' 
      }, { status: 404 });
    }

    const accountCode = order.dispatchDetails?.accountDC;

    if (!accountCode) {
      return NextResponse.json({ 
        success: false,
        error: 'No dispatch account found for this order' 
      }, { status: 400 });
    }

    // Find account
    const account = await Account.findOne({ accountCode });

    if (!account) {
      return NextResponse.json({ 
        success: false,
        error: 'Account not found' 
      }, { status: 404 });
    }

    let amount, description, workflowField;

    if (paymentType === 'invoice') {
      // Check if already adjusted
      if (order.workflow.invoiceAdjusted) {
        return NextResponse.json({ 
          success: false,
          error: 'Invoice payment already adjusted' 
        }, { status: 400 });
      }

      const fanAmount = (order.orderInfo?.qty || 0) * PRICE_PER_FAN;
      const oldFansAdjustment = (order.orderInfo?.qty || 0) * SCRAP_AMOUNT_PER_FAN;
      amount = fanAmount - oldFansAdjustment;
      description = `Invoice payment for Order ${order.orderInfo.orderId}${reference ? ` - Ref: ${reference}` : ''}`;
      workflowField = 'invoiceAdjusted';

    } else if (paymentType === 'scrap') {
      // Check if already adjusted
      if (order.workflow.scrapAdjusted) {
        return NextResponse.json({ 
          success: false,
          error: 'Scrap payment already adjusted' 
        }, { status: 400 });
      }

      amount = order.scrapAmount?.amount || 0;
      description = `Scrap payment for Order ${order.orderInfo.orderId}${reference ? ` - Ref: ${reference}` : ''}`;
      workflowField = 'scrapAdjusted';

    } else {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid payment type' 
      }, { status: 400 });
    }

    // Credit the account
    const newBalance = account.balance + amount;

    // Create transaction
    const transaction = await Transaction.create({
      account: account._id,
      order: order._id,
      type: 'credit',
      amount,
      description,
      category: paymentType === 'invoice' ? 'payment' : 'scrap',
      balanceAfter: newBalance
    });

    // Update account balance
    account.balance = newBalance;
    await account.save();

    // Update order workflow
    order.workflow[workflowField] = true;

    // Check if both invoice and scrap are adjusted to mark ledger as adjusted
    if (order.workflow.invoiceAdjusted && order.workflow.scrapAdjusted) {
      order.workflow.ledgerAdjusted = true;
    }

    await order.save();

    // Send notification to everyone
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      
      if (paymentType === 'invoice') {
        console.log('💰 Sending invoice adjustment notification to everyone...');
        await notifyEveryone({
          type: 'invoice_adjusted',
          title: '💵 Invoice Payment Adjusted',
          message: `Invoice payment adjusted for Order #${order.orderInfo.orderId} (${order.applicant.name}). Amount: ₨${amount.toLocaleString()}`,
          data: {
            orderId: order._id.toString(),
            orderNumber: order.orderInfo.orderId,
            customerName: order.applicant.name,
            consumerNo: order.orderInfo.consumerNo,
            amount: amount,
            accountCode: accountCode,
          },
          url: `${appUrl}/account-manager`,
        });
      } else if (paymentType === 'scrap') {
        console.log('♻️ Sending scrap adjustment notification to everyone...');
        await notifyEveryone({
          type: 'scrap_adjusted',
          title: '♻️ Scrap Payment Adjusted',
          message: `Scrap payment adjusted for Order #${order.orderInfo.orderId} (${order.applicant.name}). Amount: ₨${amount.toLocaleString()}`,
          data: {
            orderId: order._id.toString(),
            orderNumber: order.orderInfo.orderId,
            customerName: order.applicant.name,
            consumerNo: order.orderInfo.consumerNo,
            amount: amount,
            accountCode: accountCode,
          },
          url: `${appUrl}/account-manager`,
        });
      }

      // If both are done, send ledger completed notification
      if (order.workflow.ledgerAdjusted) {
        console.log('✅ Sending ledger completed notification to everyone...');
        await notifyEveryone({
          type: 'ledger_completed',
          title: '✅ Ledger Adjustment Complete',
          message: `All payments adjusted for Order #${order.orderInfo.orderId} (${order.applicant.name}). Ledger is now complete.`,
          data: {
            orderId: order._id.toString(),
            orderNumber: order.orderInfo.orderId,
            customerName: order.applicant.name,
            consumerNo: order.orderInfo.consumerNo,
            accountCode: accountCode,
          },
          url: `${appUrl}/account-manager`,
        });
      }

      console.log('✅ Adjustment notifications sent successfully');
    } catch (notificationError) {
      console.error('❌ Failed to send notifications:', notificationError);
      // Don't fail the adjustment if notification fails
    }

    return NextResponse.json({
      success: true,
      transaction,
      account,
      order
    });

  } catch (error) {
    console.error('Adjust ledger error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to adjust ledger',
      details: error.message 
    }, { status: 500 });
  }
}
