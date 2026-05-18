import { useEffect, useState } from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Package, 
  Download, RefreshCw, ShoppingCart,
  BarChart3, PieChart as PieChartIcon, LineChart as LineChartIcon
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import API from '../api/api';
import { formatRWF } from '../utils/currency';
import Loader from '../components/Loader';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [period, setPeriod] = useState('week');
  const [refreshing, setRefreshing] = useState(false);
  const [chartType, setChartType] = useState('line');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setRefreshing(true);
    try {
      const response = await API.get(`/analytics/dashboard?period=${period}`);
      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchAnalytics();
  };

  const exportToCSV = () => {
    if (!analytics) return;
    
    const headers = ['Date', 'Sales Amount (RWF)'];
    const csvData = analytics.charts.salesByDay.map(item => [
      item.date,
      item.amount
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

  // Colors for charts
  const COLORS = ['#22c55e', '#eab308', '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">Analytics Dashboard</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Real-time insights and statistics</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setPeriod('week')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${period === 'week' ? 'bg-green-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
            >
              Week
            </button>
            <button
              onClick={() => setPeriod('month')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${period === 'month' ? 'bg-green-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
            >
              Month
            </button>
            <button
              onClick={() => setPeriod('year')}
              className={`px-3 py-1 rounded-md text-sm transition-colors ${period === 'year' ? 'bg-green-500 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
            >
              Year
            </button>
          </div>
          <button
            onClick={exportToCSV}
            className="bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {analytics && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Products</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">{analytics.summary.totalProducts}</p>
                </div>
                <Package className="w-8 h-8 text-green-500" />
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Inventory Value</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">{formatRWF(analytics.summary.totalStockValue)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Sales</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">{formatRWF(analytics.summary.totalSales)}</p>
                </div>
                <ShoppingCart className="w-8 h-8 text-yellow-500" />
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Profit</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">{formatRWF(analytics.summary.totalProfit)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>

          {/* Sales Trend Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Sales Trend</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setChartType('line')}
                  className={`p-1 rounded ${chartType === 'line' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-600 dark:text-gray-300'}`}
                >
                  <LineChartIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setChartType('bar')}
                  className={`p-1 rounded ${chartType === 'bar' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-600 dark:text-gray-300'}`}
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setChartType('area')}
                  className={`p-1 rounded ${chartType === 'area' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-600 dark:text-gray-300'}`}
                >
                  <PieChartIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              {chartType === 'line' ? (
                <LineChart data={analytics.charts.salesByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(value) => formatRWF(value)} />
                  <Tooltip formatter={(value) => formatRWF(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="amount" stroke="#22c55e" strokeWidth={2} name="Sales Amount" />
                </LineChart>
              ) : chartType === 'bar' ? (
                <BarChart data={analytics.charts.salesByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(value) => formatRWF(value)} />
                  <Tooltip formatter={(value) => formatRWF(value)} />
                  <Legend />
                  <Bar dataKey="amount" fill="#22c55e" name="Sales Amount" />
                </BarChart>
              ) : (
                <AreaChart data={analytics.charts.salesByDay}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={(value) => formatRWF(value)} />
                  <Tooltip formatter={(value) => formatRWF(value)} />
                  <Legend />
                  <Area type="monotone" dataKey="amount" stackId="1" stroke="#22c55e" fill="#86efac" name="Sales Amount" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Two Column Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products Pie Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Top Selling Products</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.charts.topProducts}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="quantity"
                  >
                    {analytics.charts.topProducts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value} units`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Stock by Category Bar Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Stock by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.charts.categoryStock} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="category" type="category" width={100} />
                  <Tooltip formatter={(value) => `${value} units`} />
                  <Legend />
                  <Bar dataKey="quantity" fill="#eab308" name="Units in Stock" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Low Stock Items</p>
              <p className={`text-2xl font-bold ${analytics.summary.lowStockItems > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {analytics.summary.lowStockItems}
              </p>
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Units in Stock</p>
              <p className="text-2xl font-bold text-blue-600">{analytics.summary.totalUnits}</p>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Stock In (Period)</p>
              <p className="text-2xl font-bold text-green-600">+{analytics.summary.totalStockIn}</p>
            </div>
            <div className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">Stock Out (Period)</p>
              <p className="text-2xl font-bold text-red-600">-{analytics.summary.totalStockOut}</p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {analytics.recentActivity.stockOut.slice(0, 10).map((activity, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 px-2 rounded">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white">{activity.sparePartId?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(activity.stockOutDate).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-red-600 font-semibold">-{activity.stockOutQuantity} units</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{formatRWF(activity.stockOutTotalPrice)}</p>
                  </div>
                </div>
              ))}
              {analytics.recentActivity.stockOut.length === 0 && (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4">No recent activity</p>
              )}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-6 text-white">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm opacity-90">Profit Margin</p>
                <p className="text-3xl font-bold">
                  {analytics.summary.totalSales > 0 
                    ? `${((analytics.summary.totalProfit / analytics.summary.totalSales) * 100).toFixed(1)}%`
                    : '0%'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90">Average Sale Value</p>
                <p className="text-3xl font-bold">
                  {analytics.summary.totalSales > 0 && analytics.summary.transactionCount > 0
                    ? formatRWF(analytics.summary.totalSales / analytics.summary.transactionCount)
                    : formatRWF(0)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm opacity-90">Transaction Count</p>
                <p className="text-3xl font-bold">{analytics.summary.transactionCount}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}