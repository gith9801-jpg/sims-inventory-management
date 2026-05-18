import { useEffect, useState } from 'react';
import { Plus, Search, Globe, ExternalLink, Loader2, X } from 'lucide-react';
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
  const [showOnlineSearch, setShowOnlineSearch] = useState(false);
  const [onlineQuery, setOnlineQuery] = useState('');
  const [onlineResults, setOnlineResults] = useState([]);
  const [searchingOnline, setSearchingOnline] = useState(false);
  const [selectedSearchResult, setSelectedSearchResult] = useState(null);
  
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
  
  const handleOnlineSearch = async () => {
    if (!onlineQuery.trim()) return;
    setSearchingOnline(true);
    try {
      const response = await API.get(`/products/search?query=${encodeURIComponent(onlineQuery)}`);
      setOnlineResults(response.data.data);
    } catch (error) {
      console.error('Online search error:', error);
      alert(error.response?.data?.message || 'Search failed. Check your API configuration.');
    } finally {
      setSearchingOnline(false);
    }
  };

  const handleViewSearchResult = (result) => {
    setSelectedSearchResult(result);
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
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">Spare Parts</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">Manage your inventory items</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => {
              setEditingPart(null);
              setShowForm(true);
            }}
            className="bg-green-500 text-white px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition-colors text-sm sm:text-base flex-1 sm:flex-initial justify-center"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            Add Spare Part
          </button>
          <button
            onClick={() => setShowOnlineSearch(!showOnlineSearch)}
            className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 transition-colors text-sm sm:text-base flex-1 sm:flex-initial justify-center ${
              showOnlineSearch
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/50'
            }`}
          >
            <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
            {showOnlineSearch ? 'Close Search' : 'Search Online'}
          </button>
        </div>
      </div>
      
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4 sm:w-5 sm:h-5" />
        <input
          type="text"
          placeholder="Search by name, category, or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 sm:pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base dark:bg-gray-700 dark:text-white"
        />
      </div>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600 dark:text-gray-400">Total Items</p>
          <p className="text-xl sm:text-2xl font-bold text-green-600">{spareParts.length}</p>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600 dark:text-gray-400">Categories</p>
          <p className="text-xl sm:text-2xl font-bold text-yellow-600">{new Set(spareParts.map(p => p.category)).size}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600 dark:text-gray-400">Total Units</p>
          <p className="text-xl sm:text-2xl font-bold text-blue-600">{spareParts.reduce((sum, p) => sum + p.quantity, 0)}</p>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-3 sm:p-4">
          <p className="text-xs text-gray-600 dark:text-gray-400">Low Stock (&lt;10)</p>
          <p className="text-xl sm:text-2xl font-bold text-purple-600">{spareParts.filter(p => p.quantity < 10).length}</p>
        </div>
      </div>
      
      {/* Online Price Search */}
      {showOnlineSearch && (
        <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-md sm:shadow-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-500" />
              Online Price Search
            </h2>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search any product (e.g. Nike Air Max, iPhone 15)..."
              value={onlineQuery}
              onChange={(e) => setOnlineQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleOnlineSearch()}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base dark:bg-gray-700 dark:text-white"
            />
            <button
              onClick={handleOnlineSearch}
              disabled={searchingOnline || !onlineQuery.trim()}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              {searchingOnline ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Search
            </button>
          </div>

          {/* Results */}
          {onlineResults.length > 0 && (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Found {onlineResults.length} results for "{onlineQuery}"
              </p>
              {onlineResults.map((result, idx) => (
                <div
                  key={idx}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 sm:p-4 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0 overflow-hidden">
                      {result.favicon ? (
                        <img
                          src={result.favicon}
                          alt=""
                          className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      ) : (
                        <Globe className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-800 dark:text-white text-sm sm:text-base truncate">
                            {result.title}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 truncate">
                            {result.domain || result.link}
                          </p>
                        </div>
                        {result.price && (
                          <span className="text-base sm:text-lg font-bold text-green-600 dark:text-green-400 whitespace-nowrap shrink-0">
                            {result.price}
                          </span>
                        )}
                      </div>
                      {result.snippet && (
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1.5 line-clamp-2">
                          {result.snippet}
                        </p>
                      )}
                      {result.link && (
                        <div className="flex items-center gap-2 mt-2">
                          <a
                            href={result.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Visit Site
                          </a>
                          <button
                            onClick={() => handleViewSearchResult(result)}
                            className="text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1"
                          >
                            View Details
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!searchingOnline && onlineResults.length === 0 && onlineQuery && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center">
              No results found. Try a different search term.
            </p>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg sm:rounded-xl shadow-md sm:shadow-lg overflow-hidden">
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

      {/* Search Result Detail Modal */}
      {selectedSearchResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                    {selectedSearchResult.favicon ? (
                      <img src={selectedSearchResult.favicon} alt="" className="w-6 h-6 object-contain" />
                    ) : (
                      <Globe className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white text-base sm:text-lg">
                      Product Details
                    </h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {selectedSearchResult.domain}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedSearchResult(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">Title</p>
                  <p className="text-sm sm:text-base text-gray-800 dark:text-white mt-1">{selectedSearchResult.title}</p>
                </div>

                {selectedSearchResult.price && (
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">Price</p>
                    <p className="text-xl font-bold text-green-600 dark:text-green-400 mt-1">{selectedSearchResult.price}</p>
                  </div>
                )}

                {selectedSearchResult.snippet && (
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">Description</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{selectedSearchResult.snippet}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">Website</p>
                  <p className="text-sm text-blue-500 dark:text-blue-400 mt-1 break-all">{selectedSearchResult.link}</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <a
                    href={selectedSearchResult.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-500 text-white text-center px-4 py-2.5 rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Product Page
                  </a>
                  <button
                    onClick={() => setSelectedSearchResult(null)}
                    className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}