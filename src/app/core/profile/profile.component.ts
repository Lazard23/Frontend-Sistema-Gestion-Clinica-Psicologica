import { Component, OnInit } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { AppointmentService } from 'src/app/medical/appointment/service/appointment.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  public routes = routes;
  user: any;
  subjects: any[] = [];
  text_validation: string = '';
  isStudent: boolean = false;

  constructor(private authService: AuthService, private appointmentService: AppointmentService) {}

  ngOnInit(): void {
    this.user = this.authService.user;
    console.log('USUARIO EN PERFIL:', this.user);

    // Detectar si el usuario es estudiante (ajusta según tu backend: role, type o is_student)
    this.isStudent = this.user?.roles.includes('Estudiante') || this.user?.is_student === true;

    if (this.isStudent && this.user?.id) {
      this.loadSubjects(this.user.id || this.user.carnet);
    }
  }

  private loadSubjects(studentId: string | number): void {
    this.appointmentService.listSubjects(studentId).subscribe(
      (resp: any) => {
        console.log('MATERIAS PERFIL', resp);

        if (resp.message) {
          this.text_validation = 'No hay materias registradas para este estudiante';
          return;
        }

        if (!resp.is_student) {
          this.text_validation = 'El usuario no es estudiante';
          return;
        }

        if (!resp.subjects || resp.subjects.length === 0) {
          this.text_validation = 'El estudiante no tiene materias registradas';
          return;
        }

        this.subjects = resp.subjects;
      },
      (error) => {
        console.error('Error cargando materias del perfil', error);
        this.text_validation = 'Error cargando materias académicas';
      }
    );
  }
}
