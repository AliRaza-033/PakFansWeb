import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { uploadFanImages } from '@/services/cloudinaryService';

/**
 * POST /api/orders/upload-installation-images
 * Upload installation images to Cloudinary
 */
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const oldFansFiles = formData.getAll('oldFanImages');
    const newFansFiles = formData.getAll('newFanImages');

    // Convert files to base64
    const oldFansBase64 = await Promise.all(
      oldFansFiles.map(async (file) => {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        return `data:${file.type};base64,${buffer.toString('base64')}`;
      })
    );

    const newFansBase64 = await Promise.all(
      newFansFiles.map(async (file) => {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        return `data:${file.type};base64,${buffer.toString('base64')}`;
      })
    );

    // Upload to Cloudinary
    const result = await uploadFanImages({
      oldFans: oldFansBase64,
      newFans: newFansBase64
    });

    return NextResponse.json({
      success: true,
      oldFansImages: result.oldFansImages,
      newFansImages: result.newFansImages
    });

  } catch (error) {
    console.error('Upload installation images error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to upload images',
      details: error.message 
    }, { status: 500 });
  }
}
