import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { fetchExperiences } from "../../redux/slices/experienceSlice";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Experience = () => {
  const dispatch = useDispatch();

  const {
    experiences = [],
    loading = false,
    error = null,
  } = useSelector((state) => state.experiences || {});

  const scrollContainerRef = useRef(null);

  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // ✅ PRODUCTION ENV ONLY (NO localhost)
  const MEDIA_BASE_URL = import.meta.env.VITE_API_BASE; // https://shreelakshmimithai.com

  /* =======================
     MOBILE DETECTION
  ======================== */
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* =======================
     FETCH DATA
  ======================== */
  useEffect(() => {
    dispatch(fetchExperiences());
  }, [dispatch]);

  /* =======================
     SCROLL HANDLER
  ======================== */
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;

    const { scrollLeft, scrollWidth, clientWidth } =
      scrollContainerRef.current;

    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scrollLeft = () => {
    if (!scrollContainerRef.current) return;

    const amount = isMobile
      ? scrollContainerRef.current.clientWidth * 0.6
      : 300;

    scrollContainerRef.current.scrollBy({
      left: -amount,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    if (!scrollContainerRef.current) return;

    const amount = isMobile
      ? scrollContainerRef.current.clientWidth * 0.6
      : 300;

    scrollContainerRef.current.scrollBy({
      left: amount,
      behavior: "smooth",
    });
  };

  /* =======================
     LOADING STATE
  ======================== */
  if (loading) {
    return (
      <section className="bg-white py-16 flex justify-center items-center">
        <div className="animate-spin h-12 w-12 border-b-2 border-[#15803d] rounded-full"></div>
      </section>
    );
  }

  /* =======================
     ERROR STATE
  ======================== */
  if (error) {
    return (
      <section className="bg-white py-16 text-center">
        <h2 className="text-2xl font-semibold text-red-600 mb-2">
          Failed to load experiences
        </h2>
        <p className="text-gray-600">{error}</p>
      </section>
    );
  }

  /* =======================
     MAIN RENDER
  ======================== */
  return (
    <section className="bg-white py-10 md:py-20">
      <div className="max-w-full mx-auto px-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-8 md:mb-14"
        >
          <h1 className="text-2xl md:text-6xl font-bold text-green-700">
            Experience Our Journey
          </h1>
        </motion.div>

        {experiences.length > 0 ? (
          <div className="relative">
            {/* LEFT ARROW */}
            {showLeftArrow && (
              <button
                onClick={scrollLeft}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-5 w-5 text-green-700" />
              </button>
            )}

            {/* SCROLL CONTAINER */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="flex gap-3 md:gap-5 overflow-x-auto pb-4 scrollbar-hide"
            >
              {experiences.map((item) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  viewport={{ once: true }}
                  className={`flex-shrink-0 ${
                    isMobile ? "w-[calc(50%-8px)]" : "w-64"
                  } rounded-xl overflow-hidden bg-gray-100 shadow-md hover:scale-105 transition`}
                >
                  {/* 9:16 Portrait */}
                  <div className="relative pt-[177.78%]">
                    <video
                      className="absolute inset-0 w-full h-full object-cover"
                      src={`${MEDIA_BASE_URL}${item.videoUrl}`}
                      autoPlay
                      muted
                      loop
                      playsInline
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* RIGHT ARROW */}
            {showRightArrow && (
              <button
                onClick={scrollRight}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md hover:bg-gray-100"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-5 w-5 text-green-700" />
              </button>
            )}
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-xl p-8 text-center">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Experience Videos Coming Soon
            </h3>
            <p className="text-gray-600">
              We are preparing exciting experience videos for you. Please check
              back later!
            </p>
          </div>
        )}
      </div>

      {/* Hide Scrollbar */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
      `}</style>
    </section>
  );
};

export default Experience;
