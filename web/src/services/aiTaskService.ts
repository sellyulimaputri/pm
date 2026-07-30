import api from '../api/axios';

export interface GeneratedTask {
  title: string;
  description: string;
  category: 'frontend' | 'backend' | 'design' | 'qa';
  estimated_hours: number;
  assignee_id?: string | number | null;
}

export const aiTaskService = {
  async generateTasks(projectId: number, brief: string): Promise<GeneratedTask[]> {
    const response = await api.post(`/projects/${projectId}/tasks/generate`, { brief });
    return response.data.tasks || response.data.data || response.data;
  },
};