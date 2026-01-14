// src/components/OrderProviderWrapper.jsx
import React from 'react';
import { OrderProvider } from '../context/OrderContext';

const OrderProviderWrapper = ({ children }) => {
  return <OrderProvider>{children}</OrderProvider>;
};

export default OrderProviderWrapper;