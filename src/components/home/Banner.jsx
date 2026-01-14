import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { fetchBanners } from "../../redux/slices/bannerSlice";
import DefaultBanner from "../../assets/our.jpg";

const Banner = () => {
  const dispatch = useDispatch();

  const { banners = [], loading = false, error = null } = useSelector(
    (state) => state.banners || {}
  );

  const [currentIndex, setCurrentIndex] = useState(0);

  // ✅ ENV (NO localhost fallback)
  const IMAGE_BASE_URL = import.meta.env.VITE_API_BASE; // https://shreelakshmimithai.com

  /* =======================
     FETCH BANNERS
  ======================== */
  useEffect(() => {
    dispatch(fetchBanners());
  }, [dispatch]);

  /* =======================
     RESET INDEX ON DATA LOAD
  ======================== */
  useEffect(() => {
    if (banners.length > 0) {
      setCurrentIndex(0);
    }
  }, [banners]);

  /* =======================
     AUTO SLIDE
  ======================== */
  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) =>
        prev === banners.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [banners]);

  const handlePrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? banners.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prev) =>
      prev === banners.length - 1 ? 0 : prev + 1
    );
  };

  /* =======================
     LOADING STATE
  ======================== */
  if (loading) {
    return (
      <section className="w-full h-[60vh] flex items-center justify-center bg-white">
        <div className="animate-spin h-14 w-14 border-b-2 border-[#15803d] rounded-full"></div>
      </section>
    );
  }

  /* =======================
     ERROR STATE
  ======================== */
  if (error) {
    return (
      <section className="w-full h-[60vh] flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-semibold text-red-700 mb-2">
            Failed to load banners
          </h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </section>
    );
  }

  /* =======================
     MAIN RENDER
  ======================== */
  return (
    <section className="relative w-full h-[45vh] sm:h-[60vh] md:h-[75vh] lg:h-[90vh] overflow-hidden">
      {banners.length > 0 ? (
        <>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
            >
              <img
                src={
                  banners[currentIndex]?.imageUrl?.startsWith("http")
                    ? banners[currentIndex].imageUrl
                    : `${IMAGE_BASE_URL}${banners[currentIndex]?.imageUrl}`
                }
                alt={banners[currentIndex]?.originalName || "Banner"}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => (e.currentTarget.src = DefaultBanner)}
              />
            </motion.div>
          </AnimatePresence>

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/30" />

          {/* Navigation Arrows */}
          {banners.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 p-3 rounded-full transition"
                aria-label="Previous banner"
              >
                ‹
              </button>
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/30 hover:bg-white/50 p-3 rounded-full transition"
                aria-label="Next banner"
              >
                ›
              </button>
            </>
          )}

          {/* Dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "w-8 bg-white"
                    : "w-2 bg-white/50"
                }`}
                aria-label={`Go to banner ${index + 1}`}
              />
            ))}
          </div>
        </>
      ) : (
        /* FALLBACK */
        <>
          <img
            src={DefaultBanner}
            alt="Default Banner"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <h2 className="text-white text-3xl sm:text-4xl font-bold text-center">
              Welcome to Sri Lakshmi Bhavan
            </h2>
          </div>
        </>
      )}
    </section>
  );
};

export default Banner;
