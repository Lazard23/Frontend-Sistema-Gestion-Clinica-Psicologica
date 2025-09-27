import { Component, OnInit } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { AppointmentService } from 'src/app/medical/appointment/service/appointment.service';
import { NotificationService } from 'src/app/notification/notification.service';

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

  last_user_subjects: Array<any> = [];

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.user;
    console.log('USUARIO EN PERFIL:', this.user);

    // Detectar si el usuario es estudiante (ajusta según tu backend: role, type o is_student)
    this.isStudent = this.user?.roles.includes('Estudiante') || this.user?.is_student === true;

    if (this.isStudent && this.user?.id) {
      this.loadSubjects(this.user.id || this.user.carnet);
      //
      this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
        this.degreePrograms = resp.degreePrograms;
        console.log('Las carreras son: ', this.degreePrograms);
      });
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

        // Cargar nuevas materias

        this.degree_program_id = resp.subjects[0]?.degree_programs_id || null;
        this.academic_cycle = resp.subjects[0]?.academic_cycle || null;

        this.onDegreeProgramChange();

        resp.subjects.map((s: any) => {
          this.last_user_subjects.push(s);
          this.subjects.push(s);
        });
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

    console.log('dprogramid', this.degree_program_id);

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

  async save() {
    if (!this.modality) {
      this.notification.showWarning('Debe seleccionar la modalidad de estudio.');
      return;
    }

    if (!this.degree_program_id || this.degree_program_id === 0) {
      this.notification.showWarning('Debe seleccionar una carrera/un programa.');
      return;
    }

    if (!this.subjects.length) {
      this.notification.showWarning('Debe ingresar al menos una materia que esté cursando.');
      return;
    }

    if (!this.academic_cycle) {
      this.notification.showWarning('Debe ingresar el ciclo actual en el que se encuentra.');
      return;
    }

    // Datos generales
    let data: any = {
      patient_id: this.user?.id,
      academic_cycle: this.academic_cycle,
      modality: this.modality,
      degree_program_id: this.degree_program_id,
      subjects: this.subjects,
      subjects_are_different: this.codesAreDifferent(this.last_user_subjects, this.subjects)
    };
    console.log('LA CITA SE AREGARA CON: ', data);

    this.appointmentService.storeSubjects(data).subscribe(
      (resp: any) => {
        console.log(resp);
        this.notification.showSuccess('SE ACTUALIZO LAS MATERIAS');
      },
      (error: any) => {
        console.log('Error al registrar la cita:', error);
        this.notification.showError(
          'Error al registrar la cita. Verifica que no hayas llevado ya esas materias.'
        );
      }
    );
  }

  public codesAreDifferent(arr1: any[], arr2: any[]): boolean {
    const codes1 = arr1.map((item) => item.code).sort();
    const codes2 = arr2.map((item) => item.code).sort();

    // Si tienen diferente cantidad de códigos, son distintos
    if (codes1.length !== codes2.length) return true;

    // Si al menos uno difiere, son distintos
    return codes1.some((code, index) => code !== codes2[index]);
  }
}
