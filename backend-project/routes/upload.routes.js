const express = require('express');
const router = express.Router();

// Simple endpoint to accept base64 images
router.post('/image', (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({
        success: false,
        message: 'No image provided'
      });
    }
    
    // Just return the image as-is (store in database)
    res.status(200).json({
      success: true,
      url: image
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;