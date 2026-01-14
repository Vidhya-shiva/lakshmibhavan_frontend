// src/services/adminUserService.js
import axios from "axios";

// Base URL (works for both local & production)
const BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";
const API_URL = `${BASE_URL}/adminusers`;

// Get authentication token from localStorage
const getAuthToken = () => {
  try {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    return user?.token || "";
  } catch (error) {
    return "";
  }
};

// Common headers
const getAuthHeaders = () => ({
  Authorization: `Bearer ${getAuthToken()}`,
  "Content-Type": "application/json",
});

// Get all users (Admin only)
export const getAllUsers = async () => {
  try {
    const response = await axios.get(`${API_URL}/all`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error?.response?.data || { message: "Error fetching users" };
  }
};

// Search users
export const searchUsers = async (searchTerm) => {
  try {
    const response = await axios.get(
      `${API_URL}/search`,
      {
        params: { searchTerm },
        headers: getAuthHeaders(),
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error searching users:", error);
    throw error?.response?.data || { message: "Error searching users" };
  }
};

// Get user statistics
export const getUserStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/stats`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user stats:", error);
    throw error?.response?.data || { message: "Error fetching user stats" };
  }
};
