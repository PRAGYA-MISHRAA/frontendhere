import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect
} from "react";
import { webSocketService } from "../services/websocket";

export type NotificationType = {
  id: string;
  type:
    | 'NEW_ORDER'           // Store -> Merch
    | 'ORDER_VERIFIED'      // Merch -> Store
    | 'ORDER_REJECTED'      // Merch -> Store
    | 'PRODUCTION_STARTED'  // Production -> Merch
    | 'PRODUCTION_COMPLETE' // Production -> Store
    | 'SHIPPED'             // Store -> Customer
    | 'MERCH_DISCUSSION';   // Any team -> Any team
  message: string;
  orderId: string;
  from: 'store' | 'merch' | 'production';
  to: 'store' | 'merch' | 'production' | 'all';
  metadata?: Record<string, any>;
  createdAt: string;
  read: boolean;
};


type NotificationContextType = {
  notifications: NotificationType[];
  addNotification: (n: Omit<NotificationType, 'id' | 'createdAt' | 'read'>) => void;
  getUnread: (role: 'store' | 'merch' | 'production') => number;
  markAsRead: (id: string) => void;
  markAllAsRead: (role: 'store' | 'merch' | 'production') => void;
  sendNotification: (notification: Omit<NotificationType, 'id' | 'createdAt' | 'read'>) => void;
};

const NotificationContext = createContext<NotificationContextType>(
  {} as NotificationContextType
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<NotificationType[]>(() => {
    const saved = localStorage.getItem('notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const save = (updated: NotificationType[]) => {
    localStorage.setItem('notifications', JSON.stringify(updated));
    setNotifications(updated);
  };

  const addNotification = (n: Omit<NotificationType, 'id' | 'createdAt' | 'read'>) => {
    const now = Date.now();
    const isDuplicate = notifications.some(existing => {
      if (
        existing.type !== n.type ||
        existing.orderId !== n.orderId ||
        existing.from !== n.from ||
        existing.to !== n.to ||
        existing.message !== n.message
      ) {
        return false;
      }

      const existingTime = Date.parse(existing.createdAt);
      if (Number.isNaN(existingTime)) return false;
      return now - existingTime < 3000;
    });

    if (isDuplicate) return;

    const entry: NotificationType = {
      ...n,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      read: false,
    };

    save([...notifications, entry]);
  };

  const markAsRead = (id: string) => {
    save(
      notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  const markAllAsRead = (role: 'store' | 'merch' | 'production') => {
    save(
      notifications.map(n => 
        (n.to === role || n.to === 'all') ? { ...n, read: true } : n
      )
    );
  };

  const getUnread = (role: 'store' | 'merch' | 'production') => {
    return notifications.filter(n => !n.read && (n.to === role || n.to === 'all')).length;
  };

  const sendNotification = (notification: Omit<NotificationType, 'id' | 'createdAt' | 'read'>) => {
    webSocketService.sendMessage({
      type: 'NOTIFICATION',
      payload: notification
    });
    addNotification(notification);
  };

  // WebSocket setup
  useEffect(() => {
    const handleIncomingMessage = (message: any) => {
      if (message.type === 'NOTIFICATION') {
        addNotification(message.payload);
      }
    };

    const unsubscribe = webSocketService.subscribe(handleIncomingMessage);
    return () => {
      unsubscribe();
    };
  }, [notifications]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        getUnread,
        markAsRead,
        markAllAsRead,
        sendNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
