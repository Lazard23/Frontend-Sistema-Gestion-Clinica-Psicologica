import { Component } from '@angular/core';
import { DoctorService } from '../service/doctor.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-attention-hours',
  templateUrl: './attention-hours.component.html',
  styleUrl: './attention-hours.component.scss'
})
export class AttentionHoursComponent {
  public selectedValue!: string;

  public text_validation: string = '';

  public days_week = [
    {
      day: 'Lunes',
      class: 'table-primary'
    },
    {
      day: 'Martes',
      class: 'table-secondary'
    },
    {
      day: 'Miercoles',
      class: 'table-success'
    },
    {
      day: 'Jueves',
      class: 'table-warning'
    },
    {
      day: 'Viernes',
      class: 'table-info'
    }
    /*
    {
      day: 'Sábado',
      class: 'table-info'
    }*/
  ];
  public hours_days: any = [];
  public hours_selecteds: any = [];
  public doctor_id: any;
  public doctor_selected: any;

  IS_SUPERADMIN: boolean = false;

  constructor(
    public doctorsService: DoctorService,
    public activedRoute: ActivatedRoute,
    public notificationService: NotificationService
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    const user = this.doctorsService.authService.user;

    this.IS_SUPERADMIN = user.roles.includes('Super-Admin');

    console.log('DOCTOR ID:', user);
    this.doctor_id = user.id;

    this.doctorsService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.hours_days = resp.hours_days;

      if (this.IS_SUPERADMIN) {
        this.notificationService.showWarning('Esta vista es funcional solo para doctores');
        return;
      }

      this.doctorsService.showDoctor(this.doctor_id).subscribe((resp: any) => {
        console.log(resp);
        this.doctor_selected = resp.doctor;

        this.selectedValue = this.doctor_selected.role.id;

        this.hours_selecteds = this.doctor_selected.schedule_selecteds;
      });
    });
  }

  save() {
    this.text_validation = '';

    if (this.hours_selecteds.length == 0) {
      this.text_validation = 'NECESITAS SELECCIONAR UN HORARIO AL MENOS';
      return;
    }
    console.log(this.selectedValue);

    let formData = new FormData();

    formData.append('role_id', this.selectedValue);

    let HOUR_SCHEDULES: any = [];

    this.days_week.forEach((day: any) => {
      let DAYS_HOURS = this.hours_selecteds.filter(
        (hour_select: any) => hour_select.day_name == day.day
      );
      HOUR_SCHEDULES.push({
        day_name: day.day,
        children: DAYS_HOURS
      });
    });

    formData.append('schedule_hours', JSON.stringify(HOUR_SCHEDULES));
    this.doctorsService.updateAttentionHour(this.doctor_id, formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.notificationService.showSuccess('El horario se ha editado correctamente');
      }
    });
  }

  addHourItem(hours_day: any, day: any, item: any) {
    let INDEX = this.hours_selecteds.findIndex(
      (hour: any) =>
        hour.day_name == day.day &&
        hour.hour == hours_day.hour &&
        hour.item.hour_start == item.hour_start &&
        hour.item.hour_end == item.hour_end
    );
    if (INDEX != -1) {
      this.hours_selecteds.splice(INDEX, 1);
    } else {
      this.hours_selecteds.push({
        day: day,
        day_name: day.day,
        hours_day: hours_day,
        hour: hours_day.hour,
        grupo: 'none',
        item: item
      });
    }

    console.log(this.hours_selecteds);
  }

  addHourAll(hours_day: any, day: any) {
    let INDEX = this.hours_selecteds.findIndex(
      (hour: any) => hour.day_name == day.day && hour.hour == hours_day.hour && hour.grupo == 'all'
    );

    let COUNT_SELECTED = this.hours_selecteds.filter(
      (hour: any) => hour.day_name == day.day && hour.hour == hours_day.hour
    ).length;
    if (INDEX != -1 && COUNT_SELECTED == hours_day.items.length) {
      hours_day.items.forEach((item: any) => {
        let INDEX = this.hours_selecteds.findIndex(
          (hour: any) =>
            hour.day_name == day.day &&
            hour.hour == hours_day.hour &&
            hour.item.hour_start == item.hour_start &&
            hour.item.hour_end == item.hour_end
        );
        if (INDEX != -1) {
          this.hours_selecteds.splice(INDEX, 1);
        }
      });
    } else {
      hours_day.items.forEach((item: any) => {
        let INDEX = this.hours_selecteds.findIndex(
          (hour: any) =>
            hour.day_name == day.day &&
            hour.hour == hours_day.hour &&
            hour.item.hour_start == item.hour_start &&
            hour.item.hour_end == item.hour_end
        );
        if (INDEX != -1) {
          this.hours_selecteds.splice(INDEX, 1);
        }
        this.hours_selecteds.push({
          day: day,
          day_name: day.day,
          hours_day: hours_day,
          hour: hours_day.hour,
          grupo: 'all',
          item: item
        });
      });
    }
    console.log(this.hours_selecteds);
  }

  addHourAllDay($event: any, hours_day: any) {
    let INDEX = this.hours_selecteds.findIndex((hour: any) => hour.hour == hours_day.hour);

    if (INDEX != -1 && !$event.currentTarget.checked) {
      this.days_week.forEach((day) => {
        hours_day.items.forEach((item: any) => {
          let INDEX = this.hours_selecteds.findIndex(
            (hour: any) =>
              hour.day_name == day.day &&
              hour.hour == hours_day.hour &&
              hour.item.hour_start == item.hour_start &&
              hour.item.hour_end == item.hour_end
          );
          if (INDEX != -1) {
            this.hours_selecteds.splice(INDEX, 1);
          }
        });
      });
    } else {
      this.days_week.forEach((day) => {
        hours_day.items.forEach((item: any) => {
          let INDEX = this.hours_selecteds.findIndex(
            (hour: any) =>
              hour.day_name == day.day &&
              hour.hour == hours_day.hour &&
              hour.item.hour_start == item.hour_start &&
              hour.item.hour_end == item.hour_end
          );
          if (INDEX != -1) {
            this.hours_selecteds.splice(INDEX, 1);
          }
        });
      });
      setTimeout(() => {
        this.days_week.forEach((day) => {
          this.addHourAll(hours_day, day);
        });
      }, 25);
    }
  }

  isCheckHourAll(hours_day: any, day: any) {
    let INDEX = this.hours_selecteds.findIndex(
      (hour: any) => hour.day_name == day.day && hour.hour == hours_day.hour && hour.grupo == 'all'
    );

    let COUNT_SELECTED = this.hours_selecteds.filter(
      (hour: any) => hour.day_name == day.day && hour.hour == hours_day.hour
    ).length;
    if (INDEX != -1 && COUNT_SELECTED == hours_day.items.length) {
      return true;
    } else {
      return false;
    }
  }

  isCheckHour(hours_day: any, day: any, item: any) {
    let INDEX = this.hours_selecteds.findIndex(
      (hour: any) =>
        hour.day_name == day.day &&
        hour.hour == hours_day.hour &&
        hour.item.hour_start == item.hour_start &&
        hour.item.hour_end == item.hour_end
    );
    if (INDEX != -1) {
      return true;
    } else {
      return false;
    }
  }
}
