import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Component({
  selector: 'app-add-appointments',
  templateUrl: './add-appointments.component.html',
  styleUrls: ['./add-appointments.component.scss']
})
export class AddAppointmentsComponent {
  hours: any = [];
  specialities: any = [];
  date_appointment: any;
  hour: any;
  specialitie_id: any;

  name: string = '';
  surname: string = '';
  mobile: string = '';
  n_document: number = 0;
  name_companion: string = '';
  surname_companion: string = '';

  //
  currentDateTime: string = '';
  degreePrograms: any = [];
  user_id: number = this.authService.user.id;

  modality: string = 'en linea'; // o 'presencial' si quieres que esté preseleccionado
  degree_program_id: any;
  direction: string = '';
  actual_subject: string = '';
  subjects: Array<string> = [];

  DOCTORS: any = [];
  DOCTOR_SELECTED: any;
  selected_segment_hour: any;

  public text_success: string = '';
  public text_validation: string = '';
  constructor(public appointmentService: AppointmentService, public authService: AuthService) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.setCurrentDateTime(); // Se ejecuta solo una vez al iniciar

    console.log('USUARIO LOGEADO', this.user_id);

    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;
    });

    this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
      this.degreePrograms = resp.degreePrograms;
      console.log('Las carreras son: ', this.degreePrograms);
    });
  }
  setCurrentDateTime(): void {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    this.currentDateTime = now.toLocaleString('es-SV', options); // Ej: 18/07/2025, 09:25 a. m.
  }
  addSubject(): void {
    const subject = this.actual_subject.trim();

    if (subject && this.subjects.length < 5 && !this.subjects.includes(subject)) {
      this.subjects.push(subject);
      this.actual_subject = '';
    }
  }

  removeSubject(index: number): void {
    this.subjects.splice(index, 1);
  }

  save() {
    this.text_validation = '';

    if (
      !this.name ||
      !this.surname ||
      !this.mobile ||
      !this.n_document ||
      !this.name_companion ||
      !this.surname_companion ||
      !this.date_appointment ||
      !this.specialitie_id ||
      !this.selected_segment_hour
    ) {
      this.text_validation =
        'LOS CAMPOS SON NECESARIOS (SEGMENTO DE HORA, LA FECHA , LA ESPECIALIDAD, PACIENTE Y PAGOS)';
      return;
    }

    let data = {
      doctor_id: this.DOCTOR_SELECTED.doctor.id,
      patient_id: this.user_id,
      /* NO
      direction: this.direction,
      name: this.name,
      surname: this.surname,
      mobile: this.mobile,
      n_document: this.n_document,
      name_companion: this.name_companion,
      surname_companion: this.surname_companion,
      */
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour.id,
      modality: this.modality,
      degree_program_id: this.degree_program_id,
      subjects: this.subjects
    };

    console.log('LA CITA SE AREGARA CON: ', data);

    /*
    this.appointmentService.registerAppointment(data).subscribe((resp: any) => {
      console.log(resp);

      this.text_success = 'LA CITA MEDICA SE REGISTRO CON EXITO';
    });*/
  }

  filtro() {
    let data = {
      date_appointment: this.date_appointment,
      hour: this.hour,
      specialitie_id: this.specialitie_id
    };
    this.appointmentService.listFilter(data).subscribe((resp: any) => {
      console.log(resp);
      this.DOCTORS = resp.doctors;
    });
  }

  countDisponibilidad(DOCTOR: any) {
    let SEGMENTS = [];
    SEGMENTS = DOCTOR.segments.filter((item: any) => !item.is_appointment);
    return SEGMENTS.length;
  }

  showSegment(DOCTOR: any) {
    this.DOCTOR_SELECTED = DOCTOR;
  }

  selectSegment(SEGMENT: any) {
    this.selected_segment_hour = SEGMENT;
  }

  filterPatient() {
    this.appointmentService.listPatient(this.n_document + '').subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.name = '';
        this.surname = '';
        this.mobile = '';
        this.n_document = 0;
      } else {
        this.name = resp.name;
        this.surname = resp.surname;
        this.mobile = resp.mobile;
        this.n_document = resp.n_document;
      }
    });
  }

  resetPatient() {
    this.name = '';
    this.surname = '';
    this.mobile = '';
    this.n_document = 0;
  }
}
