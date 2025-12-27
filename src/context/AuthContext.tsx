import { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  storeCode: string;
  storeLocation: string;
  role: 'store' | 'merch' | 'production' | 'admin'; // Changed from 'stylist' to 'store'
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, storeCode: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

const mockUsers = [
  {
    id: '1',
    email: 'stylist@rahulmishra.com',
    password: 'password123',
    name: 'Ananya Sharma',
    storeCode: 'RM-MUM-01',
    storeLocation: 'Mumbai - Palladium',
    role: 'store' as const // Changed from 'stylist' to 'store'
  },
  {
    id: '2',
    email: 'merch@rahulmishra.com',
    password: 'password123',
    name: 'Rajesh Kumar',
    storeCode: 'RM-MUM-MERCH',
    storeLocation: 'Mumbai HQ',
    role: 'merch' as const
  },
  {
    id: '3',
    email: 'production@rahulmishra.com',
    password: 'password123',
    name: 'Production Manager',
    storeCode: 'RM-MUM-PROD',
    storeLocation: 'Factory Unit',
    role: 'production' as const
  }
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, storeCode: string) => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const foundUser = mockUsers.find(
        u => u.email === email && u.password === password && u.storeCode === storeCode
      );

      if (foundUser) {
        const { password: _, ...userData } = foundUser;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Debug log
        console.log('Login successful:', userData);
      } else {
        console.log('Login failed - no user found');
        throw new Error('Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log('Logging out');
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}