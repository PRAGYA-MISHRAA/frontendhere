import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemAvatar, 
  Avatar,  
  Divider,
  IconButton,
  Paper
} from '@mui/material';
import { 
  Notifications as NotificationsIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const merchNotifications = notifications.filter(n => n.to === 'merch' || n.to === 'all');

  const handleNotificationClick = (notification: any) => {
    markAsRead(notification.id);
    if (notification.orderId) {
      navigate(`/merch/order/${notification.orderId}`);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead('merch');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5">Notifications</Typography>
        <IconButton onClick={handleMarkAllAsRead}>
          <CheckCircleIcon />
          <Typography variant="body2" sx={{ ml: 1 }}>Mark all as read</Typography>
        </IconButton>
      </Box>
      
      <Paper>
        <List>
          {merchNotifications.length === 0 ? (
            <ListItem>
              <ListItemText primary="No notifications" />
            </ListItem>
          ) : (
            merchNotifications.map((notification) => (
              <React.Fragment key={notification.id}>
                <ListItem 
                  component="div"
                  onClick={() => handleNotificationClick(notification)}
                  sx={{
                    bgcolor: notification.read ? 'background.paper' : 'action.hover',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar>
                      <NotificationsIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={notification.message}
                    secondary={new Date(notification.createdAt).toLocaleString()}
                  />
                </ListItem>
                <Divider variant="inset" component="li" />
              </React.Fragment>
            ))
          )}
        </List>
      </Paper>
    </Box>
  );
}
