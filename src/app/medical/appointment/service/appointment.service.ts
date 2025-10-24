import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { StaffService } from '../../staff/service/staff.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  constructor(
    public http: HttpClient,
    public authService: AuthService,
    public staffService: StaffService
  ) {}

  uploadEnrollmentPdf(file: File): Observable<any> {
    const formData = new FormData();
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });

    formData.append('enrollment_pdf', file, file.name);
    let URL = URL_SERVICIOS;

    return this.http.post(`${URL}/students/upload-enrollment-receipt`, formData, {
      headers: headers
    });
  }

  listDegreePrograms() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/degreePrograms';
    return this.http.get(URL, { headers: headers });
  }

  listAppointments(
    page: number = 1,
    searchDoctor: string = '',
    searchPatient: string = '',
    specialitie_id: string = '',
    date: any = null
  ) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let LINK = '';
    if (searchDoctor) {
      LINK += '&searchDoctor=' + searchDoctor;
    }
    if (searchPatient) {
      LINK += '&searchPatient=' + searchPatient;
    }
    if (specialitie_id) {
      LINK += '&specialitie_id=' + specialitie_id;
    }
    if (date) {
      LINK += '&date=' + date;
    }
    let URL = URL_SERVICIOS + '/appointmet?page=' + page + LINK;
    return this.http.get(URL, { headers: headers });
  }

  listAppointmentsByPatientId(patientId: number) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });

    let URL = URL_SERVICIOS + '/appointmet/patient/' + patientId;
    return this.http.get(URL, { headers: headers });
  }

  listConfig() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/config';
    return this.http.get(URL, { headers: headers });
  }

  listPatient(n_document: string = '') {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/patient?n_document=' + n_document;
    return this.http.get(URL, { headers: headers });
  }

  listSubjects(user_id: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/subjects/' + user_id;
    return this.http.get(URL, { headers: headers });
  }

  listSubjectsByDegreeProgram(degree_program_id: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/subjects/degree-program/' + degree_program_id;
    return this.http.get(URL, { headers: headers });
  }

  registerAppointment(data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet';
    return this.http.post(URL, data, { headers: headers });
  }

  listFilter(data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/filter';
    return this.http.post(URL, data, { headers: headers });
  }

  // Método para obtener todos los horarios del día
  listFilterDay(data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/filter-day';
    return this.http.post(URL, data, { headers: headers });
  }

  showAppointment(appointmet_id: string) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/' + appointmet_id;
    return this.http.get(URL, { headers: headers });
  }

  updateAppointment(appointmet_id: string, data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/' + appointmet_id;
    return this.http.put(URL, data, { headers: headers });
  }

  deleteAppointment(appointmet_id: string) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet/' + appointmet_id;
    return this.http.delete(URL, { headers: headers });
  }
  //

  storeSubjects(data: any) {
    console.log('Token usado:', this.authService.token);
    let headers = new HttpHeaders({
      Authorization: 'Bearer ' + this.authService.token
    });
    let URL = URL_SERVICIOS + '/students/subjects';
    return this.http.post(URL, data, { headers: headers });
  }

  registerAttention(data: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet-attention';
    return this.http.post(URL, data, { headers: headers });
  }

  showAppointmentAttention(appointmet_id: string) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointmet-attention/' + appointmet_id;
    return this.http.get(URL, { headers: headers });
  }
  listDoctors() {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/doctors';
    return this.http.get(URL, { headers: headers });
  }

  getPatientAttentionHistory(patient_id: any) {
    let headers = new HttpHeaders({ Authorization: 'Bearer ' + this.authService.token });
    let URL = URL_SERVICIOS + '/appointment-attention/patient-history/' + patient_id;
    return this.http.get(URL, { headers: headers });
  }
}
