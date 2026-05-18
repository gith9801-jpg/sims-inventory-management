import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import API from '../api/api';
import StockOutTable from '../components/StockOutTable';
import StockOutForm from '../components/StockOutForm';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function StockOut() {
  const [stockOutRecords, setStockOutRecords] = useState([]);
  const [spareParts, setSpareParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      const [stockOutRes, sparePartsRes] = await Promise.all([
        API.get('/stockout'),
        API.get('/spareparts')
      ]);
      setStockOutRecords(stockOutRes.data.data);
      setSpareParts(sparePartsRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert(error.response?.data?.message || 'Error fetching data');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreate = async (formData) => {
    try {
      await API.post('/stockout/create', formData);
      await fetchData();
      setShowForm(false);
      alert('Stock Out record created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.message || 'Error creating stock out record');
    }
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stock out record? This will revert the quantity update.')) {
      try {
        await API.delete(`/stockout/delete/${id}`);
        await fetchData();
        alert('Stock Out record deleted successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting stock out record');
      }
    }
  };
  
  if (loading) return <Loader />;
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Stock Out</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Record outgoing stock / sales</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-yellow-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-yellow-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Stock Out
        </button>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        {stockOutRecords.length === 0 ? (
          <EmptyState message="No stock out records found" />
        ) : (
          <StockOutTable
            stockOutRecords={stockOutRecords}
            onDelete={handleDelete}
          />
        )}
      </div>
      
      {showForm && (
        <StockOutForm
          spareParts={spareParts}
          onSubmit={handleCreate}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}