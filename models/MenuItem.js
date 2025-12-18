const mongoose = require('mongoose');

const MenuItemSchema = new mongoose.Schema(
  {
    parent_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      default: null
    },
    label: {
      type: String,
      required: true,
      trim: true
    },
    icon: {
      type: String,
      default: null
    },
    link: {
      type: String,
      default: null
    },
    sort_order: {
      type: Number,
      default: 0
    },
    is_active: {
      type: Boolean,
      default: true
    },
    is_header: {
      type: Boolean,
      default: false
    },
    badge_name: {
      type: String,
      default: null
    },
    badge_color: {
      type: String,
      default: null
    },
    sub_items: {
      type: String,
      default: null
    },
    permissions: [{
      type: String
    }],
    admin_only: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// Indexes for performance
MenuItemSchema.index({ parent_id: 1 });
MenuItemSchema.index({ sort_order: 1 });
MenuItemSchema.index({ is_active: 1 });
MenuItemSchema.index({ admin_only: 1 });

module.exports = mongoose.model('MenuItem', MenuItemSchema);