const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const productSearchController = require('../controllers/productSearchController');

router.get('/', authMiddleware, productSearchController.searchProducts);

module.exports = router;
