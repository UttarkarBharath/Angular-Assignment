import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from './dashboard.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent, NoopAnimationsModule],
      providers: [
        {
          provide: DashboardService,
          useValue: {
            refresh: jasmine.createSpy('refresh'),
            dashboardView$: of({
              summary: { totalProjects: 1, activeProjects: 1, completedTasks: 1, pendingTasks: 1, teamUtilization: 50 },
              chartData: { projectStatus: [], taskDistribution: [], resourceAllocation: [] }
            })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should compute allocation total safely', () => {
    expect(component.getAllocationTotal()).toBe(0);
  });
});
