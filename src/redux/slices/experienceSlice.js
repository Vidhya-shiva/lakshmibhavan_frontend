// src/redux/slices/experienceSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Get API URL from environment
const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

// Async Thunks

// Get all experiences
export const fetchExperiences = createAsyncThunk(
  'experiences/fetchExperiences',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Fetching experiences from:', `${API_URL}/experiences`);
      const response = await axios.get(`${API_URL}/experiences`);
      console.log('Fetched experiences:', response.data.data);
      return response.data.data;
    } catch (error) {
      console.error('Fetch error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch experiences');
    }
  }
);

// Upload experience videos
export const uploadExperiences = createAsyncThunk(
  'experiences/uploadExperiences',
  async (files, { rejectWithValue }) => {
    try {
      console.log('Uploading files:', files.length);
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('videos', file);
      });

      const response = await axios.post(`${API_URL}/experiences/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('Upload response:', response.data);
      return response.data.data;
    } catch (error) {
      console.error('Upload error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to upload experiences');
    }
  }
);

// Update experience title
export const updateExperienceTitle = createAsyncThunk(
  'experiences/updateExperienceTitle',
  async ({ id, title }, { rejectWithValue }) => {
    try {
      console.log('Updating title for:', id, title);
      const response = await axios.put(`${API_URL}/experiences/${id}/title`, { title });
      return response.data.data;
    } catch (error) {
      console.error('Update error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to update experience title');
    }
  }
);

// Delete single experience
export const deleteExperience = createAsyncThunk(
  'experiences/deleteExperience',
  async (experienceId, { rejectWithValue }) => {
    try {
      console.log('Deleting experience:', experienceId);
      await axios.delete(`${API_URL}/experiences/${experienceId}`);
      return experienceId;
    } catch (error) {
      console.error('Delete error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to delete experience');
    }
  }
);

// Delete all experiences
export const deleteAllExperiences = createAsyncThunk(
  'experiences/deleteAllExperiences',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Deleting all experiences');
      await axios.delete(`${API_URL}/experiences/all`);
      return true;
    } catch (error) {
      console.error('Delete all error:', error);
      return rejectWithValue(error.response?.data?.message || 'Failed to delete all experiences');
    }
  }
);

// Initial State
const initialState = {
  experiences: [],
  loading: false,
  error: null,
  uploadProgress: 0,
};

// Slice
const experienceSlice = createSlice({
  name: 'experiences',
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
      // Fetch Experiences
      .addCase(fetchExperiences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExperiences.fulfilled, (state, action) => {
        state.loading = false;
        state.experiences = action.payload;
      })
      .addCase(fetchExperiences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Upload Experiences
      .addCase(uploadExperiences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadExperiences.fulfilled, (state, action) => {
        state.loading = false;
        state.experiences = [...state.experiences, ...action.payload];
        state.uploadProgress = 100;
      })
      .addCase(uploadExperiences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Experience Title
      .addCase(updateExperienceTitle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExperienceTitle.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.experiences.findIndex(exp => exp._id === action.payload._id);
        if (index !== -1) {
          state.experiences[index] = action.payload;
        }
      })
      .addCase(updateExperienceTitle.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete Experience
      .addCase(deleteExperience.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExperience.fulfilled, (state, action) => {
        state.loading = false;
        state.experiences = state.experiences.filter((experience) => experience._id !== action.payload);
      })
      .addCase(deleteExperience.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete All Experiences
      .addCase(deleteAllExperiences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAllExperiences.fulfilled, (state) => {
        state.loading = false;
        state.experiences = [];
      })
      .addCase(deleteAllExperiences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, resetUploadProgress } = experienceSlice.actions;
export default experienceSlice.reducer;