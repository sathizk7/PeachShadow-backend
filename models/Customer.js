const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, unique: true, required: true },
    password: { type: String },
    phone: { type: String },
    image: { type: String },
    address: { type: Object, default: {} },
    shippingAddress: { type: Array, default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', CustomerSchema);
