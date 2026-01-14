import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  fetchExperiences,
  uploadExperiences,
  updateExperienceTitle,
  deleteExperience,
  deleteAllExperiences,
  clearError,
} from "../redux/slices/experienceSlice.js";

const AdminExperience = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { experiences = [], loading, error } = useSelector((state) => state.experiences || { experiences: [], loading: false, error: null });
  const [selectedFiles, setSelectedFiles] = useState([]);

  const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

  // Fetch experiences on component mount
  useEffect(() => {
    dispatch(fetchExperiences());
  }, [dispatch]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  // Handle file selection
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
  };

  // Handle video upload
  const handleVideoUpload = async (e) => {
    e.preventDefault();
    
    if (selectedFiles.length === 0) {
      alert("Please select at least one video");
      return;
    }

    const maxSizeMB = 200; // Updated to 200MB per video
    const oversizedFiles = selectedFiles.filter(file => file.size / 1024 / 1024 > maxSizeMB);
    
    if (oversizedFiles.length > 0) {
      alert(`⚠️ Each video must be less than ${maxSizeMB} MB.\n\nOversized files: ${oversizedFiles.map(f => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)} MB)`).join(', ')}\n\nPlease compress your videos before uploading.`);
      return;
    }

    // Check total number of videos
    if (experiences.length + selectedFiles.length > 20) {
      alert(`⚠️ Maximum 20 videos allowed. You currently have ${experiences.length} videos.`);
      return;
    }

    try {
      await dispatch(uploadExperiences(selectedFiles)).unwrap();
      alert(`✅ ${selectedFiles.length} video(s) uploaded successfully!`);
      setSelectedFiles([]);
      // Reset file input
      e.target.reset();
    } catch (err) {
      alert(`❌ ${err}`);
    }
  };

  // Update video title
  const handleUpdateTitle = async (id, title) => {
    try {
      await dispatch(updateExperienceTitle({ id, title })).unwrap();
    } catch (err) {
      alert(`❌ ${err}`);
    }
  };

  // Delete a video
  const handleDeleteVideo = async (id) => {
    if (!window.confirm("Are you sure you want to delete this video?")) {
      return;
    }

    try {
      await dispatch(deleteExperience(id)).unwrap();
      alert("✅ Video deleted successfully!");
    } catch (err) {
      alert(`❌ ${err}`);
    }
  };

  // Clear all videos
  const handleClearAllVideos = async () => {
    if (window.confirm("⚠️ Are you sure you want to delete ALL videos? This cannot be undone!")) {
      try {
        await dispatch(deleteAllExperiences()).unwrap();
        alert("✅ All videos deleted successfully!");
      } catch (err) {
        alert(`❌ ${err}`);
      }
    }
  };

  // Handle back to dashboard
  const handleBackToDashboard = () => {
    navigate('/admin');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-10 px-4">
      <div className="max-w-6xl w-full">
        {/* Header with Back Button and Title */}
        <div className="flex items-center mb-6">
          {/* Back Button */}
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors duration-300 mr-4"
          >
            <svg className="w-6 h-6 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Back
          </button>
          
          <div className="text-center flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Admin Experience Video Upload</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Upload and manage experience videos that will be displayed on the Experience page
            </p>
            <p className="text-sm text-gray-500 mt-2">
              📊 Current: {experiences.length}/20 videos
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {/* Upload Form */}
        <form onSubmit={handleVideoUpload} className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-wrap gap-4 justify-center">
            <label className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md">
              {selectedFiles.length > 0
                ? `${selectedFiles.length} file(s) selected`
                : "Select Videos"}
              <input
                type="file"
                multiple
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={loading}
              />
            </label>

            {selectedFiles.length > 0 && (
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Uploading..." : "Upload Now"}
              </button>
            )}

            {experiences && experiences.length > 0 && (
              <button
                type="button"
                onClick={handleClearAllVideos}
                disabled={loading}
                className="bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-lg font-medium hover:from-red-700 hover:to-red-800 transition-all duration-300 transform hover:-translate-y-0.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear All
              </button>
            )}
          </div>
        </form>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Videos List */}
        {!loading && experiences && experiences.length > 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4 text-gray-800">
              Uploaded Videos ({experiences.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {experiences.map((experience, index) => (
                <div
                  key={experience._id}
                  className="relative bg-gray-50 rounded-lg shadow-md overflow-hidden border border-gray-200"
                >
                  <div className="relative">
                    <video
                      className="w-full h-48 object-cover"
                      src={`${API_URL.replace('/api', '')}${experience.videoUrl}`}
                      controls
                    />
                  </div>
                  <div className="p-4">
                    <input
                      type="text"
                      value={experience.title}
                      onChange={(e) => handleUpdateTitle(experience._id, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                      placeholder="Enter video title"
                    />
                    <div className="flex justify-between items-center">
                      <button
                        onClick={() => handleDeleteVideo(experience._id)}
                        disabled={loading}
                        className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                      <p className="text-gray-500 text-sm">
                        Size: {(experience.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          !loading && (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              <div className="max-w-md mx-auto">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No videos uploaded yet</h3>
                <p className="text-gray-600 mb-6">Upload your first experience video to get started</p>
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                  <h3 className="text-lg font-semibold mb-3 text-blue-800">Tips for uploading videos</h3>
                  <ul className="text-left text-sm text-gray-600 space-y-2">
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Upload high-quality videos for best viewing experience</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Recommended format: MP4, WebM, or OGG</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span><strong>Each video should be ≤ 200 MB</strong> (compress if needed)</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Maximum 20 videos total</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Add descriptive titles for each video</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      <span>Use tools like HandBrake or FFmpeg to compress videos</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default AdminExperience;