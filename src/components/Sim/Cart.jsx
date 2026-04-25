// src/pages/CartPage.jsx
import React, { useState } from "react";
import { Trash2, ShoppingCart } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useNavigate } from "react-router-dom";

const CartPage = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const [coupon, setCoupon] = useState("");
  const delivery = 149;
  const navigate = useNavigate();

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const discount = coupon === "SAVE10" ? subtotal * 0.1 : 0;
  const total = subtotal - discount + delivery;

  const formatINR = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const handleApplyCoupon = () => {
    if (coupon === "SAVE10") {
      alert("Coupon applied successfully!");
    } else {
      alert("Invalid coupon code!");
    }
  };
  const getImageUrl = (image) => {
    if (!image) {
      return "https://via.placeholder.com/80x80?text=No+Image";
    }

    // Already full URL
    if (image.startsWith("http")) {
      return image;
    }

    // Backend base URL (change in production)
    const BASE_URL =
      import.meta.env.VITE_BACKEND_URL?.replace("/api", "") ||
      "http://localhost:5000";

    return `${BASE_URL}${image}`;
  };

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      clearCart();
    }
  };



  return (
    <div className="bg-gray-50  py-10 px-4 sm:px-6 lg:px-16">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center  mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Shopping Cart
          </h1>
          {cartItems.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="mx-auto text-gray-400 mb-4" size={64} />
            <p className="text-center text-gray-600 text-lg mb-6">Your cart is empty.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Side - Cart Items */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-4 sm:p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm sm:text-base">
                  <thead>
                    <tr className="border-b text-gray-600 text-xs sm:text-sm">
                      <th className="pb-3">Product</th>
                      <th className="pb-3 hidden sm:table-cell">Price</th>
                      <th className="pb-3 hidden sm:table-cell">Quantity</th>
                      <th className="pb-3 hidden sm:table-cell">Total</th>
                      <th className="pb-3 hidden sm:table-cell">Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b last:border-none hover:bg-gray-50 transition-all"
                      >
                        {/* Product Info */}
                        <td className="py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="w-20 h-20 rounded-xl bg-gray-200 flex items-center justify-center mx-auto sm:mx-0 overflow-hidden">
                            <img
                              src={getImageUrl(item.image)}
                              alt={item.name}
                              className="w-full h-full object-cover rounded-xl"
                              onError={(e) => {
                                e.currentTarget.src =
                                  "https://via.placeholder.com/80x80?text=No+Image";
                              }}
                            />

                          </div>
                          <div className="text-center sm:text-left">
                            <p className="font-semibold text-gray-800 text-sm sm:text-base">
                              {item.name}
                            </p>
                            <p className="text-xs text-gray-500 mb-2 sm:mb-0">
                              {item.description}
                            </p>

                            {/* Mobile view price/quantity/remove */}
                            <div className="flex justify-center sm:hidden gap-4 mt-1">
                              <p className="text-gray-700 font-medium">
                                {formatINR(item.price)}
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="px-2 py-1 border rounded hover:bg-gray-100"
                                >
                                  -
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="px-2 py-1 border rounded hover:bg-gray-100"
                                >
                                  +
                                </button>
                              </div>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* Desktop view controls */}
                        <td className="py-4 text-gray-700 font-medium hidden sm:table-cell">
                          {formatINR(item.price)}
                        </td>

                        <td className="py-4 hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="px-2 py-1 border rounded hover:bg-gray-100"
                            >
                              -
                            </button>
                            <span>{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="px-2 py-1 border rounded hover:bg-gray-100"
                            >
                              +
                            </button>
                          </div>
                        </td>

                        <td className="py-4 text-gray-700 font-medium hidden sm:table-cell">
                          {formatINR(item.price * item.quantity)}
                        </td>

                        <td className="py-4 hidden sm:table-cell">
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Side - Summary */}
            <div className="space-y-6">
              {/* Coupon Section */}


              {/* Total Section */}
              <div className="bg-white shadow rounded-2xl p-5 sm:p-6">
                <h2 className="font-semibold text-gray-800 mb-4 text-sm sm:text-base">
                  Order Summary
                </h2>
                <div className="space-y-2 text-sm sm:text-base text-gray-700">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>{formatINR(delivery)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between">
                      <span>Discount</span>
                      <span className="text-green-600">
                        -{formatINR(discount)}
                      </span>
                    </div>
                  )}
                  <div className="border-t pt-3 flex justify-between font-semibold text-gray-900 text-base">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => navigate("/checkout")}
                  className="mt-5 w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition text-sm sm:text-base"
                >
                  Proceed to Checkout
                </button>

                {/* Continue Shopping */}
                <button
                  onClick={() => navigate("/")}
                  className="mt-3 w-full border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition text-sm sm:text-base"
                >
                  Continue Shopping
                </button>

                {/* Payment Logos */}
                <div className="mt-4 text-xs sm:text-sm text-gray-600">
                  <p className="mb-2">We Accept:</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                      alt="PayPal"
                      className="h-4 sm:h-5"
                    />
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg"
                      alt="Visa"
                      className="h-4 sm:h-5"
                    />
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                      alt="Mastercard"
                      className="h-4 sm:h-5"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;