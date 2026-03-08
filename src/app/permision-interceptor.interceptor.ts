import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router'; // 1. Importar Router
import { NotificationService } from 'src/app/notification/notification.service'; // 2. Importar NotificationService
import { AuthService } from './shared/auth/auth.service';

@Injectable()
export class PermisionInterceptorInterceptor implements HttpInterceptor {

  constructor(
    private auth: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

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
        console.log('Error interceptado:', response);

        if (response.status == 403) {
          const messageText = response.error?.message_text || '';
          
          if (messageText.includes('ya tiene una sala')) {
            this.notificationService.showError(messageText);
          } else {
            const message = 'No tienes permisos para esta acción.';
            this.notificationService.showWarning(message);
          }
        }

        if (response.status === 404) {
          const message = response.error?.message_text || 'El recurso solicitado no existe o fue eliminado.';
          this.notificationService.showError(message);

          const url = this.router.url;

          if (url.includes('/edit/') || url.includes('/profile/') || url.includes('/medical-record/') || url.includes('/atencion-medica/')) {
             this.router.navigate(['/dashboard']);
          }
        }

        return throwError(() => response);
      })
    );
  }
}
