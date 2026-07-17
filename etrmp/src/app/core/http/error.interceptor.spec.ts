import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { throwError } from 'rxjs';
import { ErrorInterceptor } from './error.interceptor';
import { ErrorHandlerService } from './error-handler.service';

describe('ErrorInterceptor', () => {
  let interceptor: ErrorInterceptor;
  let errorHandler: jasmine.SpyObj<ErrorHandlerService>;

  beforeEach(() => {
    const errorHandlerSpy = jasmine.createSpyObj('ErrorHandlerService', ['handleError']);

    TestBed.configureTestingModule({
      providers: [
        ErrorInterceptor,
        { provide: ErrorHandlerService, useValue: errorHandlerSpy }
      ]
    });

    interceptor = TestBed.inject(ErrorInterceptor);
    errorHandler = TestBed.inject(ErrorHandlerService) as jasmine.SpyObj<ErrorHandlerService>;
  });

  it('should delegate errors to the error handler', () => {
    const req = new HttpRequest('GET', '/api/test');
    const handler: HttpHandler = { handle: () => throwError(() => new Error('boom')) };

    interceptor.intercept(req, handler).subscribe({ error: () => undefined });

    expect(errorHandler.handleError).toHaveBeenCalled();
  });
});
