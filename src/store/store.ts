import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@features/auth/authSlice';
import gridReducer from '@features/claims/claimsSlice';
import documentReducer from '@features/documents/documentSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    grid: gridReducer,
    document: documentReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serializable checks
        ignoredActions: ['document/addPageToCache', 'grid/selectAllRows'],
        // Ignore these paths in the state
        ignoredPaths: ['document.pages', 'grid.selectedRows'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
