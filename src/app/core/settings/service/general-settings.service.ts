import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class GeneralSettintsService {
  constructor(public http: HttpClient, public authService: AuthService) {}

  // Obtener el ciclo activo
  getActiveCycle() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/academic-cycles/active';
    return this.http.get(URL, { headers: headers });
  }

  // Crear un nuevo ciclo académico
  createCycle(data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/academic-cycles';
    return this.http.post(URL, data, { headers: headers });
  }

  // Obtener todos los ciclos (historial)
  getAllCycles() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/academic-cycles';
    return this.http.get(URL, { headers: headers });
  }

  updateCycle(id: number, data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/academic-cycles';
    return this.http.put(`${URL}/${id}`, data, { headers: headers });
  }

  deleteCycle(id: number) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/academic-cycles';

    return this.http.delete(`${URL}/${id}`, { headers: headers });
  }
}
