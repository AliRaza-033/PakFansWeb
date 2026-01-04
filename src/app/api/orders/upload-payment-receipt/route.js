import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Order } from '@/models/Order';
import { v2 as cloudinary } from 'cloudinary';
import { notifyEveryone } from '@/lib/notificationService';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const { orderId, receiptImages } = body;

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    if (!receiptImages || receiptImages.length === 0) {
      return NextResponse.json({ error: 'No receipt images provided' }, { status: 400 });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Upload images to Cloudinary
    const uploadPromises = receiptImages.map(async (base64Image) => {
      const result = await cloudinary.uploader.upload(base64Image, {
        folder: 'payment-receipts',
        resource_type: 'image',
      });
      return result.secure_url;
    });

    const receiptUrls = await Promise.all(uploadPromises);

    // Update order with Cloudinary URLs
    order.paymentReceipts = receiptUrls;
    await order.save();

    // Send notification to everyone
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      console.log('💰 Sending payment receipt notifications to everyone...');
      
      await notifyEveryone({
        type: 'payment_received',
        title: '💰 Payment Receipt Uploaded',
        message: `Payment receipt uploaded for Order #${order.orderInfo.orderId} (${order.applicant.name}). Consumer: ${order.orderInfo.consumerNo}`,
        data: {
          orderId: order._id.toString(),
          orderNumber: order.orderInfo.orderId,
          customerName: order.applicant.name,
          consumerNo: order.orderInfo.consumerNo,
          receiptCount: receiptUrls.length,
        },
        url: `${appUrl}/admin`,
      });
      
      console.log('✅ Payment receipt notifications sent successfully');
    } catch (notificationError) {
      console.error('❌ Failed to send notifications:', notificationError);
      // Don't fail the upload if notification fails
    }

    return NextResponse.json({
      success: true,
      message: 'Payment receipts uploaded successfully',
      receiptUrls,
    });

  } catch (error) {
    console.error('Upload payment receipt error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to upload payment receipts',
      details: error.message 
    }, { status: 500 });
  }
}
