const mongoose = require('mongoose');

const MenuPermissionSchema = new mongoose.Schema(
  {
    menu_item_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true
    },
    role_name: {
      type: String,
      required: true
    },
    can_view: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Compound index for unique menu-role combination
MenuPermissionSchema.index({ menu_item_id: 1, role_name: 1 }, { unique: true });
MenuPermissionSchema.index({ menu_item_id: 1 });
MenuPermissionSchema.index({ role_name: 1 });

module.exports = mongoose.model('MenuPermission', MenuPermissionSchema);