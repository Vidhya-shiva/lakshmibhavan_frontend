import React, { createContext, useState, useEffect, useContext } from 'react';

// Create the context
export const ExperienceContext = createContext();

// Custom hook to use the experience context
export const useExperience = () => {
  const context = useContext(ExperienceContext);
  if (!context) {
    throw new Error('useExperience must be used within an ExperienceProvider');
  }
  return context;
};

// IndexedDB helper functions
const DB_NAME = 'jpn_experience_db';
const DB_VERSION = 1;
const STORE_NAME = 'videos';

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

const saveToIndexedDB = async (key, value) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(value, key);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

const getFromIndexedDB = async (key) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const deleteFromIndexedDB = async (key) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(key);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const ExperienceProvider = ({ children }) => {
  const [videos, setVideos] = useState([]);
  const [videoTitles, setVideoTitles] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Load videos from IndexedDB on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Loading videos from IndexedDB...');
        
        const storedVideos = await getFromIndexedDB('videos');
        const storedTitles = await getFromIndexedDB('titles');

        if (storedVideos) {
          setVideos(storedVideos);
          console.log(`Loaded ${storedVideos.length} videos from IndexedDB`);
        } else {
          console.log('No videos found in IndexedDB');
        }

        if (storedTitles) {
          setVideoTitles(storedTitles);
          console.log('Loaded video titles from IndexedDB');
        } else {
          console.log('No video titles found in IndexedDB');
        }
      } catch (error) {
        console.error("Error loading videos from IndexedDB:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Update videos and titles - save to IndexedDB
  const updateVideos = async (newVideos, newTitles) => {
    console.log(`Updating videos: ${newVideos.length} videos`);
    
    try {
      // Save to IndexedDB
      await saveToIndexedDB('videos', newVideos);
      await saveToIndexedDB('titles', newTitles);
      console.log(`Saved ${newVideos.length} videos to IndexedDB`);
      
      // Update state
      setVideos(newVideos);
      setVideoTitles(newTitles);
      
      // Dispatch custom event
      window.dispatchEvent(new Event('experienceVideosUpdated'));
    } catch (error) {
      console.error("Error saving videos to IndexedDB:", error);
      alert("Error saving videos. Please try again with smaller files.");
    }
  };

  // Clear storage
  const clearStorage = async () => {
    try {
      await deleteFromIndexedDB('videos');
      await deleteFromIndexedDB('titles');
      setVideos([]);
      setVideoTitles({});
      console.log("Cleared all videos from IndexedDB");
    } catch (error) {
      console.error("Error clearing IndexedDB:", error);
    }
  };

  // Get storage usage (approximate)
  const getStorageUsage = () => {
    try {
      const totalSize = videos.reduce((sum, video) => sum + video.length, 0);
      return {
        totalSize,
        videosCount: videos.length,
        titlesCount: Object.keys(videoTitles).length,
        estimatedMB: (totalSize / 1024 / 1024).toFixed(2)
      };
    } catch (error) {
      console.error("Error getting storage usage:", error);
      return null;
    }
  };

  return (
    <ExperienceContext.Provider value={{ 
      videos, 
      videoTitles, 
      updateVideos, 
      isLoading,
      clearStorage,
      getStorageUsage
    }}>
      {children}
    </ExperienceContext.Provider>
  );
}
