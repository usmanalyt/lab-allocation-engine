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

  useEffect(() => {
    // Check localStorage for existing session on mount
    const token = localStorage.getItem('lab_token');
    const userId = localStorage.getItem('lab_user_id');
    const universityId = localStorage.getItem('lab_university_id');
    const role = localStorage.getItem('lab_role') as 'STUDENT' | 'STAFF' | 'SUPER_ADMIN' | null;
    const isStaff = localStorage.getItem('lab_is_staff') === 'true';
    const isAdmin = localStorage.getItem('lab_is_admin') === 'true';

    setAuthState({
      token,
      userId,
      universityId,
      role,
      isStaff,
      isAdmin,
      isInitialized: true,
    });
  }, []);

  const login = (token: string, userId: string, universityId: string, role: 'STUDENT' | 'STAFF' | 'SUPER_ADMIN', isStaff: boolean, isAdmin: boolean) => {
    localStorage.setItem('lab_token', token);
    localStorage.setItem('lab_user_id', userId);
    localStorage.setItem('lab_university_id', universityId);
    localStorage.setItem('lab_role', role);
    localStorage.setItem('lab_is_staff', String(isStaff));
    localStorage.setItem('lab_is_admin', String(isAdmin));
    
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

  const logout = () => {
    localStorage.removeItem('lab_token');
    localStorage.removeItem('lab_user_id');
    localStorage.removeItem('lab_university_id');
    localStorage.removeItem('lab_role');
    localStorage.removeItem('lab_is_staff');
    localStorage.removeItem('lab_is_admin');
    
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
