import { NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';
import connectDB from '@/lib/db';
import { User } from '@/models/User';

/**
 * GET /api/admin/users
 * Get all users with their Clerk data
 */
export async function GET(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const client = await clerkClient();
    const currentUser = await client.users.getUser(userId);
    if (currentUser.publicMetadata?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build query for Clerk
    let query = {};
    if (role && role !== 'all') {
      query.publicMetadata = { role };
    }

    // Get users from Clerk
    const { data: clerkUsers, totalCount } = await client.users.getUserList({
      limit,
      offset,
      ...(search && { query: search })
    });

    // Filter by role if specified
    let filteredUsers = clerkUsers;
    if (role && role !== 'all') {
      filteredUsers = clerkUsers.filter(user => user.publicMetadata?.role === role);
    }

    // Format user data
    const users = filteredUsers.map(user => ({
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
      createdAt: user.createdAt,
      lastSignInAt: user.lastSignInAt,
      lastActiveAt: user.lastActiveAt
    }));

    return NextResponse.json({
      success: true,
      users,
      totalCount: role && role !== 'all' ? filteredUsers.length : totalCount,
      limit,
      offset
    });

  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch users',
      details: error.message 
    }, { status: 500 });
  }
}

/**
 * POST /api/admin/users
 * Create a new user (sends invitation email)
 */
export async function POST(request) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    console.log('Received body:', body);
    const { email, firstName, lastName, role = 'sales_manager' } = body;
    console.log('Parsed fields:', { email, firstName, lastName, role });

    // Validate required fields
    if (!email || !firstName || !lastName) {
      console.log('Validation failed:', { email, firstName, lastName });
      return NextResponse.json({ 
        error: 'Email, first name, and last name are required' 
      }, { status: 400 });
    }

    // Create user in Clerk and send invitation email
    const client = await clerkClient();
    console.log('Creating user with:', { emailAddress: [email], firstName, lastName, role });
    
    const newUser = await client.users.createUser({
      emailAddress: [email],
      firstName,
      lastName,
      publicMetadata: { role },
      skipPasswordRequirement: true
    });
    console.log('User created successfully:', newUser.id);

    // Save to MongoDB
    await User.create({ clerkUserId: newUser.id });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.emailAddresses[0].emailAddress,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.publicMetadata.role,
        createdAt: newUser.createdAt
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Create user error:', error);
    console.error('Error details:', error.errors);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to create user',
      details: error.message,
      clerkErrors: error.errors 
    }, { status: error.status || 500 });
  }
}
