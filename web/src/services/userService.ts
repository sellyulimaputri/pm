

import api from '../api/axios';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'leader' | 'member';
}

export const userService = {
  async getAll(): Promise<User[]> {
    const response = await api.get('/users');
    return response.data.data || response.data;
  },
};