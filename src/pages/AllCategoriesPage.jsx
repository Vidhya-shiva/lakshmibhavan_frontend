// src/pages/AllCategoriesPage.js
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchAllProducts } from "../redux/slices/productSlice";
import SearchBar from "../components/SearchBar";

const AllCategoriesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products: allProducts, loading } = useSelector(state => state.products);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const API_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3020";

  useEffect(() => {
    dispatch(fetchAllProducts());
    
    const fetchCategories = async () => {
      setCategoriesLoading(true);
      try {
        const response = await fetch(`${API_URL}/categories`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
        setCategories(["Silk", "Cotton", "Banarasi", "Kanjivaram", "Bridal"]);
      } finally {
        setCategoriesLoading(false);
      }
    };
    
    fetchCategories();
  }, [dispatch, API_URL]);

  const handleSearch = (query) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleSuggestionSelect = (suggestion) => {
    if (suggestion.type === 'category') {
      navigate(`/categories/${suggestion.name.toLowerCase()}`);
    } else if (suggestion.type === 'product') {
      navigate(`/product/${suggestion.id}`);
    }
  };

  if (loading || categoriesLoading) {
    return (
      <div className="min-h-screen bg-[#fffdfc] py-12 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#15803d]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffdfc] py-12">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-8">All Categories</h1>
        
        <div className="mb-12 max-w-2xl mx-auto">
          <SearchBar 
            onSearch={handleSearch} 
            categories={categories}
            products={allProducts}
            onSuggestionSelect={handleSuggestionSelect}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => {
            const categoryName = typeof category === 'object' ? category.name || category.title : category;
            const categoryId = typeof category === 'object' ? category._id || category.id : index;
            
            return (
              <div 
                key={categoryId} 
                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/categories/${categoryName.toLowerCase().replace(/\s+/g, '-')}`)}
              >
                <h2 className="text-xl font-semibold mb-4">{categoryName} Sarees</h2>
                <p className="text-gray-600">Explore our collection of {categoryName.toLowerCase()} sarees</p>
              </div>
            );
          })}
        </div>
        
        <div className="mt-12">
          <h2 className="text-3xl font-bold text-center mb-8">Featured Products</h2>
          {allProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No featured products available</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {allProducts.slice(0, 8).map((product) => {
                const productId = product.id || product._id;
                const productImage = product.image || product.imageUrl;
                
                return (
                  <div 
                    key={productId} 
                    className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => navigate(`/product/${productId}`)}
                  >
                    <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                      {productImage ? (
                        <img 
                          src={
                            productImage.startsWith('data:image') ? productImage
                            : productImage.startsWith('http') ? productImage
                            : `${API_URL}/${productImage.replace(/^\//, '')}`
                          }
                          alt={product.name} 
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/300x200?text=No+Image";
                          }}
                        />
                      ) : (
                        <div className="text-gray-400 flex items-center justify-center h-full">
                          No Image Available
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-2 truncate">{product.name}</h3>
                      <p className="text-gray-600 mb-2 capitalize">{product.category}</p>
                      <p className="text-[#15803d] font-bold">₹{product.price?.toLocaleString() || "0"}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllCategoriesPage;