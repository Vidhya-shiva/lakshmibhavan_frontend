
// STEP 1: Import Required Dependencies

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';


// STEP 2: Setup API URL

const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;


// STEP 3: Create Helper Function for Auth Headers

// This function gets the JWT token from localStorage
const getAuthHeader = () => {
  try {
    const adminProfile = JSON.parse(localStorage.getItem('adminProfile') || '{}');
    if (adminProfile && adminProfile.token) {
      return { Authorization: `Bearer ${adminProfile.token}` };
    }
    return {};
  } catch (error) {
    console.error('Error getting auth header:', error);
    return {};
  }
};


// STEP 4: Create Async Thunks (API Calls)


// 🔓 PUBLIC API - Get all banners (No authentication needed)
export const fetchBanners = createAsyncThunk(
  'banners/fetchBanners',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/banners`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch banners');
    }
  }
);

// 🔒 PROTECTED API - Upload banners (Admin only)
export const uploadBanners = createAsyncThunk(
  'banners/uploadBanners',
  async (files, { rejectWithValue }) => {
    try {
      // Create FormData object
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('banners', file);
      });

      // Make API call with JWT token
      const response = await axios.post(`${API_URL}/banners/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...getAuthHeader(), // ✅ Add JWT token here
        },
      });
      return response.data.data;
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to upload banners';
      
      // Check for authentication errors
      if (error.response?.status === 401) {
        return rejectWithValue('Authentication required. Please login again.');
      }
      if (error.response?.status === 403) {
        return rejectWithValue('Access denied. Admin privileges required.');
      }
      
      return rejectWithValue(errorMsg);
    }
  }
);

// 🔒 PROTECTED API - Delete single banner (Admin only)
export const deleteBanner = createAsyncThunk(
  'banners/deleteBanner',
  async (bannerId, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/banners/${bannerId}`, {
        headers: getAuthHeader(), // ✅ Add JWT token here
      });
      return bannerId;
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to delete banner';
      
      // Check for authentication errors
      if (error.response?.status === 401) {
        return rejectWithValue('Authentication required. Please login again.');
      }
      if (error.response?.status === 403) {
        return rejectWithValue('Access denied. Admin privileges required.');
      }
      
      return rejectWithValue(errorMsg);
    }
  }
);

// 🔒 PROTECTED API - Delete all banners (Admin only)
export const deleteAllBanners = createAsyncThunk(
  'banners/deleteAllBanners',
  async (_, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/banners/all`, {
        headers: getAuthHeader(), // ✅ Add JWT token here
      });
      return true;
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to delete all banners';
      
      // Check for authentication errors
      if (error.response?.status === 401) {
        return rejectWithValue('Authentication required. Please login again.');
      }
      if (error.response?.status === 403) {
        return rejectWithValue('Access denied. Admin privileges required.');
      }
      
      return rejectWithValue(errorMsg);
    }
  }
);


// STEP 5: Define Initial State

const initialState = {
  banners: [],
  loading: false,
  error: null,
  uploadProgress: 0,
};


// STEP 6: Create Slice with Reducers

const bannerSlice = createSlice({
  name: 'banners',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetUploadProgress: (state) => {
      state.uploadProgress = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Banners Cases
      .addCase(fetchBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = action.payload;
      })
      .addCase(fetchBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Upload Banners Cases
      .addCase(uploadBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = [...state.banners, ...action.payload];
        state.uploadProgress = 100;
      })
      .addCase(uploadBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete Banner Cases
      .addCase(deleteBanner.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBanner.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = state.banners.filter((banner) => banner._id !== action.payload);
      })
      .addCase(deleteBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete All Banners Cases
      .addCase(deleteAllBanners.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAllBanners.fulfilled, (state) => {
        state.loading = false;
        state.banners = [];
      })
      .addCase(deleteAllBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, resetUploadProgress } = bannerSlice.actions;
export default bannerSlice.reducer;