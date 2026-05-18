import { useEffect, useState } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Package, 
  Calendar, Download, Printer, BarChart3, 
  PieChart, LineChart, X 
} from 'lucide-react';
import API from '../api/api';
import { formatRWF } from '../utils/currency';
import Loader from '../components/Loader';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [period, setPeriod] = useState('weekly');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [movements, setMovements] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [spareParts, setSpareParts] = useState([]);

  useEffect(() => {
    fetchSpareParts();
    fetchReport();
    fetchStockMovement();
  }, []);

  const fetchSpareParts = async () => {
    try {
      const response = await API.get('/spareparts');
      setSpareParts(response.data.data);
    } catch (error) {
      console.error('Error fetching spare parts:', error);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = `/stockout/sales-report?period=${period}`;
      if (showCustomDate && customStartDate && customEndDate) {
        url = `/stockout/sales-report?startDate=${customStartDate}&endDate=${customEndDate}`;
      }
      const response = await API.get(url);
      setReportData(response.data.data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStockMovement = async () => {
    try {
      let url = '/stockout/stock-movement';
      if (selectedProduct) {
        url += `?sparePartId=${selectedProduct}`;
      }
      const response = await API.get(url);
      setMovements(response.data.data);
    } catch (error) {
      console.error('Error fetching stock movement:', error);
    }
  };

  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    if (newPeriod !== 'custom') {
      setShowCustomDate(false);
      setTimeout(() => fetchReport(), 100);
    } else {
      setShowCustomDate(true);
    }
  };

  const handleCustomDateApply = () => {
    if (customStartDate && customEndDate) {
      fetchReport();
    }
  };

  const handleProductFilter = () => {
    fetchStockMovement();
  };

  const printReport = () => {
    window.print();
  };

  const exportToCSV = () => {
    if (!reportData || !reportData.sales) return;
    
    const headers = ['Product', 'Quantity', 'Unit Price', 'Total Price', 'Profit', 'Date'];
    const csvData = reportData.sales.map(sale => [
      sale.sparePartId?.name || 'N/A',
      sale.stockOutQuantity,
      sale.stockOutUnitPrice,
      sale.stockOutTotalPrice,
      sale.profit || 0,
      new Date(sale.stockOutDate).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${period}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6 print:p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">Reports & Analytics</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">View sales reports, stock movement, and profitability</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportToCSV}
            className="bg-green-500 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={printReport}
            className="bg-blue-500 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600 transition-colors text-sm"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handlePeriodChange('daily')}
            className={`px-4 py-2 rounded-lg transition-colors ${period === 'daily' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
          >
            Daily
          </button>
          <button
            onClick={() => handlePeriodChange('weekly')}
            className={`px-4 py-2 rounded-lg transition-colors ${period === 'weekly' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
          >
            Weekly
          </button>
          <button
            onClick={() => handlePeriodChange('monthly')}
            className={`px-4 py-2 rounded-lg transition-colors ${period === 'monthly' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => handlePeriodChange('custom')}
            className={`px-4 py-2 rounded-lg transition-colors ${period === 'custom' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
          >
            Custom Range
          </button>
        </div>
        
        {showCustomDate && (
          <div className="mt-4 flex flex-wrap gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>
            <button
              onClick={handleCustomDateApply}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
            >
              Apply
            </button>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      {reportData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Sales</p>
                <p className="text-2xl font-bold">{formatRWF(reportData.summary.totalSales)}</p>
              </div>
              <DollarSign className="w-8 h-8 opacity-80" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Profit</p>
                <p className="text-2xl font-bold">{formatRWF(reportData.summary.totalProfit)}</p>
              </div>
              <TrendingUp className="w-8 h-8 opacity-80" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Units Sold</p>
                <p className="text-2xl font-bold">{reportData.summary.totalUnits}</p>
              </div>
              <Package className="w-8 h-8 opacity-80" />
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Transactions</p>
                <p className="text-2xl font-bold">{reportData.summary.transactionCount}</p>
              </div>
              <BarChart3 className="w-8 h-8 opacity-80" />
            </div>
          </div>
        </div>
      )}

      {/* Top Selling Products */}
      {reportData && reportData.topProducts && reportData.topProducts.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Top Selling Products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Units Sold</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Revenue</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {reportData.topProducts.map((product, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                      {product.product[0]?.name || 'Unknown Product'}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-800 dark:text-gray-200">{product.totalQuantity}</td>
                    <td className="px-6 py-4 text-sm text-right text-green-600 font-semibold">
                      {formatRWF(product.totalRevenue)}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-blue-600 font-semibold">
                      {formatRWF(product.totalProfit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Movement History */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Stock Movement History</h2>
            <select
              value={selectedProduct}
              onChange={(e) => {
                setSelectedProduct(e.target.value);
                setTimeout(() => handleProductFilter(), 100);
              }}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Products</option>
              {spareParts.map(part => (
                <option key={part._id} value={part._id}>{part.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Product</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Type</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Quantity</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Total Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {movements.slice(0, 20).map((movement, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                    {new Date(movement.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                    {movement.sparePartId?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      movement.movementType === 'IN' 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' 
                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                    }`}>
                      {movement.movementType === 'IN' ? 'Stock In' : 'Stock Out'}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-sm text-right font-semibold ${
                    movement.movementType === 'IN' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {movement.movementType === 'IN' ? '+' : ''}{movement.quantity}
                  </td>
                  <td className="px-6 py-4 text-sm text-right text-gray-600 dark:text-gray-400">
                    {formatRWF(Math.abs(movement.totalValue))}
                  </td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No stock movements found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}