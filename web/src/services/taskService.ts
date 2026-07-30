import api from '../api/axios';

export interface Task {
  id: number;
  project_id: number;
  assignee_id?: number | null;
  title: string;
  description?: string | null;
  category: 'frontend' | 'backend' | 'design' | 'qa';
  deadline?: string | null;
  estimated_hours: number;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  assignee?: { id: number; name: string; email: string };
}

export type CreateTaskInput = Omit<Task, 'id' | 'assignee' | 'status'> & {
  status?: 'todo' | 'in_progress' | 'review' | 'done';
};

export const taskService = {
  // Mengambil daftar task berdasarkan project_id (jika 0 atau undefined, mengambil semua)
  async getByProject(projectId?: number): Promise<Task[]> {
    const url = projectId && projectId > 0 ? `/tasks?project_id=${projectId}` : '/tasks';
    const response = await api.get(url);
    return response.data.data || response.data;
  },

  // Membuat task tunggal
  async create(data: CreateTaskInput): Promise<Task> {
    const response = await api.post('/tasks', data);
    return response.data.data || response.data;
  },

  // Mengubah status task (PATCH /api/tasks/{id}/status)
  async updateStatus(taskId: number, status: Task['status']): Promise<Task> {
    const response = await api.patch(`/tasks/${taskId}/status`, { status });
    return response.data.data || response.data;
  },

  // Menghapus task
  async delete(taskId: number): Promise<void> {
    await api.delete(`/tasks/${taskId}`);
  },

  async assign(taskId: number, assigneeId: number | null): Promise<Task> {
    const response = await api.patch(`/tasks/${taskId}/assign`, {
      assignee_id: assigneeId,
    });
    return response.data.data || response.data;
  },
};