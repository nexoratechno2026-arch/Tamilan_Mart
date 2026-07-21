import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getProfile, signInWithGoogle } from '../services/api';
import { isMock, auth, mockAuthService } from '../services/firebase';
import { onAuthStateChanged, signOut, getRedirectResult } from 'firebase/auth';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]     = useState(null);
  const [token, setToken]   = useState(localStorage.getItem('tamilanmart_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isMock) {
      getRedirectResult(auth)
        .then((result) => {
          if (result && result.user) {
            toast.success(`Welcome back, ${result.user.displayName || 'User'}! 🌿`);
          }
        })
        .catch((error) => {
          console.error("Google Redirect login failed:", error);
          toast.error(`Google Sign-In failed: ${error.message}`);
        });
    }

    const handleAuthStateChange = async (authSession) => {
      if (authSession) {
        try {
          const { data } = await getProfile();
          if (data.success) {
            setUser(data.user);
            const userToken = 'token_' + authSession.uid;
            setToken(userToken);
            localStorage.setItem('tamilanmart_token', userToken);
          } else {
            setUser(null);
            setToken(null);
            localStorage.removeItem('tamilanmart_token');
          }
        } catch {
          setUser(null);
          setToken(null);
          localStorage.removeItem('tamilanmart_token');
        }
      } else {
        setUser(null);
        setToken(null);
        localStorage.removeItem('tamilanmart_token');
      }
      setLoading(false);
    };

    if (isMock) {
      return mockAuthService.onAuthStateChanged(handleAuthStateChange);
    } else {
      return onAuthStateChanged(auth, handleAuthStateChange);
    }
  }, []);

  const login = async (mobile, password) => {
    const { data } = await loginUser({ mobile, password });
    return data;
  };

  const register = async (name, mobile, email, password) => {
    const { data } = await registerUser({ name, mobile, email, password });
    return data;
  };

  const loginWithGoogle = async () => {
    const { data } = await signInWithGoogle();
    if (data.success) {
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem('tamilanmart_token', data.token);
    }
    return data;
  };

  const logout = async () => {
    if (isMock) {
      await mockAuthService.logout();
    } else {
      await signOut(auth);
    }
    localStorage.removeItem('tamilanmart_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const { data } = await getProfile();
      if (data.success) setUser(data.user);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, loginWithGoogle, logout, refreshUser, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};


