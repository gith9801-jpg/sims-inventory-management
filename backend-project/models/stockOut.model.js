const mongoose = require('mongoose');

const stockOutSchema = new mongoose.Schema({
  sparePartId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SparePart',
    required: [true, 'Spare part ID is required']
  },
  stockOutQuantity: {
    type: Number,
    required: [true, 'Stock out quantity is required'],
    min: [1, 'Stock out quantity must be at least 1']
  },
  stockOutUnitPrice: {
    type: Number,
    required: [true, 'Stock out unit price is required'],
    min: [0, 'Unit price cannot be negative']
  },
  stockOutTotalPrice: {
    type: Number,
    default: 0
  },
  stockOutDate: {
    type: Date,
    required: [true, 'Stock out date is required'],
    default: Date.now
  },
  profit: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Pre-save middleware to calculate stockOutTotalPrice and profit
stockOutSchema.pre('save', async function(next) {
  this.stockOutTotalPrice = this.stockOutQuantity * this.stockOutUnitPrice;
  
  // Calculate profit based on original purchase price
  const SparePart = mongoose.model('SparePart');
  const sparePart = await SparePart.findById(this.sparePartId);
  if (sparePart && sparePart.unitPrice) {
    this.profit = (this.stockOutUnitPrice - sparePart.unitPrice) * this.stockOutQuantity;
  }
  
  next();
});

module.exports = mongoose.model('StockOut', stockOutSchema);