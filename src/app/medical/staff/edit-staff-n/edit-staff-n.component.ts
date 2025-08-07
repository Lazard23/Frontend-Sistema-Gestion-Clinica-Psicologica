import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { StaffService } from '../service/staff.service';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-edit-staff-n',
  templateUrl: './edit-staff-n.component.html',
  styleUrls: ['./edit-staff-n.component.scss']
})
export class EditStaffNComponent {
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

  save() {
    if (!this.name || !this.email || !this.surname) {
      this.notificationService.showWarning(
        'LOS CAMPOS SON NECESARIOS (nombres, apellidos, correo)'
      );
      return;
    }
    if (this.password) {
      if (this.password != this.password_confirmation) {
        this.notificationService.showError('LAS CONTRASEÑA DEBEN SER IGUALES');
        return;
      }
    }
    console.log(this.selectedValue);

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
    formData.append('role_id', this.selectedValue);

    this.staffService.updateUser(this.staff_id, formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('El usuario ha editado correctamente');
      }
    });
  }
}
