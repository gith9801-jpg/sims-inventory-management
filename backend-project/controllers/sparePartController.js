const SparePart = require('../models/sparePart.model');

exports.createSparePart = async (req, res) => {
  try {
    const { name, category, quantity, unitPrice, images, mainImage } = req.body;

    if (!name || !category || quantity === undefined || unitPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const sparePart = new SparePart({
      name,
      category,
      quantity,
      unitPrice,
      images: images || [],
      mainImage: mainImage || (images && images[0]) || ''
    });

    await sparePart.save();

    res.status(201).json({
      success: true,
      message: 'Spare part created successfully',
      data: sparePart
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all spare parts
exports.getAllSpareParts = async (req, res) => {
  try {
    const spareParts = await SparePart.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: spareParts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get single spare part
exports.getSparePartById = async (req, res) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Spare part not found'
      });
    }
    res.status(200).json({
      success: true,
      data: sparePart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update spare part
exports.updateSparePart = async (req, res) => {
  try {
    const { name, category, quantity, unitPrice } = req.body;
    const sparePart = await SparePart.findById(req.params.id);
    
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Spare part not found'
      });
    }
    
    if (quantity !== undefined && quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity cannot be negative'
      });
    }
    
    if (unitPrice !== undefined && unitPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Unit price cannot be negative'
      });
    }
    
    const updatedSparePart = await SparePart.findByIdAndUpdate(
      req.params.id,
      { name, category, quantity, unitPrice },
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Spare part updated successfully',
      data: updatedSparePart
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete spare part
exports.deleteSparePart = async (req, res) => {
  try {
    const sparePart = await SparePart.findById(req.params.id);
    if (!sparePart) {
      return res.status(404).json({
        success: false,
        message: 'Spare part not found'
      });
    }
    
    await SparePart.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Spare part deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};