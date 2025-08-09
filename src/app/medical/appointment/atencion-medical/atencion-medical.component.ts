import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';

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
    public notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      console.log('ESTE ES: ', resp);
      this.appointment_id = resp.id;
    });

    this.appointmentService.showAppointment(this.appointment_id).subscribe((resp: any) => {
      console.log(resp);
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

      console.log('NACI', this.birth_date);
    });

    this.appointmentService.showAppointmentAttention(this.appointment_id).subscribe((resp: any) => {
      console.log(resp);
      this.appointment_attention_selected = resp.appointment_attention;
      this.medical = this.appointment_attention_selected.receta_medica;
      this.description = this.appointment_attention_selected.description;
    });
  }

  addMedicamento() {
    this.medical.push({
      name_medical: this.name_medical,
      uso: this.uso
    });
    this.uso = '';
    this.name_medical = '';
  }

  deleteMedical(i: any) {
    this.medical.splice(i, 1);
  }

  save() {
    if (!this.description || this.medical.lenght == 0) {
      this.text_validation = 'ES NECESARIO INGRESAR EL DIAGNOSTICO Y UNA RECETA MEDICA';
      return;
    }

    let data = {
      appointment_id: this.appointment_id,
      patient_id: this.appointment_selected.patient_id,
      description: this.description,
      medical: this.medical
    };

    this.appointmentService.registerAttention(data).subscribe((resp: any) => {
      console.log(resp);
      this.notificationService.showSuccess('Se guardó la información de la atención médica');
    });
  }
}
