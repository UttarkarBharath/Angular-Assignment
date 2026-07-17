import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TaskItem } from './task.model';

interface KanbanColumn {
  key: string;
  title: string;
  tasks: TaskItem[];
}

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [CommonModule, CdkDropListGroup, CdkDropList, CdkDrag, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="kanban-shell">
      <div class="kanban-header">
        <div>
          <h3>Kanban Board</h3>
          <p>Drag tasks between workflow stages and save updates.</p>
        </div>
        <button mat-stroked-button color="primary" (click)="saveChanges()">Save Changes</button>
      </div>

      <div class="board" cdkDropListGroup>
        <div class="column" *ngFor="let column of columns">
          <div class="column-header">
            <h4>{{ column.title }}</h4>
            <span class="badge">{{ column.tasks.length }}</span>
          </div>

          <div
            cdkDropList
            [id]="column.key"
            [cdkDropListData]="column.tasks"
            class="column-dropzone"
            (cdkDropListDropped)="drop($event)">
            <div class="task-card" *ngFor="let task of column.tasks" cdkDrag>
              <div class="task-top">
                <strong>{{ task.taskName }}</strong>
                <span class="priority">{{ task.priority }}</span>
              </div>
              <p>{{ task.description }}</p>
              <div class="task-meta">
                <span>{{ task.assignedUser }}</span>
                <span>{{ task.dueDate }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `.kanban-shell { display: flex; flex-direction: column; gap: 14px; }`,
    `.kanban-header { display: flex; justify-content: space-between; align-items: center; padding: 2px 0; }`,
    `.kanban-header h3 { margin: 0; font-size: 1.1rem; color: #F8FAFC; }`,
    `.kanban-header p { margin: 4px 0 0; color: #CBD5E1; }`,
    `.board { display: grid; grid-template-columns: repeat(4, minmax(220px, 1fr)); gap: 12px; }`,
    `.column { background: var(--app-surface-muted); border: 1px solid var(--app-border); border-radius: 14px; padding: 12px; min-height: 320px; color: #F8FAFC; }`,
    `.column-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }`,
    `.column-header h4 { color: #F8FAFC; margin: 0; }`,
    `.badge { background: var(--app-surface); border-radius: 999px; padding: 2px 8px; font-size: 12px; font-weight: 600; color: #94A3B8; }`,
    `.column-dropzone { min-height: 240px; display: flex; flex-direction: column; gap: 8px; }`,
    `.task-card { background: var(--app-surface); border: 1px solid var(--app-border); border-radius: 12px; padding: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); cursor: move; color: #E2E8F0; }`,
    `.task-top { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; }`,
    `.task-top strong { color: #FFFFFF; }`,
    `.priority { font-size: 11px; font-weight: 700; color: var(--app-accent); }`,
    `.task-card p { margin: 0; color: #CBD5E1; }`,
    `.task-meta { display: flex; justify-content: space-between; font-size: 12px; color: #94A3B8; margin-top: 8px; }`,
    `.cdk-drag-preview { box-sizing: border-box; border-radius: 10px; box-shadow: 0 8px 16px rgba(0,0,0,0.2); }`,
    `.cdk-drag-placeholder { opacity: 0.35; }`,
    `@media (max-width: 900px) { .board { grid-template-columns: 1fr 1fr; } }`,
    `@media (max-width: 600px) { .board { grid-template-columns: 1fr; } .kanban-header { flex-direction: column; align-items: flex-start; gap: 8px; } }`
  ]
})
export class KanbanBoardComponent implements OnChanges {
  @Input() tasks: TaskItem[] = [];
  @Output() taskMoved = new EventEmitter<{ task: TaskItem; status: string }>();
  @Output() save = new EventEmitter<void>();

  columns: KanbanColumn[] = [
    { key: 'To Do', title: 'To Do', tasks: [] },
    { key: 'In Progress', title: 'In Progress', tasks: [] },
    { key: 'Blocked', title: 'Blocked', tasks: [] },
    { key: 'Completed', title: 'Completed', tasks: [] }
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tasks']) {
      this.buildColumns();
    }
  }

  drop(event: CdkDragDrop<TaskItem[]>): void {
    const previousContainer = event.previousContainer;
    const currentContainer = event.container;

    if (previousContainer === currentContainer) {
      moveItemInArray(currentContainer.data, event.previousIndex, event.currentIndex);
      return;
    }

    transferArrayItem(previousContainer.data, currentContainer.data, event.previousIndex, event.currentIndex);

    const movedTask = currentContainer.data[event.currentIndex];
    if (movedTask) {
      const nextStatus = currentContainer.id as TaskItem['status'];
      movedTask.status = nextStatus;
      this.taskMoved.emit({ task: movedTask, status: nextStatus });
    }

    this.buildColumns();
  }

  saveChanges(): void {
    this.save.emit();
  }

  private buildColumns(): void {
    this.columns = [
      { key: 'To Do', title: 'To Do', tasks: [] },
      { key: 'In Progress', title: 'In Progress', tasks: [] },
      { key: 'Blocked', title: 'Blocked', tasks: [] },
      { key: 'Completed', title: 'Completed', tasks: [] }
    ];

    this.tasks.forEach((task) => {
      const column = this.columns.find((item) => item.key === task.status);
      if (column) {
        column.tasks.push(task);
      }
    });
  }
}
