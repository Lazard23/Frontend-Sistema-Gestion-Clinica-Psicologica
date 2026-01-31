import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { ConfirmDialogComponent } from 'src/app/components/confirm-dialog/confirm-dialog.component';
import { Location } from '@angular/common';

@Component({
  selector: 'app-edit-appointments',
  templateUrl: './edit-appointments.component.html',
  styleUrls: ['./edit-appointments.component.scss']
})
export class EditAppointmentsComponent {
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

  appointment_modality: number = 1;

  DOCTORS: any = [];
  DOCTOR_SELECTED: any;
  selected_segment_hour: any;

  public text_validation: string = '';
  public appointment_id: any;
  public appointment_selected: any;

  showAllSchedules: boolean = false;
  selectedDoctorSchedules: any = null;

  selectedSegment: any = null;
  selectedSchedule: any = null;

  activeFilter: string = '';
  IS_DOCTOR: boolean = false;

  psychologists: any[] = [];
  selectedPsychologist: any = null;
  showPsychologistFilter: boolean = false;
  originalDoctors: any[] = [];

  constructor(
    public appointmentService: AppointmentService,
    public activedRoute: ActivatedRoute,
    private notification: NotificationService,
    private dialog: MatDialog,
    private router: Router,
    private location: Location,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      console.log(resp);
      this.appointment_id = resp.id;
    });

    const user = this.authService.user;

    if (
      user.roles.includes('Super-Admin') ||
      user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'))
    ) {
      this.IS_DOCTOR = true;
    }

    this.loadPsychologists();

    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;

      this.appointmentService.showAppointment(this.appointment_id).subscribe((resp: any) => {
        this.appointment_selected = resp.appointment;

        // Validación de permisos: Verificar si el usuario puede ver esta cita
        if (!this.canViewAppointment(this.appointment_selected, user)) {
          this.notification.showError('No tiene permisos para ver esta cita. Solo puede acceder a sus propias citas.');
          this.router.navigate(['/dashboard']);
          return;
        }

        // Datos del paciente
        this.name = this.appointment_selected.patient.name;
        this.surname = this.appointment_selected.patient.surname;
        this.mobile = this.appointment_selected.patient.mobile;
        this.email = this.appointment_selected.patient.email;
        this.carnet = this.appointment_selected.patient.carnet;

        this.date_appointment = new Date(this.appointment_selected.date_appointment).toISOString();

        this.specialitie_id = this.appointment_selected.specialitie_id;
        // this.selected_segment_hour = this.appointment_selected.selected_segment_hour;
        this.hour = this.appointment_selected.segment_hour.format_segment.hour;
        // this.filtro();
        this.appointment_modality = resp.appointment.modality_id;
        this.DOCTOR_SELECTED = { doctor: resp.appointment.doctor };
      });
    });
  }

  /**
   * Verifica si el usuario actual puede ver la cita seleccionada
   * - Super-Admin y Doctores pueden ver todas las citas
   * - Estudiantes e Invitados solo pueden ver sus propias citas
   */
  private canViewAppointment(appointment: any, user: any): boolean {
    // Super-Admin puede ver todo
    if (user.roles.includes('Super-Admin')) {
      return true;
    }

    // Doctores pueden ver citas donde son el doctor asignado
    if (user.roles.some((r: string) => r.toUpperCase().includes('DOCTOR'))) {
      return appointment.doctor_id === user.id;
    }

    // Estudiantes e Invitados solo pueden ver sus propias citas
    // Verificar si el patient_id de la cita coincide con el id del usuario
    if (appointment.patient_id === user.id) {
      return true;
    }

    // Si llegamos aquí, el usuario no tiene permisos para ver esta cita
    return false;
  }

    /**
   * Valida que la cita no sea en el pasado ni dentro de los próximos 30 min.
   */
  private isAppointmentValid(date: any, hourSegment: any): boolean {
    try {
      if (!date || !hourSegment) return false;

      const selectedDate = new Date(date);
      const now = new Date();

      // Obtener hora de inicio
      const start =
        hourSegment.format_segment?.hour_start ||
        hourSegment.format_segment?.format_hour_start;

      if (!start) return false;

      const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
      selectedDate.setHours(h, m, 0, 0);

      // margen de 30 minutos
      const nowWithMargin = new Date(now.getTime() + 30 * 60000);
      return selectedDate.getTime() >= nowWithMargin.getTime();
    } catch (e) {
      console.error('Error en validación de cita:', e);
      return false;
    }
  }

   // Método para cargar psicólogos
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

  // Método para aplicar el filtro de psicólogo
  applyPsychologistFilter() {
    if (!this.originalDoctors || !Array.isArray(this.originalDoctors) || this.originalDoctors.length === 0) {
      return;
    }

    if (this.selectedPsychologist) {
      this.clearSelection(); 
      // Filtrar los doctores para mostrar solo el seleccionado
      const filteredDoctors = this.originalDoctors.filter((doctor: any) => 
        doctor.doctor && doctor.doctor.id === this.selectedPsychologist.id
      );
      
      if (filteredDoctors.length === 0) {
        this.notification.showInfo('El psicólogo seleccionado no tiene disponibilidad para los criterios buscados');
      } else {
        this.DOCTORS = filteredDoctors;
        this.notification.showSuccess(`Mostrando disponibilidad de ${this.selectedPsychologist.full_name}`);
      }
    } else {
      // Si no hay psicólogo seleccionado, recargar los datos originales
      this.reloadOriginalData();
    }
  }

  // Método para recargar los datos originales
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

  // Método para limpiar completamente la visualización
  clearAll() {
    this.clearSelection();
    this.DOCTORS = [];
    this.showAllSchedules = false;
    this.selectedDoctorSchedules = null;
    this.activeFilter = '';
  }

  // Método para limpiar selecciones
  clearSelection() {
    this.DOCTOR_SELECTED = null;
    //this.showAllSchedules = false;
    //this.selectedDoctorSchedules = null;
    this.selectedSegment = null;
    this.selectedSchedule = null;
    this.selected_segment_hour = null;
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
    this.selectedSchedule = null;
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
    this.clearSelection();
    this.selectedDoctorSchedules = doctor;
    this.showAllSchedules = true;
    this.DOCTOR_SELECTED = null; // Ocultar el panel de horarios normales
  }

  // Método para cerrar la vista de todos los horarios
  closeAllSchedules() {
    this.showAllSchedules = false;
    this.selectedDoctorSchedules = null;
  }  

  async save() {
    this.text_validation = '';

    if (!this.date_appointment || !this.specialitie_id) {
      this.text_validation = 'LOS CAMPOS SON NECESARIOS (LA FECHA , LA ESPECIALIDAD)';
      return;
    }

    // Validación adicional: Si se ha seleccionado un doctor diferente al original,
    // debe haberse seleccionado un horario
    const selectedDoctorId = this.DOCTOR_SELECTED ? this.DOCTOR_SELECTED.doctor.id : null;
    const originalDoctorId = this.appointment_selected.doctor.id;

    if (selectedDoctorId && selectedDoctorId !== originalDoctorId && !this.selected_segment_hour) {
      this.text_validation = 'Debe seleccionar un horario para el nuevo Psicólogo';
      return;
    }

    if (
      new Date(this.date_appointment).getTime() !=
      new Date(this.appointment_selected.date_appointment).getTime()
    ) {
      if (!this.selected_segment_hour) {
        this.text_validation = 'Debe seleccionar un nuevo horario para actualizar la cita';
        return;
      }
    }

    const segmentToValidate =
      this.selected_segment_hour || this.appointment_selected.segment_hour;

    if (!this.isAppointmentValid(this.date_appointment, segmentToValidate)) {
      this.notification.showWarning(
      'No puede registrar una cita en un horario pasado o dentro de los próximos 30 minutos.'
    );
      return;
    }
    // || !this.selected_segment_hour

    // Obtener información para la confirmación
    // Si no hay horario seleccionado, usar el horario original de la cita
    let doctorName, selectedTime;
    
    if (this.DOCTOR_SELECTED) {
      doctorName = this.DOCTOR_SELECTED.doctor.full_name;
      
      if (this.selected_segment_hour) {
        selectedTime = `${this.selected_segment_hour.format_segment.format_hour_start} - ${this.selected_segment_hour.format_segment.format_hour_end}`;
      } else {
        this.text_validation = 'Debe seleccionar un horario para actualizar la cita';
        return;
      }
    } else {
      doctorName = this.appointment_selected.doctor.full_name;
      selectedTime = `${this.appointment_selected.segment_hour.format_segment.format_hour_start} - ${this.appointment_selected.segment_hour.format_segment.format_hour_end}`;
    }

    // Crear mensaje de confirmación
    const confirmMessage = `¿Está seguro que quiere actualizar la cita con el psicólogo ${doctorName} para el ${this.formatDate(this.date_appointment)} a las ${selectedTime}?`;

    // Abrir diálogo de confirmación
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: { message: confirmMessage,
        title: 'Confirmar actualizacion de cita'
       },
      panelClass: 'custom-confirm-dialog'
    });

    // Esperar la respuesta del diálogo
    const result = await dialogRef.afterClosed().toPromise();

    // Si el usuario cancela, no proceder con el registro
    if (!result) {
      return;
    }

    let data = {
      doctor_id: this.DOCTOR_SELECTED? this.DOCTOR_SELECTED.doctor.id : this.appointment_selected.doctor.id,
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour
        ? this.selected_segment_hour.id
        : this.appointment_selected.doctor_schedule_join_hour_id,
      modality_id: this.appointment_modality
    };

    this.appointmentService.updateAppointment(this.appointment_id, data).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.notification.showSuccess('La cita se actualizó con éxito');
        this.updateAppointmentInfo(data);
        //this.clearAll();
        this.DOCTORS = [];
        this.selectedSegment = null;
        this.selectedSchedule = null;
        this.selected_segment_hour = null;
        this.showAllSchedules = false;
        this.selectedDoctorSchedules = null;
        this.showPsychologistFilter = false;
        this.selectedPsychologist = null;
        this.originalDoctors = [];
        this.activeFilter = '';
        
        // Mantener DOCTOR_SELECTED con los datos actualizados
        if (this.DOCTOR_SELECTED && this.DOCTOR_SELECTED.doctor) {
          // Actualizar DOCTOR_SELECTED con la información del appointment_selected actualizado
          this.DOCTOR_SELECTED = { doctor: this.appointment_selected.doctor };
        }
      }
    });
  }

  // Nuevo método para actualizar la información de la cita
updateAppointmentInfo(updatedData: any) {
  // Actualizar el doctor si se cambió
  if (this.DOCTOR_SELECTED && this.DOCTOR_SELECTED.doctor) {
    this.appointment_selected.doctor = this.DOCTOR_SELECTED.doctor;
  }

  // Actualizar la fecha de la cita
  this.appointment_selected.date_appointment = this.date_appointment;

  // Actualizar el horario si se seleccionó uno nuevo
  if (this.selected_segment_hour) {
    this.appointment_selected.segment_hour = {
      format_segment: {
        format_hour_start: this.selected_segment_hour.format_segment.format_hour_start,
        format_hour_end: this.selected_segment_hour.format_segment.format_hour_end,
        hour: this.selected_segment_hour.format_segment.hour
      }
    };
    
    this.appointment_selected.doctor_schedule_join_hour_id = this.selected_segment_hour.id;

    const newHourStart = this.selected_segment_hour.format_segment.format_hour_start;
    if (newHourStart) {
      const hourValue = newHourStart.split(':')[0] + ':00';
      const hourFound = this.hours.find((h: any) => 
        h.name === hourValue || 
        h.name?.includes(hourValue) ||
        h.hour === hourValue ||
        h.name === this.selected_segment_hour.format_segment.hour
      );
      
      if (hourFound) {
        this.hour = hourFound.id;
      }
    }
  }

  // Actualizar la especialidad
  this.appointment_selected.specialitie_id = this.specialitie_id;

  // Actualizar la modalidad
  this.appointment_selected.modality_id = this.appointment_modality;
  }

  onDateChange($event: any) {
    //this.DOCTORS = [];
    //this.selected_segment_hour = null;
    //this.DOCTOR_SELECTED = null;
    this.clearAll();
  }

  filtro() {
    this.clearAll();
    this.activeFilter = 'hour';
    
    this.text_validation = '';

    if (!this.date_appointment || !this.hour || !this.specialitie_id) {
      this.text_validation = 'Debe seleccionar fecha, hora y especialidad para buscar disponibilidad.';
      return;
    }

    const data = {
      date_appointment: this.date_appointment,
      hour: this.hour,
      specialitie_id: this.specialitie_id,
      appointment_id: this.appointment_id
    };
    this.appointmentService.listFilter(data).subscribe(
      (resp: any) => {
        console.log(resp);
        this.DOCTORS = resp.doctors;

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
        console.error('Error al filtrar doctores:', error);
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
        this.showPsychologistFilter = false;
        this.originalDoctors = [];
      }
    );
  }

  // Método para obtener todos los horarios del día
  filtroDay() {
    //this.clearSelection(); // Limpiar selecciones anteriores
    this.clearAll();
    this.activeFilter = 'day';
    
    this.text_validation = '';

    if (!this.date_appointment || !this.specialitie_id) {
      this.text_validation = 'Debe seleccionar fecha y especialidad para buscar disponibilidad.';
      return;
    }

    const data = {
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      appointment_id: this.appointment_id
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
        console.error('Error al filtrar doctores:', error);
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
        this.showPsychologistFilter = false;
        this.originalDoctors = [];
      }
    );
  }

  isDoctorSelected(DOCTOR: any) {
    if (DOCTOR.doctor.id == this.appointment_selected.doctor_id) {
      return true;
    }
    return false;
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
  // Navegar al expediente del paciente
  goToMedicalRecord(): void {
    const patientId = this.appointment_selected.patient_id;
    this.router.navigate(['/staffs/list-staff/medical-record/', patientId]);
  }

  // Volver a la página anterior
  goBack(): void {
    this.location.back();
  }

  // Ir a la lista de citas
  goToAppointmentsList(): void {
    this.router.navigate(['/appointment-m/list']);
  }
}
