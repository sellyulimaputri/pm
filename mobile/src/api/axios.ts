import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { Preferences } from '@capacitor/preferences';

export const API_BASE_URL = 'http://10.45.207.163:8000/api';
// export const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const { value } = await Preferences.get({ key: 'token' });
    if (value && config.headers) {
      config.headers.Authorization = `Bearer ${value}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await Preferences.remove({ key: 'token' });
      await Preferences.remove({ key: 'user' });
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const logoutUser = async () => {
  try {
    // Opsional: panggil API logout backend jika ada
    await api.post('/auth/logout');
  } catch (error) {
    console.warn('Backend logout failed or offline:', error);
  } finally {
    // Hapus data autentikasi dari local storage HP
    await Preferences.remove({ key: 'token' });
    await Preferences.remove({ key: 'user' });
    // Redirect ke halaman Login
    window.location.href = '/login';
  }
};

export default api;