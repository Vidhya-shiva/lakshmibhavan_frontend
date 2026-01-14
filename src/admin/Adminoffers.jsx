import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Tag, Percent, Calendar, Plus, Edit2, Trash2, X, Save, Loader, ArrowLeft, Star } from 'lucide-react';
import {
  fetchOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  toggleOfferStatus,
  clearError,
  clearSuccess
} from '../redux/slices/offersSlice.js';
import { fetchAllProducts } from '../redux/slices/productSlice.js';

const AdminOffers = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { offers, loading, error, success } = useSelector((state) => state.offers);
  const { products: allProducts, loading: productsLoading } = useSelector((state) => state.products);
  
  const [showForm, setShowForm] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    category: '',
    productName: '',
    title: '',
    description: '',
    originalPrice: '',
    hasOffer: false,
    offerPercentage: '',
    ratingEnabled: false,
    rating: 4,
    isNewArrival: false,
    validUntil: '',
    featured: false
  });

  // Fetch offers and products on component mount
  useEffect(() => {
    dispatch(fetchOffers());
    dispatch(fetchAllProducts());
  }, [dispatch]);

  // Handle success
  useEffect(() => {
    if (success) {
      alert('Operation completed successfully!');
      dispatch(clearSuccess());
      resetForm();
    }
  }, [success, dispatch]);

  // Handle error
  useEffect(() => {
    if (error) {
      alert(`Error: ${error}`);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Update products when category changes
  useEffect(() => {
    if (formData.category) {
      const filteredProducts = allProducts
        .filter(product => product.category === formData.category)
        .map(product => product.name);
      setProducts(filteredProducts);
      // Reset product name when category changes
      setFormData(prev => ({ ...prev, productName: '' }));
      // Clear image preview when category changes
      setImagePreview('');
      setImageFile(null);
    } else {
      setProducts([]);
    }
  }, [formData.category, allProducts]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // When productName changes, fetch the corresponding product image
    if (name === 'productName' && value) {
      const selectedProduct = allProducts.find(
        product => product.name === value && product.category === formData.category
      );
      
      if (selectedProduct && selectedProduct.image) {
        // Set the image preview to the product's image
        const imageUrl = selectedProduct.image.startsWith('http') 
          ? selectedProduct.image 
          : `${import.meta.env.VITE_BACKEND_URL}${selectedProduct.image}`;
        
        setImagePreview(imageUrl);
        // Clear the imageFile since we're using the product's image
        setImageFile(null);
        
        // Auto-fill original price from product
        if (selectedProduct.price && !formData.originalPrice) {
          setFormData(prev => ({ 
            ...prev, 
            originalPrice: selectedProduct.price.toString() 
          }));
        }
      }
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid image file (JPEG, JPG, PNG, GIF, WEBP)');
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should not exceed 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.category || !formData.productName || !formData.title || !formData.description || !formData.originalPrice || !formData.validUntil) {
      alert('Please fill all required fields');
      return;
    }
    
    if (formData.hasOffer && !formData.offerPercentage) {
      alert('Please enter offer percentage');
      return;
    }
    
    // Check if we have either an uploaded image or a product image
    if (!editingOffer && !imageFile && !imagePreview) {
      alert('Please upload an offer image or select a product with an image');
      return;
    }
    
    // Create FormData
    const submitData = new FormData();
    submitData.append('category', formData.category);
    submitData.append('productName', formData.productName);
    submitData.append('title', formData.title);
    submitData.append('description', formData.description);
    submitData.append('originalPrice', formData.originalPrice);
    submitData.append('hasOffer', formData.hasOffer);
    submitData.append('offerPercentage', formData.offerPercentage || 0);
    submitData.append('ratingEnabled', formData.ratingEnabled);
    submitData.append('rating', formData.rating);
    submitData.append('isNewArrival', formData.isNewArrival);
    submitData.append('validUntil', formData.validUntil);
    submitData.append('featured', formData.featured);
    
    // Handle image - either uploaded file or product image URL
    if (imageFile) {
      submitData.append('image', imageFile);
    } else if (imagePreview) {
      // If we're using the product's image, pass the URL
      submitData.append('productImageUrl', imagePreview);
    }
    
    if (editingOffer) {
      await dispatch(updateOffer({ id: editingOffer._id, formData: submitData }));
    } else {
      await dispatch(createOffer(submitData));
    }
  };

  const resetForm = () => {
    setFormData({
      category: '',
      productName: '',
      title: '',
      description: '',
      originalPrice: '',
      hasOffer: false,
      offerPercentage: '',
      ratingEnabled: false,
      rating: 4,
      isNewArrival: false,
      validUntil: '',
      featured: false
    });
    setImageFile(null);
    setImagePreview('');
    setProducts([]);
    setShowForm(false);
    setEditingOffer(null);
  };

  const handleEdit = (offer) => {
    setEditingOffer(offer);
    const category = offer.category || '';
    const productName = offer.productName || '';
    
    setFormData({
      category: category,
      productName: productName,
      title: offer.title,
      description: offer.description,
      originalPrice: offer.originalPrice || '',
      hasOffer: offer.hasOffer || false,
      offerPercentage: offer.offerPercentage || '',
      ratingEnabled: offer.ratingEnabled || false,
      rating: offer.rating || 4,
      isNewArrival: offer.isNewArrival || false,
      validUntil: offer.validUntil.split('T')[0], // Format date for input
      featured: offer.featured
    });
    
    // Set products based on category
    const filteredProducts = allProducts
      .filter(product => product.category === category)
      .map(product => product.name);
    setProducts(filteredProducts);
    setImagePreview(`${import.meta.env.VITE_BACKEND_URL}${offer.image}`);
    setShowForm(true);
  };

  const handleDelete = async (offerId) => {
    if (window.confirm('Are you sure you want to delete this offer?')) {
      await dispatch(deleteOffer(offerId));
    }
  };

  const handleToggleStatus = async (offerId) => {
    await dispatch(toggleOfferStatus(offerId));
  };

  const handleBackToDashboard = () => {
    navigate('/admin');
  };

  const handleBackToOffers = () => {
    setShowForm(false);
  };

  // Calculate final price and savings
  const calculateFinalPrice = () => {
    if (!formData.originalPrice || !formData.offerPercentage) return 0;
    return Math.round(parseFloat(formData.originalPrice) * (1 - parseFloat(formData.offerPercentage) / 100));
  };

  const calculateSavings = () => {
    if (!formData.originalPrice || !formData.offerPercentage) return 0;
    return Math.round(parseFloat(formData.originalPrice) * parseFloat(formData.offerPercentage) / 100);
  };

  // Categories for dropdown
  const categories = [
    { value: 'Kadhi Cotton', label: 'Kadhi Cotton' },
    { value: 'Kalamkari Cotton', label: 'Kalamkari Cotton' },
    { value: 'Nizam Border', label: 'Nizam Border' },
    { value: 'Wedding Silk', label: 'Wedding Silk' },
    { value: 'Soft Silk', label: 'Soft Silk' },
    { value: 'Designer Silk', label: 'Designer Silk' },
    { value: 'Mangalgiri Kalamkari', label: 'Mangalgiri Kalamkari' },
    { value: 'Chettinad Cotton', label: 'Chettinad Cotton' },
    { value: 'Pochampally Cotton', label: 'Pochampally Cotton' },
    { value: 'Silk Saree', label: 'Silk Saree' }
  ];

  // Show form as full page
  if (showForm) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Form Header */}
        <div className="bg-[#7f2929] text-white py-4 sm:py-6 px-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              {/* Back Button */}
              <button
                onClick={handleBackToOffers}
                className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="hidden sm:inline">Back to Offers</span>
              </button>
              
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold">
                  {editingOffer ? 'Edit Offer' : 'Add New Offer'}
                </h1>
                <p className="text-white/80 text-xs sm:text-sm mt-1">
                  {editingOffer ? 'Update offer details' : 'Create a new offer'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-4 sm:p-6 md:p-8">
              <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="space-y-4 sm:space-y-6">
                {/* Category Dropdown */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    disabled={loading}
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

                {/* Product Name Dropdown */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="productName"
                    value={formData.productName}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    disabled={loading || !formData.category || productsLoading}
                    required
                  >
                    <option value="">
                      {productsLoading ? 'Loading products...' : 'Select a product'}
                    </option>
                    {products.map((product, index) => (
                      <option key={index} value={product}>
                        {product}
                      </option>
                    ))}
                  </select>
                  {!formData.category && (
                    <p className="mt-1 text-xs text-gray-500">Please select a category first</p>
                  )}
                  {formData.productName && imagePreview && (
                    <p className="mt-1 text-xs text-green-600">
                      ✓ Product image loaded automatically
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Offer Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    placeholder="e.g., Silk Saree Special"
                    disabled={loading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    placeholder="Describe the offer..."
                    disabled={loading}
                    required
                  />
                </div>

                {/* Original Price */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Original Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    placeholder="0.00"
                    disabled={loading}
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
                      onChange={handleInputChange}
                      className="h-4 w-4 text-[#7f2929] rounded focus:ring-[#7f2929]"
                      disabled={loading}
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="hasOffer" className="font-medium text-gray-700">
                      This offer has a discount
                    </label>
                    <p className="text-gray-500">Enable this to show discount percentage</p>
                  </div>
                </div>

                {/* Offer Percentage */}
                {formData.hasOffer && (
                  <div className="transition-all duration-300 ease-in-out">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Offer Percentage (%) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="offerPercentage"
                      value={formData.offerPercentage}
                      onChange={handleInputChange}
                      min="0"
                      max="100"
                      step="1"
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                      placeholder="e.g., 20"
                      disabled={loading}
                      required={formData.hasOffer}
                    />
                    {formData.offerPercentage && formData.originalPrice && (
                      <div className="mt-2 text-sm bg-blue-50 p-3 rounded-lg">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                          <span className="text-gray-600">Original: </span>
                          <span className="font-semibold text-gray-800">₹{parseFloat(formData.originalPrice).toFixed(2)}</span>
                          <span className="hidden sm:inline">|</span>
                          <span className="text-gray-600">Final: </span>
                          <span className="font-semibold text-green-600">
                            ₹{calculateFinalPrice()}
                          </span>
                          <span className="text-xs text-green-600 font-medium">
                            (Save ₹{calculateSavings()})
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Rating Controls */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Rating
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, ratingEnabled: true }))}
                      className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition text-sm ${
                        formData.ratingEnabled
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                      disabled={loading}
                    >
                      Enable
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, ratingEnabled: false }))}
                      className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition text-sm ${
                        !formData.ratingEnabled
                          ? 'bg-red-500 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                      disabled={loading}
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
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Select Star Rating <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="rating"
                      value={formData.rating}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                      disabled={loading}
                      required={formData.ratingEnabled}
                    >
                      <option value="5">⭐⭐⭐⭐⭐ (5 Stars - Excellent)</option>
                      <option value="4">⭐⭐⭐⭐☆ (4 Stars - Very Good)</option>
                      <option value="3">⭐⭐⭐☆☆ (3 Stars - Good)</option>
                      <option value="2">⭐⭐☆☆☆ (2 Stars - Fair)</option>
                      <option value="1">⭐☆☆☆☆ (1 Star - Poor)</option>
                    </select>
                    <p className="mt-1 text-xs text-gray-500">Choose the rating for this offer</p>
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
                      onChange={handleInputChange}
                      className="h-4 w-4 text-[#7f2929] rounded focus:ring-[#7f2929]"
                      disabled={loading}
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="isNewArrival" className="font-medium text-gray-700">
                      Show on New Arrivals Page
                    </label>
                    <p className="text-gray-500">This offer will appear in the New Arrivals section on homepage</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Valid Until <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="validUntil"
                    value={formData.validUntil}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    disabled={loading}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Offer Image {editingOffer && '(Upload new image to replace existing)'}
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    The product image will be used by default. Upload a new image only if you want to override it.
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7f2929] text-sm sm:text-base"
                    disabled={loading}
                  />
                  {imagePreview && (
                    <div className="mt-3">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-40 sm:h-48 object-cover rounded-lg"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {imageFile ? 'New uploaded image' : 'Product image'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    name="featured"
                    id="featured"
                    checked={formData.featured}
                    onChange={handleInputChange}
                    className="w-5 h-5 text-[#7f2929] border-gray-300 rounded focus:ring-[#7f2929]"
                    disabled={loading}
                  />
                  <label htmlFor="featured" className="text-sm font-semibold text-gray-700">
                    Mark as Featured Offer
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#7f2929] text-white py-3 rounded-lg font-semibold hover:bg-[#5a1d1d] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                        {editingOffer ? 'Update Offer' : 'Add Offer'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={loading}
                    className="px-4 sm:px-6 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main offers list view
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-[#7f2929] text-white py-4 sm:py-6 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            {/* Back Button */}
            <button
              onClick={handleBackToDashboard}
              className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Back</span>
            </button>
            
            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold">Admin Panel</h1>
              <p className="text-white/80 text-xs sm:text-sm mt-1">Manage Saree Offers</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowForm(true)}
            disabled={loading}
            className="bg-white text-[#7f2929] px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center gap-2 disabled:opacity-50 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-sm sm:text-base">Add New Offer</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        {/* Offers List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">All Offers ({offers.length})</h2>
          </div>

          {loading && offers.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <Loader className="w-10 h-10 sm:w-12 sm:h-12 text-[#7f2929] mx-auto mb-4 animate-spin" />
              <p className="text-gray-500 text-sm sm:text-base">Loading offers...</p>
            </div>
          ) : offers.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <Tag className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-sm sm:text-base">No offers yet. Create your first offer!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {offers.map((offer) => (
                <div key={offer._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
                    <img
                      src={`${import.meta.env.VITE_BACKEND_URL}${offer.image}`}
                      alt={offer.title}
                      className="w-full md:w-32 h-32 object-cover rounded-lg"
                    />
                    
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-2">
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-gray-900">{offer.title}</h3>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {offer.category && (
                              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-semibold">
                                {offer.category}
                              </span>
                            )}
                            {offer.productName && (
                              <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded font-semibold">
                                {offer.productName}
                              </span>
                            )}
                            {offer.featured && (
                              <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded font-semibold">
                                FEATURED
                              </span>
                            )}
                            {offer.isNewArrival && (
                              <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-semibold">
                                NEW ARRIVAL
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleToggleStatus(offer._id)}
                          disabled={loading}
                          className={`px-3 sm:px-4 py-1 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 mt-2 sm:mt-0 ${
                            offer.isActive
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {offer.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{offer.description}</p>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-1">
                          <Percent className="w-3 h-3 sm:w-4 sm:h-4 text-[#7f2929]" />
                          <span className="font-semibold">
                            {offer.hasOffer && offer.offerPercentage ? `${offer.offerPercentage}% OFF` : 'No Discount'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-[#7f2929]" />
                          <span>Valid until {new Date(offer.validUntil).toLocaleDateString('en-IN')}</span>
                        </div>
                        {offer.ratingEnabled && (
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 fill-current" />
                            <span>{offer.rating} Stars</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 sm:gap-3">
                        <button
                          onClick={() => handleEdit(offer)}
                          disabled={loading}
                          className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-xs sm:text-sm font-semibold disabled:opacity-50"
                        >
                          <Edit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(offer._id)}
                          disabled={loading}
                          className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-xs sm:text-sm font-semibold disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOffers;