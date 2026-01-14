// src/redux/slices/productSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Base URL configuration
const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ============================================
// ASYNC THUNKS (API Calls)
// ============================================

// Fetch all products with optional filters
export const fetchAllProducts = createAsyncThunk(
  'products/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      // Get token from adminProfile
      const adminProfile = localStorage.getItem('adminProfile');
      let token = null;
      
      if (adminProfile) {
        const parsed = JSON.parse(adminProfile);
        token = parsed.token;
      }
      
      const response = await fetch(`${BASE_URL}/products?${new URLSearchParams(params)}`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch products');
      }
      
      // Handle both response formats (data.products or direct data)
      return data.data || data.products || data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Create new product
export const createProduct = createAsyncThunk(
  'products/create',
  async (productData, { rejectWithValue }) => {
    try {
      // Get token from adminProfile
      const adminProfile = localStorage.getItem('adminProfile');
      
      if (!adminProfile) {
        return rejectWithValue('No authentication token found. Please login as admin first.');
      }
      
      const { token } = JSON.parse(adminProfile);
      
      if (!token) {
        return rejectWithValue('Invalid token. Please login again.');
      }
      
      const response = await fetch(`${BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type for FormData - browser sets it automatically with boundary
        },
        body: productData // This is FormData from AdminProduct.jsx
      });
      
      const data = await response.json();
      
      // Better error handling
      if (!response.ok) {
        throw new Error(data.message || `HTTP Error: ${response.status} - ${response.statusText}`);
      }
      
      return data;
    } catch (error) {
      console.error('Create product error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Update existing product
export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      // Get token from adminProfile
      const adminProfile = localStorage.getItem('adminProfile');
      
      if (!adminProfile) {
        return rejectWithValue('No authentication token found. Please login as admin first.');
      }
      
      const { token } = JSON.parse(adminProfile);
      
      if (!token) {
        return rejectWithValue('Invalid token. Please login again.');
      }
      
      const response = await fetch(`${BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type for FormData
        },
        body: productData
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to update product');
      }
      
      return data;
    } catch (error) {
      console.error('Update product error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Delete product
export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id, { rejectWithValue }) => {
    try {
      // Get token from adminProfile
      const adminProfile = localStorage.getItem('adminProfile');
      
      if (!adminProfile) {
        return rejectWithValue('No authentication token found. Please login as admin first.');
      }
      
      const { token } = JSON.parse(adminProfile);
      
      if (!token) {
        return rejectWithValue('Invalid token. Please login again.');
      }
      
      const response = await fetch(`${BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete product');
      }
      
      return { id, data };
    } catch (error) {
      console.error('Delete product error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Fetch new arrivals (public route)
export const fetchNewArrivals = createAsyncThunk(
  'products/fetchNewArrivals',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/products/new-arrivals`);
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch new arrivals');
      }
      
      return data;
    } catch (error) {
      console.error('Fetch new arrivals error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Fetch products by category (public route)
export const fetchProductsByCategory = createAsyncThunk(
  'products/fetchByCategory',
  async (category, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/products/category/${category}`);
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch products by category');
      }
      
      return data;
    } catch (error) {
      console.error('Fetch by category error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// Fetch single product by ID (public route)
export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/products/${id}`);
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch product');
      }
      
      return data;
    } catch (error) {
      console.error('Fetch product by ID error:', error);
      return rejectWithValue(error.message);
    }
  }
);

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  products: [],
  newArrivals: [],
  currentProduct: null,
  categoryProducts: [],
  loading: false,
  error: null,
  success: false
};

// ============================================
// SLICE
// ============================================

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.success = false;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // ===== FETCH ALL PRODUCTS =====
      .addCase(fetchAllProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        // Handle both response formats (direct array or data property)
        state.products = action.payload.data || action.payload;
      })
      .addCase(fetchAllProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ===== CREATE PRODUCT =====
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.products.push(action.payload.data);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      
      // ===== UPDATE PRODUCT =====
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const updatedProduct = action.payload.data;
        
        // Update in products array
        const index = state.products.findIndex(p => p._id === updatedProduct._id);
        if (index !== -1) {
          state.products[index] = updatedProduct;
        }
        
        // Update in newArrivals array if present
        const newArrivalIndex = state.newArrivals.findIndex(p => p._id === updatedProduct._id);
        if (newArrivalIndex !== -1) {
          state.newArrivals[newArrivalIndex] = updatedProduct;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      
      // ===== DELETE PRODUCT =====
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const deletedId = action.payload.id;
        state.products = state.products.filter(p => p._id !== deletedId);
        // Also remove from newArrivals if present
        state.newArrivals = state.newArrivals.filter(p => p._id !== deletedId);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ===== FETCH NEW ARRIVALS =====
      .addCase(fetchNewArrivals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNewArrivals.fulfilled, (state, action) => {
        state.loading = false;
        state.newArrivals = action.payload.data;
      })
      .addCase(fetchNewArrivals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ===== FETCH BY CATEGORY =====
      .addCase(fetchProductsByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsByCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categoryProducts = action.payload.data;
      })
      .addCase(fetchProductsByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // ===== FETCH BY ID =====
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload.data;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

// ============================================
// EXPORTS
// ============================================

export const { clearError, clearSuccess, clearCurrentProduct } = productSlice.actions;
export default productSlice.reducer;