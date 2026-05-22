import { defineStore } from 'pinia';
import axios from 'axios';

// Configure standard API base URL
export const API_BASE = 'http://localhost:5000/api';
axios.defaults.baseURL = API_BASE;

interface User {
  id: string;
  email: string;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null as string | null,
    user: null as User | null,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    // Initializes token interceptors and state on boot
    initAuth() {
      if (this.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
        // Optionally decode user email from JWT
        try {
          const payload = JSON.parse(atob(this.token.split('.')[1]));
          this.user = { id: payload.userId, email: payload.email };
        } catch {
          this.logout();
        }
      }
    },

    async login(email: string, password: string): Promise<boolean> {
      this.loading = true;
      this.error = null;
      try {
        const response = await axios.post('/auth/login', { email, password });
        const { token, user } = response.data;

        this.token = token;
        this.user = user;

        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        return true;
      } catch (err: any) {
        this.error = err.response?.data?.error || 'Authentication failed. Please check your credentials.';
        return false;
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    },
  },
});
