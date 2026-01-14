import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useCart } from "../../context/CartContext";
import { useOrders } from "../../context/OrderContext";
import { createOrder, clearSuccess } from "../../redux/slices/orderSlice";
import axios from "axios";

// ✅ Use environment variable for API URL
const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const { cartItems, clearCart } = useCart();
  const { addOrder, updateUserProfile, user } = useOrders();
  const { currentOrder, loading, success, error } = useSelector((state) => state.orders);
  
  const [coupon, setCoupon] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Online Gateway");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [shipping, setShipping] = useState(100);
  const [orderDetails, setOrderDetails] = useState(null);

  // Form fields state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    address2: "",
    country: "",
    state: "",
    city: "",
    postcode: "",
    phone: "",
    additionalInfo: ""
  });

  // State-based shipping costs with display names and values
  const stateOptions = [
    { value: "", label: "Select State*", shipping: 100 },
    { value: "tamil_nadu", label: "Tamil Nadu", shipping: 50 },
    { value: "andhra_pradesh", label: "Andhra Pradesh", shipping: 80 },
    { value: "kerala", label: "Kerala", shipping: 80 },
    { value: "telangana", label: "Telangana", shipping: 80 },
    { value: "karnataka", label: "Karnataka", shipping: 80 },
    { value: "other", label: "Other State", shipping: 100 }
  ];

  // Calculate shipping cost based on state
  useEffect(() => {
    if (formData.state) {
      const selectedState = stateOptions.find(state => state.value === formData.state);
      if (selectedState) {
        setShipping(selectedState.shipping);
      } else {
        setShipping(100);
      }
    } else {
      setShipping(100);
    }
  }, [formData.state]);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const discount = coupon === "SAVE10" ? subtotal * 0.1 : 0;
  const total = subtotal - discount + shipping;

  const formatINR = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  // Check if user is logged in
  useEffect(() => {
    if (!user) {
      alert('Please login to place an order');
      window.location.href = '/auth';
    }
  }, [user]);

  // Handle successful order creation
  useEffect(() => {
    if (success && currentOrder && !orderPlaced) {
      setOrderPlaced(true);
      
      const stateDisplayName = stateOptions.find(s => s.value === formData.state)?.label || formData.state;
      
      const orderData = {
        customer: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email || user?.email || "customer@example.com",
          phone: formData.phone,
          address: `${formData.address}${formData.address2 ? ', ' + formData.address2 : ''}, ${formData.city}, ${stateDisplayName}, ${formData.country} - ${formData.postcode}`
        },
        products: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          category: item.category || "General",
          quantity: item.quantity,
          price: item.price,
          image: item.image
        })),
        total: total,
        paymentMethod: paymentMethod,
        subtotal: subtotal,
        shipping: shipping,
        discount: discount,
        orderId: currentOrder.id
      };
      
      setOrderDetails(orderData);
      addOrder(orderData);
      
      updateUserProfile({
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email || user?.email,
        phone: formData.phone,
        address: {
          street: formData.address,
          street2: formData.address2,
          city: formData.city,
          state: stateDisplayName,
          zipCode: formData.postcode,
          country: formData.country
        }
      });
      
      if (clearCart) {
        clearCart();
      }

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        address: "",
        address2: "",
        country: "",
        state: "",
        city: "",
        postcode: "",
        phone: "",
        additionalInfo: ""
      });
      setPaymentMethod("Online Gateway");
      setCoupon("");
      
      setShowSuccessModal(true);
    }
  }, [success, currentOrder, orderPlaced, addOrder, updateUserProfile, formData, cartItems, total, paymentMethod, subtotal, shipping, discount, clearCart, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Razorpay Payment Handler
  const handleRazorpayPayment = async (orderData) => {
    try {
      setProcessingPayment(true);

      if (typeof window.Razorpay === 'undefined') {
        alert('Payment gateway is not available. Please try again later.');
        setProcessingPayment(false);
        return;
      }

      // ✅ FIXED: Use API_URL instead of hardcoded localhost
      const { data: razorpayOrderData } = await axios.post(
        `${API_URL}/payment/create-order`,
        {
          amount: total,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
          notes: {
            customerName: `${formData.firstName} ${formData.lastName}`,
            email: formData.email || user?.email
          }
        }
      );

      // ✅ FIXED: Use API_URL instead of hardcoded localhost
      const { data: keyData } = await axios.get(`${API_URL}/payment/key`);

      const options = {
        key: keyData.key,
        amount: razorpayOrderData.data.amount,
        currency: razorpayOrderData.data.currency,
        name: 'Sree Lakshmi Bhavan',
        description: 'Order Payment',
        order_id: razorpayOrderData.data.id,
        handler: async function (response) {
          try {
            // ✅ FIXED: Use API_URL instead of hardcoded localhost
            const verifyResponse = await axios.post(
              `${API_URL}/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderData: {
                  ...orderData,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id
                }
              }
            );

            if (verifyResponse.data.success) {
              setOrderPlaced(true);
              
              const completeOrderData = {
                ...orderData,
                id: verifyResponse.data.data._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id
              };
              setOrderDetails(completeOrderData);
              
              addOrder(completeOrderData);

              updateUserProfile({
                name: `${formData.firstName} ${formData.lastName}`,
                email: formData.email || user?.email,
                phone: formData.phone,
                address: {
                  street: formData.address,
                  street2: formData.address2,
                  city: formData.city,
                  state: stateOptions.find(s => s.value === formData.state)?.label || formData.state,
                  zipCode: formData.postcode,
                  country: formData.country
                }
              });

              if (clearCart) {
                clearCart();
              }

              setFormData({
                firstName: "",
                lastName: "",
                email: "",
                address: "",
                address2: "",
                country: "",
                state: "",
                city: "",
                postcode: "",
                phone: "",
                additionalInfo: ""
              });
              setPaymentMethod("Online Gateway");
              setCoupon("");
              
              setShowSuccessModal(true);
            } else {
              alert('Payment verification failed. Please contact support.');
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            alert('Payment verification failed. Please contact support.');
          } finally {
            setProcessingPayment(false);
          }
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email || user?.email,
          contact: formData.phone
        },
        theme: {
          color: '#2563eb'
        },
        modal: {
          ondismiss: function() {
            setProcessingPayment(false);
            alert('Payment cancelled');
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error('Razorpay payment error:', error);
      alert('Failed to initiate payment. Please try again.');
      setProcessingPayment(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!paymentMethod) {
      alert("Please select a payment method!");
      return;
    }

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    const stateDisplayName = stateOptions.find(s => s.value === formData.state)?.label || formData.state;
    
    const orderData = {
      customer: {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email || user?.email || "customer@example.com",
        phone: formData.phone,
        address: `${formData.address}${formData.address2 ? ', ' + formData.address2 : ''}, ${formData.city}, ${stateDisplayName}, ${formData.country} - ${formData.postcode}`
      },
      products: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category || "General",
        quantity: item.quantity,
        price: item.price,
        image: item.image
      })),
      total: total,
      paymentMethod: paymentMethod,
      subtotal: subtotal,
      shipping: shipping,
      discount: discount
    };

    if (paymentMethod === "Online Gateway") {
      handleRazorpayPayment(orderData);
    } else {
      dispatch(createOrder(orderData));
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    setOrderPlaced(false);
    setOrderDetails(null);
    dispatch(clearSuccess());
    window.location.href = '/';
  };

  useEffect(() => {
    if (error) {
      alert(`Failed to place order: ${error}`);
    }
  }, [error]);

  const currentStateDisplay = stateOptions.find(s => s.value === formData.state)?.label || "Not selected";

  const goToCart = () => {
    window.location.href = '/cart';
  };

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4 sm:px-6 lg:px-16">
      <div className="flex items-center mb-6">
        <button 
          onClick={goToCart}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mr-4"
          aria-label="Back to cart"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-7 sm:w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">
            Checkout
          </h1>
          <p className="text-gray-600 text-sm sm:text-base">
            There are {cartItems.length} products in your cart
          </p>
        </div>
      </div>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Billing Details */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-md p-5 sm:p-8">
          <h2 className="text-lg sm:text-xl font-semibold mb-6 text-gray-800">
            Billing Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              placeholder="First name*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              placeholder="Last name*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>

          <div className="mb-5">
            <input
              type="email"
              name="email"
              value={formData.email || user?.email || ''}
              onChange={handleInputChange}
              placeholder="Email address*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Address*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
            <input
              type="text"
              name="address2"
              value={formData.address2}
              onChange={handleInputChange}
              placeholder="Address line 2"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
            <select
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            >
              <option value="">Country*</option>
              <option>India</option>
              <option>USA</option>
              <option>UK</option>
            </select>

            <select
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            >
              {stateOptions.map((state) => (
                <option key={state.value} value={state.value}>
                  {state.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-5">
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="City/Town*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
            <input
              type="text"
              name="postcode"
              value={formData.postcode}
              onChange={handleInputChange}
              placeholder="Postcode / ZIP*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>

          <div className="mb-5">
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Phone*"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900"
              required
            />
          </div>

          <textarea
            name="additionalInfo"
            value={formData.additionalInfo}
            onChange={handleInputChange}
            rows="4"
            placeholder="Additional information"
            className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-gray-900 mb-5 resize-none"
          ></textarea>
        </div>

        {/* Order Summary & Payment */}
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white rounded-2xl shadow-md p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-800">
              Your Order
            </h2>

            <div className="border-b pb-3 mb-3 text-gray-600 text-sm font-semibold flex justify-between">
              <span>Product</span>
              <span>Subtotal</span>
            </div>

            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center py-2 text-gray-700 text-sm sm:text-base"
              >
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantity} × {formatINR(item.price)}
                  </p>
                </div>
                <p className="font-semibold">
                  {formatINR(item.price * item.quantity)}
                </p>
              </div>
            ))}

            <div className="border-t mt-3 pt-3 space-y-1 text-sm text-gray-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Cost (+)</span>
                <span>{formatINR(shipping)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Discount (-)</span>
                <span>-{formatINR(discount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 border-t pt-3">
                <span>Total Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm">
              <p className="font-medium text-blue-800">Shipping Information</p>
              <p className="text-blue-700">
                {formData.state ? 
                  `Shipping to ${currentStateDisplay}: ${formatINR(shipping)}` : 
                  'Select your state to see shipping cost'
                }
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Special rates: Tamil Nadu (₹50), Andhra Pradesh/Kerala/Telangana/Karnataka (₹80)
              </p>
            </div>
          </div>

          {/* Payment Section */}
          <div className="bg-white rounded-2xl shadow-md p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 text-gray-800">
              Payment
            </h2>

            <div className="space-y-3 text-sm text-gray-700">
              {["Cash on Delivery", "Online Gateway"].map(
                (method) => (
                  <label
                    key={method}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-gray-900"
                    />
                    {method}
                    {method === "Online Gateway" && (
                      <span className="text-xs text-blue-600">(Razorpay)</span>
                    )}
                  </label>
                )
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg"
                alt="Razorpay"
                className="h-5 sm:h-6"
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                alt="PayPal"
                className="h-5 sm:h-6"
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg"
                alt="Visa"
                className="h-5 sm:h-6"
              />
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg"
                alt="Mastercard"
                className="h-5 sm:h-6"
              />
            </div>

            <button
              type="submit"
              disabled={loading || processingPayment}
              className={`mt-6 w-full py-3 rounded-lg font-medium transition text-sm sm:text-base ${
                loading || processingPayment
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {processingPayment ? 'Processing Payment...' : loading ? 'Placing Order...' : 'Place an Order'}
            </button>
          </div>
        </div>
      </form>

      {/* Success Modal */}
      {showSuccessModal && orderDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                <svg
                  className="h-10 w-10 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Order Placed Successfully!
              </h3>
              <p className="text-gray-600 mb-6">
                Thank you for your order. Your order has been confirmed and is being processed.
              </p>
              
              <div className="bg-gray-50 rounded-lg p-5 mb-6 text-left">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold text-gray-800">Order Summary</h4>
                  {orderDetails.orderId && (
                    <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                      ID: {orderDetails.orderId}
                    </span>
                  )}
                </div>
                
                <div className="mb-5">
                  <h5 className="font-medium text-gray-700 mb-3">Products Ordered</h5>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {orderDetails.products.map((item, index) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b border-gray-200">
                        <div className="flex items-center">
                          {item.image && (
                            <img 
                              src={item.image} 
                              alt={item.name} 
                              className="w-12 h-12 object-cover rounded-md mr-3"
                            />
                          )}
                          <div>
                            <p className="font-medium text-gray-800">{item.name}</p>
                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <p className="font-semibold text-gray-900">
                          {formatINR(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatINR(orderDetails.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span>{formatINR(orderDetails.shipping)}</span>
                  </div>
                  {orderDetails.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatINR(orderDetails.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-300 mt-2">
                    <span>Total Paid</span>
                    <span className="text-green-600">{formatINR(orderDetails.total)}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-300">
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Payment Method</h5>
                    <p className="text-gray-900">{orderDetails.paymentMethod}</p>
                    {orderDetails.razorpayPaymentId && (
                      <p className="text-xs text-gray-500 mt-1">
                        Payment ID: {orderDetails.razorpayPaymentId}
                      </p>
                    )}
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Shipping Address</h5>
                    <p className="text-gray-900 text-sm">{orderDetails.customer.address}</p>
                  </div>
                </div>
              </div>
              
              <button
                onClick={closeSuccessModal}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;