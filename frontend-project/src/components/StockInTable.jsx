import { Trash2, Package } from 'lucide-react';

export default function StockInTable({ stockInRecords, onDelete, spareParts }) {
  
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-RW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Calculate running stock balance for each record
  const getRunningStock = () => {
    const stockMap = new Map();
    
    // Sort records by date (oldest first)
    const sortedRecords = [...stockInRecords].sort((a, b) => 
      new Date(a.stockInDate) - new Date(b.stockInDate)
    );
    
    return sortedRecords.map(record => {
      const partId = record.sparePartId?._id;
      const currentBalance = (stockMap.get(partId) || 0) + record.stockInQuantity;
      stockMap.set(partId, currentBalance);
      
      return {
        ...record,
        runningStock: currentBalance
      };
    });
  };
  
  const recordsWithRunningStock = getRunningStock();
  
  // Get current stock (real-time) for each product
  const getCurrentStock = (sparePartId) => {
    const sparePart = spareParts?.find(p => p._id === sparePartId);
    return sparePart ? sparePart.quantity : 0;
  };
  
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Spare Part</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Quantity In</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Balance After</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {recordsWithRunningStock && recordsWithRunningStock.length > 0 ? (
            recordsWithRunningStock.map((record) => {
              const currentRealStock = getCurrentStock(record.sparePartId?._id);
              const isLowStock = currentRealStock < 10 && currentRealStock > 0;
              const isOutOfStock = currentRealStock === 0;
              
              return (
                <tr key={record._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {record.sparePartId?.name || 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                    <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded-full text-xs">
                      {record.sparePartId?.category || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-semibold text-green-600">
                    +{record.stockInQuantity}
                  </td>
                  <td className="px-6 py-4 text-sm text-right">
                    <span className={`font-semibold ${
                      isOutOfStock ? 'text-red-600' : 'text-blue-600'
                    }`}>
                      {record.runningStock} units
                    </span>
                    {isLowStock && !isOutOfStock && (
                      <span className="ml-2 text-xs text-orange-500">⚠️ Low stock</span>
                    )}
                    {isOutOfStock && (
                      <span className="ml-2 text-xs text-red-500">Out of stock!</span>
                    )}
                    {record.runningStock !== currentRealStock && (
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Current: {currentRealStock} units
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{formatDate(record.stockInDate)}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => onDelete(record._id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                      title="Delete this stock in record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                   </td>
                 </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="6" className="text-center py-8 text-gray-500 dark:text-gray-400">
                No stock in records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}