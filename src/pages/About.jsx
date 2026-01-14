import React from "react";
import { motion } from "framer-motion";
import background from "../assets/about.jpg";
import missionImage from "../assets/mission.jpg";
import ourstoryImage from "../assets/our.jpg";

export default function About() {
  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7 } },
  };

  return (
    <div className="font-poppins bg-[white] text-[var(--text-dark)] overflow-x-hidden">

      {/* 🌟 HERO SECTION — CLEAN IMAGE ONLY */}
      <section className="relative h-[450px] md:h-[520px]">
        <motion.img
          src={background}
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover rounded-b-3xl"
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4 }}
        />
      </section>

      {/* ----------------------------- */}
      {/* 🍃 OUR STORY SECTION */}
      {/* ----------------------------- */}

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-5"
          >
            <h2 className="text-6xl font-bold mb-4 text-green-700 relative">
              OUR STORY
              <span className="absolute -bottom-2 left-0 w-24 h-[3px] bg-[var(--accent)]" />
            </h2>

            <p className="text-lg leading-relaxed">
              Since our humble beginnings in 1980, Sri Lakshmi Bhavan has been
              devoted to crafting sweets that blend tradition with soulful taste.
              What began as a small sweet shop is now a symbol of purity and trust.
            </p>

            <p className="text-[var(--muted-text)] text-lg leading-relaxed">
              Each delicacy is made with love, care, and unforgettable authentic
              flavors that connect generations.
            </p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500]" >
            <img
              src={ourstoryImage}
              alt="Our Story"
              className="w-full h-[360px] object-cover hover:scale-105 transition duration-700"
            />
            {/* Shadow overlay for depth */}
            <div className="absolute inset-0 rounded-3xl shadow-[inset_0_2px_15px_rgba(0,0,0,0.1)] pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* ----------------------------- */}
      {/* 🎯 MISSION SECTION */}
      {/* ----------------------------- */}

      <section className="py-20 bg-[white] rounded-3xl shadow-sm">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">

          <motion.div
            className="relative rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500]"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <img
              src={missionImage}
              alt="Mission"
              className="w-full h-[360px] object-cover hover:scale-105 transition duration-700"
            />
            {/* Shadow overlay for depth */}
            <div className="absolute inset-0 rounded-3xl shadow-[inset_0_2px_15px_rgba(0,0,0,0.1)] pointer-events-none" />
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-5"
          >
            <h2 className="text-6xl font-bold text-green-700 relative">
              OUR MISSION
              <span className="absolute -bottom-2 left-0 w-24 h-[3px] bg-[white]" />
            </h2>

            <p className="text-lg leading-relaxed">
              To bring sweetness into every moment with the perfect balance of
              flavor, purity, and craftsmanship.
            </p>

            <p className="text-[var(--muted-text)] text-lg leading-relaxed">
              We preserve tradition while innovating flavors that delight the modern
              palate.
            </p>
          </motion.div>

        </div>
      </section>

      {/* ----------------------------- */}
      {/* 🌿 CORE VALUES */}
      {/* ----------------------------- */}

      <section className="py-24 text-center">
        <motion.h2
          className="text-4xl font-semibold text-green-700 mb-12 relative inline-block"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          Our Core Values
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-[white]" />
        </motion.h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 px-6 max-w-6xl mx-auto">

          {[
            { icon: "🌿", title: "Tradition", desc: "Recipes loved for generations." },
            { icon: "💎", title: "Purity", desc: "Authentic ingredients, honest taste." },
            { icon: "✨", title: "Innovation", desc: "Blending classic with new flavors." },
            { icon: "🤝", title: "Trust", desc: "Consistency you can rely on." },
          ].map((item, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ scale: 1.07 }}
              className="bg-white p-8 rounded-2xl shadow-lg border border-[var(--card-border)] hover:shadow-xl transition-all duration-300"
            >
              <div className="text-5xl mb-3">{item.icon}</div>
              <h3 className="text-xl font-semibold text-[var(--header-text)] mb-2">{item.title}</h3>
              <p className="text-[var(--muted-text)] text-sm">{item.desc}</p>
            </motion.div>
          ))}

        </div>
      </section>

      {/* ----------------------------- */}
      {/* ⭐ WHY CHOOSE US */}
      {/* ----------------------------- */}

      <section className="py-20 bg-[white] rounded-t-3xl text-center border-t border-[var(--card-border)] shadow-sm">
        <h2 className="text-4xl font-semibold text-green-700 mb-8">
          Why Choose Us?
        </h2>
        <p className="max-w-3xl mx-auto text-lg text-[var(--muted-text)] mb-12">
          Every creation is crafted with devotion, purity, and premium quality.
        </p>

        <div className="flex flex-wrap text-black justify-center gap-8">
          {[
            "Premium Ingredients",
            "Authentic Taste",
            "Luxury Packaging",
            "Customer Delight",
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.07 }}
              className="bg-white p-8 rounded-2xl shadow-lg border border-[var(--card-border)] hover:shadow-xl transition-all duration-300 w-64"
            >
              <h3 className="text-lg font-semibold text-green-700 mb-2">{feature}</h3>
              <p className="text-[var(--muted-text)] text-sm">
                Crafted with care and consistency.
              </p>
            </motion.div>
          ))}
        </div>
      </section>

    </div>
  );
}