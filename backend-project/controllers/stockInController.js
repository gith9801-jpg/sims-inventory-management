const StockIn = require('../models/stockIn.model');
const SparePart = require('../models/sparePart.model');

// Create stock in record
exports.createStockIn = async (req, res) => {
  try {
    const { sparePartId, stockInQuantity, stockInDate } = req.body;
    
    // Validation
    if (!sparePartId || !stockInQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Spare part ID and stock in quantity are required'
      });
    }
    
    if (stockInQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock in quantity must be greater than 0'
      });
    }
    
    // Check if spare part exists
    const sparePart = await SparePart.findById(sparePartId);
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Spare part not found'
      });
    }
    
    // Create stock in record
    const stockIn = new StockIn({
      sparePartId,
      stockInQuantity,
      stockInDate: stockInDate || new Date()
    });
    
    await stockIn.save();
    
    // Update spare part quantity
    sparePart.quantity += stockInQuantity;
    await sparePart.save();
    
    // Populate spare part details
    const populatedStockIn = await StockIn.findById(stockIn._id).populate('sparePartId');
    
    res.status(201).json({
      success: true,
      message: 'Stock in record created successfully',
      data: populatedStockIn
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all stock in records
exports.getAllStockIn = async (req, res) => {
  try {
    const stockInRecords = await StockIn.find()
      .populate('sparePartId')
      .sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: stockInRecords
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete stock in record
exports.deleteStockIn = async (req, res) => {
  try {
    const stockIn = await StockIn.findById(req.params.id);
    if (!stockIn) {
      return res.status(404).json({
        success: false,
        message: 'Stock in record not found'
      });
    }
    
    // Reverse the quantity update
    const sparePart = await SparePart.findById(stockIn.sparePartId);
    if (sparePart) {
      sparePart.quantity -= stockIn.stockInQuantity;
      if (sparePart.quantity < 0) sparePart.quantity = 0;
      await sparePart.save();
    }
    
    await StockIn.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Stock in record deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};