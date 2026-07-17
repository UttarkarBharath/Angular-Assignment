import { TestBed } from '@angular/core/testing';
import { DashboardService, DashboardChartData, DashboardSummary } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DashboardService);
  });

  it('should provide dashboard summary and chart data', (done) => {
    service.dashboardView$.subscribe((payload: { summary: DashboardSummary; chartData: DashboardChartData }) => {
      expect(payload.summary.totalProjects).toBeGreaterThan(0);
      expect(payload.chartData.projectStatus.length).toBeGreaterThan(0);
      done();
    });

    service.refresh();
  });
});
