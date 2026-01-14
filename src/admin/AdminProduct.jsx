// src/components/AdminProduct.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Edit, Trash2, Plus } from 'lucide-react';
import { 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  fetchAllProducts, 
  fetchNewArrivals,
  clearError 
} from '../redux/slices/productSlice.js';

const AdminProduct = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { 
    loading, 
    error, 
    success, 
    products: allProducts, 
    newArrivals 
  } = useSelector(state => state.products);
  
  // Form state
  const [formData, setFormData] = useState({
    category: '',
    name: '',
    description: '',
    originalPrice: '',
    hasOffer: false,
    offerPercentage: '',
    ratingEnabled: false,
    rating: 4,
    isNewArrival: false
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'newArrivals'

  // Fetch products on component mount
  useEffect(() => {
    dispatch(fetchAllProducts());
    dispatch(fetchNewArrivals());
  }, [dispatch]);

  // Handle success/error
  useEffect(() => {
    if (success) {
      alert(isEditing ? '✅ Product updated successfully!' : '✅ Product added successfully!');
      resetForm();
      // Refresh products list
      dispatch(fetchAllProducts());
      dispatch(fetchNewArrivals());
    }
    
    if (error) {
      alert(`❌ Error: ${error}`);
      dispatch(clearError());
    }
  }, [success, error, dispatch, isEditing]);

  // Reset form
  const resetForm = () => {
    setFormData({
      category: '',
      name: '',
      description: '',
      originalPrice: '',
      hasOffer: false,
      offerPercentage: '',
      ratingEnabled: false,
      rating: 4,
      isNewArrival: false
    });
    setImageFile(null);
    setImagePreview(null);
    setIsEditing(false);
    setEditingId(null);
    const fileInput = document.getElementById('imageUpload');
    if (fileInput) fileInput.value = '';
  };

  // Form handling
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 200 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }

      setImageFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove image
  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    const fileInput = document.getElementById('imageUpload');
    if (fileInput) fileInput.value = '';
  };

  // Edit product
  const handleEdit = (product) => {
    setIsEditing(true);
    setEditingId(product._id);
    setFormData({
      category: product.category,
      name: product.name,
      description: product.description,
      originalPrice: product.originalPrice,
      hasOffer: product.hasOffer,
      offerPercentage: product.offerPercentage,
      ratingEnabled: product.ratingEnabled,
      rating: product.rating,
      isNewArrival: product.isNewArrival
    });
    setImagePreview(`http://localhost:5000${product.image}`);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete product
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      dispatch(deleteProduct(id));
    }
  };

  // Form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.category || !formData.name || !formData.description || !formData.originalPrice) {
      alert('Please fill all required fields');
      return;
    }
    
    const formDataToSend = new FormData();
    
    // Append all form fields
    Object.keys(formData).forEach(key => {
      if (key === 'hasOffer' || key === 'ratingEnabled' || key === 'isNewArrival') {
        formDataToSend.append(key, formData[key]);
      } else if (key === 'offerPercentage' || key === 'rating') {
        formDataToSend.append(key, formData[key] ? formData[key] : 0);
      } else if (key === 'originalPrice') {
        formDataToSend.append(key, parseFloat(formData.originalPrice));
      } else {
        formDataToSend.append(key, formData[key]);
      }
    });
    
    // Append image file if exists
    if (imageFile) {
      formDataToSend.append('image', imageFile);
    } else if (!isEditing) {
      alert('Please upload an image');
      return;
    }
    
    if (isEditing) {
      dispatch(updateProduct({ id: editingId, productData: formDataToSend }));
    } else {
      dispatch(createProduct(formDataToSend));
    }
  };

  // Calculate rounded values
  const calculateFinalPrice = () => {
    if (!formData.originalPrice || !formData.offerPercentage) return 0;
    return Math.round(parseFloat(formData.originalPrice) * (1 - parseFloat(formData.offerPercentage) / 100));
  };

  const calculateSavings = () => {
    if (!formData.originalPrice || !formData.offerPercentage) return 0;
    return Math.round(parseFloat(formData.originalPrice) * parseFloat(formData.offerPercentage) / 100);
  };

  // Categories for dropdown - UPDATED CATEGORY NAMES
  const categories = [
    { value: 'Signature Sweets', label: 'Signature Sweets' },
    { value: 'Sweets', label: 'Sweets' },
    { value: 'Savouries', label: 'Savouries' },
    { value: 'Healthy Snacks', label: 'Healthy Snacks' },
  ];
  
  // Products to display based on active tab
  const displayProducts = activeTab === 'all' ? allProducts : newArrivals;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with Back Button and Title - Responsive */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center mb-6 sm:mb-8">
          {/* Back Button - Responsive */}
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-300 mb-4 sm:mb-0 sm:mr-4"
          >
            <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 mr-1 sm:mr-2" />
            <span className="text-sm sm:text-base font-medium">Back</span>
          </button>
          
          {/* Title - Responsive */}
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1 sm:mb-2">
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto sm:mx-0">
              {isEditing ? 'Update product details below' : 'Fill in the details below to add a new product to your catalog'}
            </p>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8 sm:mb-10">
          <div className="p-4 sm:p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              {/* Category Dropdown */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm sm:text-base"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Product Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm sm:text-base"
                  placeholder="Enter product name"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm sm:text-base"
                  placeholder="Enter product description"
                  required
                />
              </div>

              {/* Image Upload */}
              <div>
                <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                  Product Image {!isEditing && <span className="text-red-500">*</span>}
                </label>
                
                {/* Image Upload Input */}
                <div className="mt-2">
                  <label 
                    htmlFor="imageUpload" 
                    className="flex flex-col items-center justify-center w-full px-4 py-6 sm:py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 transition bg-gray-50 hover:bg-gray-100"
                  >
                    <div className="text-center">
                      <svg className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <p className="mt-1 text-sm text-gray-600">
                        <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG, JPEG up to 200MB</p>
                    </div>
                  </label>
                  <input
                    id="imageUpload"
                    name="imageUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                {/* Image Preview */}
                {imagePreview && (
                  <div className="mt-4 relative">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-48 sm:h-64 object-contain rounded-lg border-2 border-gray-300 bg-gray-50"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 sm:p-2 rounded-full hover:bg-red-600 transition shadow-lg"
                    >
                      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
                
                <p className="mt-1 text-xs text-gray-500">
                  {isEditing ? 'Upload new image to replace current one' : 'Upload a product image (Required)'}
                </p>
              </div>

              {/* Original Price */}
              <div>
                <label htmlFor="originalPrice" className="block text-sm font-medium text-gray-700 mb-1">
                  Original Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="originalPrice"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm sm:text-base"
                  placeholder="0.00"
                  required
                />
                <p className="mt-1 text-xs text-gray-500">Enter the original price before discount (MRP)</p>
              </div>

              {/* Offer Checkbox */}
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="hasOffer"
                    name="hasOffer"
                    type="checkbox"
                    checked={formData.hasOffer}
                    onChange={handleChange}
                    className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 rounded focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="hasOffer" className="font-medium text-gray-700">
                    This product has an offer
                  </label>
                  <p className="text-gray-500">Enable this to show discount percentage</p>
                </div>
              </div>

              {/* Offer Percentage */}
              {formData.hasOffer && (
                <div className="transition-all duration-300 ease-in-out">
                  <label htmlFor="offerPercentage" className="block text-sm font-medium text-gray-700 mb-1">
                    Offer Percentage (%) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="offerPercentage"
                    name="offerPercentage"
                    value={formData.offerPercentage}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="1"
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm sm:text-base"
                    placeholder="e.g., 20"
                    required={formData.hasOffer}
                  />
                  {formData.offerPercentage && formData.originalPrice && (
                    <p className="mt-2 text-sm">
                      <span className="text-gray-600">Original Price: </span>
                      <span className="font-semibold text-gray-800">₹{parseFloat(formData.originalPrice).toFixed(2)}</span>
                      <br />
                      <span className="text-gray-600">Final Price: </span>
                      <span className="font-semibold text-green-600">
                        ₹{calculateFinalPrice()}
                      </span>
                      <span className="ml-2 text-xs text-green-600 font-medium">
                        (Save ₹{calculateSavings()})
                      </span>
                    </p>
                  )}
                </div>
              )}

              {/* Rating Controls */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, ratingEnabled: true }))}
                    className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition text-sm sm:text-base ${
                      formData.ratingEnabled
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Enable
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, ratingEnabled: false }))}
                    className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition text-sm sm:text-base ${
                      !formData.ratingEnabled
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Disable
                  </button>
                  <div className="text-sm font-medium">
                    Status: <span className={formData.ratingEnabled ? 'text-green-600' : 'text-red-600'}>
                      {formData.ratingEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Star Rating Selection */}
              {formData.ratingEnabled && (
                <div className="transition-all duration-300 ease-in-out">
                  <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-1">
                    Select Star Rating <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="rating"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-sm sm:text-base"
                    required={formData.ratingEnabled}
                  >
                    <option value="5">⭐⭐⭐⭐⭐ (5 Stars - Excellent)</option>
                    <option value="4">⭐⭐⭐⭐☆ (4 Stars - Very Good)</option>
                    <option value="3">⭐⭐⭐☆☆ (3 Stars - Good)</option>
                    <option value="2">⭐⭐☆☆☆ (2 Stars - Fair)</option>
                    <option value="1">⭐☆☆☆☆ (1 Star - Poor)</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">Choose the rating for this product</p>
                </div>
              )}

              {/* New Arrivals Checkbox */}
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="isNewArrival"
                    name="isNewArrival"
                    type="checkbox"
                    checked={formData.isNewArrival}
                    onChange={handleChange}
                    className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 rounded focus:ring-blue-500"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="isNewArrival" className="font-medium text-gray-700">
                    Show on New Arrivals Page
                  </label>
                  <p className="text-gray-500">This product will appear in the New Arrivals section on homepage</p>
                </div>
              </div>

              {/* Submit and Cancel Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {loading ? (isEditing ? 'Updating Product...' : 'Adding Product...') : (isEditing ? 'Update Product' : 'Add Product')}
                </button>
                
                {isEditing && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-300 text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Products Management Section */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-4 sm:p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 space-y-4 sm:space-y-0">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Manage Products</h2>
              
              {/* Tabs - Responsive */}
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition text-sm sm:text-base ${
                    activeTab === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  All Products
                </button>
                <button
                  onClick={() => setActiveTab('newArrivals')}
                  className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition text-sm sm:text-base ${
                    activeTab === 'newArrivals'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  New Arrivals
                </button>
              </div>
            </div>

            {/* Products Table - Responsive */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Image
                    </th>
                    <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {displayProducts && displayProducts.length > 0 ? (
                    displayProducts.map((product) => (
                      <tr key={product._id} className="hover:bg-gray-50">
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex-shrink-0 h-12 w-12 sm:h-16 sm:w-16">
                            <img 
                              className="h-12 w-12 sm:h-16 sm:w-16 rounded-md object-cover" 
                              src={`http://localhost:5000${product.image}`} 
                              alt={product.name} 
                            />
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{product.category}</div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {product.hasOffer ? (
                              <div>
                                <span className="line-through text-gray-500">₹{product.originalPrice}</span>
                                <span className="ml-2 font-semibold text-green-600">₹{product.price}</span>
                              </div>
                            ) : (
                              <span>₹{product.price}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col space-y-1">
                            {product.isNewArrival && (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                New Arrival
                              </span>
                            )}
                            {product.hasOffer && (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                {product.offerPercentage}% OFF
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="text-indigo-600 hover:text-indigo-900 flex items-center justify-center sm:justify-start"
                            >
                              <Edit size={16} className="mr-1" /> <span className="text-xs sm:text-sm">Edit</span>
                            </button>
                            <button
                              onClick={() => handleDelete(product._id)}
                              className="text-red-600 hover:text-red-900 flex items-center justify-center sm:justify-start"
                            >
                              <Trash2 size={16} className="mr-1" /> <span className="text-xs sm:text-sm">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-4 sm:px-6 py-4 text-center text-sm text-gray-500">
                        No products found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProduct;