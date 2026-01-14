import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchBestSellingProducts,
  createBestSellingProduct,
  updateBestSellingProduct,
  deleteBestSellingProduct,
  toggleSoldOutStatus,
  clearErrors
} from '../redux/slices/bestSellingSlice.js';

// Updated Categories list
const categories = [
  "Signature Sweets",
  "Sweets",
  "Savouries",
  "Healthy Snacks"
];

const AdminBestSelling = () => {
  try {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    // Direct Redux selectors
    const products = useSelector(state => state.bestSelling.products);
    const loading = useSelector(state => state.bestSelling.loading);
    const error = useSelector(state => state.bestSelling.error);
    const createLoading = useSelector(state => state.bestSelling.createLoading);
    const createError = useSelector(state => state.bestSelling.createError);
    const updateLoading = useSelector(state => state.bestSelling.updateLoading);
    const updateError = useSelector(state => state.bestSelling.updateError);
    const deleteLoading = useSelector(state => state.bestSelling.deleteLoading);
    const deleteError = useSelector(state => state.bestSelling.deleteError);
    const toggleLoading = useSelector(state => state.bestSelling.toggleLoading);
    const toggleError = useSelector(state => state.bestSelling.toggleError);
    
    const [form, setForm] = useState({
      _id: "",
      name: "",
      price: "",
      oldPrice: "",
      image: null,
      category: categories[0],
      soldOut: false,
    });

    // Fetch products on component mount
    useEffect(() => {
      dispatch(fetchBestSellingProducts());
    }, [dispatch]);

    // Handle form submit
    const handleSubmit = async (e) => {
      e.preventDefault();
      
      try {
        if (form._id) {
          await dispatch(updateBestSellingProduct({ id: form._id, productData: form }));
        } else {
          await dispatch(createBestSellingProduct(form));
        }

        // Reset form
        setForm({
          _id: "",
          name: "",
          price: "",
          oldPrice: "",
          image: null,
          category: categories[0],
          soldOut: false,
        });
      } catch (error) {
        console.error("Error submitting form:", error);
      }
    };

    const handleChange = (e) => {
      const { name, value, type, checked, files } = e.target;
      setForm({
        ...form,
        [name]: type === "checkbox" ? checked : files ? files[0] : value,
      });
    };

    const handleEdit = (item) => {
      setForm({
        ...item,
        image: null // Reset image field for file upload
      });
    };

    const handleDelete = async (id) => {
      if (window.confirm("Are you sure you want to delete this product?")) {
        try {
          await dispatch(deleteBestSellingProduct(id));
        } catch (error) {
          console.error("Error deleting product:", error);
        }
      }
    };

    const handleToggleSoldOut = async (id) => {
      try {
        await dispatch(toggleSoldOutStatus(id));
      } catch (error) {
        console.error("Error toggling sold out status:", error);
      }
    };

    const handleClearErrors = () => {
      dispatch(clearErrors());
    };

    // Handle back to dashboard
    const handleBackToDashboard = () => {
      navigate('/admin');
    };

    // Loading state
    if (loading) {
      return (
        <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <div className="max-w-6xl mx-auto">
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
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Admin Best Selling Products</h1>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Add and manage products that will be displayed on Best Selling section
              </p>
            </div>
          </div>

          {/* Error Messages */}
          {(error || createError || updateError || deleteError || toggleError) && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              <p>{error || createError || updateError || deleteError || toggleError}</p>
              <button 
                onClick={handleClearErrors}
                className="mt-2 bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              {form._id ? "Edit Product" : "Add New Product"}
            </h2>
            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Product Name"
                className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Current Price"
                type="number"
                className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="oldPrice"
                value={form.oldPrice}
                onChange={handleChange}
                placeholder="Old Price"
                type="number"
                className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map((category, index) => (
                  <option key={index} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <div className="md:col-span-2 lg:col-span-3">
                <input
                  name="image"
                  type="file"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required={!form._id} // Required only for new products
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="soldOut"
                  name="soldOut"
                  checked={form.soldOut}
                  onChange={handleChange}
                  className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="soldOut" className="text-gray-700">
                  Sold Out
                </label>
              </div>
              <button
                type="submit"
                disabled={createLoading || updateLoading}
                className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {(createLoading || updateLoading) ? 'Processing...' : (form._id ? "Update Product" : "Add Product")}
              </button>
            </form>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-xl shadow-md overflow-hidden relative"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-52 object-cover"
                />
                <div className="p-4">
                  <h3 className="font-semibold text-lg text-gray-800 mb-2">{item.name}</h3>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-bold text-blue-700">Rs. {item.price}</span>
                    {item.oldPrice && (
                      <span className="text-gray-400 line-through">Rs. {item.oldPrice}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        disabled={deleteLoading}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                    <button
                      onClick={() => handleToggleSoldOut(item._id)}
                      disabled={toggleLoading}
                      className={`${
                        item.soldOut ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"
                      } text-white px-3 py-1 rounded transition disabled:opacity-50`}
                    >
                      {item.soldOut ? "Mark Available" : "Sold Out"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error in AdminBestSelling component:", error);
    return (
      <div className="p-6 bg-red-50 min-h-screen">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-red-700 mb-2">Error Loading Admin Panel</h1>
          <p className="text-gray-600 mb-6">
            There was an error loading the admin panel. Please try again later.
          </p>
          <p className="text-sm text-gray-500 bg-gray-100 p-4 rounded-lg">
            Error details: {error.message}
          </p>
        </div>
      </div>
    );
  }
};

export default AdminBestSelling;