// AdminProfile.js
    import React, { useState, useEffect } from "react";
    import { useNavigate } from "react-router-dom";

    const AdminProfile = () => {
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState({
        firstName: "John",
        lastName: "Doe",
        email: "admin@example.com",
        phone: "+91 1234567890",
        role: "Super Admin"
    });
    const [editMode, setEditMode] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [notification, setNotification] = useState({ show: false, message: "", type: "" });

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

    // Handle profile data changes
    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    // Handle password data changes
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    // Save profile data
    const saveProfile = () => {
        try {
        localStorage.setItem("adminProfile", JSON.stringify(profileData));
        setEditMode(false);
        showNotification("Profile updated successfully!", "success");
        } catch (error) {
        console.error("Error saving profile data:", error);
        showNotification("Failed to update profile. Please try again.", "error");
        }
    };

    // Cancel editing
    const cancelEdit = () => {
        // Reset to original data
        try {
        const storedProfile = localStorage.getItem("adminProfile");
        if (storedProfile) {
            const parsedProfile = JSON.parse(storedProfile);
            setProfileData(parsedProfile);
        }
        } catch (error) {
        console.error("Error loading profile data:", error);
        }
        setEditMode(false);
    };

    // Change password
    const changePassword = () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
        showNotification("New passwords do not match!", "error");
        return;
        }
        
        if (passwordData.newPassword.length < 6) {
        showNotification("Password must be at least 6 characters long!", "error");
        return;
        }

        // Get stored admin credentials
        try {
        const storedCredentials = JSON.parse(localStorage.getItem("adminCredentials") || "[]");
        const adminIndex = storedCredentials.findIndex(admin => admin.email === profileData.email);
        
        if (adminIndex === -1) {
            showNotification("Admin account not found!", "error");
            return;
        }
        
        // Verify current password
        if (storedCredentials[adminIndex].password !== passwordData.currentPassword) {
            showNotification("Current password is incorrect!", "error");
            return;
        }
        
        // Update password
        storedCredentials[adminIndex].password = passwordData.newPassword;
        localStorage.setItem("adminCredentials", JSON.stringify(storedCredentials));
        
        // Reset form
        setPasswordData({
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        });
        setShowPasswordForm(false);
        showNotification("Password changed successfully!", "success");
        } catch (error) {
        console.error("Error updating password:", error);
        showNotification("Failed to update password. Please try again.", "error");
        }
    };

    // Show notification
    const showNotification = (message, type) => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
        setNotification({ show: false, message: "", type: "" });
        }, 3000);
    };

    return (
        <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-800">Admin Profile</h1>
            <button 
            onClick={() => navigate("/admin")}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
            Back to Dashboard
            </button>
        </div>

        {/* Notification */}
        {notification.show && (
            <div className={`p-4 rounded-lg ${notification.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {notification.message}
            </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Personal Information</h2>
            {!editMode ? (
                <button 
                onClick={() => setEditMode(true)}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                Edit Profile
                </button>
            ) : (
                <div className="space-x-2">
                <button 
                    onClick={cancelEdit}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
                >
                    Cancel
                </button>
                <button 
                    onClick={saveProfile}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                >
                    Save Changes
                </button>
                </div>
            )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                {editMode ? (
                <input
                    type="text"
                    name="firstName"
                    value={profileData.firstName}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                ) : (
                <p className="text-lg font-medium">{profileData.firstName}</p>
                )}
            </div>

            {/* Last Name */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                {editMode ? (
                <input
                    type="text"
                    name="lastName"
                    value={profileData.lastName}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                ) : (
                <p className="text-lg font-medium">{profileData.lastName}</p>
                )}
            </div>

            {/* Email */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                {editMode ? (
                <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                ) : (
                <p className="text-lg font-medium">{profileData.email}</p>
                )}
            </div>

            {/* Phone */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                {editMode ? (
                <input
                    type="text"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                ) : (
                <p className="text-lg font-medium">{profileData.phone}</p>
                )}
            </div>

            {/* Role */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                {editMode ? (
                <select
                    name="role"
                    value={profileData.role}
                    onChange={handleProfileChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Admin">Admin</option>
                    <option value="Moderator">Moderator</option>
                </select>
                ) : (
                <p className="text-lg font-medium">{profileData.role}</p>
                )}
            </div>

            {/* Account Status */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Status</label>
                <p className="text-lg font-medium text-green-600">Active</p>
            </div>
            </div>
        </div>

        {/* Password Change Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Change Password</h2>
            <button 
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
                {showPasswordForm ? "Cancel" : "Change Password"}
            </button>
            </div>

            {showPasswordForm && (
            <div className="space-y-4">
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                </div>
                <div className="pt-4">
                <button 
                    onClick={changePassword}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                >
                    Update Password
                </button>
                </div>
            </div>
            )}
        </div>

        {/* Account Information Card */}
        <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Account Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <p className="text-sm text-gray-500">Account Created</p>
                <p className="text-lg font-medium">Jan 15, 2023</p>
            </div>
            <div>
                <p className="text-sm text-gray-500">Last Login</p>
                <p className="text-lg font-medium">Today, 10:30 AM</p>
            </div>
            <div>
                <p className="text-sm text-gray-500">Account ID</p>
                <p className="text-lg font-medium">ADM-2023-001</p>
            </div>
            <div>
                <p className="text-sm text-gray-500">Two-Factor Authentication</p>
                <p className="text-lg font-medium text-green-600">Enabled</p>
            </div>
            </div>
        </div>
        </div>
    );
    };

    export default AdminProfile;