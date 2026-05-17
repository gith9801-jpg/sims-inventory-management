const SparePart = require('../models/sparePart.model');
const StockIn = require('../models/stockIn.model');
const StockOut = require('../models/stockOut.model');

// Get dashboard analytics
exports.getAnalytics = async (req, res) => {
  try {
    const { period } = req.query;
    const now = new Date();
    let dateFilter = {};
    
    // Date filtering based on period
    if (period === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = { $gte: weekAgo };
    } else if (period === 'month') {
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFilter = { $gte: monthAgo };
    } else if (period === 'year') {
      const yearAgo = new Date(now);
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      dateFilter = { $gte: yearAgo };
    }
    
    // Get all spare parts
    const spareParts = await SparePart.find();
    const totalProducts = spareParts.length;
    const totalStockValue = spareParts.reduce((sum, p) => sum + (p.totalPrice || 0), 0);
    const totalUnits = spareParts.reduce((sum, p) => sum + p.quantity, 0);
    const lowStockItems = spareParts.filter(p => p.quantity < 10).length;
    
    // Get stock in data
    const stockInFilter = dateFilter.$gte ? { stockInDate: dateFilter } : {};
    const stockInRecords = await StockIn.find(stockInFilter).populate('sparePartId');
    const totalStockIn = stockInRecords.reduce((sum, r) => sum + r.stockInQuantity, 0);
    const stockInValue = stockInRecords.reduce((sum, r) => sum + (r.stockInQuantity * (r.sparePartId?.unitPrice || 0)), 0);
    
    // Get stock out data
    const stockOutFilter = dateFilter.$gte ? { stockOutDate: dateFilter } : {};
    const stockOutRecords = await StockOut.find(stockOutFilter).populate('sparePartId');
    const totalStockOut = stockOutRecords.reduce((sum, r) => sum + r.stockOutQuantity, 0);
    const totalSales = stockOutRecords.reduce((sum, r) => sum + (r.stockOutTotalPrice || 0), 0);
    const totalProfit = stockOutRecords.reduce((sum, r) => sum + (r.profit || 0), 0);
    
    // Get sales by day for chart
    const salesByDay = {};
    stockOutRecords.forEach(record => {
      const date = new Date(record.stockOutDate).toLocaleDateString();
      salesByDay[date] = (salesByDay[date] || 0) + record.stockOutTotalPrice;
    });
    
    // Get top selling products
    const productSales = {};
    stockOutRecords.forEach(record => {
      const productName = record.sparePartId?.name || 'Unknown';
      productSales[productName] = (productSales[productName] || 0) + record.stockOutQuantity;
    });
    
    const topProducts = Object.entries(productSales)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
    
    // Get stock by category
    const categoryStock = {};
    spareParts.forEach(part => {
      categoryStock[part.category] = (categoryStock[part.category] || 0) + part.quantity;
    });
    
    // Get recent stock movements
    const recentStockIn = await StockIn.find().populate('sparePartId').sort({ stockInDate: -1 }).limit(5);
    const recentStockOut = await StockOut.find().populate('sparePartId').sort({ stockOutDate: -1 }).limit(5);
    
    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalProducts,
          totalStockValue,
          totalUnits,
          lowStockItems,
          totalStockIn,
          stockInValue,
          totalStockOut,
          totalSales,
          totalProfit
        },
        charts: {
          salesByDay: Object.entries(salesByDay).map(([date, amount]) => ({ date, amount })),
          topProducts,
          categoryStock: Object.entries(categoryStock).map(([category, quantity]) => ({ category, quantity }))
        },
        recentActivity: {
          stockIn: recentStockIn,
          stockOut: recentStockOut
        }
      }
    });
  } catch (error) {
    console.error('Error in getAnalytics:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get real-time dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const spareParts = await SparePart.find();
    const stockIn = await StockIn.find();
    const stockOut = await StockOut.find();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaySales = stockOut.filter(s => new Date(s.stockOutDate) >= today);
    const todaySalesAmount = todaySales.reduce((sum, s) => sum + (s.stockOutTotalPrice || 0), 0);
    
    res.status(200).json({
      success: true,
      data: {
        totalProducts: spareParts.length,
        totalStockValue: spareParts.reduce((sum, p) => sum + (p.totalPrice || 0), 0),
        totalUnits: spareParts.reduce((sum, p) => sum + p.quantity, 0),
        lowStockCount: spareParts.filter(p => p.quantity < 10).length,
        todaySales: todaySales.length,
        todaySalesAmount,
        totalProfit: stockOut.reduce((sum, s) => sum + (s.profit || 0), 0)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};