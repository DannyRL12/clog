import React, { createContext, useContext, useState, useEffect } from "react";
import { User, AuthState } from "@/types";
import { mockUser } from "@/lib/auth";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing auth on mount
  useEffect(() => {
    const checkAuth = () => {
      const stored = localStorage.getItem("chronolog-auth");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.user && parsed.token) {
            setAuthState({
              user: parsed.user,
              isAuthenticated: true,
              token: parsed.token,
            });
          }
        } catch (error) {
          console.error("Error parsing stored auth:", error);
          localStorage.removeItem("chronolog-auth");
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    try {
      // Simulate API call with shorter delay
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (
            (email === "demo@chronolog.com" && password === "demo123") ||
            (email && password.length >= 6)
          ) {
            resolve(true);
          } else {
            reject(new Error("Invalid credentials"));
          }
        }, 500); // Reduced from 1000ms to 500ms
      });

      const authData = {
        user: {
          ...mockUser,
          email: email,
        },
        isAuthenticated: true,
        token: "mock-token-" + Date.now(),
      };

      // Set state immediately and sync
      setAuthState(authData);
      localStorage.setItem("chronolog-auth", JSON.stringify(authData));

      // Force a small delay to ensure state is updated
      await new Promise((resolve) => setTimeout(resolve, 50));
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
    });
    localStorage.removeItem("chronolog-auth");
    localStorage.removeItem("chronolog-entries");
    localStorage.removeItem("chronolog-current");
    localStorage.removeItem("chronolog-paused");
    localStorage.removeItem("chronolog-settings");
  };

  const updateProfile = (userData: Partial<User>) => {
    if (!authState.user) return;

    const updatedUser = { ...authState.user, ...userData };
    const updatedAuth = { ...authState, user: updatedUser };

    setAuthState(updatedAuth);
    localStorage.setItem("chronolog-auth", JSON.stringify(updatedAuth));
  };

  const value: AuthContextValue = {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
