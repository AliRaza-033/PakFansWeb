const mongoose = require('mongoose');
const { z } = require('zod');

// Zod validation schema
const UserValidationSchema = z.object({
  clerkUserId: z.string().min(1, 'Clerk User ID is required'),
});

const UserSchema = new mongoose.Schema({
  clerkUserId: {
    type: String,
    required: [true, 'Clerk User ID is required'],
    unique: true,
    index: true
  }
}, {
  timestamps: true
});

// Export both schema and validation
module.exports = {
  User: mongoose.models.User || mongoose.model('User', UserSchema),
  UserValidationSchema
};


// everything isactive etc should be from clerk like this a user object 

/*
{
  "id": "user_sample_123",
  "object": "user",
  "first_name": "Maren",
  "last_name": "Philips",
  "name": "Maren Philips",
  "has_image": true,
  "image_url": "https://images.clerk.dev/static/sample-avatar.png",
  "primary_email_address_id": "eml_123",
  "password_enabled": true,
  "passkeys": [],
  "two_factor_enabled": false,
  "email_addresses": [
    {
      "id": "eml_123",
      "object": "email_address",
      "email_address": "maren.philips@example.com",
      "verification": {
        "status": "verified",
        "strategy": "email_link",
        "attempts": 0,
        "expire_at": 1767256653625,
        "error": null
      },
      "linked_to": [],
      "created_at": 1766824053625,
      "updated_at": 1767256053625
    }
  ],
  "phone_numbers": [],
  "web3_wallets": [],
  "external_accounts": [],
  "enterprise_accounts": [],
  "public_metadata": {
    "role": "member",
    "feature_flag": "sample_only"
  },
  "private_metadata": {
    "internal_note": "This is a sample user constructed from settings"
  },
  "unsafe_metadata": {},
  "last_sign_in_at": 1767248853625,
  "last_active_at": 1767255153625,
  "created_at": 1759480053625,
  "updated_at": 1767256053625,
  "banned": false,
  "locked": false,
  "lockout_expires_in_seconds": null,
  "delete_self_enabled": false,
  "bypass_client_trust": false,
  "create_organization_enabled": true,
  "create_organizations_limit": null,
  "totp_enabled": false,
  "backup_code_enabled": false,
  "legal_accepted_at": null
}

*/
