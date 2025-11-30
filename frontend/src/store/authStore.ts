import { create } from 'zustand';
import { authService } from '../services/auth.service';

interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),

  login: async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    const userData = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      role: response.user.role || 'USER'
    };
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(userData));
    set({ user: userData, token: response.token, isAuthenticated: true });
  },

  register: async (email: string, password: string, name: string) => {
    const response = await authService.register({ email, password, name });
    const userData = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      role: response.user.role || 'USER'
    };
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(userData));
    set({ user: userData, token: response.token, isAuthenticated: true });
  },

  googleLogin: async (idToken: string) => {
    const response = await authService.googleLogin(idToken);
    const userData = {
      id: response.user.id,
      email: response.user.email,
      name: response.user.name,
      role: response.user.role || 'USER'
    };
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(userData));
    set({ user: userData, token: response.token, isAuthenticated: true });
  },

  logout: () => {
    authService.logout();
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

