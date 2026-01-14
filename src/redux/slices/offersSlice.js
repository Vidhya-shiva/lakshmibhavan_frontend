// slices/offersSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/offers`;

// Helper function to get auth token
const getAuthConfig = () => {
  const adminProfile = localStorage.getItem('adminProfile');
  if (adminProfile) {
    const { token } = JSON.parse(adminProfile);
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }
  return {};
};

// Async thunks

// Get all offers (with optional filters)
export const fetchOffers = createAsyncThunk(
  'offers/fetchOffers',
  async ({ isActive, featured, category, isNewArrival } = {}, { rejectWithValue }) => {
    try {
      let url = API_URL;
      const params = new URLSearchParams();
      
      if (isActive !== undefined) params.append('isActive', isActive);
      if (featured !== undefined) params.append('featured', featured);
      if (category) params.append('category', category);
      if (isNewArrival !== undefined) params.append('isNewArrival', isNewArrival);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await axios.get(url);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch offers');
    }
  }
);

// Get active offers (for public page)
export const fetchActiveOffers = createAsyncThunk(
  'offers/fetchActiveOffers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/active`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch active offers');
    }
  }
);

// Get featured offers
export const fetchFeaturedOffers = createAsyncThunk(
  'offers/fetchFeaturedOffers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/featured`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch featured offers');
    }
  }
);

// Get new arrival offers
export const fetchNewArrivalOffers = createAsyncThunk(
  'offers/fetchNewArrivalOffers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/new-arrivals`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch new arrival offers');
    }
  }
);

// Get offers by category
export const fetchOffersByCategory = createAsyncThunk(
  'offers/fetchOffersByCategory',
  async (category, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/category/${category}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch offers by category');
    }
  }
);

// Get single offer by ID
export const fetchOfferById = createAsyncThunk(
  'offers/fetchOfferById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch offer');
    }
  }
);

// Create new offer
export const createOffer = createAsyncThunk(
  'offers/createOffer',
  async (formData, { rejectWithValue }) => {
    try {
      const config = {
        ...getAuthConfig(),
        headers: {
          ...getAuthConfig().headers,
          'Content-Type': 'multipart/form-data',
        },
      };
      
      const response = await axios.post(API_URL, formData, config);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create offer');
    }
  }
);

// Update offer
export const updateOffer = createAsyncThunk(
  'offers/updateOffer',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const config = {
        ...getAuthConfig(),
        headers: {
          ...getAuthConfig().headers,
          'Content-Type': 'multipart/form-data',
        },
      };
      
      const response = await axios.put(`${API_URL}/${id}`, formData, config);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update offer');
    }
  }
);

// Delete offer
export const deleteOffer = createAsyncThunk(
  'offers/deleteOffer',
  async (id, { rejectWithValue }) => {
    try {
      const config = getAuthConfig();
      await axios.delete(`${API_URL}/${id}`, config);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete offer');
    }
  }
);

// Toggle offer status
export const toggleOfferStatus = createAsyncThunk(
  'offers/toggleOfferStatus',
  async (id, { rejectWithValue }) => {
    try {
      const config = getAuthConfig();
      const response = await axios.patch(`${API_URL}/${id}/toggle`, {}, config);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle offer status');
    }
  }
);

// Toggle offer featured status
export const toggleOfferFeatured = createAsyncThunk(
  'offers/toggleOfferFeatured',
  async (id, { rejectWithValue }) => {
    try {
      const config = getAuthConfig();
      const response = await axios.patch(`${API_URL}/${id}/featured`, {}, config);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle offer featured status');
    }
  }
);

// Toggle offer new arrival status
export const toggleOfferNewArrival = createAsyncThunk(
  'offers/toggleOfferNewArrival',
  async (id, { rejectWithValue }) => {
    try {
      const config = getAuthConfig();
      const response = await axios.patch(`${API_URL}/${id}/new-arrival`, {}, config);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle offer new arrival status');
    }
  }
);

// Initial state
const initialState = {
  offers: [],
  activeOffers: [],
  featuredOffers: [],
  newArrivalOffers: [],
  categoryOffers: [],
  currentOffer: null,
  loading: false,
  error: null,
  success: false,
};

// Slice
const offersSlice = createSlice({
  name: 'offers',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    resetCurrentOffer: (state) => {
      state.currentOffer = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all offers
      .addCase(fetchOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.offers = action.payload;
        state.error = null;
      })
      .addCase(fetchOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch active offers
      .addCase(fetchActiveOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActiveOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.activeOffers = action.payload;
        state.error = null;
      })
      .addCase(fetchActiveOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch featured offers
      .addCase(fetchFeaturedOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFeaturedOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.featuredOffers = action.payload;
        state.error = null;
      })
      .addCase(fetchFeaturedOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch new arrival offers
      .addCase(fetchNewArrivalOffers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNewArrivalOffers.fulfilled, (state, action) => {
        state.loading = false;
        state.newArrivalOffers = action.payload;
        state.error = null;
      })
      .addCase(fetchNewArrivalOffers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch offers by category
      .addCase(fetchOffersByCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOffersByCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categoryOffers = action.payload;
        state.error = null;
      })
      .addCase(fetchOffersByCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch offer by ID
      .addCase(fetchOfferById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOfferById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOffer = action.payload;
        state.error = null;
      })
      .addCase(fetchOfferById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create offer
      .addCase(createOffer.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createOffer.fulfilled, (state, action) => {
        state.loading = false;
        state.offers.unshift(action.payload);
        state.success = true;
        state.error = null;
      })
      .addCase(createOffer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })

      // Update offer
      .addCase(updateOffer.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateOffer.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.offers.findIndex(offer => offer._id === action.payload._id);
        if (index !== -1) {
          state.offers[index] = action.payload;
        }
        state.success = true;
        state.error = null;
      })
      .addCase(updateOffer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })

      // Delete offer
      .addCase(deleteOffer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteOffer.fulfilled, (state, action) => {
        state.loading = false;
        state.offers = state.offers.filter(offer => offer._id !== action.payload);
        state.error = null;
      })
      .addCase(deleteOffer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle offer status
      .addCase(toggleOfferStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleOfferStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.offers.findIndex(offer => offer._id === action.payload._id);
        if (index !== -1) {
          state.offers[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(toggleOfferStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle offer featured status
      .addCase(toggleOfferFeatured.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleOfferFeatured.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.offers.findIndex(offer => offer._id === action.payload._id);
        if (index !== -1) {
          state.offers[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(toggleOfferFeatured.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle offer new arrival status
      .addCase(toggleOfferNewArrival.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleOfferNewArrival.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.offers.findIndex(offer => offer._id === action.payload._id);
        if (index !== -1) {
          state.offers[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(toggleOfferNewArrival.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, resetCurrentOffer } = offersSlice.actions;
export default offersSlice.reducer;