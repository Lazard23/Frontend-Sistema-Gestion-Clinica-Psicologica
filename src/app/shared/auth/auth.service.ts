import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { routes } from '../routes/routes';
import { URL_SERVICIOS } from 'src/app/config/config';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  user: any;
  token: any;

  constructor(private router: Router, public http: HttpClient) {
    this.getLocalStorage();
  }

  // Login con posible OTP
  login(email: string, password: string) {
    const URL = `${URL_SERVICIOS}/auth/login`;
    return this.http.post(URL, { email, password }).pipe(
      map((response: any) => {
        if (response?.needs_otp) {
          return { success: true, needsOtp: true, email };
        }
        if (response?.access_token) {
          this.saveLocalStorage(response);
          return { success: true, token: response.access_token, user: response.user };
        }
        return { success: false, message: 'Credenciales inválidas.' };
      }),
      catchError((error: any) => {
        console.error('Error en login:', error);
        return of({
          success: false,
          message: error?.error?.message || 'Error en el servidor.'
        });
      })
    );
  }

  // Verificar OTP
  verifyOtp(email: string, otp: string) {
    const URL = `${URL_SERVICIOS}/auth/verify-otp`;
    return this.http.post(URL, { email, otp }).pipe(
      map((response: any) => {
        if (response?.access_token) {
          this.saveLocalStorage(response);
          return { success: true, token: response.access_token, user: response.user };
        }
        return { success: false, message: 'Código OTP inválido.' };
      }),
      catchError((error: any) => {
        console.error('Error en OTP:', error);
        return of({
          success: false,
          message: error?.error?.message || 'Error en el servidor al verificar el código.'
        });
      })
    );
  }

  // Reenviar OTP
  resendOtp(email: string) {
    const URL = `${URL_SERVICIOS}/auth/resend-otp`;
    return this.http.post(URL, { email }).pipe(
      map((response: any) => {
        if (response?.success) {
          return { success: true, message: 'Código reenviado correctamente.' };
        }
        return { success: false, message: response?.message || 'No se pudo reenviar el código.' };
      }),
      catchError((error: any) => {
        console.error('Error al reenviar OTP:', error);
        return of({
          success: false,
          message: error?.error?.message || 'Error en el servidor al reenviar el código.'
        });
      })
    );
  }

  // Obtener datos de localStorage
  getLocalStorage() {
    if (localStorage.getItem('token') && localStorage.getItem('user')) {
      const USER = localStorage.getItem('user');
      this.user = JSON.parse(USER ?? '{}');
      this.token = localStorage.getItem('token');
    } else {
      this.user = null;
      this.token = null;
    }
  }

  // Guardar en localStorage
  saveLocalStorage(auth: any) {
    if (auth?.access_token) {
      localStorage.setItem('token', auth.access_token);
      localStorage.setItem('user', JSON.stringify(auth.user));
      localStorage.setItem('authenticated', 'true');
      console.log('logeado, seteando user', auth.user);

      if (!auth.user.subjects_updated_for_cycle) {
        console.log('logeado, seteando:');
        localStorage.setItem('pending_subject_update', 'true');
        localStorage.setItem('cycle_end_notification', JSON.stringify({ message: 'si' }));
      }
      return true;
    }
    return false;
  }
  // Cerrar sesión
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('authenticated');
    this.router.navigate([routes.login]);
  }
}
