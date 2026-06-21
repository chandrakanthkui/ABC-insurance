import { useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Avatar,
  Divider,
  Tooltip,
} from '@mui/material';
import { FileText, Home, Layers, Users } from 'lucide-react';
import { usePermission, useUser } from '@hooks/index';

interface SidebarProps {
  open: boolean;
}

export default function Sidebar({ open }: SidebarProps) {
  const navigate = useNavigate();
  const user = useUser();
  const canViewClaims = usePermission('claims', 'read');
  const canViewDocuments = usePermission('documents', 'view');
  const drawerWidth = open ? 240 : 84;
  const displayText = open ? 'flex' : 'none';
  const userInitial = user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U';
  return (
    <Drawer
      variant="permanent"
      anchor="left"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#0b1220',
          color: '#ffffff',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          py: 2,
          transition: 'width 200ms ease',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: open ? 'flex-start' : 'center', gap: 3, px: open ? 2.5 : 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', justifyContent: open ? 'flex-start' : 'center' }}>
          <Avatar sx={{ width: 48, height: 48, bgcolor: '#6d28d9', fontWeight: 700 }}>
            {userInitial}
          </Avatar>
          {open && (
            <Typography variant="h6" sx={{ color: '#ffffff', fontWeight: 700, letterSpacing: 0.5 }}>
              ABC Insure
            </Typography>
          )}
        </Box>

        <Divider sx={{ width: open ? '100%' : '60%', borderColor: 'rgba(255,255,255,0.12)' }} />

        <List sx={{ width: '100%', px: 0 }}>
          {canViewClaims && (
            <Tooltip title="Claims" placement="right">
              <ListItem
                button
                onClick={() => navigate('/claims')}
                sx={{ justifyContent: open ? 'flex-start' : 'center', py: 1.5, px: open ? 2 : 0 }}
              >
                <ListItemIcon sx={{ justifyContent: 'center', color: '#80bfff', minWidth: 0, mr: open ? 2 : 0 }}>
                  <Home size={20} />
                </ListItemIcon>
                <ListItemText primary="Claims" sx={{ display: displayText }} />
              </ListItem>
            </Tooltip>
          )}
          {canViewDocuments && (
            <Tooltip title="Documents" placement="right">
              <ListItem
                button
                onClick={() => navigate('/claims')}
                sx={{ justifyContent: open ? 'flex-start' : 'center', py: 1.5, px: open ? 2 : 0 }}
              >
                <ListItemIcon sx={{ justifyContent: 'center', color: '#80bfff', minWidth: 0, mr: open ? 2 : 0 }}>
                  <FileText size={20} />
                </ListItemIcon>
                <ListItemText primary="Documents" sx={{ display: displayText }} />
              </ListItem>
            </Tooltip>
          )}
          <Tooltip title="Workflow" placement="right">
            <ListItem
              button
              sx={{ justifyContent: open ? 'flex-start' : 'center', py: 1.5, px: open ? 2 : 0 }}
            >
              <ListItemIcon sx={{ justifyContent: 'center', color: '#80bfff', minWidth: 0, mr: open ? 2 : 0 }}>
                <Layers size={20} />
              </ListItemIcon>
              <ListItemText primary="Workflow" sx={{ display: displayText }} />
            </ListItem>
          </Tooltip>
          <Tooltip title="Users" placement="right">
            <ListItem
              button
              sx={{ justifyContent: open ? 'flex-start' : 'center', py: 1.5, px: open ? 2 : 0 }}
            >
              <ListItemIcon sx={{ justifyContent: 'center', color: '#80bfff', minWidth: 0, mr: open ? 2 : 0 }}>
                <Users size={20} />
              </ListItemIcon>
              <ListItemText primary="Users" sx={{ display: displayText }} />
            </ListItem>
          </Tooltip>
        </List>
      </Box>

    </Drawer>
  );
}
