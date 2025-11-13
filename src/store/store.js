import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import librosReducer from './slices/librosSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    libros: librosReducer,
  },
});
