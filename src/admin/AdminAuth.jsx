import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import axios from 'axios';

// ✅ USE ENVIRONMENT VARIABLE
const API_URL = `${import.meta.env.VITE_BACKEND_URL}/auth`;

const AdminAuth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    // Check if admin is already logged in
    const adminProfile = localStorage.getItem('adminProfile');
    if (adminProfile) {
      navigate('/admin');
    }
  }, [navigate]);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    
    if (!formData.email.trim()) {
      setError('Please enter your email address');
      setLoading(false);
      return;
    }
    
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    if (!formData.password.trim()) {
      setError('Please enter your password');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (isLogin) {
      // ============ LOGIN ============
      try {
        console.log('Admin attempting login...');
        
        const response = await axios.post(`${API_URL}/login`, {
          email: formData.email,
          password: formData.password
        });

        console.log('Admin login response:', response.data);

        if (response.data.success) {
          const userData = response.data.data;
          
          // Check if user is admin
          if (userData.role !== 'admin') {
            setError('Access denied. Admin privileges required.');
            setLoading(false);
            return;
          }
          
          // ✅ Store admin profile with token
          localStorage.setItem('adminProfile', JSON.stringify(userData));
          
          alert('Admin login successful!');
          navigate('/admin');
        }
      } catch (err) {
        console.error('Admin login error:', err);
        const errorMsg = err.response?.data?.message || 'Login failed';
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    } else {
      // ============ REGISTRATION ============
      if (!formData.name.trim()) {
        setError('Please enter your full name');
        setLoading(false);
        return;
      }

      if (!formData.confirmPassword.trim()) {
        setError('Please confirm your password');
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match!');
        setLoading(false);
        return;
      }
      
      try {
        console.log('Admin attempting registration...');
        
        const response = await axios.post(`${API_URL}/register-admin`, {
          name: formData.name,
          email: formData.email,
          password: formData.password
        });

        console.log('Admin register response:', response.data);

        if (response.data.success) {
          alert('Admin account created successfully! You can now login with your credentials.');
          setIsLogin(true);
          setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
          });
        }
      } catch (err) {
        console.error('Admin registration error:', err);
        const errorMsg = err.response?.data?.message || 'Registration failed';
        setError(errorMsg);
      } finally {
        setLoading(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-red-700 flex items-center justify-center p-4" style={{background: 'linear-gradient(to bottom right, #15803d, #9f3535, #15803d)'}}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {isLogin ? 'Admin Login' : 'Admin Registration'}
            </h1>
            <p className="text-gray-600">
              {isLogin ? 'Sign in to admin panel' : 'Create admin account'}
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
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-900 focus:border-transparent outline-none transition"
                    placeholder="Enter your name"
                    required={!isLogin}
                    disabled={loading}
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
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-900 focus:border-transparent outline-none transition"
                  placeholder="Enter your email"
                  required
                  disabled={loading}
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
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-900 focus:border-transparent outline-none transition"
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={loading}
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
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-900 focus:border-transparent outline-none transition"
                    placeholder="Confirm your password"
                    required={!isLogin}
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full text-white py-3 rounded-lg font-semibold transform hover:scale-105 transition duration-200 shadow-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{background: '#15803d'}}
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Don't have an admin account? " : 'Already have an admin account? '}
              <button
                onClick={toggleMode}
                className="font-semibold"
                style={{color: '#15803d'}}
                disabled={loading}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>

          <div className="mt-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center justify-center gap-2 w-full py-2 text-gray-600 hover:text-gray-900 transition"
              disabled={loading}
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;