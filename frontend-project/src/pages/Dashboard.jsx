import { useEffect, useState } from 'react';
import { Package, TrendingUp, TrendingDown, Boxes, RefreshCw, ArrowDownCircle, ArrowUpCircle, Trash2, X } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import Loader from '../components/Loader';
import API from '../api/api';
import { formatRWF } from '../utils/currency';

export default function Dashboard() {
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [stats, setStats] = useState({
    spareParts: [],
    stockIn: [],
    stockOut: []
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(() => {
      fetchAllData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    setRefreshing(true);
    try {
      const [sparePartsRes, stockInRes, stockOutRes] = await Promise.all([
        API.get('/spareparts'),
        API.get('/stockin'),
        API.get('/stockout')
      ]);
      
      const spareParts = sparePartsRes.data.data;
      const stockIn = stockInRes.data.data;
      const stockOut = stockOutRes.data.data;
      
      setStats({
        spareParts: spareParts,
        stockIn: stockIn,
        stockOut: stockOut
      });
      
      const activities = [];
      
      stockIn.forEach(record => {
        const activityDate = new Date(record.stockInDate);
        activities.push({
          id: record._id,
          type: 'stock_in',
          typeLabel: 'Stock In',
          itemName: record.sparePartId?.name || 'Unknown Item',
          itemId: record.sparePartId?._id,
          quantity: record.stockInQuantity,
          price: record.sparePartId?.unitPrice || 0,
          totalPrice: record.stockInQuantity * (record.sparePartId?.unitPrice || 0),
          date: record.stockInDate,
          timestamp: activityDate,
          relativeTime: getRelativeTime(record.stockInDate),
          icon: ArrowDownCircle,
          color: 'green',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-500',
          textColor: 'text-green-600',
          deleteEndpoint: '/stockin/delete'
        });
      });
      
      stockOut.forEach(record => {
        const activityDate = new Date(record.stockOutDate);
        activities.push({
          id: record._id,
          type: 'stock_out',
          typeLabel: 'Stock Out',
          itemName: record.sparePartId?.name || 'Unknown Item',
          itemId: record.sparePartId?._id,
          quantity: record.stockOutQuantity,
          price: record.stockOutUnitPrice,
          totalPrice: record.stockOutTotalPrice,
          date: record.stockOutDate,
          timestamp: activityDate,
          relativeTime: getRelativeTime(record.stockOutDate),
          icon: ArrowUpCircle,
          color: 'red',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-500',
          textColor: 'text-red-600',
          deleteEndpoint: '/stockout/delete'
        });
      });
      
      const sortedActivities = activities.sort((a, b) => b.timestamp - a.timestamp).slice(0, 10);
      setRecentActivities(sortedActivities);
      setLastUpdated(new Date());
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getRelativeTime = (date) => {
    const now = new Date();
    const activityDate = new Date(date);
    const diffSeconds = Math.floor((now - activityDate) / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSeconds < 60) return `just now`;
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) {
      if (diffHours === 1) return `1 hour ago`;
      return `${diffHours} hours ago`;
    }
    if (diffDays < 7) {
      if (diffDays === 1) return `yesterday at ${activityDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      return `${diffDays} days ago at ${activityDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return activityDate.toLocaleDateString('en-RW', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = async (activity) => {
    setDeletingId(activity.id);
    try {
      await API.delete(`${activity.deleteEndpoint}/${activity.id}`);
      await fetchAllData();
      showNotification(`${activity.typeLabel} record deleted successfully!`, 'success');
    } catch (error) {
      console.error('Error deleting record:', error);
      showNotification(error.response?.data?.message || 'Error deleting record', 'error');
    } finally {
      setDeletingId(null);
      setShowDeleteConfirm(null);
    }
  };

  const showNotification = (message, type) => {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white px-4 py-2 rounded-lg shadow-lg z-50`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  const handleRefresh = () => {
    fetchAllData();
  };

  const totalSparePartsValue = stats.spareParts.reduce((sum, part) => sum + (part.totalPrice || 0), 0);
  const totalStockInQuantity = stats.stockIn.reduce((sum, record) => sum + record.stockInQuantity, 0);
  const totalStockOutValue = stats.stockOut.reduce((sum, record) => sum + (record.stockOutTotalPrice || 0), 0);

  if (loading) return <Loader />;

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 sm:mb-6 md:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">Welcome to Stock Inventory Management System</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Last updated: {lastUpdated.toLocaleTimeString()}
            <span className="ml-2 text-green-500">● Auto-refresh every 30s</span>
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-green-500 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors disabled:opacity-50 text-sm sm:text-base w-full sm:w-auto justify-center"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <DashboardCard 
          title="Spare Parts" 
          value={stats.spareParts.length}
          subtitle={`${stats.spareParts.length} item(s) in inventory`}
          icon={Package}
          color="green"
        />
        <DashboardCard 
          title="Stock In Records" 
          value={stats.stockIn.length}
          subtitle={`${totalStockInQuantity.toLocaleString()} units received`}
          icon={TrendingUp}
          color="yellow"
        />
        <DashboardCard 
          title="Stock Out Sales" 
          value={formatRWF(totalStockOutValue)}
          subtitle={`${stats.stockOut.length} transaction(s)`}
          icon={TrendingDown}
          color="black"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-gradient-to-r from-green-100 to-green-200 rounded-lg sm:rounded-xl p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-green-800 mb-2">Inventory Value</h3>
          <p className="text-2xl sm:text-3xl font-bold text-green-900 break-words">{formatRWF(totalSparePartsValue)}</p>
          <p className="text-xs sm:text-sm text-green-700 mt-2">Total value of all spare parts</p>
        </div>
        
        <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-lg sm:rounded-xl p-4 sm:p-6">
          <h3 className="text-base sm:text-lg font-semibold text-yellow-800 mb-2">Stock Turnover</h3>
          <p className="text-2xl sm:text-3xl font-bold text-yellow-900">{totalStockInQuantity.toLocaleString()} units</p>
          <p className="text-xs sm:text-sm text-yellow-700 mt-2">Total units received</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-md sm:shadow-lg overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">Recent Activity</h2>
            <div className="flex items-center gap-4">
              <div className="flex gap-3">
                <span className="flex items-center gap-1 text-xs">
                  <ArrowDownCircle className="w-3 h-3 text-green-500" />
                  <span className="text-gray-600 dark:text-gray-400">Stock In</span>
                </span>
                <span className="flex items-center gap-1 text-xs">
                  <ArrowUpCircle className="w-3 h-3 text-red-500" />
                  <span className="text-gray-600 dark:text-gray-400">Stock Out</span>
                </span>
              </div>
              {refreshing && <RefreshCw className="w-4 h-4 text-green-500 animate-spin" />}
            </div>
          </div>
        </div>
        
        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity) => {
              const IconComponent = activity.icon;
              const isDeleting = deletingId === activity.id;
              return (
                <div key={`${activity.type}-${activity.id}`} className="p-4 sm:p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group relative">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className={`p-2 rounded-full ${activity.bgColor} flex-shrink-0`}>
                        <IconComponent className={`w-4 h-4 sm:w-5 sm:h-5 ${activity.textColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                            {activity.itemName}
                          </p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            activity.type === 'stock_in' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {activity.typeLabel}
                          </span>
                        </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {activity.type === 'stock_in' ? 'Received:' : 'Sold:'} 
                              <span className={`font-semibold ml-1 ${activity.type === 'stock_in' ? 'text-green-600' : 'text-red-600'}`}>
                                {activity.type === 'stock_in' ? '+' : '-'}{activity.quantity} units
                              </span>
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Total: <span className="font-semibold text-gray-700 dark:text-gray-300">{formatRWF(activity.totalPrice)}</span>
                            </p>
                          </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-left sm:text-right min-w-[120px]">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">{activity.relativeTime}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <button
                        onClick={() => setShowDeleteConfirm(activity)}
                        disabled={isDeleting}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                        title={`Delete ${activity.typeLabel} Record`}
                      >
                        {isDeleting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 mb-2">
                <Package className="w-12 h-12 mx-auto" />
              </div>
              <p className="text-gray-500 dark:text-gray-400">No recent activity found</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Add stock in or stock out records to see activity here</p>
            </div>
          )}
        </div>
        
        {recentActivities.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-900 p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-2 gap-4 text-center text-xs sm:text-sm">
              <div>
                <p className="text-gray-600 dark:text-gray-400">Today's Stock In</p>
                <p className="font-bold text-green-600">
                  {stats.stockIn.filter(r => new Date(r.stockInDate).toDateString() === new Date().toDateString())
                    .reduce((sum, r) => sum + r.stockInQuantity, 0)} units
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400">Today's Stock Out</p>
                <p className="font-bold text-red-600">
                  {stats.stockOut.filter(r => new Date(r.stockOutDate).toDateString() === new Date().toDateString())
                    .reduce((sum, r) => sum + r.stockOutQuantity, 0)} units
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg sm:rounded-xl p-4 sm:p-6 md:p-8 text-white">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
          <Boxes className="w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0" />
          <div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold">SIMS - Stock Inventory Management System</h2>
            <p className="text-sm sm:text-base mt-1 opacity-90">Efficiently manage your inventory with real-time tracking</p>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">Confirm Delete</h3>
                <button onClick={() => setShowDeleteConfirm(null)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mb-6">
                <p className="text-gray-600 dark:text-gray-400">
                  Are you sure you want to delete this {showDeleteConfirm.typeLabel.toLowerCase()} record?
                </p>
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm text-gray-800 dark:text-gray-200"><strong>Item:</strong> {showDeleteConfirm.itemName}</p>
                  <p className="text-sm mt-1 text-gray-800 dark:text-gray-200"><strong>Quantity:</strong> {showDeleteConfirm.quantity} units</p>
                  <p className="text-sm mt-1 text-gray-800 dark:text-gray-200"><strong>Total:</strong> {formatRWF(showDeleteConfirm.totalPrice)}</p>
                </div>
                <p className="text-xs text-red-500 mt-3">
                  ⚠️ This action will revert the stock quantity change and cannot be undone.
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleDelete(showDeleteConfirm)} className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors">
                  Yes, Delete
                </button>
                <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}