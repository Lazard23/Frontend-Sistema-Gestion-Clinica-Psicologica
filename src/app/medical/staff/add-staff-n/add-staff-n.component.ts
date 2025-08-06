import { Component } from '@angular/core';
import { StaffService } from '../service/staff.service';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-add-staff-n',
  templateUrl: './add-staff-n.component.html',
  styleUrls: ['./add-staff-n.component.scss']
})
export class AddStaffNComponent {
  public selectedValue!: string;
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

  public text_validation: string = '';
  constructor(public staffService: StaffService, public notificationService: NotificationService) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.staffService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.roles = resp.roles;
    });
  }

  save() {
    this.text_validation = '';
    if (!this.name || !this.email || !this.surname || !this.password) {
      this.text_validation = 'LOS CAMPOS SON NECESARIOS (nombres, apellidos, correo, avatar)';
      return;
    }

    if (this.password != this.password_confirmation) {
      this.text_validation = 'LAS CONTRASEÑA DEBEN SER IGUALES';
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
    formData.append('carnet', this.carnet);
    formData.append('address', this.address);
    formData.append('password', this.password);
    formData.append('role_id', this.selectedValue);

    this.staffService.registerUser(formData).subscribe((resp: any) => {
      console.log(resp);

      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.notificationService.showSuccess('El usuario ha sido registrado correctamente');

        this.name = '';
        this.surname = '';
        this.email = '';
        this.mobile = '';
        this.birth_date = '';
        this.gender = 1;
        this.carnet = '';
        this.address = '';
        this.password = '';
        this.password_confirmation = '';
        this.selectedValue = '';
      }
    });
  }
}
