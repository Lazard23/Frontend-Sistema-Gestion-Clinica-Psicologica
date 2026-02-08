import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../components/confirm-dialog/confirm-dialog.component';
import { Location } from '@angular/common';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { ValidationService } from 'src/app/shared/services/validation.service';

@Component({
  selector: 'app-atencion-medical',
  templateUrl: './atencion-medical.component.html',
  styleUrls: ['./atencion-medical.component.scss']
})
export class AtencionMedicalComponent {
  name: string = '';
  surname: string = '';
  carnet: string = '';
  email: string = '';
  birth_date: string = '';
  age: number = 0;
  gender: number = 1;
  rolName: string = '';
  address: string = '';

  mobile: string = '';

  public text_validation: string = '';

  public appointment_id: any;
  public appointment_selected: any;

  description: any;
  name_medical: any;
  uso: any;

  public medical: any = [];
  public appointment_attention_selected: any;

  showPersonal: boolean = true;
  showHistory: boolean = true;

  // Variables para el historial de recetas
  public patientHistory: any[] = [];
  public loadingHistory: boolean = false;
  public selectedHistoryItem: any = null;

  // Constantes de validación
  private readonly MAX_DESCRIPTION_LENGTH = 1000;
  private readonly MAX_MEDICAL_NAME_LENGTH = 200;
  private readonly MAX_MEDICAL_USE_LENGTH = 500;

  constructor(
    public appointmentService: AppointmentService,
    public activedRoute: ActivatedRoute,
    public notificationService: NotificationService,
    private dialog: MatDialog,
    private router: Router,
    private location: Location,
    private authService: AuthService,
    private validationService: ValidationService
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    const user = this.authService.user;

    this.activedRoute.params.subscribe((resp: any) => {
      this.appointment_id = resp.id;
    });

    this.appointmentService.showAppointment(this.appointment_id).subscribe((resp: any) => {
      this.appointment_selected = resp.appointment;

      // Validación de permisos: Verificar si el usuario puede ver esta cita
      if (!this.canViewAppointment(this.appointment_selected, user)) {
        this.notificationService.showError('No tiene permisos para ver esta cita. Solo puede acceder a sus propias citas.');
        this.router.navigate(['/dashboard']);
        return;
      }

      // Datos del paciente
      this.name = this.appointment_selected.patient.name;
      this.surname = this.appointment_selected.patient.surname;
      this.mobile = this.appointment_selected.patient.mobile;
      this.carnet = this.appointment_selected.patient.carnet;
      this.email = this.appointment_selected.patient.email;
      this.birth_date = new Date(this.appointment_selected.patient.birth_date).toISOString();
      this.gender = this.appointment_selected.patient.gender;
      this.rolName = this.appointment_selected.patient.role_name;
      this.address = this.appointment_selected.patient.address;

      // Calcular la edad después de asignar la fecha de nacimiento
      this.age = this.calculateAge(this.appointment_selected.patient.birth_date);

      this.loadPatientHistory(this.appointment_selected.patient_id);
    });

    this.appointmentService.showAppointmentAttention(this.appointment_id).subscribe((resp: any) => {
      this.appointment_attention_selected = resp.appointment_attention;
      this.medical = this.appointment_attention_selected.receta_medica;
      this.description = this.appointment_attention_selected.description;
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

  loadPatientHistory(patient_id: any): void {
    this.loadingHistory = true;
    this.appointmentService.getPatientAttentionHistory(patient_id).subscribe({
      next: (resp: any) => {
        this.patientHistory = resp.attentions.filter(
          (attention: any) => attention.appointment_id !== this.appointment_id
        );
        this.loadingHistory = false;
      },
      error: (error) => {
        console.error('Error al cargar historial:', error);
        this.loadingHistory = false;
        this.notificationService.showError('Error al cargar el historial del paciente');
      }
    });
  }

  viewHistoryDetails(item: any): void {
    this.selectedHistoryItem = this.selectedHistoryItem?.id === item.id ? null : item;
  }

  isHistoryItemExpanded(item: any): boolean {
    return this.selectedHistoryItem?.id === item.id;
  }

  addMedicamento() {
    if (!this.name_medical || !this.uso) {
      this.notificationService.showWarning('Complete el nombre del medicamento y su uso');
      return;
    }

    // Validar longitud máxima del nombre del medicamento
    const nameValidation = this.validationService.validateTextField(this.name_medical, {
      fieldName: 'nombre del medicamento',
      maxLength: this.MAX_MEDICAL_NAME_LENGTH
    });
    if (!nameValidation.isValid) {
      this.notificationService.showWarning(nameValidation.errorMessage!);
      return;
    }

    // Validar longitud máxima del uso del medicamento
    const usoValidation = this.validationService.validateTextField(this.uso, {
      fieldName: 'uso del medicamento',
      maxLength: this.MAX_MEDICAL_USE_LENGTH
    });
    if (!usoValidation.isValid) {
      this.notificationService.showWarning(usoValidation.errorMessage!);
      return;
    }

    this.medical.push({
      name_medical: this.name_medical,
      uso: this.uso
    });
    this.uso = '';
    this.name_medical = '';
    this.notificationService.showSuccess('Medicamento agregado correctamente');
  }

  async deleteMedical(i: any): Promise<void> {
    const medicamento = this.medical[i];
    const confirmMessage = `¿Está seguro que desea eliminar el medicamento "${medicamento.name_medical}"?\n\nEsta acción no se puede deshacer.`;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: { 
        message: confirmMessage,
        title: 'Confirmar eliminación'
      },
      panelClass: 'custom-confirm-dialog'
    });

    const result = await dialogRef.afterClosed().toPromise();

    if (result) {
      this.medical.splice(i, 1);
      this.notificationService.showSuccess('Medicamento eliminado correctamente');
    }
  }

  async save(): Promise<void> {
    if (!this.description || this.medical.length == 0) {
      this.text_validation = 'ES NECESARIO INGRESAR UN DIAGNOSTICO';
      return;
    }

    // Validar longitud máxima del motivo de consulta
    const descriptionValidation = this.validationService.validateTextField(this.description, {
      fieldName: 'motivo de consulta',
      required: true,
      maxLength: this.MAX_DESCRIPTION_LENGTH
    });
    if (!descriptionValidation.isValid) {
      this.notificationService.showWarning(descriptionValidation.errorMessage!);
      return;
    }

    const confirmMessage = `¿Está seguro que desea guardar la información de la atención médica para ${this.name} ${this.surname}?\n\nMotivo de consulta: ${this.description}\nMedicamentos: ${this.medical.length}`;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '450px',
      data: { 
        message: confirmMessage,
        title: 'Confirmar atención médica'
      },
      panelClass: 'custom-confirm-dialog'
    });

    const result = await dialogRef.afterClosed().toPromise();

    if (!result) {
      return;
    }

    let data = {
      appointment_id: this.appointment_id,
      patient_id: this.appointment_selected.patient_id,
      description: this.description,
      medical: this.medical
    };

    this.appointmentService.registerAttention(data).subscribe((resp: any) => {
      this.notificationService.showSuccess('Se guardó la información de la atención médica');
      this.text_validation = '';
      this.loadPatientHistory(this.appointment_selected.patient_id);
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
