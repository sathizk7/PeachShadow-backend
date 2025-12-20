const mongoose = require('mongoose');

const UserRoleSchema = new mongoose.Schema(
  {
    role_name: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    description: {
      type: String,
      default: null
    },
    is_active: {
      type: Boolean,
      default: true
    },
    permissions: [{
      type: String
    }]
  },
  { timestamps: true }
);

UserRoleSchema.index({ role_name: 1 });
UserRoleSchema.index({ is_active: 1 });

module.exports = mongoose.model('UserRole', UserRoleSchema);