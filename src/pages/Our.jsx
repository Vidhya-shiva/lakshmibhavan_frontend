import React from "react";
import { motion } from "framer-motion";
import { Utensils, Target, Eye } from "lucide-react";
import Menu from "../pages/Menu";

const Restaurant = () => {
  return (
    <div className="w-full bg-white">
      {/* ================== BANNER ================== */}
      <div className="w-full h-[200px] md:h-[350px] relative">
        <img
          src="https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=2070"
          alt="Sweet Shop Banner"
          className="w-full h-full object-cover rounded-b-xl"
        />
        <div className="absolute inset-0 bg-black/50 flex justify-center items-center rounded-b-xl">
          <h1 className="text-white text-4xl md:text-6xl font-bold tracking-wide">
            Our Restaurant
          </h1>
        </div>
      </div>

      {/* ================== ABOUT SECTION ================== */}
      <div className="max-w-6xl mx-auto px-5 py-16 md:py-24">
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl text-green-700 font-bold mb-6 text-center"
        >
          Sri Lakshmi Bhavan Sweet
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-lg text-slate-700 leading-relaxed text-center max-w-3xl mx-auto"
        >
          Sri Lakshmi Bhavan Sweet Shop is a celebration of traditional Indian
          sweets crafted with purity, passion, and the finest ingredients. From
          timeless classics to festive delights, every sweet is prepared using
          authentic methods that preserve rich flavors and deliver unmatched
          freshness in every bite.
        </motion.p>
      </div>
      <Menu />

      {/* ================== COMPANY SECTION ================== */}
      <div className="max-w-6xl mx-auto px-5 pb-16 md:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center"
        >
          <img
            src="https://images.unsplash.com/photo-1543353071-087092ec393a?q=80&w=2069"
            alt="Sweet Shop"
            className="w-full rounded-2xl shadow-md"
          />

          <div>
            <h3 className="text-2xl text-green-700 font-semibold mb-4">Our Sweet Legacy</h3>
            <p className="mt-3 leading-relaxed text-slate-700">
              Sri Lakshmi Bhavan Sweet Shop carries forward the rich heritage of
              Indian mithai craftsmanship. Each sweet—from ghee-loaded
              traditional favorites to special festival varieties—is made with
              precision, love, and uncompromised quality. We honor age-old
              recipes while ensuring high hygiene and premium taste.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 py-6">
              {/* Mission */}
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                className="p-8 rounded-2xl shadow-2xl hover:shadow-md transition bg-white"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Target className="text-red-600" size={26} />
                  <h3 className="text-xl text-green-700 font-semibold">Our Mission</h3>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  To create premium Indian sweets with pure ingredients offering
                  freshness and a memorable taste experience.
                </p>
              </motion.div>

              {/* Vision */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7 }}
                className="p-8 rounded-2xl shadow-2xl hover:shadow-md transition bg-white"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Eye className="text-blue-600" size={26} />
                  <h3 className="text-xl text-green-700 font-semibold">Our Vision</h3>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  To be a beloved home for authentic Indian sweets blending
                  tradition with innovative new creations.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Restaurant;
