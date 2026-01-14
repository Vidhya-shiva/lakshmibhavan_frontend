// src/context/CartContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

export const CartContext = createContext();

// Custom hook to use the cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// Function to get full image URL
const getFullImageUrl = (image) => {
  if (!image) return '';
  
  // If already a full URL, return as is
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }
  
  // For relative paths, prepend with backend URL
  return `http://localhost:5000${image}`;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(false); // Start with false to avoid initial errors

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Failed to parse user data:', error);
        localStorage.removeItem('user');
      }
    }
    setIsInitialized(true);
  }, []);

  // Load cart from localStorage on mount and when user changes
  useEffect(() => {
    if (!isInitialized) return;
    
    const loadCart = async () => {
      try {
        if (user && backendAvailable) {
          // If user is logged in and backend is available, fetch cart from backend
          const response = await axios.get('/api/cart', {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          
          // Transform backend cart items to frontend format
          const backendItems = response.data.data?.items || [];
          const transformedItems = backendItems.map(item => ({
            id: item.product._id,
            name: item.product.name,
            price: item.price,
            quantity: item.quantity,
            image: getFullImageUrl(item.product.images?.[0]),
            description: item.product.description || ''
          }));
          
          setCartItems(transformedItems);
        } else {
          // If user is not logged in or backend unavailable, load from localStorage
          const savedCart = localStorage.getItem('cart');
          if (savedCart) {
            try {
              const parsedCart = JSON.parse(savedCart);
              setCartItems(parsedCart);
            } catch (error) {
              console.error('Failed to parse cart data:', error);
              localStorage.removeItem('cart');
              setCartItems([]);
            }
          } else {
            setCartItems([]);
          }
        }
      } catch (error) {
        console.error('Error loading cart:', error);
        // Mark backend as unavailable if we get a 404
        if (error.response && error.response.status === 404) {
          setBackendAvailable(false);
        }
        
        // Fallback to localStorage
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          try {
            const parsedCart = JSON.parse(savedCart);
            setCartItems(parsedCart);
          } catch (error) {
            console.error('Failed to parse cart data:', error);
          }
        }
      }
    };

    loadCart();
  }, [user, isInitialized, backendAvailable]);

  // Save cart to localStorage and backend whenever it changes
  useEffect(() => {
    if (!isInitialized) return;
    
    // Always save to localStorage as fallback
    localStorage.setItem('cart', JSON.stringify(cartItems));
    
    // If user is logged in and backend is available, save to backend
    if (user && backendAvailable) {
      const saveCartToBackend = async () => {
        try {
          // Transform frontend cart items to backend format
          const backendItems = cartItems.map(item => ({
            product: item.id,
            quantity: item.quantity,
            price: item.price
          }));
          
          await axios.post('/api/cart', { items: backendItems }, {
            headers: { Authorization: `Bearer ${user.token}` }
          });
        } catch (error) {
          console.error('Error saving cart to backend:', error);
          // Mark backend as unavailable if we get a 404
          if (error.response && error.response.status === 404) {
            setBackendAvailable(false);
          }
        }
      };
      
      saveCartToBackend();
    }
    
    // Dispatch event to update cart count in navbar
    window.dispatchEvent(new CustomEvent('cartUpdated', { detail: cartItems }));
  }, [cartItems, user, isInitialized, backendAvailable]);

  const addToCart = async (product) => {
    // Ensure product has all required fields including image
    const productToAdd = {
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: getFullImageUrl(product.image),
      description: product.description || ''
    };

    if (user && backendAvailable) {
      // If user is logged in and backend available, add to cart via backend
      try {
        await axios.post('/api/cart/add', {
          productId: product.id,
          quantity: 1
        }, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        // Refresh cart from backend
        const response = await axios.get('/api/cart', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        const backendItems = response.data.data?.items || [];
        const transformedItems = backendItems.map(item => ({
          id: item.product._id,
          name: item.product.name,
          price: item.price,
          quantity: item.quantity,
          image: getFullImageUrl(item.product.images?.[0]),
          description: item.product.description || ''
        }));
        
        setCartItems(transformedItems);
      } catch (error) {
        console.error('Error adding item to cart:', error);
        // Mark backend as unavailable if we get a 404
        if (error.response && error.response.status === 404) {
          setBackendAvailable(false);
        }
        // Fallback to local state
        setCartItems(prevItems => {
          const existingItem = prevItems.find(item => item.id === product.id);
          if (existingItem) {
            return prevItems.map(item =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            );
          } else {
            return [...prevItems, productToAdd];
          }
        });
      }
    } else {
      // If user is not logged in or backend unavailable, update local state
      setCartItems(prevItems => {
        const existingItem = prevItems.find(item => item.id === product.id);
        if (existingItem) {
          return prevItems.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          return [...prevItems, productToAdd];
        }
      });
    }
  };

  const removeFromCart = async (id) => {
    if (user && backendAvailable) {
      // If user is logged in and backend available, remove from cart via backend
      try {
        // Find the item to get its backend ID
        const itemToRemove = cartItems.find(item => item.id === id);
        if (!itemToRemove) return;
        
        // Get the current cart to find the backend item ID
        const cartResponse = await axios.get('/api/cart', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        const backendItems = cartResponse.data.data?.items || [];
        const backendItem = backendItems.find(item => item.product._id === id);
        
        if (backendItem) {
          await axios.delete(`/api/cart/${backendItem._id}`, {
            headers: { Authorization: `Bearer ${user.token}` }
          });
        }
        
        // Refresh cart from backend
        const response = await axios.get('/api/cart', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        const updatedBackendItems = response.data.data?.items || [];
        const transformedItems = updatedBackendItems.map(item => ({
          id: item.product._id,
          name: item.product.name,
          price: item.price,
          quantity: item.quantity,
          image: getFullImageUrl(item.product.images?.[0]),
          description: item.product.description || ''
        }));
        
        setCartItems(transformedItems);
      } catch (error) {
        console.error('Error removing item from cart:', error);
        // Mark backend as unavailable if we get a 404
        if (error.response && error.response.status === 404) {
          setBackendAvailable(false);
        }
        // Fallback to local state
        setCartItems(prevItems => prevItems.filter(item => item.id !== id));
      }
    } else {
      // If user is not logged in or backend unavailable, update local state
      setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    }
  };

  const updateQuantity = async (id, change) => {
    if (user && backendAvailable) {
      // If user is logged in and backend available, update quantity via backend
      try {
        // Find the item to get its backend ID
        const itemToUpdate = cartItems.find(item => item.id === id);
        if (!itemToUpdate) return;
        
        const newQuantity = itemToUpdate.quantity + change;
        
        if (newQuantity <= 0) {
          // Remove item if quantity is 0 or negative
          await removeFromCart(id);
        } else {
          // Get the current cart to find the backend item ID
          const cartResponse = await axios.get('/api/cart', {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          
          const backendItems = cartResponse.data.data?.items || [];
          const backendItem = backendItems.find(item => item.product._id === id);
          
          if (backendItem) {
            await axios.put(`/api/cart/${backendItem._id}`, {
              quantity: newQuantity
            }, {
              headers: { Authorization: `Bearer ${user.token}` }
            });
          }
          
          // Refresh cart from backend
          const response = await axios.get('/api/cart', {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          
          const updatedBackendItems = response.data.data?.items || [];
          const transformedItems = updatedBackendItems.map(item => ({
            id: item.product._id,
            name: item.product.name,
            price: item.price,
            quantity: item.quantity,
            image: getFullImageUrl(item.product.images?.[0]),
            description: item.product.description || ''
          }));
          
          setCartItems(transformedItems);
        }
      } catch (error) {
        console.error('Error updating item quantity:', error);
        // Mark backend as unavailable if we get a 404
        if (error.response && error.response.status === 404) {
          setBackendAvailable(false);
        }
        // Fallback to local state
        setCartItems(prevItems => {
          return prevItems
            .map(item => {
              if (item.id === id) {
                const newQuantity = item.quantity + change;
                if (newQuantity <= 0) {
                  return null;
                }
                return { ...item, quantity: newQuantity };
              }
              return item;
            })
            .filter(Boolean);
        });
      }
    } else {
      // If user is not logged in or backend unavailable, update local state
      setCartItems(prevItems => {
        return prevItems
          .map(item => {
            if (item.id === id) {
              const newQuantity = item.quantity + change;
              if (newQuantity <= 0) {
                return null;
              }
              return { ...item, quantity: newQuantity };
            }
            return item;
          })
          .filter(Boolean);
      });
    }
  };

  const clearCart = async () => {
    if (user && backendAvailable) {
      // If user is logged in and backend available, clear cart via backend
      try {
        await axios.delete('/api/cart', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setCartItems([]);
      } catch (error) {
        console.error('Error clearing cart:', error);
        // Mark backend as unavailable if we get a 404
        if (error.response && error.response.status === 404) {
          setBackendAvailable(false);
        }
        // Fallback to local state
        setCartItems([]);
      }
    } else {
      // If user is not logged in or backend unavailable, update local state
      setCartItems([]);
    }
  };

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      updateQuantity,
      clearCart,
      user,
      setUser
    }}>
      {children}
    </CartContext.Provider>
  );
};