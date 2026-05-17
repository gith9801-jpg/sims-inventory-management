import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import API from '../api/api';
import SparePartTable from '../components/SparePartTable';
import SparePartForm from '../components/SparePartForm';
import ProductViewModal from '../components/ProductViewModal';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

export default function SpareParts() {
  const [spareParts, setSpareParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingPart, setEditingPart] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    fetchSpareParts();
  }, []);
  
  const fetchSpareParts = async () => {
    try {
      const response = await API.get('/spareparts');
      setSpareParts(response.data.data);
    } catch (error) {
      console.error('Error fetching spare parts:', error);
      alert(error.response?.data?.message || 'Error fetching spare parts');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreate = async (formData) => {
    try {
      await API.post('/spareparts/create', formData);
      await fetchSpareParts();
      setShowForm(false);
      alert('Spare part created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating spare part');
    }
  };
  
  const handleUpdate = async (formData) => {
    try {
      await API.put(`/spareparts/update/${editingPart._id}`, formData);
      await fetchSpareParts();
      setShowForm(false);
      setEditingPart(null);
      alert('Spare part updated successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating spare part');
    }
  };
  
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this spare part?')) {
      try {
        await API.delete(`/spareparts/delete/${id}`);
        await fetchSpareParts();
        alert('Spare part deleted successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting spare part');
      }
    }
  };
  
  const handleView = (product) => {
    setSelectedProduct(product);
    setShowViewModal(true);
  };
  
  const filteredParts = spareParts.filter(part =>
    part.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    part.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (part.description && part.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  if (loading) return <Loader />;
  
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Spare Parts</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your inventory items</p>
        </div>
        <button
          onClick={() => {
            setEditingPart(null);
            setShowForm(true);
          }}
          className="bg-green-500 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors text-sm sm:text-base w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          Add Spare Part
        </button>
      </div>
      
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
        <input
          type="text"
          placeholder="Search by name, category, or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 sm:pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
        />
      </div>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-green-50 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600">Total Items</p>
          <p className="text-xl sm:text-2xl font-bold text-green-600">{spareParts.length}</p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600">Categories</p>
          <p className="text-xl sm:text-2xl font-bold text-yellow-600">{new Set(spareParts.map(p => p.category)).size}</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600">Total Units</p>
          <p className="text-xl sm:text-2xl font-bold text-blue-600">{spareParts.reduce((sum, p) => sum + p.quantity, 0)}</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600">Low Stock (&lt;10)</p>
          <p className="text-xl sm:text-2xl font-bold text-purple-600">{spareParts.filter(p => p.quantity < 10).length}</p>
        </div>
      </div>
      
      {/* Table */}
      <div className="bg-white rounded-lg sm:rounded-xl shadow-md sm:shadow-lg overflow-hidden">
        {filteredParts.length === 0 ? (
          <EmptyState message="No spare parts found" />
        ) : (
          <SparePartTable
            spareParts={filteredParts}
            onEdit={(part) => {
              setEditingPart(part);
              setShowForm(true);
            }}
            onDelete={handleDelete}
            onView={handleView}
          />
        )}
      </div>
      
      {/* Form Modal */}
      {showForm && (
        <SparePartForm
          sparePart={editingPart}
          onSubmit={editingPart ? handleUpdate : handleCreate}
          onClose={() => {
            setShowForm(false);
            setEditingPart(null);
          }}
        />
      )}
      
      {/* View Product Modal */}
      {showViewModal && selectedProduct && (
        <ProductViewModal
          product={selectedProduct}
          onClose={() => {
            setShowViewModal(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
}