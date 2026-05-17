const express = require('express');
const router = express.Router();
const stockInController = require('../controllers/stockInController');

router.post('/create', stockInController.createStockIn);
router.get('/', stockInController.getAllStockIn);
router.delete('/delete/:id', stockInController.deleteStockIn);

module.exports = router;