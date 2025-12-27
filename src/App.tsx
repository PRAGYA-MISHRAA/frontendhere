import { Routes, Route } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ProtectedRoute from "./components/ProductedRoute";
import { ProductionProvider } from "./context/ProductionContext";

import LoginPage from "./pages/login/LoginPage";

// Layouts
import StoreLayout from "./layouts/StoreLayout";
import MerchLayout from "./layouts/MerchLayout";
import ProductionLayout from "./layouts/ProductionLayout";

// Store Pages
import StoreDashboard from "./pages/store/StoreDashboard";
import StoreNewOrder from "./pages/store/StoreNewOrder";
import StoreOrderList from "./pages/store/StoreOrderList";
import StoreOrderDetails from "./pages/store/StoreOrderDetails";
import StoreReport from "./pages/store/StoreReport";
import StoreNotifications from "./pages/store/StoreNotification";
import StoreSettings from "./pages/store/StoreSettings";

// Merch Pages
import MerchDashboard from "./pages/merch/MerchDashboard";
import MerchOrderList from "./pages/merch/MerchOrderList";
import MerchOrderDetails from "./pages/merch/MerchOrderDetails";
import MerchAnalytics from "./pages/merch/MerchAnalytics";
import MerchPerformance from "./pages/merch/MerchPerformance";
import MerchReport from "./pages/merch/MerchReport";
import MerchSettings from "./pages/merch/MerchSettings";
import NotificationsPage from "./pages/merch/NotificationsPage";

// Production Pages
import ProductionDashboard from "./pages/production/ProductionDashboard"
import ProductionOrderList from "./pages/production/ProductionOrderList";
import ProductionOrderDetails from "./pages/production/ProductionOrderDetails";
import ProductionBoard from "./pages/production/ProductionBoard";
import ProductionInventory from "./pages/production/ProductionInventory";
import ProductionSettings from "./pages/production/ProductionSettings";
import ProductionShipping from "./pages/production/ProductionShipping";
import ProductionNotificationsPage from "./pages/production/ProductionNotificationsPage";

function App() {
  return (
    <>
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      
      {/* Store Routes */}
      <Route 
        path="/store" 
        element={
          <ProtectedRoute allowedRoles={["store", "admin"]}>
            <StoreLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StoreDashboard />} />
        <Route path="new-order" element={<StoreNewOrder />} />
        <Route path="orders" element={<StoreOrderList />} />
        <Route path="order/:id" element={<StoreOrderDetails />} />
        <Route path="reports" element={<StoreReport />} />
        <Route path="notifications" element={<StoreNotifications />} />
        <Route path="settings" element={<StoreSettings />} />
      </Route>

      {/* Merch Routes */}
      <Route 
        path="/merch" 
        element={
          <ProtectedRoute allowedRoles={["merch", "admin"]}>
            <MerchLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<MerchDashboard />} />
        <Route path="orders" element={<MerchOrderList />} />
        <Route path="order/:id" element={<MerchOrderDetails />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="analytics" element={<MerchAnalytics />} />
        <Route path="performance" element={<MerchPerformance />} />
        <Route path="reports" element={<MerchReport />} />
        <Route path="settings" element={<MerchSettings />} />
      </Route>

      {/* Production Routes */}
      <Route 
        path="/production" 
        element={
          <ProtectedRoute allowedRoles={["production", "admin"]}>
            <ProductionProvider>
              <ProductionLayout />
            </ProductionProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<ProductionDashboard />} />
        <Route path="board" element={<ProductionBoard />} />
        <Route path="orders" element={<ProductionOrderList />} />
        <Route path="order/:id" element={<ProductionOrderDetails />} />
        <Route path="notifications" element={<ProductionNotificationsPage />} />
        <Route path="inventory" element={<ProductionInventory />} />
        <Route path="settings" element={<ProductionSettings />} />
        <Route path="shipping" element={<ProductionShipping />} />
      </Route>
    </Routes>
    </>
  );
}

export default App;