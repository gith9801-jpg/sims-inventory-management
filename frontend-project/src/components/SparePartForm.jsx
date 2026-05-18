import { useState, useEffect, useRef } from 'react';
import { X, Trash2, Upload, Loader2 } from 'lucide-react';
import { formatRWF } from '../utils/currency';

export default function SparePartForm({ sparePart, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: 0,
    unitPrice: 0,
    images: [],
    mainImage: ''
  });
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  
  useEffect(() => {
    if (sparePart) {
      setFormData({
        name: sparePart.name || '',
        category: sparePart.category || '',
        quantity: sparePart.quantity || 0,
        unitPrice: sparePart.unitPrice || 0,
        images: sparePart.images || [],
        mainImage: sparePart.mainImage || (sparePart.images && sparePart.images[0]) || ''
      });
      if (sparePart.images && sparePart.images.length > 0) {
        setImagePreviews(sparePart.images);
      }
    }
  }, [sparePart]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'unitPrice' ? parseFloat(value) || 0 : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          const maxSize = 600;
          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = (height * maxSize) / width;
              width = maxSize;
            } else {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          resolve(dataUrl);
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };
  
  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (validFiles.length === 0) {
      alert('Please select valid image files');
      return;
    }
    
    if (validFiles.length + formData.images.length > 10) {
      alert('Maximum 10 images per product');
      return;
    }
    
    setUploading(true);
    
    const newPreviews = [];
    const compressedImages = [];
    
    for (const file of validFiles) {
      try {
        if (file.size > 5 * 1024 * 1024) {
          alert(`Image ${file.name} is too large (max 5MB)`);
          continue;
        }
        
        const compressed = await compressImage(file);
        compressedImages.push(compressed);
        newPreviews.push(compressed);
      } catch (error) {
        console.error('Error compressing image:', error);
      }
    }
    
    const updatedImages = [...formData.images, ...compressedImages];
    const updatedPreviews = [...imagePreviews, ...newPreviews];
    
    setImagePreviews(updatedPreviews);
    setFormData(prev => ({
      ...prev,
      images: updatedImages,
      mainImage: prev.mainImage || (compressedImages[0] || '')
    }));
    setUploading(false);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const removeImage = (index) => {
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    const newImages = formData.images.filter((_, i) => i !== index);
    
    setImagePreviews(newPreviews);
    setFormData(prev => ({
      ...prev,
      images: newImages,
      mainImage: prev.mainImage === prev.images[index] 
        ? (newImages[0] || '')
        : prev.mainImage
    }));
  };
  
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name || !formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (formData.quantity === undefined || formData.quantity < 0) newErrors.quantity = 'Quantity cannot be negative';
    if (formData.unitPrice === undefined || formData.unitPrice < 0) newErrors.unitPrice = 'Unit price cannot be negative';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      alert('Please fill in all required fields');
      return;
    }
    
    const submitData = {
      name: formData.name.trim(),
      category: formData.category,
      quantity: Number(formData.quantity),
      unitPrice: Number(formData.unitPrice),
      images: formData.images,
      mainImage: formData.mainImage || (formData.images[0] || '')
    };
    
    onSubmit(submitData);
  };
  
  const totalPrice = formData.quantity * formData.unitPrice;
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
            {sparePart ? 'Edit Spare Part' : 'Add Spare Part'}
          </h2>
          <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base dark:bg-gray-700 dark:text-white ${
                errors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Enter spare part name"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base dark:bg-gray-700 dark:text-white ${
                errors.category ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
            >
              <option value="">Select category</option>
              <option value="Electronics">Electronics</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Electrical">Electrical</option>
              <option value="Body Parts">Body Parts</option>
              <option value="Engine Parts">Engine Parts</option>
              <option value="Accessories">Accessories</option>
              <option value="Other">Other</option>
            </select>
            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                required
                min="0"
                step="1"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base dark:bg-gray-700 dark:text-white ${
                  errors.quantity ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
              />
              {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Unit Price (RWF) *</label>
              <input
                type="number"
                name="unitPrice"
                value={formData.unitPrice}
                onChange={handleChange}
                required
                min="0"
                step="100"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base dark:bg-gray-700 dark:text-white ${
                  errors.unitPrice ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                }`}
                placeholder="Price in Rwandan Francs"
              />
              {errors.unitPrice && <p className="text-red-500 text-xs mt-1">{errors.unitPrice}</p>}
            </div>
          </div>
          
          {/* Image Upload Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Product Images (Optional)</label>
            
            <div className="mb-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                disabled={uploading}
              >
                <div className="flex flex-col items-center gap-2">
                  {uploading ? (
                    <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
                  ) : (
                    <Upload className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  )}
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {uploading ? 'Processing images...' : 'Click to upload images from your computer'}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Supports JPG, PNG, GIF (Max 5MB per image)</p>
                </div>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif"
                multiple
                onChange={handleImageSelect}
                className="hidden"
                disabled={uploading}
              />
            </div>
            
            {imagePreviews.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Images ({imagePreviews.length} of 10 max)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-2 border dark:border-gray-600 rounded-lg">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-28 object-cover rounded-lg border-2 hover:border-green-500 transition-all"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, mainImage: preview }));
                          }}
                          className={`text-xs px-2 py-1 rounded ${
                            formData.mainImage === preview 
                              ? 'bg-green-500 text-white' 
                              : 'bg-blue-500 text-white'
                          }`}
                        >
                          {formData.mainImage === preview ? 'Main' : 'Set as Main'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="bg-red-500 text-white p-1 rounded hover:bg-red-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      {formData.mainImage === preview && (
                        <div className="absolute top-1 left-1 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">
                          Main
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Price Summary */}
          <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 p-3 sm:p-4 rounded-lg space-y-2">
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Price Summary</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Value (RWF)</p>
                <p className="text-lg font-bold text-green-600">{formatRWF(totalPrice)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Unit Price</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{formatRWF(formData.unitPrice)}</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button 
              type="submit" 
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={uploading}
            >
              {sparePart ? 'Update Spare Part' : 'Create Spare Part'}
            </button>
            <button 
              type="button" 
              onClick={onClose} 
              className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors flex-1"
              disabled={uploading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}