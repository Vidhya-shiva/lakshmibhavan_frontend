import React from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, Instagram,} from "lucide-react";

export default function Footer() {
  return (
    <footer className="font-poppins bg-black text-white overflow-x-hidden">
      {/* Main Footer Content */}
      <div className="max-w-6xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-15 w-full">
          {/* Company Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <div className="flex items-start">
              {/* Logo */}
              <div className="flex-shrink-0 -ml-2">
                <img 
                  src="https://z-cdn-media.chatglm.cn/files/d00439fe-725b-4b1a-a8d8-7587e47b8ed5_logo.png?auth_key=1864246071-1d46076dffd3439889ea5b1a8c101f16-0-539328678729d023fb3c025cd26dcdfb" 
                  alt="Sri Lakshmi Bhavan Logo" 
                  className="w-20 h-20 object-contain"
                />
              </div>
              {/* Company Name */}
              <div className="ml-2">
                <h2 className="text-2xl font-bold text-[#E2852E]">Sri Lakshmi Bhavan</h2>
              </div>
            </div>
            <p className="text-white font-bold">
              Authentic traditional snacks made with love and care. Bringing you the finest flavors since 2023.
            </p>
            <div className="flex space-x-4 pt-2">
    
              <a href="https://www.instagram.com/shree_lakshmi_mithai_bhavan?utm_source=qr&igsh=MTJ4dXdnbHptYXNuZA==" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                <Instagram size={20} />
              </a>
            </div>
          </motion.div>

          {/* Contact Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#E2852E]">Contact Us</h2>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapPin className="text-white font-bold mt-1" size={18} />
                <div className="text-white font-bold">
                  <p>4/92A, Selliyamman Nagar</p>
                  <p>Near Toll Plaza, Mettupatti</p>
                  <p>Kattuveppilaipatti, Salem</p>
                  <p>Tamil Nadu - 636111</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="text-white font-bold" size={18} />
                <a href="tel:7598450999" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                  7598450999
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="text-white font-bold" size={18} />
                <a href="mailto:suryamurugan9993@gmail.com" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                  suryamurugan9993@gmail.com
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Clock className="text-white font-bold" size={18} />
                <p className="text-white font-bold">Mon – Sun: 9:00 AM – 10:00 PM</p>
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#E2852E]">Quick Links</h2>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                  About Us
                </a>
              </li>
            
              <li>
                <a href="/our" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                  Our Restaurant
                </a>
              </li>
              <li>
                <a href="/contact" className="text-white font-bold hover:text-[#f4d289] transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Newsletter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold text-[#E2852E]">Newsletter</h2>
            <p className="text-white font-bold">
              Subscribe to get updates on new products and special offers.
            </p>
            <form className="space-y-3">
              <input
                type="email"
                placeholder="Your email address"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder:text-gray-400 focus:ring-2 focus:ring-[#E2852E] focus:border-[#E2852E] outline-none"
              />
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 0 25px rgba(226, 133, 46, 0.8)",
                }}
                whileTap={{ scale: 0.94 }}
                className="w-full bg-gradient-to-r from-[#E2852E] to-[#f4d289] text-black font-semibold py-3 rounded-lg transition border border-[#f4d289]/80"
              >
                Subscribe
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Copyright Section */}
      <div className="border-t border-gray-800 mt-8 py-6">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-white font-bold text-sm">
              &copy; {new Date().getFullYear()} Sri Lakshmi Bhavan. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="/privacy-policy" className="text-white font-bold hover:text-[#f4d289] text-sm transition-colors">
                Privacy Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}