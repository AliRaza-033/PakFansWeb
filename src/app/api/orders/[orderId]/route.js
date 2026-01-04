import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Order } from '@/models/Order';
import { notifyEveryone } from '@/lib/notificationService';

/**
 * GET /api/orders/[orderId]
 * Get a specific order
 */
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { orderId } = await params;

    const order = await Order.findById(orderId)
      .populate('account', 'accountCode accountName accountType balance');

    if (!order) {
      return NextResponse.json({ 
        success: false,
        error: 'Order not found' 
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      order
    });

  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch order',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * PUT /api/orders/[orderId]
 * Update an order
 */
export async function PUT(request, { params }) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { orderId } = await params;
    const body = await request.json();

    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json({ 
        success: false,
        error: 'Order not found' 
      }, { status: 404 });
    }

    // Save old workflow state BEFORE updating
    const oldWorkflow = {
      dispatch: order.workflow?.dispatch || false,
      installation: order.workflow?.installation || false,
      scrap: order.workflow?.scrap || false
    };

    console.log('📦 Old workflow state:', oldWorkflow);
    console.log('📝 Update body:', body);

    // Update order fields
    Object.keys(body).forEach(key => {
      if (key.includes('.')) {
        // Handle nested fields like 'workflow.dispatch' or 'installationImages.oldFan'
        const keys = key.split('.');
        let current = order;
        
        // Navigate to the nested property
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) {
            current[keys[i]] = {};
          }
          current = current[keys[i]];
        }
        
        // Set the final value
        current[keys[keys.length - 1]] = body[key];
      } else {
        order[key] = body[key];
      }
    });

    await order.save();

    console.log('✅ Order saved. New workflow state:', order.workflow);

    // Send notifications based on workflow changes
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      
      // Check what changed
      const dispatchChanged = body['workflow.dispatch'] === true && !oldWorkflow.dispatch;
      const installChanged = body['workflow.installation'] === true && !oldWorkflow.installation;
      const scrapChanged = body['workflow.scrapProcessed'] === true && !oldWorkflow.scrap;
      
      console.log('🔍 Changes detected:', { dispatchChanged, installChanged, scrapChanged });
      
      // Dispatch notification - send to everyone
      if (dispatchChanged) {
        console.log('📢 Sending dispatch notification to everyone...');
        await notifyEveryone({
          type: 'order_dispatched',
          title: '🚚 Order Dispatched',
          message: `Order #${order.orderInfo.orderId} for ${order.applicant.name} has been dispatched to ${order.dispatchingAddress?.address || 'customer address'}.`,
          data: {
            orderId: order._id.toString(),
            orderNumber: order.orderInfo.orderId,
            customerName: order.applicant.name,
            consumerNo: order.orderInfo.consumerNo,
            address: order.dispatchingAddress?.address,
          },
          url: `${appUrl}/admin`,
        });
      }

      // Installation notification - send to everyone
      if (installChanged) {
        console.log('📢 Sending installation notification to everyone...');
        await notifyEveryone({
          type: 'order_installed',
          title: '✅ Installation Complete',
          message: `Installation completed for Order #${order.orderInfo.orderId} (${order.applicant.name}). Consumer: ${order.orderInfo.consumerNo}`,
          data: {
            orderId: order._id.toString(),
            orderNumber: order.orderInfo.orderId,
            customerName: order.applicant.name,
            consumerNo: order.orderInfo.consumerNo,
            quantity: order.orderInfo.qty,
          },
          url: `${appUrl}/admin`,
        });
      }

      // Scrap recorded notification - send to everyone
      if (scrapChanged) {
        console.log('📢 Sending scrap notification to everyone...');
        await notifyEveryone({
          type: 'scrap_recorded',
          title: '♻️ Scrap Recorded',
          message: `Scrap amount recorded for Order #${order.orderInfo.orderId} (${order.applicant.name}). Amount: Rs. ${order.scrapAmount?.amount || 0}`,
          data: {
            orderId: order._id.toString(),
            orderNumber: order.orderInfo.orderId,
            customerName: order.applicant.name,
            consumerNo: order.orderInfo.consumerNo,
            scrapAmount: order.scrapAmount?.amount,
          },
          url: `${appUrl}/admin`,
        });
      }
    } catch (notificationError) {
      console.error('❌ Failed to send notifications:', notificationError);
      // Don't fail the update if notification fails
    }

    return NextResponse.json({
      success: true,
      order
    });

  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to update order',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * DELETE /api/orders/[orderId]
 * Delete an order
 */
export async function DELETE(request, { params }) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { orderId } = await params;

    const order = await Order.findByIdAndDelete(orderId);

    if (!order) {
      return NextResponse.json({ 
        success: false,
        error: 'Order not found' 
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Order deleted successfully'
    });

  } catch (error) {
    console.error('Delete order error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to delete order',
      details: error.message 
    }, { status: 500 });
  }
}
