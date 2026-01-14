import React, { createContext, useState, useEffect, useContext } from 'react';

// Create the context
export const BestSellingContext = createContext();

// Custom hook to use the best selling context
export const useBestSelling = () => {
  const context = useContext(BestSellingContext);
  if (!context) {
    throw new Error('useBestSelling must be used within a BestSellingProvider');
  }
  return context;
};

// Categories list
export const categories = [
  "Kadhi cotton",
  "Kalamkari cotton",
  "Nizam border cotton",
  "Wedding Silk Saree",
  "Soft silk saree",
  "Designer silk saree",
  "Mangalgiri kalamkari",
  "Chettinad cotton",
  "Pochampally cotton",
  "Silk saree"
];

export const BestSellingProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

  // Load products from localStorage on mount
  useEffect(() => {
    try {
      const storedProducts = localStorage.getItem("bestSelling");
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
        console.log("Loaded products from localStorage:", JSON.parse(storedProducts).length);
      }
    } catch (error) {
      console.error("Error loading products from localStorage:", error);
    }
  }, []);

  // Update products and save to localStorage
  const updateProducts = (newProducts) => {
    setProducts(newProducts);
    try {
      localStorage.setItem("bestSelling", JSON.stringify(newProducts));
      console.log("Saved products to localStorage:", newProducts.length);
    } catch (error) {
      console.error("Error saving products to localStorage:", error);
    }
  };

  // Add a new product
  const addProduct = (product) => {
    const newProducts = [...products, product];
    updateProducts(newProducts);
  };

  // Update an existing product
  const updateProduct = (updatedProduct) => {
    const newProducts = products.map(p => 
      p.id === updatedProduct.id ? updatedProduct : p
    );
    updateProducts(newProducts);
  };

  // Delete a product
  const deleteProduct = (id) => {
    const newProducts = products.filter(p => p.id !== id);
    updateProducts(newProducts);
  };

  // Toggle sold out status
  const toggleSoldOut = (id) => {
    const newProducts = products.map(p => 
      p.id === id ? { ...p, soldOut: !p.soldOut } : p
    );
    updateProducts(newProducts);
  };

  return (
    <BestSellingContext.Provider value={{ 
      products, 
      addProduct, 
      updateProduct, 
      deleteProduct, 
      toggleSoldOut,
      categories
    }}>
      {children}
    </BestSellingContext.Provider>
  );
};