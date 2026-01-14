import React, { useState } from "react";

export default function Faq() {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqData = [
    { question: "What are your operating hours?", answer: "We are open from 7:00 AM to 10:30 PM every day, including weekends and holidays." },
    { question: "Do you offer home delivery?", answer: "Yes, we offer home delivery within a 5km radius. Delivery charges may apply based on distance." },
    { question: "Is parking available?", answer: "Yes, we have dedicated parking space for our customers. Valet parking is available during peak hours." },
    { question: "Do you accept online payments?", answer: "Yes, we accept all major credit/debit cards, UPI payments, digital wallets, and cash." },
    { question: "Do you cater for special events?", answer: "Absolutely! We provide catering services for weddings, corporate events, and private parties." },
    { question: "Is the restaurant vegetarian?", answer: "Yes, we are a pure vegetarian restaurant serving authentic South Indian cuisine." },
  ];

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="bg-white py-20 pt-1 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-12">
          <p className="text-sm uppercase tracking-[0.4em] text-[#8C8C8C]"></p>
          <h1 className="text-5xl font-bold text-green-700 mb-3">FAQ</h1>
          <p className="text-black font-medium">
            Frequently asked questions about Sri Lakshmi Bhavan
          </p>
          <div className="w-20 h-1 bg-[#E5C27F] mx-auto mt-4" />
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {faqData.map((faq, index) => (
            <div
              key={index}
              className="bg-white border border-black 2xl shadow-[0_15px_35px_rgba(0,0,0,0.05)] hover:border-[#2F5C3C] transition-all"
            >
              {/* Question Button */}
              <button
                className="w-full px-6 py-4 text-left flex justify-between items-center"
                onClick={() => toggleFAQ(index)}
              >
                <span className="font-semibold text-[#1F1F1F]">
                  {faq.question}
                </span>

                {/* Arrow */}
                <svg
                  className={`w-5 h-5 text-[#2F5C3C] transition-transform ${activeIndex === index ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* Answer */}
              {activeIndex === index && (
                <div className="px-6 pb-5 text-[#4B4B4B] leading-relaxed">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
