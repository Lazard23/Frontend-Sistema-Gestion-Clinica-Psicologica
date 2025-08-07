import { Component } from '@angular/core';
import { DoctorService } from '../service/doctor.service';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-add-doctor',
  templateUrl: './add-doctor.component.html',
  styleUrls: ['./add-doctor.component.scss']
})
export class AddDoctorComponent {
  public selectedValue!: string;
  public name: string = '';
  public surname: string = '';
  public mobile: string = '';
  public email: string = '';
  public password: string = '';
  public password_confirmation: string = '';

  public birth_date: string = '';
  public gender: number = 1;
  public address: string = '';

  public roles: any = [];

  public FILE_AVATAR: any;
  public IMAGEN_PREVIZUALIZA: any = 'assets/img/user-06.jpg';

  public specialitie_id: any;
  public specialities: any = [];

  room_name: string = '';
  room_link: string = '';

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
  ];
  public hours_days: any = [];
  public hours_selecteds: any = [];
  constructor(
    public doctorsService: DoctorService,
    public notificationService: NotificationService
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.doctorsService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.roles = resp.roles;
      this.specialities = resp.specialities;
      this.hours_days = resp.hours_days;
    });
  }

  save() {
    if (!this.validateFields()) {
      return;
    }

    console.log(this.selectedValue);

    let formData = new FormData();
    formData.append('name', this.name);
    formData.append('surname', this.surname);
    formData.append('email', this.email);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender + '');
    // formData.append('education', this.education);
    // formData.append('designation', this.designation);
    formData.append('address', this.address);
    formData.append('password', this.password);
    formData.append('role_id', this.selectedValue);
    formData.append('specialitie_id', this.specialitie_id);
    //formData.append('imagen', this.FILE_AVATAR);
    formData.append('room_name', this.room_name);
    formData.append('room_link', this.room_link);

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

    this.doctorsService.registerDoctor(formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha sido registrado correctamente');

        this.name = '';
        this.surname = '';
        this.email = '';
        this.mobile = '';
        this.birth_date = '';
        this.gender = 1;
        // this.education = '';
        // this.designation = '';
        this.address = '';
        this.password = '';
        this.password_confirmation = '';
        this.selectedValue = '';
        this.specialitie_id = '';
        this.FILE_AVATAR = null;
        this.IMAGEN_PREVIZUALIZA = null;
        this.hours_selecteds = [];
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

  validateFields(): boolean {
    // Nombre
    if (!this.name || this.name.trim() === '') {
      this.notificationService.showWarning('Debe ingresar un nombre.');
      return false;
    }

    // Apellidos
    if (!this.surname || this.surname.trim() === '') {
      this.notificationService.showWarning('Debe ingresar los apellidos.');
      return false;
    }

    // Teléfono
    if (!this.mobile || this.mobile.trim() === '') {
      this.notificationService.showWarning('Debe ingresar un número de teléfono.');
      return false;
    }
    if (!/^[0-9]{8,15}$/.test(this.mobile)) {
      this.notificationService.showWarning(
        'El teléfono debe contener solo números (8-15 dígitos).'
      );
      return false;
    }

    // Correo electrónico
    if (!this.email || this.email.trim() === '') {
      this.notificationService.showWarning('Debe ingresar un correo electrónico.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) {
      this.notificationService.showWarning('Ingrese un correo electrónico válido.');
      return false;
    }

    // Contraseña
    if (!this.password || this.password.trim() === '') {
      this.notificationService.showWarning('Debe ingresar una contraseña.');
      return false;
    }
    if (this.password.length < 6) {
      this.notificationService.showWarning('La contraseña debe tener al menos 6 caracteres.');
      return false;
    }

    // Confirmación de contraseña
    if (this.password !== this.password_confirmation) {
      this.notificationService.showError('Las contraseñas no coinciden.');
      return false;
    }

    // Fecha de nacimiento
    if (!this.birth_date || this.birth_date.toString().trim() === '') {
      this.notificationService.showWarning('Debe seleccionar una fecha de nacimiento.');
      return false;
    }

    // Género
    if (!this.gender) {
      this.notificationService.showWarning('Debe seleccionar un género.');
      return false;
    }

    // Rol
    if (!this.selectedValue) {
      this.notificationService.showWarning('Debe seleccionar un rol.');
      return false;
    }

    // Especialidad
    if (!this.specialitie_id) {
      this.notificationService.showWarning('Debe seleccionar una especialidad.');
      return false;
    }

    // Dirección
    if (!this.address || this.address.trim() === '') {
      this.notificationService.showWarning('Debe ingresar una dirección.');
      return false;
    }

    // salas

    if (!this.room_name || this.room_name.trim() === '') {
      this.notificationService.showWarning('Debe ingresar un nombre a la sala de atención.');
      return false;
    }
    if (!this.room_link || this.room_link.trim() === '') {
      this.notificationService.showWarning('Debe ingresar un link de la sala de atención.');
      return false;
    }

    // Horarios
    if (this.hours_selecteds.length === 0) {
      this.notificationService.showWarning('Debe seleccionar al menos un horario.');
      return false;
    }

    return true;
  }
}
