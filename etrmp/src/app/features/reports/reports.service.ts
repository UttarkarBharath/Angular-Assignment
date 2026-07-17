import { Injectable } from '@angular/core';
import { ReportItem } from './report.model';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  getProjectSummary(): ReportItem[] {
    return [
      { title: 'Active Projects', value: 6, detail: 'Projects currently in progress' },
      { title: 'Completed Projects', value: 3, detail: 'Milestones achieved' },
      { title: 'Budget Utilized', value: '82%', detail: 'Against approved budget' }
    ];
  }

  getTaskCompletion(): ReportItem[] {
    return [
      { title: 'Tasks Completed', value: 24, detail: 'Completed this period' },
      { title: 'Tasks Pending', value: 8, detail: 'Still in backlog or review' },
      { title: 'On-Time Delivery', value: '91%', detail: 'Tasks delivered on schedule' }
    ];
  }

  getResourceUtilization(): ReportItem[] {
    return [
      { title: 'High Utilization', value: 4, detail: 'Resources above 80%' },
      { title: 'Balanced Capacity', value: 5, detail: 'Resources within target range' },
      { title: 'Available Capacity', value: 3, detail: 'Resources with room to absorb work' }
    ];
  }
}
