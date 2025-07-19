import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoomsService {
  constructor(public http: HttpClient, public authService: AuthService) {}

  listRooms() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/doctors/rooms/view';
    return this.http.get(URL, { headers: headers });
  }

  listDoctors() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/doctors';
    return this.http.get(URL, { headers: headers });
  }

  showRoom(room_id: string) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/doctors/rooms/' + room_id;
    return this.http.get(URL, { headers: headers });
  }

  storeRoom(data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/doctors/rooms/store';
    return this.http.post(URL, data, { headers: headers });
  }

  editRoom(data: any, id_specialitie: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/doctors/rooms/' + id_specialitie;
    return this.http.put(URL, data, { headers: headers });
  }

  deleteSpecialities(id_specialitie: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/specialities/' + id_specialitie;
    return this.http.delete(URL, { headers: headers });
  }
}
