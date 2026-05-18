import { useState } from 'react';
import { X } from 'lucide-react';

export default function StockInForm({ spareParts, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    sparePartId: '',
    stockInQuantity: '',
    stockInDate: new Date().toISOString().split('T')[0]
  });
  const [errors, setErrors] = useState({});
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'stockInQuantity' ? (value === '' ? '' : parseInt(value) || 0) : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate quantity is not empty and greater than 0
    if (!formData.stockInQuantity || formData.stockInQuantity === '') {
      alert('Please enter stock in quantity');
      return;
    }
    
    const quantity = parseInt(formData.stockInQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      alert('Stock in quantity must be greater than 0');
      return;
    }
    
    const submitData = {
      ...formData,
      stockInQuantity: quantity
    };
    onSubmit(submitData);
  };
  
  const selectedPart = spareParts.find(p => p._id === formData.sparePartId);
  const newQuantity = selectedPart ? selectedPart.quantity + (parseInt(formData.stockInQuantity) || 0) : 0;
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Add Stock In</h2>
          <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Spare Part *</label>
            <select
              name="sparePartId"
              value={formData.sparePartId}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select a spare part</option>
              {spareParts.map(part => (
                <option key={part._id} value={part._id}>
                  {part.name} - {part.category} (Current: {part.quantity} units)
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Stock In Quantity *</label>
            <input
              type="number"
              name="stockInQuantity"
              value={formData.stockInQuantity}
              onChange={handleChange}
              required
              min="1"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter quantity to add"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date *</label>
            <input
              type="date"
              name="stockInDate"
              value={formData.stockInDate}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          
          {selectedPart && formData.stockInQuantity && (
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400">After adding:</p>
              <p className="text-lg font-bold text-green-600">
                New Quantity: {selectedPart.quantity + parseInt(formData.stockInQuantity)} units
              </p>
            </div>
          )}
          
          <div className="flex gap-3 pt-4">
            <button type="submit" className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
              Add Stock
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}