import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { fetchProductsByCategory } from "../../redux/slices/productSlice.js";
import { useCart } from "../../context/CartContext";

const CategoryPageTemplate = ({ categoryName, routePrefix }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { categoryProducts, loading } = useSelector(state => state.products);
  const [allProducts, setAllProducts] = useState([]);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const productRefs = useRef({});
  const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";
  useEffect(() => {
    dispatch(fetchProductsByCategory(categoryName));
  }, [dispatch, categoryName]);

  useEffect(() => {
    setAllProducts(categoryProducts);
  }, [categoryProducts]);
  const getImageUrl = (imagePath) => {
    if (!imagePath) return "/placeholder-image.jpg";

    // already absolute
    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    // production uploads
    if (imagePath.startsWith("/uploads")) {
      return `https://shreelakshmimithai.com${imagePath}`;
    }

    // fallback
    const cleanPath = imagePath.replace(/^\/+/, "");
    return `${BASE_URL}/${cleanPath}`;
  };
  // Handle navigation from BestSelling component
  useEffect(() => {
    console.log("=== CATEGORY PAGE LOADED ===");
    console.log("Category Name:", categoryName);
    console.log("Location state:", location.state);
    console.log("All products count:", allProducts.length);
    console.log("All products:", allProducts);

    if (location.state?.fromBestSelling && allProducts.length > 0) {
      const { selectedProductId, productData } = location.state;

      console.log("🔍 Looking for product with ID:", selectedProductId);
      console.log("Product data:", productData);

      // Try to find product by ID
      let product = allProducts.find(p => {
        const productId = p._id || p.id;
        console.log("Comparing:", productId, "===", selectedProductId);
        return productId === selectedProductId;
      });

      // If not found by ID, try to find by matching name and category from productData
      if (!product && productData) {
        console.log("⚠️ Product not found by ID, trying to match by name and category");
        product = allProducts.find(p =>
          p.name === productData.name && p.category === productData.category
        );
      }

      console.log("✅ Found product:", product);

      if (product) {
        console.log("🎉 Opening modal for product:", product.name);
        // Open modal for the selected product
        setSelectedProduct(product);

        // Scroll to the product in the grid after a short delay
        setTimeout(() => {
          const productId = product._id || product.id;
          const productElement = productRefs.current[productId];
          if (productElement) {
            console.log("📍 Scrolling to product");
            productElement.scrollIntoView({
              behavior: 'smooth',
              block: 'center'
            });
            // Highlight the product briefly
            setHoveredCard(productId);
            setTimeout(() => setHoveredCard(null), 2000);
          }
        }, 500);
      } else {
        console.error("❌ Product not found in category:", categoryName);
        console.log("Available products:", allProducts.map(p => ({ id: p._id || p.id, name: p.name })));
      }

      // Clear the navigation state
      window.history.replaceState({}, document.title);
    }
  }, [location.state, allProducts, categoryName]);

  const handleAddToCart = (item) => {
    addToCart(item);
    alert(`✅ ${item.name} added to your cart!`);
  };

  const handleBuyNow = (item) => {
    addToCart(item);
    navigate("/checkout");
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const closeModal = () => {
    setSelectedProduct(null);
  };

  // Function to render stars based on rating
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= rating ? 'text-yellow-500' : 'text-gray-300'}>
          {i <= rating ? '★' : '☆'}
        </span>
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="px-6 py-12 bg-[#fffdfc] min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#15803d]"></div>
      </div>
    );
  }

  return (
    <section className="py-12 md:py-16 bg-[#fffdfc]">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-8 md:mb-14"
        >
          <div className="flex flex-col md:flex-row justify-between items-center">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-gray-800 mb-4 md:mb-0">
              {categoryName} <span className="text-[#15803d] relative inline-block">
                <svg className="absolute -bottom-1 md:-bottom-2 left-0 w-full" height="6" viewBox="0 0 200 8">
                  <motion.path
                    d="M0,4 Q50,0 100,4 T200,4"
                    stroke="#15803d"
                    strokeWidth="2"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 0.2 }}
                  />
                </svg>
              </span>
            </h2>
          </div>
        </motion.div>

        {/* Products Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 md:gap-4"
          >
            {allProducts.map((product, index) => {
              const productId = product.id || product._id;
              return (
                <motion.div
                  key={productId}
                  ref={(el) => (productRefs.current[productId] = el)}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  onHoverStart={() => setHoveredCard(productId)}
                  onHoverEnd={() => setHoveredCard(null)}
                  onClick={() => handleProductClick(product)}
                  className="group relative cursor-pointer"
                >
                  {/* Image Container with Border */}
                  <div className="relative overflow-hidden bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-all duration-300">
                    {/* Highlight ring for navigated product */}
                    {hoveredCard === productId && location.state?.scrollToProduct && (
                      <div className="absolute inset-0 rounded-lg ring-4 ring-[#15803d] ring-opacity-50 animate-pulse z-10 pointer-events-none"></div>
                    )}

                    {/* Product Image */}
                    <div className="relative h-48 md:h-56 overflow-hidden bg-gray-50 rounded-lg">
                      <motion.img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        animate={{ scale: hoveredCard === productId ? 1.05 : 1 }}
                        transition={{ duration: 0.6 }}
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder-image.jpg";
                        }}
                      />
                      {/* Hover Overlay */}
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{
                          opacity: hoveredCard === productId ? 1 : 0,
                        }}
                        className="absolute inset-0 bg-black/10"
                      ></motion.div>

                      {/* Hover Effect Border */}
                      <motion.div
                        className="absolute inset-0 rounded-lg pointer-events-none"
                        animate={{
                          boxShadow:
                            hoveredCard === productId
                              ? "inset 0 0 0 2px rgba(127, 41, 41, 0.4)"
                              : "inset 0 0 0 0px rgba(127, 41, 41, 0)",
                        }}
                        transition={{ duration: 0.3 }}
                      ></motion.div>
                    </div>
                  </div>

                  {/* Product Info - Outside Image */}
                  <div className="mt-2 text-center">
                    {/* Category Label */}
                    <p className="text-[10px] md:text-xs text-gray-500 mb-1">
                      {product.category}
                    </p>

                    {/* Product Name */}
                    <h3 className="text-xs md:text-sm font-medium text-gray-900 mb-2 line-clamp-2 min-h-[2.5rem] group-hover:text-[#15803d] transition-colors duration-300">
                      {product.name}
                    </h3>

                    {/* Price Section */}
                    <div className="flex flex-col items-center justify-center gap-1">
                      {product.hasOffer && product.originalPrice && product.originalPrice > product.price ? (
                        <>
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-[#15803d] text-sm md:text-base font-bold">
                              ₹{Math.round(product.price)}
                            </span>
                            <span className="text-gray-400 text-xs md:text-sm line-through">
                              ₹{Math.round(product.originalPrice)}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-green-600">
                            {product.offerPercentage}% OFF
                          </span>
                        </>
                      ) : (
                        <span className="text-gray-900 text-sm md:text-base font-bold">
                          ₹{Math.round(product.price)}
                        </span>
                      )}
                    </div>

                    {/* Ratings - Only show if ratingEnabled */}
                    {product.ratingEnabled !== false && product.rating > 0 && (
                      <div className="flex justify-center items-center gap-1 text-xs mt-1">
                        <div className="flex">
                          {renderStars(product.rating)}
                        </div>
                        <span className="text-gray-500 text-[10px]">
                          ({product.reviews || 14})
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* No Products Message */}
        {allProducts.length === 0 && (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-6">
              <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-3">No products found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              There are no products available in this category yet. Check back later for our amazing collection!
            </p>
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                {/* Modal Header with Back and Close buttons */}
                <div className="flex justify-between items-center mb-4">
                  <button
                    onClick={closeModal}
                    className="flex items-center text-gray-600 hover:text-[#15803d]"
                  >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                    </svg>
                    Back to all {categoryName} Products
                  </button>

                  {/* Cancel (X) Button */}
                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-gray-700 rounded-full p-1 hover:bg-gray-100 transition-colors"
                    aria-label="Close"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                  {/* Product Image */}
                  <div className="md:w-1/2">
                    <div className="bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={getImageUrl(selectedProduct.image)}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder-image.jpg";
                        }}
                      />
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="md:w-1/2">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedProduct.name}</h2>
                    <p className="text-gray-600 mb-4">{selectedProduct.category}</p>

                    {/* Price Section */}
                    <div className="mb-6">
                      {selectedProduct.hasOffer && selectedProduct.originalPrice && selectedProduct.originalPrice > selectedProduct.price ? (
                        <>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl font-bold text-[#15803d]">
                              ₹{Math.round(selectedProduct.price)}
                            </span>
                            <span className="text-lg text-gray-400 line-through">
                              ₹{Math.round(selectedProduct.originalPrice)}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-green-600">
                            {selectedProduct.offerPercentage}% OFF
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl font-bold text-gray-900">
                          ₹{Math.round(selectedProduct.price)}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
                      <p className="text-gray-600">
                        {selectedProduct.description || "High-quality product made with premium ingredients and traditional methods."}
                      </p>
                    </div>

                    {/* Ratings */}
                    {selectedProduct.ratingEnabled !== false && selectedProduct.rating > 0 && (
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">Customer Reviews</h3>
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {renderStars(selectedProduct.rating)}
                          </div>
                          <span className="text-gray-500 text-sm">
                            ({selectedProduct.reviews || 14} reviews)
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button
                        onClick={() => {
                          handleAddToCart(selectedProduct);
                          closeModal();
                        }}
                        className="flex-1 bg-white border-2 border-[#15803d] text-[#15803d] py-3 px-6 rounded-lg font-medium hover:bg-[#15803d] hover:text-white transition-colors duration-300"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => {
                          handleBuyNow(selectedProduct);
                          closeModal();
                        }}
                        className="flex-1 bg-[#15803d] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8a3131] transition-colors duration-300"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default CategoryPageTemplate;