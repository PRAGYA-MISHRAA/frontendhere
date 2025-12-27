import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

type NotificationParams = {
  orderId: string;
  metadata?: Record<string, any>;
  from: 'store' | 'merch' | 'production';
  to: 'store' | 'merch' | 'production' | 'all';
};

export const useNotificationActions = () => {
  const { sendNotification } = useNotifications();
  const { user } = useAuth();

  const notifyNewOrder = ({ orderId, metadata }: Omit<NotificationParams, 'from' | 'to'>) => {
    sendNotification({
      type: 'NEW_ORDER',
      message: `New order received #${orderId}`,
      orderId,
      from: 'store',
      to: 'merch',
      metadata
    });
  };

  const notifyOrderVerified = ({ orderId, metadata }: Omit<NotificationParams, 'from' | 'to'>) => {
    sendNotification({
      type: 'ORDER_VERIFIED',
      message: `Order #${orderId} has been verified`,
      orderId,
      from: 'merch',
      to: 'store',
      metadata
    });
  };

  const notifyOrderRejected = ({ orderId, reason, metadata }: Omit<NotificationParams, 'from' | 'to'> & { reason: string }) => {
    sendNotification({
      type: 'ORDER_REJECTED',
      message: `Order #${orderId} was rejected: ${reason}`,
      orderId,
      from: 'merch',
      to: 'store',
      metadata: { ...metadata, reason }
    });
  };

  const notifyProductionStarted = ({ orderId, metadata }: Omit<NotificationParams, 'from' | 'to'>) => {
    sendNotification({
      type: 'PRODUCTION_STARTED',
      message: `Production initiated for order #${orderId}`,
      orderId,
      from: 'merch',
      to: 'production',
      metadata
    });
  };

  const notifyProductionComplete = ({ orderId, metadata }: Omit<NotificationParams, 'from' | 'to'>) => {
    sendNotification({
      type: 'PRODUCTION_COMPLETE',
      message: `Production completed for order #${orderId}`,
      orderId,
      from: 'production',
      to: 'store',
      metadata
    });
  };

  const notifyShipped = ({ orderId, trackingNumber, metadata }: Omit<NotificationParams, 'from' | 'to'> & { trackingNumber: string }) => {
    sendNotification({
      type: 'SHIPPED',
      message: `Order #${orderId} has been shipped. Tracking #${trackingNumber}`,
      orderId,
      from: 'store',
      to: 'all',
      metadata: { ...metadata, trackingNumber }
    });
  };

  const notifyMerchDiscussion = ({ orderId, message, metadata, to = 'merch' }: Omit<NotificationParams, 'type' | 'from'> & { message: string, to?: 'store' | 'merch' | 'production' | 'all' }) => {
    if (!user) return;

    sendNotification({
      type: 'MERCH_DISCUSSION',
      message: `Discussion on order #${orderId}: ${message}`,
      orderId,
      from: user.role as 'store' | 'merch' | 'production',
      to,
      metadata: { ...metadata, message }
    });
  };

  return {
    notifyNewOrder,
    notifyOrderVerified,
    notifyOrderRejected,
    notifyProductionStarted,
    notifyProductionComplete,
    notifyShipped,
    notifyMerchDiscussion
  };
};

// Example usage in a component:
/*
const MyComponent = () => {
  const { notifyNewOrder } = useNotificationActions();
  
  const handleNewOrder = (orderId: string) => {
    notifyNewOrder({
      orderId,
      metadata: { /* additional data */ /* }
    });
  };
  
  // ... rest of the component
};
*/
