import { Component } from '@angular/core';
import { StaffService } from '../service/staff.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AppointmentService } from '../../appointment/service/appointment.service';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-medical-record',
  templateUrl: './medical-record.component.html',
  styleUrl: './medical-record.component.scss'
})
export class MedicalRecordComponent {
  public user: any;

  public rolName!: string;
  public name: string = '';
  public surname: string = '';
  public carnet: string = '';
  public mobile: string = '';
  public email: string = '';

  public birth_date: string = '';
  public age: number = 0;
  public gender: number = 1;
  public address: string = '';

  public roles: any = [];

  public staff_id: any;
  public staff_selected: any;
  public appointment_selected: any;

  //citas
  public patient_id: number = 0;
  public patient_carnet: string = '';
  public totalAppointments: number = 0;
  public appointmentList: any = [];

  showPersonal: boolean = true;

  constructor(
    public staffService: StaffService,
    public activedRoute: ActivatedRoute,
    public appointmentService: AppointmentService,
    public notificationService: NotificationService,
    private router: Router
  ) {}
  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.activedRoute.params.subscribe((resp: any) => {
      console.log(resp);
      this.staff_id = resp.id;
    });

    //user logeado
    this.user = this.appointmentService.authService.user;

    //Info de usuario
    this.staffService.showUser(this.staff_id).subscribe((resp: any) => {
      console.log('EL PACIENTE ES:', resp);

      this.patient_id = resp.user.id;
      this.patient_carnet = resp.user.carnet;
      this.staff_selected = resp.user;
      console.log('CAMBIO PATIENT ID', this.patient_id);

      this.rolName = this.staff_selected.role.name;
      this.name = this.staff_selected.name;
      this.carnet = this.staff_selected.carnet;
      this.surname = this.staff_selected.surname;
      this.mobile = this.staff_selected.mobile;
      this.email = this.staff_selected.email;
      this.birth_date = new Date(this.staff_selected.birth_date).toISOString();
      this.gender = this.staff_selected.gender;
      this.address = this.staff_selected.address;

      // Calcular la edad después de asignar la fecha de nacimiento
      this.age = this.calculateAge(this.staff_selected.birth_date);

      //Info de citas de usuario
      this.loadAppointments();
    });

    this.staffService.listConfig().subscribe((resp: any) => {
      console.log(resp);
      this.roles = resp.roles;
    });
  }

  // Método para calcular la edad
  calculateAge(birthDate: string): number {
    if (!birthDate) {
      return 0;
    }

    const today = new Date();
    const birth = new Date(birthDate);
    
    let age = today.getFullYear() - birth.getFullYear();
    const monthDifference = today.getMonth() - birth.getMonth();
    
    // Si aún no ha cumplido años este año, restar 1
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  }

  // Método auxiliar para obtener el texto de la edad
  getAgeText(): string {
    if (this.age === 0) {
      return 'No disponible';
    } else if (this.age === 1) {
      return `${this.age} año`;
    } else {
      return `${this.age} años`;
    }
  }
  loadAppointments(): void {
    this.appointmentService.listAppointmentsByPatientId(this.patient_id).subscribe({
      next: (resp: any) => {
        this.appointmentList = resp.appointments.data;
        this.totalAppointments = resp.total;
        console.log('Citas cargadas:', this.appointmentList);
      },
      error: (error) => {
        console.log('Error al cargar citas:', error);
      }
    });
  }

  selectUser(rol: any) {
    this.appointment_selected = rol;
  }

  public isPermision(permission: string) {
    if (this.user.roles.includes('Super-Admin')) {
      return true;
    }
    if (this.user.permissions.includes(permission)) {
      return true;
    }
    return false;
  }

  public sortData(sort: any) {
    const data = this.appointmentList.slice();

    if (!sort.active || sort.direction === '') {
      this.appointmentList = data;
    } else {
      this.appointmentList = data.sort((a: any, b: any) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  goToAddAppointment(patient_id: Number) {
    this.router.navigate(['/appointment-m/register'], {
      queryParams: { patient_id }
    });
  }
}
