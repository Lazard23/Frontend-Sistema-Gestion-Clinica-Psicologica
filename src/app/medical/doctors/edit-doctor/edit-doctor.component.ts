import { Component, ViewChild } from '@angular/core';
import { DoctorService } from '../service/doctor.service';
import { ActivatedRoute } from '@angular/router';
import { NotificationService } from 'src/app/notification/notification.service';
import { NgForm } from '@angular/forms';
import { ValidationService } from 'src/app/shared/services/validation.service';

@Component({
  selector: 'app-edit-doctor',
  templateUrl: './edit-doctor.component.html',
  styleUrls: ['./edit-doctor.component.scss']
})
export class EditDoctorComponent {
  @ViewChild('doctorForm') doctorForm!: NgForm;

  public selectedValue!: string;
  public name: string = '';
  public surname: string = '';
  public mobile: string = '';
  public email: string = '';
  public password: string = '';
  public password_confirmation: string = '';

  public birth_date: string = '';
  public gender: number = 1;
  public education: string = '';
  public designation: string = '';
  public address: string = '';

  public roles: any = [];

  public specialitie_id: any;
  public specialities: any = [];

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
  public doctor_id: any;
  public doctor_selected: any;

  // Constantes de validación para campos de texto
  private readonly MAX_NAME_LENGTH = 100;
  private readonly MAX_SURNAME_LENGTH = 100;
  private readonly MAX_ADDRESS_LENGTH = 200;
  private readonly MAX_EDUCATION_LENGTH = 100;
  private readonly MAX_DESIGNATION_LENGTH = 100;

  constructor(
    public doctorsService: DoctorService,
    public activedRoute: ActivatedRoute,
    public notificationService: NotificationService,
    private validationService: ValidationService
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      console.log(resp);
      this.doctor_id = resp.id;
    });

    this.doctorsService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.roles = resp.roles;
      this.specialities = resp.specialities;
      this.hours_days = resp.hours_days;

      this.doctorsService.showDoctor(this.doctor_id).subscribe((resp: any) => {
        console.log('DOCTOR', resp);
        this.doctor_selected = resp.doctor;

        this.selectedValue = this.doctor_selected.role.id;
        this.specialitie_id = this.doctor_selected.specialitie.id;
        this.name = this.doctor_selected.name;
        this.surname = this.doctor_selected.surname;
        this.mobile = this.doctor_selected.mobile;
        this.email = this.doctor_selected.email;
        this.birth_date = new Date(this.doctor_selected.birth_date).toISOString();
        this.gender = this.doctor_selected.gender;
        this.education = this.doctor_selected.education;
        this.designation = this.doctor_selected.designation;
        this.address = this.doctor_selected.address;
        this.hours_selecteds = this.doctor_selected.schedule_selecteds;
      });
    });
  }

  markFormTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control.markAsTouched();
    });
  }
  scrollToFirstInvalidControl() {
    const invalidElements = Array.from(
      document.querySelectorAll(
        'input.ng-invalid, select.ng-invalid, textarea.ng-invalid, mat-select.ng-invalid'
      )
    ) as HTMLElement[];

    const firstInvalidElement = invalidElements.find((el) => el.offsetParent !== null); // visible

    if (firstInvalidElement) {
      firstInvalidElement.focus();

      // Para evitar que mat-select o componentes de Material fallen:
      setTimeout(() => {
        firstInvalidElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }

  save() {
    // Verificar si las contraseñas coinciden
    if (this.password !== this.password_confirmation) {
      // Marcar ambos campos como touched para mostrar el error
      this.doctorForm.controls['password'].markAsTouched();
      this.doctorForm.controls['password_confirmation'].markAsTouched();
      this.scrollToFirstInvalidControl();
      return;
    }

    if (this.doctorForm.invalid || this.hours_selecteds.length === 0) {
      this.markFormTouched(this.doctorForm);
      this.scrollToFirstInvalidControl();
      return;
    }

    // Validar longitud de campos de texto
    const nameValidation = this.validationService.validateTextField(this.name, {
      fieldName: 'nombre',
      required: true,
      maxLength: this.MAX_NAME_LENGTH
    });
    if (!nameValidation.isValid) {
      this.notificationService.showWarning(nameValidation.errorMessage!);
      return;
    }

    const surnameValidation = this.validationService.validateTextField(this.surname, {
      fieldName: 'apellido',
      required: true,
      maxLength: this.MAX_SURNAME_LENGTH
    });
    if (!surnameValidation.isValid) {
      this.notificationService.showWarning(surnameValidation.errorMessage!);
      return;
    }

    if (this.address) {
      const addressValidation = this.validationService.validateTextField(this.address, {
        fieldName: 'dirección',
        maxLength: this.MAX_ADDRESS_LENGTH
      });
      if (!addressValidation.isValid) {
        this.notificationService.showWarning(addressValidation.errorMessage!);
        return;
      }
    }

    if (this.education) {
      const educationValidation = this.validationService.validateTextField(this.education, {
        fieldName: 'educación',
        maxLength: this.MAX_EDUCATION_LENGTH
      });
      if (!educationValidation.isValid) {
        this.notificationService.showWarning(educationValidation.errorMessage!);
        return;
      }
    }

    if (this.designation) {
      const designationValidation = this.validationService.validateTextField(this.designation, {
        fieldName: 'designación',
        maxLength: this.MAX_DESIGNATION_LENGTH
      });
      if (!designationValidation.isValid) {
        this.notificationService.showWarning(designationValidation.errorMessage!);
        return;
      }
    }

    let formData = new FormData();
    formData.append('name', this.name);
    formData.append('surname', this.surname);
    formData.append('email', this.email);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender.toString());

    formData.append('role_id', this.selectedValue);
    formData.append('specialitie_id', this.specialitie_id);

    if (this.education) {
      formData.append('education', this.education);
    }
    if (this.designation) {
      formData.append('designation', this.designation);
    }
    if (this.address) {
      formData.append('address', this.address);
    }
    if (this.password) {
      formData.append('password', this.password);
    }

    let HOUR_SCHEDULES: any = [];

    formData.append('schedule_hours', JSON.stringify(HOUR_SCHEDULES));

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
    this.doctorsService.updateDoctor(this.doctor_id, formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha sido editado correctamente');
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
