import { Trash2, TrendingDown } from 'lucide-react';
import { formatRWF } from '../utils/currency';

export default function StockOutTable({ stockOutRecords, onDelete }) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-RW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Spare Part</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Quantity Out</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Unit Price</th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {stockOutRecords && stockOutRecords.length > 0 ? (
            stockOutRecords.map((record) => (
              <tr key={record._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-red-500" />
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
                <td className="px-6 py-4 text-sm text-right font-semibold text-red-600">
                  -{record.stockOutQuantity}
                 </td>
                <td className="px-6 py-4 text-sm text-right text-gray-800 dark:text-gray-200">{formatRWF(record.stockOutUnitPrice)}</td>
                <td className="px-6 py-4 text-sm text-right text-yellow-600 font-bold">
                  {formatRWF(record.stockOutTotalPrice)}
                 </td>
                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{formatDate(record.stockOutDate)}</td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => onDelete(record._id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                    title="Delete this stock out record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                 </td>
               </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center py-8 text-gray-500 dark:text-gray-400">
                No stock out records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}