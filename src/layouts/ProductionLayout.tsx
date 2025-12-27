import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  Toolbar,
  AppBar,
  IconButton,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  TextField,
  InputAdornment,
  Tooltip,
  alpha,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import ListAltIcon from "@mui/icons-material/ListAlt";
import AssessmentIcon from "@mui/icons-material/Assessment";
import InventoryIcon from "@mui/icons-material/Inventory";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import SettingsIcon from "@mui/icons-material/Settings";
import NotificationsIcon from "@mui/icons-material/Notifications";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import FactoryIcon from "@mui/icons-material/Factory";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { useNavigate, Link, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import { useNotifications } from "../context/NotificationContext";
import { useAuth } from "../context/AuthContext";

const drawerWidth = 260;

export default function ProductionLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  
  const { getUnread } = useNotifications();
  const { user, logout } = useAuth();

  const productionUnread = getUnread ? getUnread('production') : 0;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getPageTitle = () => {
    if (location.pathname === '/production') return 'Dashboard';
    if (location.pathname.includes('board')) return 'Production Board';
    if (location.pathname.includes('orders')) return 'Orders';
    if (location.pathname.includes('reports')) return 'Reports';
    if (location.pathname.includes('inventory')) return 'Inventory';
    if (location.pathname.includes('shipping')) return 'Shipping';
    if (location.pathname.includes('notifications')) return 'Notifications';
    if (location.pathname.includes('settings')) return 'Settings';
    if (location.pathname.includes('order/')) return 'Order Details';
    return 'Production Panel';
  }; 

  const menuItems = [
    { 
      title: "Dashboard", 
      path: "/production", 
      icon: <DashboardIcon fontSize="small" />, 
      exact: true 
    },
    { 
      title: "Production Board", 
      path: "/production/board", 
      icon: <PlayCircleIcon fontSize="small" />
    },
    { 
      title: "Orders", 
      path: "/production/orders", 
      icon: <ListAltIcon fontSize="small" /> 
    },
    { 
      title: "Reports",
      path: "/production/reports",
      icon: <AssessmentIcon fontSize="small" />
    },
    { 
      title: "Inventory", 
      path: "/production/inventory", 
      icon: <InventoryIcon fontSize="small" /> 
    },
    { 
      title: "Shipping", 
      path: "/production/shipping", 
      icon: <LocalShippingIcon fontSize="small" /> 
    },
    { 
      title: "Notifications", 
      path: "/production/notifications", 
      icon: <NotificationsIcon fontSize="small" />,
      badge: productionUnread
    },
    { 
      title: "Settings", 
      path: "/production/settings", 
      icon: <SettingsIcon fontSize="small" /> 
    },
  ];

  const drawer = (
    <Box sx={{ 
      height: "100%", 
      display: "flex", 
      flexDirection: "column",
      bgcolor: '#fafbfc',
    }}>
      {/* Brand Header */}
      <Box sx={{ 
        p: 2.5, 
        background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
        color: 'white',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FactoryIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              Production Panel
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.85, fontSize: '0.7rem' }}>
              {user && 'department' in user ? (user as any).department : 'Manufacturing'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flex: 1, p: 2, overflowY: 'auto' }}>
        <Typography 
          variant="caption" 
          sx={{ 
            px: 1.5, 
            mb: 1, 
            display: 'block', 
            color: 'text.secondary',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontSize: '0.65rem'
          }}
        >
          Main Menu
        </Typography>
        
        <List sx={{ '& .MuiListItemButton-root': { borderRadius: 2 } }}>
          {menuItems.map((item) => {
            const isActive = item.exact 
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path.split('?')[0]);
              
            return (
              <ListItem key={item.title} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  sx={{
                    py: 1.25,
                    px: 1.5,
                    transition: 'all 0.2s',
                    ...(isActive ? {
                      backgroundColor: alpha('#1976d2', 0.1),
                      color: '#1976d2',
                      '& .MuiListItemIcon-root': {
                        color: '#1976d2',
                      },
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 3,
                        height: '60%',
                        borderRadius: '0 4px 4px 0',
                        bgcolor: '#1976d2',
                      }
                    } : {
                      '&:hover': {
                        backgroundColor: alpha('#1976d2', 0.05),
                      },
                    }),

                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    {item.badge ? (
                      <Badge badgeContent={item.badge} color="error" overlap="circular">
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>
                  <ListItemText 
                    primary={item.title}
                    primaryTypographyProps={{ 
                      fontWeight: isActive ? 600 : 500,
                      variant: 'body2',
                      fontSize: '0.875rem'
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Help Section */}
      <Box sx={{ px: 2, pb: 1 }}>
        <Box 
          sx={{ 
            p: 2, 
            bgcolor: alpha('#1976d2', 0.08), 
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.2s',
            '&:hover': {
              bgcolor: alpha('#1976d2', 0.12),
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <HelpOutlineIcon sx={{ fontSize: 18, color: '#1976d2' }} />
            <Typography variant="body2" fontWeight={600} color="#1976d2">
              Need Help?
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
            Contact support for production issues
          </Typography>
        </Box>
      </Box>

      {/* User Profile Footer */}
      <Box sx={{ p: 2, borderTop: "1px solid", borderColor: 'divider' }}>
        <Box
          onClick={handleMenuOpen}
          sx={{ 
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 1.5,
            borderRadius: 2,
            cursor: 'pointer',
            transition: 'all 0.2s',
            '&:hover': {
              backgroundColor: alpha('#1976d2', 0.05),
            }
          }}
        >
          <Avatar 
            sx={{ 
              width: 38, 
              height: 38, 
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
              fontSize: '0.9rem',
              fontWeight: 600
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'P'}
          </Avatar>
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <Typography 
              variant="body2" 
              fontWeight={600}
              noWrap
              sx={{ lineHeight: 1.3 }}
            >
              {user?.name || 'Production User'}
            </Typography>
            <Typography 
              variant="caption" 
              color="text.secondary"
              noWrap
              sx={{ display: 'block', fontSize: '0.7rem' }}
            >
              {user?.email || 'user@example.com'}
            </Typography>
          </Box>
          <KeyboardArrowDownIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: '100vh' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          backgroundColor: "white",
          color: "text.primary",
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important', px: { xs: 2, sm: 3 } }}>
          <IconButton
            color="inherit"
            edge="start"
            sx={{ display: { sm: "none" }, mr: 2 }}
            onClick={handleDrawerToggle}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flex: 1 }}>
            <Typography 
              variant="h6" 
              sx={{ fontWeight: 700, color: "text.primary", fontSize: '1.1rem' }}
            >
              {getPageTitle()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Search */}
            <TextField
              size="small"
              placeholder="Search..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                display: { xs: 'none', md: 'block' },
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'grey.50',
                  borderRadius: 2,
                  width: 200,
                  height: 40,
                  fontSize: '0.875rem',
                  '& fieldset': { borderColor: 'transparent' },
                  '&:hover fieldset': { borderColor: 'transparent' },
                  '&.Mui-focused fieldset': { borderColor: '#1976d2' },
                }
              }}
            />
            
            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton 
                component={Link}
                to="/production/notifications"
                sx={{ 
                  color: "text.secondary",
                  '&:hover': { color: '#1976d2', bgcolor: alpha('#1976d2', 0.08) }
                }}
              >
                <Badge badgeContent={productionUnread} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            
            {/* User Avatar */}
            <Tooltip title="Profile">
              <IconButton onClick={handleMenuOpen} sx={{ p: 0.5, ml: 0.5 }}>
                <Avatar 
                  sx={{ 
                    width: 36, 
                    height: 36, 
                    background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase() || 'P'}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* User Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            mt: 1.5,
            minWidth: 220,
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            '&:before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            {user?.name || 'User'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email || ''}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => navigate('/production/settings')} sx={{ py: 1.5 }}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
          <Typography variant="body2">Profile Settings</Typography>
        </MenuItem>
        <MenuItem onClick={() => navigate('/production/settings')} sx={{ py: 1.5 }}>
          <ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon>
          <Typography variant="body2">Preferences</Typography>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
          <ListItemIcon><LogoutIcon fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>
          <Typography variant="body2">Logout</Typography>
        </MenuItem>
      </Menu>

      {/* Sidebar Navigation */}
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", border: 'none' },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", border: 'none', boxShadow: '1px 0 3px rgba(0,0,0,0.05)' },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: '64px',
          backgroundColor: '#f8fafc',
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
