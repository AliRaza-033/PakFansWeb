const mongoose = require('mongoose');
const { z } = require('zod');

// Zod validation schema
const SettingsValidationSchema = z.object({
  fanModels: z.array(z.string()).default([]),
  fanColors: z.array(z.string()).default([]),
  dispatchModes: z.array(z.string()).default(['Vehicle', 'Courier']),
  electricityCompanies: z.array(z.string()).default([]),
  pricePerFan: z.number().min(0).default(11395),
  vendor: z.string().default('Ms Rafiq Engineering Industries Limited Royal Fans Gujrat')
});

const SettingsSchema = new mongoose.Schema({
  fanModels: [{
    type: String,
    trim: true
  }],
  fanColors: [{
    type: String,
    trim: true
  }],
  dispatchModes: [{
    type: String,
    trim: true,
    default: ['Vehicle', 'Courier']
  }],
  electricityCompanies: [{
    type: String,
    trim: true
  }],
  pricePerFan: {
    type: Number,
    default: 11395,
    min: 0
  },
  vendor: {
    type: String,
    default: 'Ms Rafiq Engineering Industries Limited Royal Fans Gujrat',
    trim: true
  },
  // Singleton pattern - only one settings document
  isSingleton: {
    type: Boolean,
    default: true,
    unique: true
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
SettingsSchema.index({ isSingleton: 1 }, { unique: true });

// Static method to get or create settings
SettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne({ isSingleton: true });
  
  if (!settings) {
    settings = await this.create({
      fanModels: ['56 INCH DECORATOR', '56 INCH CLASSIC', '48 INCH'],
      fanColors: ['White', 'Brown', 'Black',],
      dispatchModes: ['Vehicle', 'Courier'],
      electricityCompanies: ['LESCO', 'FESCO', 'GEPCO', 'IESCO', 'MEPCO', 'PESCO', 'QESCO', 'SEPCO', 'HESCO', 'K-Electric'],
      pricePerFan: 11395,
      vendor: 'Ms Rafiq Engineering Industries Limited Royal Fans Gujrat',
      isSingleton: true
    });
  }
  
  return settings;
};

// Static method to update settings
SettingsSchema.statics.updateSettings = async function(updates) {
  let settings = await this.getSettings();
  Object.assign(settings, updates);
  return settings.save();
};

module.exports = {
  Settings: mongoose.models.Settings || mongoose.model('Settings', SettingsSchema),
  SettingsValidationSchema
};
