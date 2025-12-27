import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { OrderType, ProductionStage, StageHistoryType } from '../types/OrderType';

export interface NotificationType {
  type: string;
  message: string;
  orderId: string;
  for: string;
}

interface ProductionContextType {
  productionOrders: OrderType[];
  addProductionOrder: (order: OrderType) => OrderType;
  updateProductionOrder: (id: string, data: Partial<OrderType>) => void;
  deleteProductionOrder: (id: string) => void;
  getOrderById: (id: string) => OrderType | undefined;
  getProductionStats: () => {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    onHold: number;
    cancelled: number;
  };
  notifications: NotificationType[];
  addNotification: (notification: NotificationType) => void;
  clearNotifications: () => void;
}

const ProductionContext = createContext<ProductionContextType | undefined>(undefined);

interface ProductionProviderProps {
  children: ReactNode;
  user?: {
    id: string;
    name: string;
    role?: string;
  };
}

const persist = (orders: OrderType[]) => {
  try {
    localStorage.setItem('production-orders', JSON.stringify(orders));
  } catch (error) {
    console.error('Failed to persist production orders:', error);
  }
};

const loadFromStorage = (): OrderType[] => {
  try {
    const saved = localStorage.getItem('production-orders');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Failed to load production orders:', error);
    return [];
  }
};

export const ProductionProvider: React.FC<ProductionProviderProps> = ({ children, user }) => {
  const [productionOrders, setProductionOrders] = useState<OrderType[]>(() => loadFromStorage());
  const [notifications, setNotifications] = useState<NotificationType[]>([]);

  useEffect(() => {
    persist(productionOrders);
  }, [productionOrders]);

  const addProductionOrder = (order: OrderType): OrderType => {
    const initialStage: ProductionStage = order.productionStage || 'NotStarted';
    const newOrder: OrderType = {
      ...order,
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      productionStage: initialStage,
      stageHistory: [
        ...(order.stageHistory || []),
        {
          stage: initialStage,
          startedAt: new Date().toISOString(),
          endedAt: null,
          notes: 'Order created in production'
        }
      ]
    };

    setProductionOrders(prev => [...prev, newOrder]);
    return newOrder;
  };

  const updateProductionOrder = (id: string, data: Partial<OrderType>) => {
    setProductionOrders(prev => 
      prev.map(order => {
        if (order.id !== id) return order;

        const newStage = data.productionStage;
        const currentStage = order.productionStage;
        const stageChanged = newStage && newStage !== currentStage;
        
        const updatedOrder: OrderType = {
          ...order,
          ...data,
          updatedAt: new Date().toISOString(),
        };

        if (stageChanged && newStage) {
          const stageHistory: StageHistoryType[] = Array.isArray(order.stageHistory) 
            ? [...order.stageHistory] 
            : [];
          
          const stageNotes = 'internalNotes' in data ? data.internalNotes : 'Stage updated';
          const newHistoryEntry: StageHistoryType = {
            stage: newStage,
            startedAt: new Date().toISOString(),
            endedAt: null,
            notes: stageNotes?.toString() || 'Stage updated'
          };

          return {
            ...updatedOrder,
            productionStage: newStage,
            stageHistory: [...stageHistory, newHistoryEntry]
          };
        }

        return updatedOrder;
      })
    );
  };

  const deleteProductionOrder = (id: string) => {
    setProductionOrders(prev => prev.filter(order => order.id !== id));
  };

  const getOrderById = (id: string) => {
    return productionOrders.find(order => order.id === id);
  };

  const getProductionStats = () => {
    return {
      total: productionOrders.length,
      pending: productionOrders.filter(o => o.status === 'Pending' || o.status === 'Draft').length,
      inProgress: productionOrders.filter(o => o.status === 'Processing' || o.status === 'Approved').length,
      completed: productionOrders.filter(o => o.status === 'Completed').length,
      onHold: productionOrders.filter(o => o.status === 'Discussion').length,
      cancelled: productionOrders.filter(o => o.status === 'Cancelled' || o.status === 'Declined').length,
    };
  };

  const addNotification = (notification: NotificationType) => {
    setNotifications(prev => [...prev, notification]);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <ProductionContext.Provider
      value={{
        productionOrders,
        addProductionOrder,
        updateProductionOrder,
        deleteProductionOrder,
        getOrderById,
        getProductionStats,
        notifications,
        addNotification,
        clearNotifications,
      }}
    >
      {children}
    </ProductionContext.Provider>
  );
};

export const useProduction = (): ProductionContextType => {
  const context = useContext(ProductionContext);
  if (context === undefined) {
    throw new Error('useProduction must be used within a ProductionProvider');
  }
  return context;
};