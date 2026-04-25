import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Package,
  User,
  LogOut,
  ShoppingBag,
  Truck,
  Menu,
  X,
  Plus,
  Save,
  X as Close,
  DollarSign,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';

const Dashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const [activeItem, setActiveItem] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    street: '',
    street2: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    phone: ''
  });
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      street2: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  });
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  // Load user data and orders
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/auth');
      return;
    }
    
    const userData = JSON.parse(savedUser);
    setUser(userData);
    loadUserData(userData);
  }, [navigate]);

  // Load user data and orders from API
  const loadUserData = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      // Load user profile from localStorage
      const savedProfile = localStorage.getItem(`userProfile_${userData.email}`);
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
      } else {
        // Set basic profile from user data
        setUserProfile(prev => ({
          ...prev,
          name: userData.name,
          email: userData.email
        }));
      }

      // Load user orders from API
      await loadUserOrders(userData.email);
    } catch (error) {
      console.error('Error loading user data:', error);
      setError('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  // Load user orders from API
  const loadUserOrders = async (userEmail) => {
    try {
      console.log('🔄 Loading orders for user:', userEmail);
      
      const response = await axios.get(`${API_URL}/api/orders/user/${userEmail}`);
      
      if (response.data.success) {
        const ordersData = response.data.data || [];
        console.log('📦 Orders loaded from API:', ordersData);
        
        setOrders(ordersData);
        
        // Also save to localStorage for offline access
        localStorage.setItem(`userOrders_${userEmail}`, JSON.stringify(ordersData));
      } else {
        throw new Error(response.data.message || 'Failed to load orders');
      }
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error('❌ Error loading orders from API:', error);
      
      // Fallback to localStorage if API fails
      try {
        const savedOrders = localStorage.getItem(`userOrders_${userEmail}`);
        if (savedOrders) {
          const parsedOrders = JSON.parse(savedOrders);
          console.log('📦 Using cached orders from localStorage:', parsedOrders);
          setOrders(parsedOrders);
          setError('Using cached data - unable to connect to server');
        } else {
          setError('Failed to load orders. Please check your connection.');
        }
      } catch (cacheError) {
        console.error('Error loading cached orders:', cacheError);
        setError('Failed to load orders');
      }
    }
  };

  // Refresh orders manually
  const handleRefreshOrders = async () => {
    if (!user) return;
    
    try {
      setRefreshing(true);
      setError(null);
      await loadUserOrders(user.email);
    } catch (error) {
      console.error('Error refreshing orders:', error);
      setError('Failed to refresh orders');
    } finally {
      setRefreshing(false);
    }
  };

  // Poll for updates every 10 seconds
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      handleRefreshOrders();
    }, 10000);

    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    onLogout();
    navigate('/');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleAddressInputChange = (e) => {
    const { name, value } = e.target;
    setNewAddress(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    
    const updatedProfile = {
      ...userProfile,
      address: newAddress
    };
    
    setUserProfile(updatedProfile);
    localStorage.setItem(`userProfile_${user.email}`, JSON.stringify(updatedProfile));
    
    setNewAddress({
      street: '',
      street2: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      phone: ''
    });
    setShowAddAddressForm(false);
  };

  const handleCancelAddAddress = () => {
    setNewAddress({
      street: '',
      street2: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      phone: ''
    });
    setShowAddAddressForm(false);
  };

  // Navigation items
  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Home },
    { id: 'orders', name: 'My Orders', icon: Package },
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'shipping', name: 'Shipping Address', icon: Truck }
  ];

  // Status badge component
  const StatusBadge = ({ status }) => {
    const getStatusStyles = (status) => {
      switch (status) {
        case 'Processing':
          return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
        case 'Shipped':
          return 'bg-blue-100 text-blue-800 border border-blue-200';
        case 'Delivered':
          return 'bg-green-100 text-green-800 border border-green-200';
        case 'Paid':
          return 'bg-indigo-100 text-indigo-800 border border-indigo-200';
        case 'Cancelled':
          return 'bg-red-100 text-red-800 border border-red-200';
        default:
          return 'bg-gray-100 text-gray-800 border border-gray-200';
      }
    };

    const getStatusText = (status) => {
      switch (status) {
        case 'Processing':
          return '🔄 Processing';
        case 'Shipped':
          return '🚚 Shipped';
        case 'Delivered':
          return '✅ Delivered';
        case 'Paid':
          return '💰 Paid';
        case 'Cancelled':
          return '❌ Cancelled';
        default:
          return status;
      }
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusStyles(status)}`}>
        {getStatusText(status)}
      </span>
    );
  };

  // Stats data
  const stats = [
    { 
      title: 'Total Orders', 
      value: orders.length, 
      icon: Package, 
      color: 'bg-indigo-500',
      description: 'All your orders'
    },
    { 
      title: 'Processing', 
      value: orders.filter(o => o.status === 'Processing').length, 
      icon: RefreshCw, 
      color: 'bg-yellow-500',
      description: 'Orders being processed'
    },
    { 
      title: 'Shipped', 
      value: orders.filter(o => o.status === 'Shipped').length, 
      icon: Truck, 
      color: 'bg-blue-500',
      description: 'Orders in transit'
    },
    { 
      title: 'Delivered', 
      value: orders.filter(o => o.status === 'Delivered').length, 
      icon: Package, 
      color: 'bg-green-500',
      description: 'Completed orders'
    },
    { 
      title: 'Total Spent', 
      value: `₹${orders.reduce((sum, order) => sum + (order.total || 0), 0).toLocaleString('en-IN')}`, 
      icon: DollarSign, 
      color: 'bg-purple-500',
      description: 'Total amount spent'
    }
  ];

  // Recent orders
  const recentOrders = orders.slice(0, 5);

  // Render the main content based on active item
  const renderMainContent = () => {
    switch (activeItem) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Header with Refresh Button */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Dashboard Overview</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Welcome back, {user?.name || 'User'}! Here's your order summary.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="hidden sm:inline">Auto-refresh Active</span>
                </div>
                <button
                  onClick={handleRefreshOrders}
                  disabled={refreshing}
                  className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-yellow-800">{error}</p>
                </div>
              </div>
            )}

            {/* Last Update Time */}
            <div className="text-xs text-gray-500 flex items-center gap-2">
              <RefreshCw className="w-3 h-3" />
              Last updated: {lastUpdate.toLocaleTimeString()}
            </div>

            {/* Loading State */}
            {loading && !refreshing && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading your orders...</p>
              </div>
            )}

            {/* Stats Cards - Responsive Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white rounded-lg sm:rounded-xl shadow p-3 sm:p-4 border border-gray-200 hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
                      <p className="text-lg sm:text-xl font-bold text-gray-900 mb-1 sm:mb-2">{stat.value}</p>
                      <p className="text-xs text-gray-400 hidden sm:block">{stat.description}</p>
                    </div>
                    <div className={`p-2 sm:p-3 rounded-lg ${stat.color} text-white ml-2 sm:ml-4 flex-shrink-0`}>
                      <stat.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg sm:rounded-xl shadow p-4 sm:p-6 border border-gray-200">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
                  <p className="text-sm text-gray-600 mt-1 hidden sm:block">Your most recent order activities</p>
                </div>
                {orders.length > 0 && (
                  <button
                    onClick={() => setActiveItem('orders')}
                    className="mt-2 sm:mt-0 px-3 sm:px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition"
                  >
                    View All
                  </button>
                )}
              </div>

              {recentOrders.length === 0 ? (
                <div className="text-center py-6 sm:py-8">
                  <ShoppingBag className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-400 mb-3 sm:mb-4" />
                  <h4 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No orders yet</h4>
                  <p className="text-gray-500 max-w-md mx-auto mb-4 sm:mb-6 text-sm sm:text-base">
                    You haven't placed any orders yet. Start shopping to see your orders here.
                  </p>
                  <button
                    onClick={() => navigate('/')}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium text-sm sm:text-base"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Date</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Items</th>
                        <th className="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50 transition">
                          <td className="px-3 sm:px-4 py-3 sm:py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-indigo-600">{order.id}</div>
                            <div className="text-xs text-gray-500 sm:hidden mt-1">{order.date}</div>
                          </td>
                          <td className="px-3 sm:px-4 py-3 sm:py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                            {order.date}
                          </td>
                          <td className="px-3 sm:px-4 py-3 sm:py-4 whitespace-nowrap">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="px-3 sm:px-4 py-3 sm:py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                            {order.products?.length || 0} items
                          </td>
                          <td className="px-3 sm:px-4 py-3 sm:py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ₹{(order.total || 0).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            {orders.length > 0 && (
              <div className="bg-white rounded-lg sm:rounded-xl shadow p-4 sm:p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <button
                    onClick={() => setActiveItem('orders')}
                    className="p-3 sm:p-4 text-left border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition"
                  >
                    <Package className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600 mb-2" />
                    <div className="font-medium text-gray-900 text-sm sm:text-base">View All Orders</div>
                    <div className="text-xs sm:text-sm text-gray-500">See complete order history</div>
                  </button>
                  
                  <button
                    onClick={() => navigate('/')}
                    className="p-3 sm:p-4 text-left border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition"
                  >
                    <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 mb-2" />
                    <div className="font-medium text-gray-900 text-sm sm:text-base">Continue Shopping</div>
                    <div className="text-xs sm:text-sm text-gray-500">Browse more products</div>
                  </button>
                  
                  <button
                    onClick={() => setActiveItem('profile')}
                    className="p-3 sm:p-4 text-left border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition"
                  >
                    <User className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 mb-2" />
                    <div className="font-medium text-gray-900 text-sm sm:text-base">Update Profile</div>
                    <div className="text-xs sm:text-sm text-gray-500">Manage your information</div>
                  </button>
                  
                  <button
                    onClick={() => setActiveItem('shipping')}
                    className="p-3 sm:p-4 text-left border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition"
                  >
                    <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 mb-2" />
                    <div className="font-medium text-gray-900 text-sm sm:text-base">Shipping Address</div>
                    <div className="text-xs sm:text-sm text-gray-500">Update delivery address</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        );

      case 'orders':
        return <OrdersPage />;

      case 'profile':
        return <ProfilePage />;

      case 'shipping':
        return <ShippingAddressPage 
          showAddAddressForm={showAddAddressForm}
          setShowAddAddressForm={setShowAddAddressForm}
          newAddress={newAddress}
          handleAddressInputChange={handleAddressInputChange}
          handleAddAddress={handleAddAddress}
          handleCancelAddAddress={handleCancelAddAddress}
        />;

      default:
        return <div>Page not found</div>;
    }
  };

  // Orders Page Component
  const OrdersPage = () => {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">My Orders</h2>
            <p className="text-sm text-gray-600 mt-1">Manage and track your orders</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="hidden sm:inline">Live Updates</span>
            </div>
            <button
              onClick={handleRefreshOrders}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {loading && !refreshing && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading your orders...</p>
          </div>
        )}

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-yellow-800">{error}</p>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg sm:rounded-xl shadow p-6 sm:p-8 text-center border border-gray-200">
            <ShoppingBag className="w-12 h-12 sm:w-16 sm:h-16 mx-auto text-gray-400 mb-3 sm:mb-4" />
            <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">No orders yet</h3>
            <p className="text-gray-500 max-w-md mx-auto mb-4 sm:mb-6 text-sm sm:text-base">
              You haven't placed any orders yet. Start shopping to see your orders here.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium text-sm sm:text-base"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            {/* Orders Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                <div className="text-xs sm:text-sm font-medium text-blue-800">Total Orders</div>
                <div className="text-lg sm:text-2xl font-bold text-blue-900">{orders.length}</div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4">
                <div className="text-xs sm:text-sm font-medium text-yellow-800">Active Orders</div>
                <div className="text-lg sm:text-2xl font-bold text-yellow-900">
                  {orders.filter(o => o.status === 'Processing' || o.status === 'Shipped').length}
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                <div className="text-xs sm:text-sm font-medium text-green-800">Delivered</div>
                <div className="text-lg sm:text-2xl font-bold text-green-900">
                  {orders.filter(o => o.status === 'Delivered').length}
                </div>
              </div>
            </div>

            {/* Orders List */}
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg sm:rounded-xl shadow overflow-hidden border border-gray-200 hover:shadow-md transition">
                {/* Order Header */}
                <div className="px-3 sm:px-4 py-3 sm:py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:justify-between sm:items-center bg-gray-50">
                  <div className="mb-2 sm:mb-0">
                    <h3 className="font-semibold text-gray-800 text-base sm:text-lg">{order.id}</h3>
                    <p className="text-xs sm:text-sm text-gray-500">{order.date}</p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <StatusBadge status={order.status} />
                    <div className="text-base sm:text-lg font-bold text-gray-800">
                      ₹{(order.total || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Order Products */}
                <div className="p-3 sm:p-4">
                  <div className="grid grid-cols-1 gap-3 sm:gap-4">
                    {(order.products || []).map((product) => (
                      <div key={product.id} className="flex border border-gray-200 rounded-lg p-3 sm:p-4 hover:bg-gray-50 transition">
                        <img
                          src={product.image || `https://picsum.photos/seed/${product.id}/80/80.jpg`}
                          alt={product.name}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg flex-shrink-0"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `https://picsum.photos/seed/${product.id}/80/80.jpg`;
                          }}
                        />
                        <div className="ml-3 sm:ml-4 flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">{product.name || 'Product'}</h4>
                          <p className="text-xs sm:text-sm text-gray-500">{product.category || 'General'}</p>
                          <div className="flex justify-between items-center mt-1 sm:mt-2">
                            <span className="text-xs sm:text-sm text-gray-500">Qty: {product.quantity || 1}</span>
                            <span className="font-medium text-gray-900 text-sm sm:text-base">
                              ₹{(product.price || 0).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Footer */}
                <div className="px-3 sm:px-4 py-3 sm:py-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row sm:justify-between sm:items-center">
                  <div className="text-xs sm:text-sm text-gray-500 mb-2 sm:mb-0">
                    {(order.products || []).length} items • {order.paymentMethod || 'Online Payment'}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm text-gray-500">Order Total:</span>
                    <span className="text-base sm:text-lg font-bold text-gray-800">
                      ₹{(order.total || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Profile Page Component
  const ProfilePage = () => (
    <div className="bg-white rounded-lg sm:rounded-xl shadow p-4 sm:p-6 border border-gray-200">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Profile Information</h2>
      <div className="space-y-4 sm:space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 sm:mb-4">Personal Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm sm:text-base">
                {userProfile?.name || user?.name || 'Not provided'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <div className="p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm sm:text-base">
                {userProfile?.email || user?.email || 'Not provided'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
              <div className="p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm sm:text-base">
                {userProfile?.phone || 'Not provided'}
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 sm:mb-4">Order Statistics</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="text-center p-3 sm:p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <div className="text-lg sm:text-2xl font-bold text-indigo-900">{orders.length}</div>
              <div className="text-xs sm:text-sm text-indigo-700">Total Orders</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-lg sm:text-2xl font-bold text-yellow-900">
                {orders.filter(o => o.status === 'Processing').length}
              </div>
              <div className="text-xs sm:text-sm text-yellow-700">Processing</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-lg sm:text-2xl font-bold text-blue-900">
                {orders.filter(o => o.status === 'Shipped').length}
              </div>
              <div className="text-xs sm:text-sm text-blue-700">Shipped</div>
            </div>
            <div className="text-center p-3 sm:p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-lg sm:text-2xl font-bold text-green-900">
                {orders.filter(o => o.status === 'Delivered').length}
              </div>
              <div className="text-xs sm:text-sm text-green-700">Delivered</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Shipping Address Page Component
  const ShippingAddressPage = ({ 
    showAddAddressForm, 
    setShowAddAddressForm, 
    newAddress, 
    handleAddressInputChange, 
    handleAddAddress, 
    handleCancelAddAddress 
  }) => (
    <div className="bg-white rounded-lg sm:rounded-xl shadow p-4 sm:p-6 border border-gray-200">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Shipping Addresses</h2>
      
      <div className="space-y-4">
        {userProfile?.address?.street ? (
          <div className="p-3 sm:p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
              <div className="mb-2 sm:mb-0">
                <h3 className="font-medium text-gray-900">Default Address</h3>
                <p className="text-sm text-gray-600 mt-2">{userProfile.address.street}</p>
                {userProfile.address.street2 && <p className="text-sm text-gray-600">{userProfile.address.street2}</p>}
                <p className="text-sm text-gray-600">{userProfile.address.city}, {userProfile.address.state} {userProfile.address.zipCode}</p>
                <p className="text-sm text-gray-600">{userProfile.address.country}</p>
                <p className="text-sm text-gray-600 mt-2">Phone: {userProfile.phone}</p>
              </div>
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full mt-2 sm:mt-0">
                Default
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 text-center border-2 border-dashed border-gray-300 rounded-lg">
            <Truck className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-gray-400 mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No address saved</h3>
            <p className="text-gray-500 mb-4 text-sm sm:text-base">Add your shipping address for faster checkout</p>
          </div>
        )}
        
        {showAddAddressForm ? (
          <div className="mt-4 sm:mt-6 p-3 sm:p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h3 className="text-lg font-medium text-gray-900 mb-3 sm:mb-4">Add New Address</h3>
            <form onSubmit={handleAddAddress}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    name="street"
                    value={newAddress.street}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apartment, suite, etc. (optional)</label>
                  <input
                    type="text"
                    name="street2"
                    value={newAddress.street2}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={newAddress.city}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    value={newAddress.state}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={newAddress.zipCode}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={newAddress.country}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={newAddress.phone}
                    onChange={handleAddressInputChange}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm sm:text-base"
                    required
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 mt-4 sm:mt-6">
                <button
                  type="button"
                  onClick={handleCancelAddAddress}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 flex items-center justify-center text-sm sm:text-base"
                >
                  <Close className="w-4 h-4 mr-1" />
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center justify-center text-sm sm:text-base"
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save Address
                </button>
              </div>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setShowAddAddressForm(true)}
            className="flex items-center text-indigo-600 font-medium hover:text-indigo-800 transition text-sm sm:text-base"
          >
            <Plus className="w-4 h-4 mr-1" />
            {userProfile?.address?.street ? 'Update Address' : 'Add Address'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Mobile Responsive */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col border-r border-gray-200`}>
        {/* Logo */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <div className="flex items-center">
            <ShoppingBag className="h-6 w-6 sm:h-8 sm:w-8 text-indigo-600" />
            <span className="ml-2 text-lg sm:text-xl font-bold text-gray-800">Saree Store</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveItem(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-3 py-2 sm:px-4 sm:py-3 text-sm font-medium rounded-lg transition-colors ${
                activeItem === item.id
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : 'text-gray-700 hover:bg-gray-100 border border-transparent'
              }`}
            >
              <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="ml-2 sm:ml-3">{item.name}</span>
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 sm:p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 sm:px-4 sm:py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg border border-transparent hover:border-gray-300 transition"
          >
            <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="ml-2 sm:ml-3">Logout</span>
          </button>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Bar - Mobile Responsive */}
        <header className="bg-white shadow-sm z-10 border-b border-gray-200">
          <div className="flex items-center justify-between px-3 sm:px-4 lg:px-6 py-3">
            <div className="flex items-center">
              <button
                onClick={toggleSidebar}
                className="text-gray-500 hover:text-gray-700 focus:outline-none lg:hidden mr-3"
              >
                <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800 truncate">
                {activeItem === 'dashboard' ? 'Dashboard' : 
                 activeItem === 'orders' ? 'My Orders' : 
                 activeItem === 'profile' ? 'Profile' : 
                 activeItem === 'shipping' ? 'Shipping Address' : 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="hidden sm:flex items-center space-x-2 text-xs sm:text-sm text-gray-500">
                <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Auto-refresh</span>
              </div>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <User className="h-3 w-3 sm:h-4 sm:w-4 text-indigo-600" />
                </div>
                <div className="hidden sm:block text-left min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || ''}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
          {renderMainContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;