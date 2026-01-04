const mongoose = require('mongoose');
const { z } = require('zod');

// Zod validation schemas
const ApplicantValidationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  fatherName: z.string().optional().or(z.literal('')),
  mobile: z.string().optional().or(z.literal('')),
  cnic: z.string().optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  province: z.string().optional().or(z.literal('')),
  division: z.string().optional().or(z.literal('')),
  district: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal(''))
});

const BankDetailsValidationSchema = z.object({
  bankName: z.string().optional(),
  districtId: z.string().optional(),
  tehsilId: z.string().optional()
});

const OrderInfoValidationSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  consumerNo: z.string().min(1, 'Consumer number is required'),
  electricityCompany: z.string().optional().or(z.literal('')),
  bankName: z.string().optional().or(z.literal('')),
  model: z.string().optional().or(z.literal('')),
  color: z.string().optional().or(z.literal('')),
  qty: z.number().min(1, 'Quantity must be at least 1'),
  installationCharges: z.number().optional()
});

const ExistingOldFansValidationSchema = z.object({
  model: z.string().optional(),
  quantity: z.number().optional()
});

const DispatchingAddressValidationSchema = z.object({
  address: z.string().optional(),
  city: z.string().optional(),
  type: z.string().optional()
});

const DispatchDetailsValidationSchema = z.object({
  accountDC: z.string().optional(),
  mode: z.string().optional(),
  trackingId: z.string().optional(),
  dispatchCost: z.number().optional(),
  ref: z.string().optional(),
  dispatchedAt: z.date().optional()
});

const InstallationValidationSchema = z.object({
  oldFansImages: z.array(z.string()).optional(),
  newFansImages: z.array(z.string()).optional(),
  installedAt: z.date().optional()
});

const ScrapAmountValidationSchema = z.object({
  amount: z.number().optional(),
  screenshot: z.string().optional(),
  processedAt: z.date().optional()
});

const InvoiceValidationSchema = z.object({
  invoiceId: z.string().optional(),
  invoiceAmount: z.number().optional(),
  scrapPaymentStatus: z.enum(['pending', 'completed']).optional(),
  invoicePaymentStatus: z.enum(['pending', 'completed']).optional(),
  generatedAt: z.date().optional()
});

const WorkflowValidationSchema = z.object({
  dispatchingAddressAdded: z.boolean().default(false),
  dispatch: z.boolean().default(false),
  installation: z.boolean().default(false),
  invoiceGenerated: z.boolean().default(false),
  scrapProcessed: z.boolean().default(false),
  invoiceAdjusted: z.boolean().default(false),
  scrapAdjusted: z.boolean().default(false),
  ledgerAdjusted: z.boolean().default(false)
});

const CreatedByValidationSchema = z.object({
  email: z.string().optional(),
  role: z.string().optional()
});

const OrderValidationSchema = z.object({
  deliveryNote: z.string().optional(),
  applicant: ApplicantValidationSchema,
  bankDetails: BankDetailsValidationSchema.optional(),
  orderInfo: OrderInfoValidationSchema,
  existingOldFans: ExistingOldFansValidationSchema.optional(),
  dispatchingAddress: DispatchingAddressValidationSchema.optional(),
  dispatchDetails: DispatchDetailsValidationSchema.optional(),
  installation: InstallationValidationSchema.optional(),
  scrapAmount: ScrapAmountValidationSchema.optional(),
  invoice: InvoiceValidationSchema.optional(),
  workflow: WorkflowValidationSchema.optional(),
  createdBy: CreatedByValidationSchema.optional()
});

const OrderSchema = new mongoose.Schema({

      account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: false // Optional at creation, can be assigned later by accounts manager
      },

      deliveryNote: { type: String },

      // Track who created and modified at each step
      createdBy: {
        email: { type: String },
        role: { type: String }
      },
      addressAddedBy: {
        email: { type: String },
        role: { type: String },
        addedAt: { type: Date }
      },
      dispatchedBy: {
        email: { type: String },
        role: { type: String },
        dispatchedAt: { type: Date }
      },
      installedBy: {
        email: { type: String },
        role: { type: String },
        installedAt: { type: Date }
      },
      scrapProcessedBy: {
        email: { type: String },
        role: { type: String },
        processedAt: { type: Date }
      },
      invoiceGeneratedBy: {
        email: { type: String },
        role: { type: String },
        generatedAt: { type: Date }
      },

         applicant: {
        name: { type: String, required: true },
        fatherName: { type: String },
        mobile: { type: String },
        cnic: { type: String },
        email: { type: String },
        province: { type: String },
        division: { type: String },
        district: { type: String },
        city: { type: String },
        address: { type: String }
    },

      bankDetails: {
        bankName: { type: String },
        districtId: { type: String },
        tehsilId: { type: String }
    },


      orderInfo: {
        orderId: {
            type: String,
            required: true
        },
         consumerNo: { type: String, required: true },
        electricityCompany: String,  // Optional for now
        bankName: String,  // Optional for now
        model: String,
        color: String,
        qty: { type: Number, required: true },
        installationCharges: Number
    },
 existingOldFans: {
        model: { type: String },
        quantity: { type: Number }
    },

     dispatchingAddress: {
        address: { type: String },
        city: { type: String },
        type: { type: String }
    },

       dispatchDetails: {
        accountDC: { type: String },
        mode: { type: String },
        trackingId: { type: String },
        dispatchCost: { type: Number },
        ref: { type: String },
        dispatchedAt: { type: Date }
    },

    // Installation Details
    installationImages: {
        oldFan: [{ type: String }],
        newFan: [{ type: String }]
    },

    // Scrap Amount
    scrapAmount: {
        amount: { type: Number },
        screenshot: { type: String },
        processedAt: { type: Date }
    },

    // Invoice Details
    invoice: {
        invoiceId: { type: String },
        invoiceAmount: { type: Number },
        scrapPaymentStatus: { 
            type: String, 
            enum: ['pending', 'completed'],
            default: 'pending'
        },
        invoicePaymentStatus: { 
            type: String, 
            enum: ['pending', 'completed'],
            default: 'pending'
        },
        generatedAt: { type: Date }
    },

    // Payment Receipts
    paymentReceipts: [{ type: String }],

    workflow: {
        dispatchingAddressAdded: { type: Boolean, default: false },
        dispatch: { type: Boolean, default: false },
        installation: { type: Boolean, default: false },
        invoiceGenerated: { type: Boolean, default: false },
        scrapProcessed: { type: Boolean, default: false },
        invoiceAdjusted: { type: Boolean, default: false },
        scrapAdjusted: { type: Boolean, default: false },
        ledgerAdjusted: { type: Boolean, default: false }
    }
}, {
    timestamps: true
});

// Indexes for better query performance
OrderSchema.index({ 'orderInfo.orderId': 1 }, { unique: true });
OrderSchema.index({ 'applicant.cnic': 1 });
OrderSchema.index({ 'applicant.mobile': 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ 'workflow.dispatch': 1 });
OrderSchema.index({ 'workflow.installation': 1 });

// Export both schema and validation
module.exports = {
  Order: mongoose.models.Order || mongoose.model('Order', OrderSchema),
  OrderValidationSchema,
  ApplicantValidationSchema,
  OrderInfoValidationSchema,
  DispatchDetailsValidationSchema,
  InstallationValidationSchema,
  ScrapAmountValidationSchema,
  InvoiceValidationSchema,
  WorkflowValidationSchema
};
