import { Component, ViewChild } from '@angular/core';
import { StaffService } from '../service/staff.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-add-staff-n',
  templateUrl: './add-staff-n.component.html',
  styleUrls: ['./add-staff-n.component.scss']
})
export class AddStaffNComponent {
  @ViewChild('patientForm') patientForm!: NgForm;

  public selectedValue: Number = -1;
  public name: string = '';
  public surname: string = '';
  public mobile: string = '';
  public email: string = '';
  public password: string = '';
  public password_confirmation: string = '';

  public birth_date: string = '';
  public gender: number = 1;
  public carnet: string = '';
  public address: string = '';

  public roles: any = [];

  constructor(public staffService: StaffService, public notificationService: NotificationService) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.staffService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.roles = resp.roles;
    });
  }

  markFormTouched(form: NgForm) {
    Object.values(form.controls).forEach((control) => {
      control.markAsTouched();
    });
  }

  save() {
    if (this.password !== this.password_confirmation) {
      // Marcar ambos campos como touched para mostrar el error
      this.patientForm.controls['password'].markAsTouched();
      this.patientForm.controls['password_confirmation'].markAsTouched();
      this.scrollToFirstInvalidControl();
      return;
    }

    if (this.patientForm.invalid) {
      this.markFormTouched(this.patientForm);
      this.scrollToFirstInvalidControl();
      return;
    }

    let formData = new FormData();
    formData.append('name', this.name);
    formData.append('surname', this.surname);
    formData.append('email', this.email);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender + '');
    formData.append('carnet', this.carnet);
    formData.append('address', this.address);
    formData.append('password', this.password);
    formData.append('role_id', this.selectedValue.toString());

    if (this.selectedValue !== 3) {
      formData.append('carnet', '');
    }

    this.staffService.registerUser(formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha sido registrado correctamente');

        this.patientForm.resetForm(); // si deseas limpiar el formulario
      }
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
}
