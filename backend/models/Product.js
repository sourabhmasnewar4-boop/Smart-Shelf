const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  product_id: { type: String, required: true, unique: true },
  product_name: { type: String, required: true },
  shelf_id: { type: String, required: true },
  quantity: { type: Number, required: true },
  expiry_date: { type: Date, required: true },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', ProductSchema);
