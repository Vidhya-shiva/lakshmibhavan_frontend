import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from 'react-router-dom';

// import saree1 from "../../assets/sarees/saree1.jpg";
// import saree2 from "../../assets/sarees/saree2.jpg";
// import saree3 from "../../assets/sarees/saree3.jpg";
// import saree4 from "../../assets/sarees/saree4.jpg";
// import saree5 from "../../assets/sarees/saree5.jpg";
// import saree6 from "../../assets/sarees/saree6.jpg";
// import saree7 from "../../assets/sarees/saree7.jpg";
// import saree8 from "../../assets/sarees/saree8.jpg";
// import saree9 from "../../assets/sarees/saree9.jpg";
// import saree10 from "../../assets/sarees/saree10.jpg";

const ViewAllCategories = () => {
  const navigate = useNavigate();
  
  const categories = [
    // { name: "Kadhi cotton", img: saree1, path: "/products/kadhi-cotton" },
    // { name: "Kalamkari cotton", img: saree2, path: "/products/kalamkari-cotton" },
    // { name: "Nizam border cotton", img: saree3, path: "/products/nizam-border-cotton" },
    // { name: "Wedding Silk Saree", img: saree4, path: "/products/wedding-saree" },
    // { name: "Soft silk saree", img: saree5, path: "/products/soft-silk-saree" },
    // { name: "Designer silk saree", img: saree6, path: "/products/designer-silk-saree" },
    // { name: "Mangalgiri kalamkari", img: saree7, path: "/products/mangalgiri-kalamkari-cotton" },
    // { name: "Chettinad cotton", img: saree8, path: "/products/chettinad-cotton" },
    // { name: "Pochampally cotton", img: saree9, path: "/products/pochampally-cotton" },
    // { name: "Silk saree", img: saree10, path: "/products/silk-saree" },
  ];

  // Individual image position fixes
  const getImageStyle = (name) => {
    switch (name) {
      case "Wedding Silk Saree":
        return {
          objectPosition: "center 25%",
          transform: "scale(1.15)",
        };
      case "Kalamkari cotton":
        return {
          objectPosition: "center 40%",
          transform: "scale(1.22)",
        };
      default:
        return {
          objectPosition: "center top",
          transform: "scale(1.1)",
        };
    }
  };

  const handleViewMainCategories = () => {
    navigate('/');
  };

  const handleCategoryClick = (path) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-white py-8 md:py-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-2xl md:text-4xl font-bold text-[#7f2929] mb-2 md:mb-4">All Saree Categories</h1>
          <p className="text-sm md:text-lg text-black max-w-2xl mx-auto px-4">
            Explore our complete collection of traditional and contemporary sarees
          </p>
        </div>

        {/* Category Grid - 2 columns on mobile, more on larger screens */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-6 mb-12 md:mb-16">
          {categories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-lg md:rounded-xl shadow-md md:shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
              onClick={() => handleCategoryClick(category.path)}
            >
              <div className="relative h-32 md:h-48 overflow-hidden">
                <img
                  src={category.img}
                  alt={category.name}
                  className="w-full h-full object-cover"
                  style={{
                    aspectRatio: "1/1",
                    ...getImageStyle(category.name),
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-2 md:p-4">
                  <h3 className="text-white font-semibold md:font-bold text-xs md:text-lg leading-tight">
                    {category.name}
                  </h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* View Main Categories Button */}
        <div className="text-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleViewMainCategories}
            className="bg-[#7f2929] text-white font-bold py-2 md:py-3 px-6 md:px-8 rounded-full shadow-lg transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-[#7f2929] focus:ring-opacity-50 text-sm md:text-base"
          >
            Back to Home
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default ViewAllCategories;