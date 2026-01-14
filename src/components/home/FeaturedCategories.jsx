import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiHeart, FiStar } from "react-icons/fi";
import { GiCandyCanes, GiChocolateBar, GiCupcake, GiCakeSlice } from "react-icons/gi";

import saree1 from "../../assets/category.jpg";
import saree2 from "../../assets/category1.jpg";
import saree3 from "../../assets/category2.webp";
import saree4 from "../../assets/category3.jpg";

const FeaturedCategories = () => {
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState(null);

  const categories = [
    {
      id: 1,
      name: "Signature Sweets",
      image: saree1,
      description: "Nutritious, tasty, guilt-free snacks",
      icon: <GiCandyCanes />,
      color: "from-orange-400 to-red-500",
      wallColor: "bg-orange-100",
      accentColor: "bg-orange-600",
      accentColorRgb: "234, 88, 12",
      badge: "Premium",
      path: "/products/Signature-sweets"
    },
    {
      id: 2,
      name: "Sweets",
      image: saree2,
      description: "Classic sweets made with pure ingredients",
      icon: <GiCakeSlice />,
      color: "from-amber-600 to-yellow-700",
      wallColor: "bg-amber-100",
      accentColor: "bg-amber-700",
      accentColorRgb: "180, 83, 9",
      badge: "Bestseller",
      path: "/products/Sweets"
    },
    {
      id: 3,
      name: "Savouries",
      image: saree3,
      description: "Crunchy, flavorful snacks to enjoy anytime",
      icon: <GiCupcake />,
      color: "from-yellow-500 to-orange-500",
      wallColor: "bg-yellow-100",
      accentColor: "bg-yellow-600",
      accentColorRgb: "202, 138, 4",
      badge: "Spicy",
      path: "/products/Savouries"
    },
    {
      id: 4,
      name: "Healthy Snacks",
      image: saree4,
      description: "Healthy & nutritious snacks",
      icon: <GiChocolateBar />,
      color: "from-green-500 to-teal-600",
      wallColor: "bg-green-100",
      accentColor: "bg-green-600",
      accentColorRgb: "22, 163, 74",
      badge: "Healthy",
      path: "/products/healthy-snacks"
    }
  ];

  const handleCategoryClick = (path) => {
    navigate(path);
  };

  return (
    <div className="relative py-8 sm:py-12 bg-white overflow-hidden">
      {/* Sky with clouds */}
      <div className="absolute top-0 left-0 right-0 h-32 sm:h-40 bg-white to-transparent">
        <div className="absolute top-6 sm:top-8 left-10 sm:left-20 w-24 sm:w-32 h-12 sm:h-16 bg-white rounded-full opacity-60 blur-md"></div>
        <div className="absolute top-8 sm:top-12 right-20 sm:right-32 w-32 sm:w-40 h-16 sm:h-20 bg-white rounded-full opacity-50 blur-md"></div>
        <div className="absolute top-4 sm:top-6 left-1/2 w-20 sm:w-28 h-10 sm:h-14 bg-white rounded-full opacity-55 blur-md"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-green-700 mb-2 sm:mb-5">
            Featured Categories
          </h1>
          <div className="w-12 sm:w-16 md:w-24 h-1 bg-amber-500 mx-auto rounded-full"></div>
          <p className="text-gray-600 text-xs sm:text-sm mt-2 sm:mt-3 max-w-2xl mx-auto">
            Discover our handcrafted treats made with love and traditional recipes
          </p>
        </motion.div>

        {/* Street Market with Realistic Shops - Full Width Grid */}
        <div className="relative">
          {/* Street Ground with pavement */}
          <div className="absolute inset-x-0 bottom-0 h-12 sm:h-16 z-0">
            {/* Pavement */}
            <div className="absolute inset-x-0 bottom-0 h-8 sm:h-12 bg-gradient-to-b from-gray-400 via-gray-500 to-gray-600 shadow-2xl">
              {/* Pavement tiles pattern */}
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 30px, rgba(0,0,0,0.2) 30px, rgba(0,0,0,0.2) 31px), repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,0,0,0.2) 40px, rgba(0,0,0,0.2) 41px)'
              }}></div>
              {/* Road marking */}
              <div className="absolute top-1 sm:top-2 left-0 right-0 h-1 bg-yellow-400 opacity-70"></div>
            </div>
            {/* Pavement shadow */}
            <div className="absolute bottom-8 sm:bottom-12 left-0 right-0 h-3 sm:h-4 bg-gradient-to-t from-black/20 to-transparent"></div>
          </div>
          
          {/* Four Categories Grid - Full Width */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 py-6 sm:py-8 px-2 sm:px-4 relative z-10">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                onMouseEnter={() => setHoveredId(category.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleCategoryClick(category.path)}
                className="cursor-pointer perspective-1000"
              >
                {/* 3D Realistic Shop Building */}
                <div 
                  className="relative transform transition-all duration-500 hover:-translate-y-2 sm:hover:-translate-y-3 hover:scale-[1.02] sm:hover:scale-105"
                  style={{
                    transformStyle: 'preserve-3d'
                  }}
                >
                  
                  {/* Shop Roof - Slanted with 3D effect */}
                  <div className="relative w-full mb-1">
                    {/* Main roof structure */}
                    <div className="relative h-8 sm:h-10 md:h-12 flex justify-center">
                      {/* Back roof panel */}
                      <div 
                        className={`absolute top-0 ${category.accentColor} opacity-70`}
                        style={{
                          width: '90%',
                          height: '30px',
                          clipPath: 'polygon(10% 100%, 50% 0%, 90% 100%)',
                          transform: 'translateZ(-10px)',
                          filter: 'brightness(0.7)'
                        }}
                      ></div>
                      
                      {/* Front roof panel */}
                      <div 
                        className={`relative ${category.accentColor} shadow-2xl`}
                        style={{
                          width: '100%',
                          height: '30px',
                          clipPath: 'polygon(5% 100%, 50% 0%, 95% 100%)',
                          background: `linear-gradient(135deg, rgb(${category.accentColorRgb}) 0%, rgba(0,0,0,0.3) 100%)`
                        }}
                      >
                        {/* Roof texture lines */}
                        <div className="absolute inset-0 opacity-30" style={{
                          backgroundImage: 'repeating-linear-gradient(180deg, transparent, transparent 3px, rgba(255,255,255,0.3) 3px, rgba(255,255,255,0.3) 4px)'
                        }}></div>
                        
                        {/* Roof edge highlight */}
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
                      </div>
                      
                      {/* Roof ornament */}
                      <div className={`absolute -top-1 sm:-top-2 left-1/2 transform -translate-x-1/2 w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 ${category.accentColor} rounded-full shadow-lg border-2 border-white flex items-center justify-center`}>
                        <span className="text-white text-xs font-bold">★</span>
                      </div>
                    </div>
                    
                    {/* Hanging signboard */}
                    <div className="absolute -bottom-4 sm:-bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2 z-10">
                      <div className="relative">
                        {/* Chain */}
                        <div className="absolute left-1/2 -top-3 sm:-top-4 md:-top-6 transform -translate-x-1/2 w-0.5 h-3 sm:h-4 md:h-6 bg-gray-600"></div>
                        {/* Sign board */}
                        <div className={`${category.accentColor} text-white px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 rounded-lg shadow-xl border-2 border-white/30`}>
                          <span className="text-xs font-bold whitespace-nowrap">{category.badge}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Shop Name Board */}
                  <div className={`${category.accentColor} py-1.5 sm:py-2 md:py-3 px-2 sm:px-3 md:px-4 shadow-xl relative overflow-hidden`}>
                    {/* Wood texture */}
                    <div className="absolute inset-0 opacity-20" style={{
                      backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)'
                    }}></div>
                    <h3 className="text-xs sm:text-sm md:text-base font-bold text-center text-white relative z-10 truncate drop-shadow-lg">
                      {category.name}
                    </h3>
                    {/* Decorative corners */}
                    <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-white/50"></div>
                    <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-white/50"></div>
                    <div className="absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l border-white/50"></div>
                    <div className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-white/50"></div>
                  </div>
                  
                  {/* Shop Building - 3D Structure */}
                  <div className="relative bg-gradient-to-br from-amber-50 to-amber-100 shadow-2xl" style={{
                    boxShadow: '0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)'
                  }}>
                    
                    {/* Side Pillars */}
                    <div className="absolute left-0 top-0 bottom-0 w-2 sm:w-3 md:w-4 bg-gradient-to-r from-amber-700 to-amber-600 shadow-inner"></div>
                    <div className="absolute right-0 top-0 bottom-0 w-2 sm:w-3 md:w-4 bg-gradient-to-l from-amber-700 to-amber-600 shadow-inner"></div>
                    
                    {/* Main Display Window */}
                    <div className="relative m-2 sm:m-3 md:m-5 mb-1 sm:mb-2 md:mb-4">
                      {/* Window Frame */}
                      <div className="relative bg-amber-900 p-1 sm:p-1.5 md:p-2 rounded-lg shadow-xl">
                        {/* Glass Display */}
                        <div className="relative h-20 sm:h-24 md:h-48 overflow-hidden rounded-md bg-white shadow-inner">
                          {/* Product Image */}
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-full h-full object-cover"
                          />
                          
                          {/* Glass reflection effect */}
                          <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-black/10 pointer-events-none"></div>
                          
                          {/* Window glare */}
                          <div className="absolute top-1 sm:top-2 md:top-4 left-1 sm:left-2 md:left-4 w-8 sm:w-12 md:w-24 h-8 sm:h-12 md:h-24 bg-white/30 rounded-full blur-lg sm:blur-xl md:blur-2xl"></div>
                          <div className="absolute bottom-1 sm:bottom-2 md:bottom-4 right-1 sm:right-2 md:right-4 w-6 sm:w-8 md:w-16 h-6 sm:h-8 md:h-16 bg-white/20 rounded-full blur-md sm:blur-lg md:blur-xl"></div>
                          
                          {/* Window panes grid */}
                          <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-amber-900/30 shadow-sm"></div>
                            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-amber-900/30 shadow-sm"></div>
                          </div>
                          
                          {/* Floating Icon */}
                          <motion.div 
                            animate={{ 
                              y: hoveredId === category.id ? -4 : 0,
                              rotate: hoveredId === category.id ? 10 : 0,
                              scale: hoveredId === category.id ? 1.05 : 1
                            }}
                            transition={{ duration: 0.3 }}
                            className={`absolute top-1 sm:top-2 md:top-4 right-1 sm:right-2 md:right-4 w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 ${category.wallColor} rounded-full flex items-center justify-center shadow-xl border-2 border-white`}
                          >
                            <span className={`text-sm sm:text-lg md:text-2xl ${category.accentColor.replace('bg-', 'text-')}`}>
                              {category.icon}
                            </span>
                          </motion.div>
                          
                          {/* Heart favorite button */}
                          <motion.div 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ 
                              scale: hoveredId === category.id ? 1 : 0,
                              opacity: hoveredId === category.id ? 1 : 0
                            }}
                            transition={{ duration: 0.2 }}
                            className="absolute top-1 sm:top-2 md:top-4 left-1 sm:left-2 md:left-4 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 bg-red-500 rounded-full flex items-center justify-center shadow-xl"
                          >
                            <FiHeart className="text-white fill-current text-xs sm:text-sm md:text-base" />
                          </motion.div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Shop Details Panel */}
                    <div className="px-2 sm:px-3 md:px-5 pb-1 sm:pb-2 md:pb-4">
                      <p className="text-xs text-center text-gray-700 font-medium mb-1 sm:mb-2 line-clamp-2">
                        {category.description}
                      </p>
                      
                      {/* Rating */}
                      <div className="flex items-center justify-center gap-0.5 sm:gap-1 bg-yellow-50 px-1.5 py-0.5 sm:px-2 sm:py-1 md:px-3 md:py-1.5 rounded-full shadow-sm border border-yellow-200">
                        <FiStar className="text-yellow-500 fill-current text-xs" />
                        <FiStar className="text-yellow-500 fill-current text-xs" />
                        <FiStar className="text-yellow-500 fill-current text-xs" />
                        <FiStar className="text-yellow-500 fill-current text-xs" />
                        <FiStar className="text-gray-300 text-xs" />
                        <span className="text-xs font-bold text-gray-700 ml-0.5">(4.2)</span>
                      </div>
                    </div>
                    
                    {/* Brick/wall texture */}
                    <div className="absolute inset-0 opacity-5 pointer-events-none" style={{
                      backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 12px, rgba(0,0,0,0.1) 12px, rgba(0,0,0,0.1) 13px), repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(0,0,0,0.1) 20px, rgba(0,0,0,0.1) 21px)'
                    }}></div>
                  </div>
                  
                  {/* Shop Foundation/Base */}
                  <div className="w-full h-3 sm:h-4 md:h-5 bg-gradient-to-b from-stone-600 to-stone-700 shadow-xl relative">
                    {/* Foundation texture */}
                    <div className="absolute inset-0 opacity-30" style={{
                      backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 8px, rgba(0,0,0,0.3) 8px, rgba(0,0,0,0.3) 9px)'
                    }}></div>
                  </div>
                  
                  {/* Ground Shadow */}
                  <div className="absolute -bottom-1 sm:-bottom-2 left-1/2 transform -translate-x-1/2 w-full h-2 sm:h-3 md:h-4 bg-black/30 blur-lg sm:blur-xl rounded-full -z-10"></div>
                  
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default FeaturedCategories;