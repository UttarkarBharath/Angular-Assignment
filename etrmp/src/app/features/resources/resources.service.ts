import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { ResourceAllocation } from './resource-allocation.model';

@Injectable({ providedIn: 'root' })
export class ResourcesService {
  private allocations: ResourceAllocation[] = [
    { id: 1, employee: 'Alex Chen', project: 'Enterprise Portal Redesign', allocationPercent: 75 },
    { id: 2, employee: 'Priya Singh', project: 'Mobile Workforce App', allocationPercent: 50 },
    { id: 3, employee: 'Noah Patel', project: 'Analytics Platform', allocationPercent: 90 },
    { id: 4, employee: 'Mina Gomez', project: 'Enterprise Portal Redesign', allocationPercent: 40 }
  ];

  getAllocations() {
    return of(this.allocations);
  }

  createAllocation(allocation: ResourceAllocation) {
    const newAllocation = { ...allocation, id: Date.now() };
    this.allocations = [newAllocation, ...this.allocations];
    return of(newAllocation);
  }

  deleteAllocation(id: number) {
    this.allocations = this.allocations.filter((item) => item.id !== id);
    return of(true);
  }
}
