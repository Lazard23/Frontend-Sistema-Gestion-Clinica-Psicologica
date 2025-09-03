import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StaffService } from '../service/staff.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-edit-staff-n',
  templateUrl: './edit-staff-n.component.html',
  styleUrls: ['./edit-staff-n.component.scss']
})
export class EditStaffNComponent {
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
  public address: string = '';
  public carnet: string = '';

  public roles: any = [];

  public staff_id: any;
  public staff_selected: any;
  constructor(
    public staffService: StaffService,
    public activedRoute: ActivatedRoute,
    public notificationService: NotificationService
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      console.log(resp);
      this.staff_id = resp.id;
    });

    this.staffService.showUser(this.staff_id).subscribe((resp: any) => {
      console.log(resp);
      this.staff_selected = resp.user;

      this.selectedValue = this.staff_selected.role.id;
      this.name = this.staff_selected.name;
      this.surname = this.staff_selected.surname;
      this.mobile = this.staff_selected.mobile;
      this.email = this.staff_selected.email;
      this.birth_date = new Date(this.staff_selected.birth_date).toISOString();
      this.gender = this.staff_selected.gender;
      this.address = this.staff_selected.address;
      this.carnet = this.staff_selected.carnet;
    });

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
    // Verificar si las contraseñas coinciden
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
    formData.append('carnet', this.carnet);
    formData.append('mobile', this.mobile);
    formData.append('birth_date', this.birth_date);
    formData.append('gender', this.gender + '');
    if (this.address) {
      formData.append('address', this.address);
    }
    if (this.password) {
      formData.append('password', this.password);
    }
    formData.append('role_id', this.selectedValue.toString());

    if (this.selectedValue !== 3) {
      formData.append('carnet', '');
    }

    this.staffService.updateUser(this.staff_id, formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha editado correctamente');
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
