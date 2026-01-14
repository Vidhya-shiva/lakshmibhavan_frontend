import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// ✅ Context Providers
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from './context/AuthContext';
import OrderProviderWrapper from './context/OrderProviderWrapper';
// ExperienceProvider removed - now using Redux
// OrderProvider removed - now using Redux ✅

// ✅ User Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Our from "./pages/Our";
import Contact from "./pages/Contact";
import AuthForm from "./components/Sim/AuthForm";
import Dashboard from "./components/Sim/Dashboard";
import Restaurant from "./pages/Our";
import PrivacyPolicy from "./components/Sim/Terms";

// ✅ Saree Category Components
import Kadhicotton from "./components/sarees/Kadhicotton";
import Kalamkaricotton from "./components/sarees/Kalamkaricotton";
import Nizamborder from "./components/sarees/Nizamborder";
import Weddingsilk from "./components/sarees/Weddingsilk";
import Softsilk from "./components/sarees/Softsilk";
import Designersilk from "./components/sarees/Designersilk";
import Mangalgirikalamkari from "./components/sarees/Mangalgirikalamkari";
import Chettinadcotton from "./components/sarees/Chettinadcotton";
import Pochampallycotton from "./components/sarees/Pochampallycotton";
import Silksaree from "./components/sarees/Silksaree";

// ✅ Cart & Checkout
import CartPage from "./components/Sim/Cart";
import CheckoutPage from "./components/Sim/CheckoutPage";
import AuthPage from './pages/AuthPage';


// ✅ Admin Components
import AdminDashboard from "./components/AdminDashboard";
import AdminProduct from "./admin/AdminProduct";
import AdminExperience from "./admin/AdminExperience";
import AdminBanner from "./admin/AdminBanner";
import AdminBestSelling from "./admin/AdminBestSelling";
import AdminOrders from "./admin/AdminOrders";
import AdminUserListPage from "./admin/AdminUsers";
import ViewAllCategories from "./components/Sim/ViewAllCategories";
import AdminProfile from "./admin/AdminProfile";
import AdminAuth from "./admin/AdminAuth";
// import AdminOffers from "./admin/Adminoffers";
import AdminMenu from "./admin/AdminMenu";




const RoutesList = () => {
  return (
    <CartProvider>
      <AuthProvider>
        <OrderProviderWrapper>
      {/* OrderProvider removed - now using Redux ✅ */}
      {/* ExperienceProvider removed - now using Redux */}
      <Routes>
        {/* -------- USER SIDE ROUTES -------- */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/our" element={<Our />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/auth" element={<AuthForm />} />
        <Route path="/restaurant" element={<Our />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        

        {/* -------- SAREE CATEGORIES -------- */}
      <Route path="/products/Signature-sweets" element={<Kadhicotton />} />
        <Route path="/products/Sweets" element={<Kalamkaricotton />} />
        <Route path="/products/Savouries" element={<Nizamborder />} />
        <Route path="/products/healthy-snacks" element={<Weddingsilk />} />
       

        {/* -------- CART & CHECKOUT -------- */}
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/categories" element={<ViewAllCategories />} />
        <Route path="/auth" element={<AuthForm />} />

        {/* -------- ADMIN ROUTES -------- */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/product" element={<AdminProduct />} />
        <Route path="/admin/experience" element={<AdminExperience />} />
        <Route path="/admin/banner" element={<AdminBanner />} />
        <Route path="/admin/bestselling" element={<AdminBestSelling />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/users" element={<AdminUserListPage />} />
        <Route path="/admin/profile" element={<AdminProfile />} />
        <Route path="/admin/auth" element={<AdminAuth />} />
        <Route path="/admin/menu" element={<AdminMenu />} />
        
       {/* <Route path="/admin/offers" element={<AdminOffers/>} /> */}
        

        {/* -------- FALLBACK -------- */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </OrderProviderWrapper>
       </AuthProvider>
    </CartProvider>
  );
};

export default RoutesList;