import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Divider
} from '@mui/material';
import {
  Dashboard,
  AddCircle,
  ListAlt,
  Notifications,
  Settings,
  Store as StoreIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const StoreSidebar: React.FC = () => {
  const { user } = useAuth();

  const navItems = [
    { path: '/store', icon: <Dashboard />, label: 'Dashboard' },
    { path: '/store/new-order', icon: <AddCircle />, label: 'New Order' },
    { path: '/store/orders', icon: <ListAlt />, label: 'All Orders' },
    { path: '/store/notifications', icon: <Notifications />, label: 'Notifications' },
    { path: '/store/settings', icon: <Settings />, label: 'Settings' },
  ];

  return (
    <Box sx={{ 
      width: 240,
      bgcolor: 'background.paper',
      borderRight: 1,
      borderColor: 'divider',
      height: '100vh',
      position: 'fixed',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Logo */}
      <Box sx={{ p: 3, textAlign: 'center', borderBottom: 1, borderColor: 'divider' }}>
        <StoreIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          STORE PANEL
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {user?.storeLocation || 'Main Store'}
        </Typography>
      </Box>

      {/* Navigation */}
      <List sx={{ flex: 1, p: 2 }}>
        {navItems.map((item) => (
          <ListItem 
            key={item.path}
            component={NavLink}
            to={item.path}
            sx={{
              mb: 1,
              borderRadius: 1,
              textDecoration: 'none',
              color: 'text.primary',
              '&.active': {
                bgcolor: 'primary.main',
                color: 'white',
                '& .MuiListItemIcon-root': {
                  color: 'white'
                }
              },
              '&:hover': {
                bgcolor: 'action.hover'
              }
            }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItem>
        ))}
      </List>

      {/* User Profile */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            {user?.name?.charAt(0) || 'S'}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="bold">
              {user?.name || 'Store Manager'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email || 'store@example.com'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default StoreSidebar;