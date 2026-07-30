import api from '../api/axios';

export interface Client {
  id: number;
  name: string;
  company: string;
  contact?: string | null;
  email?: string | null;
  phone?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type CreateClientInput = Omit<Client, 'id' | 'created_at' | 'updated_at'>;
export type UpdateClientInput = Partial<CreateClientInput>;

export const clientService = {
  async getAll(): Promise<Client[]> {
    const response = await api.get('/clients');
    return response.data.data || response.data;
  },

  async getById(id: number): Promise<Client> {
    const response = await api.get(`/clients/${id}`);
    return response.data.data || response.data;
  },

  async create(data: CreateClientInput): Promise<Client> {
    const response = await api.post('/clients', data);
    return response.data.data || response.data;
  },

  async update(id: number, data: UpdateClientInput): Promise<Client> {
    const response = await api.put(`/clients/${id}`, data);
    return response.data.data || response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/clients/${id}`);
  },
};