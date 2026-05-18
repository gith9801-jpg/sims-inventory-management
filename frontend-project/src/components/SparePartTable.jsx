import { Edit, Trash2, Eye, Image as ImageIcon, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatRWF } from '../utils/currency';
import { useState } from 'react';

export default function SparePartTable({ spareParts, onEdit, onDelete, onView }) {
  const [expandedRow, setExpandedRow] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [lightboxImages, setLightboxImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState({});

  const openLightbox = (images, index) => {
    const validImages = images.filter(img => img && img.trim() !== '');
    if (validImages.length === 0) return;
    setLightboxImages(validImages);
    setCurrentImageIndex(index);
    setLightboxImage(validImages[index]);
  };

  const closeLightbox = () => {
    setLightboxImage(null);
    setLightboxImages([]);
    setCurrentImageIndex(0);
  };

  const nextImage = () => {
    const nextIndex = (currentImageIndex + 1) % lightboxImages.length;
    setCurrentImageIndex(nextIndex);
    setLightboxImage(lightboxImages[nextIndex]);
  };

  const prevImage = () => {
    const prevIndex = (currentImageIndex - 1 + lightboxImages.length) % lightboxImages.length;
    setCurrentImageIndex(prevIndex);
    setLightboxImage(lightboxImages[prevIndex]);
  };

  const handleImageError = (partId, imageIndex) => {
    setImageErrors(prev => ({ ...prev, [`${partId}-${imageIndex}`]: true }));
  };

  const getImageSrc = (part, index = 0) => {
    const images = part.images && Array.isArray(part.images) ? part.images.filter(img => img && img.trim() !== '') : [];
    const errorKey = `${part._id}-${index}`;
    
    if (imageErrors[errorKey]) {
      return 'https://via.placeholder.com/50?text=No+Image';
    }
    
    if (index === 0) {
      return part.mainImage || (images[0]) || 'https://via.placeholder.com/50?text=No+Image';
    }
    
    return images[index] || 'https://via.placeholder.com/50?text=No+Image';
  };

  return (
    <>
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="inline-block min-w-full align-middle">
          <div className="overflow-hidden shadow sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Image</th>
                  <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                  <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Quantity</th>
                  <th scope="col" className="hidden sm:table-cell px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Unit Price (RWF)</th>
                  <th scope="col" className="hidden md:table-cell px-3 sm:px-6 py-2 sm:py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total (RWF)</th>
                  <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {spareParts && spareParts.length > 0 ? (
                  spareParts.map((part) => {
                    const images = part.images && Array.isArray(part.images) ? part.images.filter(img => img && img.trim() !== '') : [];
                    const hasImages = images.length > 0;
                    const mainImage = getImageSrc(part, 0);
                    
                    return (
                      <>
                        <tr key={part._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                            <button
                              onClick={() => hasImages && openLightbox(images, 0)}
                              className="relative cursor-pointer focus:outline-none"
                              disabled={!hasImages}
                            >
                              <img
                                src={mainImage}
                                alt={part.name}
                                className="w-10 h-10 object-cover rounded-lg border border-gray-200 dark:border-gray-600 hover:border-green-500 transition-all"
                                onError={() => handleImageError(part._id, 0)}
                              />
                              {hasImages && images.length > 1 && (
                                <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                                  {images.length}
                                </span>
                              )}
                            </button>
                          </td>
                          <td className="px-3 sm:px-6 py-2 sm:py-4">
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{part.name}</p>
                              {part.description && part.description !== 'No description provided' && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">{part.description.substring(0, 50)}...</p>
                              )}
                            </div>
                           </td>
                          <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                            <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded-full text-xs">
                              {part.category}
                            </span>
                           </td>
                          <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-800 dark:text-gray-200">{part.quantity}</td>
                          <td className="hidden sm:table-cell px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-sm text-right text-gray-800 dark:text-gray-200">{formatRWF(part.unitPrice)}</td>
                          <td className="hidden md:table-cell px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-sm text-right text-green-600 font-bold">
                            {formatRWF(part.totalPrice)}
                          </td>
                          <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-center">
                            <div className="flex gap-2 justify-center">
                              {hasImages && (
                                <button
                                  onClick={() => openLightbox(images, 0)}
                                  className="text-purple-600 hover:text-purple-800 transition-colors p-1"
                                  title="View Images"
                                >
                                  <ImageIcon className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => onView && onView(part)}
                                className="text-blue-600 hover:text-blue-800 transition-colors p-1"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onEdit(part)}
                                className="text-green-600 hover:text-green-800 transition-colors p-1"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onDelete(part._id)}
                                className="text-red-600 hover:text-red-800 transition-colors p-1"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                           </td>
                        </tr>
                        {expandedRow === part._id && (
                          <tr className="bg-gray-50 dark:bg-gray-700 sm:hidden">
                            <td colSpan="7" className="px-4 py-3 dark:text-gray-200">
                              <div className="space-y-2">
                                <p><strong>Unit Price:</strong> {formatRWF(part.unitPrice)}</p>
                                <p><strong>Total Price:</strong> {formatRWF(part.totalPrice)}</p>
                                {part.description && part.description !== 'No description provided' && (
                                  <p><strong>Description:</strong> {part.description}</p>
                                )}
                                {hasImages && (
                                  <div>
                                    <strong>Images ({images.length}):</strong>
                                    <div className="flex gap-2 mt-2 overflow-x-auto">
                                      {images.map((img, idx) => (
                                        <button
                                          key={idx}
                                          onClick={() => openLightbox(images, idx)}
                                          className="flex-shrink-0"
                                        >
                                          <img 
                                            src={img} 
                                            alt={`${part.name} ${idx+1}`} 
                                            className="w-16 h-16 object-cover rounded border border-gray-200 dark:border-gray-600 hover:border-green-500 transition-all"
                                            onError={(e) => {
                                              e.target.src = 'https://via.placeholder.com/64?text=Error';
                                            }}
                                          />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                             </td>
                           </tr>
                        )}
                      </>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-gray-500 dark:text-gray-400">
                      No spare parts found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Image Viewing */}
      {lightboxImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
          >
            <X className="w-8 h-8" />
          </button>
          
          {lightboxImages.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          
          <div className="max-w-4xl max-h-[90vh] w-full h-full flex flex-col items-center justify-center">
            <img
              src={lightboxImage}
              alt="Full size view"
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400?text=Image+Not+Available';
              }}
            />
            
            {lightboxImages.length > 1 && (
              <>
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2 max-w-full justify-center">
                  {lightboxImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCurrentImageIndex(idx);
                        setLightboxImage(img);
                      }}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                        currentImageIndex === idx ? 'border-green-500 ring-2 ring-green-200' : 'border-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <p className="text-white text-sm mt-2">
                  {currentImageIndex + 1} / {lightboxImages.length}
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}