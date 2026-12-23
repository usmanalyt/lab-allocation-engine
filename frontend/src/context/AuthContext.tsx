import { createContext, useContext, useState, type ReactNode, useEffect } from 'react';

interface AuthState {
  token: string | null;
  userId: string | null;
  universityId: string | null;
  role: 'STUDENT' | 'STAFF' | 'SUPER_ADMIN' | null;
  isStaff: boolean;
  isAdmin: boolean;
  isInitialized: boolean;
}

interface AuthContextType extends AuthState {
  login: (token: string, userId: string, universityId: string, role: 'STUDENT' | 'STAFF' | 'SUPER_ADMIN', isStaff: boolean, isAdmin: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    token: null,
    userId: null,
    universityId: null,
    role: null,
    isStaff: false,
    isAdmin: false,
    isInitialized: false,
  });

  const clearAuthData = () => {
    localStorage.removeItem('lab_token');
    localStorage.removeItem('lab_user_id');
    localStorage.removeItem('lab_university_id');
    localStorage.removeItem('lab_role');
    localStorage.removeItem('lab_is_staff');
    localStorage.removeItem('lab_is_admin');
    localStorage.removeItem('lab_last_activity');
  };

  const logout = () => {
    clearAuthData();
    setAuthState({
      token: null,
      userId: null,
      universityId: null,
      role: null,
      isStaff: false,
      isAdmin: false,
      isInitialized: true,
    });
  };

  useEffect(() => {
    // Check localStorage for existing session on mount
    const token = localStorage.getItem('lab_token');
    const lastActivity = localStorage.getItem('lab_last_activity');
    
    // Check if session expired while away
    if (token && lastActivity && Date.now() - parseInt(lastActivity, 10) > INACTIVITY_TIMEOUT) {
      clearAuthData();
      setAuthState(prev => ({ ...prev, isInitialized: true }));
    } else {
      const userId = localStorage.getItem('lab_user_id');
      const universityId = localStorage.getItem('lab_university_id');
      const role = localStorage.getItem('lab_role') as 'STUDENT' | 'STAFF' | 'SUPER_ADMIN' | null;
      const isStaff = localStorage.getItem('lab_is_staff') === 'true';
      const isAdmin = localStorage.getItem('lab_is_admin') === 'true';

      if (token) {
        localStorage.setItem('lab_last_activity', Date.now().toString());
      }

      setAuthState({
        token,
        userId,
        universityId,
        role,
        isStaff,
        isAdmin,
        isInitialized: true,
      });
    }
  }, []);

  useEffect(() => {
    if (!authState.token) return;

    let lastUpdate = Date.now();
    
    const updateActivity = () => {
      const now = Date.now();
      // Throttle localStorage updates to once per second
      if (now - lastUpdate > 1000) {
        localStorage.setItem('lab_last_activity', now.toString());
        lastUpdate = now;
      }
    };

    const checkInactivity = () => {
      const lastActivityStr = localStorage.getItem('lab_last_activity');
      if (lastActivityStr) {
        const lastActivity = parseInt(lastActivityStr, 10);
        if (Date.now() - lastActivity > INACTIVITY_TIMEOUT) {
          logout();
          alert('You have been logged out due to inactivity.');
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkInactivity();
        updateActivity();
      }
    };

    // Listeners for user activity
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);
    window.addEventListener('scroll', updateActivity);
    window.addEventListener('touchstart', updateActivity, { passive: true });
    
    // Listener for tab switching / minimizing
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Periodic check every minute
    const interval = setInterval(checkInactivity, 60000);

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
      window.removeEventListener('scroll', updateActivity);
      window.removeEventListener('touchstart', updateActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, [authState.token]);

  const login = (token: string, userId: string, universityId: string, role: 'STUDENT' | 'STAFF' | 'SUPER_ADMIN', isStaff: boolean, isAdmin: boolean) => {
    localStorage.setItem('lab_token', token);
    localStorage.setItem('lab_user_id', userId);
    localStorage.setItem('lab_university_id', universityId);
    localStorage.setItem('lab_role', role);
    localStorage.setItem('lab_is_staff', String(isStaff));
    localStorage.setItem('lab_is_admin', String(isAdmin));
    localStorage.setItem('lab_last_activity', Date.now().toString());
    
    setAuthState({
      token,
      userId,
      universityId,
      role,
      isStaff,
      isAdmin,
      isInitialized: true,
    });
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
