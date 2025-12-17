const mongoose = require('mongoose');

const VerifyTokenSchema = new mongoose.Schema(
  {
    verifyId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Admin' },
    type: { type: String, default: 'verify' },
    used: { type: Boolean, default: false },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VerifyToken', VerifyTokenSchema);
