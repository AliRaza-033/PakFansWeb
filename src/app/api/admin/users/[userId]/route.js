import { NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { User } from '@/models/User';

/**
 * GET /api/admin/users/[userId]
 * Get a specific user by ID
 */
export async function GET(request, { params }) {
  try {
    const { userId: currentUserId } = await auth();
    
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const client = await clerkClient();
    const currentUser = await client.users.getUser(currentUserId);
    if (currentUser.publicMetadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    const { userId } = await params;

    // Get user from Clerk
    const user = await client.users.getUser(userId);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.emailAddresses[0]?.emailAddress,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        imageUrl: user.imageUrl,
        role: user.publicMetadata?.role || 'sales_manager',
        isActive: !user.banned && !user.locked,
        banned: user.banned,
        locked: user.locked,
        twoFactorEnabled: user.twoFactorEnabled,
        createdAt: user.createdAt,
        lastSignInAt: user.lastSignInAt,
        lastActiveAt: user.lastActiveAt
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch user',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/users/[userId]
 * Update a user
 */
export async function PATCH(request, { params }) {
  try {
    const { userId: currentUserId } = await auth();
    
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const client = await clerkClient();
    const currentUser = await client.users.getUser(currentUserId);
    if (currentUser.publicMetadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    const { userId } = await params;
    const body = await request.json();
    const { firstName, lastName, role } = body;

    // Update user in Clerk
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (role !== undefined) {
      updateData.publicMetadata = { role };
    }

    const updatedUser = await client.users.updateUser(userId, updateData);

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.emailAddresses[0]?.emailAddress,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        role: updatedUser.publicMetadata?.role,
        updatedAt: updatedUser.updatedAt
      }
    });

  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to update user',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/users/[userId]
 * Delete a user
 */
export async function DELETE(request, { params }) {
  try {
    const { userId: currentUserId } = await auth();
    
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const client = await clerkClient();
    const currentUser = await client.users.getUser(currentUserId);
    if (currentUser.publicMetadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    const { userId } = await params;

    // Prevent deleting yourself
    if (userId === currentUserId) {
      return NextResponse.json({ 
        error: 'Cannot delete your own account' 
      }, { status: 400 });
    }

    // Delete from Clerk
    await client.users.deleteUser(userId);

    // Delete from MongoDB
    await connectDB();
    await User.findOneAndDelete({ clerkUserId: userId });

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to delete user',
      details: error.message 
    }, { status: 500 });
  }
}
