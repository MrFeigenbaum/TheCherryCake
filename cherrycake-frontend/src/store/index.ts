import { configureStore } from '@reduxjs/toolkit';
import { regionSlice } from './regionSlice';
import { cartSlice } from './cartSlice';
import { languageSlice } from './languageSlice';
import { uiSlice } from './uiSlice';

export * from './regionSlice';
export * from './cartSlice';
export * from './languageSlice';
export * from './uiSlice';

export const store = configureStore({
  reducer: {
    region: regionSlice.reducer,
    language: languageSlice.reducer,
    cart: cartSlice.reducer,
    ui: uiSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
