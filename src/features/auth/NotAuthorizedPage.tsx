import React from 'react';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotAuthorizedPage() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#fafafa',
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 520, p: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <AlertTriangle size={32} color="#f57c00" />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Access denied
            </Typography>
          </Box>
          <Typography variant="body1" sx={{ mb: 3 }}>
            You do not have permission to view this page. If you think this is a mistake, contact your administrator.
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/')}>Return to home</Button>
        </CardContent>
      </Card>
    </Box>
  );
}
