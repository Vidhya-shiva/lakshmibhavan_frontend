import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { fetchNewArrivals } from "../../redux/slices/productSlice.js";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { ShoppingCart, Plus, Minus } from "lucide-react";

const NewArrivals = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { newArrivals, loading, error } = useSelector(state => state.products);

  const [hoveredCard, setHoveredCard] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [quantities, setQuantities] = useState({});
  const scrollContainerRef = useRef(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:5000';
  useEffect(() => {
    dispatch(fetchNewArrivals());
  }, [dispatch]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Debug: Log data to console
  useEffect(() => {
    if (newArrivals.length > 0) {
      console.log('New Arrivals Data:', newArrivals);
      console.log('First product:', newArrivals[0]);
      console.log('First product image:', newArrivals[0]?.image);
      console.log('API_URL:', API_URL);
    }
  }, [newArrivals]);

  // Initialize quantities when products are loaded
  useEffect(() => {
    if (newArrivals.length > 0) {
      const initialQuantities = {};
      newArrivals.forEach(product => {
        initialQuantities[product._id] = 1;
      });
      setQuantities(initialQuantities);
    }
  }, [newArrivals]);

  // Calculate items per slide based on screen size
  const getItemsPerSlide = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 768) return 2; // Mobile
      if (window.innerWidth < 1024) return 3; // Tablet
      if (window.innerWidth < 1280) return 4; // Desktop
      return 6; // Large Desktop
    }
    return 6;
  };

  const [itemsPerSlide, setItemsPerSlide] = useState(getItemsPerSlide());

  useEffect(() => {
    const handleResize = () => {
      setItemsPerSlide(getItemsPerSlide());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalSlides = Math.ceil(newArrivals.length / itemsPerSlide);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : totalSlides - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev < totalSlides - 1 ? prev + 1 : 0));
  };

  const handleDotClick = (index) => {
    setCurrentSlide(index);
  };

  const handleScroll = () => {
    if (scrollContainerRef.current && isMobile) {
      const scrollLeft = scrollContainerRef.current.scrollLeft;
      const width = scrollContainerRef.current.offsetWidth;
      const newSlide = Math.round(scrollLeft / width);
      setCurrentSlide(newSlide);
    }
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const handleQuantityChange = (productId, delta) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(1, prev[productId] + delta)
    }));
  };

  const handleAddToCart = (product) => {
    const quantity = quantities[product._id] || 1;
    addToCart({ ...product, quantity });
    alert(`✅ ${quantity} x ${product.name} added to your cart!`);
    setSelectedProduct(null);
  };

  const handleBuyNow = (product) => {
    const quantity = quantities[product._id] || 1;
    addToCart({ ...product, quantity });
    navigate("/checkout");
  };

  const handleViewMore = (product) => {
    setSelectedProduct(null);

    const categoryRoutes = {
      "signature sweets": "/products/signature-sweets",
      "sweets": "/products/sweets",
      "savouries": "/products/savouries",
      "healthy snacks": "/products/healthy-snacks",
      "kadhi cotton": "/products/kadhi-cotton",
      "kalamkari cotton": "/products/kalamkari-cotton",
      "nizam border cotton": "/products/nizam-border-cotton",
      "wedding silk saree": "/products/wedding-saree",
      "soft silk saree": "/products/soft-silk-saree",
      "designer silk saree": "/products/designer-silk-saree",
      "mangalgiri kalamkari": "/products/mangalgiri-kalamkari-cotton",
      "chettinad cotton": "/products/chettinad-cotton",
      "pochampally cotton": "/products/pochampally-cotton",
      "silk saree": "/products/silk-saree",
      "silk": "/products/silk-saree",
      "cotton": "/products/cotton-saree",
      "wedding saree": "/products/wedding-silk-saree",
      "soft silk": "/products/soft-silk-saree",
      "designer silk": "/products/designer-silk-saree",
      "mangalgiri": "/products/mangalgiri-kalamkari-cotton",
      "chettinad": "/products/chettinad-cotton",
      "pochampally": "/products/pochampally-cotton",
      "kadhi": "/products/kadhi-cotton",
      "kalamkari": "/products/kalamkari-cotton",
      "nizam border": "/products/nizam-border-cotton",
      "nizam": "/products/nizam-border-cotton"
    };

    const normalizedCategory = product.category.toLowerCase().trim();
    const route = categoryRoutes[normalizedCategory];

    if (!route) {
      console.error("❌ No route found for category:", product.category);
      alert(`Route not configured for category: ${product.category}`);
      return;
    }

    const navigationState = {
      selectedProductId: product._id,
      fromNewArrivals: true,
      scrollToProduct: true,
      productData: {
        _id: product._id,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image
      }
    };

    navigate(route, { state: navigationState });
  };

  const closeModal = () => {
    setSelectedProduct(null);
  };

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
const getImageUrl = (imagePath) => {
  if (!imagePath) return "/placeholder-image.jpg";

  // already absolute
  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  // uploads MUST come from production domain
  if (imagePath.startsWith("/uploads")) {
    return `https://shreelakshmimithai.com${imagePath}`;
  }

  // fallback
  const cleanPath = imagePath.replace(/^\/+/, "");
  return `${BASE_URL}/${cleanPath}`;
};



  const getImageStyle = (name) => {
    switch (name) {
      case "Wedding Silk Saree":
        return { objectPosition: "center 25%", transform: "scale(1.15)" };
      case "Kalamkari cotton":
        return { objectPosition: "center 40%", transform: "scale(1.22)" };
      default:
        return { objectPosition: "center top", transform: "scale(1.1)" };
    }
  };

  if (loading) {
    return (
      <section className="py-12 md:py-16 bg-white">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#15803d]"></div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-12 md:py-16 bg-white">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="text-center py-12">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-semibold text-red-700 mb-2">Error Loading Products</h2>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              {error}
            </p>
            <button
              onClick={() => dispatch(fetchNewArrivals())}
              className="bg-[#15803d] text-white px-6 py-2 rounded-lg hover:bg-[#a63939] transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Get current slide products
  const startIndex = currentSlide * itemsPerSlide;
  const currentProducts = isMobile ? newArrivals : newArrivals.slice(startIndex, startIndex + itemsPerSlide);

  return (
    <section className="py-8 px-4 sm:py-12 bg-white">
      <div className="container mx-auto px-4 md:px-6 max-w-7xl">
        {/* Updated Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-3xl sm:text-5xl font-bold text-center mb-3 text-green-700">New Arrivals</h1>
          <p className="text-center text-black mb-8 sm:mb-12 text-base sm:text-lg">Freshly added products just for you</p>
        </motion.div>

        {/* Mobile Slider View */}
        {isMobile ? (
          <div className="relative">
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-4 pb-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {newArrivals.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="flex-shrink-0 w-[45%] snap-start"
                  onClick={() => handleProductClick(product)}
                >
                  <div className="flex flex-col">
                    {/* Product Image Card */}
                    <div className="relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 mb-3 sm:mb-4 bg-white">
                      {product.oldPrice && (
                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold z-10 shadow-lg">
                          {Math.round((1 - product.price / product.oldPrice) * 100)}% Off
                        </div>
                      )}
                      <div className="aspect-square bg-gradient-to-br from-amber-50 to-orange-100 overflow-hidden">
                        {/* FIXED: Using getImageUrl function */}
                        <img
                          src={getImageUrl(product.image)}
                          alt={product.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          style={getImageStyle(product.name)}
                          onError={(e) => {
                            console.error('Image failed to load:', product.image);
                            e.currentTarget.src = '/placeholder-image.jpg';
                          }}
                        />
                      </div>
                    </div>

                    {/* Product Info Section */}
                    <div className="flex flex-col">
                      <h3 className="text-sm sm:text-base font-bold text-gray-800 mb-2 sm:mb-3 h-10 sm:h-12 flex items-center">{product.name}</h3>

                      <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                        <span className="text-lg sm:text-xl font-bold text-amber-900">₹{product.price}</span>
                        {product.oldPrice && (
                          <span className="text-xs sm:text-sm text-gray-500 line-through">₹{product.oldPrice}</span>
                        )}
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(product._id, -1);
                          }}
                          className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center border border-gray-400 rounded hover:border-amber-600 hover:bg-amber-50 transition-colors"
                        >
                          <Minus size={12} className="text-gray-600" />
                        </button>

                        <input
                          type="text"
                          value={quantities[product._id] || 1}
                          readOnly
                          className="w-8 h-6 sm:w-12 sm:h-8 text-center border border-gray-400 rounded font-semibold text-gray-800 text-xs sm:text-sm"
                        />

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuantityChange(product._id, 1);
                          }}
                          className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center border border-gray-400 rounded hover:border-amber-600 hover:bg-amber-50 transition-colors"
                        >
                          <Plus size={12} className="text-gray-600" />
                        </button>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToCart(product);
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-2 sm:py-2 sm:px-4 rounded transition-colors duration-300 flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm"
                      >
                        <ShoppingCart size={14} />
                        Add to cart
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Pagination Dots */}
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: totalSlides }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleDotClick(index)}
                  className={`transition-all duration-300 rounded-full ${currentSlide === index
                    ? 'w-8 h-2 bg-[#15803d]'
                    : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                    }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Desktop Slider View with Arrows */
          <div className="relative">
            {/* Left Arrow */}
            {totalSlides > 1 && (
              <button
                onClick={handlePrevSlide}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-gray-100 transition-colors duration-300 group"
                aria-label="Previous slide"
              >
                <svg
                  className="w-6 h-6 text-[#15803d] group-hover:scale-110 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                </svg>
              </button>
            )}

            {/* Products Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 md:gap-4"
              >
                {currentProducts.map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    onHoverStart={() => setHoveredCard(product._id)}
                    onHoverEnd={() => setHoveredCard(null)}
                    onClick={() => handleProductClick(product)}
                    className="group relative cursor-pointer"
                  >
                    <div className="flex flex-col">
                      {/* Product Image Card */}
                      <div className="relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 mb-3 sm:mb-4 bg-white">
                        {product.oldPrice && (
                          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-red-500 text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold z-10 shadow-lg">
                            {Math.round((1 - product.price / product.oldPrice) * 100)}% Off
                          </div>
                        )}
                        <div className="aspect-square bg-gradient-to-br from-amber-50 to-orange-100 overflow-hidden">
                          {/* FIXED: Using getImageUrl function */}
                          <motion.img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            style={getImageStyle(product.name)}
                            animate={{
                              scale: hoveredCard === product._id ? 1.05 : 1,
                            }}
                            transition={{ duration: 0.6 }}
                            onError={(e) => {
                              console.error('Image failed to load:', product.image);
                              e.currentTarget.src = '/placeholder-image.jpg';
                            }}
                          />
                        </div>
                      </div>

                      {/* Product Info Section */}
                      <div className="flex flex-col">
                        <h3 className="text-sm sm:text-base font-bold text-gray-800 mb-2 sm:mb-3 h-10 sm:h-12 flex items-center">{product.name}</h3>

                        <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                          <span className="text-lg sm:text-xl font-bold text-amber-900">₹{product.price}</span>
                          {product.oldPrice && (
                            <span className="text-xs sm:text-sm text-gray-500 line-through">₹{product.oldPrice}</span>
                          )}
                        </div>

                        {/* Quantity Selector */}
                        <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuantityChange(product._id, -1);
                            }}
                            className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center border border-gray-400 rounded hover:border-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <Minus size={12} className="text-gray-600" />
                          </button>

                          <input
                            type="text"
                            value={quantities[product._id] || 1}
                            readOnly
                            className="w-8 h-6 sm:w-12 sm:h-8 text-center border border-gray-400 rounded font-semibold text-gray-800 text-xs sm:text-sm"
                          />

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuantityChange(product._id, 1);
                            }}
                            className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center border border-gray-400 rounded hover:border-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <Plus size={12} className="text-gray-600" />
                          </button>
                        </div>

                        {/* Add to Cart Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white font-semibold py-1 px-2 sm:py-2 sm:px-4 rounded transition-colors duration-300 flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm"
                        >
                          <ShoppingCart size={14} />
                          Add to cart
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Right Arrow */}
            {totalSlides > 1 && (
              <button
                onClick={handleNextSlide}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-gray-100 transition-colors duration-300 group"
                aria-label="Next slide"
              >
                <svg
                  className="w-6 h-6 text-[#15803d] group-hover:scale-110 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </button>
            )}

            {/* Pagination Dots */}
            {totalSlides > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: totalSlides }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleDotClick(index)}
                    className={`transition-all duration-300 rounded-full ${currentSlide === index
                      ? 'w-8 h-2 bg-[#15803d]'
                      : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                      }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {newArrivals.length === 0 && !loading && (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-6">
              <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-3">No new arrivals found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              There are no new arrivals available yet. Check back later for our amazing collection!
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
                <div className="flex justify-between items-center mb-4">
                  <button
                    onClick={closeModal}
                    className="flex items-center text-gray-600 hover:text-[#15803d]"
                  >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                    </svg>
                    Back to New Arrivals
                  </button>

                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-gray-700 rounded-full p-1 hover:bg-gray-100 transition-colors"
                    aria-label="Close"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-1/2">
                    <div className="bg-gradient-to-br from-amber-50 to-orange-100 rounded-lg overflow-hidden">
                      {/* FIXED: Using getImageUrl function in modal */}
                      <img
                        src={getImageUrl(selectedProduct.image)}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                        style={getImageStyle(selectedProduct.name)}
                        onError={(e) => {
                          console.error('Modal image failed to load:', selectedProduct.image);
                          e.currentTarget.src = '/placeholder-image.jpg';
                        }}
                      />
                    </div>
                  </div>

                  <div className="md:w-1/2">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedProduct.name}</h2>
                    <p className="text-gray-600 mb-4">{selectedProduct.category}</p>

                    <div className="mb-6">
                      {selectedProduct.oldPrice && selectedProduct.oldPrice > selectedProduct.price ? (
                        <>
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl font-bold text-amber-900">
                              ₹{selectedProduct.price}
                            </span>
                            <span className="text-lg text-gray-400 line-through">
                              ₹{selectedProduct.oldPrice}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-red-600">
                            {Math.round((1 - selectedProduct.price / selectedProduct.oldPrice) * 100)}% OFF
                          </span>
                        </>
                      ) : (
                        <span className="text-2xl font-bold text-amber-900">
                          ₹{selectedProduct.price}
                        </span>
                      )}
                    </div>

                    {/* Quantity Selector in Modal */}
                    <div className="flex items-center gap-2 mb-6">
                      <span className="text-gray-700 font-medium">Quantity:</span>
                      <button
                        onClick={() => handleQuantityChange(selectedProduct._id, -1)}
                        className="w-8 h-8 flex items-center justify-center border border-gray-400 rounded hover:border-amber-600 hover:bg-amber-50 transition-colors"
                      >
                        <Minus size={14} className="text-gray-600" />
                      </button>

                      <input
                        type="text"
                        value={quantities[selectedProduct._id] || 1}
                        readOnly
                        className="w-12 h-8 text-center border border-gray-400 rounded font-semibold text-gray-800"
                      />

                      <button
                        onClick={() => handleQuantityChange(selectedProduct._id, 1)}
                        className="w-8 h-8 flex items-center justify-center border border-gray-400 rounded hover:border-amber-600 hover:bg-amber-50 transition-colors"
                      >
                        <Plus size={14} className="text-gray-600" />
                      </button>
                    </div>

                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
                      <p className="text-gray-600">
                        {selectedProduct.description || "Elegant and beautiful product perfect for special occasions. Made with high-quality materials and intricate designs."}
                      </p>
                    </div>

                    {selectedProduct.rating > 0 && (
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

                    <div className="flex flex-col sm:flex-row gap-4">
                      <button
                        onClick={() => handleAddToCart(selectedProduct)}
                        className="flex-1 bg-white border-2 border-[#15803d] text-[#15803d] py-3 px-6 rounded-lg font-medium hover:bg-[#15803d] hover:text-white transition-colors duration-300"
                      >
                        Add to Cart
                      </button>
                      <button
                        onClick={() => handleBuyNow(selectedProduct)}
                        className="flex-1 bg-[#15803d] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8a3131] transition-colors duration-300"
                      >
                        Buy Now
                      </button>
                      <button
                        onClick={() => handleViewMore(selectedProduct)}
                        className="flex-1 bg-white border-2 border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-300"
                      >
                        View More
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
};

export default NewArrivals;