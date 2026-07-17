export interface TaskItem {
  taskId: number;
  taskName: string;
  description: string;
  assignedUser: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  dueDate: string;
  status: 'Backlog' | 'In Progress' | 'Review' | 'Completed';
  estimatedHours: number;
  actualHours: number;
}
