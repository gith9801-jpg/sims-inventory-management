import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import API from '../api/api';
import { formatRWF } from '../utils/currency';

export default function StockOutForm({ spareParts, onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    sparePartId: '',
    stockOutQuantity: 1,
    stockOutUnitPrice: 0,
    stockOutDate: new Date().toISOString().split('T')[0]
  });
  const [availableStock, setAvailableStock] = useState(0);
  const [hasStockInRecords, setHasStockInRecords] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockInError, setStockInError] = useState(null);
  
  // Check both stock in records and available stock
  useEffect(() => {
    const checkStockStatus = async () => {
      if (!formData.sparePartId) {
        setStockInError(null);
        setAvailableStock(0);
        setHasStockInRecords(false);
        return;
      }
      
      setCheckingStock(true);
      try {
        // Get the selected spare part to check current quantity
        const sparePartResponse = await API.get(`/spareparts/${formData.sparePartId}`);
        const currentPart = sparePartResponse.data.data;
        setAvailableStock(currentPart.quantity);
        
        // Check if there are any stock in records
        const response = await API.get(`/stockin`);
        const records = response.data.data;
        const partRecords = records.filter(r => 
          r.sparePartId?._id === formData.sparePartId || 
          r.sparePartId === formData.sparePartId
        );
        
        const hasStockIn = partRecords.length > 0;
        setHasStockInRecords(hasStockIn);
        
        if (!hasStockIn) {
          setStockInError('❌ Cannot sell this item. No stock in records found. Please add stock in first.');
        } else if (currentPart.quantity === 0) {
          setStockInError('❌ This item is out of stock. Please add more stock in first.');
        } else {
          setStockInError(null);
        }
      } catch (error) {
        console.error('Error checking stock status:', error);
        setStockInError('Unable to verify stock. Please try again.');
      } finally {
        setCheckingStock(false);
      }
    };
    
    checkStockStatus();
  }, [formData.sparePartId]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'stockOutQuantity' || name === 'stockOutUnitPrice' ? parseFloat(value) || 0 : value
    }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate stock in records exist
    if (!hasStockInRecords) {
      alert('Cannot perform stock out. No stock in records found for this item. Please add stock in first.');
      return;
    }
    
    // Validate quantity
    if (formData.stockOutQuantity > availableStock) {
      alert(`Insufficient stock! Available quantity: ${availableStock}`);
      return;
    }
    
    if (formData.stockOutQuantity <= 0) {
      alert('Quantity must be greater than 0');
      return;
    }
    
    if (formData.stockOutUnitPrice <= 0) {
      alert('Unit price must be greater than 0');
      return;
    }
    
    onSubmit(formData);
  };
  
  const selectedPart = spareParts.find(p => p._id === formData.sparePartId);
  const totalPrice = formData.stockOutQuantity * formData.stockOutUnitPrice;
  const isValidStock = selectedPart && formData.stockOutQuantity <= availableStock && availableStock > 0 && hasStockInRecords;
  const remainingStock = availableStock - formData.stockOutQuantity;
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Add Stock Out (Sale)</h2>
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
                  {part.name} - {part.category} (Available: {part.quantity} units)
                </option>
              ))}
            </select>
          </div>
          
          {/* Stock Status Warning - IMPORTANT */}
          {formData.sparePartId && (
            <div className={`p-3 rounded-lg ${stockInError ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'}`}>
              <div className="flex items-start gap-2">
                <AlertCircle className={`w-4 h-4 mt-0.5 ${stockInError ? 'text-red-500' : 'text-green-500'}`} />
                <div className="flex-1">
                  {checkingStock ? (
                    <p className="text-sm text-gray-600 dark:text-gray-400">Checking stock status...</p>
                  ) : stockInError ? (
                    <p className="text-sm text-red-600 dark:text-red-400 font-medium">{stockInError}</p>
                  ) : (
                    <p className="text-sm text-green-600 dark:text-green-400">
                      ✓ Stock in records found. You can sell this item.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Stock Info Card */}
          {selectedPart && !stockInError && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Current Stock:</span>
                <span className="text-lg font-bold text-blue-600">{availableStock} units</span>
              </div>
              {selectedPart.unitPrice > 0 && (
                <div className="flex justify-between items-center mt-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Purchase Price:</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{formatRWF(selectedPart.unitPrice)}</span>
                </div>
              )}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Stock Out Quantity *</label>
            <input
              type="number"
              name="stockOutQuantity"
              value={formData.stockOutQuantity}
              onChange={handleChange}
              required
              min="1"
              max={availableStock || 0}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
              disabled={!hasStockInRecords || stockInError || availableStock === 0}
            />
            {availableStock > 0 && !stockInError && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Maximum available: {availableStock} units</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Selling Unit Price (RWF) *</label>
            <input
              type="number"
              name="stockOutUnitPrice"
              value={formData.stockOutUnitPrice}
              onChange={handleChange}
              required
              min="0"
              step="100"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
              placeholder="Price in Rwandan Francs"
              disabled={!hasStockInRecords || stockInError || availableStock === 0}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sale Date *</label>
            <input
              type="date"
              name="stockOutDate"
              value={formData.stockOutDate}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
              disabled={!hasStockInRecords || stockInError || availableStock === 0}
            />
          </div>
          
          {/* Transaction Summary */}
          {!stockInError && selectedPart && (
            <div className="bg-gradient-to-r from-green-50 to-yellow-50 dark:from-green-900/30 dark:to-yellow-900/30 p-4 rounded-lg space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Transaction Summary</p>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total Sale Amount:</span>
                  <span className="text-xl font-bold text-green-600">{formatRWF(totalPrice)}</span>
                </div>
                {selectedPart && selectedPart.unitPrice > 0 && formData.stockOutUnitPrice > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Cost of Goods Sold:</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{formatRWF(selectedPart.unitPrice * formData.stockOutQuantity)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t dark:border-gray-600">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Estimated Profit:</span>
                      <span className={`text-sm font-bold ${(formData.stockOutUnitPrice - selectedPart.unitPrice) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatRWF((formData.stockOutUnitPrice - selectedPart.unitPrice) * formData.stockOutQuantity)}
                      </span>
                    </div>
                  </>
                )}
              </div>
              {availableStock > 0 && (
                <p className={`text-sm mt-2 ${remainingStock >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {remainingStock >= 0 
                    ? `✓ After sale: ${remainingStock} units remaining`
                    : `✗ Cannot sell more than available stock!`}
                </p>
              )}
            </div>
          )}
          
          <div className="flex gap-3 pt-4">
            <button 
              type="submit" 
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!isValidStock}
            >
              Process Sale
            </button>
            <button 
              type="button" 
              onClick={onClose} 
              className="bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors flex-1"
            >
              Cancel
            </button>
          </div>
          
          {/* Help Text */}
          {formData.sparePartId && !hasStockInRecords && !checkingStock && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
              <p className="text-xs text-center text-yellow-700 dark:text-yellow-400">
                💡 You cannot sell this item because there are no stock in records.
                <br />
                Please go to <strong className="font-bold">Stock In</strong> page and add stock first.
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}