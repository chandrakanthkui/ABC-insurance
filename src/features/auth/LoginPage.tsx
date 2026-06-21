import React from 'react';
import { Box, Card, CardContent, TextField, Button, CircularProgress, Alert } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@hooks/index';
import { loginSuccess, loginFailure } from '@features/auth/authSlice';
import { mockUsers } from '../../mocks/mockUsers';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setEmailError('');
    setPasswordError('');

    const trimmedEmail = email.trim();
    let hasError = false;

    if (!trimmedEmail) {
      setEmailError('Email is required');
      hasError = true;
    }

    if (!password) {
      setPasswordError('Password is required');
      hasError = true;
    }

    if (hasError) {
      setLoading(false);
      return;
    }

    try {
      if (email && password) {
        const matchedUser = mockUsers.find((user) =>
          user.email.toLowerCase() === email.trim().toLowerCase()
        );

        if (!matchedUser || matchedUser.password !== password) {
          dispatch(loginFailure('Invalid email or password'));
          setError('Invalid email or password');
          return;
        }

        const tokenExpiry = Date.now() + 3600000;
        const user = { ...matchedUser };
        delete (user as any).password;

        localStorage.setItem('authToken', 'mock-jwt-token');
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('tokenExpiry', String(tokenExpiry));
        dispatch(loginSuccess({ user, tokenExpiry }));
        navigate('/');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#fafafa',
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 400 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <h1 style={{ margin: 0, color: '#0066cc' }}>ABC Insurance</h1>
            <p style={{ color: '#666', marginTop: 8 }}>Claims Management System</p>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <form onSubmit={handleLogin}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
              margin="normal"
              disabled={loading}
              placeholder="demo@example.com"
              error={Boolean(emailError)}
              helperText={emailError}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError('');
              }}
              margin="normal"
              disabled={loading}
              placeholder="password"
              error={Boolean(passwordError)}
              helperText={passwordError}
            />
            <Button
              fullWidth
              variant="contained"
              color="primary"
              sx={{ mt: 3 }}
              disabled={loading}
              type="submit"
            >
              {loading ? <CircularProgress size={24} /> : 'Sign In'}
            </Button>
          </form>

          <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
            <p style={{ margin: 0, fontSize: 12, color: '#666' }}>
              <strong>Demo credentials:</strong>
              <br />
              Admin: admin@example.com / admin123
              <br />
              Adjuster: adjuster@example.com / adjuster123
              <br />
              Viewer: viewer@example.com / viewer123
            </p>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
