import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Search, Loader } from 'lucide-react';
import axios from 'axios';

// ✅ USE ENVIRONMENT VARIABLE
const API_URL = `${import.meta.env.VITE_BACKEND_URL}/adminusers`;

// Admin User List Page
const AdminUserListPage = ({ user }) => {
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);

  // ✅ Get auth token from adminProfile (not currentUser)
  const getAuthToken = () => {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile') || '{}');
    return adminProfile.token || '';
  };

  // Fetch all users on component mount
  useEffect(() => {
    fetchAllUsers();
    fetchUserStats();
  }, []);

  // Fetch all users from backend
  const fetchAllUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = getAuthToken();
      
      console.log('Fetching users with token:', token ? 'Token exists' : 'No token');
      
      const response = await axios.get(`${API_URL}/all`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Fetched users:', response.data);
      
      if (response.data.success) {
        setAllUsers(response.data.data);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch users';
      setError(errorMsg);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user statistics
  const fetchUserStats = async () => {
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Handle search
  const handleSearch = async (term) => {
    if (!term.trim()) {
      fetchAllUsers();
      return;
    }

    setLoading(true);
    setError('');
    try {
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/search?searchTerm=${term}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data.success) {
        setAllUsers(response.data.data);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to search users';
      setError(errorMsg);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) {
        handleSearch(searchTerm);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Handle back to dashboard
  const handleBackToDashboard = () => {
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button - Responsive */}
        <button 
          onClick={handleBackToDashboard}
          className="flex items-center gap-2 mb-6 text-gray-600 hover:text-gray-900 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">Back to Dashboard</span>
          <span className="sm:hidden">Back</span>
        </button>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div className="mb-4 sm:mb-0">
              <h2 className="text-2xl font-bold" style={{color: '#15803d'}}>User Management</h2>
              <p className="text-gray-600 mt-1">
                Total Registered Users: {stats?.totalUsers || allUsers.length}
              </p>
              {stats && (
                <div className="flex flex-wrap gap-2 sm:gap-4 mt-2 text-sm">
                  <span className="text-gray-600">
                    Admin Users: <strong>{stats.adminUsers}</strong>
                  </span>
                  <span className="text-gray-600">
                    Regular Users: <strong>{stats.regularUsers}</strong>
                  </span>
                  <span className="text-gray-600">
                    Recent (7 days): <strong>{stats.recentUsers}</strong>
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 bg-red-50 px-4 py-2 rounded-lg">
              <User className="w-5 h-5" style={{color: '#15803d'}} />
              <span className="font-semibold" style={{color: '#15803d'}}>Admin Panel</span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {/* Search Bar */}
          <div className="mb-6 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-900 focus:border-transparent outline-none"
            />
            {loading && (
              <Loader className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 animate-spin" />
            )}
          </div>

          {/* Loading State */}
          {loading && allUsers.length === 0 ? (
            <div className="text-center py-8">
              <Loader className="w-8 h-8 animate-spin mx-auto text-red-900" />
              <p className="text-gray-500 mt-2">Loading users...</p>
            </div>
          ) : (
            <>
              {/* Users Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2" style={{borderColor: '#15803d'}}>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Profile</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map((u) => (
                      <tr key={u._id} className="border-b hover:bg-gray-50 transition">
                        <td className="py-4 px-4">
                          <img 
                            src={`https://picsum.photos/seed/${u.email}/50/50.jpg`}
                            alt={u.name}
                            className="w-12 h-12 rounded-full border-2 border-red-900"
                          />
                        </td>
                        <td className="py-4 px-4 font-medium">{u.name}</td>
                        <td className="py-4 px-4 text-gray-600">{u.email}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            u.role === 'admin' 
                              ? 'bg-red-100 text-red-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* No Results */}
              {allUsers.length === 0 && !loading && (
                <div className="text-center py-8 text-gray-500">
                  {searchTerm 
                    ? 'No users found matching your search' 
                    : 'No users found'}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUserListPage;