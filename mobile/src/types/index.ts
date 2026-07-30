export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

export interface Project {
  id: number;
  name: string;
  deadline: string;
  status: string;
}

export interface TimeLog {
  id: number;
  task_id: number;
  hours: number;
  note: string;
  created_at: string;
  user?: User;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string;
  category: 'frontend' | 'backend' | 'design' | 'qa' | 'devops';
  status: TaskStatus;
  estimated_hours: number;
  assignee_id?: number;
  deadline: string;
  project?: Project;
  assignee?: User;
  time_logs?: TimeLog[];
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  type: 'new_task' | 'deadline_warning';
  read: boolean;
  created_at: string;
  task_id?: number;
}