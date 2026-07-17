import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ErrorHandlerService } from './error-handler.service';

@Injectable({ providedIn: 'root' })
export class BaseService {
  protected readonly apiUrl = environment.apiUrl;

  constructor(protected readonly http: HttpClient, protected readonly errorHandler: ErrorHandlerService) {}

  protected get<T>(path: string, params?: HttpParams) {
    return this.http.get<T>(`${this.apiUrl}${path}`, { params }).pipe(retry(2), catchError(this.errorHandler.handleError));
  }

  protected post<T>(path: string, body: unknown) {
    return this.http.post<T>(`${this.apiUrl}${path}`, body).pipe(retry(2), catchError(this.errorHandler.handleError));
  }

  protected put<T>(path: string, body: unknown) {
    return this.http.put<T>(`${this.apiUrl}${path}`, body).pipe(retry(2), catchError(this.errorHandler.handleError));
  }

  protected delete<T>(path: string) {
    return this.http.delete<T>(`${this.apiUrl}${path}`).pipe(retry(2), catchError(this.errorHandler.handleError));
  }
}
