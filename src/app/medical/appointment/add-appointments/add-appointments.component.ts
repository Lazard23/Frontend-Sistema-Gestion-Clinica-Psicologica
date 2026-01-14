import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../components/confirm-dialog/confirm-dialog.component';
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

  //
  currentDateTime: string = '';
  degreePrograms: any = [];
  user: any;

  appointment_modality: number = 1;
  modality: number = 1;
  degree_program_id: any = null;
  direction: string = '';
  actual_subject: any = null;
  subjects: Array<any> = [];
  academic_cycle: number = 0;
  cycles: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // Fusionando las diferencias de tipos entre Number y string
  patient_id_to_seacrh: Number | string = -1;
  patient_id_to_insert: string = '';

  last_user_subjects: Array<any> = [];

  IS_DOCTOR: boolean = false;
  DOCTORS: any = [];
  DOCTOR_SELECTED: any;
  selected_segment_hour: any;

  room_doctor_name: string = '';

  subjectsAvailable: any[] = []; // Materias que llegan del backend

  public text_validation: string = '';

  //parametros
  patient_id?: number;
  PATIENT_IS_STUDENT: boolean = false;

  // Propiedades para mostrar todos los horarios
  showAllSchedules: boolean = false;
  selectedDoctorSchedules: any = null;

  // Propiedades para rastrear el horario seleccionado
  selectedSegment: any = null;
  selectedSchedule: any = null;

  // Propiedad para controlar el tipo de filtro activo
  activeFilter: string = '';

  psychologists: any[] = [];
  selectedPsychologist: any = null;
  showPsychologistFilter: boolean = false;
  originalDoctors: any[] = [];

  constructor(
    public appointmentService: AppointmentService,
    public authService: AuthService,
    private notification: NotificationService,
    private staffService: StaffService,
    private route: ActivatedRoute,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.user = this.authService.user;
    this.setCurrentDateTime(); // Se ejecuta solo una vez al iniciar

    if (
      this.user.roles.includes('Super-Admin') ||
      this.user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'))
    ) {
      this.IS_DOCTOR = true;

      // Funcionalidad para cargar pacientes
      this.staffService.listUsers().subscribe({
        next: (resp: any) => {
          // Ajusta según cómo viene tu backend:
          this.patients = resp.users?.data || [];
        },
        error: (err) => console.error('Error cargando pacientes', err)
      });
    } else if (this.user.roles.some((r: string) => r.toLocaleLowerCase().includes('estudiante'))) {
      this.PATIENT_IS_STUDENT = true;
    }

    //Cargar los psicologos
    this.loadPsychologists();

    //Initial data for selects
    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;
    });
    this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
      this.degreePrograms = resp.degreePrograms;
    });

    //lógica de obtener patient_id/carnet
    this.route.queryParams.subscribe((params) => {
      if (params['patient_id']) {
        this.patient_id_to_seacrh = params['patient_id'];
        this.setPatientData(this.patient_id_to_seacrh);
      } else if (!this.IS_DOCTOR) {
        this.setPatientData(this.user.id || this.user.carnet);
      }
    });
  }

  loadPsychologists() {
    this.appointmentService.listDoctors().subscribe(
      (resp: any) => {
        if (resp && resp.users && resp.users.data && Array.isArray(resp.users.data)) {
          this.psychologists = resp.users.data;
        } else if (resp && resp.data && Array.isArray(resp.data)) {
          this.psychologists = resp.data;
        } else if (resp && Array.isArray(resp)) {
          this.psychologists = resp;
        } else if (resp && resp.users && Array.isArray(resp.users)) {
          this.psychologists = resp.users;
        } else {
          this.psychologists = [];
        }
      },
      (error) => {
        this.notification.showError('Error al cargar la lista de psicólogos');
        this.psychologists = [];
      }
    );
  }

  applyPsychologistFilter() {
    if (
      !this.originalDoctors ||
      !Array.isArray(this.originalDoctors) ||
      this.originalDoctors.length === 0
    ) {
      return;
    }

    if (this.selectedPsychologist) {
      this.clearSelection();
      // Filtrar los doctores para mostrar solo el seleccionado
      const filteredDoctors = this.originalDoctors.filter(
        (doctor: any) => doctor.doctor && doctor.doctor.id === this.selectedPsychologist.id
      );

      if (filteredDoctors.length === 0) {
        this.notification.showInfo(
          'El psicólogo seleccionado no tiene disponibilidad para los criterios buscados'
        );
      } else {
        this.DOCTORS = filteredDoctors;
        this.notification.showSuccess(
          `Mostrando disponibilidad de ${this.selectedPsychologist.full_name}`
        );
      }
    } else {
      // Si no hay psicólogo seleccionado, recargar los datos originales
      this.reloadOriginalData();
    }
  }

  // Método para recargar los datos
  reloadOriginalData() {
    if (this.originalDoctors.length > 0) {
      this.DOCTORS = [...this.originalDoctors];
      this.notification.showInfo('Mostrando todos los psicólogos disponibles');
    } else {
      if (this.activeFilter === 'hour') {
        this.filtro();
      } else if (this.activeFilter === 'day') {
        this.filtroDay();
      }
    }
  }

  // Método para limpiar el filtro de psicólogo
  clearPsychologistFilter() {
    this.selectedPsychologist = null;
    this.notification.showInfo('Filtro de psicólogo removido');
    this.reloadOriginalData();
  }

  // Método para verificar disponibilidad de un psicólogo
  hasAvailability(psychologistId: number): boolean {
    const doctorsToCheck = this.originalDoctors.length > 0 ? this.originalDoctors : this.DOCTORS;
    if (!doctorsToCheck || !Array.isArray(doctorsToCheck) || doctorsToCheck.length === 0) {
      return false;
    }
    return doctorsToCheck.some((doctor: any) => {
      return doctor.doctor && doctor.doctor.id === psychologistId;
    });
  }

  /**
   * Valida si la fecha y hora seleccionadas son válidas.
   * Regresa true si la cita es futura (mínimo 30 min después del momento actual)
   */
  private isAppointmentValid(date: any, hourSegment: any): boolean {
    try {
      if (!date || !hourSegment) return false;

      // Combinar la fecha seleccionada y el inicio del horario seleccionado
      const selectedDate = new Date(date);
      const now = new Date();

      const start =
        hourSegment.format_segment?.hour_start || hourSegment.format_segment?.format_hour_start;
      if (!start) return false;

      const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
      selectedDate.setHours(h, m, 0, 0);

      // Margen de 30 minutos
      const nowWithMargin = new Date(now.getTime() + 30 * 60000);

      return selectedDate.getTime() >= nowWithMargin.getTime();
    } catch (e) {
      console.error('Error en validación de cita:', e);
      return false;
    }
  }

  // Método para limpiar la selección cuando cambia la fecha
  onDateChange() {
    this.clearTimeSelection();
    this.clearDoctorsData();
  }

  // Método para limpiar solo la selección de horarios
  clearTimeSelection() {
    this.selected_segment_hour = null;
    this.selectedSegment = null;
    this.selectedSchedule = null;
  }

  // Método para limpiar datos de doctores
  clearDoctorsData() {
    this.DOCTORS = [];
    this.originalDoctors = [];
    this.DOCTOR_SELECTED = null;
    this.selectedDoctorSchedules = null;
    this.showAllSchedules = false;
    this.showPsychologistFilter = false;
    this.activeFilter = '';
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

  // formatear fechas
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

  setPatientData(patient_identifier: Number | string): void {
    if (!patient_identifier) {
      this.text_validation = 'Ingrese un carnet del estudiante';
      return;
    }

    this.patient_id_to_seacrh = patient_identifier;
    this.appointmentService.listSubjects(patient_identifier).subscribe(
      (resp: any) => {
        // Limpiar datos antes de cargar nuevos
        this.subjects = [];
        this.degree_program_id = 1;
        this.modality = 1;
        this.name = '';
        this.surname = '';
        this.text_validation = ''; // Limpiar mensajes anteriores

        console.log('respuesta', resp);
        if (resp.message) {
          this.notification.showInfo(resp.message);
          this.clearForm();
          return;
        }

        // si el paciente es estudiante
        this.PATIENT_IS_STUDENT = !!resp.is_student;

        if (!this.PATIENT_IS_STUDENT) {
          console.log('El usuario no es estudiante');
        }

        // Si es estudiante y no tiene materias
        if (resp.is_student && (!resp.subjects || resp.subjects.length === 0)) {
          this.text_validation = 'El estudiante no tiene materias registradas';
        }

        // Cargar nuevas materias
        resp.subjects.map((s: any) => {
          this.last_user_subjects.push(s);
          this.subjects.push(s);
        });

        this.degree_program_id = resp.subjects[0]?.degree_programs_id || null;
        this.onDegreeProgramChange();

        this.modality = resp.subjects[0]?.modality_id || null;
        this.academic_cycle = resp.subjects[0]?.academic_cycle || null;

        // Datos del estudiante
        this.patient_id_to_insert = resp.user.id;
        this.name = resp.user.name;
        this.surname = resp.user.surname;
        this.carnet = resp.user.carnet;
        this.mobile = resp.user.mobile;
        this.email = resp.user.email;
        this.direction = resp.user.address;
      },
      (error) => {
        this.text_validation = 'Ocurrió un error al buscar usuario con el id proporcionado.';
        this.clearForm();
        // Mensaje específico si no es estudiante
      }
    );
  }

  checkMandatoryUpdate(): boolean {
    console.log('checkkk');
    const pendingUpdate = localStorage.getItem('pending_subject_update');
    console.log('pending', pendingUpdate);
    if (pendingUpdate === 'true') {
      // Limpiar las materias actuales para forzar nueva selección
      this.subjects = [];
      this.last_user_subjects = [];
      this.academic_cycle = 0;

      return true;
    }

    return false;
  }

  onCycleChange(): void {
    console.log('Ciclo académico seleccionado:', this.academic_cycle);
  }

  onDegreeProgramChange(): void {
    if (!this.degree_program_id) {
      this.subjectsAvailable = [];
      return;
    }

    //Traer materias de carrera
    this.appointmentService
      .listSubjectsByDegreeProgram(this.degree_program_id)
      .subscribe((resp: any) => {
        this.subjectsAvailable = resp.subjects || [];
      });
  }

  addSubject(): void {
    const subject = this.actual_subject;
    const exists = this.subjects.some((s) => s.code === subject.code);

    if (subject && this.subjects.length < 5 && !exists) {
      this.subjects.push(subject);
      this.actual_subject = '';
    }
  }

  removeSubject(index: number): void {
    this.subjects.splice(index, 1);
  }

  // mejorar la visualización de horarios seleccionados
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

  // ver todos los horarios de un psicólogo específico
  viewAllSchedules(doctor: any) {
    this.clearSelection();
    this.selectedDoctorSchedules = doctor;
    this.showAllSchedules = true;
    this.DOCTOR_SELECTED = null; // Ocultar el panel de horarios normales
  }

  // cerrar la vista de todos los horarios
  closeAllSchedules() {
    this.showAllSchedules = false;
    this.selectedDoctorSchedules = null;
  }

  // para limpiar selecciones
  clearSelection() {
    this.DOCTOR_SELECTED = null;
    this.showAllSchedules = false;
    this.selectedDoctorSchedules = null;
    this.selectedSegment = null;
    this.selectedSchedule = null;
    this.selected_segment_hour = null;
  }

  async save() {
    // Validaciones
    if (!this.DOCTOR_SELECTED && !this.selectedDoctorSchedules) {
      this.notification.showWarning('Debe seleccionar un doctor.');
      return;
    }

    if (!this.selected_segment_hour) {
      this.notification.showWarning('Debe seleccionar un horario para la cita.');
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

    if (!this.isAppointmentValid(this.date_appointment, this.selected_segment_hour)) {
      this.notification.showWarning(
        'No puede registrar una cita en un horario pasado o dentro de los próximos 30 minutos.'
      );
      return;
    }

    // Validaciones específicas para estudiantes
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

      if (!this.academic_cycle) {
        this.notification.showWarning('Debe ingresar el ciclo actual en el que se encuentra.');
        return;
      }
    }

    // Obtener información para la confirmación
    let doctorName, selectedTime;

    if (this.DOCTOR_SELECTED) {
      doctorName = this.DOCTOR_SELECTED.doctor.full_name;
    } else if (this.selectedDoctorSchedules) {
      doctorName = this.selectedDoctorSchedules.doctor.full_name;
    } else {
      this.notification.showWarning('Debe seleccionar un psicólogo.');
      return;
    }

    if (this.selected_segment_hour) {
      selectedTime = `${this.selected_segment_hour.format_segment.format_hour_start} - ${this.selected_segment_hour.format_segment.format_hour_end}`;
    } else {
      this.notification.showWarning('Debe seleccionar un horario.');
      return;
    }

    const confirmMessage = `¿Está seguro que quiere registrar la cita con el psicólogo ${doctorName} para el ${this.formatDate(
      this.date_appointment
    )} a las ${selectedTime}?`;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: { message: confirmMessage },
      panelClass: 'custom-confirm-dialog'
    });

    // Esperar la respuesta del diálogo
    const result = await dialogRef.afterClosed().toPromise();

    // Si el usuario cancela, no proceder con el registro
    if (!result) {
      return;
    }

    // Determinar el doctor seleccionado
    const doctorId = this.DOCTOR_SELECTED
      ? this.DOCTOR_SELECTED.doctor.id
      : this.selectedDoctorSchedules.doctor.id;

    // Datos generales
    let data: any = {
      doctor_id: doctorId,
      patient_id: this.patient_id_to_insert,
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour.id,
      modality_id: this.appointment_modality,
      academic_cycle: this.academic_cycle
    };

    // Solo si el paciente es estudiante
    if (this.PATIENT_IS_STUDENT) {
      data = {
        ...data,
        modality: this.modality,
        degree_program_id: this.degree_program_id,
        subjects: this.subjects,
        subjects_are_different: this.codesAreDifferent(this.last_user_subjects, this.subjects)
      };
    }

    this.appointmentService.registerAppointment(data).subscribe(
      (resp: any) => {
        console.log(resp);
        this.notification.showSuccess('LA CITA MEDICA SE REGISTRO CON EXITO');
        this.clearFormAfterSuccess();
      },
      (error: any) => {
        console.error('Error al registrar la cita:', error);

        let errorMessage = 'Ocurrió un error al intentar registrar la cita.';

        if (error.error) {
          if (error.error.message) {
            errorMessage = error.error.message;
          } else if (typeof error.error === 'string') {
            errorMessage = error.error;
          }
        }

        // Personalizar mensaje de error sobre materias para que sea claro en contexto de cita
        if (errorMessage.includes('materias')) {
          errorMessage = 'Error al registrar la cita. El paciente ya ha cursado esas materias.';
        }

        this.notification.showError(errorMessage);
      }
    );
  }

  // Método específico para limpiar después del éxito
  clearFormAfterSuccess(): void {
    // Siempre limpiar datos de la cita y horarios
    this.date_appointment = null;
    this.hour = null;
    this.specialitie_id = null;
    this.appointment_modality = 1;
    this.selected_segment_hour = null;

    // Limpiar selecciones de doctores y horarios
    this.clearSelection();
    this.DOCTORS = [];
    this.originalDoctors = [];
    this.activeFilter = '';
    this.text_validation = '';
    this.selectedPsychologist = null;
    this.showPsychologistFilter = false;

    if (this.IS_DOCTOR) {
      // Si es psicólogo, limpiar también datos del paciente
      this.clearPatientData();
      this.clearAcademicData();
    }
    // Si es estudiante, NO limpiar sus datos personales ni académicos
  }

  // Método para limpiar datos del paciente
  clearPatientData(): void {
    this.name = '';
    this.surname = '';
    this.mobile = '';
    this.student_id = '';
    this.email = '';
    this.carnet = '';
    this.direction = '';
    this.patient_id_to_insert = '';
    this.patient_id_to_seacrh = -1;
  }

  // Método para limpiar datos académicos
  clearAcademicData(): void {
    this.degree_program_id = null;
    this.subjects = [];
    this.actual_subject = null;
    this.last_user_subjects = [];
    this.modality = 1;
    this.subjectsAvailable = [];
    this.PATIENT_IS_STUDENT = false;
  }

  filtro() {
    //this.clearAll();
    this.clearTimeSelection();
    this.clearDoctorsData();
    this.activeFilter = 'hour';
    //this.clearSelection();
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
        if (resp.doctors && resp.doctors.length > 0) {
          const nowWithMargin = new Date(new Date().getTime() + 30 * 60000);
          resp.doctors.forEach((doctor: any) => {
            doctor.segments = doctor.segments.filter((segment: any) => {
              const segDate = new Date(this.date_appointment);
              const start =
                segment.format_segment?.hour_start || segment.format_segment?.format_hour_start;
              if (!start) return false;

              const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
              segDate.setHours(h, m, 0, 0);
              return segDate.getTime() >= nowWithMargin.getTime();
            });
          });
          // Filtrar doctores que tengan al menos un segmento válido
          const validDoctors = resp.doctors.filter(
            (doctor: any) => doctor.segments && doctor.segments.length > 0
          );

          if (validDoctors.length > 0) {
            this.originalDoctors = [...validDoctors];
            this.DOCTORS = validDoctors;
            this.showPsychologistFilter = true;
            this.text_validation = '';
            this.notification.showSuccess(
              'Horarios disponibles. Puede filtrar por psicólogo si lo desea.'
            );
          } else {
            this.text_validation = 'No hay horarios disponibles válidos para esta fecha y hora.';
            this.showPsychologistFilter = false;
            this.originalDoctors = [];
            this.DOCTORS = [];
          }
        }
      },
      (error) => {
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
        this.showPsychologistFilter = false;
        this.originalDoctors = [];
      }
    );
  }

  // obtener todos los horarios del día
  filtroDay() {
    //this.clearSelection();
    //this.clearAll();
    this.clearTimeSelection();
    this.clearDoctorsData();
    this.activeFilter = 'day';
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
        if (resp.doctors && resp.doctors.length > 0) {
          const nowWithMargin = new Date(new Date().getTime() + 30 * 60000);
          resp.doctors.forEach((doctor: any) => {
            doctor.segments = doctor.segments.filter((segment: any) => {
              const segDate = new Date(this.date_appointment);
              const start =
                segment.format_segment?.hour_start || segment.format_segment?.format_hour_start;
              if (!start) return false;

              const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
              segDate.setHours(h, m, 0, 0);
              return segDate.getTime() >= nowWithMargin.getTime();
            });
          });
          // Filtrar doctores que tengan al menos un segmento válido
          const validDoctors = resp.doctors.filter(
            (doctor: any) => doctor.segments && doctor.segments.length > 0
          );

          if (validDoctors.length > 0) {
            this.originalDoctors = [...validDoctors];
            this.DOCTORS = validDoctors;
            this.showPsychologistFilter = true;
            this.text_validation = '';
            this.notification.showSuccess(
              'Horarios disponibles. Puede filtrar por psicólogo si lo desea.'
            );
          } else {
            this.text_validation = 'No hay horarios disponibles válidos para esta fecha.';
            this.showPsychologistFilter = false;
            this.originalDoctors = [];
            this.DOCTORS = [];
          }
        }
      },
      (error: any) => {
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
        this.showPsychologistFilter = false;
        this.originalDoctors = [];
      }
    );
  }

  countDisponibilidad(DOCTOR: any) {
    // Verificar si tiene segments y si es un array
    if (!DOCTOR.segments || !Array.isArray(DOCTOR.segments)) {
      return 0;
    }

    let SEGMENTS = DOCTOR.segments.filter((item: any) => !item.is_appointment);
    return SEGMENTS.length;
  }

  showSegment(DOCTOR: any) {
    this.clearSelection();
    this.DOCTOR_SELECTED = DOCTOR;
    this.showAllSchedules = false;
  }

  filterPatient() {
    this.appointmentService.listPatient(this.student_id + '').subscribe((resp: any) => {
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

    // Si tienen diferente cantidad de códigos, son distintos
    if (codes1.length !== codes2.length) return true;

    // Si al menos uno difiere, son distintos
    return codes1.some((code, index) => code !== codes2[index]);
  }

  onPatientSelected(event: any) {
    const selectedId = this.patient_id_to_insert;
    const selectedPatient = this.patients.find((p) => p.id === selectedId);

    if (selectedPatient) {
      console.log('selected', selectedPatient.role);

      this.patient_id_to_seacrh = selectedPatient.id;
    }
  }

  clearAll(): void {
    this.clearSelection();
    this.DOCTORS = [];
    this.originalDoctors = [];
    this.activeFilter = '';
    this.selectedPsychologist = null;
    this.showPsychologistFilter = false;

    // Solo limpiar datos del paciente si es un psicólogo (IS_DOCTOR = true)
    if (this.IS_DOCTOR) {
      this.clearPatientData();
    }
  }

  //limpiar el formulario
  clearForm() {
    this.clearAll();
    //this.clearSelection();
    //this.DOCTORS = [];

    // Limpiar datos de la cita
    this.date_appointment = null;
    this.hour = null;
    this.specialitie_id = null;
    this.appointment_modality = 1;
    this.selected_segment_hour = null;
    this.text_validation = '';

    // Para psicólogos, limpiar también datos académicos
    if (this.IS_DOCTOR) {
      this.clearAcademicData();
    }
  }
}
