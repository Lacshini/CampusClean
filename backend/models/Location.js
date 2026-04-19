const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['washroom', 'corridor', 'classroom', 'cafeteria', 'lab'],
      required: true,
    },
    block: { type: String, required: true }, // A Block, B Block, etc.
    floor: { type: String },
    description: { type: String },
    qrCode: { type: String }, // base64 QR image
    averageRating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    lastCleaned: { type: Date },
    assignedWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Location', locationSchema);
