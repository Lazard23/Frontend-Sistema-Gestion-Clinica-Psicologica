import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../components/confirm-dialog/confirm-dialog.component';
import { Location } from '@angular/common';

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

  constructor(
    public appointmentService: AppointmentService,
    public activedRoute: ActivatedRoute,
    public notificationService: NotificationService,
    private dialog: MatDialog,
    private router: Router,
    private location: Location
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      this.appointment_id = resp.id;
    });

    this.appointmentService.showAppointment(this.appointment_id).subscribe((resp: any) => {
      this.appointment_selected = resp.appointment;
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

    });

    this.appointmentService.showAppointmentAttention(this.appointment_id).subscribe((resp: any) => {
      this.appointment_attention_selected = resp.appointment_attention;
      this.medical = this.appointment_attention_selected.receta_medica;
      this.description = this.appointment_attention_selected.description;
    });
  }

  addMedicamento() {
    if (!this.name_medical || !this.uso) {
      this.notificationService.showWarning('Complete el nombre del medicamento y su uso');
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
    if (!this.description || this.medical.lenght == 0) {
      this.text_validation = 'ES NECESARIO INGRESAR EL DIAGNOSTICO Y UNA RECETA MEDICA';
      return;
    }

    const confirmMessage = `¿Está seguro que desea guardar la información de la atención médica para ${this.name} ${this.surname}?\n\nDiagnóstico: ${this.description}\nMedicamentos: ${this.medical.length}`;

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
