export interface Project {
  id: number;
  projectName: string;
  projectCode: string;
  description: string;
  startDate: string;
  endDate: string;
  manager: string;
  status: 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  budget: number;
  progress: number;
}
