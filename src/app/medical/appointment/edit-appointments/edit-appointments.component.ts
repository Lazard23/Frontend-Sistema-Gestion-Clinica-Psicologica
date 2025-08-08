import { Component } from '@angular/core';
import { AppointmentService } from '../service/appointment.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';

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
  constructor(
    public appointmentService: AppointmentService,
    public activedRoute: ActivatedRoute,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      console.log(resp);
      this.appointment_id = resp.id;
    });

    this.appointmentService.listConfig().subscribe((resp: any) => {
      this.hours = resp.hours;
      this.specialities = resp.specialities;

      this.appointmentService.showAppointment(this.appointment_id).subscribe((resp: any) => {
        console.log('La cita ecogida, es:', resp);
        this.appointment_selected = resp.appointment;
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
  save() {
    this.text_validation = '';

    if (!this.date_appointment || !this.specialitie_id) {
      this.text_validation = 'LOS CAMPOS SON NECESARIOS (LA FECHA , LA ESPECIALIDAD)';
      return;
    }
    if (
      new Date(this.date_appointment).getTime() !=
      new Date(this.appointment_selected.date_appointment).getTime()
    ) {
      if (!this.selected_segment_hour) {
        this.text_validation = 'NECESITAS SELECCIONAR UN SEGMENTO';
        return;
      }
    }
    // || !this.selected_segment_hour

    let data = {
      doctor_id: this.DOCTOR_SELECTED.doctor.id,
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
      }
    });
  }

  onDateChange($event: any) {
    this.DOCTORS = [];
    this.selected_segment_hour = null;
    this.DOCTOR_SELECTED = null;
  }
  filtro() {
    let data = {
      date_appointment: this.date_appointment,
      hour: this.hour,
      specialitie_id: this.specialitie_id
    };
    this.appointmentService.listFilter(data).subscribe(
      (resp: any) => {
        console.log(resp);
        this.DOCTORS = resp.doctors;

        if (!resp.doctors || resp.doctors.length === 0) {
          this.DOCTORS = []; // Limpiar listado
          this.DOCTOR_SELECTED = null;
          this.text_validation = 'No hay horarios disponibles para esa fecha y hora.';
          return;
        }

        // Si hay resultados
        this.text_validation = '';
        this.DOCTORS = resp.doctors;

        // this.DOCTORS.forEach((doctor:any) => {
        //   if(doctor.doctor.id == this.appointment_selected.doctor_id){
        //     let INDEX = doctor.segments.findIndex((item:any) => item.id == this.appointment_selected.doctor_schedule_join_hour_id)
        //     if(INDEX != -1){
        //       this.showSegment(doctor);
        //     }
        //   }
        // });
      },
      (error) => {
        console.error('Error al filtrar doctores:', error);
        this.text_validation = 'Ocurrió un error al buscar disponibilidad.';
      }
    );
  }

  isDoctorSelected(DOCTOR: any) {
    if (DOCTOR.doctor.id == this.appointment_selected.doctor_id) {
      return true;
    }
    return false;
  }
  isSegmentSelected(SEGMENT: any) {
    if (SEGMENT.id == this.appointment_selected.doctor_schedule_join_hour_id) {
      return true;
    }
    return false;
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
}
