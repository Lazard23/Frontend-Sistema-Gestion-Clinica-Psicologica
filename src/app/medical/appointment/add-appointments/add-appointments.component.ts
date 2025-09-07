import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { ActivatedRoute } from '@angular/router';
import { StaffService } from '../../staff/service/staff.service';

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
  carnet: string = '';

  //select
  patients: any[] = []; // aquí estarán los pacientes para el select

  currentDateTime: string = '';
  degreePrograms: any = [];
  user: any;

  appointment_modality: number = 1;
  modality: number = 1;
  degree_program_id: any = null;
  direction: string = '';
  actual_subject: any = null;
  subjects: Array<any> = [];

  patient_id_to_seacrh: string = '';
  //
  patient_id_to_seacrh: Number = -1;
  patient_id_to_insert: string = '';

  last_user_subjects: Array<any> = [];

  IS_DOCTOR: boolean = false;
  DOCTORS: any = [];
  DOCTOR_SELECTED: any;
  selected_segment_hour: any;

  room_doctor_name: string = '';

  subjectsAvailable: any[] = [];

  public text_validation: string = '';

  patient_id?: number;
  PATIENT_IS_STUDENT: boolean = false;

  // Nuevas propiedades para mostrar todos los horarios
  showAllSchedules: boolean = false;
  selectedDoctorSchedules: any = null;

  // Nuevas propiedades para rastrear el horario seleccionado
  selectedSegment: any = null;
  selectedSchedule: any = null;

  constructor(
    public appointmentService: AppointmentService,
    public authService: AuthService,
    private notification: NotificationService,
    private staffService: StaffService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.user = this.authService.user;
    this.setCurrentDateTime();

    console.log('USUARIO LOGEADO', this.user);

    if (
      this.user.roles.includes('Super-Admin') ||
      this.user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'))
    ) {
      this.IS_DOCTOR = true;
    }

    console.log('USUARIO LOGEADO', this.user);

    // Initial data for selects

      this.staffService.listUsers().subscribe({
        next: (resp: any) => {
          console.log('BUSCARR p', resp);
          // Ajusta según cómo viene tu backend:
          this.patients = resp.users?.data || [];
        },
        error: (err) => console.error('Error cargando pacientes', err)
      });
    } else if (this.user.roles.some((r: string) => r.toLocaleLowerCase().includes('estudiante'))) {
      this.PATIENT_IS_STUDENT = true;
    }
    //Initial data for selects
    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;
    });
    this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
      this.degreePrograms = resp.degreePrograms;
      console.log('Las carreras son: ', this.degreePrograms);
    });

    // Obtener patient_id si existe
    this.route.queryParams.subscribe((params) => {
      if (params['patient_id']) {
        this.patient_id_to_seacrh = params['patient_id'];
        this.setPatientData(this.patient_id_to_seacrh);
      } else if (!this.IS_DOCTOR) {
        this.setPatientData(this.user.id);
      }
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
    this.currentDateTime = now.toLocaleString('es-SV', options);
  }

  // Método para formatear fechas
  formatDate(date: any): string {
    if (!date) return 'Fecha no disponible';
    
    try {
      const dateObj = new Date(date);
      return dateObj.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Fecha no disponible';
    }
  }
  
  setPatientData(patient_carnet: string): void {
    if (!patient_carnet) {

  setPatientData(patient_id: Number): void {
    if (!patient_id) {
      this.text_validation = 'Ingrese un carnet del estudiante';
      return;
    }

    this.patient_id_to_seacrh = patient_id;
    console.log('patient_id', patient_id);

    this.appointmentService.listSubjects(patient_id).subscribe(
      (resp: any) => {
        // Limpiar datos antes de cargar nuevos
        this.subjects = [];
        this.degree_program_id = 1;
        this.modality = 1;
        this.name = '';
        this.surname = '';
        this.text_validation = '';

        console.log('MATERIAS', resp);

        if (resp.message) {
          this.text_validation = 'No hay usuarios con ese carnet';
          this.clearAll();
          return;
        }

        this.PATIENT_IS_STUDENT = !!resp.is_student;

        if (!this.PATIENT_IS_STUDENT) {
          console.log('El usuario no es estudiante');
        }

        if (resp.is_student && (!resp.subjects || resp.subjects.length === 0)) {
          this.text_validation = 'El estudiante no tiene materias registradas';
          return;
        }

        resp.subjects.map((s: any) => {
          this.last_user_subjects.push(s);
          this.subjects.push(s);
        });

        this.degree_program_id = resp.subjects[0]?.degree_programs_id || null;
        this.onDegreeProgramChange();

        this.modality = resp.subjects[0]?.modality_id || null;

        // Datos del estudiante
        this.patient_id_to_insert = resp.user.id;
        this.name = resp.user.name;
        this.surname = resp.user.surname;
        this.carnet = resp.user.carnet;
        this.mobile = resp.user.mobile;
        this.email = resp.user.email;
        this.direction = resp.user.address;

        console.log('a actualizar es: ', this.patient_id_to_insert);
      },
      (error: any) => {
        this.text_validation = 'Ocurrió un error al buscar usuario con el id proporcionado.';
        this.clearAll();
      }
    );
  }

  onDegreeProgramChange(): void {
    if (!this.degree_program_id) {
      this.subjectsAvailable = [];
      return;
    }

    this.appointmentService
      .listSubjectsByDegreeProgram(this.degree_program_id)
      .subscribe((resp: any) => {
        this.subjectsAvailable = resp.subjects || [];
      });
  }

  addSubject(): void {
    const subject = this.actual_subject;
    console.log('actual subject', subject);
    const exists = this.subjects.some((s) => s.code === subject.code);

    if (subject && this.subjects.length < 5 && !exists) {
      this.subjects.push(subject);
      this.actual_subject = '';
    }
  }

  removeSubject(index: number): void {
    this.subjects.splice(index, 1);
  }

  // Métodos para mejorar la visualización de horarios seleccionados
  isSegmentSelected(segment: any): boolean {
    return this.selectedSegment && this.selectedSegment.id === segment.id;
  }

  isScheduleSelected(schedule: any): boolean {
    return this.selectedSchedule && this.selectedSchedule.id === schedule.id;
  }

  getSegmentButtonClass(segment: any): string {
    if (segment.is_appointment) {
      return 'btn btn-sm w-100 btn-secondary disabled';
    } else if (this.isSegmentSelected(segment)) {
      return 'btn btn-sm w-100 btn-success';
    } else {
      return 'btn btn-sm w-100 btn-outline-primary';
    }
  }

  getScheduleButtonClass(schedule: any): string {
    if (schedule.is_appointment) {
      return 'btn btn-sm w-100 btn-secondary disabled';
    } else if (this.isScheduleSelected(schedule)) {
      return 'btn btn-sm w-100 btn-success';
    } else {
      return 'btn btn-sm w-100 btn-outline-success';
    }
  }

  selectSegment(SEGMENT: any) {
    this.selectedSegment = SEGMENT;
    this.selected_segment_hour = SEGMENT;
    this.selectedSchedule = null; // Limpiar selección del otro panel
  }

  selectSchedule(schedule: any) {
    if (schedule.is_appointment) {
      this.notification.showWarning('Este horario ya está ocupado. Por favor seleccione otro.');
      return;
    }

    this.selectedSchedule = schedule;
    this.selected_segment_hour = schedule;
    this.selectedSegment = null; // Limpiar selección del otro panel
    this.showAllSchedules = false;
    this.notification.showSuccess('Horario seleccionado correctamente.');
  }

  // Método para ver todos los horarios de un psicólogo específico
  viewAllSchedules(doctor: any) {
    this.selectedDoctorSchedules = doctor;
    this.showAllSchedules = true;
    this.DOCTOR_SELECTED = null; // Ocultar el panel de horarios normales
  }

  // Método para cerrar la vista de todos los horarios
  closeAllSchedules() {
    this.showAllSchedules = false;
    this.selectedDoctorSchedules = null;
  }

  // Método para limpiar selecciones
  clearSelection() {
    this.DOCTOR_SELECTED = null;
    this.showAllSchedules = false;
    this.selectedDoctorSchedules = null;
    this.selectedSegment = null;
    this.selectedSchedule = null;
    this.selected_segment_hour = null;
  }

  async save() {
    if (!this.DOCTOR_SELECTED && !this.selectedDoctorSchedules) {
      this.notification.showWarning('Debe seleccionar un doctor.');
      return;
    }

    if (!this.selected_segment_hour) {
      this.notification.showWarning('Debe seleccionar una fecha de la cita.');
      return;
    }

    if (!this.specialitie_id) {
      this.notification.showWarning('Debe seleccionar una especialidad.');
      return;
    }

    if (!this.patient_id_to_insert) {
      this.notification.showError('Debe asociar un paciente a la cita.');
      return;
    }

    // Datos generales
    let data: any = {
      doctor_id: this.DOCTOR_SELECTED.doctor.id,
      patient_id: this.patient_id_to_insert,
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour.id,
      modality_id: this.appointment_modality
    };

    // Solo si el paciente es estudiante
    if (this.PATIENT_IS_STUDENT) {
      if (!this.modality) {
        this.notification.showWarning('Debe seleccionar la modalidad de estudio.');
        return;
      }

      if (!this.degree_program_id || this.degree_program_id === 0) {
        this.notification.showWarning('Debe seleccionar una carrera/un programa.');
        return;
      }

      if (!this.subjects.length) {
        this.notification.showWarning('Debe ingresar al menos una materia que esté cursando.');
        return;
      }

      data = {
        ...data,
        modality: this.modality,
        degree_program_id: this.degree_program_id,
        subjects: this.subjects,
        subjects_are_different: this.codesAreDifferent(this.last_user_subjects, this.subjects)
      };
    }
    if (!this.patient_id_to_insert) {
      this.notification.showError('Debe asociar un estudiante a la cita.');
      return;
    }

    // Obtener información para la confirmación
  const doctorName = this.DOCTOR_SELECTED 
    ? this.DOCTOR_SELECTED.doctor.full_name 
    : this.selectedDoctorSchedules.doctor.full_name;

  const selectedTime = this.selected_segment_hour.format_segment 
    ? `${this.selected_segment_hour.format_segment.format_hour_start} - ${this.selected_segment_hour.format_segment.format_hour_end}`
    : 'Hora no disponible';

  // Mostrar confirmación
  const confirmMessage = `¿Está seguro que quiere registrar la cita con el psicólogo ${doctorName} para el ${this.formatDate(this.date_appointment)} a las ${selectedTime}?`;
  
  if (!confirm(confirmMessage)) {
    return; // Si el usuario cancela, no proceder
  }

    // Determinar el doctor seleccionado
    const doctorId = this.DOCTOR_SELECTED 
      ? this.DOCTOR_SELECTED.doctor.id 
      : this.selectedDoctorSchedules.doctor.id;

    let data = {
      doctor_id: doctorId,
      patient_id: this.patient_id_to_insert,
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour.id,
      modality: this.modality,
      degree_program_id: this.degree_program_id,
      subjects: this.subjects,
      modality_id: this.appointment_modality,
      subjects_are_different: this.codesAreDifferent(this.last_user_subjects, this.subjects)
    };

    console.log('LA CITA SE AREGARA CON: ', data);

    this.appointmentService.registerAppointment(data).subscribe(
      (resp: any) => {
        console.log(resp);
        this.notification.showSuccess('LA CITA MEDICA SE REGISTRO CON EXITO');
        this.clearForm(); // Limpiar formulario después de guardar
      },
      (error: any) => {
        console.log('Error al registrar la cita:', error);
        this.notification.showError(
          'Error al registrar la cita. Verifica que no hayas llevado ya esas materias.'
        );
      }
    );
  }

  filtro() {
    this.clearSelection(); // Limpiar selecciones anteriores
    
    this.text_validation = '';

    if (!this.date_appointment || !this.hour || !this.specialitie_id) {
      this.text_validation = 'Debe seleccionar fecha, hora y especialidad para buscar disponibilidad.';
      return;
    }

    const data = {
      date_appointment: this.date_appointment,
      hour: this.hour,
      specialitie_id: this.specialitie_id
    };

    console.log('se envia:', data);
    this.appointmentService.listFilter(data).subscribe(
      (resp: any) => {
        if (!resp.doctors || resp.doctors.length === 0) {
          this.DOCTORS = [];
          this.DOCTOR_SELECTED = null;
          this.text_validation = 'No hay horarios disponibles para esa fecha y hora.';
          return;
        }

        console.log('DOCTORES GET', resp.doctors);
        this.text_validation = '';
        this.DOCTORS = resp.doctors;
      },
      (error: any) => {
        console.error('Error al filtrar doctores:', error);
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
      }
    );
  }

  // Nuevo método para obtener todos los horarios del día
  filtroDay() {
    this.clearSelection(); // Limpiar selecciones anteriores
    
    this.text_validation = '';

    if (!this.date_appointment || !this.specialitie_id) {
      this.text_validation = 'Debe seleccionar fecha y especialidad para buscar disponibilidad.';
      return;
    }

    const data = {
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id
    };

    this.appointmentService.listFilterDay(data).subscribe(
      (resp: any) => {
        if (!resp.doctors || resp.doctors.length === 0) {
          this.DOCTORS = [];
          this.DOCTOR_SELECTED = null;
          this.text_validation = 'No hay horarios disponibles para esa fecha.';
          return;
        }

        this.text_validation = '';
        this.DOCTORS = resp.doctors;
      },
      (error: any) => {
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
    this.showAllSchedules = false; // Asegurarse de que el panel de todos los horarios esté cerrado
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

  public codesAreDifferent(arr1: any[], arr2: any[]): boolean {
    const codes1 = arr1.map((item) => item.code).sort();
    const codes2 = arr2.map((item) => item.code).sort();

    if (codes1.length !== codes2.length) return true;

    return codes1.some((code, index) => code !== codes2[index]);
  }

  // Método para limpiar el formulario
  clearForm() {
    this.clearSelection();
    this.DOCTORS = [];
    
    // Limpiar datos de la cita
    this.date_appointment = null;
    this.hour = null;
    this.specialitie_id = null;
    this.appointment_modality = 1;
    this.selected_segment_hour = null;
    
    // Mantener datos del paciente pero limpiar selección de horario
    // this.name, this.surname, etc. se mantienen
    
    // Limpiar datos académicos si es necesario
    this.modality = 1;
    this.degree_program_id = null;
    this.subjects = [];
    this.actual_subject = null;
  }

  onPatientSelected(event: any) {
    const selectedId = this.patient_id_to_insert;
    const selectedPatient = this.patients.find((p) => p.id === selectedId);

    if (selectedPatient) {
      console.log('selected', selectedPatient.role);

      this.patient_id_to_seacrh = selectedPatient.id;

      console.log('Paciente seleccionado:', selectedPatient);
    }
  }

<<<<<<< HEAD
  onPatientSelected(event: any) {
    const selectedId = this.patient_id_to_insert;
    const selectedPatient = this.patients.find((p) => p.id === selectedId);

    if (selectedPatient) {
      console.log('selected', selectedPatient.role);

      this.patient_id_to_seacrh = selectedPatient.id;

      console.log('Paciente seleccionado:', selectedPatient);
    }
=======
  // Método para limpiar el formulario
  clearForm() {
    this.clearSelection();
    this.DOCTORS = [];
    
    // Limpiar datos de la cita
    this.date_appointment = null;
    this.hour = null;
    this.specialitie_id = null;
    this.appointment_modality = 1;
    this.selected_segment_hour = null;
    
    // Mantener datos del paciente pero limpiar selección de horario
    // this.name, this.surname, etc. se mantienen
    
    // Limpiar datos académicos si es necesario
    this.modality = 1;
    this.degree_program_id = null;
    this.subjects = [];
    this.actual_subject = null;
>>>>>>> 8da3fc1c8094995ff88fc779145702a62515566f
  }

  clearAll(): void {
    this.name = '';
    this.surname = '';
    this.mobile = '';
    this.student_id = '';
    this.email = '';

    this.degree_program_id = null;
    this.direction = '';
    this.actual_subject = null;
    this.subjects = [];
    this.last_user_subjects = [];

    this.patient_id_to_insert = '';

    this.modality = 1;
  }
}