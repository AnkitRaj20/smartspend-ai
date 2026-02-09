import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authService } from "@/services/authService";
import { setOneSignalUserId, removeOneSignalUserId } from "@/services/oneSignalService";
import { scheduleTokenRefresh } from "@/services/api";

interface User {
  id: string;
  email: string;
  fullName?: string;
  role?: string;
  plan?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  session: { accessToken: string } | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any | null }>;
  signIn: (email: string, password: string) => Promise<{ error: any | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<{ accessToken: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const initAuth = async () => {
      const accessToken = localStorage.getItem('accessToken');

      if (accessToken) {
        try {
          // Fetch current user
          const response = await authService.getCurrentUser();
          const userData = {
            id: response.data.id,
            email: response.data.email,
            fullName: response.data.fullName,
            role: response.data.role,
            plan: response.data.plan,
            isAdmin: response.data.isAdmin,
          };
          setUser(userData);
          setSession({ accessToken });
          
          // Schedule automatic token refresh
          scheduleTokenRefresh();
          
          // Set OneSignal user ID (non-blocking)
          try {
            await setOneSignalUserId(userData.id);
          } catch (oneSignalError) {
            console.error('OneSignal setup failed during init, but auth succeeded', oneSignalError);
          }
        } catch (error) {
          // Token is invalid, clear it
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          setUser(null);
          setSession(null);
        }
      }

      setLoading(false);
    };

    initAuth();
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const response = await authService.register(email, password, fullName);

      // Store tokens
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);

      // Set user and session
      setUser({
        id: response.data.user.id,
        email: response.data.user.email,
        fullName: response.data.user.fullName,
      });
      setSession({ accessToken: response.data.accessToken });
      
      // Schedule automatic token refresh
      scheduleTokenRefresh();
      
      // Set OneSignal user ID after sign up (non-blocking)
      try {
        await setOneSignalUserId(response.data.user.id);
      } catch (oneSignalError) {
        console.error('OneSignal setup failed, but signup succeeded', oneSignalError);
      }

      return { error: null };
    } catch (error: any) {
      return { error: error.response?.data || error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await authService.login(email, password);

      // Store tokens
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);

      // Set user and session
      const userData = {
        id: response.data.user.id,
        email: response.data.user.email,
        fullName: response.data.user.fullName,
      };
      setUser(userData);
      setSession({ accessToken: response.data.accessToken });
      
      // Schedule automatic token refresh
      scheduleTokenRefresh();
      
      // Set OneSignal user ID (non-blocking)
      try {
        await setOneSignalUserId(userData.id);
      } catch (oneSignalError) {
        console.error('OneSignal setup failed, but login succeeded', oneSignalError);
      }

      return { error: null };
    } catch (error: any) {
      return { error: error.response?.data || error };
    }
  };

  const signOut = async () => {
    try {
      await authService.logout();
    } catch (error) {
      // Ignore errors on logout
    } finally {
      // Remove OneSignal user ID
      await removeOneSignalUserId();
      
      setUser(null);
      setSession(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
