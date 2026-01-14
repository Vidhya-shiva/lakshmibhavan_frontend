// STEP 1: Import Required Dependencies

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchBanners,
  uploadBanners,
  deleteBanner,
  deleteAllBanners,
  clearError,
} from "../redux/slices/bannerSlice.js";


// STEP 2: Create AdminBanner Component

const AdminBanner = () => {
  // Initialize hooks
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // Get state from Redux
  const { banners = [], loading, error } = useSelector(
    (state) => state.banners || { banners: [], loading: false, error: null }
  );
  
  // Local state for file selection
  const [selectedFiles, setSelectedFiles] = useState([]);

  // API URL from environment variable
  const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

  
  // STEP 3: Check Authentication on Mount
  
  useEffect(() => {
    // Get admin profile from localStorage
    const adminProfile = localStorage.getItem('adminProfile');
    
    // If no profile found, redirect to login
    if (!adminProfile) {
      alert('⚠️ Please login as admin to access this page');
      navigate('/admin-auth');
      return;
    }

    try {
      // Parse and validate admin profile
      const parsedProfile = JSON.parse(adminProfile);
      
      // Check if token exists and user is admin
      if (!parsedProfile.token || parsedProfile.role !== 'admin') {
        alert('⚠️ Admin authentication required');
        navigate('/admin-auth');
        return;
      }
    } catch (error) {
      console.error('Error parsing admin profile:', error);
      localStorage.removeItem('adminProfile');
      navigate('/admin-auth');
      return;
    }

    // If authentication is valid, fetch banners
    dispatch(fetchBanners());
  }, [dispatch, navigate]);

  
  // STEP 4: Handle Authentication Errors
  
  useEffect(() => {
    if (error) {
      // Check for authentication/authorization errors
      if (error.includes('Authentication required') || error.includes('Access denied')) {
        alert(`🔒 ${error}\nPlease login again.`);
        localStorage.removeItem('adminProfile');
        navigate('/admin-auth');
      }

      // Auto-clear other errors after 5 seconds
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [error, dispatch, navigate]);

  
  // STEP 5: Handle File Selection
  
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
  };

  
  // STEP 6: Handle Banner Upload
  
  const handleBannerUpload = async (e) => {
    e.preventDefault();
    
    // Validate file selection
    if (selectedFiles.length === 0) {
      alert("Please select at least one image");
      return;
    }

    try {
      // Dispatch upload action
      await dispatch(uploadBanners(selectedFiles)).unwrap();
      
      // Show success message
      alert(`✅ ${selectedFiles.length} banner(s) uploaded successfully!`);
      
      // Clear selected files
      setSelectedFiles([]);
      
      // Reset file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      // Show error message
      alert(`❌ ${err}`);
    }
  };

  
  // STEP 7: Handle Delete Single Banner
  
  const handleDeleteBanner = async (bannerId) => {
    // Confirm deletion
    if (window.confirm("Are you sure you want to delete this banner?")) {
      try {
        // Dispatch delete action
        await dispatch(deleteBanner(bannerId)).unwrap();
        alert("✅ Banner deleted successfully!");
      } catch (err) {
        alert(`❌ ${err}`);
      }
    }
  };

  
  // STEP 8: Handle Delete All Banners
  
  const handleClearAllBanners = async () => {
    // Confirm deletion with warning
    if (window.confirm("⚠️ Are you sure you want to delete ALL banners? This action cannot be undone!")) {
      try {
        // Dispatch delete all action
        await dispatch(deleteAllBanners()).unwrap();
        alert("✅ All banners deleted successfully!");
      } catch (err) {
        alert(`❌ ${err}`);
      }
    }
  };

  
  // STEP 9: Handle Back to Dashboard
  
  const handleBackToDashboard = () => {
    navigate('/admin');
  };

  
  // STEP 10: Render Component
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-10 px-4">
      <div className="max-w-6xl w-full">
        
        {/* Header with Back Button and Title */}
        <div className="flex items-center mb-6">
          {/* Back Button */}
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-300 mr-4"
          >
            <svg className="w-6 h-6 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Back
          </button>
          
          <div className="text-center flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
              Admin Banner Upload
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Upload and manage banners that will be displayed on the homepage
            </p>
          </div>
        </div>

        {/* Error Message Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {/* Upload Form */}
        <form onSubmit={handleBannerUpload} className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-4 justify-center">
            
            {/* File Selection Button */}
            <label className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md">
              {selectedFiles.length > 0
                ? `${selectedFiles.length} file(s) selected`
                : "Select Banners"}
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={loading}
              />
            </label>

            {/* Upload Button (shown only when files selected) */}
            {selectedFiles.length > 0 && (
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Uploading..." : "Upload Now"}
              </button>
            )}

            {/* Clear All Button (shown only when banners exist) */}
            {banners && banners.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllBanners}
                disabled={loading}
                className="bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-lg font-medium hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear All
              </button>
            )}
          </div>
        </form>

        {/* Loading Spinner */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Banners Grid Display */}
        {!loading && banners && banners.length > 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">
              Uploaded Banners ({banners.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {banners.map((banner, index) => (
                <div
                  key={banner._id}
                  className="relative bg-gray-50 rounded-lg shadow-md overflow-hidden border border-gray-200"
                >
                  {/* Banner Image */}
                  <img
                    src={`${API_URL.replace('/api', '')}${banner.imageUrl}`}
                    alt={banner.originalName}
                    className="w-full h-56 object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                    }}
                  />
                  
                  {/* Banner Info and Delete Button */}
                  <div className="p-4 flex justify-between items-center">
                    <div>
                      <span className="text-gray-700 font-medium block">
                        Banner {index + 1}
                      </span>
                      <span className="text-xs text-gray-500">
                        {banner.originalName}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteBanner(banner._id)}
                      disabled={loading}
                      className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // Empty State (when no banners uploaded)
          !loading && (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <div className="max-w-md mx-auto">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="w-16 h-16 mx-auto"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No banners uploaded yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Upload your first banner to get started
                </p>
                
                {/* Tips Section */}
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                  <h3 className="text-lg font-semibold mb-3 text-blue-800">
                    Tips for uploading banners
                  </h3>
                  <ul className="text-left text-sm text-gray-600 space-y-2">
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Use high-quality images for best viewing experience</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Recommended dimensions: 1920x1080 pixels</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Supported formats: JPG, PNG, WebP, GIF</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Maximum file size: 5MB per image</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>You can upload up to 10 images at once</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};


export default AdminBanner;