# Pak Fan Order Management System - Complete Application Overview

## 🎯 Project Summary

This is a complete, modern, enterprise-grade fan order management system built with Next.js 16, featuring multi-role access, real-time order tracking, automated workflow, and advanced features like dynamic PDF generation and cloud image storage.

## 🏗️ Architecture Overview

### Technology Stack
- **Frontend**: Next.js 16 (App Router), React 19
- **Styling**: Shadcn UI + Tailwind CSS (Dark/Light theme support)
- **Authentication**: Clerk (Role-based access in publicMetadata)
- **Database**: MongoDB + Mongoose (with Zod validation)
- **State Management**: Zustand (with persistence)
- **Form Handling**: React Hook Form + Zod
- **Image Storage**: Cloudinary (all images uploaded to cloud)
- **PDF Generation**: @react-pdf/renderer (dynamic, no file storage)
- **Email**: Nodemailer (workflow notifications)
- **Icons**: Lucide React
- **Notifications**: Sonner toasts

### Key Constants
```javascript
PRICE_PER_FAN = 11395
SCRAP_AMOUNT_PER_FAN = 1500
VENDOR = 'Ms Rafiq Engineering Industries Limited Royal Fans Gujrat'
```

## 👥 User Roles & Permissions

### 1. **Admin**
- Full system access
- User management (Create, Update, Delete users via Clerk API)
- Ban/Unban users
- View all statistics and reports
- Access to all dashboards

### 2. **Sales Manager**
- Create new orders
- Dispatch orders (after address is added)
- Generate invoices (after installation)
- View orders and statistics

### 3. **Supervisor**
- Add dispatching addresses to orders
- Complete installation (upload old/new fan images to Cloudinary)
- Record scrap amount (with optional screenshot to Cloudinary)

### 4. **Accounts Manager**
- View all accounts and their balances
- Adjust ledger for invoice payments (credit transaction)
- Adjust ledger for scrap payments (credit transaction)
- View transaction history

## 📋 Complete Workflow

```
1. Sales Manager creates order
   ↓
2. Supervisor adds dispatching address
   ↓
3. Sales Manager dispatches order
   → Creates DEBIT transaction in account ledger (qty × ₨11,395)
   ↓
4. Supervisor completes installation
   → Uploads old fan images to Cloudinary
   → Uploads new fan images to Cloudinary
   ↓
5. Supervisor records scrap amount
   → Uploads payment screenshot to Cloudinary (optional)
   ↓
6. Sales Manager generates invoice PDF
   → Dynamic generation with @react-pdf/renderer
   → Downloads to user's computer (not saved on server)
   ↓
7. Accounts Manager adjusts invoice payment
   → Creates CREDIT transaction (invoice amount)
   ↓
8. Accounts Manager adjusts scrap payment
   → Creates CREDIT transaction (scrap amount)
   ↓
9. Order marked as COMPLETED
   (when both invoice and scrap adjusted)
```

## 📁 Project Structure

### Models (src/models/)
```
✅ User.js - Links to Clerk via clerkUserId
✅ Order.js - Complete order schema with workflow tracking
✅ Account.js - Account ledger with balance
✅ Transaction.js - Financial transactions (debit/credit)
```

### Services (src/services/)
```
✅ cloudinaryService.js - Image upload/delete operations
✅ emailService.js - Email notifications (ready for integration)
```

### State Management (src/store/)
```
✅ useUserStore - User state with role helpers
✅ useOrderStore - Orders with filters
✅ useAccountStore - Accounts management
✅ useTransactionStore - Transaction tracking
✅ useUIStore - UI state (theme, modals)
```

### API Routes (src/app/api/)
```
Admin APIs:
✅ /api/admin/users - GET (list), POST (create via Clerk)
✅ /api/admin/users/[userId] - GET, PATCH, DELETE
✅ /api/admin/users/[userId]/ban - POST (ban/unban)
✅ /api/admin/stats - GET (dashboard statistics)

Order APIs:
✅ /api/orders - GET (with filters), POST
✅ /api/orders/[orderId] - GET, PUT, DELETE
✅ /api/orders/adjust-ledger - POST (invoice/scrap adjustments)
✅ /api/orders/upload-installation-images - POST (to Cloudinary)
✅ /api/orders/upload-scrap-screenshot - POST (to Cloudinary)
✅ /api/orders/[orderId]/invoice - GET (generates PDF dynamically)

Account APIs:
✅ /api/accounts - GET, POST
✅ /api/accounts/[accountId] - GET (with transactions), PATCH, DELETE
```

### Pages (src/app/)
```
✅ /admin - Admin dashboard with user management
✅ /sales-manager - Order creation and dispatching
✅ /supervisor - Address, installation, scrap management
✅ /account-manager - Ledger adjustments
✅ /invoice/[invoiceId] - Detailed order view
```

### Components (src/components/)
```
Order Components:
✅ OrdersTable.jsx - Reusable orders table with role-based actions
✅ AddOrderDialog.jsx - Create new order form
✅ DispatchOrderDialog.jsx - Dispatch order confirmation
✅ DispatchingAddressDialog.jsx - Add dispatching address
✅ InstallationDialog.jsx - Upload installation images (Cloudinary)
✅ ScrapAmountDialog.jsx - Record scrap with screenshot (Cloudinary)
✅ LedgerAdjustmentDialog.jsx - Adjust invoice/scrap payments

Admin Components:
✅ UserManagement.jsx - User CRUD with Clerk API
✅ StatsOverview.jsx - Dashboard statistics
✅ RecentOrders.jsx - Recent orders display
✅ OrderTrendsChart.jsx - Order trends with recharts
```

## 🔑 Key Features

### 1. **Role-Based Access Control**
- All user operations via Clerk API
- Roles stored in Clerk publicMetadata
- Protected routes with role checking
- Dynamic UI based on user role

### 2. **Image Management (Cloudinary)**
- ✅ All images uploaded to Cloudinary (not server)
- Old fan images stored in `oldFanImages` array
- New fan images stored in `newFanImages` array
- Scrap screenshot stored in `scrapScreenshot` field
- Optimized image delivery with Cloudinary transformations

### 3. **Dynamic PDF Generation**
- ✅ PDFs generated with @react-pdf/renderer
- Generated on-demand when user clicks download
- NOT saved to server filesystem
- Includes customer info, order details, product table, payment summary
- Professional invoice template with 3-inch top margin for letterhead

### 4. **Financial Management**
- Automatic debit transaction on dispatch (fan amount)
- Manual credit transactions by Accounts Manager (invoice + scrap)
- Account balance auto-calculated from transactions
- Transaction history tracking

### 5. **Workflow Tracking**
- Real-time status updates
- Visual workflow indicators
- Email notifications on status changes (ready for integration)

## 🚀 Getting Started

### Environment Variables Required
```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_key
CLERK_SECRET_KEY=your_clerk_secret

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (for future notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email
EMAIL_PASSWORD=your_password
```

### Installation
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

## 📊 Order Workflow States

### Workflow Boolean Fields
- `dispatchingAddressAdded` - Supervisor added address
- `dispatch` - Sales Manager dispatched order
- `installation` - Supervisor completed installation
- `scrapAmountRecorded` - Supervisor recorded scrap
- `invoiceGenerated` - Sales Manager generated invoice
- `invoiceAdjusted` - Accounts Manager adjusted invoice payment
- `scrapAdjusted` - Accounts Manager adjusted scrap payment
- `ledgerAdjusted` - Both adjustments complete (order completed)

## 💰 Financial Calculations

### Invoice Amount
```javascript
fanAmount = qty × 11395
scrapAmount = qty × 1500 (or custom)
invoiceTotal = fanAmount - scrapAmount
```

### Transactions
```javascript
// On Dispatch (Debit)
amount = qty × 11395
type = 'debit'
description = 'Fan dispatched'

// On Invoice Adjustment (Credit)
amount = (qty × 11395) - scrapAmount
type = 'credit'
description = 'Invoice payment'

// On Scrap Adjustment (Credit)
amount = scrapAmount
type = 'credit'
description = 'Scrap payment'
```

## 🎨 UI Features

- Dark/Light theme support (next-themes)
- Responsive design (mobile-first)
- Loading states with spinners
- Toast notifications (Sonner)
- Modal dialogs for all actions
- Data tables with search and filters
- Charts and statistics (Recharts)
- Image preview and upload
- Form validation with error messages

## 🔄 Future Enhancements (Optional)

1. **Email Notifications**
   - Integrate emailService.js
   - Send emails on workflow state changes
   - Notify relevant users

2. **Real-time Updates**
   - WebSocket or Server-Sent Events
   - Live order status updates

3. **Advanced Reporting**
   - Export reports to Excel/PDF
   - Custom date range filtering
   - Revenue analytics

4. **Inventory Management**
   - Track fan stock
   - Low stock alerts

5. **Customer Portal**
   - Customers can track their orders
   - View invoice history

## ✅ What's Completed

✅ All models with Zod validation
✅ Cloudinary service (images to cloud)
✅ Zustand state management
✅ Database connection utility
✅ Admin dashboard and APIs
✅ Sales Manager dashboard
✅ Supervisor dashboard
✅ Accounts Manager dashboard
✅ All order modals and dialogs
✅ Invoice generation with react-pdf
✅ Order detail page
✅ User management via Clerk
✅ Ledger adjustment logic
✅ Image upload to Cloudinary
✅ Workflow tracking
✅ Financial calculations
✅ Role-based access control

## 🎯 Ready for Production

The application is now feature-complete and ready for:
1. Environment variable configuration
2. MongoDB database setup
3. Clerk account setup
4. Cloudinary account setup
5. Deployment to Vercel/similar platform

## 📝 Notes

- Images are NEVER saved to server, always Cloudinary
- PDFs are NEVER saved to server, generated dynamically
- User authentication via Clerk only
- All user operations through Clerk API
- Roles in Clerk publicMetadata
- MongoDB for order/account/transaction data only

---

**Built with ❤️ using modern web technologies**
