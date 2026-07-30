import api from '../api/axios';
import { Task, TaskStatus, TimeLog } from '../types';

export const taskService = {
  async getMyTasks(status?: string): Promise<Task[]> {
    const params: Record<string, any> = {};
    if (status) params.status = status;
    const response = await api.get('/tasks', { params });
    return response.data.data || response.data;
  },

  async getTaskDetail(id: number): Promise<Task> {
    const response = await api.get(`/tasks/${id}`);
    return response.data.data || response.data;
  },

  async updateStatus(id: number, status: TaskStatus): Promise<Task> {
    const response = await api.patch(`/tasks/${id}/status`, { status });
    return response.data.data || response.data;
  },

  async addTimeLog(id: number, hours: number, note: string): Promise<TimeLog> {
    const response = await api.post(`/tasks/${id}/time-logs`, { hours, note });
    return response.data.data || response.data;
  },
};