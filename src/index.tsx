import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { StoreProvider } from "./context/StoreContext";
import { OrderProvider } from "./context/OrderContext";
import { NotificationProvider } from "./context/NotificationContext";
import "./style.css"; // ✅ CORRECTED: Changed from "/.style.css" to "./style.css"

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

root.render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <StoreProvider>
            <OrderProvider>
              <App />
            </OrderProvider>
          </StoreProvider>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  </React.StrictMode>
);