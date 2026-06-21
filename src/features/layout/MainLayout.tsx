import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Box, AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Avatar } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu as MenuIcon } from 'lucide-react';
import { useAppDispatch } from '@hooks/index';
import { logout } from '@features/auth/authSlice';
import { selectUser } from '@features/auth/authSlice';
import { RootState } from '@store/store';
import Sidebar from './Sidebar';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => selectUser(state));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenExpiry');
    dispatch(logout());
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f6f8fb' }}>
      <Sidebar open={sidebarOpen} />

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            backgroundColor: 'transparent',
            color: '#111827',
            borderBottom: '1px solid rgba(0,0,0,0.08)',
            boxShadow: 'none',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton
              size="large"
              edge="end"
              color="inherit"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              sx={{ backgroundColor: '#ffffff', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08)' }}
            >
              <MenuIcon size={20} />
            </IconButton>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827' }}>
                Dashboard
              </Typography>
            </Box>
            
            <IconButton onClick={handleMenuOpen} size="small">
                <Avatar sx={{ width: 36, height: 36, bgcolor: '#2563eb' }}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Avatar>
              </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
              <MenuItem disabled>
                <Typography>{user?.name || 'User'}</Typography>
              </MenuItem>
              <MenuItem
                onClick={() => {
                  handleMenuClose();
                  handleLogout();
                }}
              >
                <LogOut size={18} style={{ marginRight: 8 }} />
                Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box sx={{ flex: 1, overflow: 'auto', p: 4 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
