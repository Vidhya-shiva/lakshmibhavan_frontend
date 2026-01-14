// src/redux/slices/bestSellingSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

// Async Thunks (API calls)

// Get all best selling products
export const fetchBestSellingProducts = createAsyncThunk(
  'bestSelling/fetchBestSellingProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/bestselling`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch best selling products');
    }
  }
);

// Get a single best selling product by ID
export const fetchBestSellingProductById = createAsyncThunk(
  'bestSelling/fetchBestSellingProductById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/bestselling/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch product');
    }
  }
);

// Create a new best selling product
export const createBestSellingProduct = createAsyncThunk(
  'bestSelling/createBestSellingProduct',
  async (productData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      
      // Append all product data to FormData
      Object.keys(productData).forEach(key => {
        if (key === 'image' && productData[key] instanceof File) {
          formData.append('image', productData[key]);
        } else {
          formData.append(key, productData[key]);
        }
      });
      
      const response = await axios.post(`${API_URL}/bestselling`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create product');
    }
  }
);

// Update a best selling product
export const updateBestSellingProduct = createAsyncThunk(
  'bestSelling/updateBestSellingProduct',
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      
      // Append all product data to FormData
      Object.keys(productData).forEach(key => {
        if (key === 'image' && productData[key] instanceof File) {
          formData.append('image', productData[key]);
        } else {
          formData.append(key, productData[key]);
        }
      });
      
      const response = await axios.put(`${API_URL}/bestselling/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product');
    }
  }
);

// Delete a best selling product
export const deleteBestSellingProduct = createAsyncThunk(
  'bestSelling/deleteBestSellingProduct',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/bestselling/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete product');
    }
  }
);

// Toggle sold out status
export const toggleSoldOutStatus = createAsyncThunk(
  'bestSelling/toggleSoldOutStatus',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_URL}/bestselling/${id}/soldout`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update product status');
    }
  }
);

// Initial State
const initialState = {
  products: [],
  currentProduct: null,
  loading: false,
  error: null,
  createLoading: false,
  createError: null,
  updateLoading: false,
  updateError: null,
  deleteLoading: false,
  deleteError: null,
  toggleLoading: false,
  toggleError: null,
};

// Slice
const bestSellingSlice = createSlice({
  name: 'bestSelling',
  initialState,
  reducers: {
    clearErrors: (state) => {
      state.error = null;
      state.createError = null;
      state.updateError = null;
      state.deleteError = null;
      state.toggleError = null;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all products
      .addCase(fetchBestSellingProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBestSellingProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchBestSellingProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch product by ID
      .addCase(fetchBestSellingProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBestSellingProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchBestSellingProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create product
      .addCase(createBestSellingProduct.pending, (state) => {
        state.createLoading = true;
        state.createError = null;
      })
      .addCase(createBestSellingProduct.fulfilled, (state, action) => {
        state.createLoading = false;
        state.products.push(action.payload);
      })
      .addCase(createBestSellingProduct.rejected, (state, action) => {
        state.createLoading = false;
        state.createError = action.payload;
      })
      
      // Update product
      .addCase(updateBestSellingProduct.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })
      .addCase(updateBestSellingProduct.fulfilled, (state, action) => {
        state.updateLoading = false;
        const index = state.products.findIndex(
          (product) => product._id === action.payload._id
        );
        if (index !== -1) {
          state.products[index] = action.payload;
        }
        if (state.currentProduct && state.currentProduct._id === action.payload._id) {
          state.currentProduct = action.payload;
        }
      })
      .addCase(updateBestSellingProduct.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload;
      })
      
      // Delete product
      .addCase(deleteBestSellingProduct.pending, (state) => {
        state.deleteLoading = true;
        state.deleteError = null;
      })
      .addCase(deleteBestSellingProduct.fulfilled, (state, action) => {
        state.deleteLoading = false;
        state.products = state.products.filter(
          (product) => product._id !== action.payload
        );
        if (state.currentProduct && state.currentProduct._id === action.payload) {
          state.currentProduct = null;
        }
      })
      .addCase(deleteBestSellingProduct.rejected, (state, action) => {
        state.deleteLoading = false;
        state.deleteError = action.payload;
      })
      
      // Toggle sold out status
      .addCase(toggleSoldOutStatus.pending, (state) => {
        state.toggleLoading = true;
        state.toggleError = null;
      })
      .addCase(toggleSoldOutStatus.fulfilled, (state, action) => {
        state.toggleLoading = false;
        const index = state.products.findIndex(
          (product) => product._id === action.payload._id
        );
        if (index !== -1) {
          state.products[index] = action.payload;
        }
        if (state.currentProduct && state.currentProduct._id === action.payload._id) {
          state.currentProduct = action.payload;
        }
      })
      .addCase(toggleSoldOutStatus.rejected, (state, action) => {
        state.toggleLoading = false;
        state.toggleError = action.payload;
      });
  },
});

export const { clearErrors, clearCurrentProduct } = bestSellingSlice.actions;
export default bestSellingSlice.reducer;