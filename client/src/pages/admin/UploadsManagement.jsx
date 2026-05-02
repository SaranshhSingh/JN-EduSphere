import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../utils/constants';

const UploadsManagement = () => {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadType, setUploadType] = useState('video');

  useEffect(() => {
    fetchUploads();
  }, []);

  const fetchUploads = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/upload`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUploads(response.data.data || response.data || []);
    } catch (error) {
      console.error('Error fetching uploads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('type', uploadType);

    try {
      const token = localStorage.getItem('token');
      const endpoint = uploadType === 'video' ? 'video' : uploadType === 'pdf' ? 'pdf' : 'thumbnail';
      await axios.post(`${API_URL}/api/upload/${endpoint}`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setSelectedFile(null);
      setUploadType('video');
      fetchUploads();
      alert('File uploaded successfully!');
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const deleteUpload = async (id) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/api/upload/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUploads(uploads.filter(u => u._id !== id));
    } catch (error) {
      console.error('Error deleting upload:', error);
      alert('Failed to delete file');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    switch(type) {
      case 'video':
        return (
          <svg className="w-8 h-8 text-[#0F62FE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        );
      case 'pdf':
      case 'document':
        return (
          <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );
      case 'image':
      case 'thumbnail':
        return (
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
    }
  };

  const filteredUploads = uploads.filter(upload => {
    const matchesSearch = upload.filename?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         upload.originalName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || upload.type === filterType;
    return matchesSearch && matchesType;
  });

  const stats = {
    total: uploads.length,
    videos: uploads.filter(u => u.type === 'video').length,
    documents: uploads.filter(u => u.type === 'pdf' || u.type === 'document').length,
    images: uploads.filter(u => u.type === 'image' || u.type === 'thumbnail').length,
    totalSize: uploads.reduce((sum, u) => sum + (u.size || 0), 0)
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F62FE]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white md:text-3xl">Uploads Management</h1>
          <p className="mt-1 text-sm text-gray-400 md:text-base">Manage all uploaded files and media</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <div className="bg-[#1a1f2e] p-6 rounded-lg border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Files</p>
              <p className="mt-1 text-3xl font-bold text-white">{stats.total}</p>
            </div>
            <div className="bg-[#0F62FE]/20 p-3 rounded-lg">
              <svg className="w-8 h-8 text-[#0F62FE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-6 rounded-lg border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Videos</p>
              <p className="text-3xl font-bold text-[#0F62FE] mt-1">{stats.videos}</p>
            </div>
            <div className="bg-[#0F62FE]/20 p-3 rounded-lg">
              <svg className="w-8 h-8 text-[#0F62FE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-6 rounded-lg border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Documents</p>
              <p className="mt-1 text-3xl font-bold text-red-500">{stats.documents}</p>
            </div>
            <div className="p-3 rounded-lg bg-red-500/20">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-6 rounded-lg border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Images</p>
              <p className="mt-1 text-3xl font-bold text-green-500">{stats.images}</p>
            </div>
            <div className="p-3 rounded-lg bg-green-500/20">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1f2e] p-6 rounded-lg border border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Size</p>
              <p className="text-2xl font-bold text-[#FFB020] mt-1">{formatFileSize(stats.totalSize)}</p>
            </div>
            <div className="bg-[#FFB020]/20 p-3 rounded-lg">
              <svg className="w-8 h-8 text-[#FFB020]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Form */}
      <div className="bg-[#1a1f2e] p-6 rounded-lg border border-gray-800">
        <h2 className="mb-4 text-xl font-semibold text-white">Upload New File</h2>
        <form onSubmit={handleFileUpload} className="flex flex-col gap-4 md:flex-row">
          <select
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value)}
            className="bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
            style={{colorScheme: 'dark'}}
          >
            <option value="video" className="text-white bg-gray-800">Video</option>
            <option value="pdf" className="text-white bg-gray-800">PDF/Document</option>
            <option value="image" className="text-white bg-gray-800">Image</option>
            <option value="thumbnail" className="text-white bg-gray-800">Thumbnail</option>
          </select>
          <input
            type="file"
            onChange={(e) => setSelectedFile(e.target.files[0])}
            className="flex-1 bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
            required
          />
          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="bg-[#0F62FE] text-white px-6 py-2 rounded-lg hover:bg-[#0F62FE]/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      {/* Filters */}
      <div className="bg-[#1a1f2e] p-4 rounded-lg border border-gray-800">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-[#0B1220] text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-[#0F62FE] focus:outline-none"
            style={{colorScheme: 'dark'}}
          >
            <option value="all" className="text-white bg-gray-800">All Types</option>
            <option value="video" className="text-white bg-gray-800">Videos</option>
            <option value="pdf" className="text-white bg-gray-800">PDFs</option>
            <option value="document" className="text-white bg-gray-800">Documents</option>
            <option value="image" className="text-white bg-gray-800">Images</option>
            <option value="thumbnail" className="text-white bg-gray-800">Thumbnails</option>
          </select>
        </div>
      </div>

      {/* Files Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredUploads.length === 0 ? (
          <div className="col-span-full bg-[#1a1f2e] p-12 rounded-lg border border-gray-800 text-center">
            <p className="text-gray-400">No files found</p>
          </div>
        ) : (
          filteredUploads.map((upload) => (
            <div key={upload._id} className="bg-[#1a1f2e] rounded-lg border border-gray-800 overflow-hidden hover:border-[#0F62FE] transition-colors">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  {getFileIcon(upload.type)}
                  <button
                    onClick={() => deleteUpload(upload._id)}
                    className="text-red-500 transition-colors hover:text-red-400"
                    title="Delete"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <h3 className="mb-1 font-medium text-white truncate" title={upload.originalName}>
                  {upload.originalName || upload.filename}
                </h3>
                <div className="space-y-1 text-sm text-gray-400">
                  <p className="capitalize">{upload.type}</p>
                  <p>{formatFileSize(upload.size)}</p>
                  <p>{new Date(upload.uploadedAt).toLocaleDateString()}</p>
                </div>
                {upload.url && (
                  <a
                    href={upload.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block text-center bg-[#0F62FE] text-white px-4 py-2 rounded-lg hover:bg-[#0F62FE]/80 transition-colors"
                  >
                    View File
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UploadsManagement;
