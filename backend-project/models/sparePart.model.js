const mongoose = require('mongoose');

const sparePartSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative']
  },
  unitPrice: {
    type: Number,
    required: [true, 'Unit price is required'],
    min: [0, 'Unit price cannot be negative']
  },
  totalPrice: {
    type: Number,
    default: 0
  },
  images: {
    type: [String],
    default: []
  },
  mainImage: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Pre-save middleware to calculate totalPrice
sparePartSchema.pre('save', function(next) {
  this.totalPrice = this.quantity * this.unitPrice;
  if (this.images && this.images.length > 0 && !this.mainImage) {
    this.mainImage = this.images[0];
  }
  next();
});

// Pre-findOneAndUpdate middleware to calculate totalPrice
sparePartSchema.pre('findOneAndUpdate', async function(next) {
  const update = this.getUpdate();
  if (update.quantity !== undefined || update.unitPrice !== undefined) {
    const doc = await this.model.findOne(this.getQuery());
    const quantity = update.quantity !== undefined ? update.quantity : doc.quantity;
    const unitPrice = update.unitPrice !== undefined ? update.unitPrice : doc.unitPrice;
    update.totalPrice = quantity * unitPrice;
    this.setUpdate(update);
  }
  next();
});

module.exports = mongoose.model('SparePart', sparePartSchema);