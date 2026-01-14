// src/App.jsx
import React from "react";
import RoutesList from "./routes";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const App = () => {
  return (
    // ❌ Removed <Router>
    <div className="flex flex-col min-h-screen">
      {/* Navbar stays at the top */}
      <Navbar />

      {/* Main content grows to fill available space */}
      <main className="grow">
        <RoutesList />
      </main>

      {/* Footer stays at the bottom footer  */}
      <Footer />
    </div>
  );
};

export default App;