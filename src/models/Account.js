const mongoose = require('mongoose');
const { z } = require('zod');

// Zod validation schema
const AccountValidationSchema = z.object({
  accountCode: z.string().min(1, 'Account code is required').trim(),
  accountName: z.string().min(1, 'Account name is required').trim(),
  accountType: z.enum(['Company', 'ASC', 'Other']).default('Other'),
  balance: z.number().default(0),
  isActive: z.boolean().default(true)
});

const AccountUpdateValidationSchema = z.object({
  accountCode: z.string().min(1).trim().optional(),
  accountName: z.string().min(1).trim().optional(),
  accountType: z.enum(['Company', 'ASC', 'Other']).optional(),
  balance: z.number().optional(),
  isActive: z.boolean().optional()
});

const AccountSchema = new mongoose.Schema({
    accountCode: {
        type: String,
        required: true,
        trim: true
    },
    accountName: {
        type: String,
        required: true,
        trim: true
    },
    accountType: {
        type: String,
        enum: ['Company', 'ASC', 'Other'],
        default: 'Other'
    },
    balance: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        email: { type: String },
        role: { type: String }
    },
    lastModifiedBy: {
        email: { type: String },
        role: { type: String },
        modifiedAt: { type: Date }
    }
}, {
    timestamps: true
});

// Indexes
AccountSchema.index({ accountCode: 1 }, { unique: true });
AccountSchema.index({ accountType: 1 });
AccountSchema.index({ isActive: 1 });

// Method to update balance
AccountSchema.methods.updateBalance = async function (amount) {
    this.balance += amount;
    return this.save();
};

// Export both schema and validation
module.exports = {
  Account: mongoose.models.Account || mongoose.model('Account', AccountSchema),
  AccountValidationSchema,
  AccountUpdateValidationSchema
};
