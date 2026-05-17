const express = require('express');
const router = express.Router();
const stockOutController = require('../controllers/stockOutController');

// Define routes - make sure all controller methods exist
router.post('/create', stockOutController.createStockOut);
router.get('/', stockOutController.getAllStockOut);
router.get('/sales-report', stockOutController.getSalesReport);
router.get('/stock-movement', stockOutController.getStockMovement);
router.delete('/delete/:id', stockOutController.deleteStockOut);

module.exports = router;