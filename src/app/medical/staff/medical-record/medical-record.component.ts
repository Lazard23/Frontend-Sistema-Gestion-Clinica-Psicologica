import { Component } from '@angular/core';
import { StaffService } from '../service/staff.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AppointmentService } from '../../appointment/service/appointment.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../components/confirm-dialog/confirm-dialog.component';
import { ValidationService } from 'src/app/shared/services/validation.service';

// Interface para los miembros de la familia
interface FamilyMember {
  id?: number;
  name: string;
  age: number;
  occupation: string;
  relationship: string;
}

@Component({
  selector: 'app-medical-record',
  templateUrl: './medical-record.component.html',
  styleUrl: './medical-record.component.scss'
})
export class MedicalRecordComponent {
  public user: any;

  public rolName!: string;
  public name: string = '';
  public surname: string = '';
  public carnet: string = '';
  public mobile: string = '';
  public email: string = '';

  public birth_date: string = '';
  public age: number = 0;
  public gender: number = 1;
  public address: string = '';

  public roles: any = [];

  public staff_id: any;
  public staff_selected: any;
  public appointment_selected: any;

  //citas
  public patient_id: number = 0;
  public patient_carnet: string = '';
  public totalAppointments: number = 0;
  public appointmentList: any = [];

  showPersonal: boolean = true;
  showFamily: boolean = true;
  showAppointments: boolean = true;
  showNewAppointment: boolean = false;

  // Variables para grupo familiar
  public familyMembers: FamilyMember[] = [];
  public newFamilyMember: FamilyMember = {
    name: '',
    age: 0,
    occupation: '',
    relationship: ''
  };
  public isAddingMember: boolean = false;
  public editingMemberIndex: number = -1;

  private readonly MAX_FAMILY_MEMBER_NAME_LENGTH = 100;
  private readonly MAX_FAMILY_MEMBER_OCCUPATION_LENGTH = 100;
  private readonly UNIQUE_RELATIONSHIPS = ['Padre', 'Madre', 'Cónyuge'];

  // Variables para nueva cita
  public hours: any = [];
  public specialities: any = [];
  public date_appointment: any;
  public hour: any;
  public specialitie_id: any;
  public appointment_modality: number = 1;
  public DOCTORS: any = [];
  public DOCTOR_SELECTED: any;
  public selected_segment_hour: any;
  public text_validation: string = '';
  public activeFilter: string = '';

  constructor(
    public staffService: StaffService,
    public activedRoute: ActivatedRoute,
    public appointmentService: AppointmentService,
    public notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog,
    private validationService: ValidationService
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      this.staff_id = resp.id;
    });

    //user logeado
    this.user = this.appointmentService.authService.user;

    // Cargar configuraciones de citas
    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;
    });

    //Info de usuario
    this.staffService.showUser(this.staff_id).subscribe((resp: any) => {
      this.patient_id = resp.user.id;
      this.patient_carnet = resp.user.carnet;
      this.staff_selected = resp.user;

      this.rolName = this.staff_selected.role.name;
      this.name = this.staff_selected.name;
      this.carnet = this.staff_selected.carnet;
      this.surname = this.staff_selected.surname;
      this.mobile = this.staff_selected.mobile;
      this.email = this.staff_selected.email;
      this.birth_date = this.formatDateForInput(this.staff_selected.birth_date);
      this.gender = this.staff_selected.gender;
      this.address = this.staff_selected.address;

      // Calcular la edad después de asignar la fecha de nacimiento
      this.age = this.calculateAge(this.staff_selected.birth_date);

      // Cargar miembros familiares existentes
      if (this.staff_selected.family_members && this.staff_selected.family_members.length > 0) {
        this.familyMembers = this.staff_selected.family_members.map((member: any) => ({
          id: member.id,
          name: member.name,
          age: member.age,
          occupation: member.occupation,
          relationship: member.relationship || ''
        }));
      }

      //Info de citas de usuario
      this.loadAppointments();
    });

    this.staffService.listConfig().subscribe((resp: any) => {
      this.roles = resp.roles;
    });
  }

  // Nuevo método para formatear fecha para input
  private formatDateForInput(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  /**
   * Valida si la fecha y hora seleccionadas son válidas.
   * Regresa true si la cita es futura (mínimo 30 min después del momento actual)
   */
  private isAppointmentValid(date: any, hourSegment: any): boolean {
    try {
      if (!date || !hourSegment) return false;
      const [year, month, day] = date.split('-').map((x: string) => parseInt(x, 10));
      const selectedDate = new Date(year, month - 1, day, 0, 0, 0);

      // Obtener hora de inicio del segmento
      const start =
        hourSegment.format_segment?.hour_start || hourSegment.format_segment?.format_hour_start;
      if (!start) return false;

      const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
      selectedDate.setHours(h, m, 0, 0);

      const now = new Date();
      const nowWithMargin = new Date(now.getTime() + 30 * 60000);

      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const selectedDayStart = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
      );

      if (selectedDayStart.getTime() > todayStart.getTime()) {
        return true;
      }

      return selectedDate.getTime() >= nowWithMargin.getTime();
    } catch (e) {
      console.error('Error en validación de cita:', e);
      return false;
    }
  }

  onDateChange() {
    this.clearTimeSelection();
    this.clearDoctorsData();
  }

  // Método para limpiar solo la selección de horarios
  clearTimeSelection() {
    this.selected_segment_hour = null;
    this.DOCTOR_SELECTED = null;
  }

  // Método para limpiar datos de doctores
  clearDoctorsData() {
    this.DOCTORS = [];
    this.text_validation = '';
    this.activeFilter = '';
  }

  showNewAppointmentForm(): void {
    this.showNewAppointment = true;
    this.clearAppointmentForm();
  }

  hideNewAppointmentForm(): void {
    this.showNewAppointment = false;
    this.clearAppointmentForm();
  }

  filtro(): void {
    this.clearTimeSelection();
    this.clearDoctorsData();
    this.activeFilter = 'hour';
    this.text_validation = '';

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
        if (!resp.doctors || resp.doctors.length === 0) {
          this.text_validation = 'No hay horarios disponibles para esa fecha y hora.';
          return;
        }

        const [year, month, day] = this.date_appointment.split('-').map(Number);
        const selectedDate = new Date(year, month - 1, day, 0, 0, 0); // local time

        const now = new Date();
        const nowWithMargin = new Date(now.getTime() + 30 * 60000);

        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const selectedDayStart = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate()
        );

        resp.doctors.forEach((doctor: any) => {
          doctor.segments = doctor.segments.filter((segment: any) => {
            const start =
              segment.format_segment?.hour_start || segment.format_segment?.format_hour_start;

            if (!start) return false;

            const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
            const segDate = new Date(selectedDate);
            segDate.setHours(h, m, 0, 0);

            if (selectedDayStart.getTime() > todayStart.getTime()) {
              return true;
            }

            return segDate.getTime() >= nowWithMargin.getTime();
          });
        });

        const validDoctors = resp.doctors.filter(
          (doctor: any) => doctor.segments && doctor.segments.length > 0
        );

        if (validDoctors.length > 0) {
          this.DOCTORS = validDoctors;
          this.text_validation = '';
        } else {
          this.text_validation = 'No hay horarios disponibles válidos para esa fecha.';
        }
      },
      (error) => {
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
      }
    );
  }

  filtroDay(): void {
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
        if (!resp.doctors || resp.doctors.length === 0) {
          this.text_validation = 'No hay horarios disponibles para esa fecha.';
          return;
        }
        const [year, month, day] = this.date_appointment.split('-').map(Number);
        const selectedDate = new Date(year, month - 1, day, 0, 0, 0); // local time

        const now = new Date();
        const nowWithMargin = new Date(now.getTime() + 30 * 60000);

        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const selectedDayStart = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          selectedDate.getDate()
        );

        resp.doctors.forEach((doctor: any) => {
          doctor.segments = doctor.segments.filter((segment: any) => {
            const start =
              segment.format_segment?.hour_start || segment.format_segment?.format_hour_start;

            if (!start) return false;

            const [h, m] = start.split(':').map((x: string) => parseInt(x, 10));
            const segDate = new Date(selectedDate);
            segDate.setHours(h, m, 0, 0);

            if (selectedDayStart.getTime() > todayStart.getTime()) {
              return true;
            }

            return segDate.getTime() >= nowWithMargin.getTime();
          });
        });

        const validDoctors = resp.doctors.filter(
          (doctor: any) => doctor.segments && doctor.segments.length > 0
        );

        if (validDoctors.length > 0) {
          this.DOCTORS = validDoctors;
          this.text_validation = '';
        } else {
          this.text_validation = 'No hay horarios disponibles válidos para esa fecha.';
        }
      },
      (error: any) => {
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
      }
    );
  }

  showSegment(DOCTOR: any): void {
    this.clearAppointmentSelection();
    this.DOCTOR_SELECTED = DOCTOR;
  }

  selectSegment(SEGMENT: any): void {
    this.selected_segment_hour = SEGMENT;
  }

  // Método para limpiar selecciones de citas
  clearAppointmentSelection(): void {
    this.DOCTOR_SELECTED = null;
    this.selected_segment_hour = null;
  }

  clearAppointmentForm(): void {
    this.date_appointment = null;
    this.hour = null;
    this.specialitie_id = null;
    this.appointment_modality = 1;
    this.clearDoctorsData();
    this.clearTimeSelection();
    this.activeFilter = '';
  }

  // Método para obtener las clases CSS de los botones de horario
  getSegmentButtonClass(segment: any): string {
    if (segment.is_appointment) {
      return 'btn btn-sm me-2 mb-2 btn-secondary disabled';
    } else if (this.selected_segment_hour?.id === segment.id) {
      return 'btn btn-sm me-2 mb-2 btn-success';
    } else {
      return 'btn btn-sm me-2 mb-2 btn-outline-primary';
    }
  }

  countDisponibilidad(DOCTOR: any): number {
    let SEGMENTS = [];
    SEGMENTS = DOCTOR.segments.filter((item: any) => !item.is_appointment);
    return SEGMENTS.length;
  }

  async saveAppointment(): Promise<void> {
    // Validaciones
    if (!this.DOCTOR_SELECTED) {
      this.notificationService.showWarning('Debe seleccionar un doctor.');
      return;
    }

    if (!this.selected_segment_hour) {
      this.notificationService.showWarning('Debe seleccionar una fecha de la cita.');
      return;
    }

    if (!this.specialitie_id) {
      this.notificationService.showWarning('Debe seleccionar una especialidad.');
      return;
    }

    if (!this.isAppointmentValid(this.date_appointment, this.selected_segment_hour)) {
      this.notificationService.showWarning(
        'No puede registrar una cita en un horario pasado o dentro de los próximos 30 minutos.'
      );
      return;
    }

    // Preparar mensaje de confirmación
    console.log(this.DOCTOR_SELECTED);
    const doctorName = this.DOCTOR_SELECTED.doctor.full_name;
    const selectedTime = `${this.selected_segment_hour.format_segment.format_hour_start} - ${this.selected_segment_hour.format_segment.format_hour_end}`;
    const confirmMessage = `¿Está seguro que quiere registrar la cita con el psicólogo ${doctorName} para el ${this.formatDate(
      this.date_appointment
    )} a las ${selectedTime}?`;

    // Mostrar modal de confirmación
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: {
        message: confirmMessage,
        title: 'Confirmar registro de cita'
      },
      panelClass: 'custom-confirm-dialog'
    });

    // Esperar la respuesta del diálogo
    const result = await dialogRef.afterClosed().toPromise();

    if (!result) {
      return;
    }

    // Datos para la cita
    const data = {
      doctor_id: this.DOCTOR_SELECTED.doctor.id,
      patient_id: this.patient_id,
      date_appointment: this.date_appointment,
      specialitie_id: this.specialitie_id,
      doctor_schedule_join_hour_id: this.selected_segment_hour.id,
      modality_id: this.appointment_modality
    };

    this.appointmentService.registerAppointment(data).subscribe(
      (resp: any) => {
        this.notificationService.showSuccess('LA CITA MÉDICA SE REGISTRÓ CON ÉXITO');
        this.hideNewAppointmentForm();
        this.loadAppointments(); // Recargar lista de citas
      },
      (error: any) => {
        console.error('Error al registrar:', error);

        let errorMessage = 'Error al registrar la cita.';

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

        this.notificationService.showError(errorMessage);
      }
    );
  }

  formatDate(date: any): string {
    if (!date) return 'Fecha no disponible';

    try {
      const dateObj = new Date(date);
      return dateObj.toLocaleDateString('es-ES', {
        timeZone: 'UTC',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Fecha no disponible';
    }
  }

  // Método para calcular la edad
  calculateAge(birthDate: string): number {
    if (!birthDate) {
      return 0;
    }

    const today = new Date();
    const birth = new Date(birthDate);

    let age = today.getFullYear() - birth.getFullYear();
    const monthDifference = today.getMonth() - birth.getMonth();

    // Si aún no ha cumplido años este año, restar 1
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age;
  }

  // Método auxiliar para obtener el texto de la edad
  getAgeText(): string {
    if (this.age === 0) {
      return 'No disponible';
    } else if (this.age === 1) {
      return `${this.age} año`;
    } else {
      return `${this.age} años`;
    }
  }

  // ========== MÉTODOS PARA GRUPO FAMILIAR ==========

  startAddingMember(): void {
    this.isAddingMember = true;
    this.editingMemberIndex = -1;
    this.resetNewMemberForm();
  }

  cancelAddingMember(): void {
    this.isAddingMember = false;
    this.editingMemberIndex = -1;
    this.resetNewMemberForm();
  }

  resetNewMemberForm(): void {
    this.newFamilyMember = {
      name: '',
      age: 0,
      occupation: '',
      relationship: ''
    };
  }

  validateMemberForm(): boolean {
    const textPattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

    if (!this.newFamilyMember.name.trim()) {
      this.notificationService.showWarning('El nombre es obligatorio');
      return false;
    }

    if (!textPattern.test(this.newFamilyMember.name)) {
      this.notificationService.showWarning('El nombre solo puede contener letras y espacios');
      return false;
    }

    const nameValidation = this.validationService.validateTextField(this.newFamilyMember.name, {
      fieldName: 'nombre del familiar',
      maxLength: this.MAX_FAMILY_MEMBER_NAME_LENGTH
    });
    if (!nameValidation.isValid) {
      this.notificationService.showWarning(nameValidation.errorMessage!);
      return false;
    }

    if (this.newFamilyMember.age < 0 || this.newFamilyMember.age > 120) {
      this.notificationService.showWarning('Ingrese una edad válida (0-120 años)');
      return false;
    }

    if (!this.newFamilyMember.occupation.trim()) {
      this.notificationService.showWarning('La ocupación es obligatoria');
      return false;
    }

    if (!textPattern.test(this.newFamilyMember.occupation)) {
      this.notificationService.showWarning('La ocupación solo puede contener letras y espacios');
      return false;
    }

    const occupationValidation = this.validationService.validateTextField(this.newFamilyMember.occupation, {
      fieldName: 'ocupación del familiar',
      maxLength: this.MAX_FAMILY_MEMBER_OCCUPATION_LENGTH
    });
    if (!occupationValidation.isValid) {
      this.notificationService.showWarning(occupationValidation.errorMessage!);
      return false;
    }

    const currentRelationship = this.newFamilyMember.relationship;

    if (this.UNIQUE_RELATIONSHIPS.includes(currentRelationship)) {
      const duplicateExists = this.familyMembers.some((member, index) => {
        if (this.editingMemberIndex >= 0 && index === this.editingMemberIndex) {
          return false;
        }
        return member.relationship === currentRelationship;
      });

      if (duplicateExists) {
        this.notificationService.showWarning(
          `Ya existe un familiar registrado como ${currentRelationship}. Solo se permite uno.`
        );
        return false;
      }
    }

    return true;
  }

  async saveFamilyMember(): Promise<void> {
    if (!this.validateMemberForm()) {
      return;
    }

    const actionText = this.editingMemberIndex >= 0 ? 'actualizar' : 'agregar';
    const confirmMessage = `¿Está seguro que desea ${actionText} a "${this.newFamilyMember.name}" como miembro familiar?`;

    // Mostrar modal de confirmación
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        message: confirmMessage,
        title: `Confirmar ${actionText} miembro familiar`
      },
      panelClass: 'custom-confirm-dialog'
    });

    // Esperar la respuesta del diálogo
    const result = await dialogRef.afterClosed().toPromise();

    if (!result) {
      return;
    }

    if (this.editingMemberIndex >= 0) {
      // Editando miembro existente
      this.familyMembers[this.editingMemberIndex] = { ...this.newFamilyMember };
      this.notificationService.showSuccess('Miembro familiar actualizado correctamente');
    } else {
      // Agregando nuevo miembro
      this.familyMembers.push({ ...this.newFamilyMember });
      this.notificationService.showSuccess('Miembro familiar agregado correctamente');
    }

    // Guardar cambios en el backend
    this.updateFamilyMembers();
    this.cancelAddingMember();
  }

  editFamilyMember(index: number): void {
    this.editingMemberIndex = index;
    this.newFamilyMember = { ...this.familyMembers[index] };
    this.isAddingMember = true;
  }

  async deleteFamilyMember(index: number): Promise<void> {
    const memberName = this.familyMembers[index].name;
    const confirmMessage = `¿Está seguro que desea eliminar a "${memberName}" del grupo familiar?\n\nEsta acción no se puede deshacer.`;

    // Mostrar modal de confirmación
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        message: confirmMessage,
        title: 'Confirmar eliminación'
      },
      panelClass: 'custom-confirm-dialog'
    });

    // Esperar la respuesta del diálogo
    const result = await dialogRef.afterClosed().toPromise();

    // Si el usuario confirma, eliminar el miembro
    if (result) {
      this.familyMembers.splice(index, 1);
      this.notificationService.showSuccess('Miembro familiar eliminado correctamente');

      // Guardar cambios en el backend
      this.updateFamilyMembers();
    }
  }

  getSaveButtonText(): string {
    return this.editingMemberIndex >= 0 ? 'Actualizar' : 'Agregar';
  }

  getFormTitle(): string {
    return this.editingMemberIndex >= 0 ? 'Editar Miembro Familiar' : 'Agregar Miembro Familiar';
  }

  // Método para actualizar miembros familiares en el backend
  private updateFamilyMembers(): void {
    let formData = new FormData();

    // Datos básicos del usuario (requeridos para el endpoint de update)
    formData.append('name', this.name);
    formData.append('surname', this.surname);
    formData.append('email', this.email);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender.toString());
    formData.append('address', this.address);
    formData.append('carnet', this.carnet);
    formData.append('role_id', this.staff_selected.role.id.toString());

    // Enviar miembros familiares
    if (this.familyMembers.length > 0) {
      this.familyMembers.forEach((member, index) => {
        formData.append(`family_members[${index}][name]`, member.name);
        formData.append(`family_members[${index}][age]`, member.age.toString());
        formData.append(`family_members[${index}][occupation]`, member.occupation);
        formData.append(`family_members[${index}][relationship]`, member.relationship || '');
      });
    }

    this.staffService.updateUser(this.staff_id, formData).subscribe({
      next: (resp: any) => {
        if (resp.message !== 200) {
          this.notificationService.showError('Error al actualizar el grupo familiar');
        }
      },
      error: (error) => {
        this.notificationService.showError('Error al actualizar el grupo familiar');
      }
    });
  }

  loadAppointments(): void {
    this.appointmentService.listAppointmentsByPatientId(this.patient_id).subscribe({
      next: (resp: any) => {
        this.appointmentList = resp.appointments.data;
        this.totalAppointments = resp.total;
      },
      error: (error) => {
        console.log('Error al cargar citas:', error);
      }
    });
  }

  /*selectUser(rol: any) {
    this.appointment_selected = rol;
  }*/

  public isPermision(permission: string) {
    if (this.user.roles.includes('Super-Admin')) {
      return true;
    }
    if (this.user.permissions.includes(permission)) {
      return true;
    }
    return false;
  }

  public sortData(sort: any) {
    const data = this.appointmentList.slice();

    if (!sort.active || sort.direction === '') {
      this.appointmentList = data;
    } else {
      this.appointmentList = data.sort((a: any, b: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  /*goToAddAppointment(patient_id: Number) {
    this.router.navigate(['/appointment-m/register'], {
      queryParams: { patient_id }
    });
  }*/
}
