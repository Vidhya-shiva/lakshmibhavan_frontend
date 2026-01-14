// React Contact Component
// White & Gold Theme + WhatsApp Integration
import React, { useState } from "react";
import { motion } from "framer-motion";

export default function Contact() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(""); // Added email state
  const [message, setMessage] = useState("");

  // WhatsApp Integration
  const handleWhatsApp = () => {
    const whatsappNumber = "7598450999"; // your number
    const text =
      `Hello, my name is ${name || "N/A"}.\n` +
      `Email: ${email || "N/A"}\n` + // Added email to message
      `Phone: ${phone || "N/A"}\n` +
      `Message: ${message || "N/A"}`;

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="font-poppins bg-[white] from-white via-gray-50 to-gray-100 text-gray-800 overflow-x-hidden">
      {/* HEADER */}
      <motion.header
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center bg-gradient-to-r from-amber-50 via-amber-100 to-amber-200 text-amber-900 py-16 rounded-b-[40px] shadow-lg border-b border-amber-300"
      >
        <motion.h1
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.7 }}
          className="text-5xl font-extrabold text-green-700 tracking-wide"
        >
          Contact Us
        </motion.h1>
        <p className="text-lg opacity-90 mt-3 font-medium text-amber-800">
          We'd Love to Hear From You — Let's Connect!
        </p>
      </motion.header>

      {/* CONTENT */}
      <section className="max-w-6xl mx-auto px-6 md:px-12 py-16 grid lg:grid-cols-2 gap-12">
        {/* LEFT DETAILS */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="bg-white p-8 rounded-2xl shadow-lg border border-amber-200 hover:shadow-xl transition-all"
        >
          <h2 className="text-3xl font-bold text-green-700 mb-6 flex items-center gap-3">
            <span className="inline-block w-2 h-10 rounded-full bg-amber-500" />
            <span>Get in Touch</span>
          </h2>

          <div className="space-y-6 text-gray-700">
            <div>
              <h3 className="text-xl font-semibold text-green-700 mb-2">
                Main Office
              </h3>
              <p className="leading-relaxed text-gray-600">
                Building No/Flat No: 4/92A <br />
                Road/Street: Selliyamman Nagar, Near Toll Plaza, Mettupatti <br />
                Nearby Landmark: Seshanchavadi Sub Post Office <br />
                City/Town/Village: Kattuveppilaipatti <br />
                District: Salem <br />
                State: Tamil Nadu <br />
                PIN Code: 636111
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-green-700 mb-2">
                Call Us / WhatsApp
              </h3>
              <p className="text-lg font-medium text-gray-800">7598450999</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-green-700 mb-2">
                Email
              </h3>
              <p className="text-gray-800">suryamurugan9993@gmail.com</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-green-700 mb-2">
                Working Hours
              </h3>
              <p className="text-gray-600">Mon – Sun : 9:00 AM – 10:00 PM</p>
            </div>
          </div>
        </motion.div>

        {/* RIGHT FORM + WHATSAPP BUTTON */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="bg-white p-8 rounded-2xl shadow-lg border border-amber-200 hover:shadow-xl transition-all"
        >
          <h2 className="text-3xl font-bold text-green-800 mb-6 flex items-center gap-3">
            <span className="inline-block w-2 h-10 rounded-full bg-amber-500" />
            <span>Send Us a Message</span>
          </h2>

          <form className="space-y-6">
            <div>
              <label className="block text-sm text-gray-600 mb-2 font-medium">
                Name
              </label>
              <input
                type="text"
                placeholder="Your Name"
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-amber-300 rounded-lg px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2 font-medium">
                Email
              </label>
              <input
                type="email"
                placeholder="your.email@example.com"
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-amber-300 rounded-lg px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2 font-medium">
                Phone
              </label>
              <input
                type="tel"
                placeholder="7598450999"
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-amber-300 rounded-lg px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2 font-medium">
                Message
              </label>
              <textarea
                rows="4"
                placeholder="Your message..."
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-white border border-amber-300 rounded-lg px-4 py-3 resize-none"
              ></textarea>
            </div>

            {/* WhatsApp Button */}
            <motion.button
              type="button"
              onClick={handleWhatsApp}
              whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(16,185,129,0.4)" }}
              whileTap={{ scale: 0.94 }}
              className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg border border-green-700 transition-all"
            >
              Send WhatsApp Message
            </motion.button>
          </form>
        </motion.div>
      </section>

      {/* MAP */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative w-full h-[400px] mt-8 px-0"
      >
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="rounded-2xl overflow-hidden border border-amber-300 shadow-lg bg-white">
            <iframe
              title="Google Map"
              className="w-full h-[400px]"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3916.239175389075!2d78.13243777481266!3d9.929789890190621!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b00c59789e3d7ad%3A0xd3a2d43c1a3b3310!2sMadurai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1706976510000!5m2!1sen!2sin"
              allowFullScreen
              loading="lazy"
            ></iframe>
          </div>
        </div>
      </motion.section>

      {/* ADDITIONAL CONTACT INFO */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="max-w-6xl mx-auto px-6 md:px-12 py-12"
      >
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-amber-200">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
            <span className="inline-block w-2 h-10 rounded-full bg-green-700" />
            <span className="text-green-700">Why Choose Us?</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="p-4">
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-amber-600 text-xl">✓</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Quick Response</h3>
              <p className="text-gray-600">We respond to all inquiries within 24 hours</p>
            </div>
            <div className="p-4">
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-amber-600 text-xl">★</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Expert Support</h3>
              <p className="text-gray-600">Professional and knowledgeable team</p>
            </div>
            <div className="p-4">
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-amber-600 text-xl">⚡</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Fast Service</h3>
              <p className="text-gray-600">Quick turnaround for all your needs</p>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}