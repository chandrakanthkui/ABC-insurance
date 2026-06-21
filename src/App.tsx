import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import store from '@store/store';
import MainLayout from '@features/layout/MainLayout';
import LoginPage from '@features/auth/LoginPage';
import ClaimsGridPage from '@features/claims/ClaimsGridPage';
import DocumentWorkspacePage from '@features/documents/DocumentWorkspacePage';
import NotAuthorizedPage from '@features/auth/NotAuthorizedPage';
import { loginSuccess, selectIsAuthenticated } from '@features/auth/authSlice';
import { usePermission } from '@hooks/index';
import { PermissionAction, ResourceType, User } from '@types/index';
import './App.css';

// Create a client for TanStack Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
      staleTime: 5 * 60 * 1000,
    },
  },
});

// Material-UI Theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#0066cc',
    },
    secondary: {
      main: '#f50057',
    },
    error: {
      main: '#d32f2f',
      light:'#fdecea'
    },
    warning: {
      main: '#f57c00',
      light: '#fff8e1',
      dark: '#ed6c02'
    },
    success: {
      main: '#388e3c',
      light: '#e8f5e9',
      dark: '#2e7d32'
    },
    info: {
      main: '#0288d1',
      light: '#e3f2fd',
      dark: '#0288d1'
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
        },
      },
    },
  },
});

const ProtectedRoute: React.FC<{
  element: React.ReactElement;
  requiredPermission?: { resource: ResourceType; action: PermissionAction };
}> = ({ element, requiredPermission }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const hasPermission = requiredPermission
    ? usePermission(requiredPermission.resource, requiredPermission.action)
    : true;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (requiredPermission && !hasPermission) {
    return <Navigate to="/unauthorized" replace />;
  }

  return element;
};

const HydrateAuth: React.FC = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  React.useEffect(() => {
    if (isAuthenticated) return;
    const token = localStorage.getItem('authToken');
    const rawUser = localStorage.getItem('user');

    if (token && rawUser) {
      try {
        const user = JSON.parse(rawUser) as User;
        const tokenExpiry = Number(localStorage.getItem('tokenExpiry') || Date.now() + 3600000);
        dispatch(loginSuccess({ user, tokenExpiry }));
      } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
      }
    }
  }, [dispatch, isAuthenticated]);

  return null;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <HydrateAuth />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute
                    element={
                      <MainLayout>
                        <ClaimsGridPage />
                      </MainLayout>
                    }
                    requiredPermission={{ resource: 'claims', action: 'read' }}
                  />
                }
              />
              <Route
                path="/claims"
                element={
                  <ProtectedRoute
                    element={
                      <MainLayout>
                        <ClaimsGridPage />
                      </MainLayout>
                    }
                    requiredPermission={{ resource: 'claims', action: 'read' }}
                  />
                }
              />
              <Route
                path="/claims/:claimId/documents/:documentId"
                element={
                  <ProtectedRoute
                    element={
                      <MainLayout>
                        <DocumentWorkspacePage />
                      </MainLayout>
                    }
                    requiredPermission={{ resource: 'documents', action: 'view' }}
                  />
                }
              />
              <Route path="/unauthorized" element={<MainLayout><NotAuthorizedPage /></MainLayout>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </QueryClientProvider>
      </Provider>
    </ThemeProvider>
  );
}

export default App;
