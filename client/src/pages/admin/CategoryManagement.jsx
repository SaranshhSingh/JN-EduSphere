import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, FolderOpen, Check, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const CategoryManagement = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '#10b981',
    icon: 'FolderOpen'
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/categories/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/categories`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAddModal(false);
      setFormData({ name: '', description: '', color: '#10b981', icon: 'FolderOpen' });
      fetchCategories();
      alert('Category created successfully!');
    } catch (error) {
      console.error('Error creating category:', error);
      alert(error.response?.data?.message || 'Failed to create category');
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/categories/${editingCategory._id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowEditModal(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', color: '#10b981', icon: 'FolderOpen' });
      fetchCategories();
      alert('Category updated successfully!');
    } catch (error) {
      console.error('Error updating category:', error);
      alert(error.response?.data?.message || 'Failed to update category');
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!confirm('Are you sure you want to delete this category? Notes using this category will need to be reassigned.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/categories/${categoryId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCategories();
      alert('Category deleted successfully!');
    } catch (error) {
      console.error('Error deleting category:', error);
      alert(error.response?.data?.message || 'Failed to delete category');
    }
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      color: category.color || '#10b981',
      icon: category.icon || 'FolderOpen'
    });
    setShowEditModal(true);
  };

  const toggleStatus = async (category) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/api/categories/${category._id}`, 
        { isActive: !category.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCategories();
    } catch (error) {
      console.error('Error toggling category status:', error);
      alert('Failed to update category status');
    }
  };

  const colorOptions = [
    { value: '#10b981', name: 'Green' },
    { value: '#3b82f6', name: 'Blue' },
    { value: '#8b5cf6', name: 'Purple' },
    { value: '#ef4444', name: 'Red' },
    { value: '#f59e0b', name: 'Orange' },
    { value: '#ec4899', name: 'Pink' },
    { value: '#06b6d4', name: 'Cyan' },
    { value: '#84cc16', name: 'Lime' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin')}
            className="p-2 text-gray-400 transition-colors rounded-lg hover:bg-white/10 hover:text-white"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="mb-2 text-3xl font-bold text-white">Category Management</h1>
            <p className="text-gray-400">Manage note categories for better organization</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="p-6 border bg-white/5 border-white/10 rounded-xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="mb-1 text-sm text-gray-400">Total Categories</p>
              <h3 className="text-3xl font-bold text-white">{categories.length}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10">
              <FolderOpen className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>
        <div className="p-6 border bg-white/5 border-white/10 rounded-xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="mb-1 text-sm text-gray-400">Active Categories</p>
              <h3 className="text-3xl font-bold text-white">
                {categories.filter(c => c.isActive).length}
              </h3>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10">
              <Check className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </div>
        <div className="p-6 border bg-white/5 border-white/10 rounded-xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="mb-1 text-sm text-gray-400">Default Categories</p>
              <h3 className="text-3xl font-bold text-white">
                {categories.filter(c => c.isDefault).length}
              </h3>
            </div>
            <div className="p-3 rounded-lg bg-purple-500/10">
              <FolderOpen className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Categories Table */}
      <div className="overflow-hidden border bg-white/5 border-white/10 rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-white/5 border-white/10">
              <tr>
                <th className="px-6 py-3 text-xs font-medium text-left text-gray-400 uppercase">Category</th>
                <th className="px-6 py-3 text-xs font-medium text-left text-gray-400 uppercase">Description</th>
                <th className="px-6 py-3 text-xs font-medium text-left text-gray-400 uppercase">Color</th>
                <th className="px-6 py-3 text-xs font-medium text-left text-gray-400 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-medium text-left text-gray-400 uppercase">Type</th>
                <th className="px-6 py-3 text-xs font-medium text-right text-gray-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {categories.map((category) => (
                <tr key={category._id} className="transition-colors hover:bg-white/5">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="p-2 rounded-lg shrink-0"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        <FolderOpen className="w-5 h-5" style={{ color: category.color }} />
                      </div>
                      <span className="font-medium text-white">{category.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {category.description || 'No description'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 border rounded border-white/20"
                        style={{ backgroundColor: category.color }}
                      ></div>
                      <span className="text-sm text-gray-400">{category.color}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleStatus(category)}
                      disabled={category.isDefault}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        category.isActive 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-red-500/10 text-red-400'
                      } ${category.isDefault ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-80'}`}
                    >
                      {category.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      category.isDefault 
                        ? 'bg-purple-500/10 text-purple-400' 
                        : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {category.isDefault ? 'Default' : 'Custom'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(category)}
                        className="p-2 text-blue-400 transition-colors rounded-lg hover:bg-white/10"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {!category.isDefault && (
                        <button
                          onClick={() => handleDeleteCategory(category._id)}
                          className="p-2 text-red-400 transition-colors rounded-lg hover:bg-white/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/50">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-md my-8">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Add New Category</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="p-6 space-y-4 max-h-[calc(100vh-12rem)] overflow-y-auto">
              <div>
                <label className="block mb-2 text-gray-300">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white"
                  placeholder="e.g., Lecture Notes"
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-300">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white"
                  placeholder="Brief description of this category"
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-300">Color</label>
                <div className="grid grid-cols-4 gap-3">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, color: color.value })}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.color === color.value 
                          ? 'border-white scale-105' 
                          : 'border-white/20 hover:border-white/40'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      {formData.color === color.value && (
                        <Check className="w-5 h-5 mx-auto text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg font-medium"
                >
                  Create Category
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {showEditModal && editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/50">
          <div className="bg-[#1a1f2e] border border-white/10 rounded-xl w-full max-w-md my-8">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Edit Category</h2>
              <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateCategory} className="p-6 space-y-4 max-h-[calc(100vh-12rem)] overflow-y-auto">
              <div>
                <label className="block mb-2 text-gray-300">Category Name *</label>
                <input
                  type="text"
                  required
                  disabled={editingCategory.isDefault}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="e.g., Lecture Notes"
                />
                {editingCategory.isDefault && (
                  <p className="mt-1 text-xs text-yellow-400">Default category name cannot be changed</p>
                )}
              </div>
              <div>
                <label className="block mb-2 text-gray-300">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white"
                  placeholder="Brief description of this category"
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-300">Color</label>
                <div className="grid grid-cols-4 gap-3">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, color: color.value })}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.color === color.value 
                          ? 'border-white scale-105' 
                          : 'border-white/20 hover:border-white/40'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    >
                      {formData.color === color.value && (
                        <Check className="w-5 h-5 mx-auto text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-[#0F62FE] hover:bg-[#0047AB] text-white rounded-lg font-medium"
                >
                  Update Category
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;
