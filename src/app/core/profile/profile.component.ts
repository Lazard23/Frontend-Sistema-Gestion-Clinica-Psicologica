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

  cycles: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  modality: number = 1;
  degree_program_id: any = null;
  degreePrograms: any = [];
  subjectsAvailable: any[] = []; // Materias que llegan del backend
  academic_cycle: number = 0;
  actual_subject: any = null;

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

  onDegreeProgramChange(): void {
    if (!this.degree_program_id) {
      this.subjectsAvailable = [];
      return;
    }

    //Traer materias de carrera
    this.appointmentService
      .listSubjectsByDegreeProgram(this.degree_program_id)
      .subscribe((resp: any) => {
        this.subjectsAvailable = resp.subjects || [];
      });
  }

  onCycleChange(): void {
    console.log('Ciclo académico seleccionado:', this.academic_cycle);
    // Aquí puedes agregar la lógica que se ejecutará cuando cambie el ciclo
  }

  addSubject(): void {
    const subject = this.actual_subject;
    console.log('actual subject', subject);
    const exists = this.subjects.some((s) => s.code === subject.code);

    if (subject && this.subjects.length < 5 && !exists) {
      this.subjects.push(subject);
      this.actual_subject = '';
    }
  }

  removeSubject(index: number): void {
    this.subjects.splice(index, 1);
  }
}
