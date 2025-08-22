import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { AuthService } from './shared/auth/auth.service';

@Injectable()
export class PermisionInterceptorInterceptor implements HttpInterceptor {

  constructor(private auth: AuthService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Adjuntar token si existe y no está ya presente
    const token = this.auth?.token;
    if (token && !request.headers.has('Authorization')) {
      request = request.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }

    return next.handle(request).pipe(
      catchError((response: HttpErrorResponse) => {
        console.log(response);
        if(response.status == 403){
          alert(response.error.message);
        }
        return throwError(response);
      })
    );
  }
}
