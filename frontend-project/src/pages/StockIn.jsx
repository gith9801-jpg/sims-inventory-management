import { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import API from '../api/api';
import StockInTable from '../components/StockInTable';
import StockInForm from '../components/StockInForm';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function StockIn() {
  const [stockInRecords, setStockInRecords] = useState([]);
  const [spareParts, setSpareParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [stockInRes, sparePartsRes] = await Promise.all([
        API.get('/stockin'),
        API.get('/spareparts')
      ]);
      setStockInRecords(stockInRes.data.data);
      setSpareParts(sparePartsRes.data.data);
      console.log('Data refreshed - Current stock updated');
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 30 seconds to show updated stock
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);
  
  const handleCreate = async (formData) => {
    try {
      await API.post('/stockin/create', formData);
      await fetchData();
      setShowForm(false);
      alert('Stock In record created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating stock in record');
    }
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stock in record? This will revert the quantity update.')) {
      try {
        await API.delete(`/stockin/delete/${id}`);
        await fetchData();
        alert('Stock In record deleted successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting stock in record');
      }
    }
  };
  
  if (loading) return <Loader />;
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Stock In</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Record incoming stock</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchData}
            disabled={refreshing}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Stock In
          </button>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        {stockInRecords.length === 0 ? (
          <EmptyState message="No stock in records found" />
        ) : (
          <StockInTable 
            stockInRecords={stockInRecords} 
            onDelete={handleDelete}
            spareParts={spareParts}
          />
        )}
      </div>
      
      {showForm && (
        <StockInForm
          spareParts={spareParts}
          onSubmit={handleCreate}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}