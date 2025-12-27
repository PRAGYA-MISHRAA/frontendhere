// StoreContext.tsx
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { OrderType } from '../types/OrderType';
import { useNotifications } from './NotificationContext';

const ALL_ORDERS_STORAGE_KEY = 'all-orders';
const ALL_ORDERS_UPDATED_EVENT = 'all-orders-updated';

export interface NotificationType {
  id: string;
  type: 'store' | 'merch' | 'production';
  title: string;
  message: string;
  orderId: string;
  read: boolean;
  createdAt: string;
  userId?: string;
}

interface StoreContextType {
  storeOrders: OrderType[];
  addStoreOrder: (orderData: Omit<OrderType, 
    'id' | 
    'orderNumber' | 
    'createdAt' | 
    'updatedAt' | 
    'stylistId' | 
    'stylistName' |
    'merchStatus' |
    'merchRemarks' |
    'discussionMessages' |
    'productionStage' |
    'stageHistory'
  >) => OrderType;
  updateStoreOrder: (id: string, data: Partial<OrderType>) => void;
  deleteStoreOrder: (id: string) => void;
  getOrderById: (id: string) => OrderType | undefined;
  getStoreStats: () => {
    total: number;
    draft: number;
    pending: number;
    approved: number;
    declined: number;
    discussion: number;
    processing: number;
    completed: number;
    cancelled: number;
    totalValue: number;
  };
  notifications: NotificationType[];
  addNotification: (notification: NotificationType) => void;
  clearNotifications: () => void;
}

const generateId = (): string => {
  return 'store-order-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
};

const generateOrderNumber = (): string => {
  const prefix = 'STORE';
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

interface StoreProviderProps {
  children: ReactNode;
  user?: {
    id: string;
    name: string;
    role?: string;
  };
}

const persist = (orders: OrderType[]) => {
  try {
    localStorage.setItem('store-orders', JSON.stringify(orders));
  } catch (error) {
    console.error('Failed to persist store orders:', error);
  }
};

const loadFromStorage = (): OrderType[] => {
  try {
    const stored = localStorage.getItem('store-orders');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load store orders from storage:', error);
    return [];
  }
};

export function StoreProvider({ children, user }: StoreProviderProps) {
  const [storeOrders, setStoreOrders] = useState<OrderType[]>(() => loadFromStorage());
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const { sendNotification } = useNotifications();

  useEffect(() => {
    // Initialize from local store-orders storage
    const storedOrders = loadFromStorage();
    if (storedOrders.length > 0) {
      setStoreOrders(storedOrders);
    }

    // Also synchronize with shared ALL_ORDERS storage so updates from merch/production appear here
    const syncFromAllOrders = () => {
      try {
        const all = JSON.parse(localStorage.getItem(ALL_ORDERS_STORAGE_KEY) || '[]');
        const storeLocation = (user as any)?.storeLocation;

        // Orders from global store that belong to this store
        const relevant = Array.isArray(all) ? all.filter((o: OrderType) => {
          if (!storeLocation) return true;
          return o.storeLocation === storeLocation;
        }) : [];

        // Preserve drafts or local-only orders that are not yet in global list
        const localStored = loadFromStorage();
        const localOnly = localStored.filter((o) => !relevant.some((r) => r.id === o.id));

        // Merge and dedupe by id
        const mergedMap: Record<string, OrderType> = {};
        [...relevant, ...localOnly].forEach((o) => { mergedMap[o.id] = o; });
        const merged = Object.values(mergedMap);

        setStoreOrders(merged);
        persist(merged);
      } catch (err) {
        console.error('Error syncing store orders from ALL_ORDERS:', err);
      }
    };

    // Sync immediately and on events from other tabs/components
    syncFromAllOrders();
    const onStorage = (e: StorageEvent) => {
      if (e.key === ALL_ORDERS_STORAGE_KEY) syncFromAllOrders();
    };
    window.addEventListener('storage', onStorage as any);
    window.addEventListener(ALL_ORDERS_UPDATED_EVENT, syncFromAllOrders as EventListener);

    return () => {
      window.removeEventListener('storage', onStorage as any);
      window.removeEventListener(ALL_ORDERS_UPDATED_EVENT, syncFromAllOrders as EventListener);
    };
  }, [user]);

  useEffect(() => {
    if (storeOrders.length > 0) {
      persist(storeOrders);
    }
  }, [storeOrders]);

  const addStoreOrder = (
    orderData: Omit<OrderType, 
      'id' | 
      'orderNumber' | 
      'createdAt' | 
      'updatedAt' | 
      'stylistId' | 
      'stylistName' |
      'merchStatus' |
      'merchRemarks' |
      'discussionMessages' |
      'productionStage' |
      'stageHistory'
    >
  ): OrderType => {
    const newOrder: OrderType = {
      ...orderData,
      id: generateId(),
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stylistId: user?.id || '-',
      stylistName: user?.name || '-',
      merchStatus: orderData.status === 'Draft' ? 'Pending' : 'Pending', // Default to Pending for now
      merchRemarks: '',
      discussionMessages: [],
      productionStage: 'NotStarted',
      stageHistory: [],
    };

    const updatedOrders = [...storeOrders, newOrder];
    setStoreOrders(updatedOrders);

    // If order is submitted to merch (not draft), add to shared storage
    if (orderData.status === 'Pending') {
      // Add to both store and merch contexts
      const allOrders = JSON.parse(localStorage.getItem(ALL_ORDERS_STORAGE_KEY) || '[]');
      // Check if order already exists to prevent duplicates
      if (!allOrders.some((order: OrderType) => order.id === newOrder.id)) {
        allOrders.push(newOrder);
        localStorage.setItem(ALL_ORDERS_STORAGE_KEY, JSON.stringify(allOrders));
        window.dispatchEvent(new Event(ALL_ORDERS_UPDATED_EVENT));
      }
      
      // Add notification using the notification context
      sendNotification({
        type: 'NEW_ORDER',
        message: `New order ${newOrder.orderNumber} from ${orderData.storeLocation}`,
        orderId: newOrder.id,
        from: 'store',
        to: 'merch',
        metadata: {
          orderNumber: newOrder.orderNumber,
          storeLocation: orderData.storeLocation,
          clientName: orderData.clientName,
          itemName: orderData.itemName,
          quantity: orderData.quantity,
          orderValue: orderData.orderValue,
          requestedDelivery: orderData.requestedDelivery
        }
      });
    }

    return newOrder;
  };

  const updateStoreOrder = (id: string, data: Partial<OrderType>) => {
    const updated = storeOrders.map(order =>
      order.id === id
        ? { ...order, ...data, updatedAt: new Date().toISOString() }
        : order
    );
    setStoreOrders(updated);
  };

  const deleteStoreOrder = (id: string) => {
    const filtered = storeOrders.filter(order => order.id !== id);
    setStoreOrders(filtered);
  };

  const getOrderById = (id: string): OrderType | undefined => {
    return storeOrders.find(order => order.id === id);
  };

  const getStoreStats = () => {
    const total = storeOrders.length;
    const draft = storeOrders.filter(order => order.status === 'Draft').length;
    const pending = storeOrders.filter(order => order.status === 'Pending').length;
    const approved = storeOrders.filter(order => order.status === 'Approved').length;
    const declined = storeOrders.filter(order => order.status === 'Declined').length;
    const discussion = storeOrders.filter(order => order.status === 'Discussion').length;
    const processing = storeOrders.filter(order => order.status === 'Processing').length;
    const completed = storeOrders.filter(order => order.status === 'Completed').length;
    const cancelled = storeOrders.filter(order => order.status === 'Cancelled').length;
    const totalValue = storeOrders.reduce((sum, order) => sum + order.orderValue, 0);
    
    return {
      total,
      draft,
      pending,
      approved,
      declined,
      discussion,
      processing,
      completed,
      cancelled,
      totalValue,
    };
  };

  const addNotification = (notification: NotificationType) => {
    setNotifications(prev => [...prev, notification]);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const contextValue: StoreContextType = {
    storeOrders,
    addStoreOrder,
    updateStoreOrder,
    deleteStoreOrder,
    getOrderById,
    getStoreStats,
    notifications,
    addNotification,
    clearNotifications,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}