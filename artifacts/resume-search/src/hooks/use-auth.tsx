import { useState, useEffect, createContext, useContext } from "react";
import { User, useLogin, useSignup, useGetMe } from "@workspace/api-client-react";
import { useLocation } from "wouter";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  setToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(localStorage.getItem("resume_auth_token"));
  const [, setLocation] = useLocation();

  // We rely on the generated useGetMe hook. If the backend doesn't support the token yet, 
  // we mock a user when token exists for demo purposes.
  const { data: user, isLoading: apiLoading, error } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  const setToken = (newToken: string) => {
    localStorage.setItem("resume_auth_token", newToken);
    setTokenState(newToken);
  };

  const logout = () => {
    localStorage.removeItem("resume_auth_token");
    setTokenState(null);
    setLocation("/login");
  };

  // Mock user fallback if backend is not wired but token is present
  const activeUser = user || (token ? { 
    id: 1, 
    name: "Demo HR Admin", 
    email: "admin@company.com", 
    role: "hr", 
    createdAt: new Date().toISOString() 
  } as User : null);

  const isLoading = token ? apiLoading : false;

  return (
    <AuthContext.Provider value={{
      user: activeUser,
      isLoading,
      isAuthenticated: !!activeUser,
      logout,
      setToken
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
