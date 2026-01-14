import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ShoppingBag, Package, ArrowLeft, Home } from 'lucide-react';
import axios from 'axios'; // ✅ ADDED AXIOS IMPORT
import Dashboard from './Dashboard';

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/auth`;

// Header component with clickable profile
const Header = ({ isLoggedIn, user, onProfileClick }) => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <h1 className="text-xl font-bold" style={{ color: '#15803d' }}>Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <button
              onClick={onProfileClick}
              className="flex items-center gap-3 hover:opacity-80 transition"
            >
              <span className="text-gray-700">Welcome, {user.name}</span>
              <img
                src={`https://picsum.photos/seed/${user.email}/40/40.jpg`}
                alt="Profile"
                className="w-10 h-10 rounded-full border-2 border-green-700 cursor-pointer hover:scale-105 transition"
              />
            </button>
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
              <User className="w-6 h-6 text-gray-600" />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// Orders/Profile Page
const OrdersPage = ({ user, onBack }) => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // Load orders - using in-memory state instead of localStorage
    const sampleOrders = [
      {
        id: 1,
        orderNumber: 'ORD-001',
        date: '2024-01-15',
        status: 'Delivered',
        products: [
          { id: 101, name: 'Premium Headphones', price: 89.99, image: 'headphones' },
          { id: 102, name: 'Wireless Mouse', price: 29.99, image: 'mouse' }
        ]
      },
      {
        id: 2,
        orderNumber: 'ORD-002',
        date: '2024-01-20',
        status: 'Processing',
        products: [
          { id: 103, name: 'USB-C Hub', price: 49.99, image: 'hub' },
          { id: 104, name: 'Laptop Stand', price: 39.99, image: 'stand' },
          { id: 105, name: 'Webcam HD', price: 59.99, image: 'webcam' }
        ]
      },
      {
        id: 3,
        orderNumber: 'ORD-003',
        date: '2024-01-25',
        status: 'Shipped',
        products: [
          { id: 106, name: 'Mechanical Keyboard', price: 129.99, image: 'keyboard' },
          { id: 107, name: 'Monitor Light Bar', price: 79.99, image: 'light' }
        ]
      }
    ];
    setOrders(sampleOrders);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 mb-6 text-gray-600 hover:text-gray-900 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <img
              src={`https://picsum.photos/seed/${user.email}/80/80.jpg`}
              alt="Profile"
              className="w-20 h-20 rounded-full border-4 border-green-700"
            />
            <div className="flex-1">
              <h2 className="text-2xl font-bold" style={{ color: '#15803d' }}>{user.name}</h2>
              <p className="text-gray-600">{user.email}</p>
              <p className="text-sm text-gray-500 mt-1">Member since: {new Date().toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold" style={{ color: '#15803d' }}>{orders.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Package className="w-6 h-6" style={{ color: '#15803d' }} />
            Your Orders
          </h3>

          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders found</p>
          ) : (
            <div className="space-y-6">
              {orders.map(order => (
                <div key={order.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-sm text-gray-500">{new Date(order.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                      }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {order.products.map(product => (
                      <div key={product.id} className="border rounded-lg p-3 hover:shadow-md transition">
                        <img
                          src={`https://picsum.photos/seed/${product.image}/200/150.jpg`}
                          alt={product.name}
                          className="w-full h-32 object-cover rounded"
                        />
                        <h4 className="font-semibold mt-2 text-sm">{product.name}</h4>
                        <p className="text-lg font-bold" style={{ color: '#15803d' }}>${product.price}</p>
                      </div>
                    ))}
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

// Main Auth Page Component
export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('auth');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
      setCurrentPage('dashboard');
    }
  }, []);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    setError('');

    if (!formData.email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    if (!formData.password.trim()) {
      setError('Please enter your password');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (isLogin) {
      // ============ LOGIN ============
      try {
        console.log('Attempting login...');

        const response = await axios.post(`${API_URL}/login`, {
          email: formData.email,
          password: formData.password
        });

        console.log('Login response:', response.data);

        if (response.data.success) {
          const userData = response.data.data;

          console.log('User data with token:', userData);

          // ✅ Save to localStorage with TOKEN
          localStorage.setItem('currentUser', JSON.stringify(userData));

          setCurrentUser(userData);
          setIsLoggedIn(true);
          alert('Login successful!');
          setCurrentPage('dashboard');
        }
      } catch (err) {
        console.error('Login error:', err);
        const errorMsg = err.response?.data?.message || 'Login failed';
        setError(errorMsg);
      }
    } else {
      // ============ REGISTER ============
      if (!formData.name.trim()) {
        setError('Please enter your full name');
        return;
      }

      if (!formData.confirmPassword.trim()) {
        setError('Please confirm your password');
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match!');
        return;
      }

      try {
        console.log('Attempting registration...');

        const response = await axios.post(`${API_URL}/register-user`, {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });

        console.log('Register response:', response.data);

        if (response.data.success) {
          alert('Account created successfully! Please login with your new credentials.');
          setIsLogin(true);
          setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
          });
        }
      } catch (err) {
        console.error('Registration error:', err);
        const errorMsg = err.response?.data?.message || 'Registration failed';
        setError(errorMsg);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentPage('auth');
  };

  const handleProfileClick = () => {
    setCurrentPage('orders');
  };

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
  };

  if (currentPage === 'orders' && isLoggedIn && currentUser) {
    return (
      <OrdersPage
        user={currentUser}
        onBack={handleBackToDashboard}
      />
    );
  }

  if (currentPage === 'dashboard' && isLoggedIn && currentUser) {
    return (
      <Dashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-700 via-green-600 to-green-700 flex items-center justify-center p-4" style={{ background: 'linear-gradient(to bottom right, #15803d, #16a34a, #15803d)' }}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-gray-600">
              {isLogin ? 'Sign in to your account' : 'Sign up to get started'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded animate-pulse">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-700 focus:border-transparent outline-none transition"
                    placeholder="Enter your name"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-700 focus:border-transparent outline-none transition"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-700 focus:border-transparent outline-none transition"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-700 focus:border-transparent outline-none transition"
                    placeholder="Confirm your password"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="w-4 h-4 border-gray-300 rounded focus:ring-green-700"
                    style={{ accentColor: '#15803d' }}
                  />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-sm font-medium"
                  style={{ color: '#15803d' }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              onClick={handleSubmit}
              className="w-full text-white py-3 rounded-lg font-semibold transform hover:scale-105 transition duration-200 shadow-lg hover:opacity-90"
              style={{ background: '#15803d' }}
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={toggleMode}
                className="font-semibold"
                style={{ color: '#15803d' }}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>

          
        </div>
      </div>
    </div>
  );
}