const StockOut = require('../models/stockOut.model');
const SparePart = require('../models/sparePart.model');
const StockIn = require('../models/stockIn.model');

// Create stock out record - REQUIRES stock in records to exist
exports.createStockOut = async (req, res) => {
  try {
    const { sparePartId, stockOutQuantity, stockOutUnitPrice, stockOutDate } = req.body;
    
    // Validation
    if (!sparePartId || !stockOutQuantity || !stockOutUnitPrice) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    if (stockOutQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock out quantity must be greater than 0'
      });
    }
    
    if (stockOutUnitPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Unit price cannot be negative'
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
    
    // REQUIREMENT: Check if there is any stock in record
    const stockInRecords = await StockIn.find({ sparePartId });
    if (stockInRecords.length === 0) {
      return res.status(400).json({
        success: false,
        message: '⚠️ Cannot perform stock out. No stock in records found for this item. Please add stock in first before selling.'
      });
    }
    
    // Check if sufficient stock is available
    if (sparePart.quantity < stockOutQuantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock! Available quantity: ${sparePart.quantity}`
      });
    }
    
    // Create stock out record
    const stockOut = new StockOut({
      sparePartId,
      stockOutQuantity,
      stockOutUnitPrice,
      stockOutDate: stockOutDate || new Date()
    });
    
    await stockOut.save();
    
    // Update spare part quantity (decrease)
    sparePart.quantity -= stockOutQuantity;
    await sparePart.save();
    
    // Populate spare part details
    const populatedStockOut = await StockOut.findById(stockOut._id).populate('sparePartId');
    
    res.status(201).json({
      success: true,
      message: 'Stock out record created successfully',
      data: populatedStockOut
    });
  } catch (error) {
    console.error('Error in createStockOut:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all stock out records
exports.getAllStockOut = async (req, res) => {
  try {
    const { startDate, endDate, sparePartId } = req.query;
    let filter = {};
    
    if (startDate || endDate) {
      filter.stockOutDate = {};
      if (startDate) filter.stockOutDate.$gte = new Date(startDate);
      if (endDate) filter.stockOutDate.$lte = new Date(endDate);
    }
    
    if (sparePartId) {
      filter.sparePartId = sparePartId;
    }
    
    const stockOutRecords = await StockOut.find(filter)
      .populate('sparePartId')
      .sort({ stockOutDate: -1 });
      
    res.status(200).json({
      success: true,
      data: stockOutRecords
    });
  } catch (error) {
    console.error('Error in getAllStockOut:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get sales report
exports.getSalesReport = async (req, res) => {
  try {
    const { period, startDate, endDate } = req.query;
    let dateFilter = {};
    const now = new Date();
    
    if (period === 'daily') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dateFilter = { stockOutDate: { $gte: today } };
    } else if (period === 'weekly') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = { stockOutDate: { $gte: weekAgo } };
    } else if (period === 'monthly') {
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFilter = { stockOutDate: { $gte: monthAgo } };
    } else if (startDate && endDate) {
      dateFilter = {
        stockOutDate: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }
    
    const sales = await StockOut.find(dateFilter).populate('sparePartId');
    
    const totalSales = sales.reduce((sum, sale) => sum + (sale.stockOutTotalPrice || 0), 0);
    const totalProfit = sales.reduce((sum, sale) => sum + (sale.profit || 0), 0);
    const totalUnits = sales.reduce((sum, sale) => sum + sale.stockOutQuantity, 0);
    
    // Aggregate top products
    const topProductsMap = new Map();
    sales.forEach(sale => {
      const productId = sale.sparePartId?._id?.toString();
      if (productId) {
        if (!topProductsMap.has(productId)) {
          topProductsMap.set(productId, {
            _id: productId,
            totalQuantity: 0,
            totalRevenue: 0,
            totalProfit: 0,
            count: 0,
            product: [sale.sparePartId]
          });
        }
        const product = topProductsMap.get(productId);
        product.totalQuantity += sale.stockOutQuantity;
        product.totalRevenue += sale.stockOutTotalPrice;
        product.totalProfit += (sale.profit || 0);
        product.count += 1;
      }
    });
    
    const topProducts = Array.from(topProductsMap.values())
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, 10);
    
    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalSales,
          totalProfit,
          totalUnits,
          transactionCount: sales.length
        },
        topProducts,
        sales,
        period: period || 'custom'
      }
    });
  } catch (error) {
    console.error('Error in getSalesReport:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get stock movement history
exports.getStockMovement = async (req, res) => {
  try {
    const { sparePartId, startDate, endDate } = req.query;
    
    let stockInFilter = {};
    let stockOutFilter = {};
    
    if (sparePartId) {
      stockInFilter.sparePartId = sparePartId;
      stockOutFilter.sparePartId = sparePartId;
    }
    
    if (startDate || endDate) {
      if (startDate) {
        stockInFilter.stockInDate = { $gte: new Date(startDate) };
        stockOutFilter.stockOutDate = { $gte: new Date(startDate) };
      }
      if (endDate) {
        stockInFilter.stockInDate = { ...stockInFilter.stockInDate, $lte: new Date(endDate) };
        stockOutFilter.stockOutDate = { ...stockOutFilter.stockOutDate, $lte: new Date(endDate) };
      }
    }
    
    const stockIn = await StockIn.find(stockInFilter).populate('sparePartId');
    const stockOut = await StockOut.find(stockOutFilter).populate('sparePartId');
    
    const movements = [
      ...stockIn.map(item => ({
        ...item.toObject(),
        movementType: 'IN',
        quantity: item.stockInQuantity,
        date: item.stockInDate,
        totalValue: item.stockInQuantity * (item.sparePartId?.unitPrice || 0)
      })),
      ...stockOut.map(item => ({
        ...item.toObject(),
        movementType: 'OUT',
        quantity: -item.stockOutQuantity,
        date: item.stockOutDate,
        totalValue: item.stockOutTotalPrice
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    res.status(200).json({
      success: true,
      data: movements
    });
  } catch (error) {
    console.error('Error in getStockMovement:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete stock out record
exports.deleteStockOut = async (req, res) => {
  try {
    const stockOut = await StockOut.findById(req.params.id);
    if (!stockOut) {
      return res.status(404).json({
        success: false,
        message: 'Stock out record not found'
      });
    }
    
    // Reverse the quantity update (add back to stock)
    const sparePart = await SparePart.findById(stockOut.sparePartId);
    if (sparePart) {
      sparePart.quantity += stockOut.stockOutQuantity;
      await sparePart.save();
    }
    
    await StockOut.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Stock out record deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStockOut:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};