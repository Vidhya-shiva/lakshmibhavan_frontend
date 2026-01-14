import React, { createContext, useContext, useState, useEffect } from 'react';

const OrderContext = createContext();

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      street2: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  });

  // Load user from localStorage on mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.error('Failed to load user:', err);
    }
  }, []);

  // Load orders and user profile for the current user
  useEffect(() => {
    if (!user) return;

    try {
      setLoading(true);

      // Load user profile
      const savedProfile = localStorage.getItem(`userProfile_${user.email}`);
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
      }

      // Load orders for this user
      const savedOrders = localStorage.getItem(`userOrders_${user.email}`);
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders);
        console.log('Loaded orders from localStorage:', parsedOrders);
        setOrders(parsedOrders);
      } else {
        console.log('No orders found in localStorage for user:', user.email);
        setOrders([]);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Listen for storage events (cross-tab updates)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key && e.key.startsWith('userOrders_') && user) {
        const userEmail = user.email.toLowerCase();
        if (e.key === `userOrders_${userEmail}`) {
          try {
            const updatedOrders = JSON.parse(e.newValue || '[]');
            console.log('🔄 Orders updated from storage event:', updatedOrders);
            setOrders(updatedOrders);
          } catch (err) {
            console.error('Failed to parse updated orders:', err);
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [user]);

  // Add polling mechanism for real-time updates
  useEffect(() => {
    if (!user) return;

    const pollOrders = () => {
      try {
        const userEmail = user.email.toLowerCase();
        const savedOrders = localStorage.getItem(`userOrders_${userEmail}`);
        if (savedOrders) {
          const parsedOrders = JSON.parse(savedOrders);
          setOrders(prevOrders => {
            // Check if orders actually changed
            if (JSON.stringify(prevOrders) !== JSON.stringify(parsedOrders)) {
              console.log('🔄 Orders updated via polling');
              return parsedOrders;
            }
            return prevOrders;
          });
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    };

    // Poll every 5 seconds for updates
    const intervalId = setInterval(pollOrders, 5000);
    return () => clearInterval(intervalId);
  }, [user]);

  // Save orders to localStorage whenever they change
  useEffect(() => {
    if (!user || loading) return;

    try {
      console.log('Saving orders to localStorage:', orders);
      localStorage.setItem(`userOrders_${user.email}`, JSON.stringify(orders));
    } catch (err) {
      console.error('Failed to save orders:', err);
      setError('Failed to save orders');
    }
  }, [orders, user, loading]);

  // Save user profile to localStorage whenever it changes
  useEffect(() => {
    if (!user || loading) return;

    try {
      console.log('Saving user profile to localStorage:', userProfile);
      localStorage.setItem(`userProfile_${user.email}`, JSON.stringify(userProfile));
    } catch (err) {
      console.error('Failed to save user profile:', err);
      setError('Failed to save user profile');
    }
  }, [userProfile, user, loading]);

  // Function to add a new order
  const addOrder = (orderData) => {
    if (!user) {
      console.error('Cannot add order: No user logged in');
      return null;
    }

    try {
      const newOrder = {
        id: `ORD-${Date.now()}`,
        date: new Date().toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        status: 'Processing',
        userEmail: user.email,
        ...orderData
      };

      console.log('Adding new order:', newOrder);

      setOrders(prevOrders => {
        const updatedOrders = [newOrder, ...prevOrders];
        console.log('Updated orders array:', updatedOrders);
        return updatedOrders;
      });

      return newOrder;
    } catch (err) {
      console.error('Failed to add order:', err);
      setError('Failed to add order');
      return null;
    }
  };

  // Function to update order status
  const updateOrderStatus = (orderId, newStatus) => {
    try {
      console.log(`Updating order ${orderId} status to ${newStatus}`);
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err) {
      console.error('Failed to update order status:', err);
      setError('Failed to update order status');
    }
  };

  // Function to update user profile
  const updateUserProfile = (profileData) => {
    if (!user) {
      console.error('Cannot update profile: No user logged in');
      return;
    }

    try {
      console.log('Updating user profile:', profileData);
      setUserProfile(prevProfile => ({
        ...prevProfile,
        ...profileData
      }));
    } catch (err) {
      console.error('Failed to update user profile:', err);
      setError('Failed to update user profile');
    }
  };

  // Function to clear all orders (for testing)
  const clearAllOrders = () => {
    setOrders([]);
    if (user) {
      localStorage.removeItem(`userOrders_${user.email}`);
    }
    console.log('All orders cleared');
  };

  // Function to set the current user
  const setCurrentUser = (userData) => {
    setUser(userData);
  };

  // Function to clear user data on logout
  const clearUserData = () => {
    setUser(null);
    setUserProfile({
      name: '',
      email: '',
      phone: '',
      address: {
        street: '',
        street2: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    });
    setOrders([]);
  };

  const value = {
    orders,
    user,
    userProfile,
    addOrder,
    updateOrderStatus,
    updateUserProfile,
    clearAllOrders,
    setCurrentUser,
    clearUserData,
    loading,
    error
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};

export { OrderContext };