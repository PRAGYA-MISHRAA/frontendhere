import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { OrderType, StageHistoryType } from '../types/OrderType'; // Removed ProductionStage import
import { useNotificationActions } from '../services/notificationService';
import { useNotifications } from './NotificationContext';

interface Notification {
  id: string;
  type: 'store' | 'merch' | 'production';
  title: string;
  message: string;
  orderId: string;
  read: boolean;
  createdAt: string;
  userId?: string;
}

interface OrderContextType {
  orders: OrderType[];
  notifications: Notification[];
  addOrder: (order: Omit<OrderType, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt' | 'stylistId' | 'stylistName' | 'merchStatus' | 'merchRemarks' | 'discussionMessages' | 'productionStage' | 'stageHistory'>) => void;
  updateOrder: (id: string, updates: Partial<OrderType>) => void;
  updateMerchStatus: (orderId: string, status: 'Pending' | 'Approved' | 'Rejected' | 'Discussion', remarks: string) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  getUnreadNotifications: (type?: 'store' | 'merch' | 'production') => Notification[];
  getStoreStats: () => { total: number; pending: number; approved: number; declined: number; discussion: number; draft: number; rejected: number };
  getMerchStats: () => { 
    total: number; 
    pending: number; 
    approved: number; 
    rejected: number; 
    discussion: number; 
    totalValue: number;
    approvedValue: number;
  };
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

const ALL_ORDERS_STORAGE_KEY = 'all-orders';
const ALL_ORDERS_UPDATED_EVENT = 'all-orders-updated';

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};

interface OrderProviderProps {
  children: ReactNode;
}

export const OrderProvider = ({ children }: OrderProviderProps) => {
  // Notification helpers
  const { notifyOrderVerified, notifyOrderRejected, notifyProductionStarted, notifyMerchDiscussion, notifyNewOrder } = useNotificationActions();
  const { sendNotification } = useNotifications();

  // Load orders from shared storage or fallback to sample data
  const [orders, setOrders] = useState<OrderType[]>(() => {
    try {
      const stored = localStorage.getItem(ALL_ORDERS_STORAGE_KEY);
      if (stored && JSON.parse(stored).length > 0) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading orders from storage:', error);
    }
    // Fallback to sample data if no stored orders
    return [
      // Keep your existing sample orders and add more for merchandising
      {
        id: '1',
        orderNumber: 'ORD-2024-001',
        clientName: 'Rahul Sharma',
        clientPhone: '+91 9876543210',
        clientEmail: 'rahul@example.com',
        storeLocation: 'Mumbai - Palladium',
        itemCode: 'RM-2024-C01',
        itemName: 'Embroidered Silk Saree',
        colour: 'Ivory',
        size: ['M', 'L'],
        quantity: 2,
        orderValue: 45000,
        category: 'Couture',
        priority: 'High',
        productImage: 'https://via.placeholder.com/300x400',
        additionalImages: ['https://via.placeholder.com/300x300'],
        dateOfOrder: '2024-01-15',
        requestedDelivery: '2024-02-28',
        deliveryCity: 'Mumbai',
        internalNotes: 'Client prefers golden thread embroidery',
        specialInstructions: 'Handle with care, delicate fabric',
        status: 'Pending',
        createdAt: '2024-01-15T10:30:00',
        updatedAt: '2024-01-15T10:30:00',
        stylistId: 'ST001',
        stylistName: 'Priya Mehta',
        merchStatus: 'Pending',
        merchRemarks: '',
        discussionMessages: [],
        productionStage: 'NotStarted',
        stageHistory: []
      },
      {
        id: '2',
        orderNumber: 'ORD-2024-002',
        clientName: 'Anjali Patel',
        clientPhone: '+91 9876543211',
        clientEmail: 'anjali@example.com',
        storeLocation: 'Delhi - Emporio',
        itemCode: 'RM-2024-B01',
        itemName: 'Bridal Lehenga',
        colour: 'Gold',
        size: ['Custom'],
        quantity: 1,
        orderValue: 125000,
        category: 'Bridal',
        priority: 'Urgent',
        productImage: 'https://via.placeholder.com/300x400',
        additionalImages: ['https://via.placeholder.com/300x300', 'https://via.placeholder.com/300x300'],
        dateOfOrder: '2024-01-14',
        requestedDelivery: '2024-03-15',
        deliveryCity: 'Delhi',
        internalNotes: 'Destination wedding in Udaipur',
        specialInstructions: 'Extra padding required for blouse',
        status: 'Approved',
        createdAt: '2024-01-14T14:20:00',
        updatedAt: '2024-01-16T11:45:00',
        stylistId: 'ST002',
        stylistName: 'Rajesh Kumar',
        merchStatus: 'Approved',
        merchRemarks: 'Approved with minor fabric adjustment',
        discussionMessages: [],
        productionStage: 'Cutting',
        stageHistory: [
          { stage: 'NotStarted', startedAt: '2024-01-16T11:45:00', endedAt: '2024-01-18T09:00:00' },
          { stage: 'Cutting', startedAt: '2024-01-18T09:00:00', endedAt: null }
        ]
      },
      {
        id: '3',
        orderNumber: 'ORD-2024-003',
        clientName: 'Vikram Singh',
        clientPhone: '+91 9876543212',
        clientEmail: 'vikram@example.com',
        storeLocation: 'Bengaluru - Phoenix',
        itemCode: 'RM-2024-RTW01',
        itemName: 'Silk Kurta Set',
        colour: 'Navy',
        size: ['L', 'XL'],
        quantity: 3,
        orderValue: 35000,
        category: 'Ready-to-Wear',
        priority: 'Normal',
        productImage: 'https://via.placeholder.com/300x400',
        additionalImages: [],
        dateOfOrder: '2024-01-16',
        requestedDelivery: '2024-02-20',
        deliveryCity: 'Bengaluru',
        internalNotes: 'Corporate client',
        specialInstructions: '',
        status: 'Discussion',
        createdAt: '2024-01-16T09:15:00',
        updatedAt: '2024-01-17T16:30:00',
        stylistId: 'ST003',
        stylistName: 'Sneha Reddy',
        merchStatus: 'Discussion',
        merchRemarks: 'Need clarification on fabric quality',
        discussionMessages: [],
        productionStage: 'NotStarted',
        stageHistory: []
      },
      // Add more sample orders for merchandising testing
      {
        id: '4',
        orderNumber: 'ORD-2024-004',
        clientName: 'Meera Iyer',
        clientPhone: '+91 9876543213',
        clientEmail: 'meera@example.com',
        storeLocation: 'Chennai - Phoenix',
        itemCode: 'RM-2024-A01',
        itemName: 'Designer Anarkali',
        colour: 'Emerald',
        size: ['S', 'M'],
        quantity: 2,
        orderValue: 28000,
        category: 'Ready-to-Wear',
        priority: 'Normal',
        productImage: 'https://via.placeholder.com/300x400',
        additionalImages: [],
        dateOfOrder: '2024-01-18',
        requestedDelivery: '2024-03-10',
        deliveryCity: 'Chennai',
        internalNotes: 'Traditional wear for festival',
        specialInstructions: 'Make in pure silk',
        status: 'Pending',
        createdAt: '2024-01-18T11:20:00',
        updatedAt: '2024-01-18T11:20:00',
        stylistId: 'ST004',
        stylistName: 'Arun Kumar',
        merchStatus: 'Pending',
        merchRemarks: '',
        discussionMessages: [],
        productionStage: 'NotStarted',
        stageHistory: []
      },
      {
        id: '5',
        orderNumber: 'ORD-2024-005',
        clientName: 'Sanjay Verma',
        clientPhone: '+91 9876543214',
        clientEmail: 'sanjay@example.com',
        storeLocation: 'Mumbai - Palladium',
        itemCode: 'RM-2024-C02',
        itemName: 'Silk Sherwani',
        colour: 'Burgundy',
        size: ['XL'],
        quantity: 1,
        orderValue: 85000,
        category: 'Couture',
        priority: 'High',
        productImage: 'https://via.placeholder.com/300x400',
        additionalImages: ['https://via.placeholder.com/300x300'],
        dateOfOrder: '2024-01-17',
        requestedDelivery: '2024-02-25',
        deliveryCity: 'Mumbai',
        internalNotes: 'Wedding attire',
        specialInstructions: 'Heavy embroidery work',
        status: 'Approved',
        createdAt: '2024-01-17T09:45:00',
        updatedAt: '2024-01-19T14:30:00',
        stylistId: 'ST001',
        stylistName: 'Priya Mehta',
        merchStatus: 'Approved',
        merchRemarks: 'Approved - fabric available',
        discussionMessages: [],
        productionStage: 'NotStarted',
        stageHistory: []
      },
      {
        id: '6',
        orderNumber: 'ORD-2024-006',
        clientName: 'Neha Gupta',
        clientPhone: '+91 9876543215',
        clientEmail: 'neha@example.com',
        storeLocation: 'Delhi - Emporio',
        itemCode: 'RM-2024-B02',
        itemName: 'Designer Gown',
        colour: 'Black',
        size: ['Custom'],
        quantity: 1,
        orderValue: 95000,
        category: 'Bridal',
        priority: 'Urgent',
        productImage: 'https://via.placeholder.com/300x400',
        additionalImages: ['https://via.placeholder.com/300x300', 'https://via.placeholder.com/300x300'],
        dateOfOrder: '2024-01-19',
        requestedDelivery: '2024-02-15',
        deliveryCity: 'Delhi',
        internalNotes: 'Red carpet event',
        specialInstructions: 'Sequins and bead work required',
        status: 'Declined',
        createdAt: '2024-01-19T15:20:00',
        updatedAt: '2024-01-20T10:15:00',
        stylistId: 'ST002',
        stylistName: 'Rajesh Kumar',
        merchStatus: 'Rejected',
        merchRemarks: 'Insufficient lead time for required craftsmanship',
        discussionMessages: [],
        productionStage: 'NotStarted',
        stageHistory: []
      }
    ];
  });

  useEffect(() => {
    const syncWithStorage = () => {
      try {
        const stored = localStorage.getItem(ALL_ORDERS_STORAGE_KEY);
        if (!stored) return;

        const parsed = JSON.parse(stored);
        setOrders(prev => {
          try {
            return JSON.stringify(prev) !== JSON.stringify(parsed) ? parsed : prev;
          } catch {
            return parsed;
          }
        });
      } catch (error) {
        console.error('Error syncing orders from storage:', error);
      }
    };

    syncWithStorage();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === ALL_ORDERS_STORAGE_KEY) {
        syncWithStorage();
      }
    };

    const handleSameTabUpdate: EventListener = () => {
      syncWithStorage();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(ALL_ORDERS_UPDATED_EVENT, handleSameTabUpdate);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(ALL_ORDERS_UPDATED_EVENT, handleSameTabUpdate);
    };
  }, []);

  // Sync with shared storage when orders change
  useEffect(() => {
    try {
      const next = JSON.stringify(orders);
      const prev = localStorage.getItem(ALL_ORDERS_STORAGE_KEY);
      if (prev !== next) {
        localStorage.setItem(ALL_ORDERS_STORAGE_KEY, next);
        // Notify other contexts/tabs in the same window that ALL_ORDERS changed
        try {
          window.dispatchEvent(new Event(ALL_ORDERS_UPDATED_EVENT));
        } catch (err) {
          // ignore if dispatch fails in some environments
        }
      }
    } catch (error) {
      console.error('Error saving orders to storage:', error);
    }
  }, [orders]);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'merch',
      title: 'New Order Received',
      message: 'Order ORD-2024-007 requires your review',
      orderId: '7',
      read: false,
      createdAt: '2024-01-20T10:00:00'
    },
    {
      id: '2',
      type: 'merch',
      title: 'Order Needs Attention',
      message: 'Order ORD-2024-004 is pending review for 2 days',
      orderId: '4',
      read: false,
      createdAt: '2024-01-20T09:30:00'
    },
    {
      id: '3',
      type: 'store',
      title: 'Order Approved',
      message: 'Your order ORD-2024-005 has been approved',
      orderId: '5',
      read: true,
      createdAt: '2024-01-19T14:30:00'
    }
  ]);

  const addOrder = (orderData: Omit<OrderType, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt' | 'stylistId' | 'stylistName' | 'merchStatus' | 'merchRemarks' | 'discussionMessages' | 'productionStage' | 'stageHistory'>) => {
    const newOrder: OrderType = {
      ...orderData,
      id: `order_${Date.now()}`,
      orderNumber: `ORD-${new Date().getFullYear()}-${(orders.length + 1).toString().padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stylistId: 'ST001',
      stylistName: 'Store User',
      merchStatus: 'Pending',
      merchRemarks: '',
      discussionMessages: [],
      productionStage: 'NotStarted',
      stageHistory: []
    };
    
    setOrders(prev => [...prev, newOrder]);
    
    // Add local notification for merchandising
    addNotification({
      type: 'merch',
      title: 'New Order Received',
      message: `Order ${newOrder.orderNumber} requires review`,
      orderId: newOrder.id
    });

    // Send central notification to merch panel
    try {
      notifyNewOrder({ orderId: newOrder.id, metadata: { orderNumber: newOrder.orderNumber, storeLocation: newOrder.storeLocation } });
    } catch (err) {
      // ignore
    }
  };

  const updateOrder = (id: string, updates: Partial<OrderType>) => {
    setOrders(prev =>
      prev.map(order => {
        if (order.id !== id) return order;

        const nextUpdatedAt = new Date().toISOString();

        const stageChanged =
          typeof updates.productionStage !== 'undefined' &&
          updates.productionStage !== order.productionStage;

        if (!stageChanged) {
          return { ...order, ...updates, updatedAt: nextUpdatedAt };
        }

        const prevHistory: StageHistoryType[] = Array.isArray(order.stageHistory)
          ? order.stageHistory
          : [];

        const closedHistory = prevHistory.map((h, idx) => {
          const isLast = idx === prevHistory.length - 1;
          if (!isLast) return h;
          if (h.endedAt) return h;
          return { ...h, endedAt: nextUpdatedAt };
        });

        const nextHistory: StageHistoryType[] = [
          ...closedHistory,
          {
            stage: updates.productionStage!,
            startedAt: nextUpdatedAt,
            endedAt: null,
            notes: updates.internalNotes ? String(updates.internalNotes) : 'Stage updated'
          }
        ];

        // Notify store about production stage changes
        try {
          if (updates.productionStage === 'Completed') {
            // Production completed
            sendNotification({
              type: 'PRODUCTION_COMPLETE',
              message: `Production completed for order ${order.orderNumber}`,
              orderId: order.id,
              from: 'production',
              to: 'store',
              metadata: { stage: updates.productionStage }
            });
          } else {
            sendNotification({
              type: 'PRODUCTION_STARTED',
              message: `Production stage updated to ${updates.productionStage} for order ${order.orderNumber}`,
              orderId: order.id,
              from: 'production',
              to: 'store',
              metadata: { stage: updates.productionStage }
            });
          }
        } catch (err) {
          // ignore notification errors
        }

        return {
          ...order,
          ...updates,
          updatedAt: nextUpdatedAt,
          stageHistory: nextHistory,
        };
      })
    );
  };

  const updateMerchStatus = (orderId: string, status: 'Pending' | 'Approved' | 'Rejected' | 'Discussion', remarks: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Update order status - map Rejected to Declined for global status
    updateOrder(orderId, {
      merchStatus: status,
      merchRemarks: remarks,
      // Map merchandising status to global status
      // Note: 'Rejected' in merchStatus maps to 'Declined' in global status
      status: status === 'Approved' ? 'Approved' : 
              status === 'Rejected' ? 'Declined' :
              status === 'Discussion' ? 'Discussion' : 'Pending'
    });

    // Create notifications based on status
    if (status === 'Approved') {
      addNotification({
        type: 'store',
        title: 'Order Approved',
        message: `Order ${order.orderNumber} has been approved by merchandising`,
        orderId
      });
      addNotification({
        type: 'production',
        title: 'New Production Order',
        message: `Order ${order.orderNumber} is ready for production`,
        orderId
      });

      // Centralized notifications for other panels
      try {
        notifyOrderVerified({ orderId, metadata: { approvedBy: 'Merchandising', orderNumber: order.orderNumber } });
      } catch (err) {
        // ignore
      }
      try {
        // Notify production that order is ready
        notifyProductionStarted({ orderId, metadata: { orderNumber: order.orderNumber } });
      } catch (err) {}

    } else if (status === 'Rejected') {
      addNotification({
        type: 'store',
        title: 'Order Declined',
        message: `Order ${order.orderNumber} was declined: ${remarks}`,
        orderId
      });

      try {
        notifyOrderRejected({ orderId, reason: remarks, metadata: { rejectedBy: 'Merchandising', orderNumber: order.orderNumber } });
      } catch (err) {}

    } else if (status === 'Discussion') {
      addNotification({
        type: 'store',
        title: 'Order Under Discussion',
        message: `Order ${order.orderNumber} requires clarification: ${remarks}`,
        orderId
      });

      try {
        notifyMerchDiscussion({ orderId, message: remarks, metadata: { author: 'Merchandising', orderNumber: order.orderNumber }, to: 'store' });
      } catch (err) {}
    }
  };

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false
    };
    
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const getUnreadNotifications = (type?: 'store' | 'merch' | 'production') => {
    if (type) {
      return notifications.filter(n => n.type === type && !n.read);
    }
    return notifications.filter(n => !n.read);
  };

  const getStoreStats = () => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'Pending').length;
    const approved = orders.filter(o => o.status === 'Approved').length;
    const declined = orders.filter(o => o.status === 'Declined').length;
    const discussion = orders.filter(o => o.status === 'Discussion').length;
    const draft = orders.filter(o => o.status === 'Draft').length;
    const rejected = orders.filter(o => o.merchStatus === 'Rejected').length; // Count from merchStatus
    
    return { total, pending, approved, declined, discussion, draft, rejected };
  };

  const getMerchStats = () => {
    // Filter only orders that have been processed by merchandising
    const merchOrders = orders.filter(o => ['Pending', 'Approved', 'Rejected', 'Discussion'].includes(o.merchStatus));
    const total = merchOrders.length;
    const pending = orders.filter(o => o.merchStatus === 'Pending').length;
    const approved = orders.filter(o => o.merchStatus === 'Approved').length;
    const rejected = orders.filter(o => o.merchStatus === 'Rejected').length;
    const discussion = orders.filter(o => o.merchStatus === 'Discussion').length;
    const totalValue = orders.reduce((sum, o) => sum + o.orderValue, 0);
    const approvedValue = orders
      .filter(o => o.merchStatus === 'Approved')
      .reduce((sum, o) => sum + o.orderValue, 0);
    
    return { total, pending, approved, rejected, discussion, totalValue, approvedValue };
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        notifications,
        addOrder,
        updateOrder,
        updateMerchStatus,
        addNotification,
        markNotificationAsRead,
        getUnreadNotifications,
        getStoreStats,
        getMerchStats
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};