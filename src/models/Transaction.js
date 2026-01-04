const mongoose = require('mongoose');
const { z } = require('zod');

// Zod validation schema
const TransactionValidationSchema = z.object({
  account: z.string().min(1, 'Account ID is required'),
  order: z.string().optional(),
  type: z.enum(['debit', 'credit'], {
    required_error: 'Transaction type is required'
  }),
  amount: z.number().positive('Amount must be positive'),
  description: z.string().min(1, 'Description is required'),
  category: z.enum(['dispatch', 'installation', 'scrap', 'payment', 'other']).default('other'),
  balanceAfter: z.number()
});

const TransactionSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    },
    type: {
        type: String,
        enum: ['debit', 'credit'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['dispatch', 'installation', 'scrap', 'payment', 'other'],
        default: 'other'
    },
    balanceAfter: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
TransactionSchema.index({ account: 1, createdAt: -1 });
TransactionSchema.index({ order: 1 });
TransactionSchema.index({ type: 1 });
TransactionSchema.index({ category: 1 });

// Export both schema and validation
module.exports = {
  Transaction: mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema),
  TransactionValidationSchema
};
