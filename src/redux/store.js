// store.js
import { configureStore } from '@reduxjs/toolkit';

// Reducers
import bannerReducer from './slices/bannerSlice.js';
import experienceReducer from './slices/experienceSlice.js';
import bestSellingReducer from './slices/bestSellingSlice.js';
import orderReducer from './slices/orderSlice.js';
import productReducer from './slices/productSlice.js';
import offersReducer from './slices/offersSlice.js';
import usersReducer from './slices/usersSlice.js';
import revenueReducer from './slices/revenueSlice.js';
import itemsReducer from './slices/itemsSlice.js';

const store = configureStore({
  reducer: {
    banners: bannerReducer,
    experiences: experienceReducer,
    bestSelling: bestSellingReducer,
    orders: orderReducer,
    products: productReducer,
    offers: offersReducer,
    users: usersReducer,
    revenue: revenueReducer,
    items: itemsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // needed for FormData + token
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;
export { store };
