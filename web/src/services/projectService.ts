import api from '../api/axios';
import type { Client } from './clientService';

export interface Project {
  id: number;
  client_id: number;
  name: string;
  description?: string | null;
  deadline?: string | null;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  client?: Client;
  tasks_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type CreateProjectInput = Omit<Project, 'id' | 'client' | 'tasks_count' | 'created_at' | 'updated_at'>;
export type UpdateProjectInput = Partial<CreateProjectInput>;

export const projectService = {
  async getAll(): Promise<Project[]> {
    const response = await api.get('/projects');
    return response.data.data || response.data;
  },

  async getById(id: number): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data.data || response.data;
  },

  async create(data: CreateProjectInput): Promise<Project> {
    const response = await api.post('/projects', data);
    return response.data.data || response.data;
  },

  async update(id: number, data: UpdateProjectInput): Promise<Project> {
    const response = await api.put(`/projects/${id}`, data);
    return response.data.data || response.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};