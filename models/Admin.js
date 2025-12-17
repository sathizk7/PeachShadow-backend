const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, unique: true, required: true },
    password: { type: String },
    phone: { type: String },
    image: { type: String },
    role: { type: String, default: 'Admin' },
    status: { type: String, default: 'active' },
    access_list: { type: Array, default: [] },
    joiningDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', AdminSchema);
