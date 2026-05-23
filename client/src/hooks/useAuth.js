import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../utils/api';
import useStore from '../store/useStore';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const { setAuth, logout: storeLogout, user, token } = useStore();

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      try {
        const { data } = await authAPI.login({ email, password });
        setAuth(data.token, data.user);
        toast.success(`Welcome back, ${data.user.name}!`);
        return true;
      } catch (err) {
        const msg = err.response?.data?.error || 'Login failed';
        toast.error(msg);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAuth]
  );

  const register = useCallback(
    async (name, email, password, upiId) => {
      setLoading(true);
      try {
        const { data } = await authAPI.register({ name, email, password, upiId });
        setAuth(data.token, data.user);
        toast.success('Account created successfully!');
        return true;
      } catch (err) {
        const msg = err.response?.data?.error || 'Registration failed';
        toast.error(msg);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAuth]
  );

  const logout = useCallback(() => {
    storeLogout();
    toast.success('Logged out');
  }, [storeLogout]);

  return { login, register, logout, loading, user, token };
}

export default useAuth;
