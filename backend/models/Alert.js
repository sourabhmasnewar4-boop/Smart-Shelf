const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
  type: { type: String, enum: ['restock', 'expiry', 'integrity'], required: true },
  product_id: { type: String },
  shelf_id: { type: String },
  message: { type: String, required: true },
  is_read: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', AlertSchema);
