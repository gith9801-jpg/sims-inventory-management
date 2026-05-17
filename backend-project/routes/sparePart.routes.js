const express = require('express');
const router = express.Router();
const sparePartController = require('../controllers/sparePartController');

router.post('/create', sparePartController.createSparePart);
router.get('/', sparePartController.getAllSpareParts);
router.get('/:id', sparePartController.getSparePartById);
router.put('/update/:id', sparePartController.updateSparePart);
router.delete('/delete/:id', sparePartController.deleteSparePart);

module.exports = router;