import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Order, OrderValidationSchema } from '@/models/Order';
import { notifyEveryone } from '@/lib/notificationService';

/**
 * GET /api/orders
 * Get all orders with filters
 */
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '100');
    const skip = parseInt(searchParams.get('skip') || '0');

    // Build query
    let query = {};

    if (status && status !== 'all') {
      switch (status) {
        case 'pending':
          query['workflow.dispatch'] = false;
          break;
        case 'dispatched':
          query['workflow.dispatch'] = true;
          query['workflow.installation'] = false;
          break;
        case 'installed':
          query['workflow.installation'] = true;
          query['workflow.invoiceGenerated'] = false;
          break;
        case 'completed':
          query['workflow.ledgerAdjusted'] = true;
          break;
      }
    }

    if (search) {
      query.$or = [
        { 'orderInfo.orderId': { $regex: search, $options: 'i' } },
        { 'applicant.name': { $regex: search, $options: 'i' } },
        { 'applicant.cnic': { $regex: search, $options: 'i' } },
        { 'applicant.mobile': { $regex: search, $options: 'i' } }
      ];
    }

    const orders = await Order.find(query)
      .populate('account', 'accountCode accountName accountType balance')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Order.countDocuments(query);

    return NextResponse.json({
      success: true,
      orders,
      total,
      limit,
      skip
    });

  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch orders',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * POST /api/orders
 * Create a new order
 */
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate with Zod
    const validationResult = OrderValidationSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json({ 
        success: false,
        error: 'Validation failed',
        details: validationResult.error.errors 
      }, { status: 400 });
    }

    await connectDB();

    // Check if order ID already exists
    const existingOrder = await Order.findOne({ 
      'orderInfo.orderId': body.orderInfo.orderId 
    });

    if (existingOrder) {
      return NextResponse.json({ 
        success: false,
        error: 'Order ID already exists' 
      }, { status: 400 });
    }

    // Create order
    const order = await Order.create(body);

    // Send notifications to everyone (all roles)
    try {
      console.log('📢 Sending order creation notifications to everyone...');
      await notifyEveryone({
        type: 'order_created',
        title: '🎉 New Order Created',
        message: `Order #${order.orderInfo.orderId} created for ${order.applicant.name}. ${order.orderInfo.qty} fans ordered. Consumer No: ${order.orderInfo.consumerNo}`,
        data: {
          orderId: order._id.toString(),
          orderNumber: order.orderInfo.orderId,
          customerName: order.applicant.name,
          consumerNo: order.orderInfo.consumerNo,
          quantity: order.orderInfo.qty,
          totalAmount: order.orderInfo.qty * 11395,
        },
        url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin`,
      });
      console.log('✅ Order creation notifications sent successfully');
    } catch (notificationError) {
      console.error('❌ Failed to send notifications:', notificationError);
      // Don't fail the order creation if notification fails
    }

    return NextResponse.json({
      success: true,
      order
    }, { status: 201 });

  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to create order',
      details: error.message 
    }, { status: 500 });
  }
}
