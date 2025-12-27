import { useState } from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemIcon, 
  Button,
  Avatar,
  Chip,
  IconButton,
  Tabs,
  Tab,
  Divider,
  Card,
  alpha,
  Tooltip,
  Badge,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InfoIcon from "@mui/icons-material/Info";
import WarningIcon from "@mui/icons-material/Warning";
import ErrorIcon from "@mui/icons-material/Error";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import ReceiptIcon from "@mui/icons-material/Receipt";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import FilterListIcon from "@mui/icons-material/FilterList";
import ForumIcon from "@mui/icons-material/Forum";
import { useNotifications } from "../../context/NotificationContext";
import { useNavigate } from "react-router-dom";

export default function StoreNotifications() {
  const { notifications, markAllAsRead, markAsRead } = useNotifications();
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(0);

  const storeNotifications = notifications.filter(n => n.to === 'store' || n.to === 'all');
  const unreadNotifications = storeNotifications.filter(n => !n.read);
  const readNotifications = storeNotifications.filter(n => n.read);

  const getFilteredNotifications = () => {
    switch (currentTab) {
      case 1:
        return unreadNotifications;
      case 2:
        return readNotifications;
      default:
        return storeNotifications;
    }
  };

  const getNotificationIcon = (type: string) => {
    const iconStyles = { fontSize: 20 };
    switch (type) {
      case 'ORDER_VERIFIED':
      case 'ORDER_APPROVED':
      case 'APPROVED':
        return <CheckCircleIcon sx={{ ...iconStyles, color: '#4caf50' }} />;
      case 'ORDER_REJECTED':
      case 'ORDER_DECLINED':
      case 'DECLINED':
        return <ErrorIcon sx={{ ...iconStyles, color: '#f44336' }} />;
      case 'PRODUCTION_STARTED':
      case 'ORDER_PROCESSING':
      case 'PROCESSING':
        return <LocalShippingIcon sx={{ ...iconStyles, color: '#2196f3' }} />;
      case 'NEW_ORDER':
        return <ReceiptIcon sx={{ ...iconStyles, color: '#667eea' }} />;
      case 'PRODUCTION_COMPLETE':
        return <CheckCircleIcon sx={{ ...iconStyles, color: '#10b981' }} />;
      case 'MERCH_DISCUSSION':
        return <ForumIcon sx={{ ...iconStyles, color: '#1976d2' }} />;
      case 'WARNING':
        return <WarningIcon sx={{ ...iconStyles, color: '#ff9800' }} />;
      default:
        return <InfoIcon sx={{ ...iconStyles, color: '#667eea' }} />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'ORDER_VERIFIED':
      case 'ORDER_APPROVED':
      case 'APPROVED':
        return { bg: '#e8f5e9', color: '#2e7d32' };
      case 'ORDER_REJECTED':
      case 'ORDER_DECLINED':
      case 'DECLINED':
        return { bg: '#ffebee', color: '#c62828' };
      case 'PRODUCTION_STARTED':
      case 'ORDER_PROCESSING':
      case 'PROCESSING':
        return { bg: '#e3f2fd', color: '#1565c0' };
      case 'NEW_ORDER':
        return { bg: '#f0f4ff', color: '#667eea' };
      case 'PRODUCTION_COMPLETE':
        return { bg: '#e8f8f0', color: '#10b981' };
      case 'MERCH_DISCUSSION':
        return { bg: '#eaf4ff', color: '#1976d2' };
      case 'WARNING':
        return { bg: '#fff8e1', color: '#f57c00' };
      default:
        return { bg: '#f5f5f5', color: '#757575' };
    }
  };

  const getTimeAgo = (timestamp: string | undefined) => {
    if (!timestamp) return 'Just now';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const handleNotificationClick = (notification: any) => {
    if (markAsRead && !notification.read) {
      markAsRead(notification.id);
    }
    if (notification.orderId) {
      navigate(`/store/order/${notification.orderId}`);
    }
  };

  const displayNotifications = getFilteredNotifications();

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 900, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ 
        display: "flex", 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: "space-between", 
        alignItems: { xs: 'flex-start', sm: 'center' }, 
        gap: 2,
        mb: 3 
      }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Typography variant="h5" fontWeight={700}>
              Notifications
            </Typography>
            {unreadNotifications.length > 0 && (
              <Chip
                size="small"
                label={`${unreadNotifications.length} new`}
                sx={{
                  height: 22,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  bgcolor: alpha('#667eea', 0.1),
                  color: '#667eea',
                }}
              />
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Stay updated with your order activities
          </Typography>
        </Box>
        
        {storeNotifications.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              startIcon={<MarkEmailReadIcon />}
              onClick={() => markAllAsRead('store')}
              variant="outlined"
              size="small"
              disabled={unreadNotifications.length === 0}
              sx={{
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: '#667eea', color: '#667eea' },
              }}
            >
              Mark All Read
            </Button>
            <Button 
              startIcon={<ClearAllIcon />}
              onClick={() => markAllAsRead('store')}
              variant="outlined"
              size="small"
              color="error"
              sx={{ borderColor: 'divider' }}
            >
              Clear All
            </Button>
          </Box>
        )}
      </Box>

      {/* Stats Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2, mb: 3 }}>
        <Card
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            textAlign: 'center',
          }}
        >
          <NotificationsIcon sx={{ fontSize: 28, color: '#667eea', mb: 0.5 }} />
          <Typography variant="h5" fontWeight={700}>{storeNotifications.length}</Typography>
          <Typography variant="caption" color="text.secondary">Total</Typography>
        </Card>
        <Card
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            textAlign: 'center',
            bgcolor: unreadNotifications.length > 0 ? alpha('#667eea', 0.05) : 'transparent',
          }}
        >
          <Badge badgeContent={unreadNotifications.length} color="error">
            <NotificationsActiveIcon sx={{ fontSize: 28, color: '#ff9800', mb: 0.5 }} />
          </Badge>
          <Typography variant="h5" fontWeight={700}>{unreadNotifications.length}</Typography>
          <Typography variant="caption" color="text.secondary">Unread</Typography>
        </Card>
        <Card
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            textAlign: 'center',
          }}
        >
          <MarkEmailReadIcon sx={{ fontSize: 28, color: '#4caf50', mb: 0.5 }} />
          <Typography variant="h5" fontWeight={700}>{readNotifications.length}</Typography>
          <Typography variant="caption" color="text.secondary">Read</Typography>
        </Card>
      </Box>

      {/* Tabs */}
      <Paper 
        elevation={0} 
        sx={{ 
          borderRadius: 2, 
          border: '1px solid', 
          borderColor: 'divider',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
          <Tabs 
            value={currentTab} 
            onChange={(_, v) => setCurrentTab(v)}
            sx={{
              px: 2,
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
                minHeight: 48,
                '&.Mui-selected': {
                  color: '#667eea',
                  fontWeight: 600,
                }
              },
              '& .MuiTabs-indicator': {
                bgcolor: '#667eea',
              }
            }}
          >
            <Tab label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                All
                <Chip size="small" label={storeNotifications.length} sx={{ height: 20, fontSize: '0.7rem' }} />
              </Box>
            } />
            <Tab label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                Unread
                <Chip 
                  size="small" 
                  label={unreadNotifications.length} 
                  sx={{ 
                    height: 20, 
                    fontSize: '0.7rem',
                    bgcolor: unreadNotifications.length > 0 ? alpha('#667eea', 0.1) : 'grey.200',
                    color: unreadNotifications.length > 0 ? '#667eea' : 'text.secondary',
                  }} 
                />
              </Box>
            } />
            <Tab label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                Read
                <Chip size="small" label={readNotifications.length} sx={{ height: 20, fontSize: '0.7rem' }} />
              </Box>
            } />
          </Tabs>
        </Box>

        {/* Notification List */}
        <Box sx={{ p: 0 }}>
          {displayNotifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  bgcolor: 'grey.100',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <NotificationsIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
              </Box>
              <Typography variant="h6" color="text.secondary" fontWeight={600} mb={0.5}>
                {currentTab === 1 ? 'All caught up!' : 'No notifications yet'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {currentTab === 1 
                  ? "You've read all your notifications"
                  : "You'll see notifications here when there are updates to your orders"}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {displayNotifications.map((notification, index) => {
                const notifColor = getNotificationColor(notification.type);
                return (
                  <ListItem 
                    key={notification.id || index}
                    onClick={() => handleNotificationClick(notification)}
                    sx={{ 
                      py: 2,
                      px: 3,
                      cursor: 'pointer',
                      borderBottom: index < displayNotifications.length - 1 ? '1px solid' : 'none',
                      borderColor: 'divider',
                      transition: 'all 0.2s',
                      bgcolor: notification.read ? 'transparent' : alpha('#667eea', 0.03),
                      '&:hover': {
                        bgcolor: alpha('#667eea', 0.06),
                      }
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 52 }}>
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: notifColor.bg,
                        }}
                      >
                        {getNotificationIcon(notification.type)}
                      </Avatar>
                    </ListItemIcon>
                    
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography 
                            variant="body2" 
                            fontWeight={notification.read ? 400 : 600}
                            sx={{ flex: 1 }}
                          >
                            {notification.message}
                          </Typography>
                          {!notification.read && (
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                bgcolor: '#667eea',
                              }}
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                          <Chip
                            size="small"
                            label={notification.type.replace(/_/g, ' ')}
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 500,
                              bgcolor: notifColor.bg,
                              color: notifColor.color,
                            }}
                          />
                          <Typography 
                            variant="caption" 
                            color="text.secondary"
                            sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                          >
                            <AccessTimeIcon sx={{ fontSize: 12 }} />
                            {getTimeAgo(notification.createdAt)}
                          </Typography>
                        </Box>
                      }
                    />

                    <Box sx={{ display: 'flex', gap: 0.5, ml: 1 }}>
                      {!notification.read && (
                        <Tooltip title="Mark as read">
                          <IconButton 
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (markAsRead) markAsRead(notification.id);
                            }}
                            sx={{ 
                              color: 'text.secondary',
                              '&:hover': { color: '#667eea', bgcolor: alpha('#667eea', 0.1) }
                            }}
                          >
                            <MarkEmailReadIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Delete">
                        <IconButton 
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          sx={{ 
                            color: 'text.secondary',
                            '&:hover': { color: '#f44336', bgcolor: alpha('#f44336', 0.1) }
                          }}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
