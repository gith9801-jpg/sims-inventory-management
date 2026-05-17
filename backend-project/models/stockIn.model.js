const mongoose = require('mongoose');

const stockInSchema = new mongoose.Schema({
  sparePartId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SparePart',
    required: [true, 'Spare part ID is required']
  },
  stockInQuantity: {
    type: Number,
    required: [true, 'Stock in quantity is required'],
    min: [1, 'Stock in quantity must be at least 1']
  },
  stockInDate: {
    type: Date,
    required: [true, 'Stock in date is required'],
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('StockIn', stockInSchema);