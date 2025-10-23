// profile.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { AppointmentService } from 'src/app/medical/appointment/service/appointment.service';
import { NotificationService } from 'src/app/notification/notification.service';
import { Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit, OnDestroy {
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

  // Nueva propiedad para controlar actualización obligatoria
  mandatoryUpdate: boolean = false;
  showMandatoryAlert: boolean = false;

  public selectedFile: File | null = null;
  public isProcessingPdf = false; // Para mostrar un spinner si lo deseas

  constructor(
    private authService: AuthService,
    private appointmentService: AppointmentService,
    private notification: NotificationService,
    private router: Router
  ) {}

  pdfData: any = null;
  pdfResult: any = null;

  ngOnInit(): void {
    this.user = this.authService.user;
    console.log('USUARIO EN PERFIL:', this.user);

    // Detectar si el usuario es estudiante
    this.isStudent = this.user?.roles.includes('Estudiante') || this.user?.is_student === true;

    // Verificar si hay actualización obligatoria pendiente
    this.checkMandatoryUpdate();

    if (this.isStudent && this.user?.id) {
      this.loadSubjects(this.user.id || this.user.carnet);

      this.appointmentService.listDegreePrograms().subscribe((resp: any) => {
        this.degreePrograms = resp.degreePrograms;
        console.log('Las carreras son: ', this.degreePrograms);
      });
    }
  }

  ngOnDestroy(): void {
    // Limpiar cualquier modal que pueda estar abierto
    this.clearExistingModals();
  }

  checkMandatoryUpdate(): void {
    const pendingUpdate = localStorage.getItem('pending_subject_update');
    if (pendingUpdate === 'true' && this.isStudent) {
      this.mandatoryUpdate = true;
      this.showMandatoryAlert = true;

      // Limpiar las materias actuales para forzar nueva selección
      this.subjects = [];
      this.last_user_subjects = [];
      this.academic_cycle = 0;

      // Mostrar alerta
      setTimeout(() => {
        this.showMandatoryUpdateAlert();
      }, 1000);
    }
  }
  async onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.selectedFile = file;
      this.uploadPdf();
    } else {
      this.selectedFile = null;
      this.notification.showWarning('Por favor, selecciona un archivo en formato PDF.');
    }
  }

  uploadPdf(): void {
    if (!this.selectedFile) {
      this.notification.showError('No has seleccionado ningún archivo.');
      return;
    }

    this.isProcessingPdf = true;
    this.notification.showInfo('Procesando comprobante... Espere, por favor');

    this.appointmentService.uploadEnrollmentPdf(this.selectedFile).subscribe({
      next: (resp: any) => {
        this.isProcessingPdf = false;
        console.log('Respuesta del servidor al subir PDF:', resp);

        if (resp.success && !resp.data.isDateValid) {
          this.notification.showError('El comprobante está fuera del ciclo activo.');
          this.pdfData = null;
          this.pdfResult = resp.data;
          return;
        }

        this.notification.showSuccess('¡Comprobante procesado exitosamente!');
        this.pdfData = resp.data;
        this.autofillFormFromPdf(resp.data);
        this.pdfResult = resp.data;
      },
      error: (err) => {
        this.isProcessingPdf = false;
        console.error('Error al subir el PDF:', err);
        this.notification.showError(
          err.error?.message || 'Error en el servidor. Intenta de nuevo.'
        );
        this.pdfData = null;
        this.pdfResult = null;
      }
    });
  }
  /**
   * Autocompletar formulario con datos del PDF
   */
  private autofillFormFromPdf(data: any): void {
    console.log('Autocompletando formulario con:', data);

    // 1️⃣ Rellenar Modalidad
    if (data.modalidad?.toLowerCase() === 'distancia') {
      this.modality = 1; // En línea
    } else if (data.modalidad?.toLowerCase() === 'presencial') {
      this.modality = 2; // Presencial
    }

    // 2️⃣ Rellenar Carrera
    const foundCareer = this.degreePrograms.find((dp: any) =>
      dp.name.toLowerCase().includes(data.carrera?.toLowerCase())
    );

    console.log('Carrera encontrada:', foundCareer);
    console.log('Carrera del PDF:', data.carrera);
    if (foundCareer) {
      this.degree_program_id = foundCareer.id;
      this.onDegreeProgramChange(); // Cargar materias disponibles
    } else {
      this.notification.showWarning(
        `La carrera "${data.carrera}" del PDF no se encontró en la base de datos.`
      );
    }

    // 3️⃣ Rellenar Materias
    if (data.materias && data.materias.length > 0) {
      // Esperar a que se carguen las materias disponibles
      setTimeout(() => {
        this.subjects = [];

        data.materias.forEach((pdfSubject: any) => {
          const foundSubject = this.subjectsAvailable.find(
            (availableSubj: any) => availableSubj.code === pdfSubject.code
          );

          if (foundSubject) {
            this.subjects.push(foundSubject);
          } else {
            console.warn(
              `La materia ${pdfSubject.code} - ${pdfSubject.name} no se encontró en la base de datos`
            );
          }
        });

        if (this.subjects.length > 0) {
          this.notification.showSuccess(
            `Se cargaron ${this.subjects.length} materias automáticamente`
          );
        }
      }, 1000);
    }
  }

  showMandatoryUpdateAlert(): void {
    this.clearExistingModals();

    const modal = document.createElement('div');
    modal.className = 'modal fade show';
    modal.style.display = 'block';
    modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-warning text-white">
            <h5 class="modal-title">
              <i class="fa fa-exclamation-triangle me-2"></i>
              Actualización Obligatoria de Materias
            </h5>
          </div>
          <div class="modal-body">
            <div class="alert alert-warning">
              <h6>¡El ciclo académico ha finalizado!</h6>
              <p class="mb-2">Debes actualizar tus materias para el nuevo ciclo académico.</p>
              <p class="mb-0"><strong>No podrás agendar nuevas citas hasta que completes esta actualización.</strong></p>
            </div>
            <p>Por favor, selecciona tu nueva carrera, ciclo académico y materias.</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-primary" id="understandBtn">
              Entendido, actualizaré mis materias
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    // Agregar evento al botón
    document.getElementById('understandBtn')?.addEventListener('click', () => {
      this.removeModal(modal);
      this.showMandatoryAlert = false;
    });

    // Prevenir que el modal se cierre
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  }

  clearExistingModals(): void {
    const existingModals = document.querySelectorAll('.modal.show');
    existingModals.forEach((modal) => {
      document.body.removeChild(modal);
    });
    document.body.style.overflow = 'auto';
  }

  removeModal(modal: any): void {
    if (document.body.contains(modal)) {
      document.body.removeChild(modal);
    }
    document.body.style.overflow = 'auto';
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

        // Si hay actualización obligatoria, no cargamos las materias anteriores
        if (this.mandatoryUpdate) {
          this.text_validation = 'Debes actualizar tus materias para el nuevo ciclo académico';
          return;
        }

        if (!resp.subjects || resp.subjects.length === 0) {
          this.text_validation = 'El estudiante no tiene materias registradas';
          return;
        }

        // Cargar materias existentes (solo si no hay actualización obligatoria)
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

    // Traer materias de carrera
    this.appointmentService
      .listSubjectsByDegreeProgram(this.degree_program_id)
      .subscribe((resp: any) => {
        this.subjectsAvailable = resp.subjects || [];
      });
  }

  onCycleChange(): void {
    console.log('Ciclo académico seleccionado:', this.academic_cycle);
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

    if (this.isStudent) {
      // ✅ Espera a que uploadPdf() termine y guarde los datos

      console.log('esto ex', this.pdfData);

      if (!this.pdfResult || !this.pdfResult.isDateValid) {
        this.notification.showError(
          'El comprobante que ha subido no es válido o está fuera del ciclo activo.'
        );
        return;
      }
    }

    // Datos generales
    let data: any = {
      patient_id: this.user?.id,
      academic_cycle: this.academic_cycle,
      modality: this.modality,
      degree_program_id: this.degree_program_id,
      subjects: this.subjects,
      subjects_are_different: true // Siempre true en actualización obligatoria
    };

    console.log('ACTUALIZANDO MATERIAS CON: ', data);

    this.appointmentService.storeSubjects(data).subscribe(
      (resp: any) => {
        console.log(resp);

        // Si era una actualización obligatoria, limpiar el flag
        if (this.mandatoryUpdate) {
          localStorage.removeItem('pending_subject_update');
          localStorage.removeItem('cycle_end_notification');
          this.mandatoryUpdate = false;
          this.showMandatoryAlert = false;
        }

        this.notification.showSuccess('MATERIAS ACTUALIZADAS CORRECTAMENTE');

        // Actualizar las materias en la vista
        this.last_user_subjects = [...this.subjects];
      },
      (error: any) => {
        console.log('Error al actualizar materias:', error);
        this.notification.showError(
          'Error al actualizar las materias. Verifica que no hayas llevado ya esas materias.'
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

  // Método para verificar si puede salir de la página
  canDeactivate(): boolean {
    if (this.mandatoryUpdate && this.subjects.length === 0) {
      const confirmLeave = confirm(
        'Tienes una actualización obligatoria de materias pendiente. ' +
          'Si sales ahora, no podrás agendar citas. ¿Estás seguro de que quieres salir?'
      );
      return confirmLeave;
    }
    return true;
  }
}
