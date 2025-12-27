import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Box, CircularProgress } from "@mui/material";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  // Debug logs
  console.log('ProtectedRoute - loading:', loading);
  console.log('ProtectedRoute - user:', user);
  console.log('ProtectedRoute - allowedRoles:', allowedRoles);
  console.log('ProtectedRoute - current path:', location.pathname);
  
  if (loading) {
    console.log('ProtectedRoute - showing loading spinner');
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh' 
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    console.log('ProtectedRoute - no user, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If allowedRoles is provided, check if user has one of the allowed roles
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.log(`ProtectedRoute - user role "${user.role}" not in allowed roles:`, allowedRoles);
    
    // Redirect to appropriate dashboard based on user role
    if (user.role === "store") {
      console.log('Redirecting to /store');
      return <Navigate to="/store" state={{ from: location }} replace />;
    }
    if (user.role === "merch") {
      console.log('Redirecting to /merch');
      return <Navigate to="/merch" state={{ from: location }} replace />;
    }
    if (user.role === "production") {
      console.log('Redirecting to /production');
      return <Navigate to="/production" state={{ from: location }} replace />;
    }
    
    console.log('Redirecting to home /');
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  console.log('ProtectedRoute - access granted');
  return <>{children}</>;
}