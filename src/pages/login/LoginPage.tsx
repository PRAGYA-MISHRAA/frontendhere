import { useState, useEffect } from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  Alert,
  CircularProgress,
  TextField,
  Button,
  Radio,
  RadioGroup,
  FormLabel,
  FormControlLabel as MuiFormControlLabel
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import LocalMallIcon from '@mui/icons-material/LocalMall';
import { styled } from '@mui/material/styles';
import { useAuth } from "../../context/AuthContext";

interface StyledPaperProps {
  shaking: number;
}

const StyledPaper = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'shaking',
})<StyledPaperProps>(({ theme, shaking }) => ({
  width: 400,
  padding: theme.spacing(5, 4),
  borderRadius: 16,
  boxShadow: `0 10px 40px -10px ${theme.palette.primary.main}20`,
  border: `1px solid ${theme.palette.divider}`,
  transform: shaking ? "translateX(10px)" : "scale(1)",
  transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
  backgroundColor: "rgba(255, 255, 255, 0.98)",
  backdropFilter: "blur(12px)",
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    background: 'linear-gradient(90deg, #1976d2 0%, #00bcd4 100%)',
  },
  animation: 'fadeIn 0.6s ease-out',
  '@keyframes fadeIn': {
    '0%': {
      opacity: 0,
      transform: 'translateY(10px)'
    },
    '100%': {
      opacity: 1,
      transform: 'translateY(0)'
    }
  }
}));

type LoginRole = 'STORE' | 'MERCH' | 'PRODUCTION';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginRole, setLoginRole] = useState<LoginRole>('STORE');
  const [error, setError] = useState("");
  const [shaking, setShaking] = useState(false);
  
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user && !loading) {
      const roleRoutes: Record<string, string> = {
        'store': '/store',
        'merch': '/merch',
        'production': '/production',
        'admin': '/admin',
      };
      const route = roleRoutes[user.role] || '/';
      navigate(route, { replace: true });
    }
  }, [user, loading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!email || !password) {
      setError("Please enter both email and password");
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      return;
    }

    // Map role to store code
    const roleToStoreCode: Record<LoginRole, string> = {
      STORE: 'RM-MUM-01',
      MERCH: 'RM-MUM-MERCH',
      PRODUCTION: 'RM-MUM-PROD',
    };
    
    const storeCode = roleToStoreCode[loginRole];

    try {
      await login(email, password, storeCode);
      
      // Navigate based on user role after successful login
      const roleRoutes: Record<string, string> = {
        'store': '/store',
        'merch': '/merch',
        'production': '/production',
        'admin': '/admin',
      };
      
      // Get user from localStorage since state might not be updated yet
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        const route = roleRoutes[userData.role] || '/';
        navigate(route, { replace: true });
      }
    } catch (err) {
      setError("Invalid credentials. Please try again.");
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: [
          'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23cbd5e1' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        ].join(','),
        padding: 3,
        position: 'relative',
      }}
    >
      <StyledPaper elevation={0} shaking={shaking ? 1 : 0}>
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: '20%',
              bgcolor: 'white',
              color: 'primary.main',
              mb: 3,
              boxShadow: '0 8px 24px rgba(25, 118, 210, 0.1)',
              border: '2px solid',
              borderColor: 'primary.light',
              transform: 'rotate(45deg)',
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              '&:hover': {
                transform: 'rotate(0deg) scale(1.05)',
                boxShadow: '0 12px 32px rgba(25, 118, 210, 0.15)',
              },
              '& > svg': {
                transform: 'rotate(-45deg)',
                transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              },
              '&:hover > svg': {
                transform: 'rotate(0deg)',
              },
            }}
          >
            <LocalMallIcon sx={{ fontSize: 36 }} />
          </Box>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 800,
              background: 'linear-gradient(90deg, #1976d2 0%, #00bcd4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              mb: 1,
              letterSpacing: '-0.5px',
              fontSize: '2rem',
            }}
          >
            Fashion System
          </Typography>
          <Typography 
            variant="subtitle1" 
            sx={{ 
              color: 'text.secondary',
              fontWeight: 500,
              fontSize: '1rem',
              letterSpacing: '0.5px',
              maxWidth: 300,
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            Sign in to access your account
          </Typography>
        </Box>

        {/* Role Selection */}
        <Box sx={{ mb: 4, p: 3, bgcolor: 'grey.50', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <FormLabel component="legend" sx={{ mb: 2, fontWeight: 700, color: 'text.primary', fontSize: '1.1rem' }}>
            Select Login Type:
          </FormLabel>
          <RadioGroup
            value={loginRole}
            onChange={(e) => setLoginRole(e.target.value as LoginRole)}
          >
            <MuiFormControlLabel 
              value="STORE" 
              control={<Radio />} 
              label={
                <Box>
                  <Typography variant="body1" fontWeight={600}>Store</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Access store dashboard and inventory
                  </Typography>
                </Box>
              } 
              sx={{ 
                mb: 2,
                p: 1.5,
                borderRadius: 2,
                bgcolor: loginRole === 'STORE' ? 'primary.50' : 'transparent',
                border: '1px solid',
                borderColor: loginRole === 'STORE' ? 'primary.main' : 'divider',
                '&:hover': {
                  bgcolor: 'action.hover',
                }
              }}
            />
            <MuiFormControlLabel 
              value="MERCH" 
              control={<Radio />} 
              label={
                <Box>
                  <Typography variant="body1" fontWeight={600}>Merchandising</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Access merchandising tools and analytics
                  </Typography>
                </Box>
              } 
              sx={{ 
                mb: 2,
                p: 1.5,
                borderRadius: 2,
                bgcolor: loginRole === 'MERCH' ? 'primary.50' : 'transparent',
                border: '1px solid',
                borderColor: loginRole === 'MERCH' ? 'primary.main' : 'divider',
                '&:hover': {
                  bgcolor: 'action.hover',
                }
              }}
            />
            <MuiFormControlLabel 
              value="PRODUCTION" 
              control={<Radio />} 
              label={
                <Box>
                  <Typography variant="body1" fontWeight={600}>Production</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Access production management system
                  </Typography>
                </Box>
              } 
              sx={{ 
                mb: 2,
                p: 1.5,
                borderRadius: 2,
                bgcolor: loginRole === 'PRODUCTION' ? 'primary.50' : 'transparent',
                border: '1px solid',
                borderColor: loginRole === 'PRODUCTION' ? 'primary.main' : 'divider',
                '&:hover': {
                  bgcolor: 'action.hover',
                }
              }}
            />
          </RadioGroup>
        </Box>

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              borderRadius: 2,
            }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {/* Login Form */}
        <Box component="form" onSubmit={handleLogin} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 2 }}
            required
            autoComplete="email"
          />
          
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
            required
            autoComplete="current-password"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{
              py: 1.5,
              borderRadius: 2,
              fontSize: '1rem',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(25, 118, 210, 0.4)',
              },
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>
        </Box>

        <Typography 
          variant="caption" 
          sx={{ 
            display: 'block', 
            textAlign: 'center', 
            color: 'text.secondary',
            mt: 3,
            fontSize: '0.875rem'
          }}
        >
          You will be logged in as: <strong>{loginRole.toLowerCase()}</strong> user
        </Typography>

        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', opacity: 0.8 }}>
            © {new Date().getFullYear()} Fashion System. All rights reserved.
          </Typography>
        </Box>
      </StyledPaper>
    </Box>
  );
}