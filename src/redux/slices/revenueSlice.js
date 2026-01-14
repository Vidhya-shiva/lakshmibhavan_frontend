// redux/slices/revenueSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/revenue`;

// Async thunk for fetching revenue data
export const fetchRevenue = createAsyncThunk(
  'revenue/fetchRevenue',
  async (period, { rejectWithValue }) => {
    try {
      const adminProfile = JSON.parse(localStorage.getItem('adminProfile') || '{}');
      const token = adminProfile.token || '';
      
      const response = await axios.get(`${API_URL}/${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      return {
        revenue: response.data.revenue,
        period
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch revenue data');
    }
  }
);

const revenueSlice = createSlice({
  name: 'revenue',
  initialState: {
    revenue: 0,
    revenuePeriod: 'today',
    loading: false,
    error: null,
    revenueData: {
      today: 0,
      week: 0,
      month: 0,
      year: 0
    }
  },
  reducers: {
    setRevenuePeriod: (state, action) => {
      state.revenuePeriod = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRevenue.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRevenue.fulfilled, (state, action) => {
        state.loading = false;
        state.revenue = action.payload.revenue;
        state.revenueData[action.payload.period] = action.payload.revenue;
      })
      .addCase(fetchRevenue.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { setRevenuePeriod } = revenueSlice.actions;
export default revenueSlice.reducer;