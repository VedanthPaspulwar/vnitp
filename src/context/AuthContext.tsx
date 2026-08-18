import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthUser, UserRole, VALID_CREDENTIALS, USER_PROFILES, ROLE_CONFIGS, RoleConfig } from '../types/authTypes';

interface AuthContextType {
  user: AuthUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  roleConfig: RoleConfig | null;
  login: (username: string, password: string, role: UserRole) => { success: boolean; error?: string };
  logout: () => void;
  hasPermission: (permission: keyof RoleConfig['permissions']) => boolean;
  isTabAllowed: (tab: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  // Restore session on mount
  useEffect(() => {
    try {
      const savedUser = sessionStorage.getItem('trafficAI_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser) as AuthUser;
        if (parsed && parsed.role && USER_PROFILES[parsed.role]) {
          setUser(parsed);
        }
      }
    } catch {
      sessionStorage.removeItem('trafficAI_user');
    }
  }, []);

  const login = useCallback((username: string, password: string, role: UserRole): { success: boolean; error?: string } => {
    const credential = VALID_CREDENTIALS.find(
      (c) => c.username === username && c.password === password && c.role === role
    );

    if (!credential) {
      return { success: false, error: 'Invalid credentials. Please check your username and password.' };
    }

    const profile = USER_PROFILES[role];
    setUser(profile);
    sessionStorage.setItem('trafficAI_user', JSON.stringify(profile));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('trafficAI_user');
  }, []);

  const roleConfig = user ? ROLE_CONFIGS[user.role] : null;

  const hasPermission = useCallback((permission: keyof RoleConfig['permissions']): boolean => {
    if (!roleConfig) return false;
    return roleConfig.permissions[permission];
  }, [roleConfig]);

  const isTabAllowed = useCallback((tab: string): boolean => {
    if (!roleConfig) return false;
    return roleConfig.allowedTabs.includes(tab);
  }, [roleConfig]);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        isAuthenticated: !!user,
        roleConfig,
        login,
        logout,
        hasPermission,
        isTabAllowed,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
