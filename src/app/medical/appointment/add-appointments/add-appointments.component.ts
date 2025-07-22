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
  student_id: string = '';
  email: string = '';

  //
  currentDateTime: string = '';
  degreePrograms: any = [];
  user: any;

  appointment_modality: number = 1;
  modality: number = 1;
  degree_program_id: number = 0;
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
    this.user = this.authService.user;
    this.setCurrentDateTime(); // Se ejecuta solo una vez al iniciar

    console.log('USUARIO LOGEADO', this.user.id);

    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;
    });
    this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
      this.degreePrograms = resp.degreePrograms;
      console.log('Las carreras son: ', this.degreePrograms);
    });

    if (!this.isDoctor()) {
      this.setPatientData(this.user.id);
    }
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

  setPatientData(patient_id: number): void {
    this.appointmentService.listSubjects(patient_id).subscribe((resp: any) => {
      resp.subjects.map((s: any) => {
        this.subjects.push(s.name);
      });
      this.degree_program_id = resp.subjects[0].degree_programs_id;
      this.modality = resp.subjects[0].modality_id;
      console.log('Las ultimas materias que lleva, son: ', this.subjects);
      console.log('El id de la carrera:', this.degree_program_id);
    });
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

    // Validación de campos obligatorios
    if (!this.date_appointment) {
      this.text_validation = 'Debe seleccionar una fecha de cita.';
      return;
    }

    if (!this.specialitie_id) {
      this.text_validation = 'Debe seleccionar una especialidad.';
      return;
    }

    if (!this.selected_segment_hour) {
      this.text_validation = 'Debe seleccionar un horario disponible.';
      return;
    }

    if (!this.modality) {
      this.text_validation = 'Debe seleccionar la modalidad de estudio.';
      return;
    }

    if (!this.degree_program_id || this.degree_program_id === 0) {
      this.text_validation = 'Debe seleccionar una carrera/un programa.';
      return;
    }

    if (!this.subjects.length) {
      this.text_validation = 'Debe ingresar al menos una materia que esté cursando.';
      return;
    }

    // Validación opcional de email (si se usa)
    if (this.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.text_validation = 'El correo electrónico no tiene un formato válido.';
      return;
    }

    if (!this.date_appointment || !this.specialitie_id || !this.selected_segment_hour) {
      this.text_validation = 'LOS CAMPOS SON NECESARIOS';
      return;
    }

    let data = {
      doctor_id: this.DOCTOR_SELECTED.doctor.id,
      patient_id: this.user.id,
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
      subjects: this.subjects,
      modality_id: this.appointment_modality
    };

    console.log('LA CITA SE AREGARA CON: ', data);

    this.appointmentService.registerAppointment(data).subscribe((resp: any) => {
      console.log(resp);

      this.text_success = 'LA CITA MEDICA SE REGISTRO CON EXITO';
    });
  }

  filtro() {
    this.text_validation = ''; // Limpiar mensajes previos

    // Validaciones previas antes de hacer la petición
    if (!this.date_appointment || !this.hour || !this.specialitie_id) {
      this.text_validation =
        'Debe seleccionar fecha, hora y especialidad para buscar disponibilidad.';
      return;
    }

    const data = {
      date_appointment: this.date_appointment,
      hour: this.hour,
      specialitie_id: this.specialitie_id
    };

    this.appointmentService.listFilter(data).subscribe(
      (resp: any) => {
        console.log(resp);

        if (!resp.doctors || resp.doctors.length === 0) {
          this.DOCTORS = []; // Limpiar listado
          this.DOCTOR_SELECTED = null;
          this.text_validation = 'No hay horarios disponibles para esa fecha y hora.';
          return;
        }

        // Si hay resultados
        this.text_validation = '';
        this.DOCTORS = resp.doctors;
      },
      (error) => {
        console.error('Error al filtrar doctores:', error);
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
      }
    );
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
    this.appointmentService.listPatient(this.student_id + '').subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.name = '';
        this.surname = '';
        this.mobile = '';
        this.student_id = '';
      } else {
        this.name = resp.name;
        this.surname = resp.surname;
        this.mobile = resp.mobile;
        this.student_id = resp.n_document;
      }
    });
  }

  isDoctor() {
    let band = false;
    this.user.roles.forEach((rol: any) => {
      if (rol.toUpperCase().indexOf('DOCTOR') != -1) {
        band = true;
      }
    });
    return band;
  }
}
