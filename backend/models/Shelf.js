const mongoose = require('mongoose');

const ShelfSchema = new mongoose.Schema({
  shelf_id: { type: String, required: true, unique: true },
  product_type: { type: String, required: true },
  capacity: { type: Number, required: true },
  current_quantity: { type: Number, default: 0 }
});

module.exports = mongoose.model('Shelf', ShelfSchema);
