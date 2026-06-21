import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, AuthState, PermissionAction, ResourceType } from '@types/index';

const getAuthStateFromStorage = (): AuthState => {
  if (typeof window === 'undefined') {
    return {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      tokenExpiry: null,
    };
  }

  const token = localStorage.getItem('authToken');
  const rawUser = localStorage.getItem('user');
  const tokenExpiry = Number(localStorage.getItem('tokenExpiry') || '0');

  if (token && rawUser && tokenExpiry > Date.now()) {
    try {
      return {
        user: JSON.parse(rawUser) as User,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        tokenExpiry,
      };
    } catch {
      localStorage.removeItem('user');
      localStorage.removeItem('authToken');
      localStorage.removeItem('tokenExpiry');
    }
  }

  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    tokenExpiry: null,
  };
};

const initialState: AuthState = getAuthStateFromStorage();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; tokenExpiry: number }>) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.tokenExpiry = action.payload.tokenExpiry;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.tokenExpiry = null;
    },
    refreshToken: (state, action: PayloadAction<number>) => {
      state.tokenExpiry = action.payload;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const { loginStart, loginSuccess, loginFailure, logout, refreshToken, updateUser } = authSlice.actions;

// Selectors
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;
export const selectUserPermissions = (state: { auth: AuthState }) => state.auth.user?.permissions;

// Helper selector for permission checking
export const selectHasPermission = (
  state: { auth: AuthState },
  resource: ResourceType,
  action: PermissionAction
) => {
  return state.auth.user?.permissions[resource]?.includes(action) ?? false;
};

export default authSlice.reducer;
