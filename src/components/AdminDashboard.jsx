// AdminDashboard.js
import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllProducts } from "../redux/slices/productSlice";
import { fetchOrders } from "../redux/slices/orderSlice";
import { fetchAllUsers } from "../redux/slices/usersSlice";
import { fetchRevenue, setRevenuePeriod } from "../redux/slices/revenueSlice";
import AdminBanner from "../admin/AdminBanner";
import AdminBestSelling from "../admin/AdminBestSelling";
import AdminExperience from "../admin/AdminExperience";
import AdminProduct from "../admin/AdminProduct";
import AdminOrders from "../admin/AdminOrders";
import AdminUsers from "../admin/AdminUsers";
import AdminProfile from "../admin/AdminProfile";
// import AdminOffers from "../admin/Adminoffers";
import AdminMenu from "../admin/AdminMenu";
const AdminDashboard = () => {
const navigate = useNavigate();
const location = useLocation();
const dispatch = useDispatch();
const [showLogoutModal, setShowLogoutModal] = useState(false);
const [profileData, setProfileData] = useState({
firstName: "John",
lastName: "Doe",
email: "admin@example.com",
phone: "+91 1234567890",
role: "Super Admin"
});

// Get data from Redux store
const { products } = useSelector((state) => state.products);
const { orders } = useSelector((state) => state.orders);
const { users } = useSelector((state) => state.users);
const { revenue, revenuePeriod } = useSelector((state) => state.revenue);

// Check if admin is logged in
useEffect(() => {
const adminProfile = localStorage.getItem("adminProfile");
if (!adminProfile) {
navigate("/admin/auth");
return;
}

try {
const parsedProfile = JSON.parse(adminProfile);
setProfileData(parsedProfile);
} catch (error) {
console.error("Error loading profile data from localStorage:", error);
navigate("/admin/auth");
}
}, [navigate]);

// Load profile data from localStorage on component mount
useEffect(() => {
try {
const storedProfile = localStorage.getItem("adminProfile");
if (storedProfile) {
const parsedProfile = JSON.parse(storedProfile);
setProfileData(parsedProfile);
}
} catch (error) {
console.error("Error loading profile data from localStorage:", error);
}
}, []);

// Update profile data when it changes in localStorage
useEffect(() => {
const handleStorageChange = () => {
try {
const storedProfile = localStorage.getItem("adminProfile");
if (storedProfile) {
const parsedProfile = JSON.parse(storedProfile);
setProfileData(parsedProfile);
}
} catch (error) {
console.error("Error loading profile data from localStorage:", error);
}
};

window.addEventListener('storage', handleStorageChange);
return () => window.removeEventListener('storage', handleStorageChange);
}, []);

// Fetch dashboard data
useEffect(() => {
dispatch(fetchAllProducts());
dispatch(fetchOrders());
dispatch(fetchAllUsers());
dispatch(fetchRevenue(revenuePeriod));
}, [dispatch, revenuePeriod]);

const handleLogout = () => {
console.log("Logging out...");
localStorage.removeItem("adminProfile");
navigate("/admin/auth");
};

// Check if a route is active
const isActive = (path) => {
return location.pathname === path;
};

return (
<div className="flex h-screen bg-gray-100">
{/* Sidebar */}
<div className="w-64 bg-white h-screen shadow-md hidden md:block">
<div className="p-6">
<h2 className="text-2xl font-bold text-gray-800">Admin Panel</h2>
</div>
<nav className="mt-6">
<Link
to="/admin"
className={`flex items-center w-full px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
</svg>
Dashboard
</Link>
<Link
to="/admin/banner"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/banner") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd"></path>
</svg>
Manage Banners
</Link>
<Link
to="/admin/experience"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/experience") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"></path>
</svg>
Manage Experiences
</Link>
<Link
to="/admin/bestselling"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/bestselling") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
</svg>
Best Selling
</Link>
{/* <Link
to="/admin/offers"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/offers") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
{/* <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" clipRule="evenodd"></path>
</svg>
Manage Offers */}
 <Link
    to="/admin/menu"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/product") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"></path>
</svg>
 Manage Menu
    </Link>
<Link
to="/admin/product"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/product") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14,6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"></path>
</svg>
Add New Product
</Link>
<Link
to="/admin/orders"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/orders") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14,6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"></path>
</svg>
Order List
</Link>
<Link
to="/admin/users"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/users") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"></path>
</svg>
User List
</Link>
<Link
to="/admin/profile"
className={`flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition ${
isActive("/admin/profile") ? "bg-gray-100 border-r-4 border-blue-500" : ""
}`}
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
</svg>
Profile
</Link>
<button
onClick={() => setShowLogoutModal(true)}
className="flex items-center w-full px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-700 transition"
>
<svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd"></path>
</svg>
Logout
</button>
</nav>
</div>

{/* Mobile Navigation */}
<div className="md:hidden fixed bottom-0 left-0 right-0 bg-white shadow-lg z-10">
<div className="flex justify-around py-2">
<Link
to="/admin"
className={`flex flex-col items-center px-4 py-2 text-xs ${
isActive("/admin") ? "text-blue-600" : "text-gray-600"
}`}
>
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
<path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
</svg>
<span>Dashboard</span>
</Link>
<Link
to="/admin/orders"
className={`flex flex-col items-center px-4 py-2 text-xs ${
isActive("/admin/orders") ? "text-blue-600" : "text-gray-600"
}`}
>
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
<path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14,6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"></path>
</svg>
<span>Orders</span>
</Link>
<Link
to="/admin/product"
className={`flex flex-col items-center px-4 py-2 text-xs ${
isActive("/admin/product") ? "text-blue-600" : "text-gray-600"
}`}
>
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
<path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14,6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"></path>
</svg>
<span>Products</span>
</Link>
<Link
to="/admin/profile"
className={`flex flex-col items-center px-4 py-2 text-xs ${
isActive("/admin/profile") ? "text-blue-600" : "text-gray-600"
}`}
>
<svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
</svg>
<span>Profile</span>
</Link>
</div>
</div>

{/* Main Content */}
<div className="flex-1 overflow-auto pb-16 md:pb-0">
<div className="p-4 md:p-6 max-w-7xl mx-auto">
<Routes>
<Route path="/" element={<DashboardHome profileData={profileData} />} />
<Route path="/banner" element={<AdminBanner />} />
<Route path="/experience" element={<AdminExperience />} />
<Route path="/bestselling" element={<AdminBestSelling />} />
{/* <Route path="/offers" element={<AdminOffers />} /> */}
<Route path="/menu" element={<AdminMenu />} />
<Route path="/product" element={<AdminProduct />} />
<Route path="/orders" element={<AdminOrders />} />
<Route path="/users" element={<AdminUsers />} />
<Route path="/profile" element={<AdminProfile />} />
</Routes>
</div>
</div>

{/* Logout Modal */}
{showLogoutModal && (
<div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
<div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
<div className="mt-3 text-center">
<div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
<svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
</svg>
</div>
<h3 className="text-lg leading-6 font-medium text-gray-900">Confirm Logout</h3>
<div className="mt-2 px-7 py-3">
<p className="text-sm text-gray-500">
Are you sure you want to logout from your admin account?
</p>
</div>
<div className="items-center px-4 py-3">
<button
onClick={() => setShowLogoutModal(false)}
className="px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-24 mr-2 hover:bg-gray-400 transition"
>
Cancel
</button>
<button
onClick={handleLogout}
className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md w-24 hover:bg-red-700 transition"
>
Logout
</button>
</div>
</div>
</div>
</div>
)}
</div>
);
};

// Dashboard Home Component
const DashboardHome = ({ profileData }) => {
const dispatch = useDispatch();

// Get data from Redux store
const { products } = useSelector((state) => state.products);
const { orders } = useSelector((state) => state.orders);
const { users } = useSelector((state) => state.users);
const {
revenue,
revenuePeriod,
revenueData,
loading: revenueLoading
} = useSelector((state) => state.revenue);

// Handle revenue period change
const handleRevenuePeriodChange = (e) => {
const period = e.target.value;
dispatch(setRevenuePeriod(period));

// Only fetch if we don't have the data already
if (revenueData[period] === 0) {
dispatch(fetchRevenue(period));
}
};

// Format number with Indian currency format
const formatINR = (amount) => {
return new Intl.NumberFormat('en-IN', {
style: 'currency',
currency: 'INR',
maximumFractionDigits: 0
}).format(amount || 0);
};

// Calculate revenue from orders for the selected period
const calculateRevenue = () => {
if (revenueData[revenuePeriod] !== 0) {
return revenueData[revenuePeriod];
}

const now = new Date();
let filteredOrders = [];

switch (revenuePeriod) {
case 'today':
filteredOrders = orders.filter(order => {
const orderDate = new Date(order.date);
return orderDate.toDateString() === now.toDateString();
});
break;
case 'week':
const weekAgo = new Date(now);
weekAgo.setDate(now.getDate() - 7);
filteredOrders = orders.filter(order => {
const orderDate = new Date(order.date);
return orderDate >= weekAgo;
});
break;
case 'month':
const monthAgo = new Date(now);
monthAgo.setMonth(now.getMonth() - 1);
filteredOrders = orders.filter(order => {
const orderDate = new Date(order.date);
return orderDate >= monthAgo;
});
break;
case 'year':
const yearAgo = new Date(now);
yearAgo.setFullYear(now.getFullYear() - 1);
filteredOrders = orders.filter(order => {
const orderDate = new Date(order.date);
return orderDate >= yearAgo;
});
break;
default:
filteredOrders = orders;
}

return filteredOrders.reduce((sum, order) => sum + (order.total || 0), 0);
};

// Get the current revenue value
const currentRevenue = revenueData[revenuePeriod] !== 0
? revenueData[revenuePeriod]
: calculateRevenue();

return (
<div className="space-y-6 md:space-y-8">
{/* Header */}
<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
<h1 className="text-2xl md:text-3xl font-semibold text-gray-800">Admin Dashboard</h1>
<div className="text-right">
<p className="text-sm text-gray-500">Welcome back,</p>
<p className="text-lg md:text-xl font-medium">{profileData.firstName} {profileData.lastName}</p>
</div>
</div>

{/* Quick Links Section */}
<div>
<h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">Quick Links</h2>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
{/* Add New Product Card */}
<Link to="/admin/product" className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex items-center">
<div className="p-3 bg-blue-100 rounded-full">
<svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
</svg>
</div>
<div className="ml-4">
<p className="text-lg font-medium text-gray-800">Add New Product</p>
<p className="text-sm text-gray-500">Create a new product listing</p>
</div>
</div>
</Link>

{/* Order List Card */}
<Link to="/admin/orders" className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex items-center">
<div className="p-3 bg-green-100 rounded-full">
<svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
</svg>
</div>
<div className="ml-4">
<p className="text-lg font-medium text-gray-800">Order List</p>
<p className="text-sm text-gray-500">View and manage all orders</p>
</div>
</div>
</Link>

{/* Manage Experience Card */}
<Link to="/admin/experience" className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex items-center">
<div className="p-3 bg-purple-100 rounded-full">
<svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
</svg>
</div>
<div className="ml-4">
<p className="text-lg font-medium text-gray-800">Manage Experience</p>
<p className="text-sm text-gray-500">Update customer experiences</p>
</div>
</div>
</Link>
</div>
</div>

{/* Statistics Section */}
<div>
<h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">Statistics</h2>
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
{/* Products Count Card */}
<div className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex flex-col h-full">
<div className="flex items-center mb-4">
<div className="p-3 bg-blue-100 rounded-full">
<svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm2 10a1 1 0 10-2 0v3a1 1 0 102 0v-3zm2-3a1 1 0 011 1v5a1 1 0 11-2 0v-5a1 1 0 011-1zm4-1a1 1 0 10-2 0v7a1 1 0 102 0V8z" clipRule="evenodd" />
</svg>
</div>
<div className="ml-4">
<p className="text-sm md:text-base text-gray-500">Products Count</p>
</div>
</div>
<div className="mt-auto">
<p className="text-3xl md:text-4xl font-bold text-gray-800">
{products && products.length ? products.length : '0'}
</p>
</div>
</div>
</div>

{/* Order Count Card */}
<div className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex flex-col h-full">
<div className="flex items-center mb-4">
<div className="p-3 bg-green-100 rounded-full">
<svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm2.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6.207.293a1 1 0 00-1.414 0l-4 4a1 1 0 000 1.414l4 4a1 1 0 001.414-1.414L9.914 10.5H13.5a1 1 0 100-2H9.914l1.293-1.293a1 1 0 000-1.414z" clipRule="evenodd" />
</svg>
</div>
<div className="ml-4">
<p className="text-sm md:text-base text-gray-500">Order Count</p>
</div>
</div>
<div className="mt-auto">
<p className="text-3xl md:text-4xl font-bold text-gray-800">
{orders && orders.length ? orders.length : '0'}
</p>
</div>
</div>
</div>

{/* User Count Card */}
<div className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex flex-col h-full">
<div className="flex items-center mb-4">
<div className="p-3 bg-purple-100 rounded-full">
<svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
<path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
</svg>
</div>
<div className="ml-4">
<p className="text-sm md:text-base text-gray-500">User Count</p>
</div>
</div>
<div className="mt-auto">
<p className="text-3xl md:text-4xl font-bold text-gray-800">
{users && users.length ? users.length : '0'}
</p>
</div>
</div>
</div>

{/* Revenue Card */}
<div className="bg-white rounded-xl shadow-md p-4 md:p-6 hover:shadow-lg transition">
<div className="flex flex-col h-full">
<div className="flex items-center mb-4">
<div className="p-3 bg-yellow-100 rounded-full">
<svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
<path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
</svg>
</div>
<div className="ml-4">
<p className="text-sm md:text-base text-gray-500">Revenue</p>
</div>
</div>
<div className="mt-auto">
<p className="text-2xl md:text-3xl font-bold text-gray-800">
{revenueLoading ? 'Loading...' : formatINR(currentRevenue)}
</p>
<div className="mt-3">
<select
value={revenuePeriod}
onChange={handleRevenuePeriodChange}
className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
>
<option value="today">Today</option>
<option value="week">This Week</option>
<option value="month">This Month</option>
<option value="year">This Year</option>
</select>
</div>
</div>
</div>
</div>
</div>
</div>

</div>
);
};

export default AdminDashboard;