import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  constructor(public http: HttpClient, public authService: AuthService) {}

  getNotificaciones(): Observable<any> {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });

    let URL = URL_SERVICIOS + '/notificaciones';
    return this.http.get(URL, { headers: headers });
  }

  getNoLeidas(): Observable<any> {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });

    let URL = URL_SERVICIOS + '/notificaciones/no-leidas';
    return this.http.get(URL, { headers: headers });
  }

  updateNotification(notification_id: string): Observable<any> {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });

    let URL = URL_SERVICIOS + '/notification/' + notification_id;
    return this.http.put(URL, {}, { headers: headers });
  }
}
