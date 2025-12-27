import React, { useState } from "react";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
  alpha,
  Tooltip,
  useTheme,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  ListAlt as OrdersIcon,
  Analytics as ReportsIcon,
  Settings as SettingsIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  BarChart as BarChartIcon,
  TrendingUp as TrendingUpIcon,
  Storefront as StorefrontIcon,
} from "@mui/icons-material";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useOrders } from "../context/OrderContext";
import { useNotifications } from "../context/NotificationContext";

const drawerWidth = 260;

export default function MerchLayout() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { orders } = useOrders();
  const { getUnread } = useNotifications();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
    handleMenuClose();
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  // Counts for badge
  const pendingCount = orders.filter(o => o.merchStatus === 'Pending').length;
  const discussionCount = orders.filter(o => o.merchStatus === 'Discussion').length;
  const approvedCount = orders.filter(o => o.merchStatus === 'Approved').length;
  const allOrdersBadge = pendingCount + discussionCount + approvedCount;

  // Unread notifications for merch
  const merchUnread = getUnread ? getUnread('merch') : 0;

  const getPageTitle = () => {
    if (location.pathname === '/merch') return 'Dashboard';
    if (location.pathname.includes('orders')) return 'Orders';
    if (location.pathname.includes('reports')) return 'Reports';
    if (location.pathname.includes('analytics')) return 'Analytics';
    if (location.pathname.includes('performance')) return 'Performance';
    if (location.pathname.includes('notifications')) return 'Notifications';
    if (location.pathname.includes('settings')) return 'Settings';
    if (location.pathname.includes('order/')) return 'Order Details';
    return 'Merch Panel';
  };

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon fontSize="small" />, path: "/merch", exact: true },
    { text: "All Orders", icon: <OrdersIcon fontSize="small" />, path: "/merch/orders", badge: allOrdersBadge },
    { text: "Reports", icon: <ReportsIcon fontSize="small" />, path: "/merch/reports" },
    { text: "Analytics", icon: <BarChartIcon fontSize="small" />, path: "/merch/analytics" },
    { text: "Performance", icon: <TrendingUpIcon fontSize="small" />, path: "/merch/performance" },
    { text: "Settings", icon: <SettingsIcon fontSize="small" />, path: "/merch/settings" },
  ];

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: '#fafbfc' }}>
      {/* Brand Header */}
      <Box sx={{ p: 2.5, background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', color: 'white' }}>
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
            <StorefrontIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Merch Panel</Typography>
            <Typography variant="caption" sx={{ opacity: 0.85, fontSize: '0.7rem' }}>
              {user && 'department' in user ? (user as any).department : 'Merchandising'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Navigation Menu */}
      <Box sx={{ flex: 1, p: 2, overflowY: 'auto' }}>
        <Typography 
          variant="caption" 
          sx={{ px: 1.5, mb: 1, display: 'block', color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}
        >
          Main Menu
        </Typography>

        <List sx={{ '& .MuiListItemButton-root': { borderRadius: 2 } }}>
          {menuItems.map((item) => {
            const isActive = item.exact 
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path.split('?')[0]);

            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  sx={{
                    py: 1.15,
                    px: 1.25,
                    transition: 'all 0.2s',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    ...(isActive ? {
                      backgroundColor: alpha('#1976d2', 0.1),
                      color: '#1976d2',
                      '& .MuiListItemIcon-root': { color: '#1976d2' },
                      '&::before': { content: '""', position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', width: 3, height: '60%', borderRadius: '0 4px 4px 0', bgcolor: '#1976d2' }
                    } : {
                      '&:hover': { backgroundColor: alpha('#1976d2', 0.05) },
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
                    primary={item.text}
                    primaryTypographyProps={{ fontWeight: isActive ? 600 : 500, variant: 'body2', fontSize: '0.9rem' }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* User Profile Footer / Logout */}
      <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{ borderRadius: 2, '&:hover': { backgroundColor: alpha('#ef4444', 0.08), color: '#ef4444' } }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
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
          <IconButton color="inherit" edge="start" sx={{ display: { sm: "none" }, mr: 2 }} onClick={handleDrawerToggle}>
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary", fontSize: '1.1rem' }}>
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
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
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
              <IconButton component={Link} to="/merch/notifications" sx={{ color: "text.secondary", '&:hover': { color: '#1976d2', bgcolor: alpha('#1976d2', 0.08) } }}>
                <Badge badgeContent={merchUnread} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            
            {/* User Avatar */}
            <Tooltip title="Profile">
              <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0.5, ml: 0.5 }}>
                <Avatar sx={{ width: 36, height: 36, background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', fontSize: '0.875rem', fontWeight: 600 }}>
                  {user?.name?.charAt(0).toUpperCase() || 'M'}
                </Avatar>
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        {/* Mobile Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: "block", sm: "none" }, "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", border: 'none' } }}
        >
          {drawer}
        </Drawer>

        {/* Desktop Drawer */}
        <Drawer
          variant="permanent"
          open
          sx={{ display: { xs: "none", sm: "block" }, "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box", border: 'none', boxShadow: '1px 0 3px rgba(0,0,0,0.05)' } }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, width: { sm: `calc(100% - ${drawerWidth}px)` }, mt: '64px', backgroundColor: '#f8fafc', minHeight: 'calc(100vh - 64px)', overflowX: 'hidden' }}>
        <Outlet />
      </Box>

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
          <Typography variant="subtitle2" fontWeight={600}>{user?.name || 'User'}</Typography>
          <Typography variant="caption" color="text.secondary">{user?.email || ''}</Typography>
        </Box>
        <Divider />
        <MenuItem onClick={() => navigate('/merch/settings')} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Profile Settings</Typography>
        </MenuItem>
        <MenuItem onClick={() => navigate('/merch/settings')} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Preferences</Typography>
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ py: 1.5, color: 'error.main' }}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" sx={{ color: 'error.main' }} />
          </ListItemIcon>
          <Typography variant="body2">Logout</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}