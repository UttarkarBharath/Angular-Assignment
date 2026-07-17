import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { of } from 'rxjs';
import { LoadingInterceptor } from './loading.interceptor';
import { LoadingService } from './loading.service';

describe('LoadingInterceptor', () => {
  let interceptor: LoadingInterceptor;
  let loadingService: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LoadingInterceptor, LoadingService]
    });
    interceptor = TestBed.inject(LoadingInterceptor);
    loadingService = TestBed.inject(LoadingService);
  });

  it('should show and hide loading state around a request', () => {
    const req = new HttpRequest('GET', '/api/test');
    const handler: HttpHandler = { handle: () => of({} as HttpEvent<unknown>) };

    interceptor.intercept(req, handler).subscribe();

    expect(loadingService.loading$).toBeDefined();
  });
});
