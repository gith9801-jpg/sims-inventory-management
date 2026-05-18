import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { formatRWF } from '../utils/currency';

export default function ProductViewModal({ product, onClose }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});
  
  if (!product) return null;
  
  // Get images array, ensure it's valid
  let images = [];
  if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    images = product.images.filter(img => img && img.trim() !== '');
  }
  
  // If no images, show placeholder
  if (images.length === 0) {
    images = ['https://via.placeholder.com/400?text=No+Image+Available'];
  }
  
  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };
  
  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };
  
  const handleImageError = (index) => {
    setImageErrors(prev => ({ ...prev, [index]: true }));
  };
  
  const getImageSrc = (index) => {
    if (imageErrors[index]) {
      return 'https://via.placeholder.com/400?text=Image+Not+Available';
    }
    return images[index];
  };
  
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 p-4 sm:p-6 flex justify-between items-center">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Product Details</h2>
          <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
        
        <div className="p-4 sm:p-6">
          {/* Image Gallery */}
          <div className="relative mb-6">
            <div className="relative h-64 sm:h-96 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
              {images[currentImageIndex] ? (
                <img
                  src={getImageSrc(currentImageIndex)}
                  alt={`${product.name} - ${currentImageIndex + 1}`}
                  className="w-full h-full object-contain"
                  onError={() => handleImageError(currentImageIndex)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-16 h-16 text-gray-400 dark:text-gray-500" />
                  <p className="text-gray-500 dark:text-gray-400 ml-2">No image available</p>
                </div>
              )}
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            
            {/* Image counter */}
            <div className="text-center mt-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {currentImageIndex + 1} / {images.length}
              </span>
            </div>
            
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto pb-2 justify-center">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      currentImageIndex === idx ? 'border-green-500 ring-2 ring-green-200' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                    }`}
                  >
                    <img 
                      src={img} 
                      alt={`Thumbnail ${idx + 1}`} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/64?text=Error';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {/* Product Information */}
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{product.name}</h3>
              <span className="inline-block mt-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded-full text-xs">
                {product.category}
              </span>
            </div>
            
            {product.description && product.description !== 'No description provided' && (
              <div>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{product.description}</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Unit Price</p>
                <p className="text-2xl font-bold text-green-600">{formatRWF(product.unitPrice)}</p>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Value</p>
                <p className="text-2xl font-bold text-yellow-600">{formatRWF(product.totalPrice)}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Available Quantity</p>
                <p className="text-2xl font-bold text-blue-600">{product.quantity} units</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">Last Updated</p>
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {new Date(product.updatedAt).toLocaleDateString('en-RW')}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="sticky bottom-0 bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 p-4 sm:p-6">
          <button
            onClick={onClose}
            className="w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}