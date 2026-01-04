// NotificationAPI Service - Backend Only
import notificationapi from 'notificationapi-node-server-sdk';
import { clerkClient } from '@clerk/nextjs/server';

// Initialize once
let isInitialized = false;

function initializeNotificationAPI() {
  if (!isInitialized) {
    const clientId = process.env.NOTIFICATIONAPI_CLIENT_ID;
    const clientSecret = process.env.NOTIFICATIONAPI_CLIENT_SECRET;
    
    if (!clientId || !clientSecret) {
      console.error('❌ NotificationAPI credentials not found in environment variables');
      return false;
    }
    
    console.log('🔧 Initializing NotificationAPI...');
    notificationapi.init(clientId, clientSecret);
    isInitialized = true;
    console.log('✅ NotificationAPI initialized successfully');
    return true;
  }
  return true;
}

/**
 * Send notification to specific user(s) across all channels (email, web push, in-app)
 * @param {Object} options - Notification options
 * @param {string} options.type - Notification type/template ID
 * @param {Object|Array} options.users - User(s) to send to: { id, email, name } or array of users
 * @param {string} options.title - Notification title
 * @param {string} options.message - Notification message
 * @param {Object} options.data - Additional data/parameters
 * @param {string} options.url - Optional URL to redirect to
 * @param {string} options.imageUrl - Optional image URL
 */
export async function sendNotification({
  type = 'order_notification',
  users,
  title,
  message,
  data = {},
  url,
  imageUrl
}) {
  try {
    const initialized = initializeNotificationAPI();
    
    if (!initialized) {
      console.error('❌ Cannot send notification: NotificationAPI not initialized');
      return [];
    }

    // Normalize users to array
    const userList = Array.isArray(users) ? users : [users];
    
    console.log(`📤 Sending ${type} notification to ${userList.length} user(s)`);

    // Send to all users
    const promises = userList.map(async (user) => {
      try {
        console.log(`📧 Sending to: ${user.email} (ID: ${user.id})`);
        
        const response = await notificationapi.send({
          notificationId: type,
          user: {
            id: user.id,
            email: user.email,
          },
          mergeTags: {
            title,
            message,
            url: url || '',
            imageUrl: imageUrl || '',
            ...data
          }
        });

        console.log(`✅ Notification sent to ${user.email}`);
        return { success: true, user: user.email };
      } catch (error) {
        console.error(`❌ Failed to send notification to ${user.email}:`, error.response?.data || error.message);
        return { success: false, user: user.email, error: error.response?.data?.message || error.message };
      }
    });

    const results = await Promise.all(promises);
    const successCount = results.filter(r => r.success).length;
    console.log(`📊 Notification results: ${successCount}/${results.length} successful`);
    return results;
  } catch (error) {
    console.error('❌ NotificationAPI Error:', error);
    throw error;
  }
}

/**
 * Send notification to ALL users with specific roles
 * @param {Object} options - Notification options
 * @param {string[]} options.roles - Array of roles to notify (admin, supervisor, sales_manager, accounts_manager)
 * @param {string} options.type - Notification type
 * @param {string} options.title - Notification title
 * @param {string} options.message - Notification message
 * @param {Object} options.data - Additional data
 * @param {string} options.url - Optional URL
 */
export async function notifyAllUsers({ roles = [], type, title, message, data, url, imageUrl }) {
  try {
    console.log(`🔍 Fetching users with roles: ${roles.join(', ')}`);
    
    // Get all users from Clerk with specified roles
    const client = await clerkClient();
    const allUsers = [];
    
    // Fetch users for each role
    for (const role of roles) {
      const users = await client.users.getUserList({
        limit: 100
      });
      
      const filteredUsers = users.data
        .filter(user => user.publicMetadata?.role === role)
        .map(user => ({
          id: user.id,
          email: user.emailAddresses[0]?.emailAddress,
          name: user.firstName || user.emailAddresses[0]?.emailAddress
        }));
      
      console.log(`👥 Found ${filteredUsers.length} users with role: ${role}`);
      allUsers.push(...filteredUsers);
    }

    // Remove duplicates
    const uniqueUsers = Array.from(new Map(allUsers.map(u => [u.email, u])).values());

    console.log(`📢 Notifying ${uniqueUsers.length} unique users`);

    if (uniqueUsers.length === 0) {
      console.warn('⚠️ No users found with specified roles');
      return [];
    }

    return await sendNotification({
      type,
      users: uniqueUsers,
      title,
      message,
      data,
      url,
      imageUrl
    });
  } catch (error) {
    console.error('❌ Error notifying all users:', error);
    throw error;
  }
}

/**
 * Notify admins only
 */
export async function notifyAdmins({ type, title, message, data, url, imageUrl }) {
  return notifyAllUsers({
    roles: ['admin'],
    type,
    title,
    message,
    data,
    url,
    imageUrl
  });
}

/**
 * Notify supervisors only
 */
export async function notifySupervisors({ type, title, message, data, url, imageUrl }) {
  return notifyAllUsers({
    roles: ['supervisor'],
    type,
    title,
    message,
    data,
    url,
    imageUrl
  });
}

/**
 * Notify account managers only
 */
export async function notifyAccountManagers({ type, title, message, data, url, imageUrl }) {
  return notifyAllUsers({
    roles: ['accounts_manager'],
    type,
    title,
    message,
    data,
    url,
    imageUrl
  });
}

/**
 * Notify sales managers only
 */
export async function notifySalesManagers({ type, title, message, data, url, imageUrl }) {
  return notifyAllUsers({
    roles: ['sales_manager'],
    type,
    title,
    message,
    data,
    url,
    imageUrl
  });
}

/**
 * Notify everyone (all roles)
 */
export async function notifyEveryone({ type, title, message, data, url, imageUrl }) {
  return notifyAllUsers({
    roles: ['admin', 'supervisor', 'sales_manager', 'accounts_manager'],
    type,
    title,
    message,
    data,
    url,
    imageUrl
  });
}
