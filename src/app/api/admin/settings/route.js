import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { Settings, SettingsValidationSchema } from '@/models/Settings';

/**
 * GET /api/admin/settings
 * Get application settings
 */
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const settings = await Settings.getSettings();

    return NextResponse.json({
      success: true,
      settings
    });

  } catch (error) {
    console.error('Get settings error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch settings',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/settings
 * Update application settings (Admin only)
 */
export async function PATCH(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate with Zod
    const validationResult = SettingsValidationSchema.partial().safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json({ 
        success: false,
        error: 'Validation failed',
        details: validationResult.error.errors 
      }, { status: 400 });
    }

    await connectDB();
    const settings = await Settings.updateSettings(validationResult.data);

    return NextResponse.json({
      success: true,
      settings
    });

  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to update settings',
      details: error.message 
    }, { status: 500 });
  }
}
