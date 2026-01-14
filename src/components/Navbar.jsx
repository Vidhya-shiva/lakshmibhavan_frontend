// src/components/Navbar.jsx
import React, { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, X, Menu, User, ShoppingCart, LogOut } from "lucide-react";
import { gsap } from "gsap";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState({ name: '', email: '' });
  const [cartCount, setCartCount] = useState(0);
  const quoteRef = useRef(null);
  const dropdownTimer = useRef(null);
  const userDropdownTimer = useRef(null); 
  const navigate = useNavigate();

  const links = [
    { name: "HOME", path: "/" },
    { name: "ABOUT", path: "/about" },
    { name: "SHOP NOW", path: "/sarees" },
    { name: "OUR RESTAURANT", path: "/our" },
    { name: "CONTACT", path: "/contact" },
  ];

  const products = [
  { name: "Signature Sweets", path: "/products/Signature-sweets" },
    { name: "Sweets", path: "/products/Sweets" },
    { name: "Savouries", path: "/products/Savouries" },
    { name: "Healthy Snacks", path: "/products/healthy-snacks" },
  ];

  // Check if user is logged in on mount and listen for changes
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
          const user = JSON.parse(savedUser);
          setIsLoggedIn(true);
          setUserData({ name: user.name, email: user.email });
        } else {
          setIsLoggedIn(false);
          setUserData({ name: '', email: '' });
        }
      } catch (error) {
        console.error('Failed to parse user data:', error);
        setIsLoggedIn(false);
        setUserData({ name: '', email: '' });
      }
    };

    // Initial check
    checkAuthStatus();

    // Listen for storage changes (for logout in other tabs)
    const handleStorageChange = (e) => {
      if (e.key === 'currentUser') {
        checkAuthStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Custom event for login/logout
    const handleAuthChange = () => {
      checkAuthStatus();
    };
    
    window.addEventListener('authChange', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChange', handleAuthChange);
    };
  }, []);

  // Load cart count from localStorage on mount and listen for updates
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
        setCartCount(count);
      } catch (error) {
        console.error('Failed to parse cart data:', error);
        setCartCount(0);
      }
    };
    
    // Initial load
    updateCartCount();
    
    // Listen for cart updates
    const handleCartUpdate = (event) => {
      updateCartCount();
    };
    
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    // Cleanup
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (quoteRef.current) {
      const quoteWidth = quoteRef.current.scrollWidth;
      gsap.set(quoteRef.current, { x: 0 });
      const animation = gsap.to(quoteRef.current, {
        x: -quoteWidth / 2,
        duration: 20,
        ease: "none",
        repeat: -1,
      });
      return () => {
        animation.kill();
      };
    }
  }, []);

  const handleMouseEnter = () => {
    clearTimeout(dropdownTimer.current);
    setIsDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    dropdownTimer.current = setTimeout(() => {
      setIsDropdownOpen(false);
    }, 200);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // User dropdown handlers
  const handleUserMouseEnter = () => {
    clearTimeout(userDropdownTimer.current);
    setIsUserDropdownOpen(true);
  };

  const handleUserMouseLeave = () => {
    userDropdownTimer.current = setTimeout(() => {
      setIsUserDropdownOpen(false);
    }, 200);
  };

  // Navigate to auth page
  const handleLoginClick = () => {
    navigate('/auth');
    setIsOpen(false);
  };

  // Handle logout - fast logout without delays
  const handleLogout = () => {
    // Clear user data immediately
    localStorage.removeItem('currentUser');
    setIsLoggedIn(false);
    setUserData({ name: '', email: '' });
    setIsUserDropdownOpen(false);
    
    // Dispatch event to update other components
    window.dispatchEvent(new Event('authChange'));
    
    // Redirect to home page immediately
    navigate('/');
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    if (userData.name) {
      return userData.name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  return (
    <>
      <nav className="w-full top-0 relative z-50">
        {/* Offer Bar */}
        <div className="bg-green-700 text-white py-2 text-center text-sm">
          <p>Free shipping on orders over ₹1000 | Use code WELCOME10 for 10% off</p>
        </div>

        <div className="bg-white/95 backdrop-blur-xl shadow-xl border border-black/5">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between h-16 md:h-20 px-4 sm:px-6">
              {/* Logo with Company Name */}
              <div className="flex items-center">
                <NavLink to="/" className="flex items-center">
                  <img 
                    src="https://z-cdn-media.chatglm.cn/files/aac5adc0-dbaa-484f-8a54-f529d7ddd84e_pasted_image_1764323088435.png?auth_key=1864323137-113e660182c6409fbe00b598cc4f549f-0-7c73826d136133b0db86665508baa83e" 
                    alt="Sri Lakshmi Bhavan Logo" 
                    className="w-16 h-auto md:w-20 mr-2 md:mr-3" 
                  />
                  <span className="text-lg md:text-2xl font-bold text-green-700">Sree Lakshmi Bhavan</span>
                </NavLink>
              </div>

              {/* Desktop Links - Centered */}
              <div className="hidden lg:flex flex-1 justify-center">
                <div className="flex items-center space-x-1 relative">
                  {links.map((link) =>
                    link.name === "SHOP NOW" ? (
                      <div
                        key={link.name}
                        className="relative group"
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                      >
                        <button
                          onClick={toggleDropdown}
                          className="px-3 py-2 text-sm font-medium text-green-700 hover:text- flex items-center gap-1"
                        >
                          {link.name}
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isDropdownOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {/* Dropdown */}
                        {isDropdownOpen && (
                          <div
                            className="absolute left-0 mt-2 w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg z-50 animate-fadeIn p-3 group-hover:block"
                            style={{ display: isDropdownOpen ? "block" : "none" }}
                          >
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                {products.slice(0, 5).map((product) => (
                                  <NavLink
                                    key={product.name}
                                    to={product.path}
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="block px-3 py-2 text-sm text-gray-700 hover:bg- hover:text- rounded-lg transition-all duration-200"
                                  >
                                    {product.name}
                                  </NavLink>
                                ))}
                              </div>
                              <div className="space-y-1">
                                {products.slice(5, 10).map((product) => (
                                  <NavLink
                                    key={product.name}
                                    to={product.path}
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="block px-3 py-2 text-sm text-green-700 hover:bg-green-700/10 hover:text-green-700 rounded-lg transition-all duration-200"
                                  >
                                    {product.name}
                                  </NavLink>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <NavLink
                        key={link.name}
                        to={link.path}
                        className={({ isActive }) =>
                          `px-3 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
                            isActive
                              ? "text-red-500 font-bold"
                              : "text-green-700 hover:text-"
                          }`
                        }
                      >
                        {link.name}
                      </NavLink>
                    )
                  )}
                </div>
              </div>

              {/* Right Icons - Desktop */}
              <div className="hidden lg:flex items-center justify-end space-x-3">
                {/* User Profile/Login */}
                {isLoggedIn ? (
                  <div
                    className="relative"
                    onMouseEnter={handleUserMouseEnter}
                    onMouseLeave={handleUserMouseLeave}
                  >
                    <button className="flex items-center gap-2 p-2 text-gray-600 hover:text-green-700 hover:bg-green-700/10 rounded-full">
                      <div className="w-8 h-8 rounded-full bg-green-700 text-white flex items-center justify-center font-semibold">
                        {getUserInitials()}
                      </div>
                    </button>

                    {/* User Dropdown */}
                    {isUserDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-lg z-50 animate-fadeIn overflow-hidden">
                        <div className="p-4 bg-green-700/5 border-b border-gray-200">
                          <p className="font-semibold text-gray-800">{userData.name}</p>
                          <p className="text-sm text-gray-600 truncate">{userData.email}</p>
                        </div>
                        <div className="p-2">
                          <button
                            onClick={() => {
                              setIsUserDropdownOpen(false);
                              navigate('/dashboard');
                            }}
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-green-700/10 hover:text-green-700 rounded-lg transition-all duration-200"
                          >
                            <User className="w-4 h-4" />
                            My Dashboard
                          </button>
                          <hr className="my-2" />
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                          >
                            <LogOut className="w-4 h-4" />
                            Logout
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <button 
                    onClick={handleLoginClick}
                    className="p-2 text-gray-600 hover:text-green-700 hover:bg-green-700/10 rounded-full"
                  >
                    <User className="w-5 h-5" />
                  </button>
                )}

                {/* Cart icon navigates to CartPage */}
                <button
                  onClick={() => navigate("/cart")}
                  className="p-2 text-gray-600 hover:text-green-700 hover:bg-green-700/10 rounded-full relative"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border border-white px-1">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Mobile Buttons */}
              <div className="flex lg:hidden items-center">
                <button
                  onClick={toggleMenu}
                  className="p-2 text-gray-600 hover:text-green-700 hover:bg-green-700/10 rounded-lg"
                >
                  {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden bg-white border-t">
            <div className="px-4 py-6 space-y-6">
              {/* User Profile Section - Mobile */}
              {isLoggedIn && (
                <div className="p-4 bg-green-700/5 rounded-lg border border-green-700/20">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-green-700 text-white flex items-center justify-center font-semibold text-lg">
                      {getUserInitials()}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{userData.name}</p>
                      <p className="text-sm text-gray-600 truncate">{userData.email}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate('/dashboard');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-white rounded-lg transition"
                    >
                      <User className="w-4 h-4" />
                      My Dashboard
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}

              {/* Mobile Navigation Links */}
              <div className="space-y-4">
                {links.map((link) =>
                  link.name === "SHOP NOW" ? (
                    <div key={link.name} className="space-y-2">
                      <button
                        onClick={toggleDropdown}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-700 hover:text-green-700 bg-gray-50 rounded-lg"
                      >
                        {link.name}
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {/* Mobile Dropdown */}
                      {isDropdownOpen && (
                        <div className="pl-4 space-y-2 mt-2">
                          {products.map((product) => (
                            <NavLink
                              key={product.name}
                              to={product.path}
                              onClick={() => {
                                setIsDropdownOpen(false);
                                setIsOpen(false);
                              }}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-700/10 hover:text-green-700 rounded-lg"
                            >
                              {product.name}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <NavLink
                      key={link.name}
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        `block px-4 py-2 text-sm font-medium rounded-lg ${
                          isActive
                            ? "text-green-700 font-bold bg-green-700/10"
                            : "text-gray-700 hover:text-green-700 hover:bg-gray-50"
                        }`
                      }
                    >
                      {link.name}
                    </NavLink>
                  )
                )}
              </div>

              {/* Mobile Icons */}
              <div className="flex items-center justify-around pt-4 border-t">
                {/* User icon navigates to auth page if not logged in */}
                {!isLoggedIn && (
                  <button 
                    onClick={handleLoginClick}
                    className="flex flex-col items-center justify-center text-gray-600 hover:text-green-700"
                  >
                    <User className="w-6 h-6" />
                    <span className="text-xs mt-1">Login</span>
                  </button>
                )}

                {/* Cart icon navigates to /cart */}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    navigate("/cart");
                  }}
                  className="flex flex-col items-center justify-center text-gray-600 hover:text-green-700 relative"
                >
                  <ShoppingCart className="w-6 h-6" />
                  <span className="text-xs mt-1">Cart</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border border-white px-1">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;